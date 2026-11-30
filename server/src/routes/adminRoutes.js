import { Router } from 'express';
import { authenticate, authorize } from '../middleware/authMiddleware.js';
import AdminService from '../services/adminService.js';
import NotificationService from '../services/notificationService.js';
import { isValidUUID } from '../utils/validator.js';
import { httpError } from '../utils/tx.js';

const h = (fn) => (req, res, next) => Promise.resolve(fn(req, res)).catch(next);
const uuid = (req, res, next) =>
  (isValidUUID(req.params.id) ? next() : next(httpError(404, 'Not found.', 'NOT_FOUND')));

// ---------------------------------------------------------------- admin
export const adminRoutes = Router();
adminRoutes.use(authenticate, authorize('admin'));

adminRoutes.get('/stats', h(async (req, res) => res.json(await AdminService.stats())));

adminRoutes.get('/vendors', h(async (req, res) => {
  res.json(await AdminService.listVendors({
    status: req.query.status,
    q: req.query.q,
    limit: parseInt(req.query.limit, 10) || 50,
    offset: parseInt(req.query.offset, 10) || 0,
  }));
}));
adminRoutes.get('/vendors/:id', uuid, h(async (req, res) => res.json(await AdminService.getVendor(req.params.id))));
adminRoutes.patch('/vendors/:id/verification', uuid, h(async (req, res) => {
  res.json({ vendor: await AdminService.decideVerification(req.user.id, req.params.id, req.body || {}) });
}));

adminRoutes.get('/reviews', h(async (req, res) => res.json({ reviews: await AdminService.reviewQueue() })));
adminRoutes.patch('/reviews/:id', uuid, h(async (req, res) => {
  res.json({ review: await AdminService.moderateReview(req.user.id, req.params.id, req.body?.status) });
}));

adminRoutes.get('/refunds', h(async (req, res) => res.json({ refunds: await AdminService.refundQueue() })));
adminRoutes.patch('/refunds/:id', uuid, h(async (req, res) => {
  res.json(await AdminService.resolveRefund(req.user.id, req.params.id, req.body?.approve === true));
}));

// ---------------------------------------------------------------- notifications (any logged-in user)
export const notificationRoutes = Router();
notificationRoutes.use(authenticate);

notificationRoutes.get('/', h(async (req, res) => {
  res.json(await NotificationService.list(req.user.id, {
    limit: parseInt(req.query.limit, 10) || 30,
    offset: parseInt(req.query.offset, 10) || 0,
  }));
}));
notificationRoutes.get('/unread-count', h(async (req, res) => {
  res.json({ unread: await NotificationService.unreadCount(req.user.id) });
}));
notificationRoutes.patch('/read-all', h(async (req, res) => {
  await NotificationService.markAllRead(req.user.id);
  res.json({ unread: 0 });
}));
notificationRoutes.patch('/:id/read', uuid, h(async (req, res) => {
  await NotificationService.markRead(req.user.id, req.params.id);
  res.json({ unread: await NotificationService.unreadCount(req.user.id) });
}));
