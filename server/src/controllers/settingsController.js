import SettingsModel from '../models/settingsModel.js';
import VendorModel from '../models/vendorModel.js';
import UserModel from '../models/userModel.js';
import bcrypt from 'bcryptjs';
import pool from '../config/database.js';

/**
 * GET /api/settings
 */
export const getSettings = async (req, res, next) => {
  try {
    const vendor = await VendorModel.findByUserId(req.user.id);
    if (!vendor) return res.status(404).json({ error: 'Vendor profile not found.' });

    const settings = await SettingsModel.findOrCreate(vendor.id);
    res.status(200).json({ settings });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/settings/profile
 */
export const updateProfileSettings = async (req, res, next) => {
  try {
    const vendor = await VendorModel.findByUserId(req.user.id);
    if (!vendor) return res.status(404).json({ error: 'Vendor profile not found.' });

    const { public_visibility, seo_indexing } = req.body;
    const updates = {};
    if (public_visibility !== undefined) updates.public_visibility = public_visibility;
    if (seo_indexing !== undefined) updates.seo_indexing = seo_indexing;

    const settings = await SettingsModel.update(vendor.id, updates);
    res.status(200).json({ settings });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/settings/notifications
 */
export const updateNotifications = async (req, res, next) => {
  try {
    const vendor = await VendorModel.findByUserId(req.user.id);
    if (!vendor) return res.status(404).json({ error: 'Vendor profile not found.' });

    const { notify_new_booking, notify_messages, notify_weekly_summary, notify_payouts } = req.body;
    const updates = {};
    if (notify_new_booking !== undefined) updates.notify_new_booking = notify_new_booking;
    if (notify_messages !== undefined) updates.notify_messages = notify_messages;
    if (notify_weekly_summary !== undefined) updates.notify_weekly_summary = notify_weekly_summary;
    if (notify_payouts !== undefined) updates.notify_payouts = notify_payouts;

    const settings = await SettingsModel.update(vendor.id, updates);
    res.status(200).json({ settings });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/settings/privacy
 */
export const updatePrivacy = async (req, res, next) => {
  try {
    const vendor = await VendorModel.findByUserId(req.user.id);
    if (!vendor) return res.status(404).json({ error: 'Vendor profile not found.' });

    const { show_phone, allow_direct_messages, appear_in_search } = req.body;
    const updates = {};
    if (show_phone !== undefined) updates.show_phone = show_phone;
    if (allow_direct_messages !== undefined) updates.allow_direct_messages = allow_direct_messages;
    if (appear_in_search !== undefined) updates.appear_in_search = appear_in_search;

    const settings = await SettingsModel.update(vendor.id, updates);
    res.status(200).json({ settings });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/settings/security/password
 */
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current and new password are required.' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters.' });
    }

    // Get user with password hash
    const userResult = await pool.query('SELECT * FROM users WHERE id = $1', [req.user.id]);
    const user = userResult.rows[0];
    if (!user) return res.status(404).json({ error: 'User not found.' });

    const isMatch = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ error: 'Current password is incorrect.' });
    }

    const salt = await bcrypt.genSalt(10);
    const newHash = await bcrypt.hash(newPassword, salt);

    await pool.query('UPDATE users SET password_hash = $1 WHERE id = $2', [newHash, req.user.id]);

    res.status(200).json({ success: true, message: 'Password changed successfully.' });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/settings/account
 */
export const deleteAccount = async (req, res, next) => {
  try {
    const { confirmText } = req.body;

    if (confirmText !== 'DELETE') {
      return res.status(400).json({ error: 'Please type DELETE to confirm account deletion.' });
    }

    // CASCADE will handle all related data
    await pool.query('DELETE FROM users WHERE id = $1', [req.user.id]);

    res.status(200).json({ success: true, message: 'Account deleted permanently.' });
  } catch (error) {
    next(error);
  }
};
