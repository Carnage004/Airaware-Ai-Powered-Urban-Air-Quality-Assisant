/**
 * @module controllers/geocodeController
 */
import { searchCities, reverseGeocode } from '../services/geocodingService.js';
import { coordinatesSchema, geocodeQuerySchema } from '../validators/schemas.js';

export async function geocodeHandler(req, res, next) {
  try {
    const validated = geocodeQuerySchema.parse(req.query);
    const results = await searchCities(validated.query);
    res.json({ results });
  } catch (error) {
    next(error);
  }
}

export async function reverseGeocodeHandler(req, res, next) {
  try {
    const coords = coordinatesSchema.parse({ latitude: Number(req.query.latitude), longitude: Number(req.query.longitude) });
    res.json(await reverseGeocode(coords.latitude, coords.longitude));
  } catch (error) {
    next(error);
  }
}
