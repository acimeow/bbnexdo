/**
 * Season definitions for the game
 * 6 seasons with unique characteristics
 */

/**
 * Season enum
 */
export enum Season {
  SPRING = 'Spring',
  SUMMER = 'Summer',
  AUTUMN = 'Autumn',
  WINTER = 'Winter',
  MYSTIC = 'Mystic',
  DREAM = 'Dream',
}

/**
 * Weather types that can occur
 */
export enum WeatherType {
  SUNNY = 'sunny',
  CLOUDY = 'cloudy',
  RAINY = 'rainy',
  STORMY = 'stormy',
  SNOWY = 'snowy',
  FOGGY = 'foggy',
}

/**
 * Weather weights for determining daily weather
 */
export interface WeatherWeights {
  [WeatherType.SUNNY]: number;
  [WeatherType.CLOUDY]: number;
  [WeatherType.RAINY]: number;
  [WeatherType.STORMY]: number;
  [WeatherType.SNOWY]: number;
  [WeatherType.FOGGY]: number;
}

/**
 * Season data structure
 */
export interface SeasonData {
  id: Season;
  name: string;
  displayName: string;
  description: string;
  crops: string[];           // Valid crop IDs for this season
  weatherWeights: WeatherWeights;
  ambientColor: number;      // Tint for lighting (0xRRGGBB)
  music: string;             // Background music key
  icon: string;              // Icon/emoji for display
  color: string;             // Display color (hex string)
}

/**
 * All season definitions
 */
export const SEASONS: { [key in Season]: SeasonData } = {
  [Season.SPRING]: {
    id: Season.SPRING,
    name: 'spring',
    displayName: 'Spring',
    description: 'A time of new beginnings. Flowers bloom and crops grow quickly.',
    crops: ['seed_parsnip', 'seed_potato', 'seed_cauliflower'],
    weatherWeights: {
      [WeatherType.SUNNY]: 40,
      [WeatherType.CLOUDY]: 25,
      [WeatherType.RAINY]: 25,
      [WeatherType.STORMY]: 8,
      [WeatherType.SNOWY]: 0,
      [WeatherType.FOGGY]: 2,
    },
    ambientColor: 0xfff8dc,  // Light warm yellow
    music: 'spring_theme',
    icon: '🌸',
    color: '#90ee90',
  },

  [Season.SUMMER]: {
    id: Season.SUMMER,
    name: 'summer',
    displayName: 'Summer',
    description: 'Hot days and warm nights. Perfect for growing juicy fruits.',
    crops: ['seed_melon', 'seed_tomato', 'seed_blueberry'],
    weatherWeights: {
      [WeatherType.SUNNY]: 55,
      [WeatherType.CLOUDY]: 15,
      [WeatherType.RAINY]: 15,
      [WeatherType.STORMY]: 12,
      [WeatherType.SNOWY]: 0,
      [WeatherType.FOGGY]: 3,
    },
    ambientColor: 0xfffacd,  // Warm golden
    music: 'summer_theme',
    icon: '☀️',
    color: '#ffd700',
  },

  [Season.AUTUMN]: {
    id: Season.AUTUMN,
    name: 'autumn',
    displayName: 'Autumn',
    description: 'Leaves turn golden and harvests are bountiful.',
    crops: ['seed_pumpkin', 'seed_corn'],
    weatherWeights: {
      [WeatherType.SUNNY]: 30,
      [WeatherType.CLOUDY]: 30,
      [WeatherType.RAINY]: 25,
      [WeatherType.STORMY]: 5,
      [WeatherType.SNOWY]: 0,
      [WeatherType.FOGGY]: 10,
    },
    ambientColor: 0xffe4b5,  // Warm orange tint
    music: 'autumn_theme',
    icon: '🍂',
    color: '#ff8c00',
  },

  [Season.WINTER]: {
    id: Season.WINTER,
    name: 'winter',
    displayName: 'Winter',
    description: 'Snow blankets the land. A peaceful time for reflection.',
    crops: [],  // No outdoor crops in winter
    weatherWeights: {
      [WeatherType.SUNNY]: 20,
      [WeatherType.CLOUDY]: 25,
      [WeatherType.RAINY]: 5,
      [WeatherType.STORMY]: 5,
      [WeatherType.SNOWY]: 40,
      [WeatherType.FOGGY]: 5,
    },
    ambientColor: 0xe6f3ff,  // Cool blue tint
    music: 'winter_theme',
    icon: '❄️',
    color: '#87ceeb',
  },

  [Season.MYSTIC]: {
    id: Season.MYSTIC,
    name: 'mystic',
    displayName: 'Mystic',
    description: 'A magical season where the veil between worlds grows thin.',
    crops: ['seed_mystic_flower', 'seed_starfruit'],  // Special crops
    weatherWeights: {
      [WeatherType.SUNNY]: 15,
      [WeatherType.CLOUDY]: 20,
      [WeatherType.RAINY]: 10,
      [WeatherType.STORMY]: 10,
      [WeatherType.SNOWY]: 5,
      [WeatherType.FOGGY]: 40,  // Lots of mysterious fog
    },
    ambientColor: 0xe6e6fa,  // Purple tint
    music: 'mystic_theme',
    icon: '✨',
    color: '#9370db',
  },

  [Season.DREAM]: {
    id: Season.DREAM,
    name: 'dream',
    displayName: 'Dream',
    description: 'Reality bends in this ethereal season of wonder.',
    crops: ['seed_dream_berry', 'seed_rainbow_fruit'],  // Special crops
    weatherWeights: {
      [WeatherType.SUNNY]: 35,
      [WeatherType.CLOUDY]: 25,
      [WeatherType.RAINY]: 15,
      [WeatherType.STORMY]: 5,
      [WeatherType.SNOWY]: 5,
      [WeatherType.FOGGY]: 15,
    },
    ambientColor: 0xfff0f5,  // Pink tint
    music: 'dream_theme',
    icon: '🌙',
    color: '#ff69b4',
  },
};

/**
 * Day of week names
 */
export const DAYS_OF_WEEK = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const;

export type DayOfWeek = typeof DAYS_OF_WEEK[number];

/**
 * Time of day periods
 */
export enum TimeOfDay {
  DAWN = 'Dawn',        // 5 AM - 8 AM
  MORNING = 'Morning',  // 8 AM - 12 PM
  AFTERNOON = 'Afternoon', // 12 PM - 5 PM
  EVENING = 'Evening',  // 5 PM - 8 PM
  NIGHT = 'Night',      // 8 PM - 12 AM
  MIDNIGHT = 'Midnight', // 12 AM - 5 AM
}

/**
 * Time period definitions (start hour inclusive)
 */
export const TIME_PERIODS: { [key in TimeOfDay]: { start: number; end: number } } = {
  [TimeOfDay.DAWN]: { start: 5, end: 8 },
  [TimeOfDay.MORNING]: { start: 8, end: 12 },
  [TimeOfDay.AFTERNOON]: { start: 12, end: 17 },
  [TimeOfDay.EVENING]: { start: 17, end: 20 },
  [TimeOfDay.NIGHT]: { start: 20, end: 24 },
  [TimeOfDay.MIDNIGHT]: { start: 0, end: 5 },
};

// ============================================================
// Helper Functions
// ============================================================

/**
 * Get season data by ID
 */
export function getSeasonData(season: Season): SeasonData {
  return SEASONS[season];
}

/**
 * Get all seasons
 */
export function getAllSeasons(): SeasonData[] {
  return Object.values(SEASONS);
}

/**
 * Get seasons in order
 */
export function getSeasonsInOrder(): Season[] {
  return [
    Season.SPRING,
    Season.SUMMER,
    Season.AUTUMN,
    Season.WINTER,
    Season.MYSTIC,
    Season.DREAM,
  ];
}

/**
 * Get next season
 */
export function getNextSeason(current: Season): Season {
  const seasons = getSeasonsInOrder();
  const currentIndex = seasons.indexOf(current);
  return seasons[(currentIndex + 1) % seasons.length];
}

/**
 * Get previous season
 */
export function getPreviousSeason(current: Season): Season {
  const seasons = getSeasonsInOrder();
  const currentIndex = seasons.indexOf(current);
  return seasons[(currentIndex - 1 + seasons.length) % seasons.length];
}

/**
 * Check if a crop can be planted in a season
 */
export function canPlantCrop(cropId: string, season: Season): boolean {
  const seasonData = getSeasonData(season);
  return seasonData.crops.includes(cropId);
}

/**
 * Get crops available in a season
 */
export function getSeasonCrops(season: Season): string[] {
  return getSeasonData(season).crops;
}

/**
 * Get day of week from day number (1-indexed, week starts Monday)
 */
export function getDayOfWeek(day: number): DayOfWeek {
  return DAYS_OF_WEEK[(day - 1) % 7];
}

/**
 * Get day of week index (0-6, Monday = 0)
 */
export function getDayOfWeekIndex(day: number): number {
  return (day - 1) % 7;
}

/**
 * Get time of day from hour
 */
export function getTimeOfDay(hour: number): TimeOfDay {
  // Handle hour wraparound
  const normalizedHour = hour % 24;

  if (normalizedHour >= 5 && normalizedHour < 8) return TimeOfDay.DAWN;
  if (normalizedHour >= 8 && normalizedHour < 12) return TimeOfDay.MORNING;
  if (normalizedHour >= 12 && normalizedHour < 17) return TimeOfDay.AFTERNOON;
  if (normalizedHour >= 17 && normalizedHour < 20) return TimeOfDay.EVENING;
  if (normalizedHour >= 20 && normalizedHour < 24) return TimeOfDay.NIGHT;
  return TimeOfDay.MIDNIGHT;
}

/**
 * Check if hour is within a time period
 */
export function isTimeInPeriod(hour: number, period: TimeOfDay): boolean {
  const { start, end } = TIME_PERIODS[period];

  // Handle midnight crossover
  if (period === TimeOfDay.MIDNIGHT) {
    return hour >= 0 && hour < 5;
  }

  return hour >= start && hour < end;
}

/**
 * Get random weather for a season based on weights
 */
export function getRandomWeather(season: Season): WeatherType {
  const seasonData = getSeasonData(season);
  const weights = seasonData.weatherWeights;

  // Calculate total weight
  const totalWeight = Object.values(weights).reduce((sum, w) => sum + w, 0);

  // Generate random number
  let random = Math.random() * totalWeight;

  // Find weather type
  for (const [weather, weight] of Object.entries(weights)) {
    random -= weight;
    if (random <= 0) {
      return weather as WeatherType;
    }
  }

  // Fallback to sunny
  return WeatherType.SUNNY;
}

/**
 * Get weather display name
 */
export function getWeatherDisplayName(weather: WeatherType): string {
  const names: { [key in WeatherType]: string } = {
    [WeatherType.SUNNY]: 'Sunny',
    [WeatherType.CLOUDY]: 'Cloudy',
    [WeatherType.RAINY]: 'Rainy',
    [WeatherType.STORMY]: 'Stormy',
    [WeatherType.SNOWY]: 'Snowy',
    [WeatherType.FOGGY]: 'Foggy',
  };
  return names[weather];
}

/**
 * Get weather icon
 */
export function getWeatherIcon(weather: WeatherType): string {
  const icons: { [key in WeatherType]: string } = {
    [WeatherType.SUNNY]: '☀️',
    [WeatherType.CLOUDY]: '☁️',
    [WeatherType.RAINY]: '🌧️',
    [WeatherType.STORMY]: '⛈️',
    [WeatherType.SNOWY]: '🌨️',
    [WeatherType.FOGGY]: '🌫️',
  };
  return icons[weather];
}
