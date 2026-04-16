import pool from './src/config/database.js';

async function addItrColumn() {
  try {
    console.log('Adding itr_url column to vendors table...');
    await pool.query('ALTER TABLE vendors ADD COLUMN IF NOT EXISTS itr_url TEXT');
    console.log('Column added successfully or already exists.');
    process.exit(0);
  } catch (err) {
    console.error('Error adding column:', err);
    process.exit(1);
  }
}

addItrColumn();
