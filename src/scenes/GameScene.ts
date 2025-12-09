import Phaser from 'phaser';
import { GAME_SETTINGS } from '../config';
import { Player } from '../entities/Player';
import { InputManager } from '../systems/InputManager';
import { TimeSystem } from '../systems/TimeSystem';
import { PlayerStats } from '../systems/PlayerStats';
import { ToolSystem } from '../systems/ToolSystem';
import { FarmingSystem } from '../systems/FarmingSystem';
import { ShippingBin } from '../entities/ShippingBin';
import { ShippingUI } from '../ui/ShippingUI';
import { DaySummaryUI } from '../ui/DaySummaryUI';
import { TOOL_IDS } from '../data/items';
import { SEED_IDS } from '../data/crops';

export class GameScene extends Phaser.Scene {
  private player!: Player;
  private inputManager!: InputManager;
  private map!: Phaser.Tilemaps.Tilemap;
  private groundLayer!: Phaser.Tilemaps.TilemapLayer;
  private obstaclesLayer!: Phaser.Tilemaps.TilemapLayer;
  private timeSystem!: TimeSystem;
  private playerStats!: PlayerStats;
  private toolSystem!: ToolSystem;
  private farmingSystem!: FarmingSystem;
  private shippingBin!: ShippingBin;
  private shippingUI!: ShippingUI;
  private daySummaryUI!: DaySummaryUI;
  private interactionPrompt?: Phaser.GameObjects.Text;

  constructor() {
    super({ key: GAME_SETTINGS.SCENE_KEYS.GAME });
  }

  create(): void {
    // Initialize game systems
    this.timeSystem = new TimeSystem(this);
    this.playerStats = new PlayerStats(100, 500);
    this.toolSystem = new ToolSystem(this, this.playerStats);

    // Initialize farming system with 8x8 farmable area
    // Position it in the bottom-left area of the map (starting at tile 2,12)
    this.farmingSystem = new FarmingSystem(
      this,
      { startX: 2, startY: 12, width: 8, height: 8 },
      GAME_SETTINGS.MAP.TILE_SIZE
    );

    // Start the time system
    this.timeSystem.start();

    // Set up time system event listeners
    this.setupTimeSystemEvents();

    // Initialize input manager
    this.inputManager = InputManager.getInstance();
    this.inputManager.initialize(this);

    // Create the tilemap from programmatically generated data
    this.createTilemap();

    // Create shipping bin near farmable area (tile 11, 14)
    const binTileX = 11;
    const binTileY = 14;
    const binX = binTileX * GAME_SETTINGS.MAP.TILE_SIZE + GAME_SETTINGS.MAP.TILE_SIZE / 2;
    const binY = binTileY * GAME_SETTINGS.MAP.TILE_SIZE + GAME_SETTINGS.MAP.TILE_SIZE / 2;
    this.shippingBin = new ShippingBin(this, binX, binY, binTileX, binTileY);

    // Create UIs
    this.shippingUI = new ShippingUI(this, this.shippingBin);
    this.daySummaryUI = new DaySummaryUI(this);

    // Create interaction prompt
    this.interactionPrompt = this.add.text(0, 0, 'Press E to ship', {
      fontSize: '14px',
      color: '#ffffff',
      backgroundColor: '#000000',
      padding: { x: 6, y: 4 },
    });
    this.interactionPrompt.setOrigin(0.5);
    this.interactionPrompt.setDepth(100);
    this.interactionPrompt.setScrollFactor(0);
    this.interactionPrompt.setVisible(false);

    // Create player at spawn point
    const spawnX = GAME_SETTINGS.MAP.SPAWN_X * GAME_SETTINGS.MAP.TILE_SIZE;
    const spawnY = GAME_SETTINGS.MAP.SPAWN_Y * GAME_SETTINGS.MAP.TILE_SIZE;
    this.player = new Player(this, spawnX, spawnY);

    // Connect tool system to player
    this.player.setToolSystem(this.toolSystem);

    // Equip hoe as starting tool (for testing)
    this.toolSystem.equipTool(TOOL_IDS.HOE);

    // Set up tool system event listeners
    this.setupToolSystemEvents();

    // Set up collision between player and obstacles layer
    this.physics.add.collider(this.player as any, this.obstaclesLayer);

    // Set up camera to follow player
    const mapWidth = GAME_SETTINGS.MAP.WIDTH * GAME_SETTINGS.MAP.TILE_SIZE;
    const mapHeight = GAME_SETTINGS.MAP.HEIGHT * GAME_SETTINGS.MAP.TILE_SIZE;

    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
    this.cameras.main.setBounds(0, 0, mapWidth, mapHeight);
    this.physics.world.setBounds(0, 0, mapWidth, mapHeight);

    // Add entrance fade effect
    this.cameras.main.fadeIn(500, 0, 0, 0);

    // Launch UI scene as overlay
    this.scene.launch(GAME_SETTINGS.SCENE_KEYS.UI, {
      timeSystem: this.timeSystem,
      playerStats: this.playerStats,
    });

    // Add ESC key to return to menu
    this.input.keyboard!.on('keydown-ESC', () => {
      this.returnToMenu();
    });
  }

  update(): void {
    // Get movement input from InputManager
    const input = this.inputManager.getMovementInput();

    // Calculate velocity based on input and player speed
    const speed = this.player.getSpeed();
    const velocityX = input.x * speed;
    const velocityY = input.y * speed;

    // Update player movement
    this.player.updateMovement(velocityX, velocityY);

    // Check for tool use key (Space)
    if (this.inputManager.isToolUsePressed()) {
      this.player.useTool();
    }

    // Check for toolbar hotkeys (1-6)
    const toolbarIndex = this.inputManager.getToolbarKeyPressed();
    if (toolbarIndex !== -1) {
      this.handleToolbarSelection(toolbarIndex);
    }

    // Check for interaction key (E)
    if (this.inputManager.isInteractionPressed()) {
      // Check if near shipping bin
      if (this.shippingBin.isPlayerNear(this.player.x, this.player.y)) {
        this.shippingUI.toggle();
      } else {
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

    // Update interaction prompt
    this.updateInteractionPrompt();
  }

  /**
   * Update interaction prompt visibility based on player position
   */
  private updateInteractionPrompt(): void {
    if (!this.interactionPrompt) return;

    // Check if near shipping bin
    const nearBin = this.shippingBin.isPlayerNear(this.player.x, this.player.y);

    if (nearBin) {
      // Position prompt above shipping bin in screen space
      const camX = this.shippingBin.x - this.cameras.main.scrollX;
      const camY = this.shippingBin.y - this.cameras.main.scrollY;
      this.interactionPrompt.setPosition(camX, camY - 30);
      this.interactionPrompt.setVisible(true);
    } else {
      this.interactionPrompt.setVisible(false);
    }
  }

  /**
   * Create the tilemap programmatically
   */
  private createTilemap(): void {
    // Create a blank tilemap
    this.map = this.make.tilemap({
      tileWidth: GAME_SETTINGS.MAP.TILE_SIZE,
      tileHeight: GAME_SETTINGS.MAP.TILE_SIZE,
      width: GAME_SETTINGS.MAP.WIDTH,
      height: GAME_SETTINGS.MAP.HEIGHT,
    });

    // Add tileset using the generated texture
    const tileset = this.map.addTilesetImage(
      GAME_SETTINGS.ASSET_KEYS.TILESET,
      GAME_SETTINGS.ASSET_KEYS.TILESET,
      GAME_SETTINGS.MAP.TILE_SIZE,
      GAME_SETTINGS.MAP.TILE_SIZE,
      0,
      0
    );

    // Create ground layer (all grass)
    this.groundLayer = this.map.createBlankLayer('Ground', tileset!)!;
    this.groundLayer.fill(0); // Fill with tile index 0 (grass)

    // Create obstacles layer
    this.obstaclesLayer = this.map.createBlankLayer('Obstacles', tileset!)!;

    // Add border fence (tile index 1)
    for (let x = 0; x < GAME_SETTINGS.MAP.WIDTH; x++) {
      this.obstaclesLayer.putTileAt(1, x, 0); // Top border
      this.obstaclesLayer.putTileAt(1, x, GAME_SETTINGS.MAP.HEIGHT - 1); // Bottom border
    }
    for (let y = 0; y < GAME_SETTINGS.MAP.HEIGHT; y++) {
      this.obstaclesLayer.putTileAt(1, 0, y); // Left border
      this.obstaclesLayer.putTileAt(1, GAME_SETTINGS.MAP.WIDTH - 1, y); // Right border
    }

    // Add some obstacles in the middle
    // Small wall in the center-top
    for (let i = 0; i < 3; i++) {
      this.obstaclesLayer.putTileAt(1, 8 + i, 6);
    }
    // Vertical wall
    this.obstaclesLayer.putTileAt(1, 8, 7);
    this.obstaclesLayer.putTileAt(1, 8, 8);
    this.obstaclesLayer.putTileAt(1, 10, 7);
    this.obstaclesLayer.putTileAt(1, 10, 8);

    // Small wall in the bottom-right area
    for (let i = 0; i < 3; i++) {
      this.obstaclesLayer.putTileAt(1, 14 + i, 11);
    }

    // Set collision for obstacles
    this.obstaclesLayer.setCollisionByExclusion([-1]);
  }


  /**
   * Set up time system event listeners
   */
  private setupTimeSystemEvents(): void {
    // Listen for day change to process daily growth
    this.timeSystem.events.on('dayChange', () => {
      console.log('New day! Processing crop growth...');
      this.farmingSystem.processDailyGrowth();
    });

    // Listen for day end (2 AM) to process shipping
    this.timeSystem.events.on('dayEnd', () => {
      this.processDayEnd();
    });

    // Listen for season change (optional: reset tiles)
    // this.timeSystem.events.on('seasonChange', () => {
    //   this.farmingSystem.resetAllTiles();
    // });
  }

  /**
   * Process end of day - sell shipped items and show summary
   */
  private processDayEnd(): void {
    const shippedItems = this.shippingBin.getShippedItems();
    const totalEarnings = this.shippingBin.calculateTotal();

    // Add money to player
    if (totalEarnings > 0) {
      this.playerStats.addMoney(totalEarnings);
    }

    // Show day summary
    this.daySummaryUI.show(shippedItems, totalEarnings, () => {
      // Clear shipping bin after showing summary
      this.shippingBin.clear();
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
    });

    // Listen for specific tool effects and connect to farming system
    this.toolSystem.events.on('tillSoil', (data: any) => {
      const tileX = data.x;
      const tileY = data.y;

      if (this.farmingSystem.isFarmable(tileX, tileY)) {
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

      if (this.farmingSystem.isFarmable(tileX, tileY)) {
        const success = this.farmingSystem.waterTile(tileX, tileY);
        if (success) {
          console.log(`Watered tile at (${tileX}, ${tileY})`);
        }
      }
    });

    this.toolSystem.events.on('harvestCrop', (data: any) => {
      const tileX = data.x;
      const tileY = data.y;

      if (this.farmingSystem.isFarmable(tileX, tileY)) {
        const result = this.farmingSystem.harvestCrop(tileX, tileY);
        if (result.success && result.itemId && result.itemName && result.quality && result.sellPrice) {
          console.log(
            `Harvested ${result.itemName} (${result.quality}) - Add to shipping bin to sell!`
          );

          // Add harvested item to shipping bin automatically
          this.shippingBin.addItem(
            result.itemId,
            result.itemName,
            result.quantity || 1,
            result.quality,
            result.sellPrice
          );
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
   * Return to the menu scene
   */
  private returnToMenu(): void {
    this.cameras.main.fadeOut(300, 0, 0, 0);
    this.time.delayedCall(300, () => {
      // Clean up systems
      this.timeSystem.destroy();
      this.playerStats.destroy();
      this.toolSystem.destroy();
      this.farmingSystem.destroy();
      this.shippingBin.destroy();
      this.shippingUI.destroy();
      this.daySummaryUI.destroy();

      // Stop UI scene
      this.scene.stop(GAME_SETTINGS.SCENE_KEYS.UI);

      // Reset input manager when leaving scene
      this.inputManager.reset();

      // Return to menu
      this.scene.start(GAME_SETTINGS.SCENE_KEYS.MENU);
    });
  }
}
