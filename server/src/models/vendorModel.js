import pool from '../config/database.js';

/**
 * Columns that are safe to show to anyone. Aadhaar/PAN numbers, KYC document URLs, email
 * and phone must never leave through a public endpoint. The FSSAI number is reduced to a
 * yes/no badge.
 */
const PUBLIC_COLUMNS = `
  v.id, v.business_name, v.category, v.category_slug, v.description, v.city, v.experience,
  v.verified_status, v.cover_photo_url, v.profile_image_url, v.business_photo_url,
  v.service_radius, v.min_guests, v.max_guests, v.rating, v.total_reviews, v.service_areas,
  v.event_types_covered, v.social_links, v.starting_price, v.booking_mode, v.slot_mode,
  v.daily_capacity, v.response_hours, v.advance_percent, v.cancellation_policy,
  v.completed_bookings, v.created_at,
  (v.category_details - 'fssai_number') AS category_details,
  jsonb_exists(v.category_details, 'fssai_number') AS has_fssai`;

const VendorModel = {
  /**
   * Create vendor profile linked to a user.
   */
  async create({ user_id, business_name, description, city }) {
    const result = await pool.query(
      `INSERT INTO vendors (
        user_id, business_name, description, city, 
        onboarding_completed, selfie_url, business_photo_url, 
        aadhaar_url, pan_card_url, business_proof_url,
        cover_photo_url, aadhaar_number, pan_number, service_radius
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
      RETURNING *`,
      [user_id, business_name, description || '', city || '', false, null, null, null, null, null, null, null, null, 50]
    );
    return result.rows[0];
  },

  /**
   * Find vendor by user_id.
   */
  async findByUserId(userId) {
    const result = await pool.query(
      `SELECT v.*, u.name, u.email, u.phone
       FROM vendors v
       JOIN users u ON v.user_id = u.id
       WHERE v.user_id = $1`,
      [userId]
    );
    return result.rows[0];
  },

  /**
   * Find vendor by vendor ID.
   */
  async findById(id) {
    const result = await pool.query(
      `SELECT v.*, u.name, u.email, u.phone
       FROM vendors v
       JOIN users u ON v.user_id = u.id
       WHERE v.id = $1`,
      [id]
    );
    return result.rows[0];
  },

  /**
   * Update vendor profile.
   */
  async update(id, fields) {
    const keys = Object.keys(fields);
    const values = Object.values(fields);
    const setClause = keys.map((key, i) => `${key} = $${i + 1}`).join(', ');

    const result = await pool.query(
      `UPDATE vendors SET ${setClause} WHERE id = $${keys.length + 1} RETURNING *`,
      [...values, id]
    );
    return result.rows[0];
  },

  /**
   * List all vendors with optional filters.
   */
  async findAll({
    category_slug, city, verified, q, min_price, max_price, min_rating, guests, instant,
    available_on, detailFilters = [], sort = 'recommended', limit = 24, offset = 0,
  }) {
    // Marketplace search: PUBLIC columns only, with the filters customers actually use.
    const params = [];
    const where = [`v.onboarding_completed = TRUE`, `COALESCE(vs.appear_in_search, TRUE) = TRUE`];
    const add = (sql, value) => {
      params.push(value);
      where.push(sql.split('@').join(`$${params.length}`));
    };

    if (category_slug) add(`v.category_slug = @`, category_slug);
    if (city) add(`(v.city ILIKE '%' || @ || '%' OR v.service_areas::text ILIKE '%' || @ || '%')`, city);
    if (verified !== undefined) add(`v.verified_status = @`, verified);
    if (q) add(`(v.business_name ILIKE '%' || @ || '%' OR v.description ILIKE '%' || @ || '%')`, q);
    if (min_price !== undefined) add(`v.starting_price >= @`, min_price);
    if (max_price !== undefined) add(`v.starting_price <= @`, max_price);
    if (min_rating !== undefined) add(`v.rating >= @`, min_rating);
    if (guests !== undefined) {
      add(`COALESCE(NULLIF(v.category_details->>'min_guests','')::int, v.min_guests, 0) <= @`, guests);
      add(`COALESCE(NULLIF(v.category_details->>'max_guests','')::int,
                    NULLIF(v.category_details->>'floating_capacity','')::int,
                    NULLIF(v.max_guests, 0), 1000000) >= @`, guests);
    }
    if (instant) where.push(`v.booking_mode = 'instant'`);
    if (available_on) {
      add(`NOT EXISTS (SELECT 1 FROM vendor_availability a
                        WHERE a.vendor_id = v.id AND a.blocked_date = @::date AND a.is_blocked)`, available_on);
      add(`(SELECT COUNT(*) FILTER (WHERE b.slot = 'full_day')
                 + GREATEST(COUNT(*) FILTER (WHERE b.slot = 'morning'), COUNT(*) FILTER (WHERE b.slot = 'evening'))
              FROM bookings b
             WHERE b.vendor_id = v.id AND b.event_date = @::date
               AND b.booking_status IN ('accepted','confirmed')) < v.daily_capacity`, available_on);
    }
    // Keys come from the category schema (never from user input); values are parameters.
    for (const fl of detailFilters) {
      const txt = `v.category_details->>'${fl.key}'`;
      if (fl.op === 'bool') where.push(`${txt} = 'true'`);
      else if (fl.op === 'in_array') add(`jsonb_exists_any(v.category_details->'${fl.key}', @::text[])`, fl.values);
      else if (fl.op === 'in') add(`${txt} = ANY(@::text[])`, fl.values);
      else if (fl.op === 'min') add(`NULLIF(${txt}, '')::numeric >= @`, fl.value);
      else if (fl.op === 'max') add(`NULLIF(${txt}, '')::numeric <= @`, fl.value);
    }

    const order = {
      recommended: `featured DESC, v.rank_score DESC, v.verified_status DESC, v.completed_bookings DESC, v.created_at DESC`,
      rating: `v.rank_score DESC, v.total_reviews DESC`,
      price_low: `v.starting_price ASC NULLS LAST`,
      price_high: `v.starting_price DESC NULLS LAST`,
      newest: `v.created_at DESC`,
    }[sort] || `v.rank_score DESC`;

    params.push(Math.min(limit, 60), offset);
    const result = await pool.query(
      `SELECT ${PUBLIC_COLUMNS},
              COALESCE((SELECT (p.features->>'featured_placement')::boolean
                          FROM vendor_subscriptions s JOIN plans p ON p.code = s.plan_code
                         WHERE s.vendor_id = v.id AND s.status IN ('trial','active') AND s.period_end > now()
                         ORDER BY (s.status = 'active') DESC, s.period_end DESC LIMIT 1), FALSE) AS featured,
              COUNT(*) OVER() AS total_count
         FROM vendors v
         LEFT JOIN vendor_settings vs ON vs.vendor_id = v.id
        WHERE ${where.join(' AND ')}
        ORDER BY ${order}
        LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );
    return result.rows;
  },

  /** A vendor as the public may see it: no KYC, no documents, no contact details. */
  async findPublicById(id) {
    const result = await pool.query(
      `SELECT ${PUBLIC_COLUMNS} FROM vendors v WHERE v.id = $1 AND v.onboarding_completed = TRUE`,
      [id]
    );
    return result.rows[0];
  },

  /**
   * Verify / unverify a vendor (admin).
   */
  async setVerification(id, status) {
    const result = await pool.query(
      `UPDATE vendors SET verified_status = $1 WHERE id = $2 RETURNING *`,
      [status, id]
    );
    return result.rows[0];
  },

  /**
   * Recalculate vendor rating from reviews.
   */
  async updateRating(vendorId) {
    // Only published (verified, unflagged) reviews count — see services/reviewService.js.
    const { default: ReviewService } = await import('../services/reviewService.js');
    return ReviewService.recalculate(vendorId);
  },

  /**
   * Complete vendor onboarding.
   */
   async completeOnboarding(id, {
    business_name, category, business_type, city, experience, description,
    selfie_url, business_photo_url, aadhaar_url, pan_card_url, business_proof_url,
    aadhaar_number, pan_number, service_radius, cover_photo_url, itr_url,
    onboarding_completed
  }) {
    const result = await pool.query(
      `UPDATE vendors SET
         business_name = $1,
         category = $2,
         business_type = $3,
         city = $4,
         experience = $5,
         description = $6,
         selfie_url = $7,
         business_photo_url = $8,
         aadhaar_url = $9,
         pan_card_url = $10,
         business_proof_url = $11,
         aadhaar_number = $12,
         pan_number = $13,
         service_radius = $14,
         cover_photo_url = $15,
         itr_url = $16,
         onboarding_completed = $17
       WHERE id = $18
       RETURNING *`,
      [
        business_name, category, business_type, city, experience, description,
        selfie_url, business_photo_url, aadhaar_url, pan_card_url, business_proof_url,
        aadhaar_number, pan_number, service_radius, cover_photo_url, itr_url,
        onboarding_completed !== undefined ? onboarding_completed : true,
        id
      ]
    );
    return result.rows[0];
  },
};

export default VendorModel;
