/**
 * 005 — Admin verification workflow and notification delivery.
 * Additive and idempotent.
 */
export const statements = [
  // Verification is a workflow, not a boolean: unsubmitted -> pending -> verified | rejected.
  `ALTER TABLE vendors
     ADD COLUMN IF NOT EXISTS verification_status VARCHAR(12) NOT NULL DEFAULT 'unsubmitted',
     ADD COLUMN IF NOT EXISTS verification_note TEXT,
     ADD COLUMN IF NOT EXISTS verification_submitted_at TIMESTAMPTZ,
     ADD COLUMN IF NOT EXISTS verified_at TIMESTAMPTZ`,
  `DO $$ BEGIN
     ALTER TABLE vendors ADD CONSTRAINT vendors_verification_chk
       CHECK (verification_status IN ('unsubmitted','pending','verified','rejected'));
   EXCEPTION WHEN duplicate_object THEN NULL; END $$`,
  `UPDATE vendors SET verification_status = 'verified', verified_at = COALESCE(verified_at, now())
    WHERE verified_status = TRUE AND verification_status <> 'verified'`,
  `UPDATE vendors SET verification_status = 'pending',
          verification_submitted_at = COALESCE(verification_submitted_at, updated_at, now())
    WHERE verified_status = FALSE AND verification_status = 'unsubmitted'
      AND (aadhaar_url IS NOT NULL OR pan_card_url IS NOT NULL OR business_proof_url IS NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS idx_vendors_verification ON vendors(verification_status)`,

  // Notifications: optional email delivery via an outbox the server drains.
  `ALTER TABLE notifications
     ADD COLUMN IF NOT EXISTS kind VARCHAR(20) NOT NULL DEFAULT 'general',
     ADD COLUMN IF NOT EXISTS link VARCHAR(200),
     ADD COLUMN IF NOT EXISTS send_email BOOLEAN NOT NULL DEFAULT FALSE,
     ADD COLUMN IF NOT EXISTS emailed_at TIMESTAMPTZ`,
  `CREATE INDEX IF NOT EXISTS idx_notifications_outbox
     ON notifications(created_at) WHERE send_email AND emailed_at IS NULL`,

  // Audit trail of admin decisions.
  `CREATE TABLE IF NOT EXISTS admin_actions (
     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
     admin_id UUID NOT NULL REFERENCES users(id),
     action VARCHAR(40) NOT NULL,
     target_type VARCHAR(20) NOT NULL,
     target_id UUID NOT NULL,
     note TEXT,
     created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
   )`,
  `CREATE INDEX IF NOT EXISTS idx_admin_actions_target ON admin_actions(target_type, target_id)`,
];
