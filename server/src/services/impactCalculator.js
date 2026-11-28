/**
 * @module services/impactCalculator
 * @description Deterministic formulas for estimating air-quality exposure
 * and CO₂ impact. All numbers are labelled as approximate estimates.
 */

import {
  TRANSPORT_CO2_PER_KM,
  AVERAGE_COMMUTE_KM,
  COOKING_CO2_PER_DAY,
  DEFAULT_OUTDOOR_HOURS,
  INDOOR_OUTDOOR_RATIO,
} from '../config/constants.js';

/**
 * Calculate daily outdoor PM2.5 exposure (µg/m³·hours).
 * @param {number} pm25 - Current PM2.5 in µg/m³
 * @param {number} [hours=DEFAULT_OUTDOOR_HOURS] - Hours spent outdoors
 * @param {{ timingOptimization?: boolean, mask?: boolean }} [options={}]
 * @returns {number} Weighted exposure in µg/m³·hours
 */
export function calculateOutdoorExposure(pm25, hours = DEFAULT_OUTDOOR_HOURS, options = {}) {
  let exposure = pm25 * hours;

  // Timing optimisation: choosing best-AQI hours reduces ~30%
  if (options.timingOptimization) {
    exposure *= 0.7;
  }

  // N95 mask filters ~90% of particles
  if (options.mask) {
    exposure *= 0.1;
  }

  return Math.round(exposure * 100) / 100;
}

/**
 * Calculate daily indoor PM2.5 exposure (µg/m³·hours).
 * @param {number} pm25 - Outdoor PM2.5 in µg/m³
 * @param {number} [hours] - Hours spent indoors (derived from 24 - outdoor hours)
 * @param {{ hasAirPurifier?: boolean, ventilationTiming?: boolean }} [options={}]
 * @returns {number} Weighted exposure in µg/m³·hours
 */
export function calculateIndoorExposure(pm25, hours, options = {}) {
  const indoorHours = hours ?? (24 - DEFAULT_OUTDOOR_HOURS);
  let exposure = pm25 * INDOOR_OUTDOOR_RATIO * indoorHours;

  // Air purifier reduces indoor particles by ~70%
  if (options.hasAirPurifier) {
    exposure *= 0.3;
  }

  // Ventilation timing reduces exposure ~20%
  if (options.ventilationTiming) {
    exposure *= 0.8;
  }

  return Math.round(exposure * 100) / 100;
}

/**
 * Calculate daily transport CO₂ emissions in grams.
 * @param {string} mode - Commute mode (car, public_transport, bike, walk, remote)
 * @param {number} [distanceKm=AVERAGE_COMMUTE_KM] - One-way commute distance in km
 * @returns {number} CO₂ in grams (round trip)
 */
export function calculateTransportCO2(mode, distanceKm = AVERAGE_COMMUTE_KM) {
  const perKm = TRANSPORT_CO2_PER_KM[mode] ?? 0;
  // Round trip
  return perKm * distanceKm * 2;
}

/**
 * Calculate daily cooking CO₂ emissions in grams.
 * @param {string} fuel - Cooking fuel type
 * @returns {number} CO₂ in grams per day
 */
export function calculateCookingCO2(fuel) {
  return COOKING_CO2_PER_DAY[fuel] ?? 0;
}

/**
 * Calculate full before/after impact estimates.
 * @param {object} profile - User profile
 * @param {object} aqiData - Current AQI data with pm25 field
 * @param {object} [recommendations] - Generated recommendations (unused for now, reserved for future refinement)
 * @returns {{ dailyExposure: { before: number, after: number, unit: string, reduction: string }, dailyCO2: { before: number, after: number, unit: string, reduction: string }, methodology: string }}
 */
export function calculateImpact(profile, aqiData, recommendations) {
  const pm25 = aqiData?.current?.pm25 ?? 0;
  const aqi = aqiData?.current?.aqi ?? 0;

  // --- Exposure calculations ---
  const outdoorHours = profile?.outdoorActivityLevel === 'high'
    ? 6
    : profile?.outdoorActivityLevel === 'low'
      ? 2
      : DEFAULT_OUTDOOR_HOURS;

  const indoorHours = 24 - outdoorHours;

  // Before: baseline exposure
  const outdoorBefore = calculateOutdoorExposure(pm25, outdoorHours);
  const indoorBefore = calculateIndoorExposure(pm25, indoorHours);
  const totalExposureBefore = Math.round((outdoorBefore + indoorBefore) * 100) / 100;

  // After: with optimisations applied
  const useMask = aqi > 150;
  const hasPurifier = profile?.homeType?.hasAirPurifier ?? false;

  const outdoorAfter = calculateOutdoorExposure(pm25, outdoorHours, {
    timingOptimization: true,
    mask: useMask,
  });
  const indoorAfter = calculateIndoorExposure(pm25, indoorHours, {
    hasAirPurifier: hasPurifier,
    ventilationTiming: true,
  });
  const totalExposureAfter = Math.round((outdoorAfter + indoorAfter) * 100) / 100;

  const exposureReductionPct = totalExposureBefore > 0
    ? Math.round(((totalExposureBefore - totalExposureAfter) / totalExposureBefore) * 100)
    : 0;

  // --- CO₂ calculations ---
  const currentCommute = profile?.commuteMode ?? 'car';
  const currentFuel = profile?.cookingFuel ?? 'lpg';

  const transportBefore = calculateTransportCO2(currentCommute);
  const cookingBefore = calculateCookingCO2(currentFuel);
  const co2Before = transportBefore + cookingBefore;

  // After: suggest public transport if driving, induction if not already
  const suggestedCommute = currentCommute === 'car' ? 'public_transport' : currentCommute;
  const suggestedFuel = ['lpg', 'piped_gas', 'biomass'].includes(currentFuel) ? 'induction' : currentFuel;

  const transportAfter = calculateTransportCO2(suggestedCommute);
  const cookingAfter = calculateCookingCO2(suggestedFuel);
  const co2After = transportAfter + cookingAfter;

  const co2Reduction = co2Before - co2After;

  return {
    dailyExposure: {
      before: totalExposureBefore,
      after: totalExposureAfter,
      unit: 'µg/m³ weighted hours',
      reduction: `~${exposureReductionPct}%`,
    },
    dailyCO2: {
      before: co2Before,
      after: co2After,
      unit: 'g CO2',
      reduction: `~${co2Reduction} g`,
    },
    methodology: [
      'Exposure estimates use PM2.5 × hours × modifiers.',
      `Indoor/outdoor ratio: ${INDOOR_OUTDOOR_RATIO}.`,
      'Timing optimisation: ~30% reduction by choosing low-AQI hours.',
      'N95 mask: ~90% particle filtration (applied when AQI > 150).',
      'Air purifier: ~70% indoor particle reduction.',
      'Ventilation timing: ~20% reduction by airing during low-pollution periods.',
      `Transport CO₂: ${TRANSPORT_CO2_PER_KM.car} g/km (car), ${TRANSPORT_CO2_PER_KM.public_transport} g/km (public transport), 0 (bike/walk/remote).`,
      `Cooking CO₂: LPG ~${COOKING_CO2_PER_DAY.lpg} g/day, electric ~${COOKING_CO2_PER_DAY.electric} g/day, induction ~${COOKING_CO2_PER_DAY.induction} g/day, biomass ~${COOKING_CO2_PER_DAY.biomass} g/day.`,
      'All numbers are approximate estimates based on published research averages.',
    ].join(' '),
  };
}
