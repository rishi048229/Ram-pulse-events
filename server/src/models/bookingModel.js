import pool from '../config/database.js';

/**
 * Customer contact is only returned to the vendor once the lead behind the booking has
 * been unlocked (offline bookings and pre-lead legacy rows are always visible).
 */
const CONTACT_VISIBLE = `(b.source = 'offline' OR l.id IS NULL OR l.unlocked_at IS NOT NULL)`;

const VENDOR_VIEW = `
  SELECT b.*,
         CASE WHEN ${CONTACT_VISIBLE} THEN u.name ELSE split_part(u.name, ' ', 1) END AS customer_name,
         CASE WHEN ${CONTACT_VISIBLE} THEN u.email END AS customer_email,
         CASE WHEN ${CONTACT_VISIBLE} THEN u.phone END AS customer_phone,
         ${CONTACT_VISIBLE} AS contact_unlocked,
         l.id AS lead_id,
         CASE WHEN b.booking_status = 'pending'
              THEN ROW_NUMBER() OVER (PARTITION BY b.vendor_id, b.event_date, b.booking_status ORDER BY b.created_at) END AS queue_position,
         COUNT(*) FILTER (WHERE b.booking_status IN ('pending','waitlisted'))
              OVER (PARTITION BY b.vendor_id, b.event_date) AS requests_for_date
    FROM bookings b
    JOIN users u ON b.customer_id = u.id
    LEFT JOIN leads l ON l.booking_id = b.id`;

const BookingModel = {
  /** Full booking row for internal checks (not masked — never send this to a client as-is). */
  async findById(id, db = pool) {
    const result = await db.query(
      `SELECT b.*, v.business_name, v.id AS vendor_profile_id, v.user_id AS vendor_user_id,
              l.id AS lead_id, l.unlocked_at AS lead_unlocked_at
         FROM bookings b
         JOIN vendors v ON b.vendor_id = v.id
         LEFT JOIN leads l ON l.booking_id = b.id
        WHERE b.id = $1`,
      [id]
    );
    return result.rows[0];
  },

  /** A single booking as the vendor is allowed to see it. */
  async findForVendor(id, vendorId, db = pool) {
    const result = await db.query(
      `SELECT * FROM (${VENDOR_VIEW} WHERE b.vendor_id = $2) x WHERE x.id = $1`,
      [id, vendorId]
    );
    return result.rows[0];
  },

  async findByVendor(vendorId, { status, limit = 50, offset = 0 } = {}) {
    const params = [vendorId];
    let outer = '';
    if (status) {
      params.push(status);
      outer = ` WHERE x.booking_status::text = $${params.length}`;
    }
    params.push(Math.min(limit, 200), offset);
    const result = await pool.query(
      `SELECT * FROM (${VENDOR_VIEW} WHERE b.vendor_id = $1) x${outer}
        ORDER BY x.created_at DESC LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );
    return result.rows;
  },

  async findByCustomer(customerId, { status, limit = 50, offset = 0 } = {}) {
    const params = [customerId];
    let query = `
      SELECT b.id, b.vendor_id, b.service_id, b.event_type, b.event_date, b.slot, b.guest_count,
             b.location, b.total_price, b.booking_status, b.expires_at, b.confirmed_at,
             b.completed_at, b.cancelled_by, b.notes, b.created_at,
             v.business_name, v.category, v.city AS vendor_city, v.profile_image_url,
             (r.id IS NOT NULL) AS reviewed
        FROM bookings b
        JOIN vendors v ON b.vendor_id = v.id
        LEFT JOIN reviews r ON r.booking_id = b.id
       WHERE b.customer_id = $1`;
    if (status) {
      params.push(status);
      query += ` AND b.booking_status::text = $${params.length}`;
    }
    params.push(Math.min(limit, 200), offset);
    query += ` ORDER BY b.created_at DESC LIMIT $${params.length - 1} OFFSET $${params.length}`;
    const result = await pool.query(query, params);
    return result.rows;
  },

  async getVendorStats(vendorId) {
    const result = await pool.query(
      `SELECT booking_status, COUNT(*)::int AS count
         FROM bookings WHERE vendor_id = $1
        GROUP BY booking_status`,
      [vendorId]
    );
    return result.rows;
  },
};

export default BookingModel;
