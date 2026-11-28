import { describe, it, expect } from 'vitest';
import { generateFallbackPlan } from '../../src/services/fallbackEngine.js';

describe('fallbackEngine bands coverage', () => {
  const bands = [
    { aqi: 30, label: 'Good' },
    { aqi: 75, label: 'Moderate' },
    { aqi: 130, label: 'Unhealthy for Sensitive Groups' },
    { aqi: 180, label: 'Unhealthy' },
    { aqi: 250, label: 'Very Unhealthy' },
    { aqi: 400, label: 'Hazardous' },
  ];

  bands.forEach(({ aqi, label }) => {
    it(`generates complete plan for AQI ${aqi} (${label})`, () => {
      const aqiData = {
        current: {
          aqi,
          dominantPollutant: 'PM2.5',
          pm25: aqi * 0.7,
          category: { label },
        },
      };
      const plan = generateFallbackPlan(aqiData, {
        householdMembers: { children: true, elderly: true, respiratorySensitive: true },
        homeType: { hasAirPurifier: true },
        budgetLevel: 'medium',
      });
      expect(plan.dailyRoutine.length).toBeGreaterThanOrEqual(1);
      expect(plan.indoorHacks.length).toBeGreaterThanOrEqual(1);
      expect(plan.sustainableAlternatives.length).toBeGreaterThanOrEqual(1);
      expect(plan.communityActions.length).toBeGreaterThanOrEqual(1);
    });
  });
});
