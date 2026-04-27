import pool from '../config/database.js';

const SettingsModel = {
  /**
   * Find settings by vendor ID, or auto-create with defaults.
   */
  async findOrCreate(vendorId) {
    // Try to find existing
    let result = await pool.query(
      `SELECT * FROM vendor_settings WHERE vendor_id = $1`,
      [vendorId]
    );

    if (result.rows[0]) {
      return result.rows[0];
    }

    // Auto-create with defaults
    result = await pool.query(
      `INSERT INTO vendor_settings (vendor_id)
       VALUES ($1)
       RETURNING *`,
      [vendorId]
    );
    return result.rows[0];
  },

  /**
   * Update settings fields for a vendor.
   */
  async update(vendorId, fields) {
    const keys = Object.keys(fields);
    if (keys.length === 0) return this.findOrCreate(vendorId);

    const values = Object.values(fields);
    const setClause = keys.map((key, i) => `${key} = $${i + 1}`).join(', ');

    const result = await pool.query(
      `UPDATE vendor_settings SET ${setClause}, updated_at = CURRENT_TIMESTAMP
       WHERE vendor_id = $${keys.length + 1}
       RETURNING *`,
      [...values, vendorId]
    );

    if (!result.rows[0]) {
      // Settings don't exist yet — create then update
      await this.findOrCreate(vendorId);
      return this.update(vendorId, fields);
    }

    return result.rows[0];
  },
};

export default SettingsModel;
