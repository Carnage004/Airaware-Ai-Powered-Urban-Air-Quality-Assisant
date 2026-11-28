/**
 * @file Centralized UI strings for i18n readiness.
 * @module constants/strings
 */

export const STRINGS = {
  APP_NAME: 'AirAware',
  TAGLINE: 'Your personal air quality assistant',
  DISCLAIMER:
    'This is general guidance, not medical advice. For high-risk groups at hazardous AQI levels, please consult a healthcare professional.',
  DISCLAIMER_HAZARDOUS:
    'HAZARDOUS air quality detected. If you belong to a sensitive group (children, elderly, respiratory conditions), please consult a healthcare professional immediately.',

  // Skip link
  SKIP_TO_CONTENT: 'Skip to main content',

  // Header
  HEADER_ALT: 'AirAware leaf icon',

  // Location Search
  SEARCH_LABEL: 'Search for a city',
  SEARCH_PLACEHOLDER: 'Enter a city name…',
  SEARCH_HINT: 'Type at least 2 characters to search for cities',
  USE_MY_LOCATION: 'Use my location',
  SEARCHING: 'Searching…',
  NO_RESULTS: 'No cities found. Try a different search term.',
  GEOLOCATION_DENIED:
    'Location access was denied. Please search for your city manually.',
  GEOLOCATION_UNAVAILABLE: 'Geolocation is not available in your browser.',
  GEOLOCATION_ERROR: 'Could not determine your location. Please try again.',
  LOCATION_RESULTS_LABEL: 'City search results',

  // AQI Dashboard
  AQI_TITLE: 'Current Air Quality',
  AQI_VALUE_LABEL: 'Air Quality Index',
  DOMINANT_POLLUTANT: 'Dominant pollutant',
  POLLUTANTS_TITLE: 'Pollutant Levels',
  FORECAST_TITLE: 'Hourly Forecast',
  BEST_HOUR: 'Best hour',
  WORST_HOUR: 'Worst hour',
  AQI_LOADING: 'Loading air quality data…',
  AQI_UNIT: 'µg/m³',

  // Profile Form
  PROFILE_TITLE: 'Your Profile',
  PROFILE_SUBTITLE: 'Help us personalize your air quality recommendations. All fields are optional.',
  HOUSEHOLD_LEGEND: 'Household Members',
  HOUSEHOLD_HINT: 'Select all that apply to your household',
  HAS_CHILDREN: 'Children (under 12)',
  HAS_ELDERLY: 'Elderly (65+)',
  HAS_RESPIRATORY: 'Respiratory sensitive',
  COMMUTE_LEGEND: 'Commute Mode',
  COMMUTE_HINT: 'How do you typically get around?',
  COMMUTE_CAR: 'Car',
  COMMUTE_PUBLIC: 'Public transit',
  COMMUTE_BIKE: 'Bicycle',
  COMMUTE_WALK: 'Walking',
  COMMUTE_WFH: 'Work from home',
  HOME_TYPE_LEGEND: 'Home Type',
  HOME_TYPE_HINT: 'What type of home do you live in?',
  HOME_APARTMENT: 'Apartment',
  HOME_HOUSE: 'House',
  HOME_STUDIO: 'Studio',
  HAS_AIR_PURIFIER: 'Has air purifier',
  HAS_PLANTS: 'Has indoor plants',
  COOKING_LEGEND: 'Primary Cooking Fuel',
  COOKING_HINT: 'What do you primarily cook with?',
  COOKING_GAS: 'Gas/LPG',
  COOKING_ELECTRIC: 'Electric/Induction',
  COOKING_BIOMASS: 'Biomass/Wood',
  COOKING_NONE: 'Minimal cooking',
  ACTIVITY_LEGEND: 'Outdoor Activity Level',
  ACTIVITY_HINT: 'How much time do you spend outdoors?',
  ACTIVITY_HIGH: 'High (2+ hours/day)',
  ACTIVITY_MODERATE: 'Moderate (1-2 hours/day)',
  ACTIVITY_LOW: 'Low (less than 1 hour/day)',
  ACTIVITY_MINIMAL: 'Minimal (mostly indoors)',
  BUDGET_LEGEND: 'Budget for Improvements',
  BUDGET_HINT: 'How much can you invest in air quality improvements?',
  BUDGET_LOW: 'Low (free/minimal cost)',
  BUDGET_MEDIUM: 'Medium (some investment)',
  BUDGET_HIGH: 'High (willing to invest)',
  GENERATE_PLAN: 'Generate My Plan',
  RESET_FORM: 'Reset',

  // Plan View
  PLAN_TITLE: 'Your Personalized Plan',
  PLAN_LOADING: 'Generating your personalized plan…',
  PLAN_ERROR: 'Failed to generate plan. Please try again.',
  PLAN_RETRY: 'Retry',
  PLAN_FALLBACK_NOTICE:
    'This plan was generated using general recommendations. Connect to the AI service for more personalized advice.',
  SECTION_DAILY_ROUTINE: 'Daily Routine Adjustments',
  SECTION_INDOOR: 'Indoor Air Quality Hacks',
  SECTION_SUSTAINABLE: 'Sustainable Alternatives',
  SECTION_COMMUNITY: 'Community Actions',
  WHY_IT_HELPS: 'Why this helps',
  ESTIMATED_IMPACT: 'Estimated impact',

  // Impact Summary
  IMPACT_TITLE: 'Your Impact Summary',
  IMPACT_BEFORE: 'Before',
  IMPACT_AFTER: 'After (estimated)',
  IMPACT_EXPOSURE: 'Daily Exposure Reduction',
  IMPACT_CO2: 'CO₂ Reduction',
  IMPACT_APPROXIMATE: '(approximate)',
  IMPACT_METHODOLOGY: 'How are these numbers calculated?',
  IMPACT_METHODOLOGY_TEXT:
    'These estimates are based on published research on indoor/outdoor air quality ratios, transportation emissions factors, and behavioral exposure models. All numbers are approximate and intended for educational purposes only.',

  // Chat Panel
  CHAT_TITLE: 'Ask AirAware',
  CHAT_PLACEHOLDER: 'Ask about air quality…',
  CHAT_SEND: 'Send',
  CHAT_OPEN: 'Open chat assistant',
  CHAT_CLOSE: 'Close chat',
  CHAT_TYPING: 'AirAware is thinking…',
  CHAT_UNAVAILABLE:
    'The chat assistant is currently unavailable. Please try again later or use the form above for personalized recommendations.',
  CHAT_NEW_MESSAGE: 'New message from AirAware',

  // Error Boundary
  ERROR_TITLE: 'Something went wrong',
  ERROR_MESSAGE:
    'An unexpected error occurred. Please try refreshing the page.',
  ERROR_RETRY: 'Try Again',

  // Loading
  LOADING: 'Loading…',

  // Footer
  COPYRIGHT: '© 2024 AirAware. Educational project — not medical advice.',
  FOOTER_ABOUT: 'About',
  FOOTER_PRIVACY: 'Privacy',
  FOOTER_ACCESSIBILITY: 'Accessibility',

  // General
  EXPAND: 'Expand',
  COLLAPSE: 'Collapse',
};
