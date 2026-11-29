import pool from '../config/database.js';

async function runCustomMigration() {
  try {
    console.log('Running custom migration to add missing columns...');

    // 1. Add email_verified to users
    await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS email_verified BOOLEAN DEFAULT FALSE');
    console.log('Added email_verified to users table.');

    // 2. Add onboarding_completed to users
    await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS onboarding_completed BOOLEAN DEFAULT FALSE');
    console.log('Added onboarding_completed to users table.');

    // 3. Add last_login to users
    await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS last_login TIMESTAMPTZ');
    console.log('Added last_login to users table.');

    // 4. Add updated_at to users
    await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP');
    console.log('Added updated_at to users table.');

    // 5. Add profile_completed_percentage to vendors
    await pool.query('ALTER TABLE vendors ADD COLUMN IF NOT EXISTS profile_completed_percentage INTEGER DEFAULT 0');
    console.log('Added profile_completed_percentage to vendors table.');

    // 6. Add category to vendors (business category, e.g. Caterers, Decorators)
    await pool.query('ALTER TABLE vendors ADD COLUMN IF NOT EXISTS category VARCHAR(100)');
    console.log('Added category to vendors table.');

    // 7. Add business_type to vendors (legal structure, e.g. Individual, Company)
    await pool.query('ALTER TABLE vendors ADD COLUMN IF NOT EXISTS business_type VARCHAR(50)');
    console.log('Added business_type to vendors table.');

    // 8. JSON profile fields on vendors
    await pool.query(`ALTER TABLE vendors ADD COLUMN IF NOT EXISTS service_areas JSONB DEFAULT '[]'::jsonb`);
    await pool.query(`ALTER TABLE vendors ADD COLUMN IF NOT EXISTS event_types_covered JSONB DEFAULT '[]'::jsonb`);
    await pool.query(`ALTER TABLE vendors ADD COLUMN IF NOT EXISTS social_links JSONB DEFAULT '{}'::jsonb`);
    console.log('Added service_areas, event_types_covered, social_links to vendors table.');

    // 9. is_read on messages
    await pool.query('ALTER TABLE messages ADD COLUMN IF NOT EXISTS is_read BOOLEAN DEFAULT FALSE');
    console.log('Added is_read to messages table.');

    // 10. vendor_reply on reviews
    await pool.query('ALTER TABLE reviews ADD COLUMN IF NOT EXISTS vendor_reply TEXT');
    console.log('Added vendor_reply to reviews table.');

    console.log('All custom migrations executed successfully.');
    process.exit(0);
  } catch (err) {
    console.error('Custom migration failed:', err);
    process.exit(1);
  }
}

runCustomMigration();
