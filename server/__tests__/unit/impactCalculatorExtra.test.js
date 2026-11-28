import { describe, it, expect } from 'vitest';
import {
  calculateOutdoorExposure,
  calculateIndoorExposure,
  calculateTransportCO2,
  calculateCookingCO2,
  calculateImpact,
} from '../../src/services/impactCalculator.js';

describe('impactCalculator extensive tests', () => {
  it('covers all cooking fuel types', () => {
    expect(calculateCookingCO2('lpg')).toBe(2000);
    expect(calculateCookingCO2('piped_gas')).toBe(2000);
    expect(calculateCookingCO2('electric')).toBe(800);
    expect(calculateCookingCO2('induction')).toBe(600);
    expect(calculateCookingCO2('biomass')).toBe(4000);
    expect(calculateCookingCO2('unknown_fuel')).toBe(0);
  });

  it('covers transport options: bike, walk, remote', () => {
    expect(calculateTransportCO2('bike', 10)).toBe(0);
    expect(calculateTransportCO2('walk', 10)).toBe(0);
    expect(calculateTransportCO2('remote', 10)).toBe(0);
    expect(calculateTransportCO2('unknown_mode', 10)).toBe(0);
  });

  it('calculates impact with varied profile settings', () => {
    const profile = {
      commuteMode: 'public_transport',
      cookingFuel: 'induction',
      homeType: { hasAirPurifier: true, windowsFacingRoad: true },
      householdMembers: { elderly: true, respiratorySensitive: true },
    };
    const aqiData = {
      current: { pm25: 80, aqi: 155 },
    };
    const impact = calculateImpact(profile, aqiData);
    expect(impact.dailyExposure.reduction).toBeDefined();
    expect(impact.dailyCO2.reduction).toBeDefined();
  });
});
