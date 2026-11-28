/**
 * @module middleware/security
 * @description Applies security middleware: Helmet, CORS, body size limits.
 */

import helmet from 'helmet';
import cors from 'cors';
import express from 'express';
import env from '../config/env.js';

/**
 * Apply security middleware to the Express app.
 * @param {import('express').Application} app
 */
export function applySecurity(app) {
  // Disable x-powered-by header
  app.disable('x-powered-by');

  // Helmet with strict CSP
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          connectSrc: ["'self'"],
          imgSrc: ["'self'", 'data:'],
          fontSrc: ["'self'"],
        },
      },
      crossOriginEmbedderPolicy: false,
    })
  );

  // CORS
  app.use(
    cors({
      origin: env.CORS_ORIGIN,
      methods: ['GET', 'POST'],
      allowedHeaders: ['Content-Type'],
      maxAge: 600, // 10 minutes
    })
  );

  // Body size limit (100kb)
  app.use(express.json({ limit: '100kb' }));
}
