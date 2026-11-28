/**
 * @module controllers/planController
 */
import { generatePersonalizedPlan } from '../services/planGenerator.js';
import { profileSchema } from '../validators/schemas.js';

export async function planHandler(req, res, next) {
  try {
    const profile = profileSchema.parse(req.body);
    const result = await generatePersonalizedPlan(profile);
    res.json(result);
  } catch (error) {
    next(error);
  }
}
