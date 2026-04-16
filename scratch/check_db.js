import pool from './server/src/config/database.js';

async function checkTables() {
  try {
    const res = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name IN ('users', 'vendors', 'media', 'vendor_documents');
    `);
    console.log('Tables found:', res.rows.map(r => r.table_name));
    
    if (res.rows.length < 4) {
      console.log('Missing tables!');
    } else {
      console.log('All necessary tables exist.');
    }
  } catch (err) {
    console.error('Error checking tables:', err);
  } finally {
    await pool.end();
  }
}

checkTables();
