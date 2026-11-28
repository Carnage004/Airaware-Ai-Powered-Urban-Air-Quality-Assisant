/**
 * @module controllers/aqiController
 */
import { fetchAirQuality } from '../services/aqiService.js';
import { coordinatesSchema } from '../validators/schemas.js';

export async function aqiHandler(req, res, next) {
  try {
    const coords = coordinatesSchema.parse({
      latitude: parseFloat(req.query.latitude),
      longitude: parseFloat(req.query.longitude),
    });
    const aqiData = await fetchAirQuality(coords.latitude, coords.longitude);
    res.json(aqiData);
  } catch (error) {
    next(error);
  }
}
