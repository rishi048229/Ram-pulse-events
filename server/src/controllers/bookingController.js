import BookingService from '../services/bookingService.js';
import VendorModel from '../models/vendorModel.js';

const listFilters = (query) => ({
  status: query.status,
  limit: parseInt(query.limit, 10) || 50,
  offset: parseInt(query.offset, 10) || 0,
});

const requireVendor = async (req) => {
  const vendor = await VendorModel.findByUserId(req.user.id);
  if (!vendor) throw Object.assign(new Error('Vendor profile not found.'), { statusCode: 404 });
  return vendor;
};

/**
 * POST /api/bookings — customer books or requests a vendor for a date.
 * 201 { booking, outcome: 'confirmed' | 'pending' | 'waitlisted' }
 * 200 { booking, outcome: 'duplicate' } when the same request already exists
 * 409 { error: { code: 'DATE_FULL', can_waitlist: true } } — resend with join_waitlist: true
 */
export const createBooking = async (req, res, next) => {
  try {
    const result = await BookingService.createBooking(req.user.id, req.body || {}, { ip: req.ip });
    const messages = {
      confirmed: 'Booking confirmed.',
      pending: 'Booking request sent to the vendor.',
      waitlisted: 'You are on the waitlist for this date.',
      duplicate: 'You already have a request for this date.',
    };
    res.status(result.outcome === 'duplicate' ? 200 : 201).json({ message: messages[result.outcome], ...result });
  } catch (error) {
    next(error);
  }
};

/** GET /api/bookings/vendor/:vendorId — only the owning vendor (or an admin). */
export const getVendorBookings = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      const vendor = await VendorModel.findByUserId(req.user.id);
      if (!vendor || vendor.id !== req.params.vendorId) {
        return res.status(403).json({ error: 'Insufficient permissions.' });
      }
    }
    const bookings = await BookingService.getVendorBookings(req.params.vendorId, listFilters(req.query));
    res.status(200).json({ bookings });
  } catch (error) {
    next(error);
  }
};

/** GET /api/bookings/customer/:customerId — only that customer (or an admin). */
export const getCustomerBookings = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin' && req.user.id !== req.params.customerId) {
      return res.status(403).json({ error: 'Insufficient permissions.' });
    }
    const bookings = await BookingService.getCustomerBookings(req.params.customerId, listFilters(req.query));
    res.status(200).json({ bookings });
  } catch (error) {
    next(error);
  }
};

/** GET /api/bookings/my — bookings for the logged-in user (role auto-detected). */
export const getMyBookings = async (req, res, next) => {
  try {
    if (req.user.role === 'vendor') {
      const vendor = await requireVendor(req);
      const bookings = await BookingService.getVendorBookings(vendor.id, listFilters(req.query));
      return res.status(200).json({ bookings });
    }
    const bookings = await BookingService.getCustomerBookings(req.user.id, listFilters(req.query));
    return res.status(200).json({ bookings });
  } catch (error) {
    next(error);
  }
};

/** PATCH /api/bookings/:id/accept (vendor) */
export const acceptBooking = async (req, res, next) => {
  try {
    const vendor = await requireVendor(req);
    const booking = await BookingService.acceptBooking(req.params.id, vendor.id, { ip: req.ip });
    res.status(200).json({ message: 'Booking accepted.', booking });
  } catch (error) {
    next(error);
  }
};

/** PATCH /api/bookings/:id/reject (vendor) */
export const rejectBooking = async (req, res, next) => {
  try {
    const vendor = await requireVendor(req);
    const booking = await BookingService.rejectBooking(req.params.id, vendor.id, { reason: req.body?.reason });
    res.status(200).json({ message: 'Booking declined.', booking });
  } catch (error) {
    next(error);
  }
};

/** PATCH /api/bookings/:id/status (vendor) — confirmed | cancelled | completed */
export const updateBookingStatus = async (req, res, next) => {
  try {
    const vendor = await requireVendor(req);
    const { status, reason } = req.body || {};
    if (!status) return res.status(400).json({ error: 'Status is required.' });
    const booking = await BookingService.updateBookingStatus(req.params.id, vendor.id, status, { ip: req.ip, reason });
    res.status(200).json({ message: 'Booking status updated.', booking });
  } catch (error) {
    next(error);
  }
};

/** PATCH /api/bookings/:id/cancel (customer) */
export const cancelMyBooking = async (req, res, next) => {
  try {
    const booking = await BookingService.cancelByCustomer(req.params.id, req.user.id, req.body?.reason);
    res.status(200).json({ message: 'Booking cancelled.', booking });
  } catch (error) {
    next(error);
  }
};

/** POST /api/bookings/manual (vendor) — record an offline booking. */
export const createManualBooking = async (req, res, next) => {
  try {
    const vendor = await requireVendor(req);
    const booking = await BookingService.createManualBooking(vendor.id, req.body || {});
    res.status(201).json({ message: 'Offline booking created.', booking });
  } catch (error) {
    next(error);
  }
};

/** GET /api/bookings/stats (vendor) */
export const getBookingStats = async (req, res, next) => {
  try {
    const vendor = await requireVendor(req);
    const stats = await BookingService.getVendorDashboardStats(vendor.id);
    res.status(200).json(stats);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/bookings/:bookingId/reviews (customer)
 * Body: { rating, comment?, ratings?: { quality, value, punctuality, professionalism } }
 */
export const submitReview = async (req, res, next) => {
  try {
    const { rating, comment, ratings } = req.body || {};
    const review = await BookingService.submitReview(
      req.user.id,
      { booking_id: req.params.bookingId, rating, comment, ratings },
      { ip: req.ip }
    );
    res.status(201).json({
      message: review.status === 'published'
        ? 'Review published.'
        : 'Thanks! Your review will appear after a quick check.',
      review,
    });
  } catch (error) {
    next(error);
  }
};
