import { MapId } from './maps';
import { FishId, FISH_IDS } from './fish';

/**
 * Fishing spot types
 */
export enum FishingSpotType {
  RIVER = 'river',
  POND = 'pond',
  LAKE = 'lake',
  OCEAN = 'ocean',
  BEACH = 'beach',
  PIER = 'pier',
  TIDE_POOL = 'tide_pool',
  FROZEN_LAKE = 'frozen_lake',
  DEEP_SEA = 'deep_sea',
}

/**
 * Fishing spot data interface
 */
export interface FishingSpotData {
  id: string;
  name: string;
  mapId: MapId;
  type: FishingSpotType;
  x: number;        // Tile X
  y: number;        // Tile Y
  width: number;    // Spot width in tiles
  height: number;   // Spot height in tiles
  fishPool: FishId[]; // Fish available at this spot (in addition to region fish)
  exclusiveFish?: FishId[]; // Fish ONLY found at this spot
  biteTimeMin: number; // Minimum wait time in ms
  biteTimeMax: number; // Maximum wait time in ms
  ambience?: string; // Sound effect key
  description?: string;
}

/**
 * Fishing spot IDs for type safety
 */
export const FISHING_SPOT_IDS = {
  // Village
  VILLAGE_RIVER_NORTH: 'village_river_north',
  VILLAGE_RIVER_SOUTH: 'village_river_south',
  VILLAGE_POND: 'village_pond',

  // Shelly Island
  SHELLY_BEACH_WEST: 'shelly_beach_west',
  SHELLY_BEACH_EAST: 'shelly_beach_east',
  SHELLY_PIER: 'shelly_pier',
  SHELLY_TIDE_POOL: 'shelly_tide_pool',
  SHELLY_DEEP_WATER: 'shelly_deep_water',

  // Snowman Kingdom
  SNOWMAN_FROZEN_LAKE: 'snowman_frozen_lake',
  SNOWMAN_ICE_HOLE: 'snowman_ice_hole',

  // Underwater Kingdom
  UNDERWATER_CORAL_REEF: 'underwater_coral_reef',
  UNDERWATER_DEEP_TRENCH: 'underwater_deep_trench',
  UNDERWATER_KELP_FOREST: 'underwater_kelp_forest',

  // Nexdo City
  CITY_CANAL: 'city_canal',
} as const;

export type FishingSpotId = typeof FISHING_SPOT_IDS[keyof typeof FISHING_SPOT_IDS];

/**
 * All fishing spots in the game
 */
export const FISHING_SPOTS: Record<string, FishingSpotData> = {
  // ============================================================
  // VILLAGE - River and pond fishing
  // ============================================================
  [FISHING_SPOT_IDS.VILLAGE_RIVER_NORTH]: {
    id: FISHING_SPOT_IDS.VILLAGE_RIVER_NORTH,
    name: 'Village River (North)',
    mapId: MapId.VILLAGE,
    type: FishingSpotType.RIVER,
    x: 2,
    y: 12,
    width: 3,
    height: 5,
    fishPool: [
      FISH_IDS.SARDINE,
      FISH_IDS.CARP,
      FISH_IDS.TROUT,
      FISH_IDS.BASS,
    ],
    exclusiveFish: [FISH_IDS.LEGEND_FISH], // Legendary only here
    biteTimeMin: 2000,
    biteTimeMax: 8000,
    ambience: 'river_ambience',
    description: 'A peaceful stretch of the village river. Legend says a mythical fish lives here.',
  },

  [FISHING_SPOT_IDS.VILLAGE_RIVER_SOUTH]: {
    id: FISHING_SPOT_IDS.VILLAGE_RIVER_SOUTH,
    name: 'Village River (South)',
    mapId: MapId.VILLAGE,
    type: FishingSpotType.RIVER,
    x: 2,
    y: 20,
    width: 3,
    height: 5,
    fishPool: [
      FISH_IDS.SARDINE,
      FISH_IDS.ANCHOVY,
      FISH_IDS.CARP,
      FISH_IDS.CATFISH,
    ],
    biteTimeMin: 1500,
    biteTimeMax: 6000,
    ambience: 'river_ambience',
    description: 'The river flows gently here. Good for catching common fish.',
  },

  [FISHING_SPOT_IDS.VILLAGE_POND]: {
    id: FISHING_SPOT_IDS.VILLAGE_POND,
    name: 'Village Pond',
    mapId: MapId.VILLAGE,
    type: FishingSpotType.POND,
    x: 22,
    y: 22,
    width: 4,
    height: 4,
    fishPool: [
      FISH_IDS.CARP,
      FISH_IDS.CATFISH,
      FISH_IDS.SALMON,
    ],
    biteTimeMin: 3000,
    biteTimeMax: 10000,
    ambience: 'pond_ambience',
    description: 'A quiet pond near the village. Salmon visit during autumn.',
  },

  // ============================================================
  // SHELLY ISLAND - Beach and ocean fishing
  // ============================================================
  [FISHING_SPOT_IDS.SHELLY_BEACH_WEST]: {
    id: FISHING_SPOT_IDS.SHELLY_BEACH_WEST,
    name: 'West Beach',
    mapId: MapId.SHELLY_ISLAND,
    type: FishingSpotType.BEACH,
    x: 3,
    y: 25,
    width: 8,
    height: 3,
    fishPool: [
      FISH_IDS.SARDINE,
      FISH_IDS.ANCHOVY,
      FISH_IDS.TROPICAL_FISH,
      FISH_IDS.CLOWNFISH,
    ],
    biteTimeMin: 1500,
    biteTimeMax: 5000,
    ambience: 'ocean_waves',
    description: 'Sandy beach with gentle waves. Perfect for beginners.',
  },

  [FISHING_SPOT_IDS.SHELLY_BEACH_EAST]: {
    id: FISHING_SPOT_IDS.SHELLY_BEACH_EAST,
    name: 'East Beach',
    mapId: MapId.SHELLY_ISLAND,
    type: FishingSpotType.BEACH,
    x: 28,
    y: 25,
    width: 8,
    height: 3,
    fishPool: [
      FISH_IDS.TROPICAL_FISH,
      FISH_IDS.CLOWNFISH,
      FISH_IDS.RED_SNAPPER,
    ],
    biteTimeMin: 2000,
    biteTimeMax: 6000,
    ambience: 'ocean_waves',
    description: 'A rocky section of beach. Red Snapper like to hide here.',
  },

  [FISHING_SPOT_IDS.SHELLY_PIER]: {
    id: FISHING_SPOT_IDS.SHELLY_PIER,
    name: "Dalring's Pier",
    mapId: MapId.SHELLY_ISLAND,
    type: FishingSpotType.PIER,
    x: 18,
    y: 28,
    width: 4,
    height: 2,
    fishPool: [
      FISH_IDS.RED_SNAPPER,
      FISH_IDS.PUFFERFISH,
      FISH_IDS.JELLYFISH,
    ],
    exclusiveFish: [FISH_IDS.OCEAN_KING], // Legendary only here
    biteTimeMin: 3000,
    biteTimeMax: 10000,
    ambience: 'pier_ambience',
    description: 'A wooden pier extending into deep water. The Ocean King is said to visit at sunset.',
  },

  [FISHING_SPOT_IDS.SHELLY_TIDE_POOL]: {
    id: FISHING_SPOT_IDS.SHELLY_TIDE_POOL,
    name: 'Tide Pools',
    mapId: MapId.SHELLY_ISLAND,
    type: FishingSpotType.TIDE_POOL,
    x: 35,
    y: 18,
    width: 3,
    height: 3,
    fishPool: [
      FISH_IDS.CLOWNFISH,
      FISH_IDS.TROPICAL_FISH,
    ],
    biteTimeMin: 1000,
    biteTimeMax: 4000,
    ambience: 'tide_pool_ambience',
    description: 'Small pools left by the tide. Home to colorful small fish.',
  },

  [FISHING_SPOT_IDS.SHELLY_DEEP_WATER]: {
    id: FISHING_SPOT_IDS.SHELLY_DEEP_WATER,
    name: 'Deep Water',
    mapId: MapId.SHELLY_ISLAND,
    type: FishingSpotType.OCEAN,
    x: 18,
    y: 2,
    width: 4,
    height: 3,
    fishPool: [
      FISH_IDS.PUFFERFISH,
      FISH_IDS.RED_SNAPPER,
      FISH_IDS.JELLYFISH,
    ],
    biteTimeMin: 4000,
    biteTimeMax: 12000,
    ambience: 'deep_ocean',
    description: 'The water is dark and deep here. Rare fish lurk below.',
  },

  // ============================================================
  // SNOWMAN KINGDOM - Ice fishing
  // ============================================================
  [FISHING_SPOT_IDS.SNOWMAN_FROZEN_LAKE]: {
    id: FISHING_SPOT_IDS.SNOWMAN_FROZEN_LAKE,
    name: 'Frozen Lake',
    mapId: MapId.SNOWMAN_KINGDOM,
    type: FishingSpotType.FROZEN_LAKE,
    x: 15,
    y: 20,
    width: 10,
    height: 8,
    fishPool: [
      FISH_IDS.ICE_FISH,
      FISH_IDS.FROST_CARP,
      FISH_IDS.GLACIER_FISH,
    ],
    biteTimeMin: 4000,
    biteTimeMax: 12000,
    ambience: 'ice_wind',
    description: 'A vast frozen lake. You can see fish moving beneath the ice.',
  },

  [FISHING_SPOT_IDS.SNOWMAN_ICE_HOLE]: {
    id: FISHING_SPOT_IDS.SNOWMAN_ICE_HOLE,
    name: 'Ancient Ice Hole',
    mapId: MapId.SNOWMAN_KINGDOM,
    type: FishingSpotType.FROZEN_LAKE,
    x: 8,
    y: 10,
    width: 2,
    height: 2,
    fishPool: [
      FISH_IDS.GLACIER_FISH,
    ],
    exclusiveFish: [FISH_IDS.ICE_LEGEND], // Legendary only here
    biteTimeMin: 6000,
    biteTimeMax: 15000,
    ambience: 'ice_cracking',
    description: 'A mystical hole in the ice. Said to lead to an ancient underwater cavern.',
  },

  // ============================================================
  // UNDERWATER KINGDOM - Deep sea fishing
  // ============================================================
  [FISHING_SPOT_IDS.UNDERWATER_CORAL_REEF]: {
    id: FISHING_SPOT_IDS.UNDERWATER_CORAL_REEF,
    name: 'Coral Reef',
    mapId: MapId.UNDERWATER_KINGDOM,
    type: FishingSpotType.DEEP_SEA,
    x: 10,
    y: 15,
    width: 8,
    height: 6,
    fishPool: [
      FISH_IDS.CLOWNFISH,
      FISH_IDS.TROPICAL_FISH,
      FISH_IDS.DEEP_SEA_FISH,
    ],
    biteTimeMin: 2000,
    biteTimeMax: 6000,
    ambience: 'underwater_bubbles',
    description: 'A vibrant coral reef teeming with colorful fish.',
  },

  [FISHING_SPOT_IDS.UNDERWATER_DEEP_TRENCH]: {
    id: FISHING_SPOT_IDS.UNDERWATER_DEEP_TRENCH,
    name: 'Deep Trench',
    mapId: MapId.UNDERWATER_KINGDOM,
    type: FishingSpotType.DEEP_SEA,
    x: 25,
    y: 8,
    width: 4,
    height: 10,
    fishPool: [
      FISH_IDS.DEEP_SEA_FISH,
      FISH_IDS.ANGLERFISH,
    ],
    biteTimeMin: 5000,
    biteTimeMax: 15000,
    ambience: 'deep_rumble',
    description: 'A dark trench descending into the abyss. Home to terrifying creatures.',
  },

  [FISHING_SPOT_IDS.UNDERWATER_KELP_FOREST]: {
    id: FISHING_SPOT_IDS.UNDERWATER_KELP_FOREST,
    name: 'Kelp Forest',
    mapId: MapId.UNDERWATER_KINGDOM,
    type: FishingSpotType.DEEP_SEA,
    x: 5,
    y: 25,
    width: 6,
    height: 8,
    fishPool: [
      FISH_IDS.JELLYFISH,
      FISH_IDS.DEEP_SEA_FISH,
      FISH_IDS.CLOWNFISH,
    ],
    biteTimeMin: 3000,
    biteTimeMax: 8000,
    ambience: 'kelp_swaying',
    description: 'Towering kelp creates a maze-like underwater forest.',
  },

  // ============================================================
  // NEXDO CITY - Urban fishing
  // ============================================================
  [FISHING_SPOT_IDS.CITY_CANAL]: {
    id: FISHING_SPOT_IDS.CITY_CANAL,
    name: 'City Canal',
    mapId: MapId.NEXDO_CITY,
    type: FishingSpotType.RIVER,
    x: 20,
    y: 40,
    width: 10,
    height: 3,
    fishPool: [
      FISH_IDS.SARDINE,
      FISH_IDS.ANCHOVY,
      FISH_IDS.CARP,
      FISH_IDS.CATFISH,
    ],
    biteTimeMin: 2000,
    biteTimeMax: 7000,
    ambience: 'city_water',
    description: 'A canal running through the city. Surprisingly good fishing!',
  },
};

/**
 * Helper functions
 */

/**
 * Get fishing spot by ID
 */
export function getFishingSpot(spotId: string): FishingSpotData | undefined {
  return FISHING_SPOTS[spotId];
}

/**
 * Get all fishing spots in a specific map
 */
export function getFishingSpotsInMap(mapId: MapId): FishingSpotData[] {
  return Object.values(FISHING_SPOTS).filter(spot => spot.mapId === mapId);
}

/**
 * Get fishing spots by type
 */
export function getFishingSpotsByType(type: FishingSpotType): FishingSpotData[] {
  return Object.values(FISHING_SPOTS).filter(spot => spot.type === type);
}

/**
 * Check if a tile position is within a fishing spot
 */
export function getFishingSpotAtPosition(mapId: MapId, tileX: number, tileY: number): FishingSpotData | undefined {
  return Object.values(FISHING_SPOTS).find(
    spot =>
      spot.mapId === mapId &&
      tileX >= spot.x &&
      tileX < spot.x + spot.width &&
      tileY >= spot.y &&
      tileY < spot.y + spot.height
  );
}

/**
 * Check if player is near a fishing spot (within 1 tile)
 */
export function getNearbyFishingSpot(mapId: MapId, tileX: number, tileY: number): FishingSpotData | undefined {
  return Object.values(FISHING_SPOTS).find(spot => {
    if (spot.mapId !== mapId) return false;

    // Check if player is adjacent to the spot
    const inX = tileX >= spot.x - 1 && tileX < spot.x + spot.width + 1;
    const inY = tileY >= spot.y - 1 && tileY < spot.y + spot.height + 1;

    return inX && inY;
  });
}

/**
 * Get all fish available at a specific fishing spot
 */
export function getFishAtSpot(spotId: string): FishId[] {
  const spot = FISHING_SPOTS[spotId];
  if (!spot) return [];

  const allFish = [...spot.fishPool];
  if (spot.exclusiveFish) {
    allFish.push(...spot.exclusiveFish);
  }

  return allFish;
}

/**
 * Check if a spot has legendary fish
 */
export function spotHasLegendary(spotId: string): boolean {
  const spot = FISHING_SPOTS[spotId];
  return spot?.exclusiveFish !== undefined && spot.exclusiveFish.length > 0;
}
