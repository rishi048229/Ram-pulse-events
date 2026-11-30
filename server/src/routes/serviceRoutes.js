import { Router } from 'express';
import {
  createService,
  getMyServices,
  getVendorServices,
  updateService,
  deleteService,
  createPackage,
  getServicePackages,
  updatePackage,
  deletePackage,
  reorderPackages,
  searchServices,
} from '../controllers/serviceController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';

import { uploadImages as upload, cleanupUploads } from '../middleware/upload.js';

const router = Router();
router.use(cleanupUploads);

// ========================
// PUBLIC ROUTES
// ========================

// Marketplace search
router.get('/search', searchServices);

// Get packages for a specific service
router.get('/:serviceId/packages', getServicePackages);

// ========================
// VENDOR ROUTES (authenticated vendor)
// ========================

// Must be BEFORE /vendor/:vendorId to avoid param conflict
router.get('/vendor', authenticate, authorize('vendor'), getMyServices);

// Public: get services for a specific vendor by ID
router.get('/vendor/:vendorId', getVendorServices);

router.post('/', authenticate, authorize('vendor'), upload.single('image'), createService);
router.put('/:id', authenticate, authorize('vendor'), upload.single('image'), updateService);
router.delete('/:id', authenticate, authorize('vendor'), deleteService);


// Package management
router.post('/:serviceId/packages', authenticate, authorize('vendor'), createPackage);
router.patch('/:serviceId/packages/reorder', authenticate, authorize('vendor'), reorderPackages);
router.patch('/:serviceId/packages/:packageId', authenticate, authorize('vendor'), updatePackage);
router.delete('/:serviceId/packages/:packageId', authenticate, authorize('vendor'), deletePackage);

export default router;
