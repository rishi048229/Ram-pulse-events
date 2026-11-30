import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pool from '../config/database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const initializeDatabase = async () => {
  try {
    console.log('🚀 Starting Database Initialization...');
    console.log('⚠️  Dropping existing tables and types...');

    // Drop all tables
    await pool.query(`
      DROP TABLE IF EXISTS admin_actions CASCADE;
      DROP TABLE IF EXISTS vendor_subscriptions CASCADE;
      DROP TABLE IF EXISTS platform_orders CASCADE;
      DROP TABLE IF EXISTS plans CASCADE;
      DROP TABLE IF EXISTS lead_credit_ledger CASCADE;
      DROP TABLE IF EXISTS leads CASCADE;
      DROP TABLE IF EXISTS vendor_availability CASCADE;
      DROP TABLE IF EXISTS vendor_payments CASCADE;
      DROP TABLE IF EXISTS analytic_entries CASCADE;
      DROP TABLE IF EXISTS vendor_financials CASCADE;
      DROP TABLE IF EXISTS vendor_settings CASCADE;
      DROP TABLE IF EXISTS notifications CASCADE;
      DROP TABLE IF EXISTS disputes CASCADE;
      DROP TABLE IF EXISTS vendor_documents CASCADE;
      DROP TABLE IF EXISTS media CASCADE;
      DROP TABLE IF EXISTS messages CASCADE;
      DROP TABLE IF EXISTS reviews CASCADE;
      DROP TABLE IF EXISTS vendor_wallet CASCADE;
      DROP TABLE IF EXISTS payments CASCADE;
      DROP TABLE IF EXISTS bookings CASCADE;
      DROP TABLE IF EXISTS vendor_packages CASCADE;
      DROP TABLE IF EXISTS vendor_services CASCADE;
      DROP TABLE IF EXISTS vendors CASCADE;
      DROP TABLE IF EXISTS users CASCADE;
    `);

    // Drop enum types
    await pool.query(`
      DROP TYPE IF EXISTS user_role CASCADE;
      DROP TYPE IF EXISTS booking_status CASCADE;
      DROP TYPE IF EXISTS payment_status CASCADE;
      DROP TYPE IF EXISTS dispute_status CASCADE;
      DROP TYPE IF EXISTS document_type CASCADE;
      DROP TYPE IF EXISTS price_unit_type CASCADE;
      DROP TYPE IF EXISTS service_category CASCADE;
      DROP TYPE IF EXISTS service_status CASCADE;
      DROP TYPE IF EXISTS service_badge CASCADE;
      DROP TYPE IF EXISTS vendor_payment_status CASCADE;
    `);

    console.log('✅ Old tables and types dropped.');

    // Read and execute the schema
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');

    console.log('📝 Executing schema.sql...');
    await pool.query(schema);

    const { runMigrations } = await import('./migrate.js');
    await runMigrations();

    console.log('✅ Database Schema created successfully!');

    // Verify
    const result = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name;
    `);

    console.log('\n📊 Created Tables:');
    result.rows.forEach(row => console.log(`   ✓ ${row.table_name}`));

    // Show enum types
    const types = await pool.query(`
      SELECT t.typname, string_agg(e.enumlabel, ', ' ORDER BY e.enumsortorder) AS values
      FROM pg_type t
      JOIN pg_enum e ON t.oid = e.enumtypid
      GROUP BY t.typname;
    `);

    console.log('\n📋 Enum Types:');
    types.rows.forEach(row => console.log(`   ✓ ${row.typname}: ${row.values}`));

  } catch (error) {
    console.error('❌ Error initializing database:', error.message);
    console.error(error.stack);
  } finally {
    await pool.end();
    console.log('\n🚪 Database connection closed.');
    process.exit(0);
  }
};

initializeDatabase();
