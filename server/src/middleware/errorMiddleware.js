/**
 * Global error handling middleware.
 * Returns `{ error: { message, code?, ...extra } }`. Expected errors (4xx) carry a
 * machine-readable `code` the apps can branch on (e.g. DATE_FULL, LEAD_QUOTA_EXHAUSTED).
 */
export const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  // Errors raised on purpose carry a statusCode; anything else is a bug and gets logged.
  const expected = !!err.statusCode && statusCode !== 500;
  if (!expected) {
    console.error('❌ Error:', err.message);
    console.error(err.stack);
  }

  res.status(statusCode).json({
    error: {
      message: !expected && process.env.NODE_ENV === 'production'
        ? 'Internal Server Error'
        : err.message || 'Internal Server Error',
      ...(expected && typeof err.code === 'string' && { code: err.code }),
      ...(expected && err.extra ? err.extra : {}),
      ...(process.env.NODE_ENV === 'development' && !expected && { stack: err.stack }),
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
