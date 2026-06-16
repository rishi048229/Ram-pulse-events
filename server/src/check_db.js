import pool from './config/database.js';

async function check() {
  try {
    const res = await pool.query('SELECT * FROM vendor_services');
    console.log('Services in DB:', res.rows);
    const pkgs = await pool.query('SELECT * FROM vendor_packages');
    console.log('Packages in DB:', pkgs.rows);
  } catch (err) {
    console.error('Error querying DB:', err);
  } finally {
    await pool.end();
  }
}

check();
