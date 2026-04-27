import VendorModel from '../models/vendorModel.js';
import ServiceModel from '../models/serviceModel.js';
import cloudinary from '../config/cloudinary.js';
import pool from '../config/database.js';
import logger from '../utils/logger.js';

const VendorService = {
  /**
   * Get vendor profile for the logged-in vendor user.
   */
  async getProfile(userId) {
    const vendor = await VendorModel.findByUserId(userId);
    if (!vendor) {
      throw Object.assign(new Error('Vendor profile not found.'), { statusCode: 404 });
    }
    
    // Fetch services and packages
    const services = await ServiceModel.findServicesByVendor(vendor.id);
    
    return { ...vendor, services };
  },

  /**
   * Update vendor profile.
   */
  async updateProfile(userId, updates, files) {
    const vendor = await VendorModel.findByUserId(userId);
    if (!vendor) {
      throw Object.assign(new Error('Vendor profile not found.'), { statusCode: 404 });
    }

    // Handle multiple file uploads if provided
    if (files) {
      // 1. Cover Photo
      if (files['cover_photo'] && files['cover_photo'][0]) {
        try {
          const uploaded = await cloudinary.uploader.upload(files['cover_photo'][0].path, {
            folder: `ram-pulse/vendors/${vendor.id}/profile`,
            resource_type: 'image',
          });
          updates.cover_photo_url = uploaded.secure_url;
        } catch (err) {
          logger.error(`Cover photo upload failed for vendor ${vendor.id}:`, err.message);
        }
      }

      // 2. Profile Image (Avatar)
      if (files['profile_image'] && files['profile_image'][0]) {
        try {
          const uploaded = await cloudinary.uploader.upload(files['profile_image'][0].path, {
            folder: `ram-pulse/vendors/${vendor.id}/avatar`,
            resource_type: 'image',
          });
          updates.profile_image_url = uploaded.secure_url;
        } catch (err) {
          logger.error(`Profile image upload failed for vendor ${vendor.id}:`, err.message);
        }
      }
    }

    // Update user fields if provided (phone)
    if (updates.phone) {
      await pool.query(
        `UPDATE users SET phone = $1 WHERE id = $2`,
        [updates.phone, vendor.user_id]
      );
    }

    const allowedFields = [
      'business_name', 'description', 'city', 'experience',
      'aadhaar_number', 'pan_number', 'service_radius', 'cover_photo_url', 
      'profile_image_url', 'min_guests', 'max_guests', 'itr_url'
    ];
    const filtered = {};
    for (const key of allowedFields) {
      if (updates[key] !== undefined) {
        filtered[key] = updates[key];
      }
    }

    // Even if no vendor fields are updated, we might have updated the user phone or cover photo
    let updatedVendor = vendor;
    if (Object.keys(filtered).length > 0) {
      updatedVendor = await VendorModel.update(vendor.id, filtered);
    }
    
    logger.info(`Vendor profile updated: ${vendor.id}`);
    return { ...updatedVendor, phone: updates.phone || vendor.phone };
  },

  /**
   * Upload media to Cloudinary and save references.
   */
  async uploadMedia(vendorId, file, mediaType = 'image') {
    try {
      const uploadOptions = {
        folder: `ram-pulse/vendors/${vendorId}`,
        resource_type: mediaType === 'video' ? 'video' : 'image',
      };

      const uploaded = await cloudinary.uploader.upload(file.path, uploadOptions);

      const result = await pool.query(
        `INSERT INTO media (vendor_id, media_type, cloudinary_url, public_id)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [vendorId, mediaType, uploaded.secure_url, uploaded.public_id]
      );

      logger.info(`Media uploaded for vendor ${vendorId}: ${uploaded.public_id}`);
      return result.rows[0];
    } catch (error) {
      logger.error(`Media upload failed for vendor ${vendorId}:`, error.message);
      throw Object.assign(new Error('Media upload failed.'), { statusCode: 500 });
    }
  },

  /**
   * Get all media for a vendor.
   */
  async getMedia(vendorId) {
    const result = await pool.query(
      `SELECT * FROM media WHERE vendor_id = $1 ORDER BY created_at DESC`,
      [vendorId]
    );
    return result.rows;
  },

  /**
   * Delete media from Cloudinary and the database.
   */
  async deleteMedia(mediaId, vendorId) {
    const media = await pool.query(
      `SELECT * FROM media WHERE id = $1 AND vendor_id = $2`,
      [mediaId, vendorId]
    );

    if (media.rows.length === 0) {
      throw Object.assign(new Error('Media not found.'), { statusCode: 404 });
    }

    // Delete from Cloudinary
    await cloudinary.uploader.destroy(media.rows[0].public_id);

    // Delete from DB
    await pool.query(`DELETE FROM media WHERE id = $1`, [mediaId]);
    logger.info(`Media deleted: ${mediaId}`);
    return { deleted: true };
  },

  /**
   * Upload vendor verification document.
   */
  async uploadDocument(vendorId, file, documentType) {
    const uploaded = await cloudinary.uploader.upload(file.path, {
      folder: `ram-pulse/vendors/${vendorId}/documents`,
      resource_type: 'auto',
    });

    const result = await pool.query(
      `INSERT INTO vendor_documents (vendor_id, document_type, document_url)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [vendorId, documentType, uploaded.secure_url]
    );

    logger.info(`Document uploaded for vendor ${vendorId}: ${documentType}`);
    return result.rows[0];
  },

  /**
   * List vendors for marketplace (public).
   */
  async listVendors(filters) {
    return await VendorModel.findAll(filters);
  },

  /**
   * Get vendor public profile by ID.
   */
  async getPublicProfile(vendorId) {
    const vendor = await VendorModel.findById(vendorId);
    if (!vendor) {
      throw Object.assign(new Error('Vendor not found.'), { statusCode: 404 });
    }
    return vendor;
  },

  /**
   * Get managed availability for a vendor.
   */
  async getAvailability(vendorId) {
    const result = await pool.query(
      `SELECT * FROM vendor_availability WHERE vendor_id = $1 ORDER BY blocked_date ASC`,
      [vendorId]
    );
    return result.rows;
  },

  /**
   * Toggle availability for a specific date.
   */
  async toggleAvailability(vendorId, date, isBlocked, reason = '') {
    // Upsert the availability record
    const result = await pool.query(
      `INSERT INTO vendor_availability (vendor_id, blocked_date, is_blocked, reason)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (vendor_id, blocked_date) 
       DO UPDATE SET is_blocked = EXCLUDED.is_blocked, reason = EXCLUDED.reason
       RETURNING *`,
      [vendorId, date, isBlocked, reason]
    );
    
    // If it's no longer blocked, we can optionally delete it to keep DB clean, 
    // but keeping it with is_blocked=false is also fine.
    if (!isBlocked) {
      await pool.query(
        `DELETE FROM vendor_availability WHERE vendor_id = $1 AND blocked_date = $2`,
        [vendorId, date]
      );
      return { vendor_id: vendorId, blocked_date: date, is_blocked: false };
    }

    return result.rows[0];
  },

  /**
   * Handle mandatory onboarding completion (KYC + Photos + Profile).
   */
  async completeOnboarding(vendorId, files, body) {
    logger.info(`Starting onboarding completion for vendor ID: ${vendorId}`);
    
    const vendor = await VendorModel.findById(vendorId);
    if (!vendor) {
      logger.error(`Vendor not found during onboarding: ${vendorId}`);
      throw Object.assign(new Error('Vendor not found.'), { statusCode: 404 });
    }

    const uploadFile = async (file, folder) => {
      if (!file || !file.path) {
        logger.debug(`No file provided for ${folder}`);
        return null;
      }
      try {
        const uploaded = await cloudinary.uploader.upload(file.path, {
          folder: `ram-pulse/vendors/${vendorId}/${folder}`,
          resource_type: 'auto',
        });
        logger.debug(`File uploaded to ${folder}: ${uploaded.secure_url}`);
        return uploaded.secure_url;
      } catch (err) {
        logger.error(`Cloudinary upload failed for ${folder} (vendor: ${vendorId}):`, err.message);
        return null; 
      }
    };

    try {
      // 1. Sync User data if provided (name, phone)
      if (body.name || body.phone) {
        logger.debug(`Syncing user data for vendor ${vendorId}: name=${body.name}, phone=${body.phone}`);
        await pool.query(
          `UPDATE users SET 
             name = COALESCE($1, name), 
             phone = COALESCE($2, phone) 
           WHERE id = $3`,
          [body.name || null, body.phone || null, vendor.user_id]
        );
      }

      // 2. Upload all files in parallel
      logger.debug(`Processing file uploads for vendor ${vendorId}`);
      const [aadhaarUrl, panUrl, businessProofUrl, businessPhotoUrl, selfieUrl, itrUrl] = await Promise.all([
        uploadFile(files.aadhaar?.[0], 'kyc'),
        uploadFile(files.pan?.[0], 'kyc'),
        uploadFile(files.businessProof?.[0], 'documents'),
        uploadFile(files.businessPhoto?.[0], 'photos'),
        uploadFile(files.selfie?.[0], 'photos'),
        uploadFile(files.itr?.[0], 'kyc'),
      ]);

      // 3. Update Vendor profile with text fields and file URLs
      logger.debug(`Updating database record for vendor ${vendorId}`);
      const updatedVendor = await VendorModel.completeOnboarding(vendorId, {
        business_name: body.business_name || vendor.business_name,
        city: body.city || vendor.city,
        experience: (body.experience !== undefined && body.experience !== '') ? parseInt(body.experience) : vendor.experience,
        description: body.description || vendor.description,
        selfie_url: selfieUrl || vendor.selfie_url,
        business_photo_url: businessPhotoUrl || vendor.business_photo_url,
        aadhaar_url: aadhaarUrl || vendor.aadhaar_url,
        pan_card_url: panUrl || vendor.pan_card_url,
        business_proof_url: businessProofUrl || vendor.business_proof_url,
        aadhaar_number: body.aadhaar_number || vendor.aadhaar_number,
        pan_number: body.pan_number || vendor.pan_number,
        service_radius: body.service_radius ? parseInt(body.service_radius) : vendor.service_radius,
        itr_url: itrUrl || vendor.itr_url,
      });

      if (!updatedVendor) {
        logger.error(`Database update failed for vendor ID: ${vendorId}`);
        throw new Error('Failed to update vendor record in database.');
      }

      logger.info(`Onboarding completed successfully for vendor: ${vendorId}`);
      return { 
        ...updatedVendor, 
        name: body.name || vendor.name, 
        phone: body.phone || vendor.phone 
      };
    } catch (error) {
      logger.error(`Critical error during onboarding for vendor ${vendorId}:`, error.stack);
      throw error;
    }
  },

};

export default VendorService;
