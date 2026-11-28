/**
 * @module services/llmClient
 * @description Google Gemini client behind a clean interface.
 * Validates output against zod schema, retries once on schema failure.
 */

import { GoogleGenerativeAI } from '@google/generative-ai';
import { env } from '../config/env.js';
import { LLM_TIMEOUT_MS, GEMINI_MAX_OUTPUT_TOKENS, GEMINI_TEMPERATURE } from '../config/constants.js';
import { planResponseSchema } from '../validators/schemas.js';
import logger from '../utils/logger.js';
import { AppError } from '../utils/AppError.js';

const RETRY_DELAYS_MS = [1000, 2000];

function isTemporaryOverload(error) {
  return error?.status === 503
    || error?.status === 'UNAVAILABLE'
    || /\b503\b|UNAVAILABLE|high demand|temporarily overloaded/i.test(error?.message || '');
}

function wait(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

async function generateWithRetry(model, prompt) {
  let lastError;

  for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt++) {
    let timeoutId;
    try {
      const timeoutPromise = new Promise((_, reject) => {
        timeoutId = setTimeout(
          () => reject(new AppError('Gemini request timed out', 504, 'LLM_TIMEOUT')),
          LLM_TIMEOUT_MS
        );
      });
      return await Promise.race([model.generateContent(prompt), timeoutPromise]);
    } catch (error) {
      lastError = error;
      if (!isTemporaryOverload(error) || attempt === RETRY_DELAYS_MS.length) throw error;
      const delay = RETRY_DELAYS_MS[attempt];
      logger.warn('Gemini is temporarily overloaded; retrying', { attempt: attempt + 1, retryInMs: delay });
      await wait(delay);
    } finally {
      clearTimeout(timeoutId);
    }
  }

  throw lastError;
}

export class LLMClient {
  /**
   * @param {string} apiKey
   * @param {string} modelName
   */
  constructor(apiKey, modelName = env.GEMINI_MODEL) {
    this.apiKey = apiKey;
    this.modelName = modelName;
    this.ai = new GoogleGenerativeAI(apiKey);
  }

  /**
   * Generate a structured plan with JSON validation.
   * @param {string} systemPrompt
   * @param {string} userPrompt
   * @returns {Promise<import('zod').infer<typeof planResponseSchema>>}
   */
  async generatePlan(systemPrompt, userPrompt) {
    const model = this.ai.getGenerativeModel({
      model: this.modelName,
      systemInstruction: systemPrompt,
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: GEMINI_TEMPERATURE,
        maxOutputTokens: GEMINI_MAX_OUTPUT_TOKENS,
      },
    });

    let lastError = null;
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const result = await generateWithRetry(model, userPrompt);
        const text = result.response.text();

        const parsed = JSON.parse(text);
        const validated = planResponseSchema.safeParse(parsed);

        if (!validated.success) {
          logger.warn(`LLM JSON validation failed on attempt ${attempt}`, { errors: validated.error.errors });
          lastError = new AppError('LLM returned invalid schema', 502, 'LLM_SCHEMA_INVALID');
          continue;
        }

        return validated.data;
      } catch (err) {
        logger.error(`LLM generatePlan error on attempt ${attempt}`, { message: err.message });
        lastError = err;
        if (isTemporaryOverload(err)) throw err;
      }
    }

    throw lastError || new AppError('Failed to generate plan from LLM', 502, 'LLM_ERROR');
  }

  /**
   * Follow-up chat response.
   * @param {string} systemPrompt
   * @param {string} userPrompt
   * @returns {Promise<string>}
   */
  async chat(systemPrompt, userPrompt) {
    try {
      const model = this.ai.getGenerativeModel({
        model: this.modelName,
        systemInstruction: systemPrompt,
        generationConfig: {
          temperature: GEMINI_TEMPERATURE,
          maxOutputTokens: 1024,
        },
      });

      const result = await generateWithRetry(model, userPrompt);
      return result.response.text();
    } catch (err) {
      logger.error('LLM chat error', { message: err.message });
      throw err;
    }
  }
}

/**
 * Factory to create an LLM client or return null if key is missing.
 * @returns {LLMClient|null}
 */
export function createLLMClient() {
  if (!env.GEMINI_API_KEY || env.GEMINI_API_KEY.trim() === '') {
    logger.info('No GEMINI_API_KEY provided; will use fallback engine.');
    return null;
  }
  return new LLMClient(env.GEMINI_API_KEY, env.GEMINI_MODEL);
}
