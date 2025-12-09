# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

bbnexdo Chronicles is a farming simulation browser game built with Phaser 3, TypeScript, and Vite. The game features a day/night cycle, seasonal progression, tool-based farming mechanics, and an energy/resource management system.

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
  ├── InputManager (singleton)
  └── Player (requires ToolSystem)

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
- Controls: WASD/Arrows (move), Space (use tool), E (interact), 1-6 (tool hotkeys), Tab/I (inventory), Enter (action)

### Entity Integration

**Player** (`src/entities/Player.ts`)
- Extends `Phaser.GameObjects.Sprite`
- **Critical:** Use `declare body: Phaser.Physics.Arcade.Body` to properly override base class
- Requires `setToolSystem(toolSystem)` call after instantiation
- Movement is blocked during tool use (`isUsingTool` flag)
- Tool usage calculates target tile based on facing direction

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

### Testing Strategy

Tests use Vitest with custom Phaser mocking:
- Phaser is mocked in `src/__tests__/setup.ts` to avoid canvas errors
- Mock includes Scene, Events.EventEmitter with working event system
- All tests are isolated (no shared state between test suites)
- Current coverage: Items (11 tests), PlayerStats (25 tests), TimeSystem (28 tests), ToolSystem (32 tests)

### Type Safety Considerations

- Player class uses `declare body` to avoid TypeScript override errors
- Use `as any` type assertions when passing Player to Phaser physics/scene methods
- InputManager stores no scene reference (removed to avoid unused variable warnings)
- Prefix unused parameters with `_` (e.g., `_direction`, `_timeData`)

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
