import pool from '../config/database.js';

const BookingModel = {
  /**
   * Create a new booking.
   */
  async create({
    customer_id, vendor_id, service_id, event_type, event_date,
    guest_count, location, total_price, notes, booking_status,
  }) {
    const result = await pool.query(
      `INSERT INTO bookings (
         customer_id, vendor_id, service_id, event_type, event_date,
         guest_count, location, total_price, notes, booking_status
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [
        customer_id, vendor_id, service_id || null, event_type, event_date,
        guest_count, location, total_price, notes || null,
        booking_status || 'pending',
      ]
    );
    return result.rows[0];
  },

  /**
   * Find booking by ID with full details.
   */
  async findById(id) {
    const result = await pool.query(
      `SELECT b.*,
              u_cust.name AS customer_name, u_cust.email AS customer_email, u_cust.phone AS customer_phone,
              v.business_name, v.id AS vendor_profile_id,
              u_vend.name AS vendor_name
       FROM bookings b
       JOIN users u_cust ON b.customer_id = u_cust.id
       JOIN vendors v ON b.vendor_id = v.id
       JOIN users u_vend ON v.user_id = u_vend.id
       WHERE b.id = $1`,
      [id]
    );
    return result.rows[0];
  },

  /**
   * Get bookings for a vendor.
   */
  async findByVendor(vendorId, { status, limit = 50, offset = 0 } = {}) {
    let query = `
      SELECT b.*, u.name AS customer_name, u.email AS customer_email, u.phone AS customer_phone
      FROM bookings b
      JOIN users u ON b.customer_id = u.id
      WHERE b.vendor_id = $1
    `;
    const params = [vendorId];

    if (status) {
      params.push(status);
      query += ` AND b.booking_status = $${params.length}`;
    }

    query += ` ORDER BY b.created_at DESC`;
    params.push(limit);
    query += ` LIMIT $${params.length}`;
    params.push(offset);
    query += ` OFFSET $${params.length}`;

    const result = await pool.query(query, params);
    return result.rows;
  },

  /**
   * Get bookings for a customer.
   */
  async findByCustomer(customerId, { status, limit = 50, offset = 0 } = {}) {
    let query = `
      SELECT b.*, v.business_name, u.name AS vendor_name
      FROM bookings b
      JOIN vendors v ON b.vendor_id = v.id
      JOIN users u ON v.user_id = u.id
      WHERE b.customer_id = $1
    `;
    const params = [customerId];

    if (status) {
      params.push(status);
      query += ` AND b.booking_status = $${params.length}`;
    }

    query += ` ORDER BY b.created_at DESC`;
    params.push(limit);
    query += ` LIMIT $${params.length}`;
    params.push(offset);
    query += ` OFFSET $${params.length}`;

    const result = await pool.query(query, params);
    return result.rows;
  },

  /**
   * Update booking status.
   */
  async updateStatus(id, status, { setRespondedAt = false } = {}) {
    const respondedClause = setRespondedAt ? ', responded_at = CURRENT_TIMESTAMP' : '';
    const result = await pool.query(
      `UPDATE bookings SET booking_status = $1${respondedClause} WHERE id = $2 RETURNING *`,
      [status, id]
    );
    return result.rows[0];
  },

  /**
   * Get booking counts by status for a vendor (dashboard stats).
   */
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
