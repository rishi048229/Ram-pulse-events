import { Router } from 'express';
import {
  createService,
  getVendorServices,
  updateService,
  deleteService,
  createPackage,
  getServicePackages,
  searchServices,
} from '../controllers/serviceController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';

const router = Router();

// ========================
// PUBLIC ROUTES
// ========================

// Marketplace search
router.get('/search', searchServices);

// Get services for a specific vendor
router.get('/vendor/:vendorId', getVendorServices);

// Get packages for a specific service
router.get('/:serviceId/packages', getServicePackages);

// ========================
// VENDOR ROUTES (authenticated vendor)
// ========================

router.post('/', authenticate, authorize('vendor'), createService);
router.put('/:id', authenticate, authorize('vendor'), updateService);
router.delete('/:id', authenticate, authorize('vendor'), deleteService);

// Package management
router.post('/:serviceId/packages', authenticate, authorize('vendor'), createPackage);

export default router;
