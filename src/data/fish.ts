import { MapId } from './maps';
import { Season } from '../systems/TimeSystem';

/**
 * Time of day when fish can be caught
 */
export enum TimeOfDay {
  ANY = 'any',
  MORNING = 'morning',     // 6:00 - 12:00
  AFTERNOON = 'afternoon', // 12:00 - 18:00
  EVENING = 'evening',     // 18:00 - 22:00
  NIGHT = 'night',         // 22:00 - 6:00
}

/**
 * Fish rarity tiers
 */
export enum FishRarity {
  COMMON = 'common',
  UNCOMMON = 'uncommon',
  RARE = 'rare',
  LEGENDARY = 'legendary',
}

/**
 * Fish quality based on minigame performance
 */
export enum FishQuality {
  NORMAL = 'normal',
  SILVER = 'silver',
  GOLD = 'gold',
  IRIDIUM = 'iridium',
}

/**
 * Quality multipliers for fish price
 */
export const FISH_QUALITY_MULTIPLIERS: Record<FishQuality, number> = {
  [FishQuality.NORMAL]: 1.0,
  [FishQuality.SILVER]: 1.25,
  [FishQuality.GOLD]: 1.5,
  [FishQuality.IRIDIUM]: 2.0,
};

/**
 * Fish data interface
 */
export interface FishData {
  id: string;
  name: string;
  description: string;
  locations: MapId[];           // Which maps this fish can be found
  seasons: Season[];            // Which seasons
  timeOfDay: TimeOfDay[];       // What times of day
  difficulty: number;           // 1-10, affects minigame
  basePrice: number;            // Base sell price
  minSize: number;              // Minimum size in cm
  maxSize: number;              // Maximum size in cm
  rarity: FishRarity;
  icon?: string;                // Asset key for icon
}

/**
 * Fish IDs for type safety
 */
export const FISH_IDS = {
  // Common (All Regions)
  SARDINE: 'sardine',
  ANCHOVY: 'anchovy',
  CARP: 'carp',
  CATFISH: 'catfish',

  // Village River
  TROUT: 'trout',
  BASS: 'bass',
  SALMON: 'salmon',

  // Shelly Island
  TROPICAL_FISH: 'tropical_fish',
  CLOWNFISH: 'clownfish',
  PUFFERFISH: 'pufferfish',
  RED_SNAPPER: 'red_snapper',

  // Snowman Kingdom
  ICE_FISH: 'ice_fish',
  GLACIER_FISH: 'glacier_fish',
  FROST_CARP: 'frost_carp',

  // Underwater Kingdom
  DEEP_SEA_FISH: 'deep_sea_fish',
  ANGLERFISH: 'anglerfish',
  JELLYFISH: 'jellyfish',

  // Legendary
  LEGEND_FISH: 'legend_fish',
  OCEAN_KING: 'ocean_king',
  ICE_LEGEND: 'ice_legend',
} as const;

export type FishId = typeof FISH_IDS[keyof typeof FISH_IDS];

/**
 * All fish definitions
 */
export const FISH: Record<string, FishData> = {
  // ============================================================
  // COMMON FISH - Available in multiple regions
  // ============================================================
  [FISH_IDS.SARDINE]: {
    id: FISH_IDS.SARDINE,
    name: 'Sardine',
    description: 'A small, silvery fish that travels in schools. Great for beginners.',
    locations: [MapId.VILLAGE, MapId.SHELLY_ISLAND, MapId.NEXDO_CITY],
    seasons: [Season.SPRING, Season.SUMMER, Season.AUTUMN, Season.WINTER],
    timeOfDay: [TimeOfDay.ANY],
    difficulty: 1,
    basePrice: 40,
    minSize: 8,
    maxSize: 15,
    rarity: FishRarity.COMMON,
  },

  [FISH_IDS.ANCHOVY]: {
    id: FISH_IDS.ANCHOVY,
    name: 'Anchovy',
    description: 'A tiny fish with a strong flavor. Popular in cooking.',
    locations: [MapId.VILLAGE, MapId.SHELLY_ISLAND, MapId.NEXDO_CITY],
    seasons: [Season.SPRING, Season.AUTUMN],
    timeOfDay: [TimeOfDay.MORNING, TimeOfDay.AFTERNOON],
    difficulty: 1,
    basePrice: 30,
    minSize: 5,
    maxSize: 12,
    rarity: FishRarity.COMMON,
  },

  [FISH_IDS.CARP]: {
    id: FISH_IDS.CARP,
    name: 'Carp',
    description: 'A common freshwater fish. Hardy and adaptable.',
    locations: [MapId.VILLAGE, MapId.NEXDO_CITY, MapId.MISTY_JUNGLE],
    seasons: [Season.SPRING, Season.SUMMER, Season.AUTUMN, Season.WINTER],
    timeOfDay: [TimeOfDay.ANY],
    difficulty: 2,
    basePrice: 50,
    minSize: 20,
    maxSize: 45,
    rarity: FishRarity.COMMON,
  },

  [FISH_IDS.CATFISH]: {
    id: FISH_IDS.CATFISH,
    name: 'Catfish',
    description: 'A bottom-dwelling fish with distinctive whiskers.',
    locations: [MapId.VILLAGE, MapId.NEXDO_CITY, MapId.MISTY_JUNGLE],
    seasons: [Season.SPRING, Season.SUMMER, Season.AUTUMN],
    timeOfDay: [TimeOfDay.EVENING, TimeOfDay.NIGHT],
    difficulty: 3,
    basePrice: 80,
    minSize: 25,
    maxSize: 60,
    rarity: FishRarity.COMMON,
  },

  // ============================================================
  // VILLAGE RIVER FISH
  // ============================================================
  [FISH_IDS.TROUT]: {
    id: FISH_IDS.TROUT,
    name: 'Trout',
    description: 'A beautiful freshwater fish with speckled skin.',
    locations: [MapId.VILLAGE],
    seasons: [Season.SPRING, Season.SUMMER],
    timeOfDay: [TimeOfDay.MORNING, TimeOfDay.EVENING],
    difficulty: 3,
    basePrice: 100,
    minSize: 20,
    maxSize: 50,
    rarity: FishRarity.UNCOMMON,
  },

  [FISH_IDS.BASS]: {
    id: FISH_IDS.BASS,
    name: 'Bass',
    description: 'A popular game fish known for its fighting spirit.',
    locations: [MapId.VILLAGE],
    seasons: [Season.SUMMER, Season.AUTUMN],
    timeOfDay: [TimeOfDay.AFTERNOON, TimeOfDay.EVENING],
    difficulty: 4,
    basePrice: 120,
    minSize: 25,
    maxSize: 55,
    rarity: FishRarity.UNCOMMON,
  },

  [FISH_IDS.SALMON]: {
    id: FISH_IDS.SALMON,
    name: 'Salmon',
    description: 'A powerful fish that swims upstream to spawn.',
    locations: [MapId.VILLAGE],
    seasons: [Season.AUTUMN],
    timeOfDay: [TimeOfDay.ANY],
    difficulty: 5,
    basePrice: 150,
    minSize: 40,
    maxSize: 80,
    rarity: FishRarity.RARE,
  },

  // ============================================================
  // SHELLY ISLAND FISH
  // ============================================================
  [FISH_IDS.TROPICAL_FISH]: {
    id: FISH_IDS.TROPICAL_FISH,
    name: 'Tropical Fish',
    description: 'A brightly colored fish from warm waters.',
    locations: [MapId.SHELLY_ISLAND],
    seasons: [Season.SPRING, Season.SUMMER],
    timeOfDay: [TimeOfDay.ANY],
    difficulty: 2,
    basePrice: 70,
    minSize: 8,
    maxSize: 20,
    rarity: FishRarity.COMMON,
  },

  [FISH_IDS.CLOWNFISH]: {
    id: FISH_IDS.CLOWNFISH,
    name: 'Clownfish',
    description: 'An orange fish with white stripes. Lives among anemones.',
    locations: [MapId.SHELLY_ISLAND, MapId.UNDERWATER_KINGDOM],
    seasons: [Season.SPRING, Season.SUMMER, Season.AUTUMN],
    timeOfDay: [TimeOfDay.MORNING, TimeOfDay.AFTERNOON],
    difficulty: 3,
    basePrice: 90,
    minSize: 6,
    maxSize: 15,
    rarity: FishRarity.UNCOMMON,
  },

  [FISH_IDS.PUFFERFISH]: {
    id: FISH_IDS.PUFFERFISH,
    name: 'Pufferfish',
    description: 'A spiky fish that inflates when threatened. Handle with care!',
    locations: [MapId.SHELLY_ISLAND],
    seasons: [Season.SUMMER],
    timeOfDay: [TimeOfDay.AFTERNOON, TimeOfDay.EVENING],
    difficulty: 5,
    basePrice: 200,
    minSize: 15,
    maxSize: 35,
    rarity: FishRarity.RARE,
  },

  [FISH_IDS.RED_SNAPPER]: {
    id: FISH_IDS.RED_SNAPPER,
    name: 'Red Snapper',
    description: 'A prized fish with beautiful red scales.',
    locations: [MapId.SHELLY_ISLAND],
    seasons: [Season.SUMMER, Season.AUTUMN],
    timeOfDay: [TimeOfDay.EVENING, TimeOfDay.NIGHT],
    difficulty: 4,
    basePrice: 130,
    minSize: 30,
    maxSize: 70,
    rarity: FishRarity.UNCOMMON,
  },

  // ============================================================
  // SNOWMAN KINGDOM FISH
  // ============================================================
  [FISH_IDS.ICE_FISH]: {
    id: FISH_IDS.ICE_FISH,
    name: 'Ice Fish',
    description: 'A translucent fish adapted to freezing waters.',
    locations: [MapId.SNOWMAN_KINGDOM],
    seasons: [Season.WINTER],
    timeOfDay: [TimeOfDay.ANY],
    difficulty: 4,
    basePrice: 140,
    minSize: 15,
    maxSize: 35,
    rarity: FishRarity.UNCOMMON,
  },

  [FISH_IDS.GLACIER_FISH]: {
    id: FISH_IDS.GLACIER_FISH,
    name: 'Glacier Fish',
    description: 'An ancient fish found only in glacial waters.',
    locations: [MapId.SNOWMAN_KINGDOM],
    seasons: [Season.WINTER],
    timeOfDay: [TimeOfDay.MORNING, TimeOfDay.NIGHT],
    difficulty: 6,
    basePrice: 250,
    minSize: 40,
    maxSize: 90,
    rarity: FishRarity.RARE,
  },

  [FISH_IDS.FROST_CARP]: {
    id: FISH_IDS.FROST_CARP,
    name: 'Frost Carp',
    description: 'A hardy carp that thrives in icy conditions.',
    locations: [MapId.SNOWMAN_KINGDOM],
    seasons: [Season.AUTUMN, Season.WINTER],
    timeOfDay: [TimeOfDay.AFTERNOON, TimeOfDay.EVENING],
    difficulty: 3,
    basePrice: 90,
    minSize: 20,
    maxSize: 45,
    rarity: FishRarity.COMMON,
  },

  // ============================================================
  // UNDERWATER KINGDOM FISH
  // ============================================================
  [FISH_IDS.DEEP_SEA_FISH]: {
    id: FISH_IDS.DEEP_SEA_FISH,
    name: 'Deep Sea Fish',
    description: 'A mysterious fish from the ocean depths.',
    locations: [MapId.UNDERWATER_KINGDOM],
    seasons: [Season.SPRING, Season.SUMMER, Season.AUTUMN, Season.WINTER],
    timeOfDay: [TimeOfDay.ANY],
    difficulty: 5,
    basePrice: 180,
    minSize: 30,
    maxSize: 70,
    rarity: FishRarity.UNCOMMON,
  },

  [FISH_IDS.ANGLERFISH]: {
    id: FISH_IDS.ANGLERFISH,
    name: 'Anglerfish',
    description: 'A terrifying deep-sea predator with a glowing lure.',
    locations: [MapId.UNDERWATER_KINGDOM],
    seasons: [Season.AUTUMN, Season.WINTER],
    timeOfDay: [TimeOfDay.NIGHT],
    difficulty: 7,
    basePrice: 300,
    minSize: 25,
    maxSize: 60,
    rarity: FishRarity.RARE,
  },

  [FISH_IDS.JELLYFISH]: {
    id: FISH_IDS.JELLYFISH,
    name: 'Jellyfish',
    description: 'A graceful, translucent creature that drifts through the sea.',
    locations: [MapId.UNDERWATER_KINGDOM, MapId.SHELLY_ISLAND],
    seasons: [Season.SUMMER, Season.AUTUMN],
    timeOfDay: [TimeOfDay.EVENING, TimeOfDay.NIGHT],
    difficulty: 4,
    basePrice: 150,
    minSize: 10,
    maxSize: 40,
    rarity: FishRarity.UNCOMMON,
  },

  // ============================================================
  // LEGENDARY FISH - One per region
  // ============================================================
  [FISH_IDS.LEGEND_FISH]: {
    id: FISH_IDS.LEGEND_FISH,
    name: 'Legend Fish',
    description: 'A mythical fish spoken of only in ancient tales. Said to grant wisdom to those who catch it.',
    locations: [MapId.VILLAGE],
    seasons: [Season.SPRING],
    timeOfDay: [TimeOfDay.MORNING],
    difficulty: 10,
    basePrice: 5000,
    minSize: 80,
    maxSize: 150,
    rarity: FishRarity.LEGENDARY,
  },

  [FISH_IDS.OCEAN_KING]: {
    id: FISH_IDS.OCEAN_KING,
    name: 'Ocean King',
    description: 'The legendary ruler of the seas. Its scales shimmer with all colors of the rainbow.',
    locations: [MapId.SHELLY_ISLAND],
    seasons: [Season.SUMMER],
    timeOfDay: [TimeOfDay.EVENING],
    difficulty: 10,
    basePrice: 5000,
    minSize: 100,
    maxSize: 200,
    rarity: FishRarity.LEGENDARY,
  },

  [FISH_IDS.ICE_LEGEND]: {
    id: FISH_IDS.ICE_LEGEND,
    name: 'Ice Legend',
    description: 'A crystalline fish that has lived for thousands of years in the frozen depths.',
    locations: [MapId.SNOWMAN_KINGDOM],
    seasons: [Season.WINTER],
    timeOfDay: [TimeOfDay.NIGHT],
    difficulty: 10,
    basePrice: 5000,
    minSize: 90,
    maxSize: 180,
    rarity: FishRarity.LEGENDARY,
  },
};

/**
 * Helper functions
 */

/**
 * Get fish data by ID
 */
export function getFishData(fishId: string): FishData | undefined {
  return FISH[fishId];
}

/**
 * Get all fish available in a specific location
 */
export function getFishByLocation(mapId: MapId): FishData[] {
  return Object.values(FISH).filter(fish => fish.locations.includes(mapId));
}

/**
 * Get all fish available in a location during a specific season
 */
export function getFishByLocationAndSeason(mapId: MapId, season: Season): FishData[] {
  return Object.values(FISH).filter(
    fish => fish.locations.includes(mapId) && fish.seasons.includes(season)
  );
}

/**
 * Get all fish that can be caught at a specific time
 */
export function getFishByTime(hour: number): FishData[] {
  const timeOfDay = getTimeOfDay(hour);
  return Object.values(FISH).filter(
    fish => fish.timeOfDay.includes(TimeOfDay.ANY) || fish.timeOfDay.includes(timeOfDay)
  );
}

/**
 * Get time of day enum from hour
 */
export function getTimeOfDay(hour: number): TimeOfDay {
  if (hour >= 6 && hour < 12) return TimeOfDay.MORNING;
  if (hour >= 12 && hour < 18) return TimeOfDay.AFTERNOON;
  if (hour >= 18 && hour < 22) return TimeOfDay.EVENING;
  return TimeOfDay.NIGHT;
}

/**
 * Get all available fish for a specific location, season, and time
 */
export function getAvailableFish(mapId: MapId, season: Season, hour: number): FishData[] {
  const timeOfDay = getTimeOfDay(hour);
  return Object.values(FISH).filter(
    fish =>
      fish.locations.includes(mapId) &&
      fish.seasons.includes(season) &&
      (fish.timeOfDay.includes(TimeOfDay.ANY) || fish.timeOfDay.includes(timeOfDay))
  );
}

/**
 * Get all fish of a specific rarity
 */
export function getFishByRarity(rarity: FishRarity): FishData[] {
  return Object.values(FISH).filter(fish => fish.rarity === rarity);
}

/**
 * Get all legendary fish
 */
export function getLegendaryFish(): FishData[] {
  return getFishByRarity(FishRarity.LEGENDARY);
}

/**
 * Calculate fish price based on size and quality
 */
export function calculateFishPrice(fish: FishData, size: number, quality: FishQuality): number {
  // Base price
  let price = fish.basePrice;

  // Size bonus: larger fish are worth more
  const sizeRange = fish.maxSize - fish.minSize;
  const sizePercent = (size - fish.minSize) / sizeRange;
  const sizeMultiplier = 0.8 + sizePercent * 0.4; // 0.8x to 1.2x based on size

  // Quality multiplier
  const qualityMultiplier = FISH_QUALITY_MULTIPLIERS[quality];

  return Math.floor(price * sizeMultiplier * qualityMultiplier);
}

/**
 * Generate a random size for a fish
 */
export function generateFishSize(fish: FishData): number {
  // Weighted towards average size
  const range = fish.maxSize - fish.minSize;
  const random = (Math.random() + Math.random() + Math.random()) / 3; // Bell curve
  return Math.floor(fish.minSize + range * random);
}

/**
 * Determine fish quality based on minigame performance
 * @param performancePercent 0-1, how well the player performed
 */
export function determineFishQuality(performancePercent: number): FishQuality {
  if (performancePercent >= 0.95) return FishQuality.IRIDIUM;
  if (performancePercent >= 0.8) return FishQuality.GOLD;
  if (performancePercent >= 0.6) return FishQuality.SILVER;
  return FishQuality.NORMAL;
}
