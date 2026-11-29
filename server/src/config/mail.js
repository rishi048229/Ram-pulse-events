import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import logger from '../utils/logger.js';

dotenv.config();

const smtpPort = parseInt(process.env.SMTP_PORT || '587', 10);
const smtpUser = process.env.SMTP_USER || '';
const smtpPass = (process.env.SMTP_PASS || '').replace(/\s/g, '');
const smtpHost = process.env.SMTP_HOST || 'smtp.gmail.com';

// Explicit SMTP config — avoids nodemailer "gmail" preset using blocked port 465/IPv6
const transporter = nodemailer.createTransport({
  host: smtpHost,
  port: smtpPort,
  secure: smtpPort === 465,
  requireTLS: smtpPort === 587,
  auth: smtpUser && smtpPass ? { user: smtpUser, pass: smtpPass } : undefined,
  connectionTimeout: 8000,
  greetingTimeout: 8000,
  socketTimeout: 10000,
  tls: { minVersion: 'TLSv1.2' },
  // Prefer IPv4 — fixes ETIMEDOUT on IPv6 Gmail endpoints on some networks
  family: 4,
});

transporter.verify((error) => {
  if (error) {
    logger.error('SMTP Connection Error:', error.message);
    if (process.env.NODE_ENV !== 'production') {
      logger.warn('OTP emails will show on-screen in dev until SMTP connects.');
    }
  } else {
    logger.info('SMTP server is ready');
  }
});

export default transporter;
