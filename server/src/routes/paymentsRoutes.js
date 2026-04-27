import { Router } from 'express';
import {
  getPayments,
  getPaymentStats,
  exportPayments,
  withdrawFunds,
  getFinancials,
  updateFinancials,
} from '../controllers/paymentsController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';

const router = Router();

// All payment routes require authenticated vendor
router.use(authenticate, authorize('vendor'));

router.get('/', getPayments);
router.get('/stats', getPaymentStats);
router.get('/export', exportPayments);
router.post('/withdraw', withdrawFunds);

// Financials endpoints
router.get('/financials', getFinancials);
router.patch('/financials', updateFinancials);

export default router;
