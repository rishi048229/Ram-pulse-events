import pool from '../config/database.js';

const UserModel = {
  /**
   * Create a new user.
   */
  async create({ name, email, phone, password_hash, role, city, email_verified }) {
    const result = await pool.query(
      `INSERT INTO users (name, email, phone, password_hash, role, city, email_verified, onboarding_completed)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, name, email, phone, role, city, email_verified, onboarding_completed, created_at`,
      [name, email, phone, password_hash, role || 'customer', city, email_verified || false, false]
    );
    return result.rows[0];
  },

  /**
   * Find user by email.
   */
  async findByEmail(email) {
    const result = await pool.query(
      `SELECT * FROM users WHERE email = $1`,
      [email]
    );
    return result.rows[0];
  },

  /**
   * Find user by ID.
   */
  async findById(id) {
    const result = await pool.query(
      `SELECT id, name, email, phone, role, city, email_verified, onboarding_completed, created_at FROM users WHERE id = $1`,
      [id]
    );
    return result.rows[0];
  },

  /**
   * Update user profile.
   */
  async update(id, fields) {
    const keys = Object.keys(fields);
    const values = Object.values(fields);
    const setClause = keys.map((key, i) => `${key} = $${i + 1}`).join(', ');

    const result = await pool.query(
      `UPDATE users SET ${setClause} WHERE id = $${keys.length + 1} RETURNING id, name, email, phone, role, city, email_verified, onboarding_completed`,
      [...values, id]
    );
    return result.rows[0];
  },

  /**
   * Get all users (admin).
   */
  async findAll({ role, limit = 50, offset = 0 }) {
    let query = `SELECT id, name, email, phone, role, city, created_at FROM users`;
    const params = [];

    if (role) {
      query += ` WHERE role = $1`;
      params.push(role);
    }

    query += ` ORDER BY created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);

    const result = await pool.query(query, params);
    return result.rows;
  },
};

export default UserModel;
