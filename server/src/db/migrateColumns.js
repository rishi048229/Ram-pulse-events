import pkg from 'pg';
const { Pool } = pkg;
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../../.env') });

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

const migrate = async () => {
  try {
    console.log('🚀 Running migration...');
    
    const queries = [
      'ALTER TABLE vendors ADD COLUMN IF NOT EXISTS cover_photo_url TEXT',
      'ALTER TABLE vendors ADD COLUMN IF NOT EXISTS aadhaar_number VARCHAR(20)',
      'ALTER TABLE vendors ADD COLUMN IF NOT EXISTS pan_number VARCHAR(20)',
      'ALTER TABLE vendors ADD COLUMN IF NOT EXISTS service_radius INTEGER DEFAULT 50',
      'ALTER TABLE vendors ADD COLUMN IF NOT EXISTS experience INTEGER DEFAULT 0'
    ];

    for (const query of queries) {
      console.log(`📝 Executing: ${query}`);
      await pool.query(query);
    }

    console.log('✅ Migration successful: Columns added.');
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
  } finally {
    await pool.end();
    process.exit(0);
  }
};

migrate();
