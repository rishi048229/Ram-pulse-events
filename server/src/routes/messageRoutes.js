import { Router } from 'express';
import {
  getConversations,
  getThread,
  sendMessage,
  markRead,
} from '../controllers/messageController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authenticate);

router.get('/conversations', getConversations);
router.get('/thread/:partnerId', getThread);
router.post('/', sendMessage);
router.patch('/read/:partnerId', markRead);

export default router;
