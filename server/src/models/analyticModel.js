import pool from '../config/database.js';

const AnalyticModel = {
  /**
   * Upsert an analytic entry for today — increment profileViews or clicks.
   */
  async upsertEntry(vendorId, field) {
    const today = new Date().toISOString().split('T')[0];
    const validFields = ['profile_views', 'clicks', 'booking_requests', 'revenue'];
    if (!validFields.includes(field)) {
      throw new Error(`Invalid analytic field: ${field}`);
    }

    const result = await pool.query(
      `INSERT INTO analytic_entries (vendor_id, date, ${field})
       VALUES ($1, $2, 1)
       ON CONFLICT (vendor_id, date)
       DO UPDATE SET ${field} = analytic_entries.${field} + 1,
                     updated_at = CURRENT_TIMESTAMP
       RETURNING *`,
      [vendorId, today]
    );
    return result.rows[0];
  },

  /**
   * Get aggregated overview metrics for a vendor within a date range.
   */
  async getOverview(vendorId, startDate, endDate) {
    const result = await pool.query(
      `SELECT
         COALESCE(SUM(profile_views), 0)::int AS profile_reach,
         COALESCE(SUM(clicks), 0)::int AS total_clicks,
         COALESCE(SUM(booking_requests), 0)::int AS total_requests,
         COALESCE(SUM(revenue), 0)::int AS total_revenue
       FROM analytic_entries
       WHERE vendor_id = $1 AND date BETWEEN $2 AND $3`,
      [vendorId, startDate, endDate]
    );
    return result.rows[0];
  },

  /**
   * Get revenue data grouped by month for chart rendering.
   */
  async getRevenue(vendorId, startDate, endDate) {
    const result = await pool.query(
      `SELECT
         TO_CHAR(date, 'Mon') AS month,
         EXTRACT(MONTH FROM date)::int AS month_num,
         COALESCE(SUM(revenue), 0)::int AS revenue
       FROM analytic_entries
       WHERE vendor_id = $1 AND date BETWEEN $2 AND $3
       GROUP BY TO_CHAR(date, 'Mon'), EXTRACT(MONTH FROM date)
       ORDER BY month_num`,
      [vendorId, startDate, endDate]
    );
    return result.rows;
  },

  /**
   * Get leaderboard ranking for vendor in their city.
   */
  async getLeaderboard(vendorId, city) {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const startDate = thirtyDaysAgo.toISOString().split('T')[0];
    const endDate = new Date().toISOString().split('T')[0];

    // Get all vendors in the same city ranked by revenue
    const result = await pool.query(
      `SELECT v.id, COALESCE(SUM(ae.revenue), 0)::int AS total_revenue
       FROM vendors v
       LEFT JOIN analytic_entries ae ON v.id = ae.vendor_id
         AND ae.date BETWEEN $1 AND $2
       WHERE v.city = $3
       GROUP BY v.id
       ORDER BY total_revenue DESC`,
      [startDate, endDate, city]
    );

    const vendors = result.rows;
    const total = vendors.length;
    const rankIndex = vendors.findIndex(v => v.id === vendorId);
    const rank = rankIndex >= 0 ? rankIndex + 1 : total;
    const percentile = total > 0 ? Math.round(((total - rank) / total) * 100) : 0;

    return { rank, total, percentile };
  },

  /**
   * Get average response time in minutes for a vendor.
   */
  async getAvgResponseTime(vendorId, startDate, endDate) {
    const result = await pool.query(
      `SELECT AVG(EXTRACT(EPOCH FROM (responded_at - created_at)) / 60)::int AS avg_minutes
       FROM bookings
       WHERE vendor_id = $1
         AND responded_at IS NOT NULL
         AND created_at BETWEEN $2 AND $3`,
      [vendorId, startDate, endDate]
    );
    return result.rows[0]?.avg_minutes || 0;
  },

  /**
   * Get booking rate: confirmed/completed bookings vs total requests.
   */
  async getBookingRate(vendorId, startDate, endDate) {
    const result = await pool.query(
      `SELECT
         COUNT(*)::int AS total,
         COUNT(*) FILTER (WHERE booking_status IN ('confirmed', 'completed'))::int AS confirmed
       FROM bookings
       WHERE vendor_id = $1 AND created_at BETWEEN $2 AND $3`,
      [vendorId, startDate, endDate]
    );
    const { total, confirmed } = result.rows[0];
    return total > 0 ? Math.round((confirmed / total) * 100 * 10) / 10 : 0;
  },
};

export default AnalyticModel;
