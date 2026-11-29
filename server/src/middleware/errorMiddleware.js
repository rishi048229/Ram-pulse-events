/**
 * Global error handling middleware.
 * Returns `{ error: { message, code?, ...extra } }`. Expected errors (4xx) carry a
 * machine-readable `code` the apps can branch on (e.g. DATE_FULL, LEAD_QUOTA_EXHAUSTED).
 */
export const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  if (statusCode >= 500) {
    console.error('❌ Error:', err.message);
    console.error(err.stack);
  }

  res.status(statusCode).json({
    error: {
      message: statusCode >= 500 && process.env.NODE_ENV === 'production'
        ? 'Internal Server Error'
        : err.message || 'Internal Server Error',
      ...(err.code && typeof err.code === 'string' && statusCode < 500 && { code: err.code }),
      ...(err.extra && statusCode < 500 ? err.extra : {}),
      ...(process.env.NODE_ENV === 'development' && statusCode >= 500 && { stack: err.stack }),
    },
  });
};

/**
 * 404 handler for undefined routes.
 */
export const notFoundHandler = (req, res, next) => {
  res.status(404).json({
    error: {
      message: `Route ${req.method} ${req.originalUrl} not found`,
    },
  });
};
