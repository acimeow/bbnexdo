# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

bbnexdo Chronicles is a farming simulation browser game built with Phaser 3, TypeScript, and Vite. The game features a day/night cycle, seasonal progression, tool-based farming mechanics, energy/resource management, and a multi-region map system with 7 explorable areas.

## Common Commands

```bash
# Development
npm run dev              # Start dev server at http://localhost:3000

# Building
npm run build            # TypeScript compilation + production build
npm run preview          # Preview production build

# Testing
npm test                 # Run tests in watch mode
npm run test:run         # Run tests once (for CI)
npm run test:ui          # Open interactive test UI
npm run test:coverage    # Generate coverage report

# Code Quality
npm run lint             # Run ESLint
```

## Architecture Overview

### Scene Flow and Lifecycle

The game uses Phaser's scene system with a specific initialization order:
1. **BootScene** → Shows loading bar
2. **PreloadScene** → Generates placeholder textures programmatically (grass, fence, player, tool icons)
3. **MenuScene** → Main menu
4. **GameScene** → Main gameplay (launches UIScene as overlay)
5. **UIScene** → HUD overlay that runs parallel to GameScene

**Important:** UIScene is launched as an overlay from GameScene, not as a standalone scene. It receives `timeSystem` and `playerStats` instances via scene data in the `init()` method.

### Game Systems Architecture

The game uses several interconnected systems that communicate via Phaser's EventEmitter:

#### System Dependencies
```
GameScene
  ├── TimeSystem (manages game time)
  ├── PlayerStats (energy & money)
  ├── ToolSystem (requires PlayerStats)
  ├── FarmingSystem (manages crops, requires scene & tilemap)
  ├── MapManager (singleton - manages all maps)
  ├── InputManager (singleton)
  ├── Player (requires ToolSystem)
  ├── TransitionZones[] (trigger map changes)
  └── FastTravelUI (modal for fast travel)

UIScene (overlay)
  └── HUD (requires TimeSystem & PlayerStats)
```

#### Key System Interactions

**TimeSystem** (`src/systems/TimeSystem.ts`)
- Manages game time: 1 real second = 1 game minute
- Starts at 6:00 AM, Day 1, Spring
- 6 seasons: Spring, Summer, Autumn, Winter, Mystic, Dream (28 days each)
- Emits events: `timeChange`, `hourChange`, `dayChange`, `seasonChange`

**PlayerStats** (`src/systems/PlayerStats.ts`)
- Tracks energy (max 100, starts at 100) and money (starts at 500)
- Emits events: `energyChange`, `moneyChange`, `statsChange`
- Energy consumption is validated before tool use

**ToolSystem** (`src/systems/ToolSystem.ts`)
- Manages 6 tools: Hoe (2 energy), Watering Can (1 energy, 40 water), Scythe (1 energy), Axe (4 energy), Pickaxe (3 energy), Fishing Rod (0 energy)
- Emits tool-specific events: `tillSoil`, `waterTile`, `harvestCrop`, `chopWood`, `breakRock`, `startFishing`
- Tool usage triggers 400ms animation lock (prevents movement)
- Watering can has separate water level management (0-40)

**InputManager** (`src/systems/InputManager.ts`)
- **Singleton pattern** - Use `InputManager.getInstance()`
- Must call `initialize(scene)` in each scene's `create()` method
- Must call `reset()` when leaving a scene
- Controls: WASD/Arrows (move), Space (use tool), E (interact), 1-6 (tool hotkeys), Tab/I (inventory), M (fast travel), Enter (action)

**MapManager** (`src/systems/MapManager.ts`)
- **Singleton pattern** - Use `MapManager.getInstance()`
- Manages all 7 game regions with cached map data
- Tracks current map and emits `mapChanged` events
- Smart spawn point resolution: `getSpawnPoint(mapId, spawnId?, fromMapId?)`
- Farm state persistence: `saveFarmState()` / `loadFarmState()` per map
- **Progression Tracking System:**
  - Friendship levels (0-10 per mascot): `setFriendshipLevel()`, `getFriendshipLevel()`
  - Item unlocks: `unlockItem()`, `hasItem()`
  - Story event completion: `completeEvent()`, `isEventCompleted()`
  - Emits events: `friendshipLevelUp`, `itemUnlocked`, `eventCompleted`, `mapUnlocked`
- **Region Unlock System:**
  - 4 unlock types: `ALWAYS_UNLOCKED`, `FRIENDSHIP`, `ITEM`, `STORY_EVENT`
  - Default unlocked: Village, Nexdo City, Shelly Island, Mine
  - Locked by default: Misty Jungle (Hantatpung friendship 5), Snowman Kingdom (Woonbaby friendship 7), Underwater Kingdom (diving gear item)
  - Check transition: `canTransition(fromMapId, toMapId)` - verifies region connection AND unlock requirements
  - Get requirements: `getUnlockRequirement(fromMapId, toMapId)`
- Must call `destroy()` when returning to menu

**FarmingSystem** (`src/systems/FarmingSystem.ts`)
- Manages farmable tiles within a defined area
- Handles tilling, watering, planting, harvesting
- Emits events: `soilTilled`, `tileWatered`, `cropPlanted`, `cropHarvested`, `dailyGrowthProcessed`
- Serialization support: `serialize()` / `deserialize()` for map transitions
- Optional per map - only created if map has farmableAreas defined

### Entity Integration

**Player** (`src/entities/Player.ts`)
- Extends `Phaser.GameObjects.Sprite`
- **Critical:** Use `declare body: Phaser.Physics.Arcade.Body` to properly override base class
- Requires `setToolSystem(toolSystem)` call after instantiation
- Movement is blocked during tool use (`isUsingTool` flag)
- Tool usage calculates target tile based on facing direction

**TransitionZone** (`src/entities/TransitionZone.ts`)
- Extends `Phaser.GameObjects.Zone` (invisible rectangular trigger)
- Two transition types:
  - **WALK**: Automatic transition on overlap
  - **DOOR**: Requires E key press when nearby (shows "Press E" prompt)
- Proximity detection: `updateProximity(playerX, playerY, range)` - call in GameScene update loop
- Trigger checking: `canTrigger(playerX, playerY, interactionPressed)` returns true when conditions met
- Emits events: `playerEnterRange`, `playerExitRange`
- Properties: `targetMapId`, `targetSpawnId`, `transitionType`, `label` (for doors)

**Crop** (`src/entities/Crop.ts`)
- Extends `Phaser.GameObjects.Sprite`
- **Visibility Settings:** Always set depth to 5, call `setVisible(true)` and `setAlpha(1)` in constructor and after texture updates
- Growth stages: SEED → SPROUT → GROWING → MATURE → HARVESTABLE
- Quality system based on watering consistency (NORMAL, SILVER, GOLD, IRIDIUM)
- Multi-harvest support with `canRegrow()` and `resetForRegrowth()` methods
- Price calculation includes quality multipliers (1.0x to 2.0x)

### Asset Generation

Assets are generated programmatically in PreloadScene:
- All textures created via `Graphics.generateTexture()`
- Tool icons (16x16): Brown handles with distinct colored heads
- Tileset contains grass (tile 0) and fence (tile 1) at 32x32
- Player sprite is 32x48 blue rectangle

### HUD Implementation

The HUD is a class instantiated by UIScene with three panel groups:
- **Top-left**: Day counter, Season (color-coded), Time (12-hour format)
- **Top-right**: Money display
- **Bottom-center**: Energy bar (green/yellow/red based on level)

All HUD elements use `setScrollFactor(0)` and high depth values (100+) to stay fixed on screen.

### Event-Driven Architecture

Systems communicate via events rather than direct coupling:
```typescript
// GameScene listens to ToolSystem events
toolSystem.events.on('tillSoil', (data) => {
  // Handle tile state change
});

// HUD listens to PlayerStats events
playerStats.events.on('energyChange', (energy, maxEnergy) => {
  // Update energy bar
});
```

**Important:** Always remove event listeners in `destroy()` or `shutdown()` methods to prevent memory leaks.

### Data Organization

**Items** (`src/data/items.ts`)
- Central item registry using `ITEMS` constant
- All tools defined with id, name, type, energyCost, icon, price
- Use helper functions: `getItem(id)`, `isTool(id)`, `getAllTools()`
- Tool IDs stored in `TOOL_IDS` constant for type safety

**Crops** (`src/data/crops.ts`)
- Central crop registry using `CROPS` constant
- Crop data includes: seedId, season, growth stages, sell price, regrow days
- Helper functions: `getCropData(id)`, `getCropDataBySeed(seedId)`, `getCropsBySeason(season)`
- Seed IDs stored in `SEED_IDS` constant, Crop IDs in `CROP_IDS`
- Quality system: NORMAL, SILVER, GOLD, IRIDIUM

**Maps** (`src/data/maps.ts`)
- Central map registry using `MAPS` constant - follows same pattern as items.ts
- 7 regions defined: VILLAGE, NEXDO_CITY, SHELLY_ISLAND, MISTY_JUNGLE, SNOWMAN_KINGDOM, UNDERWATER_KINGDOM, MINE
- Map data includes: dimensions, spawn points, transition zones, obstacles, farmable areas, special objects
- Programmatic obstacle patterns: `border`, `rectangle`, `line`, `custom`
- Helper functions: `getMapData(id)`, `getMapSpawnPoint(mapId, spawnId)`, `isMapUnlocked(mapId)`, `getAllUnlockedMaps()`, `getMapByName(name)`
- Enums: `MapId`, `SpawnPointId`, `TransitionType`
- **Unlock Status:** Set `unlocked: false` for locked maps, `unlocked: true` for accessible ones

**Region Connections** (`src/data/regionConnections.ts`)
- Defines all physical connections between the 7 regions
- Each connection specifies:
  - `from` and `to` MapIds
  - `transitionEffect`: WALK, TRAIN, DIVE, or MOUNTAIN
  - `unlockRequirement`: Defines what's needed to access
  - `bidirectional`: Whether connection works both ways
- **4 Unlock Requirement Types:**
  - `ALWAYS_UNLOCKED`: No requirements (Village ↔ Nexdo City)
  - `FRIENDSHIP`: Requires mascot friendship level (Village ↔ Shelly Island needs Dalring level 3)
  - `ITEM`: Requires specific item (Shelly Island ↔ Underwater Kingdom needs diving_gear)
  - `STORY_EVENT`: Requires story completion (Misty Jungle ↔ Snowman Kingdom needs mountain_path_opened)
- Helper functions:
  - `getConnection(from, to)`: Get connection data between two maps
  - `getConnectionsFrom(mapId)`: Get all connections from a map
  - `areRegionsConnected(from, to)`: Check if two regions are connected

### Testing Strategy

Tests use Vitest with custom Phaser mocking:
- Phaser is mocked in `src/__tests__/setup.ts` to avoid canvas errors
- Mock includes Scene, Events.EventEmitter, GameObjects.Sprite with `setVisible()` and `setAlpha()` for visibility testing
- All tests are isolated (no shared state between test suites)
- **Current coverage: 424 tests across 13 test files** ✅
  - **Data Layer:** Items (11), Crops (31), Maps (36), RegionConnections (25)
  - **Systems:** PlayerStats (25), TimeSystem (29), ToolSystem (32), MapManager (53), FarmingSystem (44)
  - **Entities:** FarmTile (21), Crop (23), ShippingBin (26), TransitionZone (22)
- **Progression System Tests:**
  - Friendship level tracking (0-10 per mascot)
  - Item unlock system (set-based)
  - Story event completion (set-based)
  - Region connection validation with unlock requirements
  - Transition effect types (Walk, Train, Dive, Mountain)

### Type Safety Considerations

- Player class uses `declare body` to avoid TypeScript override errors
- Use `as any` type assertions when passing Player to Phaser physics/scene methods
- InputManager stores no scene reference (removed to avoid unused variable warnings)
- Prefix unused parameters with `_` (e.g., `_direction`, `_timeData`)

### Input Handling Best Practices

**Critical: Single Key Press Detection**
- **Problem:** Phaser's `JustDown()` only returns true ONCE per key press
- **Solution:** Check input states ONCE at the start of each update frame and store results
- **Example:**
```typescript
update(): void {
  // ✅ CORRECT: Check input ONCE at the start
  const interactionPressed = this.inputManager.isInteractionPressed();

  // Use stored value throughout the frame
  if (interactionPressed) {
    // Check shipping bin
    if (this.shippingBin?.isPlayerNear()) {
      this.shippingUI.toggle();
    }
  }

  // Pass stored value to other systems
  this.checkTransitionZones(interactionPressed);

  // ❌ WRONG: Checking again will return false
  // if (this.inputManager.isInteractionPressed()) { ... }
}
```
- This prevents the "E key doesn't work" bug where multiple checks consume the single JustDown event

### Scene Data Passing

When launching UIScene, pass system instances via data object:
```typescript
this.scene.launch(GAME_SETTINGS.SCENE_KEYS.UI, {
  timeSystem: this.timeSystem,
  playerStats: this.playerStats,
});
```

Receive in UIScene's `init()` method - systems are already instantiated, don't create new ones.

### Configuration Management

All game constants live in `src/config.ts`:
- `GameConfig`: Phaser configuration (physics, rendering)
- `GAME_SETTINGS`: Scene keys, asset keys, map settings
- **Never hardcode** scene keys or asset keys - always use constants

### Multi-Region System

The game features 7 explorable regions with seamless transitions and persistent farm states.

#### Map Loading Pattern (GameScene)

Maps are loaded dynamically using the `loadRegion(mapId, spawnId?)` method:

```typescript
private loadRegion(mapId: MapId, spawnId?: SpawnPointId): void {
  const mapData = this.mapManager.getMapData(mapId);

  // 1. Update current map tracking
  this.currentMapId = mapId;
  this.mapManager.setCurrentMap(mapId);

  // 2. Create tilemap from pattern-based data
  this.createTilemapFromData(mapData);

  // 3. Create transition zones
  this.createTransitionZones(mapData);

  // 4. Create or restore farming system
  this.createFarmableAreas(mapData); // Restores saved farm state if exists

  // 5. Create special objects (shipping bins, etc.)
  this.createSpecialObjects(mapData);

  // 6. Position player at spawn point
  const spawn = this.mapManager.getSpawnPoint(mapId, spawnId);
  this.player.x = spawn.x * mapData.tileSize;
  this.player.y = spawn.y * mapData.tileSize;
}
```

#### Region Connection System

The game uses a connection-based travel system with unlock requirements:

**Connection Checking:**
```typescript
// For physical transitions (doors, walk zones)
if (!this.mapManager.canTransition(this.currentMapId, targetMapId)) {
  const requirement = this.mapManager.getUnlockRequirement(this.currentMapId, targetMapId);
  const mapData = this.mapManager.getMapData(targetMapId);
  this.regionLockUI.show(mapData.displayName, requirement);
  return;
}
```

**Fast Travel Distinction:**
- Fast travel checks `isMapUnlocked()` instead of `canTransition()`
- Bypasses physical connection requirements
- Pass `skipConnectionCheck: true` to `transitionToMap()` for fast travel

#### Transition Effects

The game features **4 different transition effects** based on connection type:

1. **WALK** (500ms fade): Simple region-to-region travel
2. **TRAIN** (800ms + text): Train station transitions with "Traveling by train..." overlay
3. **DIVE** (1000ms blue fade): Underwater transitions with blue color (RGB: 50, 100, 200)
4. **MOUNTAIN** (1200ms fade): Long mountain journey transitions

```typescript
private transitionToMap(targetMapId: MapId, spawnId?: SpawnPointId, skipConnectionCheck = false): void {
  // Get effect type from connection (if not fast travel)
  const effectType = skipConnectionCheck
    ? TransitionEffect.WALK
    : (this.mapManager.getTransitionEffect(this.currentMapId, targetMapId) || TransitionEffect.WALK);

  switch (effectType) {
    case TransitionEffect.TRAIN:
      this.trainTransition(targetMapId, spawnId);
      break;
    case TransitionEffect.DIVE:
      this.diveTransition(targetMapId, spawnId);
      break;
    case TransitionEffect.MOUNTAIN:
      this.mountainTransition(targetMapId, spawnId);
      break;
    default:
      this.walkTransition(targetMapId, spawnId);
  }
}
```

#### Map Transitions

Standard transitions use a **500ms black fade pattern**:

```typescript
private transitionToMap(targetMapId: MapId, spawnId?: SpawnPointId): void {
  this.isTransitioning = true;
  this.cameras.main.fadeOut(500, 0, 0, 0);

  this.time.delayedCall(500, () => {
    // Save current map farm state
    if (this.farmingSystem && this.currentMapId) {
      const farmState = this.farmingSystem.serialize();
      this.mapManager.saveFarmState(this.currentMapId, farmState);
    }

    // Load new region
    this.loadRegion(targetMapId, spawnId);

    // Fade in
    this.cameras.main.fadeIn(500, 0, 0, 0);
    this.time.delayedCall(500, () => {
      this.isTransitioning = false;
    });
  });
}
```

#### Transition Detection (update loop)

```typescript
update(): void {
  // IMPORTANT: Check input ONCE at start of frame
  const interactionPressed = this.inputManager.isInteractionPressed();

  // Check transition zones if not already transitioning
  if (!this.isTransitioning) {
    this.checkTransitionZones(interactionPressed); // Pass stored value
  }

  // Update proximity prompts for all zones
  this.transitionZones.forEach(zone => {
    zone.updateProximity(this.player.x, this.player.y);
  });
}

private checkTransitionZones(interactionPressed: boolean): void {
  for (const zone of this.transitionZones) {
    if (zone.canTrigger(this.player.x, this.player.y, interactionPressed)) {
      const transition = zone.getTransitionData();

      // Check if transition is allowed (connection + unlock requirements)
      if (!this.mapManager.canTransition(this.currentMapId, transition.targetMapId)) {
        // Show lock UI with requirement details
        const requirement = this.mapManager.getUnlockRequirement(this.currentMapId, transition.targetMapId);
        const targetMapData = this.mapManager.getMapData(transition.targetMapId);
        if (requirement && targetMapData) {
          this.regionLockUI.show(targetMapData.displayName, requirement);
        }
        break;
      }

      // Transition allowed
      this.transitionToMap(transition.targetMapId, transition.targetSpawnId);
      break; // Only one transition per frame
    }
  }
}
```

#### Farm State Persistence

Farm states are automatically saved and restored:
- Saved: Before transitioning away from a map with farms
- Restored: When loading a map with existing farm state
- Serialization includes: tile states (TILLED/PLANTED), watered status, crops with growth stage
- Each map's farm state is stored independently in MapManager

#### Fast Travel System

**FastTravelUI** (`src/ui/FastTravelUI.ts`):
- Container-based modal overlay (depth 1000+)
- Triggered by **M key** from anywhere
- Shows all 7 main regions except current map
- **Unlock Status Display:**
  - Unlocked maps: Blue background, clickable
  - Locked maps: Gray background with 🔒 icon, shows lock UI on click
- Checks `mapManager.isMapUnlocked()` for each destination
- Confirmation dialog before travel (prevents accidental clicks)
- Emits `requestFastTravel` event to GameScene
- **Lock UI Integration:** Emits `showRegionLock` event when locked map clicked

```typescript
// In GameScene create():
this.input.keyboard!.on('keydown-M', () => {
  if (!this.isTransitioning) {
    this.fastTravelUI.toggle();
  }
});

// Fast travel bypasses physical connections
this.events.on('requestFastTravel', (mapId: MapId) => {
  this.transitionToMap(mapId, SpawnPointId.DEFAULT, true); // skipConnectionCheck = true
});

// Show lock UI for locked destinations
this.events.on('showRegionLock', (regionName: string, requirement: UnlockRequirement) => {
  this.regionLockUI.show(regionName, requirement);
});
```

#### Region Lock UI

**RegionLockUI** (`src/ui/RegionLockUI.ts`):
- Beautiful modal overlay displayed when accessing locked regions
- **Visual Design:**
  - Dark background overlay (85% opacity)
  - Red-themed panel (0x1a1a2e) with red border (0xe74c3c)
  - Outer glow effect for emphasis
  - Large animated lock icon (72px) with pulsing animation
  - Red title text (#ff6b6b) with shadow for visibility
  - Divider line for visual separation
  - Large OK button (140x50) with hover animations
  - Fade-in animation for all elements (300ms)
- **Depth:** 2000+ (appears above all other UI)
- **Requirement Display:** Shows specific unlock requirements:
  - Friendship: "Become better friends with [Mascot] (Level X)"
  - Item: "You need [Item] to enter"
  - Story Event: "Complete [Event] to unlock"
- **Dismissal:** Click OK button or press any key to close
- Methods: `show(regionName, requirement)`, `hide()`, `isShowing()`, `destroy()`

#### Programmatic Tilemap Generation

Maps are generated from obstacle patterns (no Tiled JSON files):

```typescript
applyObstaclePattern(pattern: ObstaclePattern, mapData: MapData): void {
  switch (pattern.type) {
    case 'border':
      // Fence around entire perimeter
      break;
    case 'rectangle':
      // Filled rectangular area
      break;
    case 'line':
      // Line of tiles between two points
      break;
    case 'custom':
      // Array of specific {x, y} coordinates
      break;
  }
}
```

This allows procedural generation and easy map variations.

### Tool System Expansion

To add a new tool:
1. Add to `TOOL_IDS` in `src/data/items.ts`
2. Define item in `ITEMS` with energyCost
3. Generate icon in `PreloadScene.createToolIcons()`
4. Add handler method in `ToolSystem.handleToolEffect()`
5. Add event emission (e.g., `'newToolAction'`)
6. Listen for event in GameScene's `setupToolSystemEvents()`
7. Add to toolbar mapping in `GameScene.handleToolbarSelection()`
8. Write tests in `src/__tests__/systems/ToolSystem.test.ts`
