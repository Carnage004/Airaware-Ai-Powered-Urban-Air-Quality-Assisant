import { describe, it, expect } from 'vitest';
import { classifyAQI, findDominantPollutant } from '../../src/services/aqiService.js';

describe('aqiService band categorization', () => {
  it('correctly maps values across US AQI boundaries', () => {
    expect(classifyAQI(25).label).toBe('Good');
    expect(classifyAQI(75).label).toBe('Moderate');
    expect(classifyAQI(125).label).toBe('Unhealthy for Sensitive Groups');
    expect(classifyAQI(175).label).toBe('Unhealthy');
    expect(classifyAQI(250).label).toBe('Very Unhealthy');
    expect(classifyAQI(350).label).toBe('Hazardous');
    expect(classifyAQI(600).label).toBe('Hazardous');
    expect(classifyAQI(-10).label).toBe('Good');
  });

  it('determines the dominant pollutant based on thresholds', () => {
    const dominant = findDominantPollutant({
      pm25: 150, // exceeds guideline significantly
      pm10: 50,
      no2: 20,
    });
    expect(dominant).toBe('PM2.5');
  });
});
