import pool from '../config/database.js';
import transporter from '../config/mail.js';
import logger from '../utils/logger.js';

const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const NotificationService = {
  async list(userId, { limit = 30, offset = 0 } = {}) {
    const [rows, unread] = await Promise.all([
      pool.query(
        `SELECT id, title, message, kind, link, read_status, created_at
           FROM notifications WHERE user_id = $1
          ORDER BY created_at DESC LIMIT $2 OFFSET $3`,
        [userId, Math.min(limit, 100), offset]
      ),
      pool.query(`SELECT COUNT(*)::int AS n FROM notifications WHERE user_id = $1 AND read_status = FALSE`, [userId]),
    ]);
    return { notifications: rows.rows, unread: unread.rows[0].n };
  },

  async unreadCount(userId) {
    const res = await pool.query(
      `SELECT COUNT(*)::int AS n FROM notifications WHERE user_id = $1 AND read_status = FALSE`, [userId]
    );
    return res.rows[0].n;
  },

  async markRead(userId, id) {
    await pool.query(`UPDATE notifications SET read_status = TRUE WHERE id = $1 AND user_id = $2`, [id, userId]);
  },

  async markAllRead(userId) {
    await pool.query(`UPDATE notifications SET read_status = TRUE WHERE user_id = $1 AND read_status = FALSE`, [userId]);
  },

  /**
   * Email queued notifications. Vendors who switched off "new booking" emails in Settings
   * are skipped for lead/booking kinds. Offline placeholder accounts never get mail.
   * Rows are claimed with SKIP LOCKED so several server instances never double-send.
   */
  async drainEmailQueue(batch = 25) {
    const client = await pool.connect();
    let sent = 0;
    try {
      await client.query('BEGIN');
      const due = await client.query(
        `SELECT n.id, n.title, n.message, n.kind, n.link, u.email, u.name,
                COALESCE(vs.notify_new_booking, TRUE) AS wants_booking_mail
           FROM notifications n
           JOIN users u ON u.id = n.user_id
           LEFT JOIN vendors v ON v.user_id = u.id
           LEFT JOIN vendor_settings vs ON vs.vendor_id = v.id
          WHERE n.send_email AND n.emailed_at IS NULL AND n.created_at > now() - interval '24 hours'
          ORDER BY n.created_at
          LIMIT $1
          FOR UPDATE OF n SKIP LOCKED`,
        [batch]
      );
      for (const row of due.rows) {
        const skip = /\.(local|test|invalid)$/i.test(row.email)
          || (['lead', 'booking'].includes(row.kind) && !row.wants_booking_mail);
        if (!skip) {
          const base = process.env.CLIENT_URL || 'http://localhost:5173';
          const button = row.link
            ? `<p style="margin:24px 0"><a href="${base}${escapeHtml(row.link)}" style="background:#EC6426;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:bold">Open in Infiesta</a></p>`
            : '';
          try {
            await transporter.sendMail({
              from: `"Infiesta" <${process.env.SMTP_USER || 'noreply@infiesta.com'}>`,
              to: row.email,
              subject: row.title,
              html: `<div style="font-family:sans-serif;max-width:560px;margin:auto;padding:24px;border:1px solid #e2e8f0;border-radius:12px">
                       <h2 style="color:#EC6426;margin:0 0 16px">Infiesta</h2>
                       <p style="font-size:16px;color:#1e293b;font-weight:bold;margin:0 0 8px">${escapeHtml(row.title)}</p>
                       <p style="font-size:14px;color:#475569;line-height:1.6;margin:0">${escapeHtml(row.message)}</p>
                       ${button}
                     </div>`,
            });
            sent += 1;
          } catch (err) {
            // Leave it queued; it is retried on the next pass until it is 24 hours old.
            logger.error(`Notification email ${row.id} failed: ${err.message}`);
            continue;
          }
        }
        await client.query(`UPDATE notifications SET emailed_at = now() WHERE id = $1`, [row.id]);
      }
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK').catch(() => {});
      logger.error(`Notification queue error: ${err.message}`);
    } finally {
      client.release();
    }
    return sent;
  },
};

export default NotificationService;
