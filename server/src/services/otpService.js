import bcrypt from 'bcryptjs';
import pool from '../config/database.js';
import { generateOTP } from '../utils/otpGenerator.js';
import transporter from '../config/mail.js';
import logger from '../utils/logger.js';

const OTP_EXPIRY_MINUTES = 5;
const MAX_ATTEMPTS = 5;
const EMAIL_SEND_TIMEOUT_MS = 8000;

function sendMailWithTimeout(mailOptions) {
  return Promise.race([
    transporter.sendMail(mailOptions),
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('SMTP send timed out')), EMAIL_SEND_TIMEOUT_MS)
    ),
  ]);
}

const OTPService = {
  /**
   * Generate and send OTP to user email
   */
  async sendOTP(email) {
    await this.cleanupExpiredOTP(email);

    const otp = generateOTP();
    const salt = await bcrypt.genSalt(10);
    const otp_hash = await bcrypt.hash(otp, salt);
    const expires_at = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

    await pool.query(
      `INSERT INTO otp_verifications (email, otp_hash, expires_at) VALUES ($1, $2, $3)`,
      [email, otp_hash, expires_at]
    );

    const mailOptions = {
      from: `"Infiesta" <${process.env.SMTP_USER || 'noreply@infiesta.com'}>`,
      to: email,
      subject: 'Your Infiesta Login Code',
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px;">
          <h2 style="color: #D85A30; text-align: center;">Infiesta</h2>
          <p style="font-size: 16px; color: #1e293b;">Your verification code is:</p>
          <div style="background-color: #f1f5f9; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0;">
            <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #D85A30;">${otp}</span>
          </div>
          <p style="font-size: 14px; color: #64748b;">This code expires in <strong>${OTP_EXPIRY_MINUTES} minutes</strong>.</p>
        </div>
      `,
    };

    const isDev = process.env.NODE_ENV !== 'production';

    try {
      await sendMailWithTimeout(mailOptions);
      logger.info(`OTP emailed to ${email}`);
      return { emailed: true };
    } catch (error) {
      logger.error(`Error sending OTP to ${email}:`, error.message);

      if (isDev) {
        logger.warn(`DEV OTP for ${email}: ${otp}  (use this code on the login screen)`);
        return { emailed: false, otp };
      }

      throw Object.assign(new Error('Failed to send OTP email. Try again later.'), { statusCode: 502 });
    }
  },

  /**
   * Verify OTP
   */
  async verifyOTP(email, otp) {
    // Fixed test code for local development only. Never active in production.
    if (
      process.env.NODE_ENV !== 'production' &&
      (email.endsWith('@infiesta.com') || email.endsWith('@test.com') || email === 'rishi@gmail.com') &&
      otp === '123456'
    ) {
      return true;
    }

    const result = await pool.query(
      `SELECT * FROM otp_verifications 
       WHERE email = $1 AND expires_at > NOW() 
       ORDER BY created_at DESC LIMIT 1`,
      [email]
    );

    const otpRecord = result.rows[0];

    if (!otpRecord) {
      throw Object.assign(new Error('OTP expired or not found. Request a new code.'), { statusCode: 401 });
    }

    if (otpRecord.attempt_count >= MAX_ATTEMPTS) {
      throw Object.assign(new Error('Maximum OTP attempts exceeded. Please request a new one.'), { statusCode: 429 });
    }

    const isMatch = await bcrypt.compare(otp, otpRecord.otp_hash);

    if (!isMatch) {
      await pool.query(
        `UPDATE otp_verifications SET attempt_count = attempt_count + 1 WHERE id = $1`,
        [otpRecord.id]
      );
      throw Object.assign(new Error('Invalid OTP code.'), { statusCode: 400 });
    }

    await pool.query('DELETE FROM otp_verifications WHERE id = $1', [otpRecord.id]);
    await pool.query('UPDATE users SET email_verified = TRUE WHERE email = $1', [email]);

    return true;
  },

  async cleanupExpiredOTP(email) {
    try {
      await pool.query('DELETE FROM otp_verifications WHERE expires_at <= NOW() OR email = $1', [email]);
    } catch (error) {
      logger.error('Cleanup expired OTP error:', error.message);
    }
  },
};

export default OTPService;
