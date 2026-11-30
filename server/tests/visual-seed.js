/**
 * Demo data for looking at the portal with realistic content.
 *   node tests/visual-seed.js up     -> creates a tagged demo vendor, prints a login token
 *   node tests/visual-seed.js down   -> removes everything it created
 * Everything is tagged "zzdemo" so it can never be confused with real accounts.
 */
import 'dotenv/config';
import jwt from 'jsonwebtoken';
import pool from '../src/config/database.js';
import BookingService from '../src/services/bookingService.js';
import VendorService from '../src/services/vendorService.js';

const TAG = 'zzdemo';
const email = (n) => `${TAG}.${n}@infiesta.test`;
const future = (d) => new Date(Date.now() + d * 86400000).toISOString().slice(0, 10);

async function down() {
  const vendors = await pool.query(
    `SELECT v.id FROM vendors v JOIN users u ON u.id = v.user_id WHERE u.email LIKE $1`, [`${TAG}.%@infiesta.test`]
  );
  const ids = vendors.rows.map((r) => r.id);
  const offline = await pool.query(`SELECT DISTINCT customer_id FROM bookings WHERE vendor_id = ANY($1) AND source = 'offline'`, [ids]);
  await pool.query(`DELETE FROM reviews WHERE vendor_id = ANY($1)`, [ids]);
  await pool.query(`DELETE FROM leads WHERE vendor_id = ANY($1)`, [ids]);
  await pool.query(`DELETE FROM bookings WHERE vendor_id = ANY($1)`, [ids]);
  await pool.query(`DELETE FROM vendors WHERE id = ANY($1)`, [ids]);
  await pool.query(`DELETE FROM users WHERE id = ANY($1)`, [offline.rows.map((r) => r.customer_id)]);
  const users = await pool.query(`DELETE FROM users WHERE email LIKE $1`, [`${TAG}.%@infiesta.test`]);
  console.log(`Removed ${ids.length} demo vendor(s) and ${users.rowCount} demo user(s).`);
}

async function up() {
  await down();
  const user = async (n, name, role, phone) => (await pool.query(
    `INSERT INTO users (name, email, phone, password_hash, role, onboarding_completed, created_at)
     VALUES ($1,$2,$3,'x',$4,TRUE, now() - interval '120 days') RETURNING id`, [name, email(n), phone, role]
  )).rows[0].id;

  const owner = await user('vendor', 'Rajesh Sharma', 'vendor', '9876500001');
  const vendor = (await pool.query(
    `INSERT INTO vendors (user_id, business_name, category, business_type, city, experience, description,
                          onboarding_completed, daily_capacity, created_at, service_areas, event_types_covered)
     VALUES ($1,'Royal Caterers','Caterers','Sole Proprietor','Pune, Mumbai',8,
             'Multi-cuisine wedding and corporate catering across Pune. Known for live counters, Jain and satvik menus, and uniformed service staff.',
             TRUE, 2, now() - interval '20 days', '["Kothrud","Baner","Wakad"]', '["Wedding","Corporate Event"]')
     RETURNING id`, [owner]
  )).rows[0].id;
  await VendorService.syncCategory(vendor);
  await VendorService.updateListing(owner, {
    details: {
      veg_price_per_plate: 650, nonveg_price_per_plate: 850, min_guests: 100, max_guests: 1500,
      food_type: 'Veg & Non-Veg', cuisines: ['North Indian', 'Chinese', 'Maharashtrian'], fssai_number: '12345678901234',
    },
  });

  const names = ['Priya Deshmukh', 'Amit Kulkarni', 'Sneha Patil', 'Rohit Mehta', 'Anjali Rao', 'Vikram Joshi'];
  const customers = [];
  for (let i = 0; i < names.length; i++) customers.push(await user(`c${i}`, names[i], 'customer', `98765000${10 + i}`));

  const book = (c, date, type, guests, price, notes) => BookingService.createBooking(c, {
    vendor_id: vendor, event_type: type, event_date: date, guest_count: guests, total_price: price,
    location: 'Baner, Pune', notes,
  }, { ip: `10.1.1.${customers.indexOf(c)}` });

  const sameDay = future(40);
  await book(customers[0], sameDay, 'Wedding', 450, 310000, 'Need a Jain counter and live chaat.');
  await book(customers[1], sameDay, 'Reception', 300, 210000);
  await book(customers[2], future(55), 'Engagement', 150, 97500, 'Veg only, evening function.');
  const a = await book(customers[3], future(6), 'Corporate Event', 200, 130000);
  const b = await book(customers[4], future(19), 'Wedding', 600, 420000);
  await BookingService.acceptBooking(a.booking.id, vendor, { ip: '9.9.9.9' });
  await BookingService.acceptBooking(b.booking.id, vendor, { ip: '9.9.9.9' });
  await BookingService.createManualBooking(vendor, { customerName: 'Walk-in: Kale family', date: future(12), eventType: 'Birthday', guestCount: 80, budget: '48000' });

  // One finished event with a review.
  const done = await book(customers[5], future(3), 'Wedding', 350, 245000);
  await BookingService.acceptBooking(done.booking.id, vendor, { ip: '9.9.9.9' });
  await pool.query(`UPDATE bookings SET event_date = CURRENT_DATE - 10, created_at = now() - interval '50 days' WHERE id = $1`, [done.booking.id]);
  await BookingService.completeBooking(done.booking.id, vendor);
  await BookingService.submitReview(customers[5], {
    booking_id: done.booking.id, rating: 5, ratings: { quality: 5, value: 4, punctuality: 5, professionalism: 5 },
    comment: 'Food was excellent and the team arrived two hours early to set up. Guests loved the live dosa counter.',
  }, { ip: '4.4.4.4' });

  console.log('TOKEN=' + jwt.sign({ id: owner, email: email('vendor'), role: 'vendor' }, process.env.JWT_SECRET, { expiresIn: '30m' }));
}

const cmd = process.argv[2];
(cmd === 'down' ? down() : up())
  .then(() => pool.end())
  .catch((err) => { console.error(err); process.exit(1); });
