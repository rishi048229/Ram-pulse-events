import pool from '../config/database.js';
import logger from '../utils/logger.js';
import { httpError, withTransaction, notify } from '../utils/tx.js';
import ReviewService from './reviewService.js';
import LeadService from './leadService.js';
import VendorService from './vendorService.js';

const audit = (db, adminId, action, targetType, targetId, note) =>
  db.query(
    `INSERT INTO admin_actions (admin_id, action, target_type, target_id, note) VALUES ($1,$2,$3,$4,$5)`,
    [adminId, action, targetType, targetId, note || null]
  );

const AdminService = {
  async stats() {
    const res = await pool.query(`
      SELECT
        (SELECT COUNT(*)::int FROM vendors) AS vendors_total,
        (SELECT COUNT(*)::int FROM vendors WHERE onboarding_completed) AS vendors_onboarded,
        (SELECT COUNT(*)::int FROM vendors WHERE verification_status = 'verified') AS vendors_verified,
        (SELECT COUNT(*)::int FROM vendors WHERE verification_status = 'pending') AS vendors_pending,
        (SELECT COUNT(*)::int FROM vendors WHERE listing_complete) AS listings_complete,
        (SELECT COUNT(*)::int FROM vendors WHERE created_at > now() - interval '7 days') AS vendors_new_7d,
        (SELECT COUNT(*)::int FROM users WHERE role = 'customer' AND email NOT LIKE 'offline.%@infiesta.local') AS customers_total,
        (SELECT COUNT(*)::int FROM leads WHERE created_at > now() - interval '30 days') AS leads_30d,
        (SELECT COUNT(*)::int FROM leads WHERE unlocked_at > now() - interval '30 days') AS leads_unlocked_30d,
        (SELECT COUNT(*)::int FROM bookings WHERE source = 'platform' AND created_at > now() - interval '30 days') AS bookings_30d,
        (SELECT COUNT(*)::int FROM bookings WHERE source = 'platform' AND booking_status IN ('accepted','confirmed','completed')
            AND created_at > now() - interval '30 days') AS bookings_confirmed_30d,
        (SELECT COUNT(*)::int FROM reviews WHERE status = 'under_review'
            OR (reported_at IS NOT NULL AND status = 'published')) AS reviews_queue,
        (SELECT COUNT(*)::int FROM leads WHERE refund_status = 'requested') AS refunds_queue,
        (SELECT COUNT(*)::int FROM vendor_subscriptions WHERE status = 'active' AND period_end > now()) AS paying_vendors,
        (SELECT COALESCE(SUM(total), 0)::numeric FROM platform_orders
          WHERE status = 'paid' AND paid_at > now() - interval '30 days') AS revenue_30d`);
    const byCategory = await pool.query(
      `SELECT COALESCE(category, 'No category') AS category, COUNT(*)::int AS count
         FROM vendors GROUP BY 1 ORDER BY 2 DESC LIMIT 20`
    );
    return { ...res.rows[0], by_category: byCategory.rows };
  },

  async listVendors({ status = 'pending', q, limit = 50, offset = 0 } = {}) {
    const params = [];
    const where = [];
    if (['pending', 'verified', 'rejected', 'unsubmitted'].includes(status)) {
      params.push(status);
      where.push(`v.verification_status = $${params.length}`);
    }
    if (q) {
      params.push(String(q).slice(0, 100));
      where.push(`(v.business_name ILIKE '%' || $${params.length} || '%' OR u.email ILIKE '%' || $${params.length} || '%'
                   OR u.phone ILIKE '%' || $${params.length} || '%' OR v.city ILIKE '%' || $${params.length} || '%')`);
    }
    params.push(Math.min(limit, 100), offset);
    const res = await pool.query(
      `SELECT v.id, v.business_name, v.category, v.business_type, v.city, v.experience,
              v.verification_status, v.verification_note, v.verification_submitted_at, v.verified_at,
              v.onboarding_completed, v.listing_complete, v.profile_completed_percentage,
              v.rating, v.total_reviews, v.created_at,
              u.name AS owner_name, u.email, u.phone,
              (v.aadhaar_url IS NOT NULL)::int + (v.pan_card_url IS NOT NULL)::int
                + (v.business_proof_url IS NOT NULL)::int + (v.selfie_url IS NOT NULL)::int AS documents_count,
              COUNT(*) OVER() AS total_count
         FROM vendors v JOIN users u ON u.id = v.user_id
        ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
        ORDER BY v.verification_submitted_at ASC NULLS LAST, v.created_at DESC
        LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );
    return {
      vendors: res.rows.map(({ total_count, ...v }) => v),
      total: res.rows.length ? Number(res.rows[0].total_count) : 0,
    };
  },

  /** Everything an admin needs to verify one vendor, including KYC documents. */
  async getVendor(id) {
    const res = await pool.query(
      `SELECT v.*, u.name AS owner_name, u.email, u.phone, u.created_at AS account_created_at, u.last_login
         FROM vendors v JOIN users u ON u.id = v.user_id WHERE v.id = $1`,
      [id]
    );
    const vendor = res.rows[0];
    if (!vendor) throw httpError(404, 'Vendor not found.', 'VENDOR_NOT_FOUND');
    const [bank, history, media] = await Promise.all([
      pool.query(
        `SELECT account_holder_name, bank_name, ifsc_code, upi_id, is_verified,
                RIGHT(account_number, 4) AS account_last4
           FROM vendor_financials WHERE vendor_id = $1`,
        [id]
      ),
      pool.query(
        `SELECT a.action, a.note, a.created_at, u.name AS admin_name
           FROM admin_actions a JOIN users u ON u.id = a.admin_id
          WHERE a.target_type = 'vendor' AND a.target_id = $1 ORDER BY a.created_at DESC LIMIT 20`,
        [id]
      ),
      pool.query(`SELECT COUNT(*)::int AS n FROM media WHERE vendor_id = $1`, [id]),
    ]);
    return { vendor, bank: bank.rows[0] || null, history: history.rows, media_count: media.rows[0].n };
  },

  async decideVerification(adminId, vendorId, { action, note }) {
    if (!['approve', 'reject'].includes(action)) throw httpError(400, 'Action must be approve or reject.', 'VALIDATION');
    const reason = note ? String(note).trim().slice(0, 500) : '';
    if (action === 'reject' && reason.length < 10) {
      throw httpError(400, 'Tell the vendor what to fix (at least 10 characters).', 'REASON_REQUIRED');
    }
    return withTransaction(async (client) => {
      const res = await client.query(
        `UPDATE vendors SET
            verified_status = $2,
            verification_status = $3,
            verification_note = $4,
            verified_at = CASE WHEN $2 THEN now() ELSE NULL END,
            updated_at = now()
          WHERE id = $1
          RETURNING id, user_id, business_name, verification_status`,
        [vendorId, action === 'approve', action === 'approve' ? 'verified' : 'rejected', reason || null]
      );
      const vendor = res.rows[0];
      if (!vendor) throw httpError(404, 'Vendor not found.', 'VENDOR_NOT_FOUND');
      await audit(client, adminId, `verification_${action}`, 'vendor', vendorId, reason);
      await notify(
        client, vendor.user_id,
        action === 'approve' ? 'You are verified' : 'Verification needs your attention',
        action === 'approve'
          ? `${vendor.business_name} now shows the Verified badge to customers.`
          : `We could not verify ${vendor.business_name} yet: ${reason}`,
        { kind: 'verification', link: '/portal/profile?tab=verification', email: true }
      );
      logger.info(`Vendor ${vendorId} verification ${action} by admin ${adminId}`);
      return vendor;
    }).then(async (vendor) => {
      await VendorService.refreshCompletion(vendorId);
      return vendor;
    });
  },

  async reviewQueue() {
    const res = await pool.query(
      `SELECT r.id, r.rating, r.comment, r.status, r.verification, r.flags, r.reported_at, r.report_reason,
              r.created_at, v.id AS vendor_id, v.business_name,
              cu.name AS customer_name, cu.email AS customer_email, cu.created_at AS customer_since,
              b.event_type, b.event_date, b.total_price, b.created_at AS booked_at, b.completed_at
         FROM reviews r
         JOIN vendors v ON v.id = r.vendor_id
         JOIN users cu ON cu.id = r.customer_id
         JOIN bookings b ON b.id = r.booking_id
        WHERE r.status = 'under_review' OR (r.reported_at IS NOT NULL AND r.status = 'published')
        ORDER BY r.created_at LIMIT 200`
    );
    return res.rows;
  },

  async moderateReview(adminId, reviewId, status) {
    const review = await ReviewService.moderate(reviewId, status);
    // A reported review that is kept stays published; clear the report so it leaves the queue.
    if (status === 'published') {
      await pool.query(`UPDATE reviews SET reported_at = NULL WHERE id = $1`, [reviewId]);
    }
    await audit(pool, adminId, `review_${status}`, 'review', reviewId);
    return review;
  },

  async refundQueue() {
    const res = await pool.query(
      `SELECT l.id, l.event_type, l.event_date, l.guest_count, l.budget, l.location, l.message,
              l.unlocked_at, l.unlock_source, l.refund_reason, l.updated_at AS requested_at,
              v.id AS vendor_id, v.business_name,
              cu.name AS customer_name, cu.phone AS customer_phone, cu.email AS customer_email,
              (SELECT COUNT(*)::int FROM leads x WHERE x.vendor_id = l.vendor_id AND x.refund_status IS NOT NULL) AS vendor_refund_requests,
              (SELECT COUNT(*)::int FROM leads x WHERE x.vendor_id = l.vendor_id AND x.unlocked_at IS NOT NULL) AS vendor_unlocks
         FROM leads l
         JOIN vendors v ON v.id = l.vendor_id
         JOIN users cu ON cu.id = l.customer_id
        WHERE l.refund_status = 'requested'
        ORDER BY l.updated_at LIMIT 200`
    );
    return res.rows;
  },

  async resolveRefund(adminId, leadId, approve) {
    const result = await LeadService.resolveRefund(leadId, approve);
    await audit(pool, adminId, approve ? 'lead_refund_approved' : 'lead_refund_rejected', 'lead', leadId);
    const owner = await pool.query(
      `SELECT v.user_id FROM leads l JOIN vendors v ON v.id = l.vendor_id WHERE l.id = $1`, [leadId]
    );
    await notify(
      pool, owner.rows[0]?.user_id,
      approve ? 'Lead unlock returned' : 'Lead report reviewed',
      approve
        ? 'We checked the lead you reported and added one lead credit back to your account.'
        : 'We checked the lead you reported and found it genuine, so the unlock was not returned.',
      { kind: 'lead', link: '/portal/leads' }
    );
    return result;
  },
};

export default AdminService;
