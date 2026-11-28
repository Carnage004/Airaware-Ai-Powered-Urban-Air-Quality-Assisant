/**
 * @module services/planGenerator
 * @description Generates a Gemini plan from live AQI and profile data, then computes impact.
 */

import { fetchAirQuality } from './aqiService.js';
import { createLLMClient } from './llmClient.js';
import { calculateImpact } from './impactCalculator.js';
import { buildSystemPrompt, buildPlanPrompt } from '../utils/promptBuilder.js';
import { planCache, getCacheKey } from '../utils/cache.js';
import logger from '../utils/logger.js';
import { AppError } from '../utils/AppError.js';

/**
 * Generate a complete personalized air quality plan.
 * @param {object} profile
 * @returns {Promise<object>}
 */
export async function generatePersonalizedPlan(profile) {
  const cacheKey = getCacheKey({ profile, type: 'plan' });
  if (planCache.has(cacheKey)) {
    logger.info('Plan cache hit');
    return planCache.get(cacheKey);
  }

  const { latitude, longitude } = profile.location;
  const aqiData = await fetchAirQuality(latitude, longitude);

  const llmClient = createLLMClient();
  if (!llmClient) {
    throw new AppError('Gemini API key is not configured. Add GEMINI_API_KEY to .env and restart the server.', 503, 'GEMINI_NOT_CONFIGURED');
  }

  let plan;
  try {
    const systemPrompt = buildSystemPrompt();
    const userPrompt = buildPlanPrompt(aqiData, profile);
    plan = await llmClient.generatePlan(systemPrompt, userPrompt);
  } catch (err) {
    logger.warn('Gemini plan generation failed', { error: err.message });
    throw new AppError(`Gemini could not generate the plan: ${err.message}`, 502, 'GEMINI_PLAN_FAILED');
  }

  // Calculate deterministic impact based on transparent formulas
  const impact = calculateImpact(profile, aqiData, plan);

  const result = {
    plan,
    impact,
    source: 'ai',
    aqiData,
    generatedAt: new Date().toISOString(),
  };

  planCache.set(cacheKey, result);
  return result;
}
