import pool from '../config/database.js';
import logger from '../utils/logger.js';
import { httpError, withTransaction, notify } from '../utils/tx.js';
import PlanService from './planService.js';
import { LEAD_REFUND_WINDOW_DAYS } from '../config/plans.js';

/**
 * What a vendor sees for a lead. Event details are always visible so the vendor can judge
 * the lead before spending an unlock; the customer's identity and contact are not.
 */
const LEAD_SELECT = `
  SELECT l.id, l.source, l.event_type, l.event_date, l.guest_count, l.budget, l.location,
         l.message, l.status, l.unlocked_at, l.unlock_source, l.refund_status, l.booking_id,
         l.created_at, b.booking_status, b.slot,
         (l.unlocked_at IS NOT NULL) AS unlocked,
         CASE WHEN l.unlocked_at IS NOT NULL THEN u.name
              ELSE split_part(u.name, ' ', 1) END AS customer_name,
         CASE WHEN l.unlocked_at IS NOT NULL THEN u.phone END AS customer_phone,
         CASE WHEN l.unlocked_at IS NOT NULL THEN u.email END AS customer_email,
         CASE WHEN l.unlocked_at IS NOT NULL THEN l.customer_id END AS customer_id
    FROM leads l
    JOIN users u ON u.id = l.customer_id
    LEFT JOIN bookings b ON b.id = l.booking_id`;

const LeadService = {
  /** Customer sends an enquiry to one vendor (no date is held). */
  async createEnquiry(customerId, { vendor_id, event_type, event_date, guest_count, budget, location, message }) {
    const vendor = await pool.query(`SELECT id, user_id, business_name FROM vendors WHERE id = $1`, [vendor_id]);
    if (!vendor.rows[0]) throw httpError(404, 'Vendor not found.', 'VENDOR_NOT_FOUND');
    if (vendor.rows[0].user_id === customerId) throw httpError(400, 'You cannot enquire with your own business.', 'SELF_ENQUIRY');

    // One open enquiry per customer/vendor/date per day — stops accidental and spam repeats.
    const dup = await pool.query(
      `SELECT id FROM leads
        WHERE customer_id = $1 AND vendor_id = $2 AND source = 'enquiry'
          AND event_date IS NOT DISTINCT FROM $3 AND created_at > now() - interval '24 hours' LIMIT 1`,
      [customerId, vendor_id, event_date || null]
    );
    if (dup.rows[0]) return { id: dup.rows[0].id, duplicate: true };

    const daily = await pool.query(
      `SELECT COUNT(*)::int AS n FROM leads WHERE customer_id = $1 AND created_at > now() - interval '24 hours'`,
      [customerId]
    );
    if (daily.rows[0].n >= 15) throw httpError(429, 'Too many enquiries today. Please try again tomorrow.', 'ENQUIRY_LIMIT');

    const lead = await pool.query(
      `INSERT INTO leads (vendor_id, customer_id, source, event_type, event_date, guest_count, budget, location, message)
       VALUES ($1,$2,'enquiry',$3,$4,$5,$6,$7,$8) RETURNING id, created_at`,
      [vendor_id, customerId, event_type || null, event_date || null, parseInt(guest_count, 10) || null,
        Number(budget) || null, location || null, message ? String(message).slice(0, 1000) : null]
    );
    await notify(pool, vendor.rows[0].user_id, 'New enquiry', `You have a new ${event_type || 'event'} enquiry.`, { kind: 'lead', link: '/portal/leads', email: true });
    return { ...lead.rows[0], duplicate: false };
  },

  async listForVendor(vendorId, { status, limit = 50, offset = 0 } = {}) {
    const params = [vendorId];
    let where = `WHERE l.vendor_id = $1`;
    if (status === 'locked') where += ` AND l.unlocked_at IS NULL`;
    else if (status) { params.push(status); where += ` AND l.status = $${params.length}`; }
    params.push(Math.min(limit, 100), offset);
    const res = await pool.query(
      `${LEAD_SELECT} ${where} ORDER BY l.created_at DESC LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );
    return res.rows;
  },

  async getForVendor(vendorId, leadId, db = pool) {
    const res = await db.query(`${LEAD_SELECT} WHERE l.vendor_id = $1 AND l.id = $2`, [vendorId, leadId]);
    return res.rows[0];
  },

  /**
   * Unlock a lead: monthly plan quota first, then purchased credits.
   * Runs inside the caller's transaction when `client` is given (booking acceptance does
   * this). The vendor row lock makes concurrent unlocks spend the allowance exactly once.
   */
  async unlockWithClient(client, vendorId, leadId) {
    await client.query(`SELECT id FROM vendors WHERE id = $1 FOR UPDATE`, [vendorId]);
    const res = await client.query(`SELECT * FROM leads WHERE id = $1 AND vendor_id = $2 FOR UPDATE`, [leadId, vendorId]);
    const lead = res.rows[0];
    if (!lead) throw httpError(404, 'Lead not found.', 'LEAD_NOT_FOUND');
    if (lead.unlocked_at) return { alreadyUnlocked: true, source: lead.unlock_source };

    const ent = await PlanService.getEntitlements(vendorId, client);
    let source;
    if (ent.leads.remaining > 0) {
      source = 'plan';
    } else if (ent.leads.credits > 0) {
      source = 'credit';
      await client.query(`UPDATE vendors SET lead_credits = lead_credits - 1 WHERE id = $1`, [vendorId]);
      await client.query(
        `INSERT INTO lead_credit_ledger (vendor_id, delta, reason, ref_id) VALUES ($1, -1, 'unlock', $2)`,
        [vendorId, leadId]
      );
    } else {
      throw httpError(402, `You have used all ${ent.leads.quota} lead unlocks on the ${ent.plan.name} plan this month. Upgrade or buy lead credits to continue.`,
        'LEAD_QUOTA_EXHAUSTED', { plan: ent.plan.code, quota: ent.leads.quota });
    }

    await client.query(
      `UPDATE leads SET unlocked_at = now(), unlock_source = $1,
              status = CASE WHEN status = 'new' THEN 'unlocked' ELSE status END, updated_at = now()
        WHERE id = $2`,
      [source, leadId]
    );
    logger.info(`Lead ${leadId} unlocked by vendor ${vendorId} via ${source}`);
    return { alreadyUnlocked: false, source };
  },

  async unlock(vendorId, leadId) {
    return withTransaction(async (client) => {
      const result = await this.unlockWithClient(client, vendorId, leadId);
      const lead = await this.getForVendor(vendorId, leadId, client);
      return { ...result, lead };
    });
  },

  async updateStatus(vendorId, leadId, status) {
    if (!['contacted', 'quoted', 'won', 'lost'].includes(status)) {
      throw httpError(400, 'Invalid lead status.', 'INVALID_STATUS');
    }
    const res = await pool.query(
      `UPDATE leads SET status = $1, updated_at = now()
        WHERE id = $2 AND vendor_id = $3 AND unlocked_at IS NOT NULL RETURNING id`,
      [status, leadId, vendorId]
    );
    if (!res.rows[0]) throw httpError(409, 'Unlock this lead before updating it.', 'LEAD_LOCKED');
    return this.getForVendor(vendorId, leadId);
  },

  /** Vendor reports a bad lead (wrong number, fake, not planning an event). Reviewed by admin. */
  async requestRefund(vendorId, leadId, reason) {
    if (!reason || String(reason).trim().length < 10) {
      throw httpError(400, 'Tell us what was wrong with this lead (at least 10 characters).', 'REASON_REQUIRED');
    }
    const res = await pool.query(
      `UPDATE leads SET refund_status = 'requested', refund_reason = $1, updated_at = now()
        WHERE id = $2 AND vendor_id = $3 AND unlocked_at IS NOT NULL AND refund_status IS NULL
          AND status <> 'won' AND unlocked_at > now() - ($4 || ' days')::interval
        RETURNING id`,
      [String(reason).trim().slice(0, 500), leadId, vendorId, LEAD_REFUND_WINDOW_DAYS]
    );
    if (!res.rows[0]) {
      throw httpError(409, `Refunds can be requested once, within ${LEAD_REFUND_WINDOW_DAYS} days of unlocking, for leads that were not won.`, 'REFUND_NOT_ALLOWED');
    }
    return this.getForVendor(vendorId, leadId);
  },

  /** Admin decision on a reported lead. Approval returns one credit to the vendor. */
  async resolveRefund(leadId, approve) {
    return withTransaction(async (client) => {
      const res = await client.query(
        `UPDATE leads SET refund_status = $1, updated_at = now()
          WHERE id = $2 AND refund_status = 'requested' RETURNING id, vendor_id`,
        [approve ? 'refunded' : 'rejected', leadId]
      );
      const lead = res.rows[0];
      if (!lead) throw httpError(404, 'No pending refund request for this lead.', 'REFUND_NOT_FOUND');
      if (approve) {
        await client.query(`UPDATE vendors SET lead_credits = lead_credits + 1 WHERE id = $1`, [lead.vendor_id]);
        await client.query(
          `INSERT INTO lead_credit_ledger (vendor_id, delta, reason, ref_id) VALUES ($1, 1, 'refund', $2)`,
          [lead.vendor_id, leadId]
        );
      }
      return { id: leadId, refund_status: approve ? 'refunded' : 'rejected' };
    });
  },

  async summary(vendorId) {
    const res = await pool.query(
      `SELECT COUNT(*)::int AS total,
              COUNT(*) FILTER (WHERE unlocked_at IS NULL)::int AS locked,
              COUNT(*) FILTER (WHERE status = 'won')::int AS won,
              COUNT(*) FILTER (WHERE created_at > now() - interval '30 days')::int AS last30
         FROM leads WHERE vendor_id = $1`,
      [vendorId]
    );
    return res.rows[0];
  },
};

export default LeadService;
