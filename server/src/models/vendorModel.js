import pool from '../config/database.js';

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
  async findAll({ city, verified, limit = 50, offset = 0 }) {
    let query = `SELECT v.*, u.name, u.email, u.phone FROM vendors v JOIN users u ON v.user_id = u.id WHERE 1=1`;
    const params = [];

    if (city) {
      params.push(city);
      query += ` AND v.city = $${params.length}`;
    }
    if (verified !== undefined) {
      params.push(verified);
      query += ` AND v.verified_status = $${params.length}`;
    }

    query += ` ORDER BY v.rating DESC, v.created_at DESC`;
    params.push(limit);
    query += ` LIMIT $${params.length}`;
    params.push(offset);
    query += ` OFFSET $${params.length}`;

    const result = await pool.query(query, params);
    return result.rows;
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
    const result = await pool.query(
      `SELECT COALESCE(AVG(rating), 0)::numeric(3,2) AS avg_rating,
              COUNT(*)::int AS review_count
       FROM reviews WHERE vendor_id = $1`,
      [vendorId]
    );
    const { avg_rating, review_count } = result.rows[0];
    await pool.query(
      `UPDATE vendors SET rating = $1, total_reviews = $2 WHERE id = $3`,
      [avg_rating, review_count, vendorId]
    );
    return { rating: avg_rating, total_reviews: review_count };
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
