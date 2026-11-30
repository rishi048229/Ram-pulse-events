import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import pool from './config/database.js';
import logger from './utils/logger.js';
import { errorHandler, notFoundHandler } from './middleware/errorMiddleware.js';

// Route imports
import authRoutes from './routes/authRoutes.js';
import vendorRoutes from './routes/vendorRoutes.js';
import serviceRoutes from './routes/serviceRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import paymentsRoutes from './routes/paymentsRoutes.js';
import messageRoutes from './routes/messageRoutes.js';
import { catalogRoutes, planRoutes, leadRoutes, reviewRoutes } from './routes/marketplaceRoutes.js';
import BookingService from './services/bookingService.js';
import NotificationService from './services/notificationService.js';
import { adminRoutes, notificationRoutes } from './routes/adminRoutes.js';
import { uploadErrors } from './middleware/upload.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Behind a load balancer / reverse proxy in production: use the real client IP (fraud checks).
if (process.env.TRUST_PROXY) app.set('trust proxy', process.env.TRUST_PROXY === 'true' ? 1 : process.env.TRUST_PROXY);

// ========================
// GLOBAL MIDDLEWARE
// ========================

app.use(cors({
  // CLIENT_URL may list several origins separated by commas (vendor portal, customer site).
  origin: (process.env.CLIENT_URL || 'http://localhost:5173').split(',').map((s) => s.trim()),
  credentials: true,
}));
// Baseline security headers (the API serves JSON only).
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  if (process.env.NODE_ENV === 'production') res.setHeader('Strict-Transport-Security', 'max-age=15552000');
  next();
});
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logger (dev only)
if (process.env.NODE_ENV === 'development') {
  app.use((req, res, next) => {
    logger.debug(`${req.method} ${req.originalUrl}`);
    next();
  });
}

// ========================
// HEALTH CHECK
// ========================

app.get('/api/health', async (req, res) => {
  try {
    const dbResult = await pool.query('SELECT NOW()');
    res.status(200).json({
      status: 'UP',
      timestamp: new Date().toISOString(),
      database: 'Connected',
      dbTime: dbResult.rows[0].now,
    });
  } catch (error) {
    res.status(503).json({
      status: 'DEGRADED',
      timestamp: new Date().toISOString(),
      database: 'Disconnected',
      error: error.message,
    });
  }
});

// ========================
// API ROUTES
// ========================

app.use('/api/auth', authRoutes);
app.use('/api/vendors', vendorRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/payments', paymentsRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/catalog', catalogRoutes);
app.use('/api/plans', planRoutes);
app.use('/api/leads', leadRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/notifications', notificationRoutes);

// ========================
// ERROR HANDLING (must be last)
// ========================

app.use(notFoundHandler);
app.use(uploadErrors);
app.use(errorHandler);

// ========================
// START SERVER
// ========================

app.listen(PORT, () => {
  logger.info(`🚀 Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
  logger.info(`📡 API available at http://localhost:${PORT}/api`);

  // Expire booking requests vendors did not answer and promote waitlists.
  const sweep = () => BookingService.sweepExpired().catch((err) => logger.error(`Expiry sweep error: ${err.message}`));
  setInterval(sweep, 5 * 60 * 1000).unref();
  sweep();

  // Email queued notifications (new leads, confirmations, verification results).
  setInterval(() => NotificationService.drainEmailQueue(), 60 * 1000).unref();
});

export default app;
