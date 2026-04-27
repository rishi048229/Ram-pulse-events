import pool from '../config/database.js';

const VendorPaymentModel = {
  /**
   * Get vendor payments with pagination and filters.
   */
  async findByVendor(vendorId, { page = 1, limit = 10, status, startDate, endDate } = {}) {
    const offset = (page - 1) * limit;
    let query = `
      SELECT vp.*,
             b.event_type, b.event_date,
             u.name AS client_name
      FROM vendor_payments vp
      LEFT JOIN bookings b ON vp.booking_id = b.id
      LEFT JOIN users u ON b.customer_id = u.id
      WHERE vp.vendor_id = $1
    `;
    const params = [vendorId];

    if (status) {
      params.push(status);
      query += ` AND vp.status = $${params.length}`;
    }
    if (startDate) {
      params.push(startDate);
      query += ` AND vp.created_at >= $${params.length}`;
    }
    if (endDate) {
      params.push(endDate);
      query += ` AND vp.created_at <= $${params.length}`;
    }

    // Get total count
    const countQuery = query.replace(/SELECT vp\.\*.*?FROM/s, 'SELECT COUNT(*)::int AS total FROM');
    const countResult = await pool.query(countQuery, params);
    const total = countResult.rows[0]?.total || 0;

    // Get paginated results
    query += ` ORDER BY vp.created_at DESC`;
    params.push(limit);
    query += ` LIMIT $${params.length}`;
    params.push(offset);
    query += ` OFFSET $${params.length}`;

    const result = await pool.query(query, params);

    return {
      payments: result.rows,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  },

  /**
   * Get payment statistics for a vendor.
   */
  async getStats(vendorId) {
    const feePercent = parseFloat(process.env.PLATFORM_FEE_PERCENT || '2.5');

    const result = await pool.query(
      `SELECT
         COALESCE(SUM(amount) FILTER (WHERE status = 'SETTLED'), 0)::int AS cumulative_revenue,
         COALESCE(SUM(amount) FILTER (WHERE status = 'PENDING'), 0)::int AS pending_settlement,
         COALESCE(SUM(amount) FILTER (WHERE status = 'SETTLED'
           AND EXTRACT(MONTH FROM created_at) = EXTRACT(MONTH FROM CURRENT_DATE)
           AND EXTRACT(YEAR FROM created_at) = EXTRACT(YEAR FROM CURRENT_DATE)
         ), 0)::int AS this_month,
         COALESCE(SUM(amount) FILTER (WHERE status = 'SETTLED'
           AND EXTRACT(MONTH FROM created_at) = EXTRACT(MONTH FROM CURRENT_DATE - INTERVAL '1 month')
           AND EXTRACT(YEAR FROM created_at) = EXTRACT(YEAR FROM CURRENT_DATE - INTERVAL '1 month')
         ), 0)::int AS last_month
       FROM vendor_payments
       WHERE vendor_id = $1`,
      [vendorId]
    );

    const { cumulative_revenue, pending_settlement, this_month, last_month } = result.rows[0];
    const momGrowth = last_month > 0 ? Math.round(((this_month - last_month) / last_month) * 100 * 10) / 10 : 0;
    const escrowAndFees = Math.round(cumulative_revenue * (feePercent / 100));

    return {
      cumulativeRevenue: cumulative_revenue,
      momGrowth,
      pendingSettlement: pending_settlement,
      escrowAndFees,
    };
  },

  /**
   * Get all vendor payments for CSV export (no pagination).
   */
  async findAllForExport(vendorId) {
    const result = await pool.query(
      `SELECT vp.created_at, b.event_type, vp.transaction_id, vp.amount, vp.status
       FROM vendor_payments vp
       LEFT JOIN bookings b ON vp.booking_id = b.id
       WHERE vp.vendor_id = $1
       ORDER BY vp.created_at DESC`,
      [vendorId]
    );
    return result.rows;
  },

  /**
   * Create a new payment/withdrawal record.
   */
  async create({ vendor_id, booking_id, amount, status = 'PENDING', transaction_id, payout_date }) {
    const result = await pool.query(
      `INSERT INTO vendor_payments (vendor_id, booking_id, amount, status, transaction_id, payout_date)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [vendor_id, booking_id || null, amount, status, transaction_id || null, payout_date || null]
    );
    return result.rows[0];
  },
};

export default VendorPaymentModel;
