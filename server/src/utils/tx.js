import crypto from 'crypto';
import pool from '../config/database.js';

/** Build an Error the global handler turns into `{ error: { message, code, ...extra } }`. */
export const httpError = (statusCode, message, code, extra) =>
  Object.assign(new Error(message), { statusCode, code, extra });

/** Run `fn(client)` inside a transaction; commits on success, rolls back on throw. */
export async function withTransaction(fn) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

/**
 * Serialise all work on one vendor's date. Every code path that reads capacity and then
 * writes a booking for that date must hold this lock, so two customers pressing
 * "Book now" at the same instant are processed strictly one after the other.
 */
export const lockVendorDate = (client, vendorId, date) =>
  client.query(`SELECT pg_advisory_xact_lock(hashtextextended($1, 0))`, [`booking:${vendorId}:${date}`]);

/** One-way hash of an IP so fraud checks can compare networks without storing addresses. */
export const hashIp = (ip) =>
  (ip ? crypto.createHmac('sha256', process.env.JWT_SECRET || 'ip').update(String(ip)).digest('hex') : null);

/**
 * Record an in-app notification. With `email: true` it is also queued for email; the
 * row is written in the caller's transaction, so nothing is sent if that rolls back
 * (services/notificationService.js drains the queue).
 */
export async function notify(db, userId, title, message, { kind = 'general', link = null, email = false } = {}) {
  if (!userId) return;
  await db.query(
    `INSERT INTO notifications (user_id, title, message, kind, link, send_email) VALUES ($1, $2, $3, $4, $5, $6)`,
    [userId, title, message, kind, link, email]
  );
}
