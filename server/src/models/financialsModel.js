import pool from '../config/database.js';

const FinancialsModel = {
  /**
   * Find vendor financials and mask account number (show only last 4 digits).
   */
  async findByVendor(vendorId) {
    const result = await pool.query(
      `SELECT id, vendor_id, account_holder_name,
              CASE
                WHEN account_number IS NOT NULL AND LENGTH(account_number) > 4
                THEN CONCAT('****', RIGHT(account_number, 4))
                ELSE account_number
              END AS account_number,
              ifsc_code, bank_name, upi_id, accepts_cash,
              qr_code_url, is_verified, created_at, updated_at
       FROM vendor_financials WHERE vendor_id = $1`,
      [vendorId]
    );
    return result.rows[0] || null;
  },

  /**
   * Find vendor financials WITHOUT masking (for internal validation).
   */
  async findRaw(vendorId) {
    const result = await pool.query(
      `SELECT * FROM vendor_financials WHERE vendor_id = $1`,
      [vendorId]
    );
    return result.rows[0] || null;
  },

  /**
   * Create or update vendor financials.
   */
  async upsert(vendorId, fields) {
    const existing = await this.findRaw(vendorId);

    if (existing) {
      const keys = Object.keys(fields);
      const values = Object.values(fields);
      const setClause = keys.map((key, i) => `${key} = $${i + 1}`).join(', ');

      await pool.query(
        `UPDATE vendor_financials SET ${setClause}, updated_at = CURRENT_TIMESTAMP
         WHERE vendor_id = $${keys.length + 1}`,
        [...values, vendorId]
      );
    } else {
      const keys = ['vendor_id', ...Object.keys(fields)];
      const values = [vendorId, ...Object.values(fields)];
      const placeholders = keys.map((_, i) => `$${i + 1}`).join(', ');

      await pool.query(
        `INSERT INTO vendor_financials (${keys.join(', ')})
         VALUES (${placeholders})`,
        values
      );
    }

    return this.findByVendor(vendorId);
  },
};

export default FinancialsModel;
