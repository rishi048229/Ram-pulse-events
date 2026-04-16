import pool from '../../config/database.js';

const migrate = async () => {
  try {
    console.log('🚀 Starting Migration: Add Guests and Availability...');

    // 1. Add guest capacity columns to vendors
    await pool.query(`
      ALTER TABLE vendors 
      ADD COLUMN IF NOT EXISTS min_guests INTEGER DEFAULT 0,
      ADD COLUMN IF NOT EXISTS max_guests INTEGER DEFAULT 1000;
    `);
    console.log('✅ Columns min_guests and max_guests added to vendors.');

    // 2. Create vendor_availability table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS vendor_availability (
          id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
          vendor_id UUID NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
          blocked_date DATE NOT NULL,
          is_blocked BOOLEAN DEFAULT TRUE,
          reason TEXT,
          created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
          UNIQUE(vendor_id, blocked_date)
      );
    `);
    console.log('✅ Table vendor_availability created.');

    console.log('🎉 Migration completed successfully!');
  } catch (err) {
    console.error('❌ Migration failed:', err.message);
  } finally {
    await pool.end();
    process.exit(0);
  }
};

migrate();
