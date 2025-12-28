import Phaser from 'phaser';
import { GAME_SETTINGS } from '../config';
import { Player } from '../entities/Player';
import { InputManager } from '../systems/InputManager';
import { TimeSystem } from '../systems/TimeSystem';
import { PlayerStats } from '../systems/PlayerStats';
import { ToolSystem } from '../systems/ToolSystem';
import { FarmingSystem } from '../systems/FarmingSystem';
import { FishingSystem, FishingState, CaughtFish } from '../systems/FishingSystem';
import { InventorySystem } from '../systems/InventorySystem';
import { SaveSystem } from '../systems/SaveSystem';
import { ShippingBin } from '../entities/ShippingBin';
import { ShippingUI } from '../ui/ShippingUI';
import { DaySummaryUI } from '../ui/DaySummaryUI';
import { FastTravelUI } from '../ui/FastTravelUI';
import { RegionLockUI } from '../ui/RegionLockUI';
import { FishingMinigame } from '../ui/FishingMinigame';
import { FishCaughtUI } from '../ui/FishCaughtUI';
import { SaveIndicatorUI } from '../ui/SaveIndicatorUI';
import { SaveMenuUI, SaveMenuMode } from '../ui/SaveMenuUI';
import { PhoneUI } from '../ui/PhoneUI';
import { TOOL_IDS } from '../data/items';
import { SEED_IDS, CropQuality } from '../data/crops';
import { MapManager } from '../systems/MapManager';
import { TransitionZone } from '../entities/TransitionZone';
import { MapId, SpawnPointId, MapData, ObstaclePattern } from '../data/maps';
import { TransitionEffect } from '../data/regionConnections';
import { HangoutSystem, HangoutActivity } from '../systems/HangoutSystem';
import { HangoutAI } from '../systems/HangoutAI';
import { HangoutUI } from '../ui/HangoutUI';
import { AudioSystem } from '../systems/AudioSystem';
import { SettingsUI } from '../ui/SettingsUI';
import { SFXId } from '../data/audio';
import { EventBus, GameEvent } from '../systems/EventBus';

export class GameScene extends Phaser.Scene {
  private player!: Player;
  private inputManager!: InputManager;
  private map!: Phaser.Tilemaps.Tilemap;
  private groundLayer!: Phaser.Tilemaps.TilemapLayer;
  private obstaclesLayer!: Phaser.Tilemaps.TilemapLayer;
  private timeSystem!: TimeSystem;
  private playerStats!: PlayerStats;
  private toolSystem!: ToolSystem;
  private farmingSystem?: FarmingSystem; // Optional - not all maps have farms
  private fishingSystem!: FishingSystem;
  private inventorySystem!: InventorySystem;
  private hangoutSystem!: HangoutSystem;
  private hangoutAI!: HangoutAI;
  private hangoutUI!: HangoutUI;
  private shippingBin?: ShippingBin; // Optional - not all maps have shipping bins
  private mineEntrancePos?: { x: number; y: number }; // Mine entrance position
  private mineEntranceVisuals: Phaser.GameObjects.GameObject[] = []; // Store visuals for cleanup
  private shippingUI!: ShippingUI;
  private daySummaryUI!: DaySummaryUI;
  private fastTravelUI!: FastTravelUI;
  private regionLockUI!: RegionLockUI;
  private fishingMinigame!: FishingMinigame;
  private fishCaughtUI!: FishCaughtUI;
  private saveIndicatorUI!: SaveIndicatorUI;
  private saveMenuUI!: SaveMenuUI;
  private saveSystem!: SaveSystem;
  private audioSystem!: AudioSystem;
  private settingsUI!: SettingsUI;
  private phoneUI!: PhoneUI;
  private interactionPrompt?: Phaser.GameObjects.Text;

  // Map management
  private mapManager!: MapManager;
  private currentMapId!: MapId;
  private transitionZones: TransitionZone[] = [];
  private isTransitioning: boolean = false;
  private playerCollider?: Phaser.Physics.Arcade.Collider; // Track collider to destroy on map change

  constructor() {
    super({ key: GAME_SETTINGS.SCENE_KEYS.GAME });
  }

  create(): void {
    console.log('🎮 === GAME CONTROLS === 🎮');
    console.log('Movement: WASD or Arrow Keys (NOT mouse!)');
    console.log('Use Tool: SPACE');
    console.log('Interact: E');
    console.log('Fast Travel: M');
    console.log('Phone: P');
    console.log('Settings: O');
    console.log('========================');

    // CRITICAL: Reset state flags on scene (re)creation
    this.isTransitioning = false;
    this.transitionZones = [];

    // Initialize MapManager singleton
    this.mapManager = MapManager.getInstance();

    // Determine initial map (from scene data or default to VILLAGE)
    const sceneData = this.scene.settings.data as any;
    const fromMine = sceneData?.fromMine || false;
    const diedInMine = sceneData?.died || false;
    // When returning from mine, go to the mine entrance spawn point
    const mapId = fromMine ? (sceneData?.mapId || MapId.MINE) : (sceneData?.mapId || MapId.VILLAGE);
    const spawnId = sceneData?.spawnId || SpawnPointId.DEFAULT;

    if (fromMine) {
      console.log(`Returned from mine${diedInMine ? ' (died)' : ''}`);
      console.log('Scene data:', sceneData);
    }

    // Ensure input is enabled
    this.input.enabled = true;
    if (this.input.keyboard) {
      this.input.keyboard.enabled = true;
    }

    // Initialize game systems BEFORE loading map
    this.timeSystem = new TimeSystem(this);
    this.playerStats = new PlayerStats(100, 500);
    this.toolSystem = new ToolSystem(this, this.playerStats);
    this.fishingSystem = new FishingSystem(this);

    // Initialize inventory system with starting items (tools, seeds)
    // Reset first to ensure clean state, then initialize
    InventorySystem.reset();
    this.inventorySystem = InventorySystem.getInstance();
    this.inventorySystem.initializeStartingItems();

    // Start the time system
    this.timeSystem.start();

    // Set up time system event listeners
    this.setupTimeSystemEvents();

    // Initialize input manager
    this.inputManager = InputManager.getInstance();
    this.inputManager.initialize(this);
    console.log('InputManager initialized for GameScene');

    // Create interaction prompt (used for shipping bins and transitions)
    this.interactionPrompt = this.add.text(0, 0, 'Press E', {
      fontSize: '14px',
      color: '#ffffff',
      backgroundColor: '#000000',
      padding: { x: 6, y: 4 },
    });
    this.interactionPrompt.setOrigin(0.5);
    this.interactionPrompt.setDepth(100);
    this.interactionPrompt.setScrollFactor(0);
    this.interactionPrompt.setVisible(false);

    // Load initial region (creates map, player, farming system, etc.)
    this.loadRegion(mapId, spawnId);

    // Connect player to tool system
    this.player.setToolSystem(this.toolSystem);

    // Connect player to fishing system
    this.player.setFishingSystem(this.fishingSystem);

    // Connect player to inventory system
    this.player.setInventorySystem(this.inventorySystem);

    // Equip hoe as starting tool
    this.toolSystem.equipTool(TOOL_IDS.HOE);

    // Sync InventorySystem selection with ToolSystem
    this.inventorySystem.events.on('toolbarSelectionChanged', (index: number) => {
      const toolIds = [
        TOOL_IDS.HOE,
        TOOL_IDS.WATERING_CAN,
        TOOL_IDS.SCYTHE,
        TOOL_IDS.AXE,
        TOOL_IDS.PICKAXE,
        TOOL_IDS.FISHING_ROD,
      ];
      if (index < toolIds.length) {
        this.toolSystem.equipTool(toolIds[index]);
      }
    });

    // Set up tool system event listeners
    this.setupToolSystemEvents();

    // Create UIs
    this.shippingUI = new ShippingUI(this, this.shippingBin!);
    this.daySummaryUI = new DaySummaryUI(this);
    this.fastTravelUI = new FastTravelUI(this, this.mapManager);
    this.regionLockUI = new RegionLockUI(this);
    this.fishingMinigame = new FishingMinigame(this);
    this.fishCaughtUI = new FishCaughtUI(this);
    this.saveIndicatorUI = new SaveIndicatorUI(this);
    this.saveMenuUI = new SaveMenuUI(this, SaveMenuMode.SAVE);

    // Initialize save system
    this.saveSystem = SaveSystem.getInstance();
    this.saveSystem.initialize(this, this.timeSystem, this.playerStats, this.player);

    // Initialize audio system
    this.audioSystem = AudioSystem.getInstance();
    this.audioSystem.initialize(this);

    // Create settings UI
    this.settingsUI = new SettingsUI(this);

    // Create phone UI
    this.phoneUI = new PhoneUI(this);

    // Play initial region music
    this.audioSystem.playRegionMusic(mapId);

    // Set up save menu callbacks
    this.saveMenuUI.onSave$((slot: number) => {
      this.saveSystem.setCurrentSlot(slot);
      this.saveSystem.saveGame(slot);
      this.saveMenuUI.hide();
    });

    this.saveMenuUI.onClose$(() => {
      // Resume game time when save menu closes
      this.timeSystem.resume();
    });

    // Set up fishing system events
    this.setupFishingSystemEvents();

    // Initialize hangout system
    this.hangoutSystem = HangoutSystem.getInstance();
    this.hangoutAI = new HangoutAI(this);
    this.hangoutUI = new HangoutUI(this);
    this.hangoutUI.setHangoutAI(this.hangoutAI);
    this.setupHangoutSystemEvents();

    // Launch UI scene as overlay
    this.scene.launch(GAME_SETTINGS.SCENE_KEYS.UI, {
      timeSystem: this.timeSystem,
      playerStats: this.playerStats,
    });

    // Keyboard bindings
    console.log('Setting up keyboard bindings...');
    console.log('this.input.keyboard exists:', !!this.input.keyboard);

    if (!this.input.keyboard) {
      console.error('CRITICAL: this.input.keyboard is null!');
      // Try to create keyboard input
      this.input.keyboard = this.input.keyboard || new Phaser.Input.Keyboard.KeyboardPlugin(this.input);
    }

    this.input.keyboard.on('keydown-M', () => {
      try {
        console.log('M key pressed! isTransitioning:', this.isTransitioning, 'currentMap:', this.currentMapId);
        if (!this.isTransitioning) {
          console.log('Opening fast travel UI');
          if (this.fastTravelUI) {
            this.fastTravelUI.toggle();
            console.log('Fast travel UI toggled successfully');
          } else {
            console.error('fastTravelUI is not initialized!');
          }
        } else {
          console.log('Fast travel blocked by isTransitioning');
        }
      } catch (e) {
        console.error('Error in M key handler:', e);
      }
    });

    this.input.keyboard.on('keydown-ESC', () => {
      this.returnToMenu();
    });
    console.log('Keyboard bindings set up complete');

    // Save menu (F5)
    this.input.keyboard!.on('keydown-F5', () => {
      if (!this.isTransitioning && !this.saveMenuUI.isShowing()) {
        this.timeSystem.pause();
        this.saveMenuUI.show();
      }
    });

    // Quick save (Ctrl+S)
    this.input.keyboard!.on('keydown-S', (event: KeyboardEvent) => {
      if (event.ctrlKey && !this.isTransitioning) {
        event.preventDefault();
        this.saveSystem.saveGame();
      }
    });

    // Settings menu (O key)
    this.input.keyboard!.on('keydown-O', () => {
      if (!this.isTransitioning && !this.saveMenuUI.isShowing()) {
        this.settingsUI.toggle();
      }
    });

    // Phone (P key)
    this.input.keyboard!.on('keydown-P', () => {
      if (!this.isTransitioning && !this.saveMenuUI.isShowing() && !this.settingsUI.isShowing()) {
        this.phoneUI.toggle();
      }
    });

    // Listen for global game events via EventBus
    const eventBus = EventBus.getInstance();
    eventBus.on(GameEvent.FRIENDSHIP_LEVEL_UP, () => {
      this.audioSystem.playSFX(SFXId.FRIENDSHIP_UP);
    });
    eventBus.on(GameEvent.REGION_UNLOCK, () => {
      this.audioSystem.playSFX(SFXId.UNLOCK);
    });

    // Listen for fast travel requests
    this.events.on('requestFastTravel', (targetMapId: MapId) => {
      console.log(`🚀 Fast travel requested to ${targetMapId}`);
      // Skip connection check for fast travel (bypasses physical connections)
      this.transitionToMap(targetMapId, SpawnPointId.DEFAULT, true);
    });

    // Listen for region lock events from fast travel UI
    this.events.on('showRegionLock', (regionName: string, requirement: any) => {
      console.log(`🔒 Showing region lock UI for: ${regionName}`);
      this.regionLockUI.show(regionName, requirement);
    });
  }

  update(): void {
    try {
      // Safety check - ensure player exists
      if (!this.player || !this.player.active) {
        return;
      }

      // Get movement input from InputManager
      const input = this.inputManager.getMovementInput();

      // Check input states ONCE at the start of the frame
      const interactionPressed = this.inputManager.isInteractionPressed();

      // Calculate velocity based on input and player speed
      const speed = this.player.getSpeed();
      const velocityX = input.x * speed;
      const velocityY = input.y * speed;

      // Update player movement
      this.player.updateMovement(velocityX, velocityY);

    // Check for tool use key (Space)
    if (this.inputManager.isToolUsePressed()) {
      // Check if we're in fishing mode
      if (this.fishingSystem.isFishing()) {
        // If fish is hooked, try to hook it
        if (this.fishingSystem.getState() === FishingState.FISH_HOOKED) {
          this.player.hookFish();
        }
      } else if (this.player.hasFishingRodEquipped()) {
        // Try to start fishing if fishing rod is equipped
        this.player.tryFishing();
      } else {
        // Use regular tool
        this.player.useTool();
      }
    }

    // Check for toolbar hotkeys (1-6)
    const toolbarIndex = this.inputManager.getToolbarKeyPressed();
    if (toolbarIndex !== -1) {
      this.handleToolbarSelection(toolbarIndex);
    }

    // Check for interaction key (E) - use the stored value
    if (interactionPressed) {
      // Check if near mine entrance
      if (this.mineEntrancePos && this.isPlayerNearMineEntrance()) {
        this.enterMine();
      }
      // Check if near shipping bin
      else if (this.shippingBin && this.shippingBin.isPlayerNear(this.player.x, this.player.y)) {
        this.shippingUI.toggle();
      } else if (this.farmingSystem) {
        // Test planting functionality
        const direction = this.player.getDirection();
        const targetTile = this.toolSystem.getTargetTile(
          this.player.x,
          this.player.y,
          direction,
          GAME_SETTINGS.MAP.TILE_SIZE
        );

        // Test: Plant a parsnip seed
        const planted = this.farmingSystem.plantCrop(targetTile.tileX, targetTile.tileY, SEED_IDS.PARSNIP);
        if (planted) {
          console.log(`Planted parsnip at (${targetTile.tileX}, ${targetTile.tileY})`);
        } else {
          console.log('Cannot plant here - till the soil first!');
        }
      }
    }

    // Check for action key (Enter for generic actions)
    if (this.inputManager.isActionPressed()) {
      console.log('Action pressed at direction:', this.player.getDirection());
    }

    // Check for inventory key (for future inventory system)
    if (this.inputManager.isInventoryPressed()) {
      console.log('Inventory toggled');
    }

    // Check transition zones if not transitioning (pass the stored interaction state)
    if (!this.isTransitioning) {
      this.checkTransitionZones(interactionPressed);
    }

    // Update transition zone proximity prompts
    this.transitionZones.forEach(zone => {
      zone.updateProximity(this.player.x, this.player.y);
    });

    // Update hangout AI (mascot following behavior)
    if (this.hangoutSystem.isInHangout()) {
      const delta = this.game.loop.delta;
      this.hangoutAI.update(this.player.x, this.player.y, delta);
    }

    // Update interaction prompt
    this.updateInteractionPrompt();
    } catch (e) {
      console.error('GameScene update error:', e);
    }
  }

  /**
   * Load a region/map
   */
  private loadRegion(mapId: MapId, spawnId?: SpawnPointId): void {
    // Get map data
    const mapData = this.mapManager.getMapData(mapId);
    if (!mapData) {
      console.error(`Map ${mapId} not found!`);
      return;
    }

    // Store current map
    this.currentMapId = mapId;
    this.mapManager.setCurrentMap(mapId);

    // Update fishing system with current map
    if (this.fishingSystem) {
      this.fishingSystem.setCurrentMap(mapId);
    }

    // Create tilemap from map data
    this.createTilemapFromData(mapData);

    // Create transition zones
    this.createTransitionZones(mapData);

    // Create farmable areas (if any)
    this.createFarmableAreas(mapData);

    // Create special objects (shipping bins, etc.)
    this.createSpecialObjects(mapData);

    // Create or position player
    // Check if player exists AND has a valid scene reference
    const playerNeedsCreation = !this.player || !this.player.scene || this.player.scene !== this;

    if (playerNeedsCreation) {
      // Destroy old player if it exists but is invalid
      if (this.player) {
        console.log('Destroying stale player reference');
        try {
          this.player.destroy();
        } catch (e) {
          // Ignore errors from destroying invalid player
        }
      }

      // Create new player
      const spawnPoint = this.mapManager.getSpawnPoint(mapId, spawnId);
      if (!spawnPoint) {
        console.error(`Spawn point not found for map ${mapId}`);
        return;
      }

      const spawnX = spawnPoint.x * mapData.tileSize;
      const spawnY = spawnPoint.y * mapData.tileSize;

      console.log(`Creating player at spawn (${spawnPoint.x}, ${spawnPoint.y}) = world (${spawnX}, ${spawnY})`);

      this.player = new Player(this, spawnX, spawnY);

      // CRITICAL: Set player depth above tilemap layers
      this.player.setDepth(10);

      console.log(`✅ Player created! Texture: ${this.player.texture.key}, Visible: ${this.player.visible}, Active: ${this.player.active}, Depth: ${this.player.depth}, Size: ${this.player.width}x${this.player.height}`);

      if (spawnPoint.direction) {
        this.player.setDirection(spawnPoint.direction);
      }
    } else {
      // Repositioning for map transition
      const spawnPoint = this.mapManager.getSpawnPoint(mapId, spawnId);
      if (spawnPoint) {
        const newX = spawnPoint.x * mapData.tileSize;
        const newY = spawnPoint.y * mapData.tileSize;

        console.log(`Repositioning player to spawn point (${spawnPoint.x}, ${spawnPoint.y}) = world (${newX}, ${newY})`);

        // Reset player position
        this.player.setPosition(newX, newY);

        // CRITICAL: Reset player velocity to prevent stuck movement
        if (this.player.body) {
          this.player.body.setVelocity(0, 0);
        }

        // Make sure player is visible and properly layered
        this.player.setVisible(true);
        this.player.setActive(true);
        this.player.setAlpha(1);
        this.player.setDepth(10); // Ensure above tilemap layers

        if (spawnPoint.direction) {
          this.player.setDirection(spawnPoint.direction);
        }

        console.log(`Player repositioned. Visible: ${this.player.visible}, Active: ${this.player.active}, Depth: ${this.player.depth}, Position: (${this.player.x}, ${this.player.y})`);
      } else {
        console.error(`Spawn point not found for ${mapId}, ${spawnId}`);
      }
    }

    // Set up player collision with new map
    // First, destroy old collider if it exists
    if (this.playerCollider) {
      this.playerCollider.destroy();
      this.playerCollider = undefined;
      console.log('Old player collider destroyed');
    }

    // Create new collider
    if (this.player && this.obstaclesLayer) {
      this.playerCollider = this.physics.add.collider(this.player as any, this.obstaclesLayer);
      console.log('New player collider created');
    }

    // Update camera bounds
    const mapWidth = mapData.width * mapData.tileSize;
    const mapHeight = mapData.height * mapData.tileSize;
    console.log(`Setting camera bounds: ${mapWidth}x${mapHeight}`);
    this.cameras.main.setBounds(0, 0, mapWidth, mapHeight);
    this.physics.world.setBounds(0, 0, mapWidth, mapHeight);

    // Camera follows player
    if (this.player) {
      console.log(`Camera following player at (${this.player.x}, ${this.player.y})`);

      // Stop following old target (if any) and start fresh
      this.cameras.main.stopFollow();
      this.cameras.main.startFollow(this.player, true, 0.1, 0.1);

      // Immediately snap camera to player (no lerp delay)
      this.cameras.main.centerOn(this.player.x, this.player.y);

      console.log(`Camera centered on player. Camera position: (${this.cameras.main.scrollX}, ${this.cameras.main.scrollY})`);
    } else {
      console.error('Player not found when setting up camera!');
    }

    // Add entrance fade effect (on first load or returning from mine)
    const sceneData = this.scene.settings.data as any;
    const returningFromMine = sceneData?.fromMine || false;
    if (!spawnId || returningFromMine) {
      this.cameras.main.fadeIn(500, 0, 0, 0);
    }

    // Play region music
    if (this.audioSystem) {
      this.audioSystem.playRegionMusic(mapId);
    }
  }

  /**
   * Create tilemap from map data
   */
  private createTilemapFromData(mapData: MapData): void {
    // Destroy existing map if present
    if (this.map) {
      this.groundLayer?.destroy();
      this.obstaclesLayer?.destroy();
      this.map.destroy();
    }

    console.log(`Creating tilemap for ${mapData.displayName} (${mapData.width}x${mapData.height}), ground tile: ${mapData.groundTileIndex}`);

    // Create new tilemap
    this.map = this.make.tilemap({
      tileWidth: mapData.tileSize,
      tileHeight: mapData.tileSize,
      width: mapData.width,
      height: mapData.height,
    });

    // Verify tileset texture exists
    if (!this.textures.exists(GAME_SETTINGS.ASSET_KEYS.TILESET)) {
      console.error('Tileset texture not found!');
      return;
    }

    const tileset = this.map.addTilesetImage(
      GAME_SETTINGS.ASSET_KEYS.TILESET,
      GAME_SETTINGS.ASSET_KEYS.TILESET,
      mapData.tileSize,
      mapData.tileSize,
      0,
      0
    );

    if (!tileset) {
      console.error('Failed to create tileset!');
      return;
    }

    console.log(`Tileset created: ${tileset.name}, total tiles: ${tileset.total}`);

    // Create ground layer
    this.groundLayer = this.map.createBlankLayer('Ground', tileset)!;
    if (!this.groundLayer) {
      console.error('Failed to create ground layer!');
      return;
    }

    // Verify ground tile index is valid
    if (mapData.groundTileIndex >= tileset.total) {
      console.error(`Ground tile index ${mapData.groundTileIndex} exceeds tileset size ${tileset.total}`);
      return;
    }

    this.groundLayer.fill(mapData.groundTileIndex);
    console.log(`Ground layer filled with tile ${mapData.groundTileIndex}`);

    // Create obstacles layer
    this.obstaclesLayer = this.map.createBlankLayer('Obstacles', tileset)!;

    // Apply obstacle patterns
    mapData.obstacles.forEach(pattern => {
      this.applyObstaclePattern(pattern, mapData);
    });

    // Set collision
    this.obstaclesLayer.setCollisionByExclusion([-1]);
  }

  /**
   * Apply obstacle pattern to map
   */
  private applyObstaclePattern(pattern: ObstaclePattern, mapData: MapData): void {
    switch (pattern.type) {
      case 'border':
        // Border fence around map
        for (let x = 0; x < mapData.width; x++) {
          this.obstaclesLayer.putTileAt(pattern.tileIndex, x, 0);
          this.obstaclesLayer.putTileAt(pattern.tileIndex, x, mapData.height - 1);
        }
        for (let y = 0; y < mapData.height; y++) {
          this.obstaclesLayer.putTileAt(pattern.tileIndex, 0, y);
          this.obstaclesLayer.putTileAt(pattern.tileIndex, mapData.width - 1, y);
        }
        break;

      case 'rectangle':
        // Rectangular obstacle area
        const { x, y, width, height } = pattern.params;
        for (let ry = y; ry < y + height; ry++) {
          for (let rx = x; rx < x + width; rx++) {
            this.obstaclesLayer.putTileAt(pattern.tileIndex, rx, ry);
          }
        }
        break;

      case 'line':
        // Line of obstacles
        const { x1, y1, x2, y2 } = pattern.params;
        const line = new Phaser.Geom.Line(x1, y1, x2, y2);
        const points = line.getPoints(0, Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)));
        points.forEach(point => {
          this.obstaclesLayer.putTileAt(pattern.tileIndex, Math.floor(point.x), Math.floor(point.y));
        });
        break;

      case 'custom':
        // Custom tile placements
        if (pattern.params.tiles) {
          pattern.params.tiles.forEach((tile: { x: number; y: number }) => {
            this.obstaclesLayer.putTileAt(pattern.tileIndex, tile.x, tile.y);
          });
        }
        break;
    }
  }

  /**
   * Create transition zones from map data
   */
  private createTransitionZones(mapData: MapData): void {
    // Destroy existing zones
    this.transitionZones.forEach(zone => zone.destroy());
    this.transitionZones = [];

    console.log(`🚪 Creating ${mapData.transitionZones.length} transition zones for ${mapData.displayName}`);

    mapData.transitionZones.forEach(tzData => {
      const worldX = tzData.x * mapData.tileSize + (tzData.width * mapData.tileSize) / 2;
      const worldY = tzData.y * mapData.tileSize + (tzData.height * mapData.tileSize) / 2;
      const worldWidth = tzData.width * mapData.tileSize;
      const worldHeight = tzData.height * mapData.tileSize;

      const zone = new TransitionZone(this, worldX, worldY, worldWidth, worldHeight, tzData);
      this.transitionZones.push(zone);

      console.log(`  - ${tzData.type.toUpperCase()}: ${tzData.label || tzData.targetMapId} at tile (${tzData.x}, ${tzData.y}) = world (${worldX}, ${worldY})`);
    });
  }

  /**
   * Create farmable areas from map data
   */
  private createFarmableAreas(mapData: MapData): void {
    // Destroy existing farming system
    if (this.farmingSystem) {
      this.farmingSystem.destroy();
      this.farmingSystem = undefined;
    }

    // Create new farming system if map has farmable areas
    if (mapData.farmableAreas && mapData.farmableAreas.length > 0) {
      // For now, use first farmable area
      const area = mapData.farmableAreas[0];
      this.farmingSystem = new FarmingSystem(this, area, mapData.tileSize);

      // Restore saved farm state if it exists
      const savedState = this.mapManager.loadFarmState(mapData.id);
      if (savedState) {
        this.farmingSystem.deserialize(savedState);
      }
    }
  }

  /**
   * Create special objects from map data
   */
  private createSpecialObjects(mapData: MapData): void {
    // Destroy existing special objects
    if (this.shippingBin) {
      this.shippingBin.destroy();
      this.shippingBin = undefined;
    }
    this.mineEntrancePos = undefined;

    // Destroy old mine entrance visuals
    this.mineEntranceVisuals.forEach(visual => visual.destroy());
    this.mineEntranceVisuals = [];

    // Create objects from map data
    mapData.specialObjects?.forEach(objData => {
      switch (objData.type) {
        case 'shipping_bin':
          const binX = objData.x * mapData.tileSize + mapData.tileSize / 2;
          const binY = objData.y * mapData.tileSize + mapData.tileSize / 2;
          this.shippingBin = new ShippingBin(this, binX, binY, objData.x, objData.y);
          break;

        case 'mine_entrance':
          // Store mine entrance position and create visual
          const entranceX = objData.x * mapData.tileSize + mapData.tileSize / 2;
          const entranceY = objData.y * mapData.tileSize + mapData.tileSize / 2;
          this.mineEntrancePos = { x: entranceX, y: entranceY };
          this.createMineEntranceVisual(entranceX, entranceY);
          break;

        case 'well':
          // Future: Create well for refilling watering can
          break;

        case 'npc':
          // Future: Create NPC
          break;

        case 'sign':
          // Future: Create readable sign
          break;
      }
    });
  }

  private createMineEntranceVisual(x: number, y: number): void {
    // Create a visual for the mine entrance (dark hole)
    const entrance = this.add.graphics();
    entrance.fillStyle(0x1a1a1a, 1);
    entrance.fillRect(x - 24, y - 16, 48, 32);
    entrance.fillStyle(0x000000, 1);
    entrance.fillRect(x - 20, y - 12, 40, 24);
    entrance.setDepth(2);
    this.mineEntranceVisuals.push(entrance);

    // Add "MINE" text above entrance
    const label = this.add.text(x, y - 28, 'MINE', {
      fontSize: '12px',
      color: '#ffffff',
      backgroundColor: '#333333',
      padding: { x: 4, y: 2 },
    });
    label.setOrigin(0.5);
    label.setDepth(3);
    this.mineEntranceVisuals.push(label);

    // Add "Press E" prompt
    const prompt = this.add.text(x, y + 28, 'Press E to enter', {
      fontSize: '10px',
      color: '#aaaaaa',
    });
    prompt.setOrigin(0.5);
    prompt.setDepth(3);
    this.mineEntranceVisuals.push(prompt);
  }

  private isPlayerNearMineEntrance(): boolean {
    if (!this.mineEntrancePos) return false;
    const distance = Phaser.Math.Distance.Between(
      this.player.x, this.player.y,
      this.mineEntrancePos.x, this.mineEntrancePos.y
    );
    return distance < 48;
  }

  private enterMine(): void {
    console.log('Entering the mine...');
    this.isTransitioning = true;

    // Fade out
    this.cameras.main.fadeOut(500, 0, 0, 0);

    this.time.delayedCall(500, () => {
      // Stop UI scene
      this.scene.stop(GAME_SETTINGS.SCENE_KEYS.UI);
      // Start mine scene with entrance map info
      this.scene.start(GAME_SETTINGS.SCENE_KEYS.MINE, {
        entranceMapId: this.currentMapId,
      });
    });
  }

  /**
   * Transition to another map
   */
  private transitionToMap(targetMapId: MapId, spawnId?: SpawnPointId, skipConnectionCheck: boolean = false): void {
    console.log(`transitionToMap called: ${targetMapId}, isTransitioning: ${this.isTransitioning}, skipConnectionCheck: ${skipConnectionCheck}`);

    if (this.isTransitioning) {
      console.log('⚠️ Transition blocked - already transitioning');
      return;
    }

    // Check if transition is allowed (checks connection + unlock requirements)
    // Skip this check for fast travel which bypasses physical connections
    if (!skipConnectionCheck && !this.mapManager.canTransition(this.currentMapId, targetMapId)) {
      console.log('⚠️ Transition not allowed!');
      return;
    }

    console.log(`✅ Starting transition to ${targetMapId}`);
    this.isTransitioning = true;

    // Get transition effect type (for fast travel, default to WALK)
    const effectType = skipConnectionCheck
      ? TransitionEffect.WALK
      : (this.mapManager.getTransitionEffect(this.currentMapId, targetMapId) || TransitionEffect.WALK);

    // Apply appropriate transition effect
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
      case TransitionEffect.WALK:
      default:
        this.walkTransition(targetMapId, spawnId);
        break;
    }
  }

  /**
   * Walk transition (simple fade)
   */
  private walkTransition(targetMapId: MapId, spawnId?: SpawnPointId): void {
    this.cameras.main.fadeOut(500, 0, 0, 0);

    this.time.delayedCall(500, () => {
      this.cleanupMap();
      this.loadRegion(targetMapId, spawnId);
      this.cameras.main.fadeIn(500, 0, 0, 0);

      this.time.delayedCall(500, () => {
        this.isTransitioning = false;
        console.log(`✅ Walk transition complete`);
      });
    });
  }

  /**
   * Train transition (black fade with text)
   */
  private trainTransition(targetMapId: MapId, spawnId?: SpawnPointId): void {
    this.cameras.main.fadeOut(800, 0, 0, 0);

    this.time.delayedCall(800, () => {
      // Show "Traveling..." text
      const centerX = this.cameras.main.width / 2;
      const centerY = this.cameras.main.height / 2;

      const travelText = this.add.text(centerX, centerY, 'Traveling by train...', {
        fontSize: '24px',
        color: '#ffffff',
        fontStyle: 'bold',
      });
      travelText.setOrigin(0.5);
      travelText.setDepth(10000);
      travelText.setScrollFactor(0);

      this.time.delayedCall(1000, () => {
        travelText.destroy();
        this.cleanupMap();
        this.loadRegion(targetMapId, spawnId);
        this.cameras.main.fadeIn(800, 0, 0, 0);

        this.time.delayedCall(800, () => {
          this.isTransitioning = false;
          console.log(`✅ Train transition complete`);
        });
      });
    });
  }

  /**
   * Dive transition (blue underwater effect)
   */
  private diveTransition(targetMapId: MapId, spawnId?: SpawnPointId): void {
    // Blue fade for diving
    this.cameras.main.fadeOut(1000, 50, 100, 200);

    this.time.delayedCall(1000, () => {
      this.cleanupMap();
      this.loadRegion(targetMapId, spawnId);
      this.cameras.main.fadeIn(1000, 50, 100, 200);

      this.time.delayedCall(1000, () => {
        this.isTransitioning = false;
        console.log(`✅ Dive transition complete`);
      });
    });
  }

  /**
   * Mountain transition (longer fade for journey)
   */
  private mountainTransition(targetMapId: MapId, spawnId?: SpawnPointId): void {
    this.cameras.main.fadeOut(1200, 0, 0, 0);

    this.time.delayedCall(1200, () => {
      this.cleanupMap();
      this.loadRegion(targetMapId, spawnId);
      this.cameras.main.fadeIn(1200, 0, 0, 0);

      this.time.delayedCall(1200, () => {
        this.isTransitioning = false;
        console.log(`✅ Mountain transition complete`);
      });
    });
  }

  /**
   * Check if player triggers any transition zone
   */
  private checkTransitionZones(interactionPressed: boolean): void {
    // Debug logging
    if (interactionPressed) {
      console.log('🔑 E key pressed! Checking', this.transitionZones.length, 'zones');
      console.log('Player position:', this.player.x, this.player.y);
    }

    for (const zone of this.transitionZones) {
      if (zone.canTrigger(this.player.x, this.player.y, interactionPressed)) {
        const transition = zone.getTransitionData();
        console.log('✅ Zone triggered:', transition.targetMapId, transition.type);

        // Check if transition is possible
        const canTransition = this.mapManager.canTransition(this.currentMapId, transition.targetMapId);
        console.log(`🔒 Checking transition from ${this.currentMapId} to ${transition.targetMapId}: ${canTransition ? 'ALLOWED' : 'LOCKED'}`);

        if (!canTransition) {
          // Show lock UI with requirement
          const requirement = this.mapManager.getUnlockRequirement(this.currentMapId, transition.targetMapId);
          console.log('📋 Unlock requirement:', requirement);
          if (requirement) {
            const targetMapData = this.mapManager.getMapData(transition.targetMapId);
            if (targetMapData) {
              console.log(`❌ Showing lock UI for: ${targetMapData.displayName}`);
              this.regionLockUI.show(targetMapData.displayName, requirement);
            }
          }
          break;
        }

        // Transition is allowed
        console.log('✅ Transition allowed, starting transition to', transition.targetMapId);
        this.transitionToMap(transition.targetMapId, transition.targetSpawnId);
        break; // Only one transition at a time
      }
    }
  }

  /**
   * Clean up map before transition or exit
   */
  private cleanupMap(): void {
    // Save current farm state
    if (this.farmingSystem && this.currentMapId) {
      const farmState = this.farmingSystem.serialize();
      this.mapManager.saveFarmState(this.currentMapId, farmState);
    }

    // Destroy player collider
    if (this.playerCollider) {
      this.playerCollider.destroy();
      this.playerCollider = undefined;
    }

    // Destroy transition zones
    this.transitionZones.forEach(zone => zone.destroy());
    this.transitionZones = [];

    // Destroy special objects
    if (this.shippingBin) {
      this.shippingBin.destroy();
      this.shippingBin = undefined;
    }

    // Destroy farming system
    if (this.farmingSystem) {
      this.farmingSystem.destroy();
      this.farmingSystem = undefined;
    }

    // Destroy map layers
    if (this.groundLayer) {
      this.groundLayer.destroy();
    }
    if (this.obstaclesLayer) {
      this.obstaclesLayer.destroy();
    }
    if (this.map) {
      this.map.destroy();
    }
  }

  /**
   * Update interaction prompt visibility based on player position
   */
  private updateInteractionPrompt(): void {
    if (!this.interactionPrompt) return;

    // Check if near shipping bin
    const nearBin = this.shippingBin && this.shippingBin.isPlayerNear(this.player.x, this.player.y);

    if (nearBin) {
      // Position prompt above shipping bin in screen space
      const camX = this.shippingBin!.x - this.cameras.main.scrollX;
      const camY = this.shippingBin!.y - this.cameras.main.scrollY;
      this.interactionPrompt.setPosition(camX, camY - 30);
      this.interactionPrompt.setText('Press E to ship');
      this.interactionPrompt.setVisible(true);
    } else {
      this.interactionPrompt.setVisible(false);
    }
  }



  /**
   * Set up time system event listeners
   */
  private setupTimeSystemEvents(): void {
    // Listen for day change to process daily growth
    this.timeSystem.events.on('dayChange', () => {
      console.log('New day! Processing crop growth...');
      if (this.farmingSystem) {
        this.farmingSystem.processDailyGrowth();
      }
    });

    // Listen for hour changes to update night/day music
    this.timeSystem.events.on('hourChange', (data: { hour: number }) => {
      if (this.audioSystem) {
        // Night time is 22:00 - 06:00
        const isNight = data.hour >= 22 || data.hour < 6;
        this.audioSystem.setNightTime(isNight);
      }
    });

    // Listen for day end (2 AM) to process shipping
    this.timeSystem.events.on('dayEnd', () => {
      this.processDayEnd();
    });

    // Listen for season change (optional: reset tiles)
    // this.timeSystem.events.on('seasonChange', () => {
    //   if (this.farmingSystem) {
    //     this.farmingSystem.resetAllTiles();
    //   }
    // });
  }

  /**
   * Process end of day - sell shipped items and show summary
   */
  private processDayEnd(): void {
    if (!this.shippingBin) {
      // No shipping bin on this map, just continue to next day
      return;
    }

    const shippedItems = this.shippingBin.getShippedItems();
    const totalEarnings = this.shippingBin.calculateTotal();

    // Add money to player and track statistics
    if (totalEarnings > 0) {
      this.playerStats.addMoney(totalEarnings);
      this.saveSystem.incrementStat('totalEarnings', totalEarnings);
    }

    // Show day summary
    this.daySummaryUI.show(shippedItems, totalEarnings, () => {
      // Clear shipping bin after showing summary
      if (this.shippingBin) {
        this.shippingBin.clear();
      }
      console.log('Day summary closed. New day begins!');
    });
  }

  /**
   * Set up tool system event listeners
   */
  private setupToolSystemEvents(): void {
    // Listen for tool use events
    this.toolSystem.events.on('toolUsed', (data: any) => {
      console.log(`Tool used: ${data.toolId} at tile (${data.targetX}, ${data.targetY})`);
      // Play tool sound effect
      this.audioSystem.playToolSFX(data.toolId);
    });

    // Listen for farming system events
    if (this.farmingSystem) {
      this.farmingSystem.events.on('cropPlanted', () => {
        this.audioSystem.playSFX(SFXId.PLANT_SEED);
      });
    }

    // Listen for specific tool effects and connect to farming system
    this.toolSystem.events.on('tillSoil', (data: any) => {
      const tileX = data.x;
      const tileY = data.y;

      if (this.farmingSystem && this.farmingSystem.isFarmable(tileX, tileY)) {
        const success = this.farmingSystem.tillSoil(tileX, tileY);
        if (success) {
          console.log(`Tilled soil at (${tileX}, ${tileY})`);
        }
      } else {
        console.log(`Cannot till at (${tileX}, ${tileY}) - not farmable`);
      }
    });

    this.toolSystem.events.on('waterTile', (data: any) => {
      const tileX = data.x;
      const tileY = data.y;

      if (this.farmingSystem && this.farmingSystem.isFarmable(tileX, tileY)) {
        const success = this.farmingSystem.waterTile(tileX, tileY);
        if (success) {
          console.log(`Watered tile at (${tileX}, ${tileY})`);
        }
      }
    });

    this.toolSystem.events.on('harvestCrop', (data: any) => {
      const tileX = data.x;
      const tileY = data.y;

      if (this.farmingSystem && this.farmingSystem.isFarmable(tileX, tileY)) {
        const result = this.farmingSystem.harvestCrop(tileX, tileY);
        if (result.success && result.itemId && result.itemName && result.quality && result.sellPrice) {
          console.log(
            `Harvested ${result.itemName} (${result.quality}) - Add to shipping bin to sell!`
          );

          // Play harvest sound
          this.audioSystem.playSFX(SFXId.HARVEST_CROP);

          // Track statistics
          this.saveSystem.incrementStat('cropsHarvested', result.quantity || 1);

          // Add harvested item to shipping bin automatically
          if (this.shippingBin) {
            this.shippingBin.addItem(
              result.itemId,
              result.itemName,
              result.quantity || 1,
              result.quality,
              result.sellPrice
            );
          }
        }
      }
    });

    this.toolSystem.events.on('chopWood', (data: any) => {
      console.log(`Chopping wood at (${data.x}, ${data.y})`);
      // Future: Remove tree, add wood to inventory
    });

    this.toolSystem.events.on('breakRock', (data: any) => {
      console.log(`Breaking rock at (${data.x}, ${data.y})`);
      // Future: Remove rock, add stone/ore to inventory
    });

    this.toolSystem.events.on('startFishing', (data: any) => {
      console.log(`Starting fishing at (${data.x}, ${data.y})`);
      // Future: Start fishing minigame
    });

    // Listen for tool equipment changes
    this.toolSystem.events.on('toolEquipped', (toolId: string | null) => {
      if (toolId) {
        console.log(`Equipped tool: ${toolId}`);
      } else {
        console.log('Unequipped tool');
      }
    });
  }

  /**
   * Handle toolbar selection (1-6 keys)
   */
  private handleToolbarSelection(index: number): void {
    // Map toolbar index to tool IDs
    const tools = [
      TOOL_IDS.HOE,
      TOOL_IDS.WATERING_CAN,
      TOOL_IDS.SCYTHE,
      TOOL_IDS.AXE,
      TOOL_IDS.PICKAXE,
      TOOL_IDS.FISHING_ROD,
    ];

    if (index < tools.length) {
      this.toolSystem.equipTool(tools[index]);
    }
  }

  /**
   * Set up fishing system event listeners
   */
  private setupFishingSystemEvents(): void {
    // Update fishing system when map changes
    this.fishingSystem.setCurrentMap(this.currentMapId);

    // Update time context for fish availability
    this.timeSystem.events.on('hourChange', (data: { hour: number }) => {
      const timeData = this.timeSystem.getTimeData();
      this.fishingSystem.setTimeContext(timeData.season, data.hour);
    });

    // Set initial time context
    const initialTimeData = this.timeSystem.getTimeData();
    this.fishingSystem.setTimeContext(initialTimeData.season, initialTimeData.hour);

    // Start minigame when fish is hooked and player hooks it
    this.fishingSystem.events.on('startMinigame', (fish: any) => {
      console.log(`🎣 Starting fishing minigame for: ${fish.name}`);
      this.fishingMinigame.start(fish, (success: boolean, performance: number) => {
        this.fishingSystem.onMinigameComplete(success, performance);
      });
    });

    // Show caught fish UI
    this.fishingSystem.events.on('fishCaught', (caughtFish: CaughtFish) => {
      console.log(`🐟 Caught: ${caughtFish.fish.name} (${caughtFish.size}cm, ${caughtFish.quality})`);

      // Play fish catch sound
      this.audioSystem.playSFX(SFXId.FISH_CATCH);

      // Track statistics
      this.saveSystem.incrementStat('fishCaught');

      this.fishCaughtUI.show(caughtFish, () => {
        // Add fish to shipping bin for selling
        // FishQuality and CropQuality have the same values, so we can cast
        if (this.shippingBin) {
          this.shippingBin.addItem(
            caughtFish.fish.id,
            caughtFish.fish.name,
            1,
            caughtFish.quality as unknown as CropQuality,
            caughtFish.price
          );
        }
      });
    });

    // Handle fish escape
    this.fishingSystem.events.on('fishEscaped', (reason: string) => {
      console.log(`🐟 Fish escaped: ${reason}`);
    });

    // Log fishing events
    this.fishingSystem.events.on('fishingStarted', (spot: any) => {
      console.log(`🎣 Started fishing at: ${spot.name}`);
    });

    this.fishingSystem.events.on('fishBite', (fish: any) => {
      console.log(`🎣 Fish bite! Press SPACE to hook: ${fish.name}`);
      this.audioSystem.playSFX(SFXId.FISH_BITE);
    });
  }

  /**
   * Set up hangout system event listeners
   */
  private setupHangoutSystemEvents(): void {
    // Handle mascot comments during hangout (show speech bubble)
    this.hangoutAI.on('mascotComment', (data: { mascotId: string; mascotName: string; comment: string; x: number; y: number }) => {
      console.log(`💬 ${data.mascotName}: ${data.comment}`);
    });

    // Handle bonus applied during activities
    this.hangoutAI.on('bonusApplied', (data: { mascotId: string; activityType: string; bonusPoints: number }) => {
      console.log(`✨ Hangout bonus applied! +${data.bonusPoints} points for ${data.activityType}`);
    });

    // Handle hangout ending from UI
    this.events.on('hangoutEndedByUI', (result: { friendshipPointsAwarded: number; activitiesCompleted: number; finalMood: string }) => {
      console.log(`🤝 Hangout ended! +${result.friendshipPointsAwarded} friendship points, ${result.activitiesCompleted} activities`);
    });

    // Update game day in hangout system when day changes
    this.timeSystem.events.on('dayChange', (data: { day: number }) => {
      this.hangoutSystem.setGameDay(data.day);
    });

    // Trigger hangout activities based on game actions
    this.setupHangoutActivityTriggers();
  }

  /**
   * Set up triggers to detect when player does activities during hangout
   */
  private setupHangoutActivityTriggers(): void {
    // Farming activities
    this.toolSystem.events.on('tillSoil', () => {
      if (this.hangoutSystem.isInHangout()) {
        this.hangoutAI.triggerHelp(HangoutActivity.FARMING, this.player.x, this.player.y);
      }
    });

    this.toolSystem.events.on('waterTile', () => {
      if (this.hangoutSystem.isInHangout()) {
        this.hangoutAI.triggerHelp(HangoutActivity.FARMING, this.player.x, this.player.y);
      }
    });

    this.toolSystem.events.on('harvestCrop', () => {
      if (this.hangoutSystem.isInHangout()) {
        this.hangoutAI.triggerHelp(HangoutActivity.FARMING, this.player.x, this.player.y);
      }
    });

    // Mining activity
    this.toolSystem.events.on('breakRock', () => {
      if (this.hangoutSystem.isInHangout()) {
        this.hangoutAI.triggerHelp(HangoutActivity.MINING, this.player.x, this.player.y);
      }
    });

    // Fishing activity
    this.fishingSystem.events.on('fishCaught', () => {
      if (this.hangoutSystem.isInHangout()) {
        this.hangoutAI.triggerHelp(HangoutActivity.FISHING, this.player.x, this.player.y);
      }
    });
  }

  /**
   * Return to the menu scene
   */
  private returnToMenu(): void {
    this.cameras.main.fadeOut(300, 0, 0, 0);
    this.time.delayedCall(300, () => {
      // Clean up map-specific elements
      this.cleanupMap();

      // Clean up systems
      this.timeSystem.destroy();
      this.playerStats.destroy();
      this.toolSystem.destroy();
      this.fishingSystem.destroy();
      this.hangoutAI.destroy();
      this.hangoutUI.destroy();
      this.shippingUI.destroy();
      this.daySummaryUI.destroy();
      this.fastTravelUI.destroy();
      this.fishingMinigame.destroy();
      this.fishCaughtUI.destroy();
      this.saveIndicatorUI.destroy();
      this.saveMenuUI.destroy();
      this.saveSystem.destroy();
      this.settingsUI.destroy();
      this.phoneUI.destroy();
      this.audioSystem.stopAll();
      HangoutSystem.reset();
      SaveSystem.reset();
      AudioSystem.reset();

      // Stop UI scene
      this.scene.stop(GAME_SETTINGS.SCENE_KEYS.UI);

      // Reset managers
      this.inputManager.reset();
      this.mapManager.destroy();
      InventorySystem.reset();

      // Return to menu
      this.scene.start(GAME_SETTINGS.SCENE_KEYS.MENU);
    });
  }
}
