import { Router } from 'express';
import {
  createBooking,
  getVendorBookings,
  getCustomerBookings,
  getMyBookings,
  acceptBooking,
  rejectBooking,
  updateBookingStatus,
  createManualBooking,
  getBookingStats,
  submitReview,
  cancelMyBooking,
} from '../controllers/bookingController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';

const router = Router();

// All booking routes require authentication
router.use(authenticate);

// ========================
// CUSTOMER ROUTES
// ========================

router.post('/', authorize('customer'), createBooking);
router.get('/customer/:customerId', getCustomerBookings);
router.patch('/:id/cancel', authorize('customer'), cancelMyBooking);

// ========================
// VENDOR ROUTES
// ========================

router.get('/vendor/:vendorId', getVendorBookings);
router.patch('/:id/accept', authorize('vendor'), acceptBooking);
router.patch('/:id/reject', authorize('vendor'), rejectBooking);
router.patch('/:id/status', authorize('vendor'), updateBookingStatus);
router.post('/manual', authorize('vendor'), createManualBooking);
router.get('/stats', authorize('vendor'), getBookingStats);

// ========================
// SHARED ROUTES
// ========================

// Auto-detect role and return relevant bookings
router.get('/my', getMyBookings);

// Reviews (customer only, after completed booking)
router.post('/:bookingId/reviews', authorize('customer'), submitReview);

export default router;
