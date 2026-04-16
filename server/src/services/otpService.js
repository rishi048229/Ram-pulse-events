import bcrypt from 'bcryptjs';
import pool from '../config/database.js';
import { generateOTP } from '../utils/otpGenerator.js';
import transporter from '../config/mail.js';
import logger from '../utils/logger.js';

const OTP_EXPIRY_MINUTES = 5;
const MAX_ATTEMPTS = 5;

const OTPService = {
  /**
   * Generate and send OTP to user email
   */
  async sendOTP(email) {
    // 1. Cleanup expired OTPs for this email first
    await this.cleanupExpiredOTP(email);

    // 2. Generate OTP
    const otp = generateOTP();
    
    // 3. Hash OTP
    const salt = await bcrypt.genSalt(10);
    const otp_hash = await bcrypt.hash(otp, salt);

    // 4. Save to DB
    const expires_at = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);
    
    await pool.query(
      `INSERT INTO otp_verifications (email, otp_hash, expires_at) VALUES ($1, $2, $3)`,
      [email, otp_hash, expires_at]
    );

    // 5. Send Email
    const mailOptions = {
      from: `"Infiesta" <${process.env.SMTP_USER}>`,
      to: email,
      subject: 'Your Infiesta Login Code',
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; rounded: 12px;">
          <h2 style="color: #4f46e5; text-align: center;">Infiesta</h2>
          <p style="font-size: 16px; color: #1e293b;">Your verification code is:</p>
          <div style="background-color: #f1f5f9; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0;">
            <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #4f46e5;">${otp}</span>
          </div>
          <p style="font-size: 14px; color: #64748b;">This code will expire in <strong>${OTP_EXPIRY_MINUTES} minutes</strong>.</p>
          <p style="font-size: 12px; color: #94a3b8; margin-top: 40px; border-top: 1px solid #e2e8f0; padding-top: 20px;">
            If you did not request this code, please ignore this email.
          </p>
        </div>
      `,
    };

    try {
      await transporter.sendMail(mailOptions);
      logger.info(`OTP sent to ${email}`);
      return true;
    } catch (error) {
      logger.error(`Error sending OTP to ${email}:`, error.message);
      throw new Error('Failed to send OTP email.');
    }
  },

  /**
   * Verify OTP
   */
  async verifyOTP(email, otp) {
    // 1. Find the latest valid OTP for this email
    const result = await pool.query(
      `SELECT * FROM otp_verifications 
       WHERE email = $1 AND expires_at > NOW() 
       ORDER BY created_at DESC LIMIT 1`,
      [email]
    );

    const otpRecord = result.rows[0];

    if (!otpRecord) {
      throw Object.assign(new Error('OTP expired or not found.'), { statusCode: 401 });
    }

    if (otpRecord.attempt_count >= MAX_ATTEMPTS) {
      throw Object.assign(new Error('Maximum OTP attempts exceeded. Please request a new one.'), { statusCode: 429 });
    }

    // 2. Compare OTP
    const isMatch = await bcrypt.compare(otp, otpRecord.otp_hash);

    if (!isMatch) {
      // Increment attempt count
      await pool.query(
        `UPDATE otp_verifications SET attempt_count = attempt_count + 1 WHERE id = $1`,
        [otpRecord.id]
      );
      throw Object.assign(new Error('Invalid OTP code.'), { statusCode: 400 });
    }

    // 3. Success - Delete OTP record
    await pool.query('DELETE FROM otp_verifications WHERE id = $1', [otpRecord.id]);

    return true;
  },

  /**
   * Periodic cleanup of expired entries for specific email
   */
  async cleanupExpiredOTP(email) {
    try {
      await pool.query('DELETE FROM otp_verifications WHERE expires_at <= NOW() OR email = $1', [email]);
    } catch (error) {
      logger.error('Cleanup expired OTP error:', error.message);
    }
  }
};

export default OTPService;
