import VendorService from '../services/vendorService.js';
import VendorModel from '../models/vendorModel.js';
import BookingService from '../services/bookingService.js';
import ReviewService from '../services/reviewService.js';
import { isValidUUID } from '../utils/validator.js';

/**
 * GET /api/vendors/profile
 * Get the logged-in vendor's profile.
 */
export const getProfile = async (req, res, next) => {
  try {
    const vendor = await VendorService.getProfile(req.user.id);
    res.status(200).json({ vendor });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/vendors/profile
 * Update the logged-in vendor's profile.
 */
export const updateProfile = async (req, res, next) => {
  try {
    const vendor = await VendorService.updateProfile(req.user.id, req.body, req.files);
    res.status(200).json({ message: 'Profile updated.', vendor });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/vendors
 * List all vendors (public marketplace).
 */
export const listVendors = async (req, res, next) => {
  try {
    const result = await VendorService.listVendors(req.query);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/vendors/:id
 * Get a vendor's public profile.
 */
export const getVendorById = async (req, res, next) => {
  try {
    if (!isValidUUID(req.params.id)) return res.status(404).json({ error: 'Vendor not found.' });
    const vendor = await VendorService.getPublicProfile(req.params.id);

    // Also fetch media portfolio and availability
    const [media, availability] = await Promise.all([
      VendorService.getMedia(vendor.id),
      VendorService.getAvailability(vendor.id)
    ]);

    res.status(200).json({ vendor, media, availability });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/vendors/media
 * Upload media to vendor portfolio.
 */
export const uploadMedia = async (req, res, next) => {
  try {
    const vendor = await VendorService.getProfile(req.user.id);
    const mediaType = req.body.media_type || 'image';
    const media = await VendorService.uploadMedia(vendor.id, req.file, mediaType);
    res.status(201).json({ message: 'Media uploaded.', media });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/vendors/media
 * Get all media for the logged-in vendor.
 */
export const getMedia = async (req, res, next) => {
  try {
    const vendor = await VendorService.getProfile(req.user.id);
    const media = await VendorService.getMedia(vendor.id);
    res.status(200).json({ media });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/vendors/media/:mediaId
 * Delete media from vendor portfolio.
 */
export const deleteMedia = async (req, res, next) => {
  try {
    const vendor = await VendorService.getProfile(req.user.id);
    await VendorService.deleteMedia(req.params.mediaId, vendor.id);
    res.status(200).json({ message: 'Media deleted.' });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/vendors/documents
 * Upload a verification document.
 */
export const uploadDocument = async (req, res, next) => {
  try {
    const vendor = await VendorService.getProfile(req.user.id);
    const { document_type, profile_field } = req.body;
    const doc = await VendorService.uploadDocument(
      vendor.id,
      req.file,
      document_type,
      profile_field
    );
    res.status(201).json({ message: 'Document uploaded.', document: doc });
  } catch (error) {
    next(error);
  }
};

export const getReviews = async (req, res, next) => {
  try {
    const vendor = await VendorService.getProfile(req.user.id);
    const reviews = await VendorService.getReviews(vendor.id);
    res.status(200).json({ reviews });
  } catch (error) {
    next(error);
  }
};

export const replyToReview = async (req, res, next) => {
  try {
    const vendor = await VendorService.getProfile(req.user.id);
    const { reply } = req.body;
    if (!reply?.trim()) {
      return res.status(400).json({ error: 'Reply text is required.' });
    }
    const review = await VendorService.replyToReview(vendor.id, req.params.reviewId, reply.trim());
    res.status(200).json({ message: 'Reply saved.', review });
  } catch (error) {
    next(error);
  }
};

// ========================
// ADMIN ENDPOINTS
// ========================

/**
 * PATCH /api/admin/vendors/:id/verify
 * Verify or unverify a vendor.
 */
export const verifyVendor = async (req, res, next) => {
  try {
    const { verified } = req.body;
    const vendor = await VendorModel.setVerification(req.params.id, verified);
    if (!vendor) {
      return res.status(404).json({ error: 'Vendor not found.' });
    }
    res.status(200).json({ message: `Vendor ${verified ? 'verified' : 'unverified'}.`, vendor });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/vendors/availability
 * Get the logged-in vendor's availability.
 */
export const getAvailability = async (req, res, next) => {
  try {
    const vendor = await VendorService.getProfile(req.user.id);
    const availability = await VendorService.getAvailability(vendor.id);
    res.status(200).json({ availability });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/vendors/availability
 * Toggle availability for a date.
 */
export const toggleAvailability = async (req, res, next) => {
  try {
    const vendor = await VendorService.getProfile(req.user.id);
    const { date, is_blocked, reason } = req.body;
    const availability = await VendorService.toggleAvailability(vendor.id, date, is_blocked, reason);
    res.status(200).json({ message: 'Availability updated.', availability });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/vendors/complete-onboarding
 * Complete the mandatory onboarding process.
 */
export const completeOnboarding = async (req, res, next) => {
  try {
    let vendorProfile = await VendorModel.findByUserId(req.user.id);
    
    // Safety check: if vendor profile doesn't exist, create a basic one first
    if (!vendorProfile) {
      // Import pool if needed (it assumes it is available or accessed via Model)
      // Actually, we can use VendorModel.create
      vendorProfile = await VendorModel.create({
        user_id: req.user.id,
        business_name: req.body.business_name || 'My Business',
        city: req.body.city || '',
      });
      console.log(`Auto-created missing vendor profile for user ${req.user.id} during onboarding.`);
    }

    const updatedVendor = await VendorService.completeOnboarding(vendorProfile.id, req.files, req.body);
    res.status(200).json({ 
      message: 'Onboarding completed successfully.', 
      vendor: updatedVendor 
    });
  } catch (error) {
    next(error);
  }
};


// ========================
// LISTING DETAILS & MARKETPLACE
// ========================

/** GET /api/vendors/me/listing — category form schema, saved details and booking rules. */
export const getListing = async (req, res, next) => {
  try {
    res.status(200).json(await VendorService.getListing(req.user.id));
  } catch (error) {
    next(error);
  }
};

/** PUT /api/vendors/me/listing — body: { details?, rules? } */
export const updateListing = async (req, res, next) => {
  try {
    const listing = await VendorService.updateListing(req.user.id, req.body || {});
    res.status(200).json({ message: 'Listing saved.', ...listing });
  } catch (error) {
    next(error);
  }
};

/** GET /api/vendors/:id/calendar?from=YYYY-MM-DD&to=YYYY-MM-DD — public availability. */
export const getPublicCalendar = async (req, res, next) => {
  try {
    if (!isValidUUID(req.params.id)) return res.status(404).json({ error: 'Vendor not found.' });
    const today = new Date(Date.now() + 5.5 * 3600 * 1000);
    const from = req.query.from || today.toISOString().slice(0, 10);
    const to = req.query.to || new Date(today.getTime() + 90 * 86400000).toISOString().slice(0, 10);
    res.status(200).json(await BookingService.getCalendar(req.params.id, from, to));
  } catch (error) {
    next(error);
  }
};

/** GET /api/vendors/:id/reviews — published, booking-verified reviews. */
export const getPublicReviews = async (req, res, next) => {
  try {
    if (!isValidUUID(req.params.id)) return res.status(404).json({ error: 'Vendor not found.' });
    const data = await ReviewService.listPublic(req.params.id, {
      limit: parseInt(req.query.limit, 10) || 20,
      offset: parseInt(req.query.offset, 10) || 0,
    });
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
};
