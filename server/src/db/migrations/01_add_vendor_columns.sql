-- Migration: Add missing onboarding and profile columns to vendors table
ALTER TABLE vendors 
ADD COLUMN IF NOT EXISTS selfie_url TEXT,
ADD COLUMN IF NOT EXISTS business_photo_url TEXT,
ADD COLUMN IF NOT EXISTS aadhaar_url TEXT,
ADD COLUMN IF NOT EXISTS pan_card_url TEXT,
ADD COLUMN IF NOT EXISTS business_proof_url TEXT,
ADD COLUMN IF NOT EXISTS itr_url TEXT,
ADD COLUMN IF NOT EXISTS profile_image_url TEXT,
ADD COLUMN IF NOT EXISTS min_guests INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS max_guests INTEGER DEFAULT 0;

-- Ensure constraints or comments if needed
COMMENT ON COLUMN vendors.selfie_url IS 'Cloudinary URL for vendor selfie (KYC)';
COMMENT ON COLUMN vendors.business_photo_url IS 'Cloudinary URL for business photo (onboarding)';
COMMENT ON COLUMN vendors.aadhaar_url IS 'Cloudinary URL for Aadhaar card document';
COMMENT ON COLUMN vendors.pan_card_url IS 'Cloudinary URL for PAN card document';
COMMENT ON COLUMN vendors.business_proof_url IS 'Cloudinary URL for business proof document';
COMMENT ON COLUMN vendors.itr_url IS 'Cloudinary URL for ITR document';
