import pool from '../config/database.js';

const ServiceModel = {
  // ========================
  // VENDOR SERVICES
  // ========================

  /**
   * Create a service for a vendor.
   */
  async createService({ vendor_id, service_type, title, description, starting_price, base_price, price_unit, category, status, badge, image_url, negotiable, service_area }) {
    const result = await pool.query(
      `INSERT INTO vendor_services (vendor_id, service_type, title, description, starting_price, base_price, price_unit, category, status, badge, image_url, negotiable, service_area)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
       RETURNING *`,
      [vendor_id, service_type, title || null, description || null, starting_price || 0, base_price || 0, price_unit || 'FIXED', category || 'OTHER', status || 'DRAFT', badge || null, image_url || null, negotiable ?? true, service_area || []]
    );
    return result.rows[0];
  },

  /**
   * Get all services for a vendor.
   */
  async findServicesByVendor(vendorId) {
    const result = await pool.query(
      `SELECT vs.*, 
              json_agg(json_build_object(
                'id', vp.id, 'package_name', vp.package_name, 
                'description', vp.description, 'price', vp.price
              )) FILTER (WHERE vp.id IS NOT NULL) AS packages
       FROM vendor_services vs
       LEFT JOIN vendor_packages vp ON vp.vendor_service_id = vs.id
       WHERE vs.vendor_id = $1
       GROUP BY vs.id
       ORDER BY vs.created_at DESC`,
      [vendorId]
    );
    return result.rows;
  },

  /**
   * Find service by ID.
   */
  async findServiceById(id) {
    const result = await pool.query(
      `SELECT * FROM vendor_services WHERE id = $1`,
      [id]
    );
    return result.rows[0];
  },

  /**
   * Update a service.
   */
  async updateService(id, fields) {
    const keys = Object.keys(fields);
    const values = Object.values(fields);
    const setClause = keys.map((key, i) => `${key} = $${i + 1}`).join(', ');

    const result = await pool.query(
      `UPDATE vendor_services SET ${setClause} WHERE id = $${keys.length + 1} RETURNING *`,
      [...values, id]
    );
    return result.rows[0];
  },

  /**
   * Delete a service.
   */
  async deleteService(id) {
    const result = await pool.query(
      `DELETE FROM vendor_services WHERE id = $1 RETURNING id`,
      [id]
    );
    return result.rows[0];
  },

  // ========================
  // PACKAGES
  // ========================

  /**
   * Create a package for a service.
   */
  async createPackage({ vendor_service_id, package_name, description, price }) {
    const result = await pool.query(
      `INSERT INTO vendor_packages (vendor_service_id, package_name, description, price)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [vendor_service_id, package_name, description, price]
    );
    return result.rows[0];
  },

  /**
   * Get packages for a service.
   */
  async findPackagesByService(serviceId) {
    const result = await pool.query(
      `SELECT * FROM vendor_packages WHERE vendor_service_id = $1 ORDER BY price ASC`,
      [serviceId]
    );
    return result.rows;
  },

  /**
   * Update a package.
   */
  async updatePackage(id, fields) {
    const keys = Object.keys(fields);
    const values = Object.values(fields);
    const setClause = keys.map((key, i) => `${key} = $${i + 1}`).join(', ');

    const result = await pool.query(
      `UPDATE vendor_packages SET ${setClause} WHERE id = $${keys.length + 1} RETURNING *`,
      [...values, id]
    );
    return result.rows[0];
  },

  /**
   * Delete a package.
   */
  async deletePackage(id) {
    const result = await pool.query(
      `DELETE FROM vendor_packages WHERE id = $1 RETURNING id`,
      [id]
    );
    return result.rows[0];
  },

  /**
   * Reorder packages by updating sort_order.
   */
  async reorderPackages(orderedIds) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      for (let i = 0; i < orderedIds.length; i++) {
        await client.query(
          `UPDATE vendor_packages SET sort_order = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2`,
          [i, orderedIds[i]]
        );
      }
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  // ========================
  // SEARCH / MARKETPLACE
  // ========================

  /**
   * Search services by type and city.
   */
  async searchServices({ service_type, city, minPrice, maxPrice, limit = 20, offset = 0 }) {
    let query = `
      SELECT vs.*, v.business_name, v.rating, v.total_reviews, v.verified_status, v.city as vendor_city,
             u.name as vendor_name
      FROM vendor_services vs
      JOIN vendors v ON vs.vendor_id = v.id
      JOIN users u ON v.user_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (service_type) {
      params.push(service_type);
      query += ` AND vs.service_type = $${params.length}`;
    }
    if (city) {
      params.push(city);
      query += ` AND (v.city = $${params.length} OR $${params.length} = ANY(vs.service_area))`;
    }
    if (minPrice) {
      params.push(minPrice);
      query += ` AND vs.starting_price >= $${params.length}`;
    }
    if (maxPrice) {
      params.push(maxPrice);
      query += ` AND vs.starting_price <= $${params.length}`;
    }

    query += ` ORDER BY v.rating DESC`;
    params.push(limit);
    query += ` LIMIT $${params.length}`;
    params.push(offset);
    query += ` OFFSET $${params.length}`;

    const result = await pool.query(query, params);
    return result.rows;
  },
};

export default ServiceModel;
