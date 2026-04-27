import { Router } from 'express';
import {
  getOverview,
  getRevenue,
  getLeaderboard,
  getSuggestions,
  trackEvent,
} from '../controllers/analyticsController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';

const router = Router();

// Track endpoint is public (called from public profile pages)
router.post('/track', trackEvent);

// All other analytics routes require authenticated vendor
router.get('/overview', authenticate, authorize('vendor'), getOverview);
router.get('/revenue', authenticate, authorize('vendor'), getRevenue);
router.get('/leaderboard', authenticate, authorize('vendor'), getLeaderboard);
router.get('/suggestions', authenticate, authorize('vendor'), getSuggestions);

export default router;
