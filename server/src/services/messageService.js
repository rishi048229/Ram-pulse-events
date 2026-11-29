import MessageModel from '../models/messageModel.js';
import VendorModel from '../models/vendorModel.js';
import pool from '../config/database.js';
import logger from '../utils/logger.js';

const MessageService = {
  async getConversations(userId, role) {
    const conversations = await MessageModel.getConversationsForUser(userId);

    if (role !== 'vendor') {
      return conversations;
    }

    const vendor = await VendorModel.findByUserId(userId);
    if (!vendor) return conversations;

    const bookingCustomers = await pool.query(
      `SELECT DISTINCT u.id AS partner_id, u.name AS partner_name, u.email AS partner_email,
              b.event_type, b.created_at
       FROM bookings b
       JOIN users u ON b.customer_id = u.id
       WHERE b.vendor_id = $1
       ORDER BY b.created_at DESC`,
      [vendor.id]
    );

    const byPartner = new Map(conversations.map((c) => [c.partner_id, c]));

    for (const row of bookingCustomers.rows) {
      if (!byPartner.has(row.partner_id)) {
        byPartner.set(row.partner_id, {
          partner_id: row.partner_id,
          partner_name: row.partner_name,
          partner_email: row.partner_email,
          last_message: 'Start a conversation about your booking',
          last_message_at: row.created_at,
          unread_count: 0,
          event_type: row.event_type,
        });
      }
    }

    return Array.from(byPartner.values()).sort(
      (a, b) => new Date(b.last_message_at) - new Date(a.last_message_at)
    );
  },

  async getThread(userId, partnerId) {
    await MessageModel.markThreadRead(userId, partnerId);
    return MessageModel.getThread(userId, partnerId);
  },

  async sendMessage(senderId, { receiver_id, booking_id, message_text }) {
    if (!receiver_id || !message_text?.trim()) {
      throw Object.assign(new Error('Receiver and message text are required.'), { statusCode: 400 });
    }

    const message = await MessageModel.create({
      sender_id: senderId,
      receiver_id,
      booking_id,
      message_text: message_text.trim(),
    });

    logger.info(`Message sent from ${senderId} to ${receiver_id}`);
    return message;
  },
};

export default MessageService;
