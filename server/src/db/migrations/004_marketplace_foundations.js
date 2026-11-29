/**
 * 004 — Marketplace foundations.
 * Category listings, booking engine (capacity, slots, waitlist, expiry), leads,
 * plans/subscriptions and verified reviews.
 *
 * Purely additive and idempotent: safe to run on a live database, any number of times.
 * Statements run one at a time (enum values must be committed before they are used).
 */
export const statements = [
  // ---- enum values --------------------------------------------------------
  `ALTER TYPE booking_status ADD VALUE IF NOT EXISTS 'expired'`,
  `ALTER TYPE booking_status ADD VALUE IF NOT EXISTS 'waitlisted'`,
  `ALTER TYPE document_type ADD VALUE IF NOT EXISTS 'fssai_license'`,
  `ALTER TYPE document_type ADD VALUE IF NOT EXISTS 'gst_certificate'`,

  // ---- objects earlier ad-hoc migrations created (so a fresh install has them) ----
  `ALTER TABLE vendors ADD COLUMN IF NOT EXISTS profile_completed_percentage INTEGER DEFAULT 0`,
  `CREATE TABLE IF NOT EXISTS vendor_availability (
     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
     vendor_id UUID NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
     blocked_date DATE NOT NULL,
     is_blocked BOOLEAN DEFAULT TRUE,
     reason TEXT,
     created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
     UNIQUE(vendor_id, blocked_date)
   )`,

  // ---- vendors: category listing + booking rules ---------------------------
  `ALTER TABLE vendors
     ADD COLUMN IF NOT EXISTS category_slug VARCHAR(50),
     ADD COLUMN IF NOT EXISTS category_details JSONB NOT NULL DEFAULT '{}'::jsonb,
     ADD COLUMN IF NOT EXISTS listing_complete BOOLEAN NOT NULL DEFAULT FALSE,
     ADD COLUMN IF NOT EXISTS starting_price NUMERIC(12,2),
     ADD COLUMN IF NOT EXISTS booking_mode VARCHAR(10) NOT NULL DEFAULT 'request',
     ADD COLUMN IF NOT EXISTS daily_capacity SMALLINT NOT NULL DEFAULT 1,
     ADD COLUMN IF NOT EXISTS slot_mode VARCHAR(10) NOT NULL DEFAULT 'full_day',
     ADD COLUMN IF NOT EXISTS response_hours SMALLINT NOT NULL DEFAULT 24,
     ADD COLUMN IF NOT EXISTS advance_percent SMALLINT NOT NULL DEFAULT 25,
     ADD COLUMN IF NOT EXISTS cancellation_policy VARCHAR(20) NOT NULL DEFAULT 'moderate',
     ADD COLUMN IF NOT EXISTS gstin VARCHAR(15),
     ADD COLUMN IF NOT EXISTS lead_credits INTEGER NOT NULL DEFAULT 0,
     ADD COLUMN IF NOT EXISTS completed_bookings INTEGER NOT NULL DEFAULT 0,
     ADD COLUMN IF NOT EXISTS rank_score NUMERIC(6,3) NOT NULL DEFAULT 0`,
  `DO $$ BEGIN
     ALTER TABLE vendors ADD CONSTRAINT vendors_booking_rules_chk CHECK (
       booking_mode IN ('request','instant')
       AND slot_mode IN ('full_day','slots')
       AND daily_capacity BETWEEN 1 AND 50
       AND response_hours BETWEEN 1 AND 72
       AND advance_percent BETWEEN 0 AND 100
       AND cancellation_policy IN ('flexible','moderate','strict')
       AND lead_credits >= 0);
   EXCEPTION WHEN duplicate_object THEN NULL; END $$`,
  `CREATE INDEX IF NOT EXISTS idx_vendors_category_slug ON vendors(category_slug)`,
  `CREATE INDEX IF NOT EXISTS idx_vendors_category_details ON vendors USING GIN (category_details)`,
  `CREATE INDEX IF NOT EXISTS idx_vendors_starting_price ON vendors(starting_price)`,
  `CREATE INDEX IF NOT EXISTS idx_vendors_rank ON vendors(rank_score DESC)`,

  // ---- bookings: slots, capacity seats, expiry, provenance -----------------
  `ALTER TABLE bookings
     ADD COLUMN IF NOT EXISTS slot VARCHAR(10) NOT NULL DEFAULT 'full_day',
     ADD COLUMN IF NOT EXISTS source VARCHAR(10) NOT NULL DEFAULT 'platform',
     ADD COLUMN IF NOT EXISTS seat_no SMALLINT,
     ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ,
     ADD COLUMN IF NOT EXISTS confirmed_at TIMESTAMPTZ,
     ADD COLUMN IF NOT EXISTS completed_at TIMESTAMPTZ,
     ADD COLUMN IF NOT EXISTS cancelled_by VARCHAR(10),
     ADD COLUMN IF NOT EXISTS cancel_reason TEXT,
     ADD COLUMN IF NOT EXISTS package_id UUID,
     ADD COLUMN IF NOT EXISTS customer_ip_hash VARCHAR(64),
     ADD COLUMN IF NOT EXISTS vendor_ip_hash VARCHAR(64),
     ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP`,
  `DO $$ BEGIN
     ALTER TABLE bookings ADD CONSTRAINT bookings_slot_chk CHECK (
       slot IN ('full_day','morning','evening') AND source IN ('platform','offline'));
   EXCEPTION WHEN duplicate_object THEN NULL; END $$`,
  // Existing confirmed bookings get a seat so the capacity engine counts them.
  `UPDATE bookings b SET seat_no = s.rn
     FROM (SELECT id, ROW_NUMBER() OVER (PARTITION BY vendor_id, event_date, slot ORDER BY created_at) AS rn
             FROM bookings WHERE booking_status IN ('accepted','confirmed') AND seat_no IS NULL) s
    WHERE b.id = s.id`,
  // Hard guarantee: two bookings can never hold the same seat on the same date/slot.
  `CREATE UNIQUE INDEX IF NOT EXISTS uq_bookings_seat
     ON bookings(vendor_id, event_date, slot, seat_no) WHERE seat_no IS NOT NULL`,
  // A customer double-tapping "Book now" cannot create two live requests.
  `CREATE UNIQUE INDEX IF NOT EXISTS uq_bookings_customer_live
     ON bookings(customer_id, vendor_id, event_date, slot)
     WHERE booking_status IN ('pending','accepted','confirmed','waitlisted')`,
  `CREATE INDEX IF NOT EXISTS idx_bookings_vendor_date ON bookings(vendor_id, event_date)`,
  `CREATE INDEX IF NOT EXISTS idx_bookings_expiry ON bookings(expires_at) WHERE booking_status = 'pending'`,

  // ---- leads ---------------------------------------------------------------
  `CREATE TABLE IF NOT EXISTS leads (
     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
     vendor_id UUID NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
     customer_id UUID NOT NULL REFERENCES users(id),
     booking_id UUID UNIQUE REFERENCES bookings(id) ON DELETE SET NULL,
     source VARCHAR(20) NOT NULL DEFAULT 'enquiry',
     event_type VARCHAR(100),
     event_date DATE,
     guest_count INTEGER,
     budget NUMERIC(12,2),
     location TEXT,
     message TEXT,
     status VARCHAR(20) NOT NULL DEFAULT 'new',
     unlocked_at TIMESTAMPTZ,
     unlock_source VARCHAR(10),
     refund_status VARCHAR(12),
     refund_reason TEXT,
     created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
     updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
     CONSTRAINT leads_chk CHECK (
       source IN ('enquiry','booking_request','callback')
       AND status IN ('new','unlocked','contacted','quoted','won','lost')
       AND (unlock_source IS NULL OR unlock_source IN ('plan','credit'))
       AND (refund_status IS NULL OR refund_status IN ('requested','refunded','rejected')))
   )`,
  `CREATE INDEX IF NOT EXISTS idx_leads_vendor ON leads(vendor_id, created_at DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_leads_vendor_unlocked ON leads(vendor_id, unlocked_at) WHERE unlocked_at IS NOT NULL`,
  `CREATE TABLE IF NOT EXISTS lead_credit_ledger (
     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
     vendor_id UUID NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
     delta INTEGER NOT NULL,
     reason VARCHAR(30) NOT NULL,
     ref_id UUID,
     created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
   )`,
  `CREATE INDEX IF NOT EXISTS idx_lead_ledger_vendor ON lead_credit_ledger(vendor_id, created_at DESC)`,

  // ---- plans & subscriptions ----------------------------------------------
  `CREATE TABLE IF NOT EXISTS plans (
     code VARCHAR(20) PRIMARY KEY,
     name VARCHAR(50) NOT NULL,
     tagline TEXT,
     price_monthly INTEGER NOT NULL DEFAULT 0,
     price_yearly INTEGER NOT NULL DEFAULT 0,
     lead_quota INTEGER NOT NULL DEFAULT 0,
     commission_percent NUMERIC(4,2) NOT NULL DEFAULT 0,
     features JSONB NOT NULL DEFAULT '{}'::jsonb,
     highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
     popular BOOLEAN NOT NULL DEFAULT FALSE,
     sort_order INTEGER NOT NULL DEFAULT 0,
     active BOOLEAN NOT NULL DEFAULT TRUE,
     updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
   )`,
  `CREATE TABLE IF NOT EXISTS platform_orders (
     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
     vendor_id UUID NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
     purpose VARCHAR(20) NOT NULL,
     item_code VARCHAR(20) NOT NULL,
     billing_cycle VARCHAR(10),
     amount NUMERIC(12,2) NOT NULL,
     gst_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
     total NUMERIC(12,2) NOT NULL,
     status VARCHAR(10) NOT NULL DEFAULT 'created',
     provider VARCHAR(20) NOT NULL,
     provider_order_id VARCHAR(100) UNIQUE,
     provider_payment_id VARCHAR(100),
     created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
     paid_at TIMESTAMPTZ,
     CONSTRAINT platform_orders_chk CHECK (
       purpose IN ('subscription','lead_pack') AND status IN ('created','paid','failed'))
   )`,
  `CREATE INDEX IF NOT EXISTS idx_platform_orders_vendor ON platform_orders(vendor_id, created_at DESC)`,
  `CREATE TABLE IF NOT EXISTS vendor_subscriptions (
     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
     vendor_id UUID NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
     plan_code VARCHAR(20) NOT NULL REFERENCES plans(code),
     status VARCHAR(12) NOT NULL DEFAULT 'active',
     billing_cycle VARCHAR(10) NOT NULL DEFAULT 'monthly',
     period_start TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
     period_end TIMESTAMPTZ NOT NULL,
     order_id UUID REFERENCES platform_orders(id),
     created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
     CONSTRAINT vendor_subscriptions_chk CHECK (
       status IN ('trial','active','cancelled') AND billing_cycle IN ('trial','monthly','yearly'))
   )`,
  `CREATE INDEX IF NOT EXISTS idx_vendor_subs_vendor ON vendor_subscriptions(vendor_id, period_end DESC)`,

  // ---- reviews: verification + moderation ----------------------------------
  `ALTER TABLE reviews
     ADD COLUMN IF NOT EXISTS status VARCHAR(15) NOT NULL DEFAULT 'published',
     ADD COLUMN IF NOT EXISTS verification VARCHAR(20) NOT NULL DEFAULT 'confirmed_booking',
     ADD COLUMN IF NOT EXISTS rating_quality SMALLINT,
     ADD COLUMN IF NOT EXISTS rating_value SMALLINT,
     ADD COLUMN IF NOT EXISTS rating_punctuality SMALLINT,
     ADD COLUMN IF NOT EXISTS rating_professionalism SMALLINT,
     ADD COLUMN IF NOT EXISTS flags JSONB NOT NULL DEFAULT '[]'::jsonb,
     ADD COLUMN IF NOT EXISTS ip_hash VARCHAR(64),
     ADD COLUMN IF NOT EXISTS vendor_replied_at TIMESTAMPTZ,
     ADD COLUMN IF NOT EXISTS reported_at TIMESTAMPTZ,
     ADD COLUMN IF NOT EXISTS report_reason TEXT`,
  `DO $$ BEGIN
     ALTER TABLE reviews ADD CONSTRAINT reviews_moderation_chk CHECK (
       status IN ('published','under_review','rejected')
       AND verification IN ('paid_booking','confirmed_booking')
       AND COALESCE(rating_quality,1) BETWEEN 1 AND 5
       AND COALESCE(rating_value,1) BETWEEN 1 AND 5
       AND COALESCE(rating_punctuality,1) BETWEEN 1 AND 5
       AND COALESCE(rating_professionalism,1) BETWEEN 1 AND 5);
   EXCEPTION WHEN duplicate_object THEN NULL; END $$`,
  // One review per booking, enforced by the database.
  `CREATE UNIQUE INDEX IF NOT EXISTS uq_reviews_booking ON reviews(booking_id)`,
];
