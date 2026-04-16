import ServiceModel from '../models/serviceModel.js';
import VendorModel from '../models/vendorModel.js';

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

    const { service_type, starting_price, negotiable, service_area } = req.body;

    if (!service_type) {
      return res.status(400).json({ error: 'service_type is required.' });
    }

    const service = await ServiceModel.createService({
      vendor_id: vendor.id,
      service_type,
      starting_price,
      negotiable,
      service_area,
    });

    res.status(201).json({ message: 'Service created.', service });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/services/vendor/:vendorId
 * Get all services for a vendor (with packages).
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

    const allowedFields = ['service_type', 'starting_price', 'negotiable', 'service_area'];
    const updates = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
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
