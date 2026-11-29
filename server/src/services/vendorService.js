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
   * Calculate profile completion percentage dynamically.
   */
  calculateCompletionPercentage(vendor) {
    let score = 0;
    if (vendor.business_name) score += 10;
    if (vendor.category) score += 5;
    if (vendor.business_type) score += 5;
    if (vendor.description) score += 10;
    if (vendor.city) score += 10;
    if (vendor.experience !== null && vendor.experience !== undefined) score += 5;
    if (vendor.aadhaar_number || vendor.aadhaar_url) score += 15;
    if (vendor.pan_number || vendor.pan_card_url) score += 15;
    if (vendor.profile_image_url || vendor.selfie_url) score += 15;
    if (vendor.business_photo_url) score += 10;
    return Math.min(score, 100);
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

    // Update user fields if provided (phone, onboarding_completed)
    if (updates.phone) {
      await pool.query(
        `UPDATE users SET phone = $1 WHERE id = $2`,
        [updates.phone, vendor.user_id]
      );
    }

    if (updates.onboarding_completed !== undefined) {
      const onboardVal = updates.onboarding_completed === 'true' || updates.onboarding_completed === true;
      await pool.query(
        `UPDATE users SET onboarding_completed = $1 WHERE id = $2`,
        [onboardVal, vendor.user_id]
      );
    }

    const allowedFields = [
      'business_name', 'category', 'business_type', 'description', 'city', 'experience',
      'aadhaar_number', 'pan_number', 'service_radius', 'cover_photo_url',
      'profile_image_url', 'min_guests', 'max_guests', 'itr_url', 'onboarding_completed',
      'service_areas', 'event_types_covered', 'social_links',
    ];
    const filtered = {};
    for (const key of allowedFields) {
      if (updates[key] !== undefined) {
        if (['service_areas', 'event_types_covered', 'social_links'].includes(key)) {
          const val = updates[key];
          filtered[key] = typeof val === 'string' ? JSON.parse(val) : val;
        } else {
          filtered[key] = updates[key];
        }
      }
    }

    // Even if no vendor fields are updated, we might have updated the user phone or cover photo
    let updatedVendor = vendor;
    if (Object.keys(filtered).length > 0) {
      updatedVendor = await VendorModel.update(vendor.id, filtered);
    }
    
    // Calculate and update profile completion percentage
    const finalVendorRes = await pool.query('SELECT * FROM vendors WHERE id = $1', [vendor.id]);
    const percentage = this.calculateCompletionPercentage(finalVendorRes.rows[0]);
    await pool.query('UPDATE vendors SET profile_completed_percentage = $1 WHERE id = $2', [percentage, vendor.id]);

    logger.info(`Vendor profile updated: ${vendor.id}`);
    return { ...updatedVendor, profile_completed_percentage: percentage, phone: updates.phone || vendor.phone };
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
  async uploadDocument(vendorId, file, documentType, profileField) {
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

    if (profileField) {
      const allowed = ['aadhaar_url', 'pan_card_url', 'business_proof_url', 'itr_url'];
      if (allowed.includes(profileField)) {
        await pool.query(
          `UPDATE vendors SET ${profileField} = $1 WHERE id = $2`,
          [uploaded.secure_url, vendorId]
        );
      }
    }

    logger.info(`Document uploaded for vendor ${vendorId}: ${documentType}`);
    return { ...result.rows[0], url: uploaded.secure_url };
  },

  async getReviews(vendorId) {
    const result = await pool.query(
      `SELECT r.*, u.name AS customer_name
       FROM reviews r
       JOIN users u ON r.customer_id = u.id
       WHERE r.vendor_id = $1
       ORDER BY r.created_at DESC`,
      [vendorId]
    );
    return result.rows;
  },

  async replyToReview(vendorId, reviewId, reply) {
    const result = await pool.query(
      `UPDATE reviews SET vendor_reply = $1
       WHERE id = $2 AND vendor_id = $3
       RETURNING *`,
      [reply, reviewId, vendorId]
    );
    if (result.rows.length === 0) {
      throw Object.assign(new Error('Review not found.'), { statusCode: 404 });
    }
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
        uploadFile(files?.aadhaar?.[0], 'kyc'),
        uploadFile(files?.pan?.[0], 'kyc'),
        uploadFile(files?.businessProof?.[0], 'documents'),
        uploadFile(files?.businessPhoto?.[0], 'photos'),
        uploadFile(files?.selfie?.[0], 'photos'),
        uploadFile(files?.itr?.[0], 'kyc'),
      ]);

      const onboarding_completed = body.onboarding_completed === undefined ? true : (body.onboarding_completed === 'true' || body.onboarding_completed === true);

      if (onboarding_completed) {
        const missing = [];
        if (!body.business_name && !vendor.business_name) missing.push('business name');
        if (!body.category && !vendor.category) missing.push('category');
        if (!body.business_type && !vendor.business_type) missing.push('business type');
        const phone = body.phone || vendor.phone;
        if (!phone || !/^\d{10}$/.test(String(phone))) missing.push('phone');
        if (!(body.city || vendor.city)) missing.push('location');
        if (missing.length) {
          throw Object.assign(
            new Error(`Please provide ${missing.join(', ')} before completing onboarding.`),
            { statusCode: 400 }
          );
        }
      }

      // 3. Update Vendor profile with text fields and file URLs
      logger.debug(`Updating database record for vendor ${vendorId}`);
      const updatedVendor = await VendorModel.completeOnboarding(vendorId, {
        business_name: body.business_name || vendor.business_name,
        category: body.category || vendor.category,
        business_type: body.business_type || vendor.business_type,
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
        onboarding_completed,
      });

      if (!updatedVendor) {
        logger.error(`Database update failed for vendor ID: ${vendorId}`);
        throw new Error('Failed to update vendor record in database.');
      }

      // Sync onboarding_completed inside users table
      await pool.query(
        `UPDATE users SET onboarding_completed = $1 WHERE id = $2`,
        [onboarding_completed, vendor.user_id]
      );

      // Calculate and update profile completion percentage
      const finalVendorRes = await pool.query('SELECT * FROM vendors WHERE id = $1', [vendorId]);
      const percentage = this.calculateCompletionPercentage(finalVendorRes.rows[0]);
      await pool.query('UPDATE vendors SET profile_completed_percentage = $1 WHERE id = $2', [percentage, vendorId]);

      logger.info(`Onboarding completed successfully for vendor: ${vendorId}`);
      return { 
        ...updatedVendor, 
        profile_completed_percentage: percentage,
        onboarding_completed,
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
