/**
 * @module services/fallbackEngine
 * @description Deterministic rule-based plan generator used when the LLM
 * is unavailable or returns an invalid response.
 */

import { AQI_BANDS } from '../config/constants.js';
import { classifyAQI } from './aqiService.js';

/**
 * Get the AQI band index (0–5) for a given AQI value.
 * @param {number} aqi
 * @returns {number}
 */
function getBandIndex(aqi) {
  const clamped = Math.max(0, aqi);
  for (let i = 0; i < AQI_BANDS.length; i++) {
    if (clamped >= AQI_BANDS[i].min && clamped <= AQI_BANDS[i].max) {
      return i;
    }
  }
  return AQI_BANDS.length - 1;
}

/**
 * Generate daily routine recommendations based on AQI band.
 * @param {number} bandIndex
 * @param {object} profile
 * @returns {Array<{time: string, activity: string, recommendation: string, why: string, impact: string}>}
 */
function buildDailyRoutine(bandIndex, profile) {
  const routines = [];

  if (bandIndex <= 1) {
    // Good / Moderate
    routines.push(
      {
        time: '6:00 AM - 8:00 AM',
        activity: 'Morning outdoor exercise',
        recommendation: 'Great time for outdoor activities. Air quality is typically best in the early morning.',
        why: 'Pollutant levels tend to be lowest before traffic peaks.',
        impact: 'Approximately 15-30% lower PM2.5 exposure compared to midday.',
      },
      {
        time: '8:00 AM - 12:00 PM',
        activity: 'Commute and work',
        recommendation: 'Normal activities are fine. Consider cycling or walking if distance allows.',
        why: 'Air quality is acceptable for sustained outdoor time.',
        impact: 'Switching from car to active transport could save approximately 1,900 g CO₂ per day.',
      },
      {
        time: '5:00 PM - 7:00 PM',
        activity: 'Evening activities',
        recommendation: 'Enjoy outdoor time. Keep windows open for natural ventilation.',
        why: 'Fresh air circulation improves indoor air quality when outdoor AQI is good.',
        impact: 'Natural ventilation can reduce indoor pollutant build-up by approximately 20%.',
      }
    );
  } else if (bandIndex === 2) {
    // Unhealthy for Sensitive Groups
    routines.push(
      {
        time: '6:00 AM - 8:00 AM',
        activity: 'Morning outdoor time',
        recommendation: 'Early morning is the best window for outdoor activity. Sensitive individuals should keep sessions short.',
        why: 'AQI is typically lowest before rush-hour traffic increases pollutant concentrations.',
        impact: 'Approximately 30% lower exposure during this window vs. peak hours.',
      },
      {
        time: '8:00 AM - 5:00 PM',
        activity: 'Work / indoor activities',
        recommendation: 'Stay indoors as much as possible. Use an air purifier if available.',
        why: 'Prolonged outdoor exposure at this AQI level can cause discomfort for sensitive groups.',
        impact: 'Indoor air typically has approximately 50% lower PM2.5 than outdoor air.',
      },
      {
        time: '5:00 PM - 9:00 PM',
        activity: 'Evening routine',
        recommendation: 'Limit outdoor exercise. If you must go out, consider a mask for sensitive family members.',
        why: 'Evening traffic can push AQI higher; masks provide approximately 90% particle filtration.',
        impact: 'An N95 mask reduces PM2.5 intake by approximately 90%.',
      }
    );
  } else if (bandIndex === 3) {
    // Unhealthy
    routines.push(
      {
        time: '6:00 AM - 8:00 AM',
        activity: 'Limited outdoor time',
        recommendation: 'Keep outdoor time brief. Wear an N95 mask. Avoid strenuous exercise outdoors.',
        why: 'Everyone may experience health effects at this AQI level.',
        impact: 'Reducing outdoor time from 4 to 1 hour cuts exposure by approximately 75%.',
      },
      {
        time: '8:00 AM - 6:00 PM',
        activity: 'Stay indoors',
        recommendation: 'Work from home if possible. Keep windows closed. Run air purifier on high.',
        why: 'Sealed indoor environments with filtration have significantly lower particle levels.',
        impact: 'Air purifiers can reduce indoor PM2.5 by approximately 70%.',
      },
      {
        time: '6:00 PM - 10:00 PM',
        activity: 'Evening indoor activities',
        recommendation: 'Stay indoors. Use damp mopping instead of sweeping to avoid re-suspending particles.',
        why: 'Sweeping can release settled particles back into the air.',
        impact: 'Damp mopping reduces re-suspended particles by approximately 50%.',
      }
    );
  } else if (bandIndex === 4) {
    // Very Unhealthy
    routines.push(
      {
        time: 'All day',
        activity: 'Avoid outdoor exposure',
        recommendation: 'Stay indoors with windows and doors sealed. Use air purifier continuously. Wear N95 mask if you must go outdoors.',
        why: 'Health alert: everyone may experience serious health effects at this AQI level.',
        impact: 'Staying indoors with purification reduces exposure by approximately 80-90%.',
      },
      {
        time: 'If going outdoors is unavoidable',
        activity: 'Essential trips only',
        recommendation: 'Keep trips as short as possible. N95 mask is essential. Avoid any physical exertion.',
        why: 'Deep breathing during exercise increases pollutant intake significantly.',
        impact: 'N95 mask provides approximately 90% filtration of PM2.5 particles.',
      }
    );
  } else {
    // Hazardous
    routines.push(
      {
        time: 'All day – Emergency',
        activity: 'Stay indoors',
        recommendation: 'Do NOT go outdoors. Seal all windows and doors. Run air purifier at maximum. If you experience breathing difficulty, seek medical help immediately.',
        why: 'Health warning of emergency conditions. All outdoor exertion must be avoided.',
        impact: 'Complete avoidance of outdoor exposure is the most effective measure.',
      },
      {
        time: 'If evacuation is needed',
        activity: 'Emergency measures',
        recommendation: 'Wear an N95 mask. Use a vehicle with recirculated air. Contact local authorities for guidance.',
        why: 'Hazardous AQI can cause severe health effects even with brief exposure.',
        impact: 'Vehicle cabin filtration with recirculation reduces in-car PM2.5 by approximately 60-80%.',
      }
    );
  }

  // Profile-specific adjustments
  if (profile?.householdMembers?.children && bandIndex >= 2) {
    routines.push({
      time: 'School hours',
      activity: 'Children\'s activities',
      recommendation: 'Request indoor recess at school. Pack an N95 mask sized for children. Avoid outdoor sports.',
      why: 'Children breathe faster relative to body weight, increasing pollutant intake per kg.',
      impact: 'Moving activities indoors can reduce children\'s exposure by approximately 60%.',
    });
  }

  if (profile?.householdMembers?.respiratorySensitive && bandIndex >= 1) {
    routines.push({
      time: 'Throughout the day',
      activity: 'Respiratory care',
      recommendation: 'Keep rescue medications accessible. Monitor symptoms closely. Consider using an air quality monitor indoors.',
      why: 'People with respiratory conditions may react at lower AQI levels than the general population.',
      impact: 'Early symptom management prevents approximately 40% of acute episodes.',
    });
  }

  return routines;
}

/**
 * Generate indoor improvement recommendations.
 * @param {number} bandIndex
 * @param {object} profile
 * @returns {Array<{title: string, description: string, why: string, costLevel: string, impact: string}>}
 */
function buildIndoorHacks(bandIndex, profile) {
  const hacks = [];
  const budgetLevel = profile?.budgetLevel ?? 'medium';

  // Always recommended
  hacks.push({
    title: 'Damp mopping',
    description: 'Use a damp mop instead of sweeping or dry dusting to prevent re-suspending settled particles.',
    why: 'Dry sweeping can increase indoor PM levels by 2-5x temporarily.',
    costLevel: 'low',
    impact: 'Reduces re-suspended indoor particles by approximately 50%.',
  });

  if (bandIndex >= 2) {
    hacks.push({
      title: 'Seal gaps around windows and doors',
      description: 'Use weatherstripping or towels to block gaps where outdoor air enters.',
      why: 'Infiltration through gaps is a major source of indoor pollution during high-AQI days.',
      costLevel: 'low',
      impact: 'Can reduce indoor PM2.5 infiltration by approximately 20-30%.',
    });
  }

  if (bandIndex >= 1 && budgetLevel !== 'low') {
    hacks.push({
      title: 'DIY air purifier',
      description: 'Attach a HEPA furnace filter to a box fan using tape. Run in the main living area.',
      why: 'Commercial-grade HEPA filters capture 99.97% of particles ≥0.3µm.',
      costLevel: 'low',
      impact: 'Can reduce indoor PM2.5 by approximately 40-60% in a single room.',
    });
  }

  if (budgetLevel === 'high' || (budgetLevel === 'medium' && bandIndex >= 3)) {
    hacks.push({
      title: 'HEPA air purifier',
      description: 'Invest in a certified HEPA air purifier sized for your room. Run continuously on high-AQI days.',
      why: 'Professional air purifiers are the most effective indoor filtration method.',
      costLevel: 'high',
      impact: 'Reduces indoor PM2.5 by approximately 70% in a properly sized room.',
    });
  }

  hacks.push({
    title: 'Indoor plants for air quality',
    description: 'Add air-purifying plants like snake plants, spider plants, or peace lilies to living spaces.',
    why: 'While not a substitute for filtration, plants can absorb some gaseous pollutants and improve humidity.',
    costLevel: 'low',
    impact: 'Modest improvement in indoor air quality; more effective for VOCs than particulates.',
  });

  if (profile?.homeType?.windowsFacingRoad) {
    hacks.push({
      title: 'Window management strategy',
      description: 'Keep road-facing windows closed. Open windows on the opposite side during low-traffic hours (10 PM - 6 AM).',
      why: 'Road-facing rooms have approximately 30-50% higher PM levels due to traffic emissions.',
      costLevel: 'low',
      impact: 'Reduces road-side pollutant ingress by approximately 30-50%.',
    });
  }

  return hacks;
}

/**
 * Generate sustainable alternative recommendations.
 * @param {number} bandIndex
 * @param {object} profile
 * @returns {Array<{current: string, alternative: string, benefit: string, co2Reduction: string, costLevel: string}>}
 */
function buildSustainableAlternatives(bandIndex, profile) {
  const alts = [];
  const commute = profile?.commuteMode ?? 'car';
  const fuel = profile?.cookingFuel ?? 'lpg';

  if (commute === 'car') {
    alts.push({
      current: 'Car commute',
      alternative: 'Public transport or carpooling',
      benefit: 'Reduces both your carbon footprint and local air pollution.',
      co2Reduction: 'Approximately 2,480 g CO₂ per day (round trip, 10 km each way)',
      costLevel: 'low',
    });

    if (bandIndex <= 1) {
      alts.push({
        current: 'Car commute',
        alternative: 'Cycling or walking (when AQI is Good/Moderate)',
        benefit: 'Zero emissions and health benefits from exercise.',
        co2Reduction: 'Approximately 3,840 g CO₂ per day',
        costLevel: 'low',
      });
    }
  }

  if (['lpg', 'piped_gas', 'biomass'].includes(fuel)) {
    alts.push({
      current: `${fuel.replace('_', ' ')} cooking`,
      alternative: 'Induction cooking',
      benefit: 'Eliminates indoor combustion pollutants (NO₂, CO) and reduces carbon footprint.',
      co2Reduction: `Approximately ${(COOKING_CO2_PER_DAY[fuel] || 2000) - 600} g CO₂ per day`,
      costLevel: 'medium',
    });
  }

  alts.push({
    current: 'Conventional cleaning products',
    alternative: 'Low-VOC or natural cleaning products',
    benefit: 'Reduces indoor volatile organic compounds that contribute to poor air quality.',
    co2Reduction: 'Minimal direct CO₂ impact, but significant VOC reduction indoors',
    costLevel: 'low',
  });

  alts.push({
    current: 'Disposable air filters',
    alternative: 'Washable/reusable HEPA filters',
    benefit: 'Reduces waste while maintaining air filtration effectiveness.',
    co2Reduction: 'Approximately 2-5 kg CO₂ per year from avoided manufacturing',
    costLevel: 'medium',
  });

  return alts;
}

/**
 * Generate community action recommendations.
 * @param {number} bandIndex
 * @returns {Array<{action: string, description: string, impact: string}>}
 */
function buildCommunityActions(bandIndex) {
  const actions = [
    {
      action: 'Report pollution sources',
      description: 'Use local government apps or helplines to report visible pollution sources like burning waste or industrial emissions.',
      impact: 'Community reporting has led to approximately 15-20% faster response times for pollution events.',
    },
    {
      action: 'Support clean air initiatives',
      description: 'Join or support local clean-air advocacy groups pushing for stricter emission standards.',
      impact: 'Collective advocacy has historically driven policy changes that reduce area-wide emissions by 10-30% over 5 years.',
    },
  ];

  if (bandIndex >= 2) {
    actions.push({
      action: 'Organize a community air quality monitoring network',
      description: 'Set up low-cost air quality sensors in your neighbourhood to identify pollution hotspots.',
      impact: 'Hyperlocal monitoring helps identify problem areas and supports evidence-based advocacy.',
    });
  }

  actions.push({
    action: 'Tree planting and green spaces',
    description: 'Participate in urban tree planting initiatives. Trees act as natural air filters.',
    impact: 'A mature tree can absorb approximately 22 kg of CO₂ per year and filter particulate matter.',
  });

  return actions;
}

/**
 * Generate a complete fallback plan when the LLM is unavailable.
 * @param {object} aqiData - AQI data from aqiService
 * @param {object} profile - User profile
 * @returns {{ dailyRoutine: Array, indoorHacks: Array, sustainableAlternatives: Array, communityActions: Array, impactExplanations: object }}
 */
export function generateFallbackPlan(aqiData, profile) {
  const aqi = aqiData?.current?.aqi ?? 0;
  const bandIndex = getBandIndex(aqi);
  const category = classifyAQI(aqi);

  const dailyRoutine = buildDailyRoutine(bandIndex, profile);
  const indoorHacks = buildIndoorHacks(bandIndex, profile);
  const sustainableAlternatives = buildSustainableAlternatives(bandIndex, profile);
  const communityActions = buildCommunityActions(bandIndex);

  return {
    dailyRoutine,
    indoorHacks,
    sustainableAlternatives,
    communityActions,
    impactExplanations: {
      exposureReduction: `Based on current AQI of ${aqi} (${category.label}), following these recommendations can reduce your PM2.5 exposure by approximately 30-80% depending on measures adopted. Estimates use standard indoor/outdoor ratios and filtration efficiencies from published research.`,
      co2Savings: `Transport and cooking changes can reduce daily CO₂ by approximately 1,000-3,000 g depending on current habits. Calculations use average emission factors: car (192 g/km), public transport (68 g/km), LPG cooking (~2,000 g/day), induction (~600 g/day).`,
      disclaimer: 'These are approximate estimates based on general research averages. Individual results may vary based on local conditions, specific equipment, and behaviour patterns.',
    },
  };
}

// Export internal builders for testing
export { buildDailyRoutine, buildIndoorHacks, buildSustainableAlternatives, buildCommunityActions, getBandIndex };

import { COOKING_CO2_PER_DAY } from '../config/constants.js';
