import { describe, it, expect } from 'vitest';
import { generateFallbackPlan } from '../../src/services/fallbackEngine.js';
import { planResponseSchema } from '../../src/validators/schemas.js';

describe('fallbackEngine', () => {
  it('generates a valid plan conforming to planResponseSchema', () => {
    const aqiData = {
      current: {
        aqi: 165,
        dominantPollutant: 'PM2.5',
        pm25: 85,
        category: { label: 'Unhealthy' },
      },
    };
    const profile = {
      householdMembers: { children: true, elderly: false, respiratorySensitive: true },
      commuteMode: 'car',
      cookingFuel: 'lpg',
      homeType: { hasAirPurifier: false },
      budgetLevel: 'low',
    };

    const plan = generateFallbackPlan(aqiData, profile);
    const validation = planResponseSchema.safeParse(plan);

    expect(validation.success).toBe(true);
    expect(plan.dailyRoutine.length).toBeGreaterThan(0);
    expect(plan.indoorHacks.length).toBeGreaterThan(0);
    expect(plan.sustainableAlternatives.length).toBeGreaterThan(0);
    expect(plan.communityActions.length).toBeGreaterThan(0);
  });

  it('adjusts stringency for hazardous AQI levels', () => {
    const hazardousAQI = {
      current: {
        aqi: 350,
        dominantPollutant: 'PM2.5',
        pm25: 310,
        category: { label: 'Hazardous' },
      },
    };
    const plan = generateFallbackPlan(hazardousAQI, {});
    const routineText = JSON.stringify(plan.dailyRoutine).toLowerCase();
    expect(routineText).toMatch(/stay indoors|n95|hepa|avoid outdoor/i);
  });
});
