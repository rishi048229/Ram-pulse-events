import ServiceModel from '../models/serviceModel.js';
import VendorModel from '../models/vendorModel.js';
import cloudinary from '../config/cloudinary.js';
import fs from 'fs';


/**
 * POST /api/services
 * Create a new service (vendor only).
 */
export const createService = async (req, res, next) => {
  try {
    const vendor = await VendorModel.findByUserId(req.user.id);
    if (!vendor) {
      return res.status(404).json({ error: 'Vendor profile not found.' });
    }

    const {
      service_type,
      title,
      description,
      starting_price,
      base_price,
      price_unit,
      category,
      status,
      badge,
      negotiable,
      service_area,
    } = req.body;

    let image_url = req.body.image_url;

    // Handle image upload
    if (req.file) {
      try {
        const result = await cloudinary.uploader.upload(req.file.path, {
          folder: 'service_images',
          resource_type: 'auto'
        });
        image_url = result.secure_url;
        // Clean up temp file
        fs.unlinkSync(req.file.path);
      } catch (uploadError) {
        console.error('Cloudinary upload error:', uploadError);
        // Continue without image if upload fails? Or return error?
        // Let's return error for critical image upload if provided.
        return res.status(500).json({ error: 'Failed to upload image.' });
      }
    }

    const service = await ServiceModel.createService({
      vendor_id: vendor.id,
      service_type,
      title,
      description,
      starting_price: parseFloat(starting_price) || 0,
      base_price: parseInt(base_price) || 0,
      price_unit,
      category,
      status,
      badge,
      image_url,
      negotiable: negotiable === 'true' || negotiable === true || negotiable === '1',
      service_area,
    });


    res.status(201).json({ message: 'Service created.', service });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/services/vendor
 * Get all services for the authenticated vendor (from JWT).
 */
export const getMyServices = async (req, res, next) => {
  try {
    const vendor = await VendorModel.findByUserId(req.user.id);
    if (!vendor) {
      return res.status(404).json({ error: 'Vendor profile not found.' });
    }
    const services = await ServiceModel.findServicesByVendor(vendor.id);
    res.status(200).json({ services });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/services/vendor/:vendorId
 * Get all services for a vendor (with packages). Public.
 */
export const getVendorServices = async (req, res, next) => {
  try {
    const services = await ServiceModel.findServicesByVendor(req.params.vendorId);
    res.status(200).json({ services });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/services/:id
 * Update a service (vendor only, must own it).
 */
export const updateService = async (req, res, next) => {
  try {
    const vendor = await VendorModel.findByUserId(req.user.id);
    const service = await ServiceModel.findServiceById(req.params.id);

    if (!service) {
      return res.status(404).json({ error: 'Service not found.' });
    }
    if (service.vendor_id !== vendor.id) {
      return res.status(403).json({ error: 'You do not own this service.' });
    }

    const allowedFields = ['service_type', 'title', 'description', 'starting_price', 'base_price', 'price_unit', 'category', 'status', 'badge', 'image_url', 'negotiable', 'service_area'];
    const updates = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    if (updates.negotiable !== undefined) {
      updates.negotiable = updates.negotiable === 'true' || updates.negotiable === true || updates.negotiable === '1';
    }
    if (updates.starting_price !== undefined) {
      updates.starting_price = parseFloat(updates.starting_price) || 0;
    }
    if (updates.base_price !== undefined) {
      updates.base_price = parseInt(updates.base_price) || 0;
    }

    // Handle image upload update
    if (req.file) {
      try {
        const result = await cloudinary.uploader.upload(req.file.path, {
          folder: 'service_images',
          resource_type: 'auto'
        });
        updates.image_url = result.secure_url;
        fs.unlinkSync(req.file.path);
      } catch (uploadError) {
        console.error('Cloudinary upload error:', uploadError);
        return res.status(500).json({ error: 'Failed to upload image.' });
      }
    }


    const updated = await ServiceModel.updateService(req.params.id, updates);
    res.status(200).json({ message: 'Service updated.', service: updated });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/services/:id
 * Delete a service (vendor only, must own it).
 */
export const deleteService = async (req, res, next) => {
  try {
    const vendor = await VendorModel.findByUserId(req.user.id);
    const service = await ServiceModel.findServiceById(req.params.id);

    if (!service) {
      return res.status(404).json({ error: 'Service not found.' });
    }
    if (service.vendor_id !== vendor.id) {
      return res.status(403).json({ error: 'You do not own this service.' });
    }

    await ServiceModel.deleteService(req.params.id);
    res.status(200).json({ message: 'Service deleted.' });
  } catch (error) {
    next(error);
  }
};

// ========================
// PACKAGES
// ========================

/**
 * POST /api/services/:serviceId/packages
 * Add a package to a service (vendor only).
 */
export const createPackage = async (req, res, next) => {
  try {
    const vendor = await VendorModel.findByUserId(req.user.id);
    const service = await ServiceModel.findServiceById(req.params.serviceId);

    if (!service) {
      return res.status(404).json({ error: 'Service not found.' });
    }
    if (service.vendor_id !== vendor.id) {
      return res.status(403).json({ error: 'You do not own this service.' });
    }

    const { package_name, description, price } = req.body;

    if (!package_name || !price) {
      return res.status(400).json({ error: 'package_name and price are required.' });
    }

    const { default: PlanService } = await import('../services/planService.js');
    const { default: pool } = await import('../config/database.js');
    const [ent, count] = await Promise.all([
      PlanService.getEntitlements(vendor.id),
      pool.query(
        `SELECT COUNT(*)::int AS n FROM vendor_packages p JOIN vendor_services s ON s.id = p.vendor_service_id WHERE s.vendor_id = $1`,
        [vendor.id]
      ),
    ]);
    if (count.rows[0].n >= ent.features.packages) {
      return res.status(402).json({
        error: {
          message: `The ${ent.plan.name} plan allows ${ent.features.packages} packages. Upgrade your plan to add more.`,
          code: 'PLAN_LIMIT_REACHED',
        },
      });
    }

    const pkg = await ServiceModel.createPackage({
      vendor_service_id: req.params.serviceId,
      package_name,
      description,
      price,
    });

    res.status(201).json({ message: 'Package created.', package: pkg });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/services/:serviceId/packages
 * Get all packages for a service.
 */
export const getServicePackages = async (req, res, next) => {
  try {
    const packages = await ServiceModel.findPackagesByService(req.params.serviceId);
    res.status(200).json({ packages });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/services/:serviceId/packages/:packageId
 * Update a package.
 */
export const updatePackage = async (req, res, next) => {
  try {
    const vendor = await VendorModel.findByUserId(req.user.id);
    const service = await ServiceModel.findServiceById(req.params.serviceId);

    if (!service) return res.status(404).json({ error: 'Service not found.' });
    if (service.vendor_id !== vendor.id) return res.status(403).json({ error: 'You do not own this service.' });

    const allowedFields = ['package_name', 'description', 'price', 'inclusions', 'max_guests', 'delivery_days', 'is_popular'];
    const updates = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    const updated = await ServiceModel.updatePackage(req.params.packageId, updates);
    if (!updated) return res.status(404).json({ error: 'Package not found.' });

    res.status(200).json({ message: 'Package updated.', package: updated });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/services/:serviceId/packages/:packageId
 * Delete a package.
 */
export const deletePackage = async (req, res, next) => {
  try {
    const vendor = await VendorModel.findByUserId(req.user.id);
    const service = await ServiceModel.findServiceById(req.params.serviceId);

    if (!service) return res.status(404).json({ error: 'Service not found.' });
    if (service.vendor_id !== vendor.id) return res.status(403).json({ error: 'You do not own this service.' });

    const deleted = await ServiceModel.deletePackage(req.params.packageId);
    if (!deleted) return res.status(404).json({ error: 'Package not found.' });

    res.status(200).json({ success: true, message: 'Package deleted.' });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/services/:serviceId/packages/reorder
 * Reorder packages by updating sort_order.
 */
export const reorderPackages = async (req, res, next) => {
  try {
    const vendor = await VendorModel.findByUserId(req.user.id);
    const service = await ServiceModel.findServiceById(req.params.serviceId);

    if (!service) return res.status(404).json({ error: 'Service not found.' });
    if (service.vendor_id !== vendor.id) return res.status(403).json({ error: 'You do not own this service.' });

    const { orderedIds } = req.body;
    if (!Array.isArray(orderedIds)) {
      return res.status(400).json({ error: 'orderedIds must be an array of package UUIDs.' });
    }

    await ServiceModel.reorderPackages(orderedIds);
    res.status(200).json({ success: true, message: 'Packages reordered.' });
  } catch (error) {
    next(error);
  }
};

// ========================
// MARKETPLACE SEARCH
// ========================

/**
 * GET /api/services/search
 * Public search for services.
 */
export const searchServices = async (req, res, next) => {
  try {
    const { service_type, city, minPrice, maxPrice, limit, offset } = req.query;
    const services = await ServiceModel.searchServices({
      service_type,
      city,
      minPrice: parseFloat(minPrice) || undefined,
      maxPrice: parseFloat(maxPrice) || undefined,
      limit: parseInt(limit) || 20,
      offset: parseInt(offset) || 0,
    });
    res.status(200).json({ services });
  } catch (error) {
    next(error);
  }
};

