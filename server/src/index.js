/**
 * @module index
 * @description Express server entry point.
 */

import express from 'express';
import compression from 'compression';
import path from 'path';
import { fileURLToPath } from 'url';
import { env } from './config/env.js';
import { applySecurity } from './middleware/security.js';
import { generalLimiter } from './middleware/rateLimiter.js';
import { errorHandler } from './middleware/errorHandler.js';
import apiRouter from './routes/api.js';
import logger from './utils/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Apply security middleware (Helmet, CORS, body limits)
applySecurity(app);

// Compression
app.use(compression());

// General rate limiter for all /api requests
app.use('/api', generalLimiter);

// API routes
app.use('/api', apiRouter);

// Serve client in production
if (env.NODE_ENV === 'production') {
  const clientDist = path.resolve(__dirname, '../../client/dist');
  app.use(express.static(clientDist));
  app.get('*', (req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

// Global error handler
app.use(errorHandler);

let server;
if (env.NODE_ENV !== 'test') {
  server = app.listen(env.PORT, () => {
    logger.info(`AirAware server running in ${env.NODE_ENV} mode on port ${env.PORT}`);
  });

  let shutdownStarted = false;
  const shutdown = (signal) => {
    if (shutdownStarted) return;
    shutdownStarted = true;
    logger.info('Shutdown signal received', { signal });

    const forceExitTimer = setTimeout(() => {
      logger.error('Graceful shutdown timed out');
      process.exit(1);
    }, 10_000);
    forceExitTimer.unref();

    server.close((error) => {
      clearTimeout(forceExitTimer);
      if (error) {
        logger.error('Server shutdown failed', { message: error.message });
        process.exitCode = 1;
        return;
      }
      logger.info('Server shutdown complete');
    });
  };

  process.once('SIGTERM', () => shutdown('SIGTERM'));
  process.once('SIGINT', () => shutdown('SIGINT'));
}

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled Promise Rejection', { reason });
});

process.on('uncaughtException', (err) => {
  logger.error('Uncaught Exception', { message: err.message, stack: err.stack });
  process.exit(1);
});

export default app;
