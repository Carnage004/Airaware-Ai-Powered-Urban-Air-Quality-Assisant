/**
 * @module validators/schemas
 * @description Zod validation schemas for all API inputs and LLM outputs.
 */

import { z } from 'zod';
import {
  COMMUTE_MODES,
  COOKING_FUELS,
  BUDGET_LEVELS,
  MAX_INPUT_LENGTH,
} from '../config/constants.js';

/**
 * Schema for geocoding search query.
 */
export const geocodeQuerySchema = z.object({
  query: z
    .string({ required_error: 'query is required' })
    .min(1, 'query must not be empty')
    .max(100, 'query must be at most 100 characters'),
}).strict();

/**
 * Schema for latitude/longitude coordinates.
 */
export const coordinatesSchema = z.object({
  latitude: z
    .number({ required_error: 'latitude is required', invalid_type_error: 'latitude must be a number' })
    .min(-90, 'latitude must be >= -90')
    .max(90, 'latitude must be <= 90'),
  longitude: z
    .number({ required_error: 'longitude is required', invalid_type_error: 'longitude must be a number' })
    .min(-180, 'longitude must be >= -180')
    .max(180, 'longitude must be <= 180'),
}).strict();

/**
 * Schema for household members sub-object.
 */
const householdMembersSchema = z.object({
  children: z.boolean().optional(),
  elderly: z.boolean().optional(),
  respiratorySensitive: z.boolean().optional(),
}).strict().optional();

/**
 * Schema for home type sub-object.
 */
const homeTypeSchema = z.object({
  type: z.enum(['apartment', 'house']).optional(),
  windowsFacingRoad: z.boolean().optional(),
  hasAirPurifier: z.boolean().optional(),
}).strict().optional();

/**
 * Full user profile schema for plan generation.
 */
export const profileSchema = z.object({
  location: coordinatesSchema,
  cityName: z.string().max(100).optional(),
  householdMembers: householdMembersSchema,
  commuteMode: z.enum(/** @type {[string, ...string[]]} */ (COMMUTE_MODES)).optional(),
  homeType: homeTypeSchema,
  cookingFuel: z.enum(/** @type {[string, ...string[]]} */ (COOKING_FUELS)).optional(),
  outdoorActivityLevel: z.enum(['low', 'moderate', 'high']).optional(),
  budgetLevel: z.enum(/** @type {[string, ...string[]]} */ (BUDGET_LEVELS)).optional(),
}).strict();

/**
 * Schema for chat endpoint request body.
 */
export const chatSchema = z.object({
  message: z
    .string({ required_error: 'message is required' })
    .min(1, 'message must not be empty')
    .max(MAX_INPUT_LENGTH, `message must be at most ${MAX_INPUT_LENGTH} characters`),
  location: coordinatesSchema,
  profile: profileSchema.partial().nullable().optional(),
}).strict();

// --- LLM output validation schemas ---

const dailyRoutineItemSchema = z.object({
  time: z.string(),
  activity: z.string(),
  recommendation: z.string(),
  why: z.string(),
  impact: z.string(),
}).passthrough();

const indoorHackItemSchema = z.object({
  title: z.string(),
  description: z.string(),
  why: z.string(),
  costLevel: z.enum(['low', 'medium', 'high']),
  impact: z.string(),
}).passthrough();

const sustainableAlternativeItemSchema = z.object({
  current: z.string(),
  alternative: z.string(),
  benefit: z.string(),
  co2Reduction: z.string(),
  costLevel: z.enum(['low', 'medium', 'high']),
}).passthrough();

const communityActionItemSchema = z.object({
  action: z.string(),
  description: z.string(),
  impact: z.string(),
}).passthrough();

const impactExplanationsSchema = z.object({
  exposureReduction: z.string(),
  co2Savings: z.string(),
  disclaimer: z.string(),
}).passthrough();

/**
 * Schema for validating the LLM-generated plan response.
 */
export const planResponseSchema = z.object({
  dailyRoutine: z.array(dailyRoutineItemSchema).min(1),
  indoorHacks: z.array(indoorHackItemSchema).min(1),
  sustainableAlternatives: z.array(sustainableAlternativeItemSchema).min(1),
  communityActions: z.array(communityActionItemSchema).min(1),
  impactExplanations: impactExplanationsSchema,
}).passthrough();
