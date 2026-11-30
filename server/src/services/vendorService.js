import VendorModel from '../models/vendorModel.js';
import ServiceModel from '../models/serviceModel.js';
import cloudinary from '../config/cloudinary.js';
import pool from '../config/database.js';
import logger from '../utils/logger.js';
import { httpError } from '../utils/tx.js';
import { getCategorySchema, sanitizeCategoryDetails, deriveStartingPrice, allFields } from '../config/categorySchemas.js';
import PlanService from './planService.js';
import ReviewService from './reviewService.js';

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
   * Profile strength: nine equally weighted things that make a listing convert.
   * The Profile page shows the same checklist (src/vendor/portal/ProfilePage.jsx) —
   * keep the two in step.
   */
  calculateCompletionPercentage(vendor) {
    const list = (v) => (Array.isArray(v) ? v : []);
    const checks = [
      !!vendor.profile_image_url,
      !!vendor.cover_photo_url,
      (vendor.description || '').trim().length >= 80,
      !!vendor.listing_complete,
      Number(vendor.photo_count) >= 10,
      list(vendor.service_areas).length > 0,
      list(vendor.event_types_covered).length > 0,
      Object.values(vendor.social_links || {}).some(Boolean),
      vendor.verification_status === 'verified',
    ];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  },

  /** Recompute and store profile strength. Call after anything in the checklist changes. */
  async refreshCompletion(vendorId) {
    const res = await pool.query(
      `SELECT v.*, (SELECT COUNT(*)::int FROM media m WHERE m.vendor_id = v.id AND m.media_type <> 'video') AS photo_count
         FROM vendors v WHERE v.id = $1`,
      [vendorId]
    );
    if (!res.rows[0]) return 0;
    const percentage = this.calculateCompletionPercentage(res.rows[0]);
    await pool.query('UPDATE vendors SET profile_completed_percentage = $1 WHERE id = $2', [percentage, vendorId]);
    return percentage;
  },

  /**
   * Put the vendor in the admin verification queue once identity documents exist.
   * Re-submitting after a rejection queues them again.
   */
  async markVerificationSubmitted(vendorId) {
    await pool.query(
      `UPDATE vendors SET verification_status = 'pending', verification_submitted_at = now(), verification_note = NULL
        WHERE id = $1 AND verification_status IN ('unsubmitted','rejected')
          AND (aadhaar_url IS NOT NULL OR pan_card_url IS NOT NULL OR business_proof_url IS NOT NULL)`,
      [vendorId]
    );
  },

  /**
   * Keep category_slug in step with the category label. When a vendor switches category
   * the booking defaults for the new category apply and the listing must be re-checked.
   */
  async syncCategory(vendorId) {
    const res = await pool.query(`SELECT category, category_slug, category_details FROM vendors WHERE id = $1`, [vendorId]);
    const row = res.rows[0];
    const schema = getCategorySchema(row?.category);
    if (!row || !schema || schema.slug === row.category_slug) return;
    const { details, missing } = sanitizeCategoryDetails(schema, row.category_details || {});
    await pool.query(
      `UPDATE vendors SET category_slug = $1, slot_mode = $2, daily_capacity = $3,
              category_details = $4, listing_complete = $5, starting_price = $6
        WHERE id = $7`,
      [schema.slug, schema.slotMode, schema.defaultCapacity, JSON.stringify(details),
        missing.length === 0, deriveStartingPrice(schema, details), vendorId]
    );
  },

  /**
   * Listing details + booking rules for the logged-in vendor, with the schema that
   * describes which fields their category needs.
   */
  async getListing(userId) {
    const vendor = await VendorModel.findByUserId(userId);
    if (!vendor) throw httpError(404, 'Vendor profile not found.', 'VENDOR_NOT_FOUND');
    const schema = getCategorySchema(vendor.category_slug || vendor.category);
    const missing = schema ? sanitizeCategoryDetails(schema, vendor.category_details || {}).missing : [];
    return {
      category: vendor.category,
      schema,
      details: vendor.category_details || {},
      missing,
      listing_complete: vendor.listing_complete,
      starting_price: vendor.starting_price,
      rules: {
        booking_mode: vendor.booking_mode,
        daily_capacity: vendor.daily_capacity,
        slot_mode: vendor.slot_mode,
        response_hours: vendor.response_hours,
        advance_percent: vendor.advance_percent,
        cancellation_policy: vendor.cancellation_policy,
        gstin: vendor.gstin || '',
      },
    };
  },

  async updateListing(userId, { details, rules }) {
    const vendor = await VendorModel.findByUserId(userId);
    if (!vendor) throw httpError(404, 'Vendor profile not found.', 'VENDOR_NOT_FOUND');
    const schema = getCategorySchema(vendor.category_slug || vendor.category);
    const fields = {};

    if (details !== undefined) {
      if (!schema) throw httpError(400, 'Choose your business category in Profile before adding listing details.', 'NO_CATEGORY');
      const clean = sanitizeCategoryDetails(schema, details);
      fields.category_details = JSON.stringify(clean.details);
      fields.category_slug = schema.slug;
      fields.listing_complete = clean.missing.length === 0;
      fields.starting_price = deriveStartingPrice(schema, clean.details);
      if (clean.details.min_guests) fields.min_guests = clean.details.min_guests;
      const maxGuests = clean.details.max_guests || clean.details.floating_capacity;
      if (maxGuests) fields.max_guests = maxGuests;
    }

    if (rules) {
      const int = (v, lo, hi, label) => {
        const n = parseInt(v, 10);
        if (!Number.isInteger(n) || n < lo || n > hi) throw httpError(400, `${label} must be between ${lo} and ${hi}.`, 'VALIDATION');
        return n;
      };
      if (rules.booking_mode !== undefined) {
        if (!['request', 'instant'].includes(rules.booking_mode)) throw httpError(400, 'Invalid booking mode.', 'VALIDATION');
        if (rules.booking_mode === 'instant') {
          const ent = await PlanService.getEntitlements(vendor.id);
          if (!ent.features.instant_booking) {
            throw httpError(402, `Instant booking is not included in the ${ent.plan.name} plan.`, 'PLAN_UPGRADE_REQUIRED', { feature: 'instant_booking' });
          }
        }
        fields.booking_mode = rules.booking_mode;
      }
      if (rules.slot_mode !== undefined) {
        if (!['full_day', 'slots'].includes(rules.slot_mode)) throw httpError(400, 'Invalid slot mode.', 'VALIDATION');
        fields.slot_mode = rules.slot_mode;
      }
      if (rules.daily_capacity !== undefined) fields.daily_capacity = int(rules.daily_capacity, 1, 50, 'Bookings per date');
      if (rules.response_hours !== undefined) fields.response_hours = int(rules.response_hours, 1, 72, 'Response time');
      if (rules.advance_percent !== undefined) fields.advance_percent = int(rules.advance_percent, 0, 100, 'Advance');
      if (rules.cancellation_policy !== undefined) {
        if (!['flexible', 'moderate', 'strict'].includes(rules.cancellation_policy)) throw httpError(400, 'Invalid cancellation policy.', 'VALIDATION');
        fields.cancellation_policy = rules.cancellation_policy;
      }
      if (rules.gstin !== undefined) {
        const gstin = String(rules.gstin || '').trim().toUpperCase();
        if (gstin && !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(gstin)) {
          throw httpError(400, 'GSTIN is not in a valid format.', 'VALIDATION');
        }
        fields.gstin = gstin || null;
      }
    }

    if (Object.keys(fields).length) {
      const updated = await VendorModel.update(vendor.id, fields);
      await this.refreshCompletion(vendor.id);
    }
    return this.getListing(userId);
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
      updates.phone = String(updates.phone).replace(/\D/g, '').slice(-10);
      if (!/^[6-9]\d{9}$/.test(updates.phone)) throw httpError(400, 'Enter a valid 10-digit mobile number.', 'VALIDATION');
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
          let val = updates[key];
          try {
            if (typeof val === 'string') val = JSON.parse(val);
          } catch {
            throw httpError(400, `${key} is not valid.`, 'VALIDATION');
          }
          if (key === 'social_links') {
            const links = {};
            for (const name of ['instagram', 'facebook', 'youtube', 'website']) {
              const url = String(val?.[name] || '').trim().slice(0, 300);
              if (url && !/^https?:\/\//i.test(url)) throw httpError(400, `The ${name} link must start with https://`, 'VALIDATION');
              links[name] = url;
            }
            val = links;
          } else {
            if (!Array.isArray(val)) throw httpError(400, `${key} must be a list.`, 'VALIDATION');
            val = [...new Set(val.map((s) => String(s).trim().slice(0, 60)).filter(Boolean))].slice(0, 60);
          }
          // Serialise ourselves: the pg driver would send a JS array as a Postgres array,
          // which is not valid JSON for these jsonb columns.
          filtered[key] = JSON.stringify(val);
        } else if (['experience', 'service_radius', 'min_guests', 'max_guests'].includes(key)) {
          const n = parseInt(updates[key], 10);
          if (Number.isInteger(n) && n >= 0 && n <= 1000000) filtered[key] = n;
        } else if (['business_name', 'city', 'category', 'business_type', 'aadhaar_number', 'pan_number'].includes(key)) {
          filtered[key] = String(updates[key]).trim().slice(0, 250);
        } else if (key === 'description') {
          filtered[key] = String(updates[key]).slice(0, 2000);
        } else {
          filtered[key] = updates[key];
        }
      }
    }

    // Even if no vendor fields are updated, we might have updated the user phone or cover photo
    if (Object.keys(filtered).length > 0) {
      await VendorModel.update(vendor.id, filtered);
    }
    
    // Calculate and update profile completion percentage
    await this.syncCategory(vendor.id);
    const finalVendorRes = await pool.query('SELECT * FROM vendors WHERE id = $1', [vendor.id]);
    const percentage = await this.refreshCompletion(vendor.id);

    logger.info(`Vendor profile updated: ${vendor.id}`);
    // Return the row as it is after category sync, so the client sees the new slug,
    // listing status and booking defaults straight away.
    return { ...finalVendorRes.rows[0], profile_completed_percentage: percentage, phone: updates.phone || vendor.phone };
  },

  /**
   * Upload media to Cloudinary and save references.
   */
  async uploadMedia(vendorId, file, mediaType = 'image') {
    if (!file) throw httpError(400, 'Choose a file to upload.', 'VALIDATION');
    const isVideo = mediaType === 'video';
    const [ent, count] = await Promise.all([
      PlanService.getEntitlements(vendorId),
      pool.query(
        `SELECT COUNT(*)::int AS n FROM media WHERE vendor_id = $1 AND (media_type = 'video') = $2`,
        [vendorId, isVideo]
      ),
    ]);
    const limit = isVideo ? ent.features.videos : ent.features.photos;
    if (count.rows[0].n >= limit) {
      throw httpError(402, `The ${ent.plan.name} plan allows ${limit} ${isVideo ? 'videos' : 'photos'}. Upgrade your plan or remove some to add more.`,
        'PLAN_LIMIT_REACHED', { feature: isVideo ? 'videos' : 'photos', limit });
    }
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

      await this.refreshCompletion(vendorId);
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
    await this.refreshCompletion(vendorId);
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

    await this.markVerificationSubmitted(vendorId);
    logger.info(`Document uploaded for vendor ${vendorId}: ${documentType}`);
    return { ...result.rows[0], url: uploaded.secure_url };
  },

  async getReviews(vendorId) {
    return ReviewService.listForVendor(vendorId);
  },

  async replyToReview(vendorId, reviewId, reply) {
    return ReviewService.reply(vendorId, reviewId, reply);
  },

  /**
   * Marketplace search (public). `query` is the raw query string object.
   * Standard filters: category, city, q, min_price, max_price, min_rating, guests,
   * verified, instant, date, sort, limit, offset.
   * Category filters use the schema's field keys prefixed with `cd.`:
   *   cd.cuisines=North Indian,Chinese   cd.outside_catering=true
   *   cd.veg_price_per_plate.min=400     cd.veg_price_per_plate.max=900
   */
  async listVendors(query = {}) {
    const num = (v) => (v === undefined || v === '' || !Number.isFinite(Number(v)) ? undefined : Number(v));
    const schema = getCategorySchema(query.category);
    if (query.category && !schema) return { vendors: [], total: 0 };

    const detailFilters = [];
    if (schema) {
      const fields = new Map(allFields(schema).filter((f) => f.filter).map((f) => [f.key, f]));
      for (const [param, raw] of Object.entries(query)) {
        if (!param.startsWith('cd.') || typeof raw !== 'string' || raw === '') continue;
        const [, key, bound] = param.split('.');
        const field = fields.get(key);
        if (!field) continue;
        if (field.filter === 'bool') {
          if (raw === 'true') detailFilters.push({ key, op: 'bool' });
        } else if (field.filter === 'in') {
          const values = raw.split(',').map((s) => s.trim()).filter((v) => field.options.includes(v));
          if (values.length) detailFilters.push({ key, op: field.type === 'multiselect' ? 'in_array' : 'in', values });
        } else if (field.filter === 'range' && ['min', 'max'].includes(bound) && num(raw) !== undefined) {
          detailFilters.push({ key, op: bound, value: num(raw) });
        }
      }
    }

    const date = /^\d{4}-\d{2}-\d{2}$/.test(query.date || '') && !Number.isNaN(Date.parse(query.date)) ? query.date : undefined;
    const rows = await VendorModel.findAll({
      category_slug: schema?.slug,
      city: query.city ? String(query.city).slice(0, 100) : undefined,
      q: query.q ? String(query.q).slice(0, 100) : undefined,
      verified: query.verified === 'true' ? true : undefined,
      min_price: num(query.min_price),
      max_price: num(query.max_price),
      min_rating: num(query.min_rating),
      guests: num(query.guests),
      instant: query.instant === 'true',
      available_on: date,
      detailFilters,
      sort: query.sort,
      limit: parseInt(query.limit, 10) || 24,
      offset: parseInt(query.offset, 10) || 0,
    });
    const total = rows.length ? Number(rows[0].total_count) : 0;
    return { vendors: rows.map(({ total_count, ...v }) => v), total };
  },

  /**
   * Get vendor public profile by ID.
   */
  async getPublicProfile(vendorId) {
    const vendor = await VendorModel.findPublicById(vendorId);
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
      await this.syncCategory(vendorId);
      if (aadhaarUrl || panUrl || businessProofUrl || selfieUrl) await this.markVerificationSubmitted(vendorId);
      const finalVendorRes = await pool.query('SELECT * FROM vendors WHERE id = $1', [vendorId]);
      const percentage = await this.refreshCompletion(vendorId);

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
