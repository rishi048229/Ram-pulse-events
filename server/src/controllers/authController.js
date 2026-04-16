import AuthService from '../services/authService.js';
import { validateRequiredFields, isValidEmail } from '../utils/validator.js';

/**
 * POST /api/auth/register
 */
export const register = async (req, res, next) => {
  try {
    const { name, email, phone, password, role, city, business_name, description } = req.body;

    // Validate required fields
    const validation = validateRequiredFields(req.body, ['name', 'email', 'password']);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.message });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Invalid email format.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    // Vendor registration requires business_name
    if (role === 'vendor' && !business_name) {
      return res.status(400).json({ error: 'Business name is required for vendor registration.' });
    }

    const result = await AuthService.register({
      name, email, phone, password, role, city, business_name, description,
    });

    res.status(201).json({
      message: 'Registration successful.',
      user: result.user,
      vendor: result.vendor,
      token: result.token,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/login
 */
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const validation = validateRequiredFields(req.body, ['email', 'password']);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.message });
    }

    const result = await AuthService.login({ email, password });

    res.status(200).json({
      message: 'Login successful.',
      user: result.user,
      vendor: result.vendor,
      token: result.token,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/auth/me
 */
export const getMe = async (req, res, next) => {
  try {
    const UserModel = (await import('../models/userModel.js')).default;
    const VendorModel = (await import('../models/vendorModel.js')).default;

    const user = await UserModel.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    let vendor = null;
    if (user.role === 'vendor') {
      vendor = await VendorModel.findByUserId(user.id);
    }

    res.status(200).json({ user, vendor });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/send-otp
 */
export const sendOTP = async (req, res, next) => {
  try {
    const { email } = req.body;
    
    if (!email || !isValidEmail(email)) {
      return res.status(400).json({ error: 'Valid email is required.' });
    }

    const OTPService = (await import('../services/otpService.js')).default;
    await OTPService.sendOTP(email);

    res.status(200).json({ message: 'OTP sent successfully to your email.' });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/verify-otp
 */
export const verifyOTP = async (req, res, next) => {
  try {
    const { email, otp, name, phone, businessName, role, city } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ error: 'Email and OTP are required.' });
    }

    const registrationData = { name, phone, businessName, role, city };
    const result = await AuthService.verifyAndLogin(email, otp, registrationData);

    res.status(200).json({
      message: result.isNewUser ? 'Account created and logged in.' : 'Login successful.',
      user: result.user,
      vendor: result.vendor,
      token: result.token,
    });
  } catch (error) {
    // Handling specific error codes from the service
    const status = error.statusCode || 500;
    res.status(status).json({ error: error.message || 'Verification failed.' });
  }
};
