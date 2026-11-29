import BookingService from '../services/bookingService.js';
import VendorModel from '../models/vendorModel.js';

/**
 * POST /api/bookings
 * Create a booking (customer only).
 */
export const createBooking = async (req, res, next) => {
  try {
    const booking = await BookingService.createBooking(req.user.id, req.body);
    res.status(201).json({ message: 'Booking request submitted.', booking });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/bookings/vendor/:vendorId
 * Get bookings for a vendor.
 */
export const getVendorBookings = async (req, res, next) => {
  try {
    const { status, limit, offset } = req.query;
    const bookings = await BookingService.getVendorBookings(req.params.vendorId, {
      status,
      limit: parseInt(limit) || 50,
      offset: parseInt(offset) || 0,
    });
    res.status(200).json({ bookings });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/bookings/customer/:customerId
 * Get bookings for a customer.
 */
export const getCustomerBookings = async (req, res, next) => {
  try {
    const { status, limit, offset } = req.query;
    const bookings = await BookingService.getCustomerBookings(req.params.customerId, {
      status,
      limit: parseInt(limit) || 50,
      offset: parseInt(offset) || 0,
    });
    res.status(200).json({ bookings });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/bookings/my
 * Get bookings for the logged-in user (auto-detect role).
 */
export const getMyBookings = async (req, res, next) => {
  try {
    const { status, limit, offset } = req.query;
    const filters = {
      status,
      limit: parseInt(limit) || 50,
      offset: parseInt(offset) || 0,
    };

    if (req.user.role === 'vendor') {
      const vendor = await VendorModel.findByUserId(req.user.id);
      if (!vendor) return res.status(404).json({ error: 'Vendor profile not found.' });
      const bookings = await BookingService.getVendorBookings(vendor.id, filters);
      return res.status(200).json({ bookings });
    } else {
      const bookings = await BookingService.getCustomerBookings(req.user.id, filters);
      return res.status(200).json({ bookings });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/bookings/:id/accept
 * Accept a booking (vendor only).
 */
export const acceptBooking = async (req, res, next) => {
  try {
    const vendor = await VendorModel.findByUserId(req.user.id);
    if (!vendor) return res.status(404).json({ error: 'Vendor profile not found.' });

    const booking = await BookingService.acceptBooking(req.params.id, vendor.id);
    res.status(200).json({ message: 'Booking accepted.', booking });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/bookings/:id/reject
 * Reject a booking (vendor only).
 */
export const rejectBooking = async (req, res, next) => {
  try {
    const vendor = await VendorModel.findByUserId(req.user.id);
    if (!vendor) return res.status(404).json({ error: 'Vendor profile not found.' });

    const booking = await BookingService.rejectBooking(req.params.id, vendor.id);
    res.status(200).json({ message: 'Booking rejected.', booking });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/bookings/:id/status
 * Update booking status (vendor only).
 */
export const updateBookingStatus = async (req, res, next) => {
  try {
    const vendor = await VendorModel.findByUserId(req.user.id);
    if (!vendor) return res.status(404).json({ error: 'Vendor profile not found.' });

    const { status } = req.body;
    if (!status) return res.status(400).json({ error: 'Status is required.' });

    const booking = await BookingService.updateBookingStatus(req.params.id, vendor.id, status);
    res.status(200).json({ message: 'Booking status updated.', booking });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/bookings/manual
 * Create offline booking (vendor only).
 */
export const createManualBooking = async (req, res, next) => {
  try {
    const vendor = await VendorModel.findByUserId(req.user.id);
    if (!vendor) return res.status(404).json({ error: 'Vendor profile not found.' });

    const booking = await BookingService.createManualBooking(vendor.id, req.body);
    res.status(201).json({ message: 'Offline booking created.', booking });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/bookings/stats
 * Get booking dashboard stats (vendor only).
 */
export const getBookingStats = async (req, res, next) => {
  try {
    const vendor = await VendorModel.findByUserId(req.user.id);
    if (!vendor) return res.status(404).json({ error: 'Vendor profile not found.' });

    const stats = await BookingService.getVendorDashboardStats(vendor.id);
    res.status(200).json(stats);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/bookings/:bookingId/reviews
 * Submit a review for a completed booking (customer only).
 */
export const submitReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5.' });
    }

    const review = await BookingService.submitReview(req.user.id, {
      booking_id: req.params.bookingId,
      rating,
      comment,
    });

    res.status(201).json({ message: 'Review submitted.', review });
  } catch (error) {
    next(error);
  }
};
