/**
 * @module routes/api
 * @description API router mapping all endpoints.
 */

import { Router } from 'express';
import { geocodeHandler, reverseGeocodeHandler } from '../controllers/geocodeController.js';
import { aqiHandler } from '../controllers/aqiController.js';
import { planHandler } from '../controllers/planController.js';
import { chatHandler } from '../controllers/chatController.js';
import { llmLimiter } from '../middleware/rateLimiter.js';

const router = Router();

// Health check
router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Geocoding and AQI lookups
router.get('/geocode', geocodeHandler);
router.get('/reverse-geocode', reverseGeocodeHandler);
router.get('/aqi', aqiHandler);

// Plan generation and Chat (stricter rate limits)
router.post('/plan', llmLimiter, planHandler);
router.post('/chat', llmLimiter, chatHandler);

export default router;
