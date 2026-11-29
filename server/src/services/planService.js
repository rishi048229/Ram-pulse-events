import crypto from 'crypto';
import pool from '../config/database.js';
import logger from '../utils/logger.js';
import { httpError, withTransaction } from '../utils/tx.js';
import {
  PLANS, LEAD_PACKS, CUSTOMER_PRICING, GST_PERCENT, TRIAL_DAYS, TRIAL_PLAN, DEFAULT_PLAN,
  CREDIT_VALIDITY_DAYS, getPlan, getLeadPack, withGst,
} from '../config/plans.js';

// Lead quotas reset on the 1st of each month, India time.
const MONTH_START_SQL = `(date_trunc('month', now() AT TIME ZONE 'Asia/Kolkata') AT TIME ZONE 'Asia/Kolkata')`;

const razorpayConfigured = () => !!(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
const mockPaymentsAllowed = () =>
  process.env.NODE_ENV !== 'production' && process.env.ALLOW_MOCK_PAYMENTS === 'true';

const PlanService = {
  catalog() {
    return {
      plans: PLANS,
      leadPacks: LEAD_PACKS,
      customerPricing: CUSTOMER_PRICING,
      gstPercent: GST_PERCENT,
      trialDays: TRIAL_DAYS,
      trialPlan: TRIAL_PLAN,
      paymentsAvailable: razorpayConfigured() || mockPaymentsAllowed(),
    };
  },

  /**
   * The vendor's live subscription. New vendors are placed on the launch trial the first
   * time this is called; when nothing is live they fall back to the free plan.
   */
  async getSubscription(vendorId, db = pool) {
    const live = await db.query(
      `SELECT s.* FROM vendor_subscriptions s
        WHERE s.vendor_id = $1 AND s.status IN ('trial','active') AND s.period_end > now()
        ORDER BY (s.status = 'active') DESC, s.period_end DESC LIMIT 1`,
      [vendorId]
    );
    if (live.rows[0]) return live.rows[0];

    const any = await db.query(`SELECT 1 FROM vendor_subscriptions WHERE vendor_id = $1 LIMIT 1`, [vendorId]);
    if (any.rows.length === 0) {
      const trial = await db.query(
        `INSERT INTO vendor_subscriptions (vendor_id, plan_code, status, billing_cycle, period_start, period_end)
         SELECT v.id, $2, 'trial', 'trial', v.created_at, v.created_at + ($3 || ' days')::interval
           FROM vendors v WHERE v.id = $1
         RETURNING *`,
        [vendorId, TRIAL_PLAN, TRIAL_DAYS]
      );
      if (trial.rows[0] && new Date(trial.rows[0].period_end) > new Date()) return trial.rows[0];
    }
    return null;
  },

  /** Plan, quota usage and feature limits for a vendor. Pass a tx client to read inside a transaction. */
  async getEntitlements(vendorId, db = pool) {
    const sub = await this.getSubscription(vendorId, db);
    const plan = getPlan(sub?.plan_code) || getPlan(DEFAULT_PLAN);

    const usage = await db.query(
      `SELECT
         (SELECT COUNT(*)::int FROM leads
           WHERE vendor_id = $1 AND unlock_source = 'plan' AND unlocked_at >= ${MONTH_START_SQL}) AS used,
         (SELECT COUNT(*)::int FROM leads
           WHERE vendor_id = $1 AND created_at >= ${MONTH_START_SQL}) AS received,
         (SELECT lead_credits FROM vendors WHERE id = $1) AS credits,
         (${MONTH_START_SQL} + interval '1 month') AS resets_at`,
      [vendorId]
    );
    const { used, received, credits, resets_at } = usage.rows[0];

    return {
      plan: { code: plan.code, name: plan.name, price_monthly: plan.price_monthly, price_yearly: plan.price_yearly },
      status: sub ? sub.status : 'free',
      billingCycle: sub?.billing_cycle || null,
      periodEnd: sub?.period_end || null,
      daysLeft: sub ? Math.max(0, Math.ceil((new Date(sub.period_end) - Date.now()) / 86400000)) : null,
      features: plan.features,
      leads: {
        quota: plan.lead_quota,
        used,
        remaining: Math.max(0, plan.lead_quota - used),
        receivedThisMonth: received,
        credits: credits || 0,
        resetsAt: resets_at,
      },
    };
  },

  /**
   * Create a checkout order for a plan or a lead pack.
   * Uses Razorpay when RAZORPAY_KEY_ID/SECRET are set; in development a mock provider can
   * be enabled with ALLOW_MOCK_PAYMENTS=true so the flow is testable without keys.
   */
  async createOrder(vendorId, { purpose, item_code, billing_cycle }) {
    let base;
    let cycle = null;
    if (purpose === 'subscription') {
      const plan = getPlan(item_code);
      if (!plan || plan.price_monthly === 0) throw httpError(400, 'Choose a paid plan.', 'INVALID_PLAN');
      cycle = billing_cycle === 'yearly' ? 'yearly' : 'monthly';
      base = cycle === 'yearly' ? plan.price_yearly : plan.price_monthly;
    } else if (purpose === 'lead_pack') {
      const pack = getLeadPack(item_code);
      if (!pack) throw httpError(400, 'Unknown lead pack.', 'INVALID_PACK');
      base = pack.price;
    } else {
      throw httpError(400, 'Unknown purchase type.', 'INVALID_PURPOSE');
    }

    const { amount, gst, total } = withGst(base);
    let provider;
    let providerOrderId;

    if (razorpayConfigured()) {
      provider = 'razorpay';
      const auth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString('base64');
      const resp = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: { Authorization: `Basic ${auth}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: Math.round(total * 100),
          currency: 'INR',
          receipt: `v_${String(vendorId).slice(0, 8)}_${Date.now()}`,
          notes: { purpose, item_code },
        }),
      });
      if (!resp.ok) {
        logger.error(`Razorpay order failed: ${resp.status} ${await resp.text()}`);
        throw httpError(502, 'Payment gateway is unavailable. Please try again.', 'GATEWAY_ERROR');
      }
      providerOrderId = (await resp.json()).id;
    } else if (mockPaymentsAllowed()) {
      provider = 'mock';
      providerOrderId = `mock_${crypto.randomBytes(8).toString('hex')}`;
    } else {
      throw httpError(503, 'Online payments are not enabled yet.', 'PAYMENTS_NOT_CONFIGURED');
    }

    const order = await pool.query(
      `INSERT INTO platform_orders (vendor_id, purpose, item_code, billing_cycle, amount, gst_amount, total, provider, provider_order_id)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [vendorId, purpose, item_code, cycle, amount, gst, total, provider, providerOrderId]
    );

    return {
      order: order.rows[0],
      checkout: {
        provider,
        orderId: providerOrderId,
        amountPaise: Math.round(total * 100),
        currency: 'INR',
        keyId: provider === 'razorpay' ? process.env.RAZORPAY_KEY_ID : null,
      },
    };
  },

  /** Verify the gateway signature and activate what was bought. Safe to call twice. */
  async confirmOrder(vendorId, { provider_order_id, provider_payment_id, signature }) {
    return withTransaction(async (client) => {
      const res = await client.query(
        `SELECT * FROM platform_orders WHERE provider_order_id = $1 AND vendor_id = $2 FOR UPDATE`,
        [provider_order_id, vendorId]
      );
      const order = res.rows[0];
      if (!order) throw httpError(404, 'Order not found.', 'ORDER_NOT_FOUND');
      if (order.status === 'paid') return { order, alreadyProcessed: true };

      if (order.provider === 'razorpay') {
        const expected = crypto
          .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '')
          .update(`${provider_order_id}|${provider_payment_id}`)
          .digest('hex');
        const given = Buffer.from(String(signature || ''));
        const ok = given.length === expected.length && crypto.timingSafeEqual(given, Buffer.from(expected));
        if (!ok) throw httpError(400, 'Payment could not be verified.', 'BAD_SIGNATURE');
      } else if (!(order.provider === 'mock' && mockPaymentsAllowed())) {
        throw httpError(400, 'Payment could not be verified.', 'BAD_SIGNATURE');
      }

      const paid = await client.query(
        `UPDATE platform_orders SET status = 'paid', provider_payment_id = $1, paid_at = now()
          WHERE id = $2 RETURNING *`,
        [provider_payment_id || `mock_pay_${Date.now()}`, order.id]
      );

      if (order.purpose === 'subscription') {
        // A paid plan replaces whatever was live (trial or a lower plan) from today.
        await client.query(
          `UPDATE vendor_subscriptions SET status = 'cancelled', period_end = LEAST(period_end, now())
            WHERE vendor_id = $1 AND status IN ('trial','active') AND period_end > now()`,
          [vendorId]
        );
        await client.query(
          `INSERT INTO vendor_subscriptions (vendor_id, plan_code, status, billing_cycle, period_start, period_end, order_id)
           VALUES ($1, $2, 'active', $3, now(), now() + $4::interval, $5)`,
          [vendorId, order.item_code, order.billing_cycle, order.billing_cycle === 'yearly' ? '1 year' : '1 month', order.id]
        );
      } else {
        const pack = getLeadPack(order.item_code);
        await client.query(`UPDATE vendors SET lead_credits = lead_credits + $1 WHERE id = $2`, [pack.credits, vendorId]);
        await client.query(
          `INSERT INTO lead_credit_ledger (vendor_id, delta, reason, ref_id) VALUES ($1, $2, 'purchase', $3)`,
          [vendorId, pack.credits, order.id]
        );
      }

      logger.info(`Order ${order.id} paid by vendor ${vendorId}: ${order.purpose} ${order.item_code}`);
      return { order: paid.rows[0], alreadyProcessed: false };
    });
  },

  async listOrders(vendorId) {
    const res = await pool.query(
      `SELECT id, purpose, item_code, billing_cycle, amount, gst_amount, total, status, created_at, paid_at
         FROM platform_orders WHERE vendor_id = $1 ORDER BY created_at DESC LIMIT 50`,
      [vendorId]
    );
    return res.rows;
  },

  creditValidityDays: CREDIT_VALIDITY_DAYS,
};

export default PlanService;
