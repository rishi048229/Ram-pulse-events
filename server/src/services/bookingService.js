import BookingModel from '../models/bookingModel.js';
import VendorModel from '../models/vendorModel.js';
import UserModel from '../models/userModel.js';
import pool from '../config/database.js';
import logger from '../utils/logger.js';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

const BookingService = {
  /**
   * Create a new booking (customer action).
   */
  async createBooking(customerId, bookingData) {
    const { vendor_id, service_id, event_type, event_date, guest_count, location, total_price } = bookingData;

    // Verify vendor exists
    const vendor = await VendorModel.findById(vendor_id);
    if (!vendor) {
      throw Object.assign(new Error('Vendor not found.'), { statusCode: 404 });
    }

    const booking = await BookingModel.create({
      customer_id: customerId,
      vendor_id,
      service_id,
      event_type,
      event_date,
      guest_count,
      location,
      total_price,
    });

    logger.info(`Booking created: ${booking.id} by customer ${customerId}`);
    return booking;
  },

  /**
   * Get bookings for the logged-in vendor.
   */
  async getVendorBookings(vendorId, filters) {
    return await BookingModel.findByVendor(vendorId, filters);
  },

  /**
   * Get bookings for the logged-in customer.
   */
  async getCustomerBookings(customerId, filters) {
    return await BookingModel.findByCustomer(customerId, filters);
  },

  /**
   * Accept a booking (vendor action).
   */
  async acceptBooking(bookingId, vendorId) {
    const booking = await BookingModel.findById(bookingId);
    if (!booking) {
      throw Object.assign(new Error('Booking not found.'), { statusCode: 404 });
    }
    if (booking.vendor_profile_id !== vendorId) {
      throw Object.assign(new Error('Unauthorized: This booking does not belong to your profile.'), { statusCode: 403 });
    }
    if (booking.booking_status !== 'pending') {
      throw Object.assign(new Error(`Cannot accept booking with status: ${booking.booking_status}`), { statusCode: 400 });
    }

    const updated = await BookingModel.updateStatus(bookingId, 'confirmed', { setRespondedAt: true });
    logger.info(`Booking ${bookingId} confirmed by vendor ${vendorId}`);
    return updated;
  },

  /**
   * Reject a booking (vendor action) — maps to cancelled for vendor portal UI.
   */
  async rejectBooking(bookingId, vendorId) {
    const booking = await BookingModel.findById(bookingId);
    if (!booking) {
      throw Object.assign(new Error('Booking not found.'), { statusCode: 404 });
    }
    if (booking.vendor_profile_id !== vendorId) {
      throw Object.assign(new Error('Unauthorized: This booking does not belong to your profile.'), { statusCode: 403 });
    }
    if (booking.booking_status !== 'pending') {
      throw Object.assign(new Error(`Cannot reject booking with status: ${booking.booking_status}`), { statusCode: 400 });
    }

    const updated = await BookingModel.updateStatus(bookingId, 'cancelled', { setRespondedAt: true });
    logger.info(`Booking ${bookingId} cancelled by vendor ${vendorId}`);
    return updated;
  },

  /**
   * Update booking status (vendor action).
   */
  async updateBookingStatus(bookingId, vendorId, newStatus) {
    const allowed = ['pending', 'confirmed', 'completed', 'cancelled'];
    if (!allowed.includes(newStatus)) {
      throw Object.assign(new Error(`Invalid status: ${newStatus}`), { statusCode: 400 });
    }

    const booking = await BookingModel.findById(bookingId);
    if (!booking) {
      throw Object.assign(new Error('Booking not found.'), { statusCode: 404 });
    }
    if (booking.vendor_profile_id !== vendorId) {
      throw Object.assign(new Error('Unauthorized: This booking does not belong to your profile.'), { statusCode: 403 });
    }

    const transitions = {
      pending: ['confirmed', 'cancelled'],
      confirmed: ['completed', 'cancelled'],
      accepted: ['confirmed', 'cancelled'],
      completed: [],
      cancelled: [],
      rejected: [],
    };

    const current = booking.booking_status === 'accepted' ? 'confirmed' : booking.booking_status;
    const normalizedCurrent = current === 'rejected' ? 'cancelled' : current;
    if (!transitions[normalizedCurrent]?.includes(newStatus)) {
      throw Object.assign(
        new Error(`Cannot change status from ${booking.booking_status} to ${newStatus}`),
        { statusCode: 400 }
      );
    }

    const setRespondedAt = ['confirmed', 'cancelled'].includes(newStatus)
      && booking.booking_status === 'pending';

    const updated = await BookingModel.updateStatus(bookingId, newStatus, { setRespondedAt });
    logger.info(`Booking ${bookingId} status updated to ${newStatus} by vendor ${vendorId}`);
    return updated;
  },

  /**
   * Create an offline/manual booking (vendor action).
   */
  async createManualBooking(vendorId, data) {
    const {
      customerName, eventType, date, location, guestCount, budget, message, status = 'confirmed',
    } = data;

    if (!customerName?.trim()) {
      throw Object.assign(new Error('Customer name is required.'), { statusCode: 400 });
    }
    if (!date) {
      throw Object.assign(new Error('Event date is required.'), { statusCode: 400 });
    }

    const totalPrice = parseFloat(String(budget).replace(/[^\d.]/g, '')) || 0;
    const passwordHash = await bcrypt.hash(crypto.randomBytes(16).toString('hex'), 10);
    const offlineEmail = `offline.${Date.now()}.${crypto.randomBytes(4).toString('hex')}@infiesta.local`;

    const customer = await UserModel.create({
      name: customerName.trim(),
      email: offlineEmail,
      password_hash: passwordHash,
      role: 'customer',
    });

    const booking = await BookingModel.create({
      customer_id: customer.id,
      vendor_id: vendorId,
      event_type: eventType || 'Event',
      event_date: date,
      guest_count: guestCount || null,
      location: location || '',
      total_price: totalPrice,
      notes: message || null,
      booking_status: status === 'pending' ? 'pending' : 'confirmed',
    });

    const full = await BookingModel.findById(booking.id);
    logger.info(`Manual booking ${booking.id} created by vendor ${vendorId}`);
    return full;
  },

  /**
   * Get dashboard stats for a vendor.
   */
  async getVendorDashboardStats(vendorId) {
    const stats = await BookingModel.getVendorStats(vendorId);

    // Calculate revenue from completed bookings
    const revenue = await pool.query(
      `SELECT COALESCE(SUM(total_price), 0)::numeric AS total_revenue
       FROM bookings WHERE vendor_id = $1 AND booking_status = 'completed'`,
      [vendorId]
    );

    return {
      bookingStats: stats,
      totalRevenue: revenue.rows[0].total_revenue,
    };
  },

  /**
   * Submit a review for a completed booking (customer action).
   */
  async submitReview(customerId, { booking_id, rating, comment }) {
    const booking = await BookingModel.findById(booking_id);

    if (!booking) {
      throw Object.assign(new Error('Booking not found.'), { statusCode: 404 });
    }
    if (booking.customer_id !== customerId) {
      throw Object.assign(new Error('You can only review your own bookings.'), { statusCode: 403 });
    }
    if (booking.booking_status !== 'completed') {
      throw Object.assign(new Error('You can only review completed bookings.'), { statusCode: 400 });
    }

    // Check if already reviewed
    const existingReview = await pool.query(
      `SELECT id FROM reviews WHERE booking_id = $1`,
      [booking_id]
    );
    if (existingReview.rows.length > 0) {
      throw Object.assign(new Error('Booking already reviewed.'), { statusCode: 409 });
    }

    const result = await pool.query(
      `INSERT INTO reviews (booking_id, vendor_id, customer_id, rating, comment)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [booking_id, booking.vendor_id, customerId, rating, comment]
    );

    // Recalculate vendor rating
    await VendorModel.updateRating(booking.vendor_id);

    logger.info(`Review submitted for booking ${booking_id}`);
    return result.rows[0];
  },
};

export default BookingService;
