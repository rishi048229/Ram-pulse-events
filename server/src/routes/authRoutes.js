import { Router } from 'express';
import { register, login, getMe, sendOTP, verifyOTP } from '../controllers/authController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { otpRateLimiter } from '../middleware/rateLimiter.js';

const router = Router();

// Public
router.post('/register', register);
router.post('/login', login);

// OTP Auth (NEW)
router.post('/send-otp', otpRateLimiter, sendOTP);
router.post('/verify-otp', verifyOTP);

// Protected
router.get('/me', authenticate, getMe);

export default router;
