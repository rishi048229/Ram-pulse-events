import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import BookingModel from '../models/bookingModel.js';
import pool from '../config/database.js';
import logger from '../utils/logger.js';
import { httpError, withTransaction, lockVendorDate, hashIp, notify } from '../utils/tx.js';
import PlanService from './planService.js';
import LeadService from './leadService.js';
import ReviewService from './reviewService.js';

/**
 * BOOKING ENGINE — how a date is won when several customers want the same vendor.
 *
 *  - A vendor has `daily_capacity` seats per date (a caterer with 3 crews = 3; a lawn = 1).
 *    Vendors in `slots` mode sell morning and evening separately; a full-day booking uses both.
 *  - Only CONFIRMED bookings hold a seat. Seats are handed out inside a per-vendor-per-date
 *    lock, so simultaneous "Book now" taps are processed one at a time, and a unique index
 *    on (vendor, date, slot, seat) backs that up at the database level.
 *  - booking_mode = 'instant': the first customer to arrive while a seat is free is confirmed
 *    on the spot. Everyone after that is told the date is taken and may join the waitlist.
 *  - booking_mode = 'request' (default): customers send requests (pending). The vendor sees
 *    them in arrival order and accepts one; when the last seat goes, the remaining requests
 *    move to the waitlist automatically. Requests the vendor ignores expire after
 *    `response_hours`.
 *  - When a confirmed booking is cancelled, the waitlist is promoted first-come-first-served.
 */

const LIVE = ['pending', 'accepted', 'confirmed', 'waitlisted'];
const HOLDING = ['accepted', 'confirmed'];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const todayIST = () => new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);

function assertBookableDate(date, { allowPast = false } = {}) {
  if (!DATE_RE.test(String(date || '')) || Number.isNaN(Date.parse(date))) {
    throw httpError(400, 'Event date must be in YYYY-MM-DD format.', 'INVALID_DATE');
  }
  const today = todayIST();
  if (!allowPast && date < today) throw httpError(400, 'Event date cannot be in the past.', 'INVALID_DATE');
  const limit = new Date(Date.now() + 3 * 365 * 86400000).toISOString().slice(0, 10);
  if (date > limit) throw httpError(400, 'Event date is too far in the future.', 'INVALID_DATE');
}

const normaliseSlot = (vendor, slot) =>
  (vendor.slot_mode === 'slots' && ['morning', 'evening'].includes(slot) ? slot : 'full_day');

/** All live bookings on a vendor's date. Caller must hold the vendor/date lock. */
async function loadDay(client, vendorId, date) {
  const res = await client.query(
    `SELECT id, slot, seat_no, booking_status, customer_id, created_at
       FROM bookings
      WHERE vendor_id = $1 AND event_date = $2 AND booking_status::text = ANY($3)
      ORDER BY created_at, id`,
    [vendorId, date, LIVE]
  );
  return res.rows;
}

/** How many of `rows` compete with a booking in `slot`. Morning and evening don't overlap. */
function load(rows, slot) {
  const full = rows.filter((r) => r.slot === 'full_day').length;
  const morning = rows.filter((r) => r.slot === 'morning').length + full;
  const evening = rows.filter((r) => r.slot === 'evening').length + full;
  if (slot === 'morning') return morning;
  if (slot === 'evening') return evening;
  return Math.max(morning, evening);
}

const holding = (rows) => rows.filter((r) => HOLDING.includes(r.booking_status));
const freeSeats = (rows, slot, capacity) => capacity - load(holding(rows), slot);

function nextSeat(rows) {
  const used = new Set(rows.filter((r) => r.seat_no !== null).map((r) => r.seat_no));
  let seat = 1;
  while (used.has(seat)) seat += 1;
  return seat;
}

async function isBlocked(client, vendorId, date) {
  const res = await client.query(
    `SELECT 1 FROM vendor_availability WHERE vendor_id = $1 AND blocked_date = $2 AND is_blocked = TRUE`,
    [vendorId, date]
  );
  return res.rows.length > 0;
}

/** Expire unanswered requests for one date. Caller holds the lock. */
async function expireStale(client, vendorId, date) {
  const res = await client.query(
    `UPDATE bookings SET booking_status = 'expired', updated_at = now()
      WHERE vendor_id = $1 AND event_date = $2 AND booking_status = 'pending'
        AND expires_at IS NOT NULL AND expires_at < now()
      RETURNING id, customer_id`,
    [vendorId, date]
  );
  for (const row of res.rows) {
    await notify(client, row.customer_id, 'Request expired',
      'The vendor did not respond in time, so your booking request has expired. You can request another date or vendor.', { kind: 'booking', email: true });
  }
  return res.rows.length;
}

/** After the last seat is taken, park the remaining requests on the waitlist. */
async function waitlistOverflow(client, vendor, date) {
  const rows = await loadDay(client, vendor.id, date);
  for (const row of rows.filter((r) => r.booking_status === 'pending')) {
    if (freeSeats(rows, row.slot, vendor.daily_capacity) <= 0) {
      await client.query(
        `UPDATE bookings SET booking_status = 'waitlisted', expires_at = NULL, updated_at = now() WHERE id = $1`,
        [row.id]
      );
      row.booking_status = 'waitlisted';
      await notify(client, row.customer_id, 'Date just got booked',
        `${vendor.business_name} is now fully booked for your date. You are on the waitlist and will be notified if it opens up.`, { kind: 'booking', email: true });
    }
  }
}

/** When a seat frees up, move waitlisted customers back into the queue, oldest first. */
async function promoteWaitlist(client, vendor, date) {
  if (await isBlocked(client, vendor.id, date)) return;
  const rows = await loadDay(client, vendor.id, date);
  for (const row of rows.filter((r) => r.booking_status === 'waitlisted')) {
    const pendingAhead = load(rows.filter((r) => r.booking_status === 'pending'), row.slot);
    if (freeSeats(rows, row.slot, vendor.daily_capacity) - pendingAhead > 0) {
      await client.query(
        `UPDATE bookings SET booking_status = 'pending',
                expires_at = now() + ($2 || ' hours')::interval, updated_at = now()
          WHERE id = $1`,
        [row.id, vendor.response_hours]
      );
      row.booking_status = 'pending';
      await notify(client, row.customer_id, 'Your date opened up',
        `${vendor.business_name} is available again for your date. Your request is back with the vendor.`, { kind: 'booking', email: true });
      await notify(client, vendor.user_id, 'Waitlisted request is back',
        'A cancelled date freed up and a waitlisted customer is waiting for your response.', { kind: 'booking', link: '/portal/bookings', email: true });
    }
  }
}

async function getVendor(client, vendorId) {
  const res = await client.query(
    `SELECT id, user_id, business_name, booking_mode, daily_capacity, slot_mode, response_hours,
            onboarding_completed
       FROM vendors WHERE id = $1`,
    [vendorId]
  );
  return res.rows[0];
}

const BookingService = {
  /**
   * Customer books or requests a vendor for a date.
   * Returns { booking, outcome } where outcome is 'confirmed' | 'pending' | 'waitlisted' | 'duplicate'.
   */
  async createBooking(customerId, data, { ip } = {}) {
    const {
      vendor_id, service_id, package_id, event_type, event_date, guest_count, location,
      total_price, notes, join_waitlist,
    } = data;

    if (!vendor_id || !event_type) throw httpError(400, 'Vendor and event type are required.', 'VALIDATION');
    assertBookableDate(event_date);
    const price = Number(total_price);
    if (!Number.isFinite(price) || price < 0) throw httpError(400, 'Invalid price.', 'VALIDATION');
    const guests = guest_count === undefined || guest_count === null || guest_count === ''
      ? null : parseInt(guest_count, 10);
    if (guests !== null && (!Number.isInteger(guests) || guests < 1 || guests > 100000)) {
      throw httpError(400, 'Invalid guest count.', 'VALIDATION');
    }

    try {
      return await withTransaction(async (client) => {
        const vendor = await getVendor(client, vendor_id);
        if (!vendor || !vendor.onboarding_completed) throw httpError(404, 'Vendor not found.', 'VENDOR_NOT_FOUND');
        if (vendor.user_id === customerId) throw httpError(400, 'You cannot book your own business.', 'SELF_BOOKING');

        const slot = normaliseSlot(vendor, data.slot);
        await lockVendorDate(client, vendor.id, event_date);
        await expireStale(client, vendor.id, event_date);

        const rows = await loadDay(client, vendor.id, event_date);

        // Double tap / retry: hand back the request the customer already has.
        const mine = rows.find((r) => r.customer_id === customerId && r.slot === slot);
        if (mine) {
          const existing = await client.query(`SELECT * FROM bookings WHERE id = $1`, [mine.id]);
          return { booking: existing.rows[0], outcome: 'duplicate' };
        }

        if (await isBlocked(client, vendor.id, event_date)) {
          throw httpError(409, 'The vendor is not available on this date.', 'DATE_UNAVAILABLE');
        }

        const free = freeSeats(rows, slot, vendor.daily_capacity);
        let status;
        if (free <= 0) {
          if (!join_waitlist) {
            throw httpError(409, 'This date has just been booked by another customer.', 'DATE_FULL', { can_waitlist: true });
          }
          status = 'waitlisted';
        } else {
          status = 'pending';
          if (vendor.booking_mode === 'instant') {
            const ent = await PlanService.getEntitlements(vendor.id, client);
            if (ent.features.instant_booking && (ent.leads.remaining > 0 || ent.leads.credits > 0)) {
              status = 'confirmed';
            }
          }
        }

        const inserted = await client.query(
          `INSERT INTO bookings (
             customer_id, vendor_id, service_id, package_id, event_type, event_date, slot, guest_count,
             location, total_price, notes, booking_status, source, seat_no, expires_at, confirmed_at,
             responded_at, customer_ip_hash)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12::text::booking_status,'platform',$13,
                   CASE WHEN $12::text = 'pending' THEN now() + ($14 || ' hours')::interval END,
                   CASE WHEN $12::text = 'confirmed' THEN now() END,
                   CASE WHEN $12::text = 'confirmed' THEN now() END,
                   $15)
           RETURNING *`,
          [customerId, vendor.id, service_id || null, package_id || null, String(event_type).slice(0, 100),
            event_date, slot, guests, location ? String(location).slice(0, 500) : null, price,
            notes ? String(notes).slice(0, 1000) : null, status,
            status === 'confirmed' ? nextSeat(rows) : null, vendor.response_hours, hashIp(ip)]
        );
        const booking = inserted.rows[0];

        const lead = await client.query(
          `INSERT INTO leads (vendor_id, customer_id, booking_id, source, event_type, event_date, guest_count, budget, location, message)
           VALUES ($1,$2,$3,'booking_request',$4,$5,$6,$7,$8,$9) RETURNING id`,
          [vendor.id, customerId, booking.id, booking.event_type, event_date, guests, price, booking.location, booking.notes]
        );

        if (status === 'confirmed') {
          await LeadService.unlockWithClient(client, vendor.id, lead.rows[0].id);
          await client.query(`UPDATE leads SET status = 'won' WHERE id = $1`, [lead.rows[0].id]);
          await waitlistOverflow(client, vendor, event_date);
          await notify(client, vendor.user_id, 'New instant booking', `${booking.event_type} on ${event_date} was booked instantly.`, { kind: 'booking', link: '/portal/bookings', email: true });
          await notify(client, customerId, 'Booking confirmed', `${vendor.business_name} is confirmed for ${event_date}.`, { kind: 'booking', email: true });
        } else if (status === 'pending') {
          await notify(client, vendor.user_id, 'New booking request',
            `${booking.event_type} on ${event_date}. Respond within ${vendor.response_hours} hours.`, { kind: 'booking', link: '/portal/bookings', email: true });
        }

        logger.info(`Booking ${booking.id} created (${status}) by customer ${customerId} for vendor ${vendor.id} on ${event_date}`);
        return { booking, outcome: status };
      });
    } catch (err) {
      // The unique indexes are the last line of defence if two requests ever interleave.
      if (err.code === '23505') {
        throw httpError(409, 'This date has just been booked by another customer.', 'DATE_FULL', { can_waitlist: true });
      }
      throw err;
    }
  },

  async getVendorBookings(vendorId, filters) {
    return BookingModel.findByVendor(vendorId, filters);
  },

  async getCustomerBookings(customerId, filters) {
    return BookingModel.findByCustomer(customerId, filters);
  },

  /** Run `fn` on a booking the vendor owns, inside the vendor/date lock. */
  async _withVendorBooking(bookingId, vendorId, fn) {
    const found = await BookingModel.findById(bookingId);
    if (!found) throw httpError(404, 'Booking not found.', 'BOOKING_NOT_FOUND');
    if (found.vendor_id !== vendorId) {
      throw httpError(403, 'This booking does not belong to your profile.', 'FORBIDDEN');
    }
    try {
      return await withTransaction(async (client) => {
        await lockVendorDate(client, vendorId, found.event_date);
        await expireStale(client, vendorId, found.event_date);
        const vendor = await getVendor(client, vendorId);
        const booking = await BookingModel.findById(bookingId, client); // re-read under the lock
        await fn(client, vendor, booking);
        return BookingModel.findForVendor(bookingId, vendorId, client);
      });
    } catch (err) {
      if (err.code === '23505') throw httpError(409, 'This date is already fully booked.', 'DATE_FULL');
      throw err;
    }
  },

  /** Vendor accepts a request: spends a lead unlock if needed and takes a seat. */
  async acceptBooking(bookingId, vendorId, { ip } = {}) {
    return this._withVendorBooking(bookingId, vendorId, async (client, vendor, booking) => {
      if (booking.booking_status === 'expired') {
        throw httpError(409, 'This request expired before you responded.', 'REQUEST_EXPIRED');
      }
      if (booking.booking_status !== 'pending') {
        throw httpError(400, `Cannot accept a booking that is ${booking.booking_status}.`, 'INVALID_TRANSITION');
      }
      if (await isBlocked(client, vendorId, booking.event_date)) {
        throw httpError(409, 'You have blocked this date. Unblock it in your calendar first.', 'DATE_UNAVAILABLE');
      }
      const rows = await loadDay(client, vendorId, booking.event_date);
      if (freeSeats(rows, booking.slot, vendor.daily_capacity) <= 0) {
        throw httpError(409, 'You are already fully booked for this date. Increase your daily capacity or cancel another booking first.', 'DATE_FULL');
      }
      if (booking.lead_id) await LeadService.unlockWithClient(client, vendorId, booking.lead_id);

      await client.query(
        `UPDATE bookings SET booking_status = 'confirmed', seat_no = $2, expires_at = NULL,
                confirmed_at = now(), responded_at = COALESCE(responded_at, now()),
                vendor_ip_hash = $3, updated_at = now()
          WHERE id = $1`,
        [bookingId, nextSeat(rows), hashIp(ip)]
      );
      if (booking.lead_id) await client.query(`UPDATE leads SET status = 'won', updated_at = now() WHERE id = $1`, [booking.lead_id]);
      await waitlistOverflow(client, vendor, booking.event_date);
      await notify(client, booking.customer_id, 'Booking confirmed', `${vendor.business_name} accepted your request for ${booking.event_date}.`, { kind: 'booking', email: true });
      logger.info(`Booking ${bookingId} confirmed by vendor ${vendorId}`);
    });
  },

  /** Vendor declines a request or cancels a confirmed booking. Frees the seat and promotes the waitlist. */
  async rejectBooking(bookingId, vendorId, { reason } = {}) {
    return this._withVendorBooking(bookingId, vendorId, async (client, vendor, booking) => {
      if (!LIVE.includes(booking.booking_status)) {
        throw httpError(400, `Cannot cancel a booking that is ${booking.booking_status}.`, 'INVALID_TRANSITION');
      }
      await client.query(
        `UPDATE bookings SET booking_status = 'cancelled', seat_no = NULL, expires_at = NULL,
                cancelled_by = 'vendor', cancel_reason = $2,
                responded_at = COALESCE(responded_at, now()), updated_at = now()
          WHERE id = $1`,
        [bookingId, reason ? String(reason).slice(0, 500) : null]
      );
      if (booking.lead_id) {
        await client.query(`UPDATE leads SET status = 'lost', updated_at = now() WHERE id = $1 AND status <> 'won'`, [booking.lead_id]);
      }
      await promoteWaitlist(client, vendor, booking.event_date);
      await notify(client, booking.customer_id, 'Booking not available',
        `${vendor.business_name} could not take your booking for ${booking.event_date}.`, { kind: 'booking', email: true });
      logger.info(`Booking ${bookingId} cancelled by vendor ${vendorId}`);
    });
  },

  /** Vendor marks a confirmed booking as delivered. Only possible on or after the event date. */
  async completeBooking(bookingId, vendorId) {
    return this._withVendorBooking(bookingId, vendorId, async (client, vendor, booking) => {
      if (!HOLDING.includes(booking.booking_status)) {
        throw httpError(400, `Cannot complete a booking that is ${booking.booking_status}.`, 'INVALID_TRANSITION');
      }
      if (booking.event_date > todayIST()) {
        throw httpError(400, 'A booking can be marked completed only on or after the event date.', 'EVENT_NOT_HAPPENED');
      }
      // The seat stays with the row: the date was genuinely used.
      await client.query(
        `UPDATE bookings SET booking_status = 'completed', completed_at = now(), updated_at = now() WHERE id = $1`,
        [bookingId]
      );
      if (booking.source === 'platform') {
        await client.query(`UPDATE vendors SET completed_bookings = completed_bookings + 1 WHERE id = $1`, [vendorId]);
        await notify(client, booking.customer_id, 'How was it?', `Rate your experience with ${vendor.business_name}.`, { kind: 'booking', email: true });
      }
    });
  },

  async updateBookingStatus(bookingId, vendorId, newStatus, ctx = {}) {
    if (newStatus === 'confirmed') return this.acceptBooking(bookingId, vendorId, ctx);
    if (newStatus === 'cancelled') return this.rejectBooking(bookingId, vendorId, ctx);
    if (newStatus === 'completed') return this.completeBooking(bookingId, vendorId);
    throw httpError(400, `Invalid status: ${newStatus}`, 'INVALID_TRANSITION');
  },

  /** Customer cancels their own request or booking. */
  async cancelByCustomer(bookingId, customerId, reason) {
    const found = await BookingModel.findById(bookingId);
    if (!found || found.customer_id !== customerId) throw httpError(404, 'Booking not found.', 'BOOKING_NOT_FOUND');
    return withTransaction(async (client) => {
      await lockVendorDate(client, found.vendor_id, found.event_date);
      const booking = await BookingModel.findById(bookingId, client);
      if (!LIVE.includes(booking.booking_status)) {
        throw httpError(400, `Cannot cancel a booking that is ${booking.booking_status}.`, 'INVALID_TRANSITION');
      }
      const res = await client.query(
        `UPDATE bookings SET booking_status = 'cancelled', seat_no = NULL, expires_at = NULL,
                cancelled_by = 'customer', cancel_reason = $2, updated_at = now()
          WHERE id = $1
          RETURNING id, booking_status, event_date, slot, cancelled_by`,
        [bookingId, reason ? String(reason).slice(0, 500) : null]
      );
      const vendor = await getVendor(client, found.vendor_id);
      await promoteWaitlist(client, vendor, found.event_date);
      await notify(client, vendor.user_id, 'Booking cancelled by customer', `The booking for ${found.event_date} was cancelled.`, { kind: 'booking', link: '/portal/bookings', email: true });
      return res.rows[0];
    });
  },

  /**
   * Vendor records a booking taken outside the platform (phone, walk-in) so the calendar
   * stays true. It uses a seat like any other booking but can never be reviewed.
   */
  async createManualBooking(vendorId, data) {
    const { customerName, eventType, date, location, guestCount, budget, message, status = 'confirmed' } = data;

    if (!customerName?.trim()) throw httpError(400, 'Customer name is required.', 'VALIDATION');
    assertBookableDate(date, { allowPast: true });
    const wantsConfirmed = status !== 'pending';
    const totalPrice = parseFloat(String(budget ?? '').replace(/[^\d.]/g, '')) || 0;
    const passwordHash = await bcrypt.hash(crypto.randomBytes(16).toString('hex'), 10);
    const offlineEmail = `offline.${Date.now()}.${crypto.randomBytes(4).toString('hex')}@infiesta.local`;

    try {
      const bookingId = await withTransaction(async (client) => {
        const vendor = await getVendor(client, vendorId);
        const slot = normaliseSlot(vendor, data.slot);
        await lockVendorDate(client, vendorId, date);
        const rows = await loadDay(client, vendorId, date);
        if (wantsConfirmed && freeSeats(rows, slot, vendor.daily_capacity) <= 0) {
          throw httpError(409, `You already have ${vendor.daily_capacity} confirmed booking(s) on this date. Increase your daily capacity in Listing & Booking Rules to add more.`, 'DATE_FULL');
        }

        const customer = await client.query(
          `INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, 'customer') RETURNING id`,
          [customerName.trim().slice(0, 255), offlineEmail, passwordHash]
        );
        const booking = await client.query(
          `INSERT INTO bookings (customer_id, vendor_id, event_type, event_date, slot, guest_count, location,
                                 total_price, notes, booking_status, source, seat_no, confirmed_at, responded_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::text::booking_status,'offline',$11,
                   CASE WHEN $10::text = 'confirmed' THEN now() END, now())
           RETURNING id`,
          [customer.rows[0].id, vendorId, eventType || 'Event', date, slot, parseInt(guestCount, 10) || null,
            location || '', totalPrice, message || null, wantsConfirmed ? 'confirmed' : 'pending',
            wantsConfirmed ? nextSeat(rows) : null]
        );
        if (wantsConfirmed) await waitlistOverflow(client, vendor, date);
        return booking.rows[0].id;
      });
      logger.info(`Manual booking ${bookingId} created by vendor ${vendorId}`);
      return BookingModel.findForVendor(bookingId, vendorId);
    } catch (err) {
      if (err.code === '23505') throw httpError(409, 'This date is already fully booked.', 'DATE_FULL');
      throw err;
    }
  },

  /**
   * Public availability for a vendor between two dates — what the customer calendar shows.
   * Each date: available | limited | full | blocked, plus free seats per slot.
   */
  async getCalendar(vendorId, from, to) {
    assertBookableDate(from, { allowPast: true });
    assertBookableDate(to, { allowPast: true });
    if (to < from || (Date.parse(to) - Date.parse(from)) / 86400000 > 185) {
      throw httpError(400, 'Choose a range of up to 6 months.', 'INVALID_RANGE');
    }
    const vendorRes = await pool.query(
      `SELECT id, daily_capacity, slot_mode, booking_mode FROM vendors WHERE id = $1`, [vendorId]
    );
    const vendor = vendorRes.rows[0];
    if (!vendor) throw httpError(404, 'Vendor not found.', 'VENDOR_NOT_FOUND');

    const [booked, blocked] = await Promise.all([
      pool.query(
        `SELECT event_date, slot, booking_status FROM bookings
          WHERE vendor_id = $1 AND event_date BETWEEN $2 AND $3
            AND (booking_status IN ('accepted','confirmed')
                 OR (booking_status = 'pending' AND (expires_at IS NULL OR expires_at > now())))`,
        [vendorId, from, to]
      ),
      pool.query(
        `SELECT blocked_date FROM vendor_availability
          WHERE vendor_id = $1 AND is_blocked = TRUE AND blocked_date BETWEEN $2 AND $3`,
        [vendorId, from, to]
      ),
    ]);

    const byDate = new Map();
    for (const row of booked.rows) {
      if (!byDate.has(row.event_date)) byDate.set(row.event_date, []);
      byDate.get(row.event_date).push(row);
    }
    const dates = {};
    for (const row of blocked.rows) dates[row.blocked_date] = { status: 'blocked' };
    for (const [date, rows] of byDate) {
      if (dates[date]) continue;
      const cap = vendor.daily_capacity;
      const slots = vendor.slot_mode === 'slots'
        ? { morning: Math.max(0, freeSeats(rows, 'morning', cap)), evening: Math.max(0, freeSeats(rows, 'evening', cap)) }
        : { full_day: Math.max(0, freeSeats(rows, 'full_day', cap)) };
      const freeTotal = Object.values(slots).reduce((a, b) => a + b, 0);
      dates[date] = {
        status: freeTotal === 0 ? 'full' : holding(rows).length > 0 ? 'limited' : 'available',
        slots,
        pending_requests: rows.filter((r) => r.booking_status === 'pending').length,
      };
    }
    return {
      vendor_id: vendorId,
      booking_mode: vendor.booking_mode,
      slot_mode: vendor.slot_mode,
      daily_capacity: vendor.daily_capacity,
      from,
      to,
      dates, // dates not listed are fully available
    };
  },

  /** Background sweep: expire unanswered requests everywhere and promote waitlists. */
  async sweepExpired() {
    const due = await pool.query(
      `SELECT DISTINCT vendor_id, event_date FROM bookings
        WHERE booking_status = 'pending' AND expires_at IS NOT NULL AND expires_at < now() LIMIT 500`
    );
    let expired = 0;
    for (const { vendor_id, event_date } of due.rows) {
      try {
        expired += await withTransaction(async (client) => {
          await lockVendorDate(client, vendor_id, event_date);
          const n = await expireStale(client, vendor_id, event_date);
          const vendor = await getVendor(client, vendor_id);
          if (n && vendor) await promoteWaitlist(client, vendor, event_date);
          return n;
        });
      } catch (err) {
        logger.error(`Expiry sweep failed for vendor ${vendor_id} ${event_date}: ${err.message}`);
      }
    }
    if (expired) logger.info(`Expiry sweep: ${expired} booking request(s) expired.`);
    return expired;
  },

  async getVendorDashboardStats(vendorId) {
    const stats = await BookingModel.getVendorStats(vendorId);
    const revenue = await pool.query(
      `SELECT COALESCE(SUM(total_price), 0)::numeric AS total_revenue
         FROM bookings WHERE vendor_id = $1 AND booking_status = 'completed'`,
      [vendorId]
    );
    return { bookingStats: stats, totalRevenue: revenue.rows[0].total_revenue };
  },

  async submitReview(customerId, payload, ctx) {
    return ReviewService.submit(customerId, payload, ctx);
  },
};

export default BookingService;
