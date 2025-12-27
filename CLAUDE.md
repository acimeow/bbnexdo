# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

bbnexdo Chronicles is a farming simulation browser game built with Phaser 3, TypeScript, and Vite. The game features a day/night cycle, seasonal progression, tool-based farming mechanics, energy/resource management, and a multi-region map system with 7 explorable areas. The game includes a rich story progression system with 12 collectible memory fragments, 6 befriendable mascot characters with heart events, fishing and mining activities, combat system, and three distinct game endings. The game supports user authentication via Supabase with cloud save synchronization.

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
6. **MineScene** → Separate scene for mine exploration with combat
7. **FlashbackScene** → Cinematic memory fragment playback
8. **EndingScene** → Final choice sequence and ending cutscenes
9. **CreditsScene** → Scrolling credits with themed visuals based on ending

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
  ├── FastTravelUI (modal for fast travel)
  ├── SaveSystem (singleton - cloud + local saves)
  │   ├── SaveService (handles save operations)
  │   └── SaveIndicatorUI (status display)
  ├── StorySystem (singleton - story progression)
  │   ├── FriendshipSystem (friendship requirements)
  │   ├── MemorySystem (fragment requirements)
  │   ├── StoryFlags (flag checks)
  │   └── DialogueSystem (met mascots)
  ├── HeartEventTrigger (singleton - condition-based events)
  │   ├── FriendshipSystem (level requirements)
  │   ├── StoryFlags (flag requirements)
  │   ├── TimeSystem (time conditions)
  │   └── WeatherSystem (weather conditions)
  ├── HangoutSystem (singleton - mascot hangouts)
  ├── MessageSystem (singleton - daily messages)
  ├── FishingSystem (fishing mechanics)
  ├── CombatSystem (singleton - player combat)
  ├── WeatherSystem (daily weather)
  ├── DayNightSystem (visual overlays)
  └── CutsceneSystem (singleton - scripted sequences)

UIScene (overlay)
  └── HUD (requires TimeSystem & PlayerStats)

MineScene
  ├── MineSystem (floor generation, resources)
  ├── CombatSystem (enemy combat)
  └── MineHUD (floor, HP display)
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

**StorySystem** (`src/systems/StorySystem.ts`)
- **Singleton pattern** - manages main story progression through 9 stages (0-8)
- Tracks current story stage, triggered events, and completed events
- Auto-advances stages when conditions met (mascot levels, fragment count, story flags)
- **Events emitted:** `stageChanged`, `storyEventTriggered`, `storyEventCompleted`
- **Story stages:** 0 (just arrived) → 8 (ending triggered)
- Key methods: `getCurrentStage()`, `advanceStage()`, `triggerStoryEvent()`, `checkStageProgress()`

**StoryFlags** (`src/systems/StoryFlags.ts`)
- **Singleton** tracking all story progress variables
- Stores: general flags (boolean/number/string), completed events, secrets found, player choices
- Supports conditional checking with `checkConditions()` method
- Key methods: `setFlag()`, `getFlag()`, `hasFlag()`, `completeEvent()`, `recordChoice()`
- Fully serializable for save/load

**MemorySystem** (`src/systems/MemorySystem.ts`)
- **Singleton** managing collection of 12 memory fragments
- Tracks collected and viewed fragments (for "new" indicators)
- Checks fragment requirements (mascot level, fragment count, story flags)
- **Events emitted:** `fragmentCollected`, `allFragmentsCollected`, `storyProgressUpdated`
- Key methods: `collectFragment()`, `checkFragmentRequirements()`, `getFlashbackData()`

**CutsceneSystem** (`src/systems/CutsceneSystem.ts`)
- **Singleton** managing scripted story sequences
- **11 step types:** DIALOGUE, MOVE, ANIMATION, FADE, WAIT, CHOICE, SET_FLAG, GIVE_ITEM, CHANGE_FRIENDSHIP, PLAY_SOUND, SHAKE_CAMERA, EMOTE
- Supports branching narratives via player choices
- **Events emitted:** `cutsceneStart`, `stepStart`, `showDialogue`, `showChoices`, `cutsceneComplete`
- Key methods: `registerCutscene()`, `playCutscene()`, `advanceStep()`, `handleChoice()`

**HeartEventTrigger** (`src/systems/HeartEventTrigger.ts`)
- **Singleton** managing condition-based heart event triggering
- **Trigger conditions:** mascot friendship level, location (map + tile area), time conditions, weather, story flags, probability
- Maintains recently-triggered set (5 second cooldown)
- **Events emitted:** `heartEventTriggered`, `heartEventStarted`
- Key methods: `registerHeartEvent()`, `checkAllTriggers()`, `canTriggerEvent()`

**HangoutSystem** (`src/systems/HangoutSystem.ts`)
- **Singleton** managing hangout sessions with mascots
- **6 activity types:** FARMING, MINING, FISHING, EXPLORING, EATING, TALKING
- **4 mood levels:** HAPPY, CONTENT, NEUTRAL, TIRED
- Minimum friendship level: 3, max duration: 240 game minutes
- Mascot-specific bonuses (e.g., Catbbi +50% farming)
- Mood affects friendship points: HAPPY 1.5x, CONTENT 1.25x
- **Events emitted:** `hangoutAccepted`, `hangoutStarted`, `activityCompleted`, `moodChanged`, `hangoutEnded`

**MessageSystem** (`src/systems/MessageSystem.ts`)
- **Singleton** managing daily messages from mascots
- **4 message types:** HANGOUT_REQUEST, INFO, BIRTHDAY, EVENT
- Generates 1-3 hangout requests daily based on friendship levels
- 30% base chance + 5% per friendship level above min, capped at 80%
- Birthday reminders sent on birthday and day before
- **Events emitted:** `messagesGenerated`, `messageAdded`, `messageRead`, `messageResponded`

**FishingSystem** (`src/systems/FishingSystem.ts`)
- Per-scene instance managing all fishing mechanics
- **State machine:** IDLE → CASTING → WAITING → FISH_HOOKED → MINIGAME → REELING → CAUGHT/ESCAPED
- Fish selection based on: current map, season, time of day, fishing spot
- Weighted random selection by rarity (Common 50%, Uncommon 30%, Rare 15%, Legendary 5%)
- **Quality system:** Based on minigame performance (NORMAL, SILVER, GOLD, IRIDIUM)
- **Events emitted:** `fishingStarted`, `fishBite`, `fishCaught`, `fishEscaped`, `startMinigame`

**CombatSystem** (`src/systems/CombatSystem.ts`)
- **Singleton** managing player combat mechanics
- Player HP separate from energy (starts at 100 max HP)
- **4 weapons:** Fist, Rusty Sword, Iron Sword, Galaxy Sword (each with damage, knockback, attack speed, range)
- Invincibility frames: 1 second after taking damage
- **Events emitted:** `damageTaken`, `healed`, `attackStarted`, `playerDied`, `playerRespawned`, `weaponChanged`
- Death handling: respawn with 50% HP + 2 seconds invincibility

**MineSystem** (`src/systems/MineSystem.ts`)
- Manages mine exploration and resource gathering
- Procedural floor generation (rocks, enemies, ladders)
- Depth progression system (deeper floors have better rewards)
- Floor difficulty scaling

**WeatherSystem** (`src/systems/WeatherSystem.ts`)
- Daily weather generation based on season
- **Weather types:** SUNNY, CLOUDY, RAINY, STORMY, SNOWY, FOGGY
- Weather affects: crop growth, fish availability, mascot dialogue

**DayNightSystem** (`src/systems/DayNightSystem.ts`)
- Visual day/night cycle overlays
- **4 time periods:** MORNING (6-12), AFTERNOON (12-18), EVENING (18-22), NIGHT (22-6)
- Integrates with TimeSystem for hour tracking

**ShopSystem** (`src/systems/ShopSystem.ts`)
- Manages all shop transactions
- Multiple shops in different regions
- Daily stock rotation, seasonal items
- Purchase validation (sufficient money, inventory space)

**SaveSystem** (`src/systems/SaveSystem.ts`)
- **Singleton pattern** - Use `SaveSystem.getInstance()`
- Main save orchestration system that collects data from all game systems
- Supports both cloud (Supabase) and local (localStorage) saves
- **Auto-save triggers:** interval timer, day end, level up, heart event, fragment collected
- 3 save slots with full game state serialization
- **Events emitted:** `saveStarted`, `saveCompleted`, `saveFailed`, `loadStarted`, `loadCompleted`, `loadFailed`, `statusChanged`
- Key methods: `saveGame(slot)`, `loadGame(slot)`, `getSaveSlots()`, `deleteSave(slot)`, `exportSave(slot)`, `importSave(slot, file)`
- Handles beforeunload for emergency saves on browser close
- Statistics tracking: crops harvested, fish caught, monsters defeated, playtime

**SaveService** (`src/systems/SaveService.ts`)
- **Singleton** handling low-level save operations
- **Cloud operations:** `uploadSave()`, `downloadSave()`, `listCloudSaves()`, `deleteCloudSave()`
- **Local operations:** `saveLocal()`, `loadLocal()`, `listLocalSaves()`, `deleteLocal()`
- **Sync logic:** `syncSaves()` - compares cloud vs local, detects conflicts
- **Conflict resolution:** `resolveConflict(slot, 'cloud' | 'local' | 'newest')`
- **Export/Import:** JSON file export/import for manual backups
- localStorage key prefix: `bbnexdo_save_`
- Save version tracking for future migrations

### Authentication System

**Supabase Client** (`src/auth/supabase.ts`)
- Initializes Supabase client from environment variables
- `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` required
- Gracefully handles missing credentials (auth features disabled)
- Helper: `isSupabaseConfigured()` - checks if Supabase is available

**AuthService** (`src/auth/AuthService.ts`)
- **Singleton pattern** - Use `AuthService.getInstance()`
- Email/password authentication: `signUp()`, `signIn()`, `signOut()`
- OAuth support: `signInWithGoogle()` (redirects to Google OAuth)
- Password reset: `resetPassword(email)`
- Session management: `getCurrentUser()`, `getSession()`, `onAuthStateChange()`
- Player profile management: creates profile on signup, tracks playtime
- All methods return `AuthResult`: `{ success, user?, session?, error? }`

**LoginPage** (`src/auth/LoginPage.ts`)
- HTML-based login UI (not Phaser)
- Three forms: Login, Signup, Forgot Password
- Form validation with user-friendly error messages
- Google OAuth button integration
- Auto-checks for existing session on load
- Shows game container on successful auth

**Database Schema** (`supabase/schema.sql`)
- **player_profiles table:** id (UUID), display_name, created_at, last_played, total_playtime
- **game_saves table:** user_id, slot_number (1-3), save_data (JSONB), metadata columns
- Row Level Security enabled - users can only access their own data
- Auto-updated timestamps via trigger

**Environment Setup:**
```bash
# Copy .env.example to .env and fill in Supabase credentials
cp .env.example .env
# Get credentials from https://supabase.com/dashboard
```

**Application Startup Flow** (`src/main.ts`):
1. Window load event triggers
2. Check `isSupabaseConfigured()`:
   - **If false:** Skip auth, show game container directly, initialize Phaser game
   - **If true:** Initialize LoginPage, check for existing session
3. If existing session found → auto-start game
4. If no session → show login form
5. On successful auth → `initializeGame()` creates Phaser instance

**Graceful Degradation:**
- Game works fully offline without Supabase credentials
- Auth features simply disabled when `VITE_SUPABASE_URL` or `VITE_SUPABASE_ANON_KEY` missing
- Saves fall back to localStorage-only mode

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

**MemoryFragment** (`src/entities/MemoryFragment.ts`)
- Glowing, floating crystal entity placed in game world
- **Visual effects:** outer glow (pulsing alpha), pulsing ring, floating animation
- Interaction range: 48 pixels, shows "Press E to collect" prompt
- 12 fragment colors: WHITE, ORANGE, BROWN, GRAY, BLACK, GREEN, LIGHT_BLUE, GOLD, PURPLE, CYAN, RED, RAINBOW
- Checks requirements dynamically using MemorySystem

**MineRock** (`src/entities/MineRock.ts`)
- Breakable rock entity in mines
- Health points based on rock type
- Yields ores/gems when broken
- Visual damage states

**MineEnemy** (`src/entities/MineEnemy.ts`)
- AI-controlled enemy in mines
- Movement patterns, attack behavior
- HP, attack damage, knockback
- Drops items on defeat

**Bed** (`src/entities/Bed.ts`)
- Interactable bed entity for sleeping/day advance
- Shows confirmation UI before advancing day
- Triggers DaySummaryUI with earnings/events

**Shopkeeper** (`src/entities/Shopkeeper.ts`)
- NPC that manages shop interactions
- Proximity detection for shop UI trigger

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

**Endings** (`src/data/endings.ts`)
- Defines 3 game endings: `RETURN_TO_DUTY`, `STAY_AS_WE_ARE`, `TRUE_HARMONY`
- Each ending has: title, subtitle, description, unlock requirements, cutscene steps, epilogue text
- **True Harmony requirements:** All mascots Level 10 + all 12 fragments
- **Final choice requirements:** All mascots Level 8 + all 12 fragments
- Helper functions: `getEndingData()`, `getFinalChoices()`, `canUnlockTrueHarmony()`

**Story Events** (`src/data/storyEvents.ts`)
- Defines major story events: `THE_GATHERING`, `FIRST_DREAM`, `THE_TRUTH_EMERGES`, `THE_FINAL_NIGHT`
- Each event has: stage requirement, conditions, cutscene steps, flags to set
- **Stage progression:** 0 (just arrived) → 8 (ending triggered)

**Memory Fragments** (`src/data/memoryFragments.ts`)
- Defines all 12 memory fragments with locations, requirements, content
- **Requirement types:** NONE, MASCOT_LEVEL, ALL_MASCOTS_LEVEL, FRAGMENTS_COLLECTED, STORY_FLAG
- Each fragment has: name, location, mapId, tile coordinates, requirement, content, color, hint
- Helper functions: `getFragmentData()`, `getAllFragmentIds()`, `getTotalFragmentCount()`

**Flashbacks** (`src/data/flashbacks.ts`)
- Defines flashback cutscenes for each fragment
- Each flashback contains: id, title, cutscene steps, skippable flag
- Cutscene steps include dialogue, narration, fades, camera shakes

**Heart Events** (`src/data/heartEvents.ts`)
- Defines heart events for each mascot at friendship levels 2, 4, 6, 8, 10
- **6 mascots:** Catbbi, Dalring, MyngMyng, Hantatpung, Samhani, Woonbaby
- Each event has: conditions (level, location, time, weather, flags), cutscene steps, priority, repeatable flag

**Hangout Requests** (`src/data/hangoutRequests.ts`)
- Hangout request message templates for each mascot (3-5 variations each)
- Response options: "Let's do it!" or "Sorry, maybe later"
- Helper functions: `getRandomHangoutRequest()`, `getRandomBirthdayReminder()`

**Hangout Dialogue** (`src/data/hangoutDialogue.ts`)
- Dialogue lines for each mascot during hangout activities
- Organized by: mascot, activity type, mood level
- Each mascot has unique personality in dialogue

**Birthdays** (`src/data/birthdays.ts`)
- Defines birthday (day + season) for each mascot
- **Birthdays:** Catbbi (Spring 7), Dalring (Summer 14), MyngMyng (Autumn 21), Hantatpung (Winter 28), Samhani (Spring 28), Woonbaby (Summer 1)
- Helper functions: `getMascotBirthday()`, `isMascotBirthday()`, `getTodayBirthdays()`

**Fish** (`src/data/fish.ts`)
- Defines 24+ fish species with: name, rarity, size range, base price, season, time of day, locations
- **Rarities:** COMMON, UNCOMMON, RARE, LEGENDARY
- Quality multipliers: NORMAL 1.0x, SILVER 1.25x, GOLD 1.5x, IRIDIUM 2.0x
- Helper functions: `getFishData()`, `getAvailableFish()`, `generateFishSize()`, `calculateFishPrice()`

**Fishing Spots** (`src/data/fishingSpots.ts`)
- Defines fishing spot locations on each map
- Each spot has: map, tile coordinates, radius, bite time range, fish available
- Multiple spots per region (ocean, river, pond)
- Helper functions: `getFishingSpot()`, `getNearbyFishingSpot()`, `getFishAtSpot()`

**Mining** (`src/data/mining.ts`)
- Defines: ore types, gem types, rock configurations, floor layouts
- Difficulty scaling formulas
- Drop rate tables per floor depth
- Enemy spawn rates

**Shops** (`src/data/shops.ts`)
- Defines shops in each region
- **Shop types:** General Store, Seed Shop, Fish Market, Tool Shop, Mine Shop
- Each shop has: location, shopkeeper, stock list, seasonal items

**Seasons** (`src/data/seasons.ts`)
- Enhanced season data with weather probabilities
- **6 seasons:** SPRING, SUMMER, AUTUMN, WINTER, MYSTIC, DREAM (28 days each)
- TimeOfDay enum: MORNING, AFTERNOON, EVENING, NIGHT
- DayOfWeek enum: MONDAY through SUNDAY
- Helper functions: `getTimeOfDay()`, `getDayOfWeek()`, `getSeasonName()`

### Testing Strategy

Tests use Vitest with custom Phaser mocking:
- Phaser is mocked in `src/__tests__/setup.ts` to avoid canvas errors
- Mock includes Scene, Events.EventEmitter, GameObjects.Sprite with `setVisible()` and `setAlpha()` for visibility testing
- All tests are isolated (no shared state between test suites)
- **Current coverage: 750+ tests across 32+ test files**
- **Core Systems:**
  - **Data Layer:** Items (11), Crops (31), Maps (36), RegionConnections (25)
  - **Systems:** PlayerStats (25), TimeSystem (29), ToolSystem (32), MapManager (53), FarmingSystem (44)
  - **Entities:** FarmTile (21), Crop (23), ShippingBin (26), TransitionZone (22)
- **Story & Progression:**
  - StoryFlags (27), StorySystem (30+), MemorySystem (25), CutsceneSystem (28)
  - HeartEventTrigger (22), endings data, storyEvents data, memoryFragments data, flashbacks data, heartEvents data
- **Social Systems:**
  - HangoutSystem (31), MessageSystem (24)
  - hangoutRequests data, hangoutDialogue data, birthdays data
- **Activity Systems:**
  - FishingSystem (28), CombatSystem (25), WeatherSystem (18), DayNightSystem (15)
  - ShopSystem (20), MineSystem (22)
  - fish data, fishingSpots data, mining data, shops data
- **Auth & Save Systems:**
  - AuthService, SaveService, SaveSystem
  - SaveIndicatorUI, SaveMenuUI
- **Scene Tests:**
  - EndingScene (12) - choice flow, cutscene playback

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

### UI Components

**Story & Cutscene UI:**
- **CutsceneUI** (`src/ui/CutsceneUI.ts`) - Full-screen dialogue box with speaker name, choice selection, "Press SPACE to continue" prompt (depth 900+)
- **StoryProgressUI** (`src/ui/StoryProgressUI.ts`) - Modal showing current story stage, fragment progress, events completed
- **FlashbackUI** (`src/ui/FlashbackUI.ts`) - Dialogue box for flashback scenes with dark theme
- **MemoryCollectionUI** (`src/ui/MemoryCollectionUI.ts`) - Grid showing all 12 fragments, "NEW" badges, click to replay

**Social UI:**
- **HangoutUI** (`src/ui/HangoutUI.ts`) - Current hangout status, mood indicator, activity selection
- **PhoneUI** (`src/ui/PhoneUI.ts`) - Phone-style message inbox with two views (inbox list, detail view), type-specific colors

**Activity UI:**
- **FishingMinigame** (`src/ui/FishingMinigame.ts`) - Timing-based minigame, moving bar with target zone
- **FishCaughtUI** (`src/ui/FishCaughtUI.ts`) - Caught fish details with "NEW" badge for first catch
- **ShopUI** (`src/ui/ShopUI.ts`) - Modal shop interface with item grid, category tabs, hover tooltips
- **MineHUD** (`src/ui/MineHUD.ts`) - Overlay showing floor number, HP bar, enemy counter

**Game Flow UI:**
- **DaySummaryUI** (`src/ui/DaySummaryUI.ts`) - Enhanced with fishing/mining/combat stats, seasonal summary

**Save UI:**
- **SaveMenuUI** (`src/ui/SaveMenuUI.ts`) - Modal save slot selection with 3 slots, load/save/delete/export/import, cloud sync status indicator (depth 2000+)
- **SaveIndicatorUI** (`src/ui/SaveIndicatorUI.ts`) - Small corner icon showing save status (saving/saved/error) with animations (depth 1500+)

### Story Progression System

The game features a 9-stage story progression system:

**Story Stages:**
- Stage 0: Just arrived (haven't met anyone)
- Stage 1: Met all 6 mascots
- Stage 2: At least one mascot Level 5+
- Stage 3: First memory fragment found
- Stage 4: All mascots Level 5+
- Stage 5: Fragment 8 viewed (revelation)
- Stage 6: Fragment 11 viewed (The Fracture)
- Stage 7: Ready for ending (12 fragments, all Level 8+)
- Stage 8: Ending triggered

**Memory Fragment Progression:**
- Fragment 1: "The Beginning" (Village Shrine, no requirements)
- Fragments 2-7: Guardian-specific memories (requires specific mascot friendships)
- Fragment 8: "The Perfect Harmony" (requires all mascots Level 5+)
- Fragments 9-10: Progressive requirements
- Fragment 11: "The Fracture" (requires 10 fragments)
- Fragment 12: "The Choice" (requires all mascots Level 8+)

**Three Game Endings:**
1. **Return to Duty** - Player chooses to return to their original duty
2. **Stay As We Are** - Player chooses to stay with current life
3. **True Harmony** - Secret ending (requires all mascots Level 10 + all 12 fragments)

**Ending Flow:**
```typescript
// EndingScene phases
1. Intro Phase (common for all endings)
2. Choice Phase (player selects ending)
3. Ending Phase (cutscene based on choice)
4. Epilogue (text display)
5. Transition to CreditsScene
```

### Credits Scene

**CreditsScene** (`src/scenes/CreditsScene.ts`):
- Scrolling credits with themed colors based on ending achieved
- **Three visual themes:**
  - Return to Duty: Blue/gold
  - Stay As We Are: Pink
  - True Harmony: Green/rainbow with shimmer effect
- Displays: development credits, guardian names, region names, technology used, special thanks
- Controls: SPACE to speed up scroll, ESC to skip
- Auto-scrolls from bottom to top, shows "Press any key" when complete

### Save Data Structure

The `SaveData` interface defines the complete game state saved to cloud/local storage:

```typescript
interface SaveData {
  meta: {
    slot: number;
    playerName: string;
    day: number;
    season: string;
    year: number;
    location: string;
    playtime: number;      // seconds
    lastSaved: string;     // ISO timestamp
    version: string;
  };
  time: { minute, hour, day, season, year, totalDays };
  player: { energy, maxEnergy, money, position: {x, y}, currentMapId };
  inventory: { mainSlots, toolbarSlots, selectedToolbarIndex };
  friendships: Record<mascotId, { level, points, heartEventsCompleted[], ... }>;
  storyFlags: { flags, completedEvents[], secretsFound[], choicesMade };
  memory: { collectedFragments[], viewedFragments[], storyProgress };
  farmStates: Record<mapId, serializedFarmState>;
  achievements: string[];
  statistics: { cropsHarvested, fishCaught, monstersDefeated, daysPlayed, totalEarnings };
}
```

**Save/Load Integration:**
- SaveSystem initializes in GameScene's `create()` with: scene, timeSystem, playerStats, player position
- Auto-save triggers can be configured via `setAutoSaveConfig()`
- Quick save: Press designated key to save to current slot
- Access save menu: Opens SaveMenuUI for slot management
