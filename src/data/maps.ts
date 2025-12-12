import { Direction } from '../entities/Player';

// Map IDs
export enum MapId {
  VILLAGE = 'village',
  NEXDO_CITY = 'nexdo_city',
  SHELLY_ISLAND = 'shelly_island',
  MISTY_JUNGLE = 'misty_jungle',
  SNOWMAN_KINGDOM = 'snowman_kingdom',
  UNDERWATER_KINGDOM = 'underwater_kingdom',
  MINE = 'mine',

  // Interiors
  NEXDO_CITY_GENERAL_STORE = 'nexdo_city_general_store',
  SHELLY_ISLAND_DALRING_HUT = 'shelly_island_dalring_hut',
  MISTY_JUNGLE_TREEHOUSE = 'misty_jungle_treehouse',
  SNOWMAN_KINGDOM_ICE_PALACE = 'snowman_kingdom_ice_palace',
  UNDERWATER_KINGDOM_CORAL_PALACE = 'underwater_kingdom_coral_palace',
}

// Spawn Point IDs
export enum SpawnPointId {
  DEFAULT = 'default',
  NORTH = 'north',
  SOUTH = 'south',
  EAST = 'east',
  WEST = 'west',
  MINE_ENTRANCE = 'mine_entrance',
  FROM_CITY = 'from_city',
  FROM_VILLAGE = 'from_village',
  FROM_ISLAND = 'from_island',
  FROM_JUNGLE = 'from_jungle',
  FROM_SNOWMAN = 'from_snowman',
  FROM_UNDERWATER = 'from_underwater',
}

// Transition Types
export enum TransitionType {
  WALK = 'walk',        // Automatic on overlap
  DOOR = 'door',        // Requires E key
  FAST_TRAVEL = 'fast_travel', // Special unlockable points
}

// Spawn Point Interface
export interface SpawnPoint {
  id: SpawnPointId;
  x: number;  // Tile X coordinate
  y: number;  // Tile Y coordinate
  direction?: Direction; // Optional: face player in specific direction
}

// Transition Zone Data
export interface TransitionZoneData {
  x: number;      // Tile X coordinate
  y: number;      // Tile Y coordinate
  width: number;  // Width in tiles
  height: number; // Height in tiles
  targetMapId: MapId;
  targetSpawnId: SpawnPointId;
  type: TransitionType;
  label?: string; // For DOOR type: "Enter Pierre's Shop"
}

// Farmable Area Data
export interface FarmableAreaData {
  startX: number;
  startY: number;
  width: number;
  height: number;
}

// Special Object Data
export interface SpecialObjectData {
  type: 'shipping_bin' | 'well' | 'npc' | 'sign' | 'mine_entrance';
  x: number; // Tile X
  y: number; // Tile Y
  id?: string; // Optional identifier
  data?: any; // Type-specific data
}

// Obstacle Pattern
export interface ObstaclePattern {
  type: 'border' | 'rectangle' | 'line' | 'custom';
  tileIndex: number; // Which tile to use (1 = fence)
  params?: any; // Pattern-specific parameters
}

// Map Data Interface
export interface MapData {
  id: MapId;
  name: string;
  displayName: string; // For UI
  width: number;       // Map width in tiles
  height: number;      // Map height in tiles
  tileSize: number;    // Usually 32

  // Visual settings
  groundTileIndex: number; // Base ground tile (0 = grass)
  music?: string;          // Audio key for background music
  ambience?: string;       // Audio key for ambient sounds

  // Layout definition
  obstacles: ObstaclePattern[];
  spawnPoints: SpawnPoint[];
  transitionZones: TransitionZoneData[];
  farmableAreas?: FarmableAreaData[];
  specialObjects?: SpecialObjectData[];

  // Progression
  unlocked: boolean;         // Initially unlocked?
  unlockCondition?: string;  // Story flag or condition
}

// All Map Definitions
export const MAPS: { [key in MapId]: MapData } = {
  // ============================================================
  // VILLAGE - Starting area with farm
  // ============================================================
  [MapId.VILLAGE]: {
    id: MapId.VILLAGE,
    name: 'village',
    displayName: 'Nexdo Village',
    width: 30,
    height: 30,
    tileSize: 32,
    groundTileIndex: 0,
    unlocked: true, // Starting area

    obstacles: [
      // Border fence
      { type: 'border', tileIndex: 1 },

      // Small house in upper area
      { type: 'rectangle', tileIndex: 1, params: { x: 10, y: 5, width: 5, height: 4 } },

      // Shop building
      { type: 'rectangle', tileIndex: 1, params: { x: 18, y: 8, width: 6, height: 5 } },

      // Decorative obstacles
      { type: 'rectangle', tileIndex: 1, params: { x: 5, y: 10, width: 2, height: 2 } },

      // ===== WATER/FISHING AREAS =====
      // River (runs along left side) - North section
      { type: 'rectangle', tileIndex: 5, params: { x: 2, y: 12, width: 3, height: 5 } },
      // River - South section
      { type: 'rectangle', tileIndex: 5, params: { x: 2, y: 20, width: 3, height: 5 } },
      // Pond (near shipping bin area)
      { type: 'rectangle', tileIndex: 5, params: { x: 22, y: 22, width: 4, height: 4 } },
    ],

    spawnPoints: [
      { id: SpawnPointId.DEFAULT, x: 15, y: 20, direction: 'down' },
      { id: SpawnPointId.FROM_CITY, x: 28, y: 15, direction: 'left' },
      { id: SpawnPointId.MINE_ENTRANCE, x: 12, y: 10, direction: 'up' }, // Below the mine house
    ],

    transitionZones: [
      // Walk transition to Nexdo City (east exit)
      {
        x: 29, y: 14, width: 1, height: 3,
        targetMapId: MapId.NEXDO_CITY,
        targetSpawnId: SpawnPointId.FROM_VILLAGE,
        type: TransitionType.WALK,
      },

      // Door transition to Mine (below house)
      {
        x: 12, y: 9, width: 1, height: 1,
        targetMapId: MapId.MINE,
        targetSpawnId: SpawnPointId.DEFAULT,
        type: TransitionType.DOOR,
        label: 'Enter Mine',
      },
    ],

    farmableAreas: [
      { startX: 8, startY: 18, width: 8, height: 8 },
    ],

    specialObjects: [
      { type: 'shipping_bin', x: 17, y: 20 },
    ],
  },

  // ============================================================
  // NEXDO_CITY - Modern bustling city
  // ============================================================
  [MapId.NEXDO_CITY]: {
    id: MapId.NEXDO_CITY,
    name: 'nexdo_city',
    displayName: 'Nexdo City',
    width: 50,
    height: 50,
    tileSize: 32,
    groundTileIndex: 2, // City pavement
    unlocked: true,
    music: 'city_theme',

    obstacles: [
      // Border fence
      { type: 'border', tileIndex: 1 },

      // ===== SHOPPING DISTRICT (TOP) =====
      // Shop 1 (left)
      { type: 'rectangle', tileIndex: 3, params: { x: 8, y: 5, width: 8, height: 6 } },
      // Shop 2 (center)
      { type: 'rectangle', tileIndex: 3, params: { x: 20, y: 5, width: 10, height: 6 } },
      // Shop 3 (right)
      { type: 'rectangle', tileIndex: 3, params: { x: 34, y: 5, width: 8, height: 6 } },

      // ===== ENTERTAINMENT QUARTER (LEFT) =====
      // Game Center (large building)
      { type: 'rectangle', tileIndex: 3, params: { x: 4, y: 15, width: 10, height: 12 } },
      // Sports area (small building)
      { type: 'rectangle', tileIndex: 3, params: { x: 4, y: 30, width: 8, height: 6 } },

      // ===== CURIOSITY CORNER (RIGHT) =====
      // Weird Shop
      { type: 'rectangle', tileIndex: 3, params: { x: 38, y: 15, width: 8, height: 7 } },
      // Public Aquarium (large)
      { type: 'rectangle', tileIndex: 3, params: { x: 36, y: 25, width: 10, height: 10 } },

      // ===== CENTRAL PLAZA (CENTER) =====
      // Fountain (decorative obstacle)
      { type: 'rectangle', tileIndex: 5, params: { x: 23, y: 22, width: 4, height: 4 } },

      // Plaza benches (small obstacles around fountain)
      { type: 'custom', tileIndex: 1, params: {
        tiles: [
          { x: 20, y: 24 }, { x: 29, y: 24 }, // Side benches
          { x: 25, y: 20 }, { x: 25, y: 27 }, // Top/bottom benches
        ]
      }},

      // ===== APARTMENTS (SCATTERED) =====
      // Catbbi's Apartment (top-right of center)
      { type: 'rectangle', tileIndex: 3, params: { x: 28, y: 14, width: 6, height: 6 } },
      // MyngMyng's Apartment (left of center)
      { type: 'rectangle', tileIndex: 3, params: { x: 16, y: 18, width: 6, height: 6 } },
      // Samhani's Apartment (right of center, with aquarium decorations)
      { type: 'rectangle', tileIndex: 3, params: { x: 32, y: 36, width: 6, height: 6 } },

      // ===== TRAIN STATION (BOTTOM) =====
      // Main station building
      { type: 'rectangle', tileIndex: 3, params: { x: 18, y: 42, width: 14, height: 6 } },
      // Platform edge
      { type: 'line', tileIndex: 1, params: { x1: 16, y1: 41, x2: 33, y2: 41 } },

      // Street lamps (decorative obstacles)
      { type: 'custom', tileIndex: 1, params: {
        tiles: [
          { x: 6, y: 12 }, { x: 15, y: 12 }, { x: 35, y: 12 }, { x: 44, y: 12 },
          { x: 10, y: 28 }, { x: 20, y: 28 }, { x: 30, y: 28 }, { x: 40, y: 28 },
        ]
      }},
    ],

    spawnPoints: [
      { id: SpawnPointId.DEFAULT, x: 25, y: 40, direction: 'up' }, // Center bottom
      { id: SpawnPointId.FROM_VILLAGE, x: 2, y: 25, direction: 'right' }, // West entrance
      { id: SpawnPointId.FROM_ISLAND, x: 47, y: 25, direction: 'left' }, // East entrance
      { id: SpawnPointId.NORTH, x: 25, y: 2, direction: 'down' }, // Shopping district
      { id: SpawnPointId.SOUTH, x: 25, y: 45, direction: 'up' }, // Train station
    ],

    transitionZones: [
      // Walk transition back to Village (west exit)
      {
        x: 0, y: 24, width: 1, height: 3,
        targetMapId: MapId.VILLAGE,
        targetSpawnId: SpawnPointId.FROM_CITY,
        type: TransitionType.WALK,
      },

      // Walk transition to Shelly Island (east exit)
      {
        x: 49, y: 24, width: 1, height: 3,
        targetMapId: MapId.SHELLY_ISLAND,
        targetSpawnId: SpawnPointId.FROM_CITY,
        type: TransitionType.WALK,
      },

      // Door to Jungle Portal (in Game Center)
      {
        x: 9, y: 27, width: 1, height: 1,
        targetMapId: MapId.MISTY_JUNGLE,
        targetSpawnId: SpawnPointId.DEFAULT,
        type: TransitionType.DOOR,
        label: 'Jungle Portal',
      },

      // Door to Train Platform (at Train Station)
      {
        x: 25, y: 48, width: 1, height: 1,
        targetMapId: MapId.SNOWMAN_KINGDOM,
        targetSpawnId: SpawnPointId.DEFAULT,
        type: TransitionType.DOOR,
        label: 'Train to Snowman Kingdom',
      },

      // Doors to shops and buildings
      { x: 12, y: 11, width: 1, height: 1, targetMapId: MapId.NEXDO_CITY_GENERAL_STORE, targetSpawnId: SpawnPointId.DEFAULT, type: TransitionType.DOOR, label: 'General Store' },
      { x: 25, y: 11, width: 1, height: 1, targetMapId: MapId.NEXDO_CITY, targetSpawnId: SpawnPointId.DEFAULT, type: TransitionType.DOOR, label: 'Clothing Shop' },
      { x: 38, y: 11, width: 1, height: 1, targetMapId: MapId.NEXDO_CITY, targetSpawnId: SpawnPointId.DEFAULT, type: TransitionType.DOOR, label: 'Tech Store' },
      { x: 9, y: 15, width: 1, height: 1, targetMapId: MapId.NEXDO_CITY, targetSpawnId: SpawnPointId.DEFAULT, type: TransitionType.DOOR, label: 'Game Center' },
      { x: 8, y: 30, width: 1, height: 1, targetMapId: MapId.NEXDO_CITY, targetSpawnId: SpawnPointId.DEFAULT, type: TransitionType.DOOR, label: 'Sports Complex' },
      { x: 42, y: 22, width: 1, height: 1, targetMapId: MapId.NEXDO_CITY, targetSpawnId: SpawnPointId.DEFAULT, type: TransitionType.DOOR, label: 'Weird Shop' },
      { x: 41, y: 35, width: 1, height: 1, targetMapId: MapId.NEXDO_CITY, targetSpawnId: SpawnPointId.DEFAULT, type: TransitionType.DOOR, label: 'Aquarium' },
      { x: 31, y: 20, width: 1, height: 1, targetMapId: MapId.NEXDO_CITY, targetSpawnId: SpawnPointId.DEFAULT, type: TransitionType.DOOR, label: "Catbbi's Home" },
      { x: 19, y: 24, width: 1, height: 1, targetMapId: MapId.NEXDO_CITY, targetSpawnId: SpawnPointId.DEFAULT, type: TransitionType.DOOR, label: "MyngMyng's Home" },
      { x: 35, y: 42, width: 1, height: 1, targetMapId: MapId.NEXDO_CITY, targetSpawnId: SpawnPointId.DEFAULT, type: TransitionType.DOOR, label: "Samhani's Home" },
      { x: 25, y: 42, width: 1, height: 1, targetMapId: MapId.NEXDO_CITY, targetSpawnId: SpawnPointId.DEFAULT, type: TransitionType.DOOR, label: 'Train Station' },
    ],

    specialObjects: [
      { type: 'sign', x: 25, y: 38, data: { text: 'Welcome to Nexdo City!' } },
      { type: 'sign', x: 25, y: 21, data: { text: 'Central Plaza' } },
      { type: 'sign', x: 15, y: 8, data: { text: 'Shopping District' } },
      { type: 'npc', x: 24, y: 25, id: 'catbbi', data: { name: 'Catbbi', dialogue: 'Everything must be organized!' } },
      { type: 'npc', x: 26, y: 25, id: 'myngmyng', data: { name: 'MyngMyng', dialogue: 'Let\'s have some fun!' } },
      { type: 'npc', x: 40, y: 30, id: 'samhani', data: { name: 'Samhani', dialogue: 'Check out my aquarium!' } },
    ],
  },

  // ============================================================
  // SHELLY_ISLAND - Peaceful beach paradise
  // ============================================================
  [MapId.SHELLY_ISLAND]: {
    id: MapId.SHELLY_ISLAND,
    name: 'shelly_island',
    displayName: 'Shelly Island',
    width: 40,
    height: 35,
    tileSize: 32,
    groundTileIndex: 4, // Sand
    unlocked: true,
    music: 'beach_theme',
    ambience: 'ocean_waves',

    obstacles: [
      // Border (water on edges)
      { type: 'border', tileIndex: 5 },

      // ===== BEACH (BOTTOM) =====
      // Tide pools (water obstacles scattered on beach)
      { type: 'custom', tileIndex: 5, params: {
        tiles: [
          { x: 8, y: 30 }, { x: 9, y: 30 }, { x: 8, y: 31 },
          { x: 15, y: 29 }, { x: 16, y: 29 }, { x: 15, y: 30 },
          { x: 24, y: 31 }, { x: 25, y: 31 }, { x: 24, y: 32 },
        ]
      }},

      // Fishing Pier (wooden platform extending into water)
      { type: 'rectangle', tileIndex: 15, params: { x: 32, y: 28, width: 2, height: 6 } },
      { type: 'line', tileIndex: 15, params: { x1: 32, y1: 33, x2: 36, y2: 33 } },

      // ===== DALRING'S HUT (CENTER) =====
      // Cozy beach hut
      { type: 'rectangle', tileIndex: 1, params: { x: 17, y: 15, width: 6, height: 5 } },

      // Garden area around hut (fenced)
      { type: 'line', tileIndex: 1, params: { x1: 15, y1: 13, x2: 24, y2: 13 } }, // Top fence
      { type: 'line', tileIndex: 1, params: { x1: 15, y1: 21, x2: 24, y2: 21 } }, // Bottom fence
      { type: 'line', tileIndex: 1, params: { x1: 15, y1: 13, x2: 15, y2: 21 } }, // Left fence
      { type: 'line', tileIndex: 1, params: { x1: 24, y1: 13, x2: 24, y2: 21 } }, // Right fence

      // ===== SECRET GARDEN (TOP, BEHIND HUT) =====
      // Hidden garden area with tropical flowers
      { type: 'rectangle', tileIndex: 6, params: { x: 17, y: 5, width: 6, height: 6 } },
      { type: 'custom', tileIndex: 12, params: { // Coral/flowers as decoration
        tiles: [
          { x: 18, y: 7 }, { x: 20, y: 8 }, { x: 22, y: 7 },
        ]
      }},

      // ===== HIDDEN CAVE (RIGHT, NEAR WATER) =====
      // Cave entrance (stone)
      { type: 'rectangle', tileIndex: 8, params: { x: 34, y: 12, width: 4, height: 6 } },

      // ===== DONUT ROCK (LEFT) =====
      // Large rock formation (meditation spot)
      { type: 'rectangle', tileIndex: 8, params: { x: 4, y: 14, width: 5, height: 5 } },
      { type: 'rectangle', tileIndex: 4, params: { x: 6, y: 16, width: 1, height: 1 } }, // Hollow center

      // Palm trees scattered around island
      { type: 'custom', tileIndex: 6, params: {
        tiles: [
          { x: 10, y: 10 }, { x: 12, y: 20 }, { x: 20, y: 24 },
          { x: 8, y: 25 }, { x: 28, y: 18 }, { x: 26, y: 8 },
          { x: 14, y: 28 }, { x: 30, y: 22 },
        ]
      }},

      // Coral decorations near water
      { type: 'custom', tileIndex: 12, params: {
        tiles: [
          { x: 2, y: 10 }, { x: 37, y: 15 }, { x: 20, y: 2 },
        ]
      }},
    ],

    spawnPoints: [
      { id: SpawnPointId.DEFAULT, x: 20, y: 27, direction: 'up' }, // Beach
      { id: SpawnPointId.FROM_CITY, x: 2, y: 17, direction: 'right' }, // West entrance
      { id: SpawnPointId.NORTH, x: 20, y: 3, direction: 'down' }, // Secret garden
    ],

    transitionZones: [
      // Walk transition back to Nexdo City (west exit)
      {
        x: 0, y: 16, width: 1, height: 3,
        targetMapId: MapId.NEXDO_CITY,
        targetSpawnId: SpawnPointId.FROM_ISLAND,
        type: TransitionType.WALK,
      },

      // Door to Underwater Kingdom (diving spot in water)
      {
        x: 20, y: 1, width: 2, height: 1,
        targetMapId: MapId.UNDERWATER_KINGDOM,
        targetSpawnId: SpawnPointId.DEFAULT,
        type: TransitionType.DOOR,
        label: 'Dive Underwater',
      },

      // Door to Dalring's Hut
      {
        x: 20, y: 20, width: 1, height: 1,
        targetMapId: MapId.SHELLY_ISLAND_DALRING_HUT,
        targetSpawnId: SpawnPointId.DEFAULT,
        type: TransitionType.DOOR,
        label: "Dalring's Hut",
      },

      // Door to Hidden Cave
      {
        x: 36, y: 15, width: 1, height: 1,
        targetMapId: MapId.SHELLY_ISLAND,
        targetSpawnId: SpawnPointId.DEFAULT,
        type: TransitionType.DOOR,
        label: 'Hidden Cave',
      },
    ],

    farmableAreas: [
      { startX: 16, startY: 14, width: 8, height: 6 }, // Garden area around hut
    ],

    specialObjects: [
      { type: 'shipping_bin', x: 25, y: 17 },
      { type: 'sign', x: 20, y: 25, data: { text: 'Welcome to Shelly Island!' } },
      { type: 'sign', x: 7, y: 18, data: { text: 'Donut Rock - Find your peace' } },
      { type: 'npc', x: 19, y: 18, id: 'dalring', data: { name: 'Dalring', dialogue: 'The ocean is so peaceful here.' } },
    ],
  },

  // ============================================================
  // MISTY_JUNGLE - Mysterious dense forest
  // ============================================================
  [MapId.MISTY_JUNGLE]: {
    id: MapId.MISTY_JUNGLE,
    name: 'misty_jungle',
    displayName: 'Misty Jungle',
    width: 45,
    height: 45,
    tileSize: 32,
    groundTileIndex: 0, // Grass (jungle floor)
    unlocked: false, // Requires Hantatpung friendship 5
    music: 'jungle_theme',
    ambience: 'jungle_ambient',

    obstacles: [
      // Border (dense foliage)
      { type: 'border', tileIndex: 7 },

      // ===== JUNGLE ENTRANCE (BOTTOM) =====
      // Dense trees forming entrance pathway
      { type: 'rectangle', tileIndex: 7, params: { x: 4, y: 38, width: 8, height: 4 } },
      { type: 'rectangle', tileIndex: 7, params: { x: 32, y: 38, width: 8, height: 4 } },

      // Misty effect (scattered foliage)
      { type: 'custom', tileIndex: 7, params: {
        tiles: [
          { x: 15, y: 40 }, { x: 18, y: 39 }, { x: 25, y: 40 }, { x: 28, y: 39 },
        ]
      }},

      // ===== CANOPY WALKWAYS (MIDDLE) =====
      // Rope bridges (wooden platforms)
      { type: 'line', tileIndex: 15, params: { x1: 8, y1: 22, x2: 18, y2: 22 } }, // Left bridge
      { type: 'line', tileIndex: 15, params: { x1: 26, y1: 22, x2: 36, y2: 22 } }, // Right bridge
      { type: 'line', tileIndex: 15, params: { x1: 22, y1: 18, x2: 22, y2: 26 } }, // Center vertical

      // Elevated path supports (trees)
      { type: 'custom', tileIndex: 7, params: {
        tiles: [
          { x: 8, y: 22 }, { x: 18, y: 22 }, { x: 26, y: 22 }, { x: 36, y: 22 },
          { x: 22, y: 18 }, { x: 22, y: 26 },
        ]
      }},

      // ===== HANTATPUNG'S TREEHOUSE (TOP-CENTER) =====
      // Multi-level treehouse structure
      { type: 'rectangle', tileIndex: 15, params: { x: 19, y: 6, width: 8, height: 8 } },
      { type: 'rectangle', tileIndex: 7, params: { x: 21, y: 4, width: 4, height: 2 } }, // Top level

      // Tree trunk support
      { type: 'rectangle', tileIndex: 1, params: { x: 22, y: 13, width: 2, height: 3 } },

      // ===== ANCIENT RUINS (LEFT) =====
      // Stone structures
      { type: 'rectangle', tileIndex: 8, params: { x: 4, y: 10, width: 8, height: 10 } },
      { type: 'rectangle', tileIndex: 8, params: { x: 6, y: 6, width: 4, height: 3 } }, // Upper ruin

      // Puzzle elements (small stone blocks)
      { type: 'custom', tileIndex: 8, params: {
        tiles: [
          { x: 13, y: 12 }, { x: 14, y: 14 }, { x: 13, y: 16 },
        ]
      }},

      // ===== WISDOM TREE (TOP-RIGHT) =====
      // Massive ancient tree
      { type: 'rectangle', tileIndex: 7, params: { x: 34, y: 4, width: 8, height: 12 } },
      { type: 'rectangle', tileIndex: 1, params: { x: 37, y: 10, width: 2, height: 6 } }, // Trunk

      // Meditation spot (clear area)
      { type: 'rectangle', tileIndex: 0, params: { x: 35, y: 16, width: 6, height: 3 } },

      // Dense jungle foliage scattered throughout
      { type: 'custom', tileIndex: 7, params: {
        tiles: [
          { x: 10, y: 28 }, { x: 12, y: 30 }, { x: 16, y: 29 },
          { x: 28, y: 28 }, { x: 32, y: 30 }, { x: 30, y: 32 },
          { x: 6, y: 24 }, { x: 38, y: 24 },
          { x: 15, y: 15 }, { x: 29, y: 16 },
        ]
      }},

      // Vines (represented as obstacles on trees)
      { type: 'custom', tileIndex: 1, params: {
        tiles: [
          { x: 17, y: 10 }, { x: 27, y: 11 }, { x: 20, y: 28 }, { x: 24, y: 30 },
        ]
      }},
    ],

    spawnPoints: [
      { id: SpawnPointId.DEFAULT, x: 22, y: 40, direction: 'up' }, // Jungle entrance
      { id: SpawnPointId.FROM_SNOWMAN, x: 22, y: 2, direction: 'down' }, // North entrance
      { id: SpawnPointId.NORTH, x: 22, y: 8, direction: 'down' }, // Treehouse
      { id: SpawnPointId.WEST, x: 8, y: 15, direction: 'right' }, // Ruins
      { id: SpawnPointId.EAST, x: 38, y: 17, direction: 'left' }, // Wisdom Tree
    ],

    transitionZones: [
      // Walk transition to Snowman Kingdom (north exit)
      {
        x: 21, y: 0, width: 3, height: 1,
        targetMapId: MapId.SNOWMAN_KINGDOM,
        targetSpawnId: SpawnPointId.FROM_JUNGLE,
        type: TransitionType.WALK,
      },

      // Door back to Nexdo City (portal at entrance)
      {
        x: 22, y: 42, width: 1, height: 1,
        targetMapId: MapId.NEXDO_CITY,
        targetSpawnId: SpawnPointId.DEFAULT,
        type: TransitionType.DOOR,
        label: 'Exit Jungle Portal',
      },

      // Door to Hantatpung's Treehouse
      {
        x: 23, y: 14, width: 1, height: 1,
        targetMapId: MapId.MISTY_JUNGLE_TREEHOUSE,
        targetSpawnId: SpawnPointId.DEFAULT,
        type: TransitionType.DOOR,
        label: "Hantatpung's Treehouse",
      },

      // Door to Ancient Ruins interior
      {
        x: 8, y: 15, width: 1, height: 1,
        targetMapId: MapId.MISTY_JUNGLE,
        targetSpawnId: SpawnPointId.DEFAULT,
        type: TransitionType.DOOR,
        label: 'Ancient Ruins',
      },
    ],

    specialObjects: [
      { type: 'sign', x: 22, y: 38, data: { text: 'Misty Jungle - Watch your step!' } },
      { type: 'sign', x: 38, y: 19, data: { text: 'Wisdom Tree - Seek knowledge here' } },
      { type: 'sign', x: 8, y: 20, data: { text: 'Ancient Ruins - Puzzle awaits' } },
      { type: 'npc', x: 22, y: 12, id: 'hantatpung', data: { name: 'Hantatpung', dialogue: 'Perfect light for photography!' } },
    ],
  },

  // ============================================================
  // SNOWMAN_KINGDOM - Eternal winter wonderland
  // ============================================================
  [MapId.SNOWMAN_KINGDOM]: {
    id: MapId.SNOWMAN_KINGDOM,
    name: 'snowman_kingdom',
    displayName: 'Snowman Kingdom',
    width: 45,
    height: 40,
    tileSize: 32,
    groundTileIndex: 9, // Snow
    unlocked: false, // Requires Woonbaby friendship 7
    music: 'winter_theme',
    ambience: 'winter_wind',

    obstacles: [
      // Border (snow drifts)
      { type: 'border', tileIndex: 11 },

      // ===== KINGDOM GATE (BOTTOM) =====
      // Ice archway entrance
      { type: 'rectangle', tileIndex: 10, params: { x: 19, y: 35, width: 7, height: 3 } },
      { type: 'rectangle', tileIndex: 9, params: { x: 21, y: 36, width: 3, height: 2 } }, // Archway opening

      // Gate pillars (ice)
      { type: 'rectangle', tileIndex: 10, params: { x: 18, y: 33, width: 2, height: 5 } }, // Left pillar
      { type: 'rectangle', tileIndex: 10, params: { x: 25, y: 33, width: 2, height: 5 } }, // Right pillar

      // ===== SNOWMAN VILLAGE (CENTER) =====
      // Snowman NPC homes (small ice structures)
      { type: 'rectangle', tileIndex: 10, params: { x: 8, y: 20, width: 5, height: 4 } }, // Home 1
      { type: 'rectangle', tileIndex: 10, params: { x: 16, y: 22, width: 5, height: 4 } }, // Home 2
      { type: 'rectangle', tileIndex: 10, params: { x: 24, y: 20, width: 5, height: 4 } }, // Home 3
      { type: 'rectangle', tileIndex: 10, params: { x: 32, y: 22, width: 5, height: 4 } }, // Home 4

      // Village shops
      { type: 'rectangle', tileIndex: 10, params: { x: 10, y: 28, width: 6, height: 5 } }, // General store
      { type: 'rectangle', tileIndex: 10, params: { x: 28, y: 28, width: 6, height: 5 } }, // Gift shop

      // Village center (snowman statue)
      { type: 'custom', tileIndex: 1, params: {
        tiles: [
          { x: 22, y: 24 }, { x: 22, y: 25 }, // Snowman body
        ]
      }},

      // ===== ICE PALACE (TOP) =====
      // Grand ice architecture
      { type: 'rectangle', tileIndex: 10, params: { x: 16, y: 4, width: 13, height: 12 } },

      // Palace towers (decorative)
      { type: 'rectangle', tileIndex: 10, params: { x: 14, y: 6, width: 2, height: 8 } }, // Left tower
      { type: 'rectangle', tileIndex: 10, params: { x: 29, y: 6, width: 2, height: 8 } }, // Right tower

      // Palace entrance (clear path)
      { type: 'rectangle', tileIndex: 9, params: { x: 21, y: 15, width: 3, height: 1 } },

      // ===== FROZEN LAKE (LEFT) =====
      // Ice skating area
      { type: 'rectangle', tileIndex: 10, params: { x: 4, y: 10, width: 10, height: 8 } },

      // Ice fishing spots (holes in ice)
      { type: 'custom', tileIndex: 5, params: {
        tiles: [
          { x: 7, y: 13 }, { x: 10, y: 15 },
        ]
      }},

      // ===== AURORA GARDENS (RIGHT) =====
      // Ice flowers area
      { type: 'rectangle', tileIndex: 12, params: { x: 32, y: 8, width: 10, height: 10 } }, // Use coral tile for ice flowers

      // Northern lights effect (represented by scattered ice tiles)
      { type: 'custom', tileIndex: 10, params: {
        tiles: [
          { x: 33, y: 10 }, { x: 35, y: 9 }, { x: 37, y: 11 },
          { x: 34, y: 13 }, { x: 39, y: 14 }, { x: 36, y: 16 },
        ]
      }},

      // Snow-covered trees scattered throughout
      { type: 'custom', tileIndex: 11, params: {
        tiles: [
          { x: 6, y: 25 }, { x: 12, y: 18 }, { x: 20, y: 17 },
          { x: 26, y: 18 }, { x: 38, y: 25 }, { x: 15, y: 32 },
          { x: 30, y: 32 },
        ]
      }},

      // Icicles (decorative obstacles)
      { type: 'custom', tileIndex: 10, params: {
        tiles: [
          { x: 5, y: 5 }, { x: 40, y: 5 }, { x: 22, y: 2 },
        ]
      }},
    ],

    spawnPoints: [
      { id: SpawnPointId.DEFAULT, x: 22, y: 37, direction: 'up' }, // Kingdom gate
      { id: SpawnPointId.FROM_JUNGLE, x: 22, y: 38, direction: 'up' }, // South entrance
      { id: SpawnPointId.NORTH, x: 22, y: 10, direction: 'down' }, // Palace
      { id: SpawnPointId.WEST, x: 9, y: 14, direction: 'right' }, // Frozen lake
      { id: SpawnPointId.EAST, x: 37, y: 13, direction: 'left' }, // Aurora gardens
    ],

    transitionZones: [
      // Walk transition back to Misty Jungle (south exit)
      {
        x: 21, y: 39, width: 3, height: 1,
        targetMapId: MapId.MISTY_JUNGLE,
        targetSpawnId: SpawnPointId.FROM_SNOWMAN,
        type: TransitionType.WALK,
      },

      // Door to Ice Palace
      {
        x: 22, y: 16, width: 1, height: 1,
        targetMapId: MapId.SNOWMAN_KINGDOM_ICE_PALACE,
        targetSpawnId: SpawnPointId.DEFAULT,
        type: TransitionType.DOOR,
        label: 'Ice Palace',
      },

      // Doors to village buildings
      { x: 10, y: 24, width: 1, height: 1, targetMapId: MapId.SNOWMAN_KINGDOM, targetSpawnId: SpawnPointId.DEFAULT, type: TransitionType.DOOR, label: 'Snowman Home' },
      { x: 18, y: 26, width: 1, height: 1, targetMapId: MapId.SNOWMAN_KINGDOM, targetSpawnId: SpawnPointId.DEFAULT, type: TransitionType.DOOR, label: 'Snowman Home' },
      { x: 26, y: 24, width: 1, height: 1, targetMapId: MapId.SNOWMAN_KINGDOM, targetSpawnId: SpawnPointId.DEFAULT, type: TransitionType.DOOR, label: 'Snowman Home' },
      { x: 34, y: 26, width: 1, height: 1, targetMapId: MapId.SNOWMAN_KINGDOM, targetSpawnId: SpawnPointId.DEFAULT, type: TransitionType.DOOR, label: 'Snowman Home' },
      { x: 13, y: 33, width: 1, height: 1, targetMapId: MapId.SNOWMAN_KINGDOM, targetSpawnId: SpawnPointId.DEFAULT, type: TransitionType.DOOR, label: 'General Store' },
      { x: 31, y: 33, width: 1, height: 1, targetMapId: MapId.SNOWMAN_KINGDOM, targetSpawnId: SpawnPointId.DEFAULT, type: TransitionType.DOOR, label: 'Gift Shop' },
    ],

    farmableAreas: [
      { startX: 18, startY: 28, width: 9, height: 6 }, // Village center farm
    ],

    specialObjects: [
      { type: 'shipping_bin', x: 20, y: 29 },
      { type: 'sign', x: 22, y: 34, data: { text: 'Welcome to Snowman Kingdom!' } },
      { type: 'sign', x: 9, y: 18, data: { text: 'Frozen Lake - Ice Fishing & Skating' } },
      { type: 'sign', x: 37, y: 18, data: { text: 'Aurora Gardens - Magical Ice Flowers' } },
      { type: 'npc', x: 22, y: 12, id: 'woonbaby', data: { name: 'Woonbaby', dialogue: 'Welcome to my kingdom of ice!' } },
    ],
  },

  // ============================================================
  // UNDERWATER_KINGDOM - Under the sea fantasy
  // ============================================================
  [MapId.UNDERWATER_KINGDOM]: {
    id: MapId.UNDERWATER_KINGDOM,
    name: 'underwater_kingdom',
    displayName: 'Underwater Kingdom',
    width: 40,
    height: 40,
    tileSize: 32,
    groundTileIndex: 14, // Underwater sand
    unlocked: false, // Requires diving gear item
    music: 'underwater_theme',
    ambience: 'bubbles_ambient',

    obstacles: [
      // Border (water/seaweed)
      { type: 'border', tileIndex: 13 },

      // ===== CORAL ENTRANCE (TOP - DIVING SPOT) =====
      // Transition from surface (represented by coral arch)
      { type: 'rectangle', tileIndex: 12, params: { x: 17, y: 2, width: 6, height: 4 } },
      { type: 'rectangle', tileIndex: 14, params: { x: 19, y: 3, width: 2, height: 3 } }, // Opening

      // Coral decorations at entrance
      { type: 'custom', tileIndex: 12, params: {
        tiles: [
          { x: 15, y: 5 }, { x: 24, y: 5 }, { x: 20, y: 7 },
        ]
      }},

      // ===== REEF VILLAGE (CENTER) =====
      // Mer-folk NPC homes (coral structures)
      { type: 'rectangle', tileIndex: 12, params: { x: 8, y: 16, width: 5, height: 5 } }, // Home 1
      { type: 'rectangle', tileIndex: 12, params: { x: 16, y: 14, width: 5, height: 5 } }, // Home 2
      { type: 'rectangle', tileIndex: 12, params: { x: 24, y: 16, width: 5, height: 5 } }, // Home 3

      // Underwater shops
      { type: 'rectangle', tileIndex: 12, params: { x: 10, y: 24, width: 6, height: 4 } }, // Pearl shop
      { type: 'rectangle', tileIndex: 12, params: { x: 24, y: 24, width: 6, height: 4 } }, // Treasure shop

      // Village center (bubble fountain)
      { type: 'custom', tileIndex: 5, params: {
        tiles: [
          { x: 19, y: 19 }, { x: 20, y: 19 }, { x: 19, y: 20 }, { x: 20, y: 20 },
        ]
      }},

      // ===== KELP FOREST (LEFT) =====
      // Dense underwater plants
      { type: 'rectangle', tileIndex: 13, params: { x: 2, y: 10, width: 5, height: 15 } },

      // Hidden areas (small clearings in kelp)
      { type: 'rectangle', tileIndex: 14, params: { x: 4, y: 15, width: 2, height: 3 } },
      { type: 'rectangle', tileIndex: 14, params: { x: 3, y: 20, width: 2, height: 2 } },

      // More seaweed scattered
      { type: 'custom', tileIndex: 13, params: {
        tiles: [
          { x: 8, y: 12 }, { x: 10, y: 14 }, { x: 6, y: 26 },
        ]
      }},

      // ===== CORAL PALACE (BOTTOM) =====
      // Royal residence (large coral structure)
      { type: 'rectangle', tileIndex: 12, params: { x: 14, y: 32, width: 12, height: 6 } },

      // Palace towers
      { type: 'rectangle', tileIndex: 12, params: { x: 12, y: 34, width: 2, height: 4 } }, // Left tower
      { type: 'rectangle', tileIndex: 12, params: { x: 26, y: 34, width: 2, height: 4 } }, // Right tower

      // Palace entrance (clear path)
      { type: 'rectangle', tileIndex: 14, params: { x: 19, y: 32, width: 2, height: 1 } },

      // ===== SHIPWRECK AREA (RIGHT) =====
      // Ghost ship (wooden wreck)
      { type: 'rectangle', tileIndex: 15, params: { x: 30, y: 12, width: 8, height: 12 } },

      // Broken mast
      { type: 'line', tileIndex: 15, params: { x1: 34, y1: 12, x2: 34, y2: 8 } },

      // Treasure chests (small obstacles)
      { type: 'custom', tileIndex: 1, params: {
        tiles: [
          { x: 32, y: 20 }, { x: 36, y: 18 },
        ]
      }},

      // Coral growing on shipwreck
      { type: 'custom', tileIndex: 12, params: {
        tiles: [
          { x: 30, y: 16 }, { x: 37, y: 15 }, { x: 33, y: 23 },
        ]
      }},

      // Seaweed around shipwreck
      { type: 'custom', tileIndex: 13, params: {
        tiles: [
          { x: 29, y: 18 }, { x: 38, y: 20 }, { x: 35, y: 24 },
        ]
      }},

      // Scattered coral formations throughout
      { type: 'custom', tileIndex: 12, params: {
        tiles: [
          { x: 12, y: 10 }, { x: 28, y: 8 }, { x: 18, y: 28 },
          { x: 32, y: 28 }, { x: 8, y: 32 },
        ]
      }},

      // Seaweed scattered throughout
      { type: 'custom', tileIndex: 13, params: {
        tiles: [
          { x: 14, y: 8 }, { x: 26, y: 10 }, { x: 22, y: 30 },
          { x: 10, y: 30 }, { x: 30, y: 32 },
        ]
      }},
    ],

    spawnPoints: [
      { id: SpawnPointId.DEFAULT, x: 20, y: 6, direction: 'down' }, // Coral entrance
      { id: SpawnPointId.NORTH, x: 20, y: 4, direction: 'down' }, // Diving spot
      { id: SpawnPointId.WEST, x: 5, y: 18, direction: 'right' }, // Kelp forest
      { id: SpawnPointId.EAST, x: 34, y: 18, direction: 'left' }, // Shipwreck
      { id: SpawnPointId.SOUTH, x: 20, y: 34, direction: 'up' }, // Coral palace
    ],

    transitionZones: [
      // Door back to Shelly Island (surface)
      {
        x: 20, y: 2, width: 1, height: 1,
        targetMapId: MapId.SHELLY_ISLAND,
        targetSpawnId: SpawnPointId.DEFAULT,
        type: TransitionType.DOOR,
        label: 'Return to Surface',
      },

      // Door to Coral Palace interior
      {
        x: 20, y: 32, width: 1, height: 1,
        targetMapId: MapId.UNDERWATER_KINGDOM_CORAL_PALACE,
        targetSpawnId: SpawnPointId.DEFAULT,
        type: TransitionType.DOOR,
        label: 'Coral Palace',
      },

      // Doors to reef village buildings
      { x: 10, y: 21, width: 1, height: 1, targetMapId: MapId.UNDERWATER_KINGDOM, targetSpawnId: SpawnPointId.DEFAULT, type: TransitionType.DOOR, label: 'Mer-folk Home' },
      { x: 18, y: 19, width: 1, height: 1, targetMapId: MapId.UNDERWATER_KINGDOM, targetSpawnId: SpawnPointId.DEFAULT, type: TransitionType.DOOR, label: 'Mer-folk Home' },
      { x: 26, y: 21, width: 1, height: 1, targetMapId: MapId.UNDERWATER_KINGDOM, targetSpawnId: SpawnPointId.DEFAULT, type: TransitionType.DOOR, label: 'Mer-folk Home' },
      { x: 13, y: 28, width: 1, height: 1, targetMapId: MapId.UNDERWATER_KINGDOM, targetSpawnId: SpawnPointId.DEFAULT, type: TransitionType.DOOR, label: 'Pearl Shop' },
      { x: 27, y: 28, width: 1, height: 1, targetMapId: MapId.UNDERWATER_KINGDOM, targetSpawnId: SpawnPointId.DEFAULT, type: TransitionType.DOOR, label: 'Treasure Shop' },

      // Door to shipwreck interior
      {
        x: 34, y: 20, width: 1, height: 1,
        targetMapId: MapId.UNDERWATER_KINGDOM,
        targetSpawnId: SpawnPointId.DEFAULT,
        type: TransitionType.DOOR,
        label: 'Shipwreck Interior',
      },

      // Door to kelp forest hidden area
      {
        x: 5, y: 16, width: 1, height: 1,
        targetMapId: MapId.UNDERWATER_KINGDOM,
        targetSpawnId: SpawnPointId.DEFAULT,
        type: TransitionType.DOOR,
        label: 'Hidden Kelp Grotto',
      },
    ],

    specialObjects: [
      { type: 'sign', x: 20, y: 8, data: { text: 'Underwater Kingdom - Breathe Easy!' } },
      { type: 'sign', x: 5, y: 12, data: { text: 'Kelp Forest - Stay close!' } },
      { type: 'sign', x: 34, y: 10, data: { text: 'Shipwreck - Treasure within!' } },
      { type: 'sign', x: 20, y: 30, data: { text: 'Coral Palace - Royal Residence' } },
      { type: 'npc', x: 19, y: 22, id: 'merking', data: { name: 'Mer-King', dialogue: 'Welcome to our underwater realm!' } },
      { type: 'npc', x: 21, y: 22, id: 'merqueen', data: { name: 'Mer-Queen', dialogue: 'The ocean provides for all!' } },
    ],
  },

  // ============================================================
  // MINE - Underground mining area
  // ============================================================
  [MapId.MINE]: {
    id: MapId.MINE,
    name: 'mine',
    displayName: 'The Mine',
    width: 25,
    height: 25,
    tileSize: 32,
    groundTileIndex: 0,
    unlocked: true,
    music: 'cave_theme',
    ambience: 'dripping_water',

    obstacles: [
      // Border
      { type: 'border', tileIndex: 1 },

      // Rock formations
      { type: 'rectangle', tileIndex: 1, params: { x: 8, y: 8, width: 3, height: 3 } },
      { type: 'rectangle', tileIndex: 1, params: { x: 15, y: 10, width: 4, height: 2 } },
      { type: 'rectangle', tileIndex: 1, params: { x: 10, y: 15, width: 2, height: 4 } },
      { type: 'rectangle', tileIndex: 1, params: { x: 18, y: 18, width: 3, height: 3 } },

      // Mine cart area
      { type: 'rectangle', tileIndex: 1, params: { x: 5, y: 18, width: 4, height: 2 } },
    ],

    spawnPoints: [
      { id: SpawnPointId.DEFAULT, x: 12, y: 22, direction: 'up' },
      { id: SpawnPointId.MINE_ENTRANCE, x: 12, y: 13, direction: 'down' }, // Near mine entrance
    ],

    transitionZones: [
      // Walk zone at south edge to return to Village (inside border)
      {
        x: 11, y: 23, width: 3, height: 1,
        targetMapId: MapId.VILLAGE,
        targetSpawnId: SpawnPointId.MINE_ENTRANCE,
        type: TransitionType.WALK,
      },
    ],

    specialObjects: [
      { type: 'sign', x: 12, y: 20, data: { text: 'Watch your step!' } },
      { type: 'mine_entrance', x: 12, y: 12 },
    ],
  },

  // ============================================================
  // INTERIORS - Small interior maps for key buildings
  // ============================================================

  // General Store in Nexdo City
  [MapId.NEXDO_CITY_GENERAL_STORE]: {
    id: MapId.NEXDO_CITY_GENERAL_STORE,
    name: 'nexdo_city_general_store',
    displayName: 'General Store',
    width: 10,
    height: 10,
    tileSize: 32,
    groundTileIndex: 15, // Wood floor
    unlocked: true,

    obstacles: [
      // Walls
      { type: 'border', tileIndex: 3 },

      // Shop counter
      { type: 'rectangle', tileIndex: 1, params: { x: 2, y: 2, width: 6, height: 2 } },

      // Display shelves
      { type: 'rectangle', tileIndex: 1, params: { x: 1, y: 5, width: 2, height: 3 } },
      { type: 'rectangle', tileIndex: 1, params: { x: 7, y: 5, width: 2, height: 3 } },
    ],

    spawnPoints: [
      { id: SpawnPointId.DEFAULT, x: 5, y: 8, direction: 'up' },
    ],

    transitionZones: [
      {
        x: 5, y: 9, width: 1, height: 1,
        targetMapId: MapId.NEXDO_CITY,
        targetSpawnId: SpawnPointId.DEFAULT,
        type: TransitionType.DOOR,
        label: 'Exit Store',
      },
    ],

    specialObjects: [
      { type: 'npc', x: 5, y: 3, id: 'shopkeeper', data: { name: 'Shopkeeper', dialogue: 'Welcome to the General Store!' } },
      { type: 'sign', x: 5, y: 1, data: { text: 'General Store - Everything you need!' } },
    ],
  },

  // Dalring's Hut on Shelly Island
  [MapId.SHELLY_ISLAND_DALRING_HUT]: {
    id: MapId.SHELLY_ISLAND_DALRING_HUT,
    name: 'shelly_island_dalring_hut',
    displayName: "Dalring's Hut",
    width: 10,
    height: 10,
    tileSize: 32,
    groundTileIndex: 4, // Sand floor
    unlocked: true,

    obstacles: [
      // Walls
      { type: 'border', tileIndex: 1 },

      // Bed
      { type: 'rectangle', tileIndex: 1, params: { x: 1, y: 1, width: 3, height: 2 } },

      // Table
      { type: 'rectangle', tileIndex: 15, params: { x: 6, y: 2, width: 2, height: 2 } },

      // Bookshelf
      { type: 'rectangle', tileIndex: 1, params: { x: 1, y: 7, width: 2, height: 2 } },

      // Palm decoration
      { type: 'custom', tileIndex: 6, params: { tiles: [{ x: 8, y: 7 }] } },
    ],

    spawnPoints: [
      { id: SpawnPointId.DEFAULT, x: 5, y: 8, direction: 'up' },
    ],

    transitionZones: [
      {
        x: 5, y: 9, width: 1, height: 1,
        targetMapId: MapId.SHELLY_ISLAND,
        targetSpawnId: SpawnPointId.DEFAULT,
        type: TransitionType.DOOR,
        label: 'Exit Hut',
      },
    ],

    specialObjects: [
      { type: 'npc', x: 6, y: 4, id: 'dalring', data: { name: 'Dalring', dialogue: 'Welcome to my cozy hut!' } },
      { type: 'sign', x: 5, y: 1, data: { text: 'Home Sweet Beach Home' } },
    ],
  },

  // Hantatpung's Treehouse in Misty Jungle
  [MapId.MISTY_JUNGLE_TREEHOUSE]: {
    id: MapId.MISTY_JUNGLE_TREEHOUSE,
    name: 'misty_jungle_treehouse',
    displayName: "Hantatpung's Treehouse",
    width: 10,
    height: 10,
    tileSize: 32,
    groundTileIndex: 15, // Wood floor
    unlocked: true,

    obstacles: [
      // Walls
      { type: 'border', tileIndex: 7 },

      // Photography equipment (represented as obstacles)
      { type: 'rectangle', tileIndex: 1, params: { x: 1, y: 2, width: 2, height: 2 } },
      { type: 'rectangle', tileIndex: 1, params: { x: 7, y: 2, width: 2, height: 2 } },

      // Workspace table
      { type: 'rectangle', tileIndex: 15, params: { x: 3, y: 6, width: 4, height: 2 } },

      // Decorative vines
      { type: 'custom', tileIndex: 7, params: { tiles: [{ x: 1, y: 1 }, { x: 8, y: 1 }] } },
    ],

    spawnPoints: [
      { id: SpawnPointId.DEFAULT, x: 5, y: 8, direction: 'up' },
    ],

    transitionZones: [
      {
        x: 5, y: 9, width: 1, height: 1,
        targetMapId: MapId.MISTY_JUNGLE,
        targetSpawnId: SpawnPointId.DEFAULT,
        type: TransitionType.DOOR,
        label: 'Exit Treehouse',
      },
    ],

    specialObjects: [
      { type: 'npc', x: 5, y: 7, id: 'hantatpung', data: { name: 'Hantatpung', dialogue: 'Check out my photos!' } },
      { type: 'sign', x: 5, y: 1, data: { text: 'Photography Studio' } },
    ],
  },

  // Ice Palace in Snowman Kingdom
  [MapId.SNOWMAN_KINGDOM_ICE_PALACE]: {
    id: MapId.SNOWMAN_KINGDOM_ICE_PALACE,
    name: 'snowman_kingdom_ice_palace',
    displayName: 'Ice Palace',
    width: 10,
    height: 10,
    tileSize: 32,
    groundTileIndex: 10, // Ice floor
    unlocked: true,

    obstacles: [
      // Walls
      { type: 'border', tileIndex: 10 },

      // Ice throne
      { type: 'rectangle', tileIndex: 10, params: { x: 4, y: 1, width: 2, height: 2 } },

      // Heart Shrine
      { type: 'rectangle', tileIndex: 12, params: { x: 1, y: 4, width: 2, height: 2 } },

      // Decorative ice sculptures
      { type: 'custom', tileIndex: 10, params: {
        tiles: [
          { x: 7, y: 3 }, { x: 8, y: 5 }, { x: 2, y: 7 },
        ]
      }},
    ],

    spawnPoints: [
      { id: SpawnPointId.DEFAULT, x: 5, y: 8, direction: 'up' },
    ],

    transitionZones: [
      {
        x: 5, y: 9, width: 1, height: 1,
        targetMapId: MapId.SNOWMAN_KINGDOM,
        targetSpawnId: SpawnPointId.DEFAULT,
        type: TransitionType.DOOR,
        label: 'Exit Palace',
      },
    ],

    specialObjects: [
      { type: 'npc', x: 5, y: 2, id: 'woonbaby', data: { name: 'Woonbaby', dialogue: 'Welcome to my ice palace!' } },
      { type: 'sign', x: 2, y: 3, data: { text: 'Heart Shrine - Make a wish' } },
      { type: 'sign', x: 5, y: 1, data: { text: 'Royal Ice Palace' } },
    ],
  },

  // Coral Palace in Underwater Kingdom
  [MapId.UNDERWATER_KINGDOM_CORAL_PALACE]: {
    id: MapId.UNDERWATER_KINGDOM_CORAL_PALACE,
    name: 'underwater_kingdom_coral_palace',
    displayName: 'Coral Palace',
    width: 10,
    height: 10,
    tileSize: 32,
    groundTileIndex: 14, // Underwater sand floor
    unlocked: true,

    obstacles: [
      // Walls
      { type: 'border', tileIndex: 12 },

      // Coral throne
      { type: 'rectangle', tileIndex: 12, params: { x: 4, y: 1, width: 2, height: 2 } },

      // Royal chambers decorations
      { type: 'rectangle', tileIndex: 12, params: { x: 1, y: 4, width: 2, height: 3 } },
      { type: 'rectangle', tileIndex: 12, params: { x: 7, y: 4, width: 2, height: 3 } },

      // Seaweed decorations
      { type: 'custom', tileIndex: 13, params: {
        tiles: [
          { x: 1, y: 1 }, { x: 8, y: 1 }, { x: 4, y: 7 },
        ]
      }},
    ],

    spawnPoints: [
      { id: SpawnPointId.DEFAULT, x: 5, y: 8, direction: 'up' },
    ],

    transitionZones: [
      {
        x: 5, y: 9, width: 1, height: 1,
        targetMapId: MapId.UNDERWATER_KINGDOM,
        targetSpawnId: SpawnPointId.DEFAULT,
        type: TransitionType.DOOR,
        label: 'Exit Palace',
      },
    ],

    specialObjects: [
      { type: 'npc', x: 4, y: 3, id: 'merking', data: { name: 'Mer-King', dialogue: 'Welcome to the Coral Palace!' } },
      { type: 'npc', x: 6, y: 3, id: 'merqueen', data: { name: 'Mer-Queen', dialogue: 'Our kingdom thrives!' } },
      { type: 'sign', x: 5, y: 1, data: { text: 'Royal Coral Palace' } },
    ],
  },
};

// ============================================================
// Helper Functions
// ============================================================

/**
 * Get map data by ID
 */
export function getMapData(mapId: MapId): MapData | undefined {
  return MAPS[mapId];
}

/**
 * Get spawn point for a specific map
 */
export function getMapSpawnPoint(mapId: MapId, spawnId: SpawnPointId): SpawnPoint | undefined {
  const map = getMapData(mapId);
  return map?.spawnPoints.find(sp => sp.id === spawnId);
}

/**
 * Check if map is unlocked
 */
export function isMapUnlocked(mapId: MapId): boolean {
  const map = getMapData(mapId);
  return map?.unlocked || false;
}

/**
 * Get all unlocked maps
 */
export function getAllUnlockedMaps(): MapData[] {
  return Object.values(MAPS).filter(map => map.unlocked);
}

/**
 * Get all map IDs
 */
export function getAllMapIds(): MapId[] {
  return Object.keys(MAPS) as MapId[];
}
