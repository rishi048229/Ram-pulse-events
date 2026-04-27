import { Router } from 'express';
import {
  getSettings,
  updateProfileSettings,
  updateNotifications,
  updatePrivacy,
  changePassword,
  deleteAccount,
} from '../controllers/settingsController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';

const router = Router();

// All settings routes require authenticated vendor
router.use(authenticate, authorize('vendor'));

router.get('/', getSettings);
router.patch('/profile', updateProfileSettings);
router.patch('/notifications', updateNotifications);
router.patch('/privacy', updatePrivacy);
router.patch('/security/password', changePassword);
router.delete('/account', deleteAccount);

export default router;
