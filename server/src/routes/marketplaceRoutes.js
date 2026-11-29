import { Router } from 'express';
import pool from '../config/database.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';
import { CATEGORY_SCHEMAS, EVENT_TYPES } from '../config/categorySchemas.js';
import PlanService from '../services/planService.js';
import LeadService from '../services/leadService.js';
import ReviewService from '../services/reviewService.js';
import { httpError } from '../utils/tx.js';

/** Wrap an async handler so thrown errors reach the global error handler. */
const h = (fn) => (req, res, next) => Promise.resolve(fn(req, res)).catch(next);

/** Logged-in vendor only; resolves their vendor profile into req.vendorId. */
const vendorOnly = [authenticate, authorize('vendor'), (req, res, next) => {
  pool.query(`SELECT id FROM vendors WHERE user_id = $1`, [req.user.id])
    .then((result) => {
      if (!result.rows[0]) return next(httpError(404, 'Vendor profile not found.', 'VENDOR_NOT_FOUND'));
      req.vendorId = result.rows[0].id;
      return next();
    })
    .catch(next);
}];

// ---------------------------------------------------------------- catalog (public)
export const catalogRoutes = Router();

catalogRoutes.get('/categories', (req, res) => {
  res.json({ categories: CATEGORY_SCHEMAS, eventTypes: EVENT_TYPES });
});
catalogRoutes.get('/plans', (req, res) => res.json(PlanService.catalog()));

// ---------------------------------------------------------------- plans (vendor)
export const planRoutes = Router();

planRoutes.get('/me', vendorOnly, h(async (req, res) => {
  const [entitlements, orders] = await Promise.all([
    PlanService.getEntitlements(req.vendorId),
    PlanService.listOrders(req.vendorId),
  ]);
  res.json({ ...PlanService.catalog(), entitlements, orders });
}));
planRoutes.post('/orders', vendorOnly, h(async (req, res) => {
  res.status(201).json(await PlanService.createOrder(req.vendorId, req.body || {}));
}));
planRoutes.post('/orders/confirm', vendorOnly, h(async (req, res) => {
  const result = await PlanService.confirmOrder(req.vendorId, req.body || {});
  res.json({ ...result, entitlements: await PlanService.getEntitlements(req.vendorId) });
}));

// ---------------------------------------------------------------- leads
export const leadRoutes = Router();

// Customer sends an enquiry to a vendor.
leadRoutes.post('/', authenticate, authorize('customer'), h(async (req, res) => {
  res.status(201).json({ lead: await LeadService.createEnquiry(req.user.id, req.body || {}) });
}));

leadRoutes.get('/', vendorOnly, h(async (req, res) => {
  const [leads, summary, entitlements] = await Promise.all([
    LeadService.listForVendor(req.vendorId, {
      status: req.query.status,
      limit: parseInt(req.query.limit, 10) || 50,
      offset: parseInt(req.query.offset, 10) || 0,
    }),
    LeadService.summary(req.vendorId),
    PlanService.getEntitlements(req.vendorId),
  ]);
  res.json({ leads, summary, entitlements });
}));
leadRoutes.post('/:id/unlock', vendorOnly, h(async (req, res) => {
  const result = await LeadService.unlock(req.vendorId, req.params.id);
  res.json({ ...result, entitlements: await PlanService.getEntitlements(req.vendorId) });
}));
leadRoutes.patch('/:id/status', vendorOnly, h(async (req, res) => {
  res.json({ lead: await LeadService.updateStatus(req.vendorId, req.params.id, req.body?.status) });
}));
leadRoutes.post('/:id/refund', vendorOnly, h(async (req, res) => {
  res.json({ lead: await LeadService.requestRefund(req.vendorId, req.params.id, req.body?.reason) });
}));
leadRoutes.patch('/admin/:id/refund', authenticate, authorize('admin'), h(async (req, res) => {
  res.json(await LeadService.resolveRefund(req.params.id, req.body?.approve === true));
}));

// ---------------------------------------------------------------- reviews
export const reviewRoutes = Router();

reviewRoutes.post('/:id/report', vendorOnly, h(async (req, res) => {
  res.json({ review: await ReviewService.report(req.vendorId, req.params.id, req.body?.reason) });
}));
reviewRoutes.get('/admin/queue', authenticate, authorize('admin'), h(async (req, res) => {
  res.json({ reviews: await ReviewService.moderationQueue() });
}));
reviewRoutes.patch('/admin/:id', authenticate, authorize('admin'), h(async (req, res) => {
  res.json({ review: await ReviewService.moderate(req.params.id, req.body?.status) });
}));
