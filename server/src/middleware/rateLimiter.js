import logger from '../utils/logger.js';

// Simple in-memory storage for rate limiting
// In production, use Redis or a distributed cache
const otpRequests = new Map();

/**
 * Rate limiter middleware for OTP requests
 * Limits: 3 requests per email per minute
 */
export const otpRateLimiter = (req, res, next) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ error: 'Email is required for rate limiting.' });
  }

  const now = Date.now();
  const windowMs = 60 * 1000; // 1 minute
  const maxRequests = 3;

  const userRequests = otpRequests.get(email) || [];
  
  // Filter out timestamps older than the window
  const recentRequests = userRequests.filter(timestamp => now - timestamp < windowMs);
  
  if (recentRequests.length >= maxRequests) {
    logger.warn(`Rate limit exceeded for email: ${email}`);
    return res.status(429).json({
      error: 'Too many OTP requests. Please wait a minute and try again.'
    });
  }

  // Record the current request
  recentRequests.push(now);
  otpRequests.set(email, recentRequests);

  next();
};

/**
 * Cleanup map periodically to prevent memory leaks
 */
setInterval(() => {
  const now = Date.now();
  const windowMs = 60 * 1000;
  for (const [email, timestamps] of otpRequests.entries()) {
    const valid = timestamps.filter(t => now - t < windowMs);
    if (valid.length === 0) {
      otpRequests.delete(email);
    } else {
      otpRequests.set(email, valid);
    }
  }
}, 5 * 60 * 1000); // Every 5 minutes
