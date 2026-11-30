/**
 * Create (or promote) an admin account:
 *   npm run admin:create -- admin@example.com "Strong#Pass123" "Full Name"
 * Admins cannot be created through the public signup API.
 */
import bcrypt from 'bcryptjs';
import pool from '../config/database.js';

const [email, password, name = 'Admin'] = process.argv.slice(2);

if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !password || password.length < 10) {
  console.error('Usage: npm run admin:create -- <email> <password (10+ characters)> [name]');
  process.exit(1);
}

try {
  const hash = await bcrypt.hash(password, 12);
  const existing = await pool.query(`SELECT id, role FROM users WHERE email = $1`, [email]);
  if (existing.rows[0]) {
    if (existing.rows[0].role === 'vendor') {
      console.error('That email belongs to a vendor account. Use a different email for the admin.');
      process.exit(1);
    }
    await pool.query(
      `UPDATE users SET role = 'admin', password_hash = $1, email_verified = TRUE WHERE id = $2`,
      [hash, existing.rows[0].id]
    );
    console.log(`Updated ${email}: role set to admin and password reset.`);
  } else {
    await pool.query(
      `INSERT INTO users (name, email, password_hash, role, email_verified, onboarding_completed)
       VALUES ($1, $2, $3, 'admin', TRUE, TRUE)`,
      [name, email, hash]
    );
    console.log(`Admin ${email} created. Sign in at /admin.`);
  }
  process.exit(0);
} catch (err) {
  console.error('Could not create admin:', err.message);
  process.exit(1);
}
