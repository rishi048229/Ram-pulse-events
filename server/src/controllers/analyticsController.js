import AnalyticModel from '../models/analyticModel.js';
import VendorModel from '../models/vendorModel.js';
import ServiceModel from '../models/serviceModel.js';
import pool from '../config/database.js';
import { linearRegression } from '../utils/regression.js';

/**
 * Helper to compute date range from period string.
 */
function getDateRange(period) {
  const end = new Date();
  const start = new Date();

  switch (period) {
    case '7D': start.setDate(end.getDate() - 7); break;
    case '30D': start.setDate(end.getDate() - 30); break;
    case '3M': start.setMonth(end.getMonth() - 3); break;
    case '1Y': start.setFullYear(end.getFullYear() - 1); break;
    default: start.setDate(end.getDate() - 30);
  }

  return {
    startDate: start.toISOString().split('T')[0],
    endDate: end.toISOString().split('T')[0],
  };
}

/**
 * GET /api/analytics/overview
 */
export const getOverview = async (req, res, next) => {
  try {
    const vendor = await VendorModel.findByUserId(req.user.id);
    if (!vendor) return res.status(404).json({ error: 'Vendor profile not found.' });

    const { period = '30D' } = req.query;
    const { startDate, endDate } = getDateRange(period);

    const [overview, bookingRate, avgResponseTime] = await Promise.all([
      AnalyticModel.getOverview(vendor.id, startDate, endDate),
      AnalyticModel.getBookingRate(vendor.id, startDate, endDate),
      AnalyticModel.getAvgResponseTime(vendor.id, startDate, endDate),
    ]);

    const profileReach = overview.profile_reach;
    const totalClicks = overview.total_clicks;
    const ctr = profileReach > 0 ? Math.round((totalClicks / profileReach) * 100 * 10) / 10 : 0;

    res.status(200).json({
      bookingRate,
      profileReach,
      ctr,
      avgResponseTime,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/analytics/revenue
 */
export const getRevenue = async (req, res, next) => {
  try {
    const vendor = await VendorModel.findByUserId(req.user.id);
    if (!vendor) return res.status(404).json({ error: 'Vendor profile not found.' });

    const { period = '1Y' } = req.query;
    const { startDate, endDate } = getDateRange(period);

    const currentYear = await AnalyticModel.getRevenue(vendor.id, startDate, endDate);

    // Generate projection using linear regression on the existing data
    const dataPoints = currentYear.map((d, i) => ({ x: i, y: d.revenue }));
    let projection = [];

    if (dataPoints.length >= 2) {
      const { slope, intercept } = linearRegression(dataPoints);
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const lastMonthNum = currentYear.length > 0 ? currentYear[currentYear.length - 1].month_num : new Date().getMonth() + 1;

      for (let i = 1; i <= 3; i++) {
        const projMonthIndex = (lastMonthNum - 1 + i) % 12;
        const projectedRevenue = Math.max(0, Math.round(slope * (dataPoints.length + i - 1) + intercept));
        projection.push({
          month: monthNames[projMonthIndex],
          revenue: projectedRevenue,
        });
      }
    }

    res.status(200).json({
      currentYear,
      projection,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/analytics/leaderboard
 */
export const getLeaderboard = async (req, res, next) => {
  try {
    const vendor = await VendorModel.findByUserId(req.user.id);
    if (!vendor) return res.status(404).json({ error: 'Vendor profile not found.' });

    const leaderboard = await AnalyticModel.getLeaderboard(vendor.id, vendor.city || 'Unknown');
    res.status(200).json(leaderboard);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/analytics/suggestions
 */
export const getSuggestions = async (req, res, next) => {
  try {
    const vendor = await VendorModel.findByUserId(req.user.id);
    if (!vendor) return res.status(404).json({ error: 'Vendor profile not found.' });

    const suggestions = [];
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const startDate = thirtyDaysAgo.toISOString().split('T')[0];
    const endDate = new Date().toISOString().split('T')[0];

    // Check 1 — Price too high
    try {
      const avgResult = await pool.query(
        `SELECT AVG(base_price)::int AS avg_price
         FROM vendor_services
         WHERE category = (
           SELECT category FROM vendor_services WHERE vendor_id = $1 LIMIT 1
         )
         AND vendor_id IN (SELECT id FROM vendors WHERE city = $2)`,
        [vendor.id, vendor.city]
      );
      const vendorAvgResult = await pool.query(
        `SELECT AVG(base_price)::int AS avg_price FROM vendor_services WHERE vendor_id = $1`,
        [vendor.id]
      );
      const cityAvg = avgResult.rows[0]?.avg_price || 0;
      const vendorAvg = vendorAvgResult.rows[0]?.avg_price || 0;
      if (cityAvg > 0 && vendorAvg > cityAvg * 1.2) {
        suggestions.push({
          id: 'high_price',
          title: 'Your prices are above market average',
          action: 'Consider adding a budget starter package',
          cta: '/portal/services',
        });
      }
    } catch (e) { /* skip check */ }

    // Check 2 — No packages
    try {
      const noPackagesResult = await pool.query(
        `SELECT vs.id FROM vendor_services vs
         LEFT JOIN vendor_packages vp ON vp.vendor_service_id = vs.id
         WHERE vs.vendor_id = $1
         GROUP BY vs.id
         HAVING COUNT(vp.id) = 0
         LIMIT 1`,
        [vendor.id]
      );
      if (noPackagesResult.rows.length > 0) {
        suggestions.push({
          id: 'no_packages',
          title: 'Add packages to get 2x more inquiries',
          action: 'Vendors with 3+ packages receive significantly more bookings',
          cta: '/portal/services',
        });
      }
    } catch (e) { /* skip check */ }

    // Check 3 — Slow response time
    try {
      const avgTime = await AnalyticModel.getAvgResponseTime(vendor.id, startDate, endDate);
      if (avgTime > 120) {
        suggestions.push({
          id: 'slow_response',
          title: 'Respond faster to win more bookings',
          action: 'Your avg response time is over 2 hours. Aim for under 30 minutes.',
          cta: '/portal/messages',
        });
      }
    } catch (e) { /* skip check */ }

    // Check 4 — No portfolio images
    try {
      const mediaResult = await pool.query(
        `SELECT COUNT(*)::int AS count FROM media WHERE vendor_id = $1`,
        [vendor.id]
      );
      if (mediaResult.rows[0]?.count === 0) {
        suggestions.push({
          id: 'no_photos',
          title: 'Add photos to increase profile views by 40%',
          action: 'Profiles with galleries get significantly more clicks',
          cta: '/portal/profile',
        });
      }
    } catch (e) { /* skip check */ }

    // Check 5 — Low CTR
    try {
      const overview = await AnalyticModel.getOverview(vendor.id, startDate, endDate);
      const ctr = overview.profile_reach > 0
        ? (overview.total_clicks / overview.profile_reach) * 100
        : 0;
      if (overview.profile_reach > 10 && ctr < 3) {
        suggestions.push({
          id: 'low_ctr',
          title: 'Your profile gets views but few clicks',
          action: 'Update your cover image and headline to attract more inquiries',
          cta: '/portal/profile',
        });
      }
    } catch (e) { /* skip check */ }

    res.status(200).json({ suggestions });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/analytics/track
 */
export const trackEvent = async (req, res, next) => {
  try {
    const { type, vendorId } = req.body;

    if (!type || !['VIEW', 'CLICK'].includes(type)) {
      return res.status(400).json({ error: 'Invalid type. Must be VIEW or CLICK.' });
    }
    if (!vendorId) {
      return res.status(400).json({ error: 'vendorId is required.' });
    }

    const field = type === 'VIEW' ? 'profile_views' : 'clicks';
    await AnalyticModel.upsertEntry(vendorId, field);

    res.status(200).json({ success: true });
  } catch (error) {
    next(error);
  }
};
