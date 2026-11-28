import { describe, it, expect } from 'vitest';
import {
  calculateOutdoorExposure,
  calculateIndoorExposure,
  calculateTransportCO2,
  calculateCookingCO2,
  calculateImpact,
} from '../../src/services/impactCalculator.js';

describe('impactCalculator logic', () => {
  it('calculates outdoor exposure correctly with timing and mask', () => {
    // 100 ug/m3, 4h baseline
    const base = calculateOutdoorExposure(100, 4);
    expect(base).toBe(400);

    // with timing optimization (~30% less)
    const timed = calculateOutdoorExposure(100, 4, { timingOptimization: true });
    expect(timed).toBeCloseTo(280);

    // with N95 mask (~90% filtration)
    const masked = calculateOutdoorExposure(100, 4, { mask: true });
    expect(masked).toBeCloseTo(40);
  });

  it('calculates indoor exposure with and without air purifier', () => {
    const rawIndoor = calculateIndoorExposure(100, 20, { hasAirPurifier: false });
    const purifiedIndoor = calculateIndoorExposure(100, 20, { hasAirPurifier: true });

    expect(purifiedIndoor).toBeLessThan(rawIndoor);
  });

  it('calculates transport CO2 correctly', () => {
    const carCO2 = calculateTransportCO2('car', 10);
    const publicCO2 = calculateTransportCO2('public_transport', 10);
    const cycleCO2 = calculateTransportCO2('cycle', 10);

    expect(carCO2).toBeGreaterThan(publicCO2);
    expect(cycleCO2).toBe(0);
  });

  it('calculates total impact comparing before and after', () => {
    const profile = {
      commuteMode: 'car',
      cookingFuel: 'lpg',
      homeType: { hasAirPurifier: false },
      householdMembers: { children: true },
    };
    const aqiData = {
      current: { pm25: 120, aqi: 184 },
    };

    const impact = calculateImpact(profile, aqiData);

    expect(impact.dailyExposure).toBeDefined();
    expect(impact.dailyExposure.after).toBeLessThanOrEqual(impact.dailyExposure.before);
    expect(impact.dailyCO2).toBeDefined();
    expect(impact.dailyCO2.reduction).toBeDefined();
    expect(impact.methodology).toContain('PM2.5');
  });
});
