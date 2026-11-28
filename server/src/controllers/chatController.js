/**
 * @module controllers/chatController
 */
import { createLLMClient } from '../services/llmClient.js';
import { fetchAirQuality } from '../services/aqiService.js';
import { chatSchema } from '../validators/schemas.js';
import { buildSystemPrompt, buildChatPrompt } from '../utils/promptBuilder.js';

export async function chatHandler(req, res, next) {
  try {
    const { message, location, profile } = chatSchema.parse(req.body);
    const aqiData = await fetchAirQuality(location.latitude, location.longitude);

    const llmClient = createLLMClient();
    if (!llmClient) {
      return res.json({
        response: `Based on your local AQI of ${aqiData.current.aqi} (${aqiData.current.category.label}) with dominant pollutant ${aqiData.current.dominantPollutant}: It is recommended to follow standard indoor guidelines, seal drafty windows during peak pollution hours, and limit intense outdoor physical activities. (Note: AI chat is running in lightweight guidance mode).`,
        source: 'fallback',
      });
    }

    const systemPrompt = buildSystemPrompt();
    const userPrompt = buildChatPrompt(message, aqiData, profile || {});
    try {
      const reply = await llmClient.chat(systemPrompt, userPrompt);
      return res.json({ response: reply, source: 'ai' });
    } catch {
      // Keep the assistant useful if the configured AI service is unavailable.
      const { aqi, category, dominantPollutant } = aqiData.current;
      return res.json({
        response: `Your local AQI is ${aqi} (${category.label}), with ${dominantPollutant} as the dominant pollutant. This data shows current pollution levels but cannot identify the exact source. Traffic, fuel burning, and weather that traps pollution near the ground can all contribute. Follow the local AQI advice and limit strenuous outdoor activity while levels are high.`,
        source: 'fallback',
      });
    }
  } catch (error) {
    next(error);
  }
}
