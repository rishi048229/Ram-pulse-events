/**
 * Simple logger utility.
 * Prefixes messages with timestamp and level.
 */

const timestamp = () => new Date().toISOString();

const logger = {
  info: (message, ...args) => {
    console.log(`[${timestamp()}] ℹ️  INFO: ${message}`, ...args);
  },
  warn: (message, ...args) => {
    console.warn(`[${timestamp()}] ⚠️  WARN: ${message}`, ...args);
  },
  error: (message, ...args) => {
    console.error(`[${timestamp()}] ❌ ERROR: ${message}`, ...args);
  },
  debug: (message, ...args) => {
    if (process.env.NODE_ENV === 'development') {
      console.log(`[${timestamp()}] 🐛 DEBUG: ${message}`, ...args);
    }
  },
};

export default logger;
