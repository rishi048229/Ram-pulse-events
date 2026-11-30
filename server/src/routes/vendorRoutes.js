import { Router } from 'express';
import { uploadImages, uploadDocuments, uploadMedia as uploadMediaFiles, cleanupUploads } from '../middleware/upload.js';
import {
  getProfile,
  updateProfile,
  listVendors,
  getVendorById,
  uploadMedia,
  getMedia,
  deleteMedia,
  uploadDocument,
  getReviews,
  replyToReview,
  verifyVendor,
  completeOnboarding,
  getAvailability,
  toggleAvailability,
  getListing,
  updateListing,
  getPublicCalendar,
  getPublicReviews,
} from '../controllers/vendorController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';

const router = Router();
router.use(cleanupUploads);

// ========================
// VENDOR ROUTES (authenticated vendor) — MUST come before /:id
// ========================

router.get('/me/profile', authenticate, authorize('vendor'), getProfile);
router.put('/me/profile', authenticate, authorize('vendor'), uploadImages.fields([
  { name: 'cover_photo', maxCount: 1 },
  { name: 'profile_image', maxCount: 1 }
]), updateProfile);

// Mandatory Onboarding
router.post('/complete-onboarding', 
  authenticate, 
  authorize('vendor'), 
  uploadDocuments.fields([
    { name: 'aadhaar', maxCount: 1 },
    { name: 'pan', maxCount: 1 },
    { name: 'businessPhoto', maxCount: 1 },
    { name: 'businessProof', maxCount: 1 },
    { name: 'selfie', maxCount: 1 },
    { name: 'itr', maxCount: 1 }
  ]), 
  completeOnboarding
);

// Category listing details + booking rules
router.get('/me/listing', authenticate, authorize('vendor'), getListing);
router.put('/me/listing', authenticate, authorize('vendor'), updateListing);

// Availability management
router.get('/me/availability', authenticate, authorize('vendor'), getAvailability);
router.post('/me/availability', authenticate, authorize('vendor'), toggleAvailability);

// Media management
router.get('/me/media', authenticate, authorize('vendor'), getMedia);
router.post('/me/media', authenticate, authorize('vendor'), uploadMediaFiles.single('file'), uploadMedia);
router.delete('/me/media/:mediaId', authenticate, authorize('vendor'), deleteMedia);

// Document uploads
router.post('/me/documents', authenticate, authorize('vendor'), uploadDocuments.single('file'), uploadDocument);
router.get('/me/reviews', authenticate, authorize('vendor'), getReviews);
router.patch('/me/reviews/:reviewId/reply', authenticate, authorize('vendor'), replyToReview);

// ========================
// ADMIN ROUTES — MUST come before /:id
// ========================

router.patch('/admin/:id/verify', authenticate, authorize('admin'), verifyVendor);

// ========================
// PUBLIC ROUTES (wildcard :id at the bottom)
// ========================

// Marketplace: list vendors
router.get('/', listVendors);

// Marketplace: availability calendar and verified reviews
router.get('/:id/calendar', getPublicCalendar);
router.get('/:id/reviews', getPublicReviews);

// Marketplace: view a specific vendor
router.get('/:id', getVendorById);

export default router;
