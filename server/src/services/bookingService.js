import BookingModel from '../models/bookingModel.js';
import VendorModel from '../models/vendorModel.js';
import pool from '../config/database.js';
import logger from '../utils/logger.js';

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

    const updated = await BookingModel.updateStatus(bookingId, 'accepted');
    logger.info(`Booking ${bookingId} accepted by vendor ${vendorId}`);
    return updated;
  },

  /**
   * Reject a booking (vendor action).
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

    const updated = await BookingModel.updateStatus(bookingId, 'rejected');
    logger.info(`Booking ${bookingId} rejected by vendor ${vendorId}`);
    return updated;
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
