/**
 * Mining data definitions
 * Ores, rocks, enemies, and floor configurations
 */

// =============================================================
// ORE TYPES
// =============================================================

export enum OreType {
  STONE = 'stone',
  COPPER = 'copper',
  IRON = 'iron',
  GOLD = 'gold',
  IRIDIUM = 'iridium',
}

export interface OreData {
  id: OreType;
  name: string;
  displayName: string;
  hp: number;              // Hits to break
  dropItemId: string;      // Item dropped
  dropQuantity: { min: number; max: number };
  gemDropChance: number;   // 0-1 chance to drop gem
  color: number;           // Display color
  minFloor: number;        // First floor it appears
  maxFloor: number;        // Last floor it appears
  spawnWeight: number;     // Relative spawn chance
}

export const ORES: { [key in OreType]: OreData } = {
  [OreType.STONE]: {
    id: OreType.STONE,
    name: 'stone',
    displayName: 'Stone',
    hp: 2,
    dropItemId: 'ore_stone',
    dropQuantity: { min: 1, max: 3 },
    gemDropChance: 0.02,
    color: 0x808080,
    minFloor: 1,
    maxFloor: 20,
    spawnWeight: 50,
  },
  [OreType.COPPER]: {
    id: OreType.COPPER,
    name: 'copper',
    displayName: 'Copper Ore',
    hp: 3,
    dropItemId: 'ore_copper',
    dropQuantity: { min: 1, max: 2 },
    gemDropChance: 0.05,
    color: 0xb87333,
    minFloor: 1,
    maxFloor: 10,
    spawnWeight: 30,
  },
  [OreType.IRON]: {
    id: OreType.IRON,
    name: 'iron',
    displayName: 'Iron Ore',
    hp: 4,
    dropItemId: 'ore_iron',
    dropQuantity: { min: 1, max: 2 },
    gemDropChance: 0.08,
    color: 0xa19d94,
    minFloor: 6,
    maxFloor: 15,
    spawnWeight: 25,
  },
  [OreType.GOLD]: {
    id: OreType.GOLD,
    name: 'gold',
    displayName: 'Gold Ore',
    hp: 5,
    dropItemId: 'ore_gold',
    dropQuantity: { min: 1, max: 2 },
    gemDropChance: 0.12,
    color: 0xffd700,
    minFloor: 11,
    maxFloor: 20,
    spawnWeight: 15,
  },
  [OreType.IRIDIUM]: {
    id: OreType.IRIDIUM,
    name: 'iridium',
    displayName: 'Iridium Ore',
    hp: 8,
    dropItemId: 'ore_iridium',
    dropQuantity: { min: 1, max: 1 },
    gemDropChance: 0.20,
    color: 0x9400d3,
    minFloor: 16,
    maxFloor: 20,
    spawnWeight: 5,
  },
};

// =============================================================
// GEM TYPES
// =============================================================

export enum GemType {
  QUARTZ = 'quartz',
  AMETHYST = 'amethyst',
  TOPAZ = 'topaz',
  RUBY = 'ruby',
  EMERALD = 'emerald',
  DIAMOND = 'diamond',
}

export interface GemData {
  id: GemType;
  name: string;
  displayName: string;
  value: number;
  color: number;
  minFloor: number;
  rarity: number;  // Lower = more common
}

export const GEMS: { [key in GemType]: GemData } = {
  [GemType.QUARTZ]: {
    id: GemType.QUARTZ,
    name: 'quartz',
    displayName: 'Quartz',
    value: 25,
    color: 0xffffff,
    minFloor: 1,
    rarity: 1,
  },
  [GemType.AMETHYST]: {
    id: GemType.AMETHYST,
    name: 'amethyst',
    displayName: 'Amethyst',
    value: 100,
    color: 0x9966cc,
    minFloor: 3,
    rarity: 2,
  },
  [GemType.TOPAZ]: {
    id: GemType.TOPAZ,
    name: 'topaz',
    displayName: 'Topaz',
    value: 150,
    color: 0xffc87c,
    minFloor: 6,
    rarity: 3,
  },
  [GemType.RUBY]: {
    id: GemType.RUBY,
    name: 'ruby',
    displayName: 'Ruby',
    value: 250,
    color: 0xe0115f,
    minFloor: 10,
    rarity: 4,
  },
  [GemType.EMERALD]: {
    id: GemType.EMERALD,
    name: 'emerald',
    displayName: 'Emerald',
    value: 300,
    color: 0x50c878,
    minFloor: 14,
    rarity: 5,
  },
  [GemType.DIAMOND]: {
    id: GemType.DIAMOND,
    name: 'diamond',
    displayName: 'Diamond',
    value: 750,
    color: 0xb9f2ff,
    minFloor: 18,
    rarity: 8,
  },
};

// =============================================================
// ENEMY TYPES
// =============================================================

export enum EnemyType {
  SLIME = 'slime',
  BAT = 'bat',
  SHADOW = 'shadow',
}

export interface EnemyData {
  id: EnemyType;
  name: string;
  displayName: string;
  hp: number;
  damage: number;
  speed: number;           // Pixels per second
  knockback: number;       // Force applied on hit
  dropItemId: string;
  dropChance: number;      // 0-1
  xpValue: number;
  color: number;
  minFloor: number;
  maxFloor: number;
  spawnWeight: number;
  behavior: 'chase' | 'patrol' | 'ambush';
  isFlying: boolean;
}

export const ENEMIES: { [key in EnemyType]: EnemyData } = {
  [EnemyType.SLIME]: {
    id: EnemyType.SLIME,
    name: 'slime',
    displayName: 'Slime',
    hp: 20,
    damage: 5,
    speed: 40,
    knockback: 100,
    dropItemId: 'slime_jelly',
    dropChance: 0.5,
    xpValue: 5,
    color: 0x00ff00,
    minFloor: 1,
    maxFloor: 10,
    spawnWeight: 50,
    behavior: 'chase',
    isFlying: false,
  },
  [EnemyType.BAT]: {
    id: EnemyType.BAT,
    name: 'bat',
    displayName: 'Bat',
    hp: 15,
    damage: 8,
    speed: 80,
    knockback: 80,
    dropItemId: 'bat_wing',
    dropChance: 0.4,
    xpValue: 8,
    color: 0x4a0080,
    minFloor: 5,
    maxFloor: 15,
    spawnWeight: 35,
    behavior: 'patrol',
    isFlying: true,
  },
  [EnemyType.SHADOW]: {
    id: EnemyType.SHADOW,
    name: 'shadow',
    displayName: 'Shadow',
    hp: 40,
    damage: 15,
    speed: 60,
    knockback: 120,
    dropItemId: 'shadow_essence',
    dropChance: 0.6,
    xpValue: 15,
    color: 0x1a1a2e,
    minFloor: 10,
    maxFloor: 20,
    spawnWeight: 20,
    behavior: 'ambush',
    isFlying: false,
  },
};

// =============================================================
// FLOOR CONFIGURATION
// =============================================================

export interface FloorConfig {
  floorNumber: number;
  width: number;
  height: number;
  rockCount: { min: number; max: number };
  enemyCount: { min: number; max: number };
  ladderHidden: boolean;        // Ladder hidden under rock?
  availableOres: OreType[];
  availableEnemies: EnemyType[];
  difficulty: number;           // Multiplier for enemy stats
}

export const MINE_CONSTANTS = {
  FLOOR_WIDTH: 15,
  FLOOR_HEIGHT: 15,
  TILE_SIZE: 32,
  MAX_FLOOR: 20,
  ENTRANCE_FLOOR: 0,            // Floor 0 is entrance
  LADDER_SEARCH_ROCKS: 5,       // How many rocks to break to find ladder
};

/**
 * Get floor configuration for a specific floor
 */
export function getFloorConfig(floorNumber: number): FloorConfig {
  const clampedFloor = Math.max(1, Math.min(floorNumber, MINE_CONSTANTS.MAX_FLOOR));

  // Determine available ores based on floor
  const availableOres: OreType[] = [];
  for (const ore of Object.values(ORES)) {
    if (clampedFloor >= ore.minFloor && clampedFloor <= ore.maxFloor) {
      availableOres.push(ore.id);
    }
  }

  // Determine available enemies based on floor
  const availableEnemies: EnemyType[] = [];
  for (const enemy of Object.values(ENEMIES)) {
    if (clampedFloor >= enemy.minFloor && clampedFloor <= enemy.maxFloor) {
      availableEnemies.push(enemy.id);
    }
  }

  // Scale difficulty with floor
  const difficulty = 1 + (clampedFloor - 1) * 0.1;

  // More rocks and enemies on deeper floors
  const baseRocks = 15 + Math.floor(clampedFloor / 2);
  const baseEnemies = 2 + Math.floor(clampedFloor / 4);

  return {
    floorNumber: clampedFloor,
    width: MINE_CONSTANTS.FLOOR_WIDTH,
    height: MINE_CONSTANTS.FLOOR_HEIGHT,
    rockCount: { min: baseRocks, max: baseRocks + 10 },
    enemyCount: { min: baseEnemies, max: baseEnemies + 2 },
    ladderHidden: clampedFloor >= 5 && Math.random() < 0.3 + clampedFloor * 0.02,
    availableOres,
    availableEnemies,
    difficulty,
  };
}

// =============================================================
// HELPER FUNCTIONS
// =============================================================

/**
 * Get ore data by type
 */
export function getOreData(oreType: OreType): OreData {
  return ORES[oreType];
}

/**
 * Get enemy data by type
 */
export function getEnemyData(enemyType: EnemyType): EnemyData {
  return ENEMIES[enemyType];
}

/**
 * Get gem data by type
 */
export function getGemData(gemType: GemType): GemData {
  return GEMS[gemType];
}

/**
 * Get all ores available on a floor
 */
export function getOresForFloor(floorNumber: number): OreData[] {
  return Object.values(ORES).filter(
    ore => floorNumber >= ore.minFloor && floorNumber <= ore.maxFloor
  );
}

/**
 * Get all enemies available on a floor
 */
export function getEnemiesForFloor(floorNumber: number): EnemyData[] {
  return Object.values(ENEMIES).filter(
    enemy => floorNumber >= enemy.minFloor && floorNumber <= enemy.maxFloor
  );
}

/**
 * Get all gems available on a floor
 */
export function getGemsForFloor(floorNumber: number): GemData[] {
  return Object.values(GEMS).filter(gem => floorNumber >= gem.minFloor);
}

/**
 * Select random ore based on weights
 */
export function selectRandomOre(availableOres: OreType[]): OreType {
  const ores = availableOres.map(id => ORES[id]);
  const totalWeight = ores.reduce((sum, ore) => sum + ore.spawnWeight, 0);

  let random = Math.random() * totalWeight;
  for (const ore of ores) {
    random -= ore.spawnWeight;
    if (random <= 0) {
      return ore.id;
    }
  }

  return availableOres[0];
}

/**
 * Select random enemy based on weights
 */
export function selectRandomEnemy(availableEnemies: EnemyType[]): EnemyType {
  const enemies = availableEnemies.map(id => ENEMIES[id]);
  const totalWeight = enemies.reduce((sum, enemy) => sum + enemy.spawnWeight, 0);

  let random = Math.random() * totalWeight;
  for (const enemy of enemies) {
    random -= enemy.spawnWeight;
    if (random <= 0) {
      return enemy.id;
    }
  }

  return availableEnemies[0];
}

/**
 * Select random gem based on floor and rarity
 */
export function selectRandomGem(floorNumber: number): GemType | null {
  const availableGems = getGemsForFloor(floorNumber);
  if (availableGems.length === 0) return null;

  // Inverse rarity weighting (lower rarity = higher weight)
  const totalWeight = availableGems.reduce((sum, gem) => sum + (10 - gem.rarity), 0);

  let random = Math.random() * totalWeight;
  for (const gem of availableGems) {
    random -= (10 - gem.rarity);
    if (random <= 0) {
      return gem.id;
    }
  }

  return availableGems[0].id;
}

/**
 * Calculate drop quantity within range
 */
export function calculateDropQuantity(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
