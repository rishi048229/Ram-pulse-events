import AuthService from '../services/authService.js';
import jwt from 'jsonwebtoken';
import { validateRequiredFields, isValidEmail } from '../utils/validator.js';

// Proof that an email passed OTP verification, handed to the client between the
// "verify code" and "create password" steps of signup.
const signEmailProof = (email) =>
  jwt.sign({ email: String(email).toLowerCase(), purpose: 'register' }, process.env.JWT_SECRET, { expiresIn: '20m' });

const emailProofValid = (token, email) => {
  try {
    const decoded = jwt.verify(String(token || ''), process.env.JWT_SECRET);
    return decoded.purpose === 'register' && decoded.email === String(email).toLowerCase();
  } catch {
    return false;
  }
};

// Accounts people may create for themselves. Admins are created with `npm run admin:create`.
const SELF_SERVICE_ROLES = ['vendor', 'customer'];

/**
 * POST /api/auth/register
 */
/**
 * POST /api/auth/register
 */
export const register = async (req, res, next) => {
  try {
    const { name, email, phone, password, role, city, business_name, description, verification_token } = req.body;

    if (role && !SELF_SERVICE_ROLES.includes(role)) {
      return res.status(403).json({ error: 'This account type cannot be created here.' });
    }

    // Validate required fields
    const validation = validateRequiredFields(req.body, ['name', 'email', 'phone', 'password']);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.message });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Invalid email format.' });
    }

    if (!emailProofValid(verification_token, email)) {
      return res.status(400).json({ error: 'Please verify your email with the code we sent before creating a password.' });
    }

    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters.' });
    }

    // Password strength rules: uppercase, lowercase, number, special char
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_+=\[\]{}|\\:;'"<>,.?/~`-]).{8,}$/;
    if (!passwordRegex.test(password)) {
      return res.status(400).json({ error: 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character.' });
    }

    const result = await AuthService.register({
      name, email, phone, password, role: role || 'vendor', city, business_name, description,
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
    const { email, phone, name, isRegister } = req.body;
    
    if (!email || !isValidEmail(email)) {
      return res.status(400).json({ error: 'Valid email is required.' });
    }

    if (isRegister) {
      if (!phone || !/^\d{10}$/.test(phone)) {
        return res.status(400).json({ error: 'Valid 10-digit mobile number is required.' });
      }
      if (!name || name.trim().length < 3) {
        return res.status(400).json({ error: 'Full name must be at least 3 characters.' });
      }

      const UserModel = (await import('../models/userModel.js')).default;
      const existingEmail = await UserModel.findByEmail(email);
      if (existingEmail) {
        return res.status(409).json({ error: 'Email already registered.' });
      }

      const pool = (await import('../config/database.js')).default;
      const existingPhone = await pool.query('SELECT id FROM users WHERE phone = $1', [phone]);
      if (existingPhone.rows.length > 0) {
        return res.status(409).json({ error: 'Mobile number already registered.' });
      }
    }

    const OTPService = (await import('../services/otpService.js')).default;
    const result = await OTPService.sendOTP(email);

    const payload = {
      message: result.emailed
        ? 'OTP sent successfully to your email.'
        : 'Use the verification code shown below (email delivery unavailable).',
      emailed: result.emailed,
    };

    if (process.env.NODE_ENV !== 'production' && result.otp) {
      payload.devOtp = result.otp;
    }

    res.status(200).json(payload);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/verify-otp
 */
export const verifyOTP = async (req, res, next) => {
  try {
    const { email, otp, isRegister } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ error: 'Email and OTP are required.' });
    }

    if (isRegister) {
      const OTPService = (await import('../services/otpService.js')).default;
      await OTPService.verifyOTP(email, otp);
      return res.status(200).json({ message: 'Email verified successfully.', verificationToken: signEmailProof(email) });
    }

    const result = await AuthService.verifyAndLogin(email, otp);

    res.status(200).json({
      message: 'Login successful.',
      user: result.user,
      vendor: result.vendor,
      token: result.token,
    });
  } catch (error) {
    const status = error.statusCode || 500;
    res.status(status).json({ error: error.message || 'Verification failed.' });
  }
};
