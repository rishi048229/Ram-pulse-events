import crypto from 'crypto';

/**
 * Generates a cryptographically secure 6-digit numeric OTP.
 * @returns {string} 6-digit OTP
 */
export const generateOTP = () => {
    // Generate a random 6-digit number string
    const otp = crypto.randomInt(100000, 999999).toString();
    return otp;
};
