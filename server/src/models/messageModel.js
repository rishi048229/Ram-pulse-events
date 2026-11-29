import pool from '../config/database.js';

const MessageModel = {
  async create({ sender_id, receiver_id, booking_id, message_text }) {
    const result = await pool.query(
      `INSERT INTO messages (sender_id, receiver_id, booking_id, message_text)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [sender_id, receiver_id, booking_id || null, message_text]
    );
    return result.rows[0];
  },

  async getThread(userId, partnerId, { limit = 100 } = {}) {
    const result = await pool.query(
      `SELECT m.*,
              s.name AS sender_name,
              r.name AS receiver_name
       FROM messages m
       JOIN users s ON m.sender_id = s.id
       JOIN users r ON m.receiver_id = r.id
       WHERE (m.sender_id = $1 AND m.receiver_id = $2)
          OR (m.sender_id = $2 AND m.receiver_id = $1)
       ORDER BY m.sent_at ASC
       LIMIT $3`,
      [userId, partnerId, limit]
    );
    return result.rows;
  },

  async getConversationsForUser(userId) {
    const result = await pool.query(
      `WITH pairs AS (
         SELECT
           CASE WHEN sender_id = $1 THEN receiver_id ELSE sender_id END AS partner_id,
           message_text,
           sent_at,
           sender_id,
           is_read
         FROM messages
         WHERE sender_id = $1 OR receiver_id = $1
       ),
       latest AS (
         SELECT DISTINCT ON (partner_id)
           partner_id,
           message_text AS last_message,
           sent_at AS last_message_at
         FROM pairs
         ORDER BY partner_id, sent_at DESC
       ),
       unread AS (
         SELECT sender_id AS partner_id, COUNT(*)::int AS unread_count
         FROM messages
         WHERE receiver_id = $1 AND is_read = FALSE
         GROUP BY sender_id
       )
       SELECT l.*,
              u.name AS partner_name,
              u.email AS partner_email,
              COALESCE(un.unread_count, 0) AS unread_count
       FROM latest l
       JOIN users u ON l.partner_id = u.id
       LEFT JOIN unread un ON un.partner_id = l.partner_id
       ORDER BY l.last_message_at DESC`,
      [userId]
    );
    return result.rows;
  },

  async markThreadRead(userId, partnerId) {
    await pool.query(
      `UPDATE messages SET is_read = TRUE
       WHERE receiver_id = $1 AND sender_id = $2 AND is_read = FALSE`,
      [userId, partnerId]
    );
  },
};

export default MessageModel;
