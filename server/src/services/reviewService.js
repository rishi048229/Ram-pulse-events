import pool from '../config/database.js';
import logger from '../utils/logger.js';
import { httpError, withTransaction, hashIp, notify } from '../utils/tx.js';

/**
 * REVIEWS — built so a rating can only come from a real, delivered booking.
 *
 * Hard rules (a review is refused unless all hold):
 *  1. The reviewer is the customer on the booking, and is not the vendor.
 *  2. The booking was made on the platform (offline bookings a vendor types in can't be reviewed).
 *  3. The booking is completed, the event date has passed, and it is within the review window.
 *  4. One review per booking (unique index), and it cannot be edited or deleted by the vendor.
 *
 * Soft signals (the review is saved but held as `under_review` and not counted until an
 * admin clears it): same network as the vendor, contact details shared with the vendor,
 * account created just to book, booking completed suspiciously fast, copy-pasted text,
 * bursts of reviews.
 *
 * Only `published` reviews count toward the rating. Ranking uses a Bayesian average so a
 * vendor with two 5-star reviews does not outrank one with fifty 4.8-star reviews.
 */

const REVIEW_WINDOW_DAYS = 60;
const PRIOR_WEIGHT = 5;      // "virtual" reviews at the platform mean
const PRIOR_MEAN = 4.0;
const HOLD_FLAGS = ['same_network_as_vendor', 'shared_contact_with_vendor', 'duplicate_text'];

const star = (v) => {
  if (v === undefined || v === null || v === '') return null;
  const n = Number(v);
  if (!Number.isInteger(n) || n < 1 || n > 5) throw httpError(400, 'Ratings must be whole numbers from 1 to 5.', 'INVALID_RATING');
  return n;
};

const ReviewService = {
  async recalculate(vendorId, db = pool) {
    const res = await db.query(
      `SELECT COALESCE(AVG(rating), 0)::numeric(3,2) AS avg_rating, COUNT(*)::int AS n
         FROM reviews WHERE vendor_id = $1 AND status = 'published'`,
      [vendorId]
    );
    const { avg_rating, n } = res.rows[0];
    const rank = (n * Number(avg_rating) + PRIOR_WEIGHT * PRIOR_MEAN) / (n + PRIOR_WEIGHT);
    await db.query(
      `UPDATE vendors SET rating = $1, total_reviews = $2, rank_score = $3 WHERE id = $4`,
      [avg_rating, n, n === 0 ? 0 : rank.toFixed(3), vendorId]
    );
    return { rating: avg_rating, total_reviews: n };
  },

  async submit(customerId, { booking_id, rating, comment, ratings = {} }, { ip } = {}) {
    const overall = star(rating);
    if (overall === null) throw httpError(400, 'An overall rating from 1 to 5 is required.', 'INVALID_RATING');
    const sub = {
      quality: star(ratings.quality),
      value: star(ratings.value),
      punctuality: star(ratings.punctuality),
      professionalism: star(ratings.professionalism),
    };
    const text = comment ? String(comment).trim().slice(0, 2000) : null;

    try {
      return await withTransaction(async (client) => {
        const res = await client.query(
          `SELECT b.*, v.user_id AS vendor_user_id, v.business_name,
                  cu.phone AS customer_phone, cu.email AS customer_email, cu.created_at AS customer_created_at,
                  vu.phone AS vendor_phone, vu.email AS vendor_email,
                  EXISTS (SELECT 1 FROM payments p WHERE p.booking_id = b.id AND p.payment_status = 'completed') AS paid_on_platform
             FROM bookings b
             JOIN vendors v ON v.id = b.vendor_id
             JOIN users cu ON cu.id = b.customer_id
             JOIN users vu ON vu.id = v.user_id
            WHERE b.id = $1 FOR UPDATE OF b`,
          [booking_id]
        );
        const b = res.rows[0];
        if (!b || b.customer_id !== customerId) throw httpError(404, 'Booking not found.', 'BOOKING_NOT_FOUND');
        if (b.vendor_user_id === customerId) throw httpError(403, 'You cannot review your own business.', 'SELF_REVIEW');
        if (b.source !== 'platform') throw httpError(403, 'Only bookings made on the platform can be reviewed.', 'NOT_REVIEWABLE');
        if (b.booking_status !== 'completed') throw httpError(400, 'You can review a booking once it is completed.', 'NOT_COMPLETED');

        const window = await client.query(
          `SELECT ($1::date <= (now() AT TIME ZONE 'Asia/Kolkata')::date) AS event_passed,
                  (COALESCE($2::timestamptz, $1::date) > now() - ($3 || ' days')::interval) AS in_window`,
          [b.event_date, b.completed_at, REVIEW_WINDOW_DAYS]
        );
        if (!window.rows[0].event_passed) throw httpError(400, 'You can review after the event date.', 'EVENT_NOT_HAPPENED');
        if (!window.rows[0].in_window) {
          throw httpError(400, `Reviews close ${REVIEW_WINDOW_DAYS} days after the event.`, 'REVIEW_WINDOW_CLOSED');
        }

        // ---- fraud signals --------------------------------------------------
        const flags = [];
        const ipHash = hashIp(ip);
        if (ipHash && (ipHash === b.vendor_ip_hash)) flags.push('same_network_as_vendor');
        if (b.customer_ip_hash && b.customer_ip_hash === b.vendor_ip_hash) flags.push('same_network_as_vendor');
        if ((b.customer_phone && b.customer_phone === b.vendor_phone)
          || (b.customer_email && b.customer_email.toLowerCase() === (b.vendor_email || '').toLowerCase())) {
          flags.push('shared_contact_with_vendor');
        }
        if (new Date(b.created_at) - new Date(b.customer_created_at) < 24 * 3600 * 1000) flags.push('new_account');
        if (b.completed_at && new Date(b.completed_at) - new Date(b.created_at) < 24 * 3600 * 1000) flags.push('fast_turnaround');
        if (text && text.length >= 30) {
          const dup = await client.query(
            `SELECT 1 FROM reviews WHERE LOWER(TRIM(comment)) = LOWER($1) LIMIT 1`, [text]
          );
          if (dup.rows.length) flags.push('duplicate_text');
        }
        const burst = await client.query(
          `SELECT COUNT(*)::int AS n FROM reviews WHERE vendor_id = $1 AND created_at > now() - interval '24 hours'`,
          [b.vendor_id]
        );
        if (burst.rows[0].n >= 5) flags.push('review_burst');

        const unique = [...new Set(flags)];
        const held = unique.some((f) => HOLD_FLAGS.includes(f)) || unique.length >= 2;

        const inserted = await client.query(
          `INSERT INTO reviews (booking_id, vendor_id, customer_id, rating, comment, status, verification,
                                rating_quality, rating_value, rating_punctuality, rating_professionalism,
                                flags, ip_hash)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
           RETURNING id, booking_id, vendor_id, rating, comment, status, verification, created_at`,
          [booking_id, b.vendor_id, customerId, overall, text, held ? 'under_review' : 'published',
            b.paid_on_platform ? 'paid_booking' : 'confirmed_booking',
            sub.quality, sub.value, sub.punctuality, sub.professionalism, JSON.stringify(unique), ipHash]
        );

        await this.recalculate(b.vendor_id, client);
        if (!held) await notify(client, b.vendor_user_id, 'New review', `You received a ${overall}-star review.`, { kind: 'review', link: '/portal/profile' });
        logger.info(`Review for booking ${booking_id}: ${held ? 'held' : 'published'} flags=${unique.join(',') || 'none'}`);
        return inserted.rows[0];
      });
    } catch (err) {
      if (err.code === '23505') throw httpError(409, 'This booking has already been reviewed.', 'ALREADY_REVIEWED');
      throw err;
    }
  },

  /** Public, published reviews with the star breakdown. */
  async listPublic(vendorId, { limit = 20, offset = 0 } = {}) {
    const [rows, breakdown] = await Promise.all([
      pool.query(
        `SELECT r.id, r.rating, r.comment, r.verification, r.rating_quality, r.rating_value,
                r.rating_punctuality, r.rating_professionalism, r.vendor_reply, r.vendor_replied_at,
                r.created_at, b.event_type, split_part(u.name, ' ', 1) AS customer_name
           FROM reviews r
           JOIN users u ON u.id = r.customer_id
           JOIN bookings b ON b.id = r.booking_id
          WHERE r.vendor_id = $1 AND r.status = 'published'
          ORDER BY r.created_at DESC LIMIT $2 OFFSET $3`,
        [vendorId, Math.min(limit, 50), offset]
      ),
      pool.query(
        `SELECT rating, COUNT(*)::int AS count FROM reviews
          WHERE vendor_id = $1 AND status = 'published' GROUP BY rating`,
        [vendorId]
      ),
    ]);
    const stars = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    for (const r of breakdown.rows) stars[r.rating] = r.count;
    return { reviews: rows.rows, breakdown: stars };
  },

  /** Everything the vendor may see about their own reviews (no fraud internals). */
  async listForVendor(vendorId) {
    const res = await pool.query(
      `SELECT r.id, r.booking_id, r.rating, r.comment, r.status, r.verification,
              r.rating_quality, r.rating_value, r.rating_punctuality, r.rating_professionalism,
              r.vendor_reply, r.vendor_replied_at, r.reported_at, r.created_at,
              u.name AS customer_name, b.event_type, b.event_date
         FROM reviews r
         JOIN users u ON r.customer_id = u.id
         JOIN bookings b ON b.id = r.booking_id
        WHERE r.vendor_id = $1 AND r.status <> 'rejected'
        ORDER BY r.created_at DESC`,
      [vendorId]
    );
    return res.rows;
  },

  async reply(vendorId, reviewId, reply) {
    const res = await pool.query(
      `UPDATE reviews SET vendor_reply = $1, vendor_replied_at = now()
        WHERE id = $2 AND vendor_id = $3 RETURNING id, vendor_reply, vendor_replied_at`,
      [String(reply).slice(0, 1000), reviewId, vendorId]
    );
    if (!res.rows[0]) throw httpError(404, 'Review not found.', 'REVIEW_NOT_FOUND');
    return res.rows[0];
  },

  /** Vendor disputes a review. It stays public until an admin decides — vendors can't hide criticism. */
  async report(vendorId, reviewId, reason) {
    if (!reason || String(reason).trim().length < 10) {
      throw httpError(400, 'Explain why this review should be checked (at least 10 characters).', 'REASON_REQUIRED');
    }
    const res = await pool.query(
      `UPDATE reviews SET reported_at = now(), report_reason = $1
        WHERE id = $2 AND vendor_id = $3 AND reported_at IS NULL RETURNING id, reported_at`,
      [String(reason).trim().slice(0, 500), reviewId, vendorId]
    );
    if (!res.rows[0]) throw httpError(409, 'Review not found or already reported.', 'ALREADY_REPORTED');
    return res.rows[0];
  },

  // ---- admin moderation ----------------------------------------------------
  async moderationQueue() {
    const res = await pool.query(
      `SELECT r.*, v.business_name FROM reviews r JOIN vendors v ON v.id = r.vendor_id
        WHERE r.status = 'under_review' OR (r.reported_at IS NOT NULL AND r.status = 'published')
        ORDER BY r.created_at LIMIT 200`
    );
    return res.rows;
  },

  async moderate(reviewId, status) {
    if (!['published', 'rejected'].includes(status)) throw httpError(400, 'Invalid status.', 'INVALID_STATUS');
    return withTransaction(async (client) => {
      const res = await client.query(
        `UPDATE reviews SET status = $1 WHERE id = $2 RETURNING id, vendor_id, status`, [status, reviewId]
      );
      if (!res.rows[0]) throw httpError(404, 'Review not found.', 'REVIEW_NOT_FOUND');
      await this.recalculate(res.rows[0].vendor_id, client);
      return res.rows[0];
    });
  },
};

export default ReviewService;
