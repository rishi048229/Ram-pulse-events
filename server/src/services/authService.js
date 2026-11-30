import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import UserModel from '../models/userModel.js';
import VendorModel from '../models/vendorModel.js';
import logger from '../utils/logger.js';

const SALT_ROUNDS = 12;

const AuthService = {
  /**
   * Register a new user (customer or vendor).
   * If role is 'vendor', also creates a vendor profile.
   */
  async register({ name, email, phone, password, role, city, business_name, description }) {
    // Check for existing user
    const existing = await UserModel.findByEmail(email);
    if (existing) {
      throw Object.assign(new Error('Email already registered.'), { statusCode: 409 });
    }

    // Hash password
    const password_hash = await bcrypt.hash(password, SALT_ROUNDS);

    // Create user
    const user = await UserModel.create({
      name,
      email,
      phone,
      password_hash,
      role: role || 'vendor',
      city,
      email_verified: true,
    });

    logger.info(`User registered: ${user.email} (${user.role})`);

    // If vendor, create vendor profile
    let vendor = null;
    if (user.role === 'vendor') {
      vendor = await VendorModel.create({
        user_id: user.id,
        business_name: business_name || name,
        description: description || '',
        city: city || '',
      });
      logger.info(`Vendor profile created for user: ${user.id}`);
    }

    // Generate token
    const token = this.generateToken(user);

    return { user, vendor, token };
  },

  /**
   * Login with email and password.
   */
  async login({ email, password }) {
    const user = await UserModel.findByEmail(email);
    if (!user) {
      throw Object.assign(new Error('Invalid email or password.'), { statusCode: 401 });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      throw Object.assign(new Error('Invalid email or password.'), { statusCode: 401 });
    }

    logger.info(`User logged in: ${user.email}`);

    // If vendor, fetch vendor profile
    let vendor = null;
    if (user.role === 'vendor') {
      vendor = await VendorModel.findByUserId(user.id);
    }

    const token = this.generateToken(user);

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        city: user.city,
        onboarding_completed: !!user.onboarding_completed,
        created_at: user.created_at,
      },
      vendor,
      token,
    };
  },

  /**
   * Generate JWT token.
   */
  generateToken(user) {
    return jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
  },

  /**
   * Verify OTP and handle login/registration
   */
  async verifyAndLogin(email, otp, registrationData = {}) {
    const OTPService = (await import('./otpService.js')).default;
    
    // 1. Verify OTP
    await OTPService.verifyOTP(email, otp);

    // 2. Find or Create User
    let user = await UserModel.findByEmail(email);
    let isNewUser = false;

    if (!user) {
      isNewUser = true;
      const { name, phone, role, city, businessName, password } = registrationData;
      
      const password_hash = password ? await bcrypt.hash(password, SALT_ROUNDS) : 'OTP_AUTH';

      // Create user with provided data or defaults
      user = await UserModel.create({
        name: name || email.split('@')[0],
        email,
        phone: phone || null,
        password_hash,
        role: role === 'customer' ? 'customer' : 'vendor', // never admin via self-signup
        city: city || null,
      });
      
      logger.info(`Registered new user via OTP: ${email} (${user.role})`);

      // If user is a vendor, ensure vendor profile is created
      if (user.role === 'vendor') {
        const VendorModel = (await import('../models/vendorModel.js')).default;
        await VendorModel.create({
          user_id: user.id,
          business_name: businessName || name || user.name,
          description: '',
          city: city || '',
        });
      }
    }

    // 3. Fetch vendor profile if applicable
    let vendor = null;
    if (user.role === 'vendor') {
      const VendorModel = (await import('../models/vendorModel.js')).default;
      vendor = await VendorModel.findByUserId(user.id);
    }

    // 4. Generate Token
    const token = this.generateToken(user);

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        city: user.city,
        onboarding_completed: !!user.onboarding_completed,
        created_at: user.created_at,
      },
      vendor,
      token,
      isNewUser,
    };
  },
};

export default AuthService;
