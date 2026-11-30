/**
 * Integration tests for the booking engine, lead quota and review rules.
 * Runs against the database in server/.env:  npm test
 * Every row it creates is tagged and removed afterwards.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'crypto';
import pool from '../src/config/database.js';
import BookingService from '../src/services/bookingService.js';
import LeadService from '../src/services/leadService.js';
import VendorService from '../src/services/vendorService.js';
import PlanService from '../src/services/planService.js';

const TAG = `t${crypto.randomBytes(4).toString('hex')}`;
const userIds = [];
const vendorIds = [];
let dayOffset = 400;
const futureDate = () => new Date(Date.now() + (dayOffset++) * 86400000).toISOString().slice(0, 10);

async function makeUser(role, name) {
  const res = await pool.query(
    `INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, 'x', $3) RETURNING id`,
    [name, `${TAG}.${crypto.randomBytes(4).toString('hex')}@infiesta.test`, role]
  );
  userIds.push(res.rows[0].id);
  return res.rows[0].id;
}

async function makeVendor({ mode = 'request', capacity = 1, slotMode = 'full_day', ageDays = 0 } = {}) {
  const userId = await makeUser('vendor', `${TAG} Vendor`);
  const res = await pool.query(
    `INSERT INTO vendors (user_id, business_name, category, category_slug, city, onboarding_completed,
                          booking_mode, daily_capacity, slot_mode, aadhaar_number, created_at)
     VALUES ($1, $2, 'Caterers', 'catering', $3, TRUE, $4, $5, $6, '999988887777', now() - ($7 || ' days')::interval)
     RETURNING id`,
    [userId, `${TAG} Caterers`, `${TAG}city`, mode, capacity, slotMode, ageDays]
  );
  vendorIds.push(res.rows[0].id);
  return { id: res.rows[0].id, userId };
}

const customers = [];
before(async () => {
  for (let i = 0; i < 12; i++) customers.push(await makeUser('customer', `Cust${i} ${TAG}`));
});

after(async () => {
  const offline = await pool.query(
    `SELECT DISTINCT customer_id FROM bookings WHERE vendor_id = ANY($1) AND source = 'offline'`, [vendorIds]
  );
  await pool.query(`DELETE FROM reviews WHERE vendor_id = ANY($1)`, [vendorIds]);
  await pool.query(`DELETE FROM leads WHERE vendor_id = ANY($1)`, [vendorIds]);
  await pool.query(`DELETE FROM bookings WHERE vendor_id = ANY($1)`, [vendorIds]);
  await pool.query(`DELETE FROM vendors WHERE id = ANY($1)`, [vendorIds]);
  await pool.query(`DELETE FROM users WHERE id = ANY($1)`, [[...userIds, ...offline.rows.map((r) => r.customer_id)]]);
  await pool.end();
});

const book = (customerId, vendorId, date, extra = {}) =>
  BookingService.createBooking(customerId, {
    vendor_id: vendorId, event_type: 'Wedding', event_date: date, guest_count: 200, total_price: 100000, ...extra,
  }, { ip: `10.0.0.${customers.indexOf(customerId)}` });

const statuses = async (vendorId, date) => {
  const res = await pool.query(
    `SELECT booking_status::text AS s, COUNT(*)::int AS n FROM bookings WHERE vendor_id = $1 AND event_date = $2 GROUP BY 1`,
    [vendorId, date]
  );
  return Object.fromEntries(res.rows.map((r) => [r.s, r.n]));
};

test('instant mode: 10 customers tap Book at once, exactly one wins', async () => {
  const vendor = await makeVendor({ mode: 'instant' });
  const date = futureDate();
  const results = await Promise.allSettled(customers.slice(0, 10).map((c) => book(c, vendor.id, date)));
  const won = results.filter((r) => r.status === 'fulfilled');
  const lost = results.filter((r) => r.status === 'rejected');
  assert.equal(won.length, 1);
  assert.equal(won[0].value.outcome, 'confirmed');
  assert.equal(lost.length, 9);
  for (const l of lost) {
    assert.equal(l.reason.code, 'DATE_FULL');
    assert.equal(l.reason.extra.can_waitlist, true);
  }
  assert.deepEqual(await statuses(vendor.id, date), { confirmed: 1 });

  const loser = customers.slice(0, 10).find((c) => c !== won[0].value.booking.customer_id);
  const wl = await book(loser, vendor.id, date, { join_waitlist: true });
  assert.equal(wl.outcome, 'waitlisted');
});

test('capacity 3: exactly three of ten instant bookings are confirmed', async () => {
  const vendor = await makeVendor({ mode: 'instant', capacity: 3 });
  const date = futureDate();
  const results = await Promise.allSettled(customers.slice(0, 10).map((c) => book(c, vendor.id, date)));
  assert.equal(results.filter((r) => r.status === 'fulfilled').length, 3);
  assert.deepEqual(await statuses(vendor.id, date), { confirmed: 3 });
});

test('request mode: queue, single winner on double accept, waitlist, promotion on cancel', async () => {
  const vendor = await makeVendor({ mode: 'request' });
  const date = futureDate();
  const created = await Promise.all(customers.slice(0, 6).map((c) => book(c, vendor.id, date)));
  assert.ok(created.every((r) => r.outcome === 'pending'));

  const list = await BookingService.getVendorBookings(vendor.id, {});
  assert.equal(list.length, 6);
  assert.ok(list.every((b) => b.customer_phone === null && b.contact_unlocked === false), 'contact hidden before unlock');
  assert.deepEqual(list.map((b) => Number(b.queue_position)).sort(), [1, 2, 3, 4, 5, 6]);

  // The vendor (or two staff members) accept two different requests at the same moment.
  const [a, b] = await Promise.allSettled([
    BookingService.acceptBooking(created[0].booking.id, vendor.id, { ip: '9.9.9.9' }),
    BookingService.acceptBooking(created[1].booking.id, vendor.id, { ip: '9.9.9.9' }),
  ]);
  const ok = [a, b].filter((r) => r.status === 'fulfilled');
  const failed = [a, b].filter((r) => r.status === 'rejected');
  assert.equal(ok.length, 1);
  assert.equal(failed.length, 1);
  assert.ok(['DATE_FULL', 'INVALID_TRANSITION'].includes(failed[0].reason.code));
  assert.equal(ok[0].value.contact_unlocked, true, 'accepting unlocks the customer contact');
  assert.deepEqual(await statuses(vendor.id, date), { confirmed: 1, waitlisted: 5 });

  // A seventh customer arriving now is told the date is gone.
  await assert.rejects(book(customers[7], vendor.id, date), (e) => e.code === 'DATE_FULL');

  // The confirmed customer cancels: the oldest waitlisted request comes back to the vendor.
  await BookingService.cancelByCustomer(ok[0].value.id, ok[0].value.customer_id, 'Change of plans');
  assert.deepEqual(await statuses(vendor.id, date), { cancelled: 1, pending: 1, waitlisted: 4 });
});

test('double tap by the same customer creates one request', async () => {
  const vendor = await makeVendor();
  const date = futureDate();
  const results = await Promise.all([book(customers[0], vendor.id, date), book(customers[0], vendor.id, date)]);
  assert.deepEqual(results.map((r) => r.outcome).sort(), ['duplicate', 'pending']);
  assert.deepEqual(await statuses(vendor.id, date), { pending: 1 });
});

test('slots: morning and evening sell separately, full day needs both', async () => {
  const vendor = await makeVendor({ mode: 'instant', slotMode: 'slots' });
  const date = futureDate();
  assert.equal((await book(customers[0], vendor.id, date, { slot: 'morning' })).outcome, 'confirmed');
  assert.equal((await book(customers[1], vendor.id, date, { slot: 'evening' })).outcome, 'confirmed');
  await assert.rejects(book(customers[2], vendor.id, date, { slot: 'full_day' }), (e) => e.code === 'DATE_FULL');
  await assert.rejects(book(customers[3], vendor.id, date, { slot: 'morning' }), (e) => e.code === 'DATE_FULL');
  const cal = await BookingService.getCalendar(vendor.id, date, date);
  assert.equal(cal.dates[date].status, 'full');
});

test('blocked dates, past dates and self-booking are refused; offline bookings use capacity', async () => {
  const vendor = await makeVendor();
  const blocked = futureDate();
  await VendorService.toggleAvailability(vendor.id, blocked, true, 'Family function');
  await assert.rejects(book(customers[0], vendor.id, blocked), (e) => e.code === 'DATE_UNAVAILABLE');
  await assert.rejects(book(customers[0], vendor.id, '2020-01-01'), (e) => e.code === 'INVALID_DATE');
  await assert.rejects(book(vendor.userId, vendor.id, futureDate()), (e) => e.code === 'SELF_BOOKING');
  await pool.query(`DELETE FROM vendor_availability WHERE vendor_id = $1`, [vendor.id]);

  const date = futureDate();
  const manual = await BookingService.createManualBooking(vendor.id, { customerName: `${TAG} Offline`, date, budget: '50000' });
  assert.equal(manual.booking_status, 'confirmed');
  assert.equal(manual.source, 'offline');
  await assert.rejects(
    BookingService.createManualBooking(vendor.id, { customerName: `${TAG} Offline`, date }), (e) => e.code === 'DATE_FULL');
  await assert.rejects(book(customers[0], vendor.id, date), (e) => e.code === 'DATE_FULL');
});

test('lead quota: free plan allows 5 unlocks a month, then credits, then blocks', async () => {
  const vendor = await makeVendor({ ageDays: 400 }); // trial long over -> Starter
  const ent = await PlanService.getEntitlements(vendor.id);
  assert.equal(ent.plan.code, 'starter');
  assert.equal(ent.leads.quota, 5);

  const bookings = [];
  for (let i = 0; i < 7; i++) bookings.push((await book(customers[i], vendor.id, futureDate())).booking);
  for (let i = 0; i < 5; i++) await BookingService.acceptBooking(bookings[i].id, vendor.id);
  await assert.rejects(
    BookingService.acceptBooking(bookings[5].id, vendor.id),
    (e) => e.statusCode === 402 && e.code === 'LEAD_QUOTA_EXHAUSTED'
  );
  const still = await pool.query(`SELECT booking_status::text AS s FROM bookings WHERE id = $1`, [bookings[5].id]);
  assert.equal(still.rows[0].s, 'pending', 'a refused accept leaves the booking untouched');

  await pool.query(`UPDATE vendors SET lead_credits = 1 WHERE id = $1`, [vendor.id]);
  const leads = await LeadService.listForVendor(vendor.id, { status: 'locked' });
  assert.equal(leads.length, 2);
  assert.equal(leads[0].customer_phone, null);
  // Two simultaneous unlocks with a single credit: only one may succeed.
  const res = await Promise.allSettled(leads.map((l) => LeadService.unlock(vendor.id, l.id)));
  assert.equal(res.filter((r) => r.status === 'fulfilled').length, 1);
  const afterUnlock = await PlanService.getEntitlements(vendor.id);
  assert.equal(afterUnlock.leads.credits, 0);
  assert.equal(afterUnlock.leads.remaining, 0);
});

test('reviews: only real, completed, on-platform bookings; one each; suspicious ones are held', async () => {
  const vendor = await makeVendor();
  const review = (customerId, bookingId, ip, comment) =>
    BookingService.submitReview(
      customerId,
      { booking_id: bookingId, rating: 5, comment, ratings: { quality: 5, value: 4 } },
      { ip }
    );

  // Pending / confirmed bookings cannot be reviewed, and cannot be completed before the event.
  const b1 = (await book(customers[0], vendor.id, futureDate())).booking;
  await assert.rejects(review(customers[0], b1.id, '1.1.1.1'), (e) => e.code === 'NOT_COMPLETED');
  await BookingService.acceptBooking(b1.id, vendor.id, { ip: '9.9.9.9' });
  await assert.rejects(BookingService.completeBooking(b1.id, vendor.id), (e) => e.code === 'EVENT_NOT_HAPPENED');

  // Simulate time passing: the event happened last week and the account/booking are not brand new.
  const age = async (bookingId, customerId, daysAgo = 7) => {
    await pool.query(
      `UPDATE bookings SET event_date = CURRENT_DATE - ${daysAgo}::int, created_at = now() - interval '40 days' WHERE id = $1`,
      [bookingId]
    );
    await pool.query(`UPDATE users SET created_at = now() - interval '90 days' WHERE id = $1`, [customerId]);
  };
  await age(b1.id, customers[0]);
  await BookingService.completeBooking(b1.id, vendor.id);

  await assert.rejects(review(customers[1], b1.id, '1.1.1.1'), (e) => e.code === 'BOOKING_NOT_FOUND', 'someone else cannot review');
  await assert.rejects(
    BookingService.submitReview(customers[0], { booking_id: b1.id, rating: 9 }, {}),
    (e) => e.code === 'INVALID_RATING'
  );
  const r1 = await review(customers[0], b1.id, '1.1.1.1', 'Excellent food and very punctual service team.');
  assert.equal(r1.status, 'published');
  await assert.rejects(review(customers[0], b1.id, '1.1.1.1'), (e) => e.code === 'ALREADY_REVIEWED');
  let v = (await pool.query(`SELECT rating, total_reviews FROM vendors WHERE id = $1`, [vendor.id])).rows[0];
  assert.equal(Number(v.total_reviews), 1);
  assert.equal(Number(v.rating), 5);

  // A review sent from the vendor's own network is held and does not move the rating.
  const b2 = (await book(customers[2], vendor.id, futureDate())).booking;
  await BookingService.acceptBooking(b2.id, vendor.id, { ip: '9.9.9.9' });
  await age(b2.id, customers[2], 9);
  await BookingService.completeBooking(b2.id, vendor.id);
  const r2 = await review(customers[2], b2.id, '9.9.9.9', 'Best caterer in the whole city, book now!');
  assert.equal(r2.status, 'under_review');
  v = (await pool.query(`SELECT total_reviews FROM vendors WHERE id = $1`, [vendor.id])).rows[0];
  assert.equal(Number(v.total_reviews), 1);

  // Offline bookings typed in by the vendor can never be reviewed.
  const off = await BookingService.createManualBooking(vendor.id, { customerName: `${TAG} Offline`, date: futureDate() });
  await pool.query(
    `UPDATE bookings SET booking_status = 'completed', event_date = CURRENT_DATE - 3 WHERE id = $1`, [off.id]
  );
  await assert.rejects(review(off.customer_id, off.id, '2.2.2.2'), (e) => e.code === 'NOT_REVIEWABLE');
});

test('public search never exposes KYC or contact data and honours category filters', async () => {
  const vendor = await makeVendor();
  await VendorService.updateListing(vendor.userId, {
    details: {
      veg_price_per_plate: '650', nonveg_price_per_plate: 850, min_guests: 100, max_guests: 1500,
      food_type: 'Veg & Non-Veg', cuisines: ['North Indian', 'Chinese'], special_diets: ['Jain'],
      fssai_number: '12345678901234', hacker_field: 'x',
    },
  });
  const city = `${TAG}city`;
  const hit = await VendorService.listVendors({
    category: 'catering', city, 'cd.cuisines': 'Chinese,Thai', 'cd.veg_price_per_plate.max': '700', guests: '500',
  });
  const mine = hit.vendors.find((x) => x.id === vendor.id);
  assert.ok(mine, 'vendor found by filters');
  assert.equal(Number(mine.starting_price), 650);
  assert.equal(mine.has_fssai, true);
  for (const secret of ['aadhaar_number', 'pan_number', 'aadhaar_url', 'email', 'phone', 'user_id', 'lead_credits']) {
    assert.ok(!(secret in mine), `${secret} must not be public`);
  }
  assert.ok(!('fssai_number' in mine.category_details));
  assert.ok(!('hacker_field' in mine.category_details));

  const miss = await VendorService.listVendors({ category: 'catering', city, 'cd.veg_price_per_plate.max': '500' });
  assert.ok(!miss.vendors.some((x) => x.id === vendor.id));
  const tooBig = await VendorService.listVendors({ category: 'catering', city, guests: '5000' });
  assert.ok(!tooBig.vendors.some((x) => x.id === vendor.id));

  await assert.rejects(
    VendorService.updateListing(vendor.userId, { details: { cuisines: ['Martian'] } }),
    (e) => e.statusCode === 400
  );
});

test('onboarding in three calls, verification workflow, notifications and admin decision', async () => {
  const { default: AdminService } = await import('../src/services/adminService.js');
  const { default: NotificationService } = await import('../src/services/notificationService.js');

  const userId = await makeUser('vendor', `${TAG} Newbie`);
  const created = await pool.query(
    `INSERT INTO vendors (user_id, business_name) VALUES ($1, $2) RETURNING id`, [userId, `${TAG} New Decor`]
  );
  const vendorId = created.rows[0].id;
  vendorIds.push(vendorId);

  // 1) draft with profile fields, 2) category details, 3) complete.
  await VendorService.completeOnboarding(vendorId, {}, {
    name: 'Asha Newbie', business_name: `${TAG} New Decor`, category: 'Decorators', business_type: 'Sole Proprietor',
    phone: '9876543210', city: 'Pune, Mumbai', experience: '4', onboarding_completed: 'false',
  });
  let row = (await pool.query(`SELECT * FROM vendors WHERE id = $1`, [vendorId])).rows[0];
  assert.equal(row.onboarding_completed, false);
  assert.equal(row.category_slug, 'decor');
  assert.equal(row.daily_capacity, 2, 'category defaults applied');

  const listing = await VendorService.updateListing(userId, {
    details: { banquet_decor_price: 75000, decor_types: ['Stage', 'Floral'] },
  });
  assert.equal(listing.listing_complete, true);

  await VendorService.completeOnboarding(vendorId, {}, { onboarding_completed: 'true' });
  row = (await pool.query(`SELECT * FROM vendors WHERE id = $1`, [vendorId])).rows[0];
  assert.equal(row.onboarding_completed, true);
  assert.equal(row.business_name, `${TAG} New Decor`, 'the final call keeps what the draft saved');
  assert.equal(Number(row.starting_price), 75000);
  assert.equal(row.verification_status, 'unsubmitted');

  // Documents arrive -> queued for the admin.
  await pool.query(`UPDATE vendors SET aadhaar_url = 'https://example.invalid/a.jpg' WHERE id = $1`, [vendorId]);
  await VendorService.markVerificationSubmitted(vendorId);
  const queue = await AdminService.listVendors({ status: 'pending', q: `${TAG} New Decor` });
  assert.equal(queue.vendors.length, 1);

  const adminId = await makeUser('admin', `${TAG} Admin`);
  await assert.rejects(
    AdminService.decideVerification(adminId, vendorId, { action: 'reject', note: 'blurry' }),
    (e) => e.code === 'REASON_REQUIRED'
  );
  await AdminService.decideVerification(adminId, vendorId, { action: 'reject', note: 'The Aadhaar photo is blurred, please upload again.' });
  row = (await pool.query(`SELECT verification_status, verified_status FROM vendors WHERE id = $1`, [vendorId])).rows[0];
  assert.deepEqual(row, { verification_status: 'rejected', verified_status: false });

  await VendorService.markVerificationSubmitted(vendorId); // vendor uploads again
  await AdminService.decideVerification(adminId, vendorId, { action: 'approve' });
  row = (await pool.query(`SELECT verification_status, verified_status FROM vendors WHERE id = $1`, [vendorId])).rows[0];
  assert.deepEqual(row, { verification_status: 'verified', verified_status: true });

  const inbox = await NotificationService.list(userId);
  assert.equal(inbox.unread, 2);
  assert.equal(inbox.notifications[0].title, 'You are verified');
  await NotificationService.markAllRead(userId);
  assert.equal(await NotificationService.unreadCount(userId), 0);

  const detail = await AdminService.getVendor(vendorId);
  assert.equal(detail.history.length, 2);
  await pool.query(`DELETE FROM admin_actions WHERE admin_id = $1`, [adminId]);
});

test('plan limits: a Starter vendor cannot exceed the photo allowance', async () => {
  const vendor = await makeVendor({ ageDays: 400 });
  await pool.query(
    `INSERT INTO media (vendor_id, media_type, cloudinary_url, public_id)
     SELECT $1, 'image', 'https://example.invalid/p.jpg', 'test-' || g FROM generate_series(1, 15) g`,
    [vendor.id]
  );
  await assert.rejects(
    VendorService.uploadMedia(vendor.id, { path: 'nowhere' }, 'image'),
    (e) => e.statusCode === 402 && e.code === 'PLAN_LIMIT_REACHED'
  );
});

test('profile update stores lists and links correctly and validates input', async () => {
  const vendor = await makeVendor();
  const updated = await VendorService.updateProfile(vendor.userId, {
    business_name: `${TAG} Renamed`, phone: '9812345678', experience: '7', service_radius: 120,
    service_areas: ['Kothrud', 'Baner', 'Kothrud', ''], event_types_covered: ['Wedding'],
    social_links: { instagram: 'https://instagram.com/x', website: '' },
    description: 'We cook for weddings and corporate events across Pune.', lead_credits: 999,
  });
  assert.deepEqual(updated.service_areas, ['Kothrud', 'Baner']);
  assert.deepEqual(updated.event_types_covered, ['Wedding']);
  assert.equal(updated.social_links.instagram, 'https://instagram.com/x');
  assert.equal(updated.experience, 7);
  assert.equal(updated.lead_credits, 0, 'fields outside the allow-list are ignored');
  assert.equal(updated.category_slug, 'catering');

  await assert.rejects(VendorService.updateProfile(vendor.userId, { phone: '12345' }), (e) => e.statusCode === 400);
  await assert.rejects(
    VendorService.updateProfile(vendor.userId, { social_links: { website: 'javascript:alert(1)' } }), (e) => e.statusCode === 400);
  await assert.rejects(VendorService.updateProfile(vendor.userId, { service_areas: 'not-a-list' }), (e) => e.statusCode === 400);
});
