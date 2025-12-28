import Phaser from 'phaser';
import { Player } from '../entities/Player';
import { MineRock } from '../entities/MineRock';
import { MineEnemy } from '../entities/MineEnemy';
import { MineSystem, MineTileType, GeneratedFloor } from '../systems/MineSystem';
import { CombatSystem } from '../systems/CombatSystem';
import { InputManager } from '../systems/InputManager';
import { PlayerStats } from '../systems/PlayerStats';
import { InventorySystem } from '../systems/InventorySystem';
import { MineHUD } from '../ui/MineHUD';
import { MINE_CONSTANTS } from '../data/mining';

/**
 * MineScene - Dedicated scene for mine exploration
 *
 * Features:
 * - Procedurally generated floors
 * - Combat with enemies
 * - Mining rocks for resources
 * - Floor progression via ladders
 * - Exit to village
 */
export class MineScene extends Phaser.Scene {
  // Systems
  private mineSystem!: MineSystem;
  private combatSystem!: CombatSystem;
  private inputManager!: InputManager;
  private playerStats!: PlayerStats;
  private inventorySystem!: InventorySystem;

  // Player
  private player!: Player;

  // Entities
  private rocks: MineRock[] = [];
  private enemies: MineEnemy[] = [];


  // UI
  private mineHUD!: MineHUD;
  private ladderPrompt?: Phaser.GameObjects.Text;

  // State
  private currentFloorData: GeneratedFloor | null = null;
  private isTransitioning: boolean = false;
  private entranceMapId: string = '';

  // Physics groups
  private rockGroup!: Phaser.Physics.Arcade.Group;
  private enemyGroup!: Phaser.Physics.Arcade.Group;

  // Colliders (need to track for cleanup)
  private colliders: Phaser.Physics.Arcade.Collider[] = [];

  // Floor decorations (ladders, labels, etc.)
  private floorDecorations: Phaser.GameObjects.GameObject[] = [];

  constructor() {
    super({ key: 'MineScene' });
  }

  /**
   * Initialize with data from previous scene
   */
  init(data: { entranceMapId?: string; floor?: number }): void {
    this.entranceMapId = data.entranceMapId || 'village';
  }

  /**
   * Create scene
   */
  create(): void {
    // CRITICAL: Reset state on scene (re)creation
    this.isTransitioning = false;
    this.rocks = [];
    this.enemies = [];
    this.colliders = [];
    this.floorDecorations = [];
    this.currentFloorData = null;

    // Reset camera to ensure clean state
    this.cameras.main.resetFX();
    this.cameras.main.setAlpha(1);
    this.cameras.main.setVisible(true);

    // Get system instances
    this.mineSystem = MineSystem.getInstance();
    this.combatSystem = CombatSystem.getInstance();
    this.inputManager = InputManager.getInstance();
    this.playerStats = new PlayerStats();
    this.inventorySystem = InventorySystem.getInstance();

    // Initialize input manager
    this.inputManager.initialize(this);

    // Create physics groups
    this.rockGroup = this.physics.add.group();
    this.enemyGroup = this.physics.add.group();

    // Create mine textures if they don't exist
    this.createMineTextures();

    // Create initial floor
    this.currentFloorData = this.mineSystem.enterMine();
    this.buildFloor(this.currentFloorData);

    // Create HUD
    this.mineHUD = new MineHUD(this, this.mineSystem, this.combatSystem);

    // Create ladder prompt (hidden by default)
    this.ladderPrompt = this.add.text(0, 0, 'Press E', {
      fontSize: '14px',
      color: '#ffff00',
      backgroundColor: '#000000',
      padding: { x: 4, y: 2 },
    });
    this.ladderPrompt.setOrigin(0.5, 1);
    this.ladderPrompt.setDepth(200);
    this.ladderPrompt.setVisible(false);

    // Setup event listeners
    this.setupEventListeners();

    // Setup keyboard shortcuts for exiting mine
    this.input.keyboard!.on('keydown-ESC', () => {
      if (!this.isTransitioning) {
        this.confirmExit();
      }
    });

    this.input.keyboard!.on('keydown-M', () => {
      if (!this.isTransitioning) {
        this.confirmExit();
      }
    });

    // Setup camera
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
    this.cameras.main.setZoom(1.5);

    // Fade in
    this.cameras.main.fadeIn(300);

    console.log('⛏️ === MINE CONTROLS === ⛏️');
    console.log('Movement: WASD or Arrow Keys');
    console.log('Attack: SPACE');
    console.log('Mine Rock: E or SPACE (near rock)');
    console.log('Use Ladder: E');
    console.log('Exit Mine: M or ESC');
    console.log('===========================');
  }

  /**
   * Show exit confirmation or exit directly
   */
  private confirmExit(): void {
    // For now, just exit directly - could add confirmation UI later
    this.exitMine();
  }

  /**
   * Create mine textures programmatically
   */
  private createMineTextures(): void {
    const tileSize = MINE_CONSTANTS.TILE_SIZE;

    // Cave floor texture
    if (!this.textures.exists('mine_floor')) {
      const floorGraphics = this.add.graphics();
      floorGraphics.fillStyle(0x3a3a3a, 1);
      floorGraphics.fillRect(0, 0, tileSize, tileSize);
      // Add some variation
      floorGraphics.fillStyle(0x333333, 1);
      floorGraphics.fillRect(4, 4, 4, 4);
      floorGraphics.fillRect(20, 12, 4, 4);
      floorGraphics.fillRect(8, 24, 4, 4);
      floorGraphics.generateTexture('mine_floor', tileSize, tileSize);
      floorGraphics.destroy();
    }

    // Cave wall texture
    if (!this.textures.exists('mine_wall')) {
      const wallGraphics = this.add.graphics();
      wallGraphics.fillStyle(0x1a1a1a, 1);
      wallGraphics.fillRect(0, 0, tileSize, tileSize);
      wallGraphics.fillStyle(0x222222, 1);
      wallGraphics.fillRect(2, 2, tileSize - 4, 4);
      wallGraphics.generateTexture('mine_wall', tileSize, tileSize);
      wallGraphics.destroy();
    }

    // Ladder down texture
    if (!this.textures.exists('ladder_down')) {
      const ladderGraphics = this.add.graphics();
      ladderGraphics.fillStyle(0x8b4513, 1);
      // Sides
      ladderGraphics.fillRect(4, 0, 4, tileSize);
      ladderGraphics.fillRect(24, 0, 4, tileSize);
      // Rungs
      for (let i = 4; i < tileSize; i += 8) {
        ladderGraphics.fillRect(4, i, 24, 3);
      }
      ladderGraphics.generateTexture('ladder_down', tileSize, tileSize);
      ladderGraphics.destroy();
    }

    // Ladder up texture
    if (!this.textures.exists('ladder_up')) {
      const ladderGraphics = this.add.graphics();
      ladderGraphics.fillStyle(0xa0522d, 1);
      // Sides
      ladderGraphics.fillRect(4, 0, 4, tileSize);
      ladderGraphics.fillRect(24, 0, 4, tileSize);
      // Rungs
      for (let i = 4; i < tileSize; i += 8) {
        ladderGraphics.fillRect(4, i, 24, 3);
      }
      // Arrow indicator
      ladderGraphics.fillStyle(0x00ff00, 1);
      ladderGraphics.fillTriangle(16, 2, 10, 10, 22, 10);
      ladderGraphics.generateTexture('ladder_up', tileSize, tileSize);
      ladderGraphics.destroy();
    }

    // Ore textures for each type
    const oreColors: { [key: string]: number } = {
      stone: 0x808080,
      copper: 0xb87333,
      iron: 0xa19d94,
      gold: 0xffd700,
      iridium: 0x9400d3,
    };

    for (const [oreName, color] of Object.entries(oreColors)) {
      if (!this.textures.exists(`ore_${oreName}`)) {
        const oreGraphics = this.add.graphics();
        oreGraphics.fillStyle(0x555555, 1);
        oreGraphics.fillRect(0, 0, tileSize, tileSize);
        oreGraphics.fillStyle(color, 1);
        // Rock shape
        oreGraphics.fillCircle(16, 16, 12);
        oreGraphics.fillStyle(0x333333, 0.3);
        oreGraphics.fillCircle(20, 12, 4);
        oreGraphics.generateTexture(`ore_${oreName}`, tileSize, tileSize);
        oreGraphics.destroy();
      }
    }

    // Enemy textures
    const enemyColors: { [key: string]: number } = {
      slime: 0x00ff00,
      bat: 0x4a0080,
      shadow: 0x1a1a2e,
    };

    for (const [enemyName, color] of Object.entries(enemyColors)) {
      if (!this.textures.exists(`enemy_${enemyName}`)) {
        const enemyGraphics = this.add.graphics();
        enemyGraphics.fillStyle(color, 1);
        if (enemyName === 'slime') {
          // Blob shape
          enemyGraphics.fillEllipse(16, 20, 28, 20);
          enemyGraphics.fillStyle(0xffffff, 1);
          enemyGraphics.fillCircle(12, 16, 3);
          enemyGraphics.fillCircle(20, 16, 3);
        } else if (enemyName === 'bat') {
          // Wing shape
          enemyGraphics.fillTriangle(4, 16, 16, 8, 16, 24);
          enemyGraphics.fillTriangle(28, 16, 16, 8, 16, 24);
          enemyGraphics.fillCircle(16, 16, 6);
        } else {
          // Shadow shape
          enemyGraphics.fillCircle(16, 16, 14);
          enemyGraphics.fillStyle(0xff0000, 1);
          enemyGraphics.fillCircle(12, 14, 2);
          enemyGraphics.fillCircle(20, 14, 2);
        }
        enemyGraphics.generateTexture(`enemy_${enemyName}`, tileSize, tileSize);
        enemyGraphics.destroy();
      }
    }

    // Player texture (if not exists)
    if (!this.textures.exists('player')) {
      const playerGraphics = this.add.graphics();
      playerGraphics.fillStyle(0x4488ff, 1);
      playerGraphics.fillRect(4, 0, 24, 48);
      playerGraphics.fillStyle(0xffcc99, 1);
      playerGraphics.fillCircle(16, 10, 8);
      playerGraphics.generateTexture('player', 32, 48);
      playerGraphics.destroy();
    }

    // Ore particle
    if (!this.textures.exists('ore_particle')) {
      const particleGraphics = this.add.graphics();
      particleGraphics.fillStyle(0x888888, 1);
      particleGraphics.fillRect(0, 0, 4, 4);
      particleGraphics.generateTexture('ore_particle', 4, 4);
      particleGraphics.destroy();
    }
  }

  // Floor graphics container
  private floorGraphics?: Phaser.GameObjects.Graphics;
  private wallBodies: Phaser.Physics.Arcade.StaticGroup | null = null;

  /**
   * Build floor from generated data
   */
  private buildFloor(floorData: GeneratedFloor): void {
    const tileSize = MINE_CONSTANTS.TILE_SIZE;

    // Debug: Log floor info
    console.log(`Building floor ${floorData.floorNumber}`);
    console.log(`  Ladder UP at: (${floorData.ladderUpPosition.x}, ${floorData.ladderUpPosition.y})`);
    console.log(`  Ladder DOWN at: ${floorData.ladderDownPosition ? `(${floorData.ladderDownPosition.x}, ${floorData.ladderDownPosition.y})` : 'HIDDEN or NONE'}`);
    console.log(`  Player spawn: (${floorData.playerSpawn.x}, ${floorData.playerSpawn.y})`);
    console.log(`  Rocks: ${floorData.rocks.length}, Enemies: ${floorData.enemies.length}`);

    // Clear existing entities
    this.clearFloor();

    // Clear old floor graphics
    if (this.floorGraphics) {
      this.floorGraphics.destroy();
    }
    if (this.wallBodies) {
      this.wallBodies.clear(true, true);
    }

    // Create floor graphics
    this.floorGraphics = this.add.graphics();
    this.floorGraphics.setDepth(0);

    // Create wall collision group
    this.wallBodies = this.physics.add.staticGroup();

    // Draw floor tiles and create wall collisions
    for (let y = 0; y < floorData.height; y++) {
      for (let x = 0; x < floorData.width; x++) {
        const tileType = floorData.tiles[y][x];
        const pixelX = x * tileSize;
        const pixelY = y * tileSize;

        if (tileType === MineTileType.WALL) {
          // Draw wall
          this.floorGraphics.fillStyle(0x1a1a1a, 1);
          this.floorGraphics.fillRect(pixelX, pixelY, tileSize, tileSize);
          this.floorGraphics.fillStyle(0x222222, 1);
          this.floorGraphics.fillRect(pixelX + 2, pixelY + 2, tileSize - 4, 4);

          // Create collision body for wall
          const wallBody = this.add.rectangle(
            pixelX + tileSize / 2,
            pixelY + tileSize / 2,
            tileSize,
            tileSize
          );
          this.physics.add.existing(wallBody, true);
          this.wallBodies.add(wallBody);
          wallBody.setVisible(false);
        } else {
          // Draw floor
          this.floorGraphics.fillStyle(0x3a3a3a, 1);
          this.floorGraphics.fillRect(pixelX, pixelY, tileSize, tileSize);
          // Add some variation
          this.floorGraphics.fillStyle(0x333333, 1);
          this.floorGraphics.fillRect(pixelX + 4, pixelY + 4, 4, 4);
        }

        // Add ladder sprites
        if (tileType === MineTileType.LADDER_UP) {
          this.createLadderSprite(pixelX + tileSize / 2, pixelY + tileSize / 2, true);
        } else if (tileType === MineTileType.LADDER_DOWN) {
          this.createLadderSprite(pixelX + tileSize / 2, pixelY + tileSize / 2, false);
        }
      }
    }

    // Create player at spawn point
    const spawnX = floorData.playerSpawn.x * tileSize + tileSize / 2;
    const spawnY = floorData.playerSpawn.y * tileSize + tileSize / 2;

    // Always create a fresh player to avoid stale state issues
    if (this.player) {
      this.player.destroy();
    }
    this.player = new Player(this, spawnX, spawnY);

    // Ensure player is visible and on top of floor
    this.player.setDepth(10);
    this.player.setVisible(true);
    this.player.setAlpha(1);

    // Re-focus camera on player
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);

    // Create rocks
    for (const rockData of floorData.rocks) {
      const rock = new MineRock(
        this,
        rockData.x * tileSize + tileSize / 2,
        rockData.y * tileSize + tileSize / 2,
        rockData.x,
        rockData.y,
        rockData.oreType,
        floorData.floorNumber,
        rockData.containsLadder
      );

      this.rocks.push(rock);
      this.rockGroup.add(rock);

      // Listen for rock destruction
      rock.events.on('destroyed', this.onRockDestroyed, this);
    }

    // Create enemies
    for (const enemyData of floorData.enemies) {
      const enemy = new MineEnemy(
        this,
        enemyData.x * tileSize + tileSize / 2,
        enemyData.y * tileSize + tileSize / 2,
        enemyData.enemyType,
        floorData.config.difficulty
      );

      this.enemies.push(enemy);
      this.enemyGroup.add(enemy);

      // Listen for enemy death
      enemy.events.on('died', this.onEnemyDied, this);
    }

    // Setup collisions (store references for cleanup)
    if (this.wallBodies) {
      this.colliders.push(this.physics.add.collider(this.player, this.wallBodies));
      this.colliders.push(this.physics.add.collider(this.enemyGroup, this.wallBodies));
    }
    this.colliders.push(this.physics.add.collider(this.player, this.rockGroup));
    this.colliders.push(this.physics.add.collider(this.enemyGroup, this.rockGroup));

    // Player-enemy collision (damage)
    this.colliders.push(this.physics.add.overlap(
      this.player,
      this.enemyGroup,
      this.onPlayerEnemyCollision as Phaser.Types.Physics.Arcade.ArcadePhysicsCallback,
      undefined,
      this
    ));

    // Set world bounds
    this.physics.world.setBounds(
      0,
      0,
      floorData.width * tileSize,
      floorData.height * tileSize
    );

    // Update camera bounds
    this.cameras.main.setBounds(
      0,
      0,
      floorData.width * tileSize,
      floorData.height * tileSize
    );
  }

  /**
   * Create a ladder sprite using graphics
   */
  private createLadderSprite(x: number, y: number, isUp: boolean): void {
    const tileSize = MINE_CONSTANTS.TILE_SIZE;

    // Add glow background
    const glow = this.add.circle(x, y, tileSize * 0.6, isUp ? 0x00ff00 : 0xffff00, 0.3);
    glow.setDepth(0.5);
    this.floorDecorations.push(glow);

    const ladder = this.add.graphics();
    ladder.setPosition(x - tileSize / 2, y - tileSize / 2);

    // Ladder color - brighter for visibility
    const color = isUp ? 0xcd853f : 0xdaa520;
    ladder.fillStyle(color, 1);

    // Draw ladder sides
    ladder.fillRect(4, 0, 6, tileSize);
    ladder.fillRect(22, 0, 6, tileSize);

    // Draw rungs
    for (let i = 4; i < tileSize; i += 8) {
      ladder.fillRect(4, i, 24, 4);
    }

    // Add arrow indicator
    if (isUp) {
      ladder.fillStyle(0x00ff00, 1);
      ladder.fillTriangle(16, 2, 8, 12, 24, 12);
    } else {
      ladder.fillStyle(0xffff00, 1);
      ladder.fillTriangle(16, 30, 8, 20, 24, 20);
    }

    ladder.setDepth(1);
    this.floorDecorations.push(ladder);

    // Add label with background for visibility
    const labelText = isUp ? '↑ EXIT' : '↓ DOWN';
    const label = this.add.text(x, y - tileSize / 2 - 12, labelText, {
      fontSize: '12px',
      color: isUp ? '#00ff00' : '#ffff00',
      fontStyle: 'bold',
      backgroundColor: '#000000',
      padding: { x: 4, y: 2 },
    });
    label.setOrigin(0.5);
    label.setDepth(2);
    this.floorDecorations.push(label);
  }

  /**
   * Clear current floor entities
   */
  private clearFloor(): void {
    // Remove all colliders first
    for (const collider of this.colliders) {
      if (collider) {
        collider.destroy();
      }
    }
    this.colliders = [];

    // Destroy floor decorations (ladders, labels, glows)
    for (const decoration of this.floorDecorations) {
      if (decoration) {
        decoration.destroy();
      }
    }
    this.floorDecorations = [];

    // Destroy rocks
    for (const rock of this.rocks) {
      rock.destroy();
    }
    this.rocks = [];

    // Destroy enemies
    for (const enemy of this.enemies) {
      enemy.destroy();
    }
    this.enemies = [];

    // Clear groups
    if (this.rockGroup) {
      this.rockGroup.clear(true, true);
    }
    if (this.enemyGroup) {
      this.enemyGroup.clear(true, true);
    }
    if (this.wallBodies) {
      this.wallBodies.clear(true, true);
    }
  }

  /**
   * Setup event listeners
   */
  private setupEventListeners(): void {
    // Mine system events
    this.mineSystem.events.on('ladderRevealed', this.onLadderRevealed, this);

    // Combat system events
    this.combatSystem.events.on('playerDied', this.onPlayerDied, this);
  }

  /**
   * Update loop
   */
  update(_time: number, delta: number): void {
    try {
      if (this.isTransitioning) return;

      // Safety check - ensure player exists and is valid
      if (!this.player || !this.player.active || !this.player.body) return;

      // IMPORTANT: Check input ONCE at start of frame
      const interactionPressed = this.inputManager.isInteractionPressed();
      const toolUsePressed = this.inputManager.isToolUsePressed();

      // Update combat system
      this.combatSystem.update(delta);

    // Check ladder proximity and show prompt
    const nearLadder = this.updateLadderProximity();

    // Check ladder interactions FIRST (priority over mining)
    const usedLadder = nearLadder && interactionPressed ? this.useLadder(nearLadder) : false;

    // Update player input (movement + actions)
    this.updatePlayerInput(toolUsePressed, usedLadder ? false : interactionPressed);

    // Update enemies (filter out destroyed ones)
    this.enemies = this.enemies.filter(enemy => enemy.active);
    for (const enemy of this.enemies) {
      if (enemy.active && enemy.isAlive()) {
        enemy.update(delta, this.player.x, this.player.y);
      }
    }

    // Apply invincibility visual
    if (this.combatSystem.getIsInvincible()) {
      this.player.setAlpha(Math.sin(Date.now() * 0.02) * 0.3 + 0.7);
    } else {
      this.player.setAlpha(1);
    }
    } catch (e) {
      console.error('MineScene update error:', e);
    }
  }

  /**
   * Update player movement and actions
   */
  private updatePlayerInput(toolUsePressed: boolean, interactionPressed: boolean): void {
    if (!this.player || !this.player.body) return;

    const body = this.player.body as Phaser.Physics.Arcade.Body;
    const speed = 150;

    // Movement
    const movement = this.inputManager.getMovementInput();

    body.setVelocity(movement.x * speed, movement.y * speed);

    // Update player facing
    if (movement.x < 0) this.player.setFlipX(true);
    else if (movement.x > 0) this.player.setFlipX(false);

    // Check if near a rock for mining
    const nearRock = this.isNearRock();

    // SPACE key: Mine if near rock, otherwise attack
    if (toolUsePressed) {
      if (nearRock) {
        this.performMining();
      } else {
        this.performAttack();
      }
    }

    // E key: Also mines rocks (alternative control)
    if (interactionPressed) {
      this.performMining();
    }
  }

  /**
   * Check if player is near a minable rock
   */
  private isNearRock(): boolean {
    const miningRange = 48;
    for (const rock of this.rocks) {
      // Skip destroyed or broken rocks
      if (!rock.active || rock.isBroken()) continue;
      const distance = Phaser.Math.Distance.Between(
        this.player.x,
        this.player.y,
        rock.x,
        rock.y
      );
      if (distance < miningRange) {
        return true;
      }
    }
    return false;
  }

  /**
   * Perform attack
   */
  private performAttack(): void {
    try {
      // Calculate facing direction
      const facingAngle = this.player.flipX ? Math.PI : 0;

      const attackData = this.combatSystem.attack(this.player.x, this.player.y, facingAngle);

    if (attackData) {
      // Check for enemy hits
      const hitRadius = attackData.range;

      for (const enemy of this.enemies) {
        // Skip destroyed or dead enemies
        if (!enemy.active || !enemy.isAlive()) continue;

        const distance = Phaser.Math.Distance.Between(
          attackData.hitboxX,
          attackData.hitboxY,
          enemy.x,
          enemy.y
        );

        if (distance <= hitRadius) {
          // Calculate knockback direction
          const knockbackAngle = Phaser.Math.Angle.Between(
            this.player.x,
            this.player.y,
            enemy.x,
            enemy.y
          );

          const knockbackX = Math.cos(knockbackAngle) * attackData.knockback;
          const knockbackY = Math.sin(knockbackAngle) * attackData.knockback;

          const result = enemy.takeDamage(attackData.damage, knockbackX, knockbackY);

          if (result.killed) {
            // Handle drops
            this.handleEnemyDrops(result.drops, enemy.x, enemy.y);
          }
        }
      }

      // Visual feedback
      this.createAttackEffect(attackData.hitboxX, attackData.hitboxY);
    }
    } catch (e) {
      console.error('Attack error:', e);
    }
  }

  /**
   * Perform mining
   */
  private performMining(): void {
    try {
      // Filter out destroyed rocks first
      this.rocks = this.rocks.filter(rock => rock.active);

    // Find nearest rock in range
    const miningRange = 48;
    let nearestRock: MineRock | null = null;
    let nearestDistance = miningRange;

    for (const rock of this.rocks) {
      // Skip destroyed or broken rocks
      if (!rock.active || rock.isBroken()) continue;

      const distance = Phaser.Math.Distance.Between(
        this.player.x,
        this.player.y,
        rock.x,
        rock.y
      );

      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestRock = rock;
      }
    }

    if (nearestRock) {
      const result = nearestRock.hit(1);

      if (result.destroyed) {
        // Handle drops
        this.handleRockDrops(result.drops, nearestRock.x, nearestRock.y);

        // Remove from array
        const index = this.rocks.indexOf(nearestRock);
        if (index > -1) {
          this.rocks.splice(index, 1);
        }

        // Reveal ladder if hidden
        if (result.revealedLadder) {
          const coords = nearestRock.getTileCoords();
          this.mineSystem.revealLadder(coords.x, coords.y);
        }
      }

      // Use energy
      this.playerStats.removeEnergy(3);
    }
    } catch (e) {
      console.error('Mining error:', e);
    }
  }

  /**
   * Handle rock drops
   */
  private handleRockDrops(drops: { itemId: string; quantity: number }[], x: number, y: number): void {
    for (const drop of drops) {
      // Add to inventory
      this.inventorySystem.addItem(drop.itemId, drop.quantity);

      // Visual feedback
      this.createDropText(`+${drop.quantity}`, x, y);
    }
  }

  /**
   * Handle enemy drops
   */
  private handleEnemyDrops(drops: { itemId: string; quantity: number }[], x: number, y: number): void {
    for (const drop of drops) {
      this.inventorySystem.addItem(drop.itemId, drop.quantity);
      this.createDropText(`+${drop.quantity}`, x, y);
    }
  }

  /**
   * Create drop text effect
   */
  private createDropText(text: string, x: number, y: number): void {
    const dropText = this.add.text(x, y, text, {
      fontSize: '14px',
      color: '#ffff00',
      fontStyle: 'bold',
    });
    dropText.setOrigin(0.5);
    dropText.setDepth(100);

    this.tweens.add({
      targets: dropText,
      y: y - 30,
      alpha: 0,
      duration: 800,
      onComplete: () => dropText.destroy(),
    });
  }

  /**
   * Create attack visual effect
   */
  private createAttackEffect(x: number, y: number): void {
    const effect = this.add.circle(x, y, 20, 0xffffff, 0.5);
    effect.setDepth(50);

    this.tweens.add({
      targets: effect,
      scale: 1.5,
      alpha: 0,
      duration: 150,
      onComplete: () => effect.destroy(),
    });
  }

  /**
   * Check ladder proximity and update prompt
   * @returns 'up' | 'down' | null based on which ladder is near
   */
  private updateLadderProximity(): 'up' | 'down' | null {
    if (!this.currentFloorData || !this.ladderPrompt) return null;

    const tileSize = MINE_CONSTANTS.TILE_SIZE;
    const proximityThreshold = tileSize * 1.2; // Slightly more than one tile

    // Calculate ladder up pixel position
    const ladderUpX = this.currentFloorData.ladderUpPosition.x * tileSize + tileSize / 2;
    const ladderUpY = this.currentFloorData.ladderUpPosition.y * tileSize + tileSize / 2;

    // Check distance to ladder up
    const distToUp = Phaser.Math.Distance.Between(this.player.x, this.player.y, ladderUpX, ladderUpY);
    if (distToUp < proximityThreshold) {
      const isFloor1 = this.mineSystem.getCurrentFloor() <= 1;
      this.ladderPrompt.setText(isFloor1 ? 'Press E to Exit Mine' : 'Press E to Go Up');
      this.ladderPrompt.setPosition(ladderUpX, ladderUpY - tileSize / 2 - 10);
      this.ladderPrompt.setVisible(true);
      return 'up';
    }

    // Check ladder down if it exists and is visible
    if (this.currentFloorData.ladderDownPosition) {
      const ldPos = this.currentFloorData.ladderDownPosition;
      const tileType = this.currentFloorData.tiles[ldPos.y][ldPos.x];

      if (tileType === MineTileType.LADDER_DOWN) {
        const ladderDownX = ldPos.x * tileSize + tileSize / 2;
        const ladderDownY = ldPos.y * tileSize + tileSize / 2;

        const distToDown = Phaser.Math.Distance.Between(this.player.x, this.player.y, ladderDownX, ladderDownY);
        if (distToDown < proximityThreshold) {
          this.ladderPrompt.setText('Press E to Descend');
          this.ladderPrompt.setPosition(ladderDownX, ladderDownY - tileSize / 2 - 10);
          this.ladderPrompt.setVisible(true);
          return 'down';
        }
      }
    }

    // Not near any ladder
    this.ladderPrompt.setVisible(false);
    return null;
  }

  /**
   * Use a ladder
   * @returns true if ladder was used
   */
  private useLadder(direction: 'up' | 'down'): boolean {
    console.log(`useLadder called with direction: ${direction}`);
    if (direction === 'up') {
      this.goUp();
      return true;
    } else if (direction === 'down') {
      this.goDown();
      return true;
    }
    return false;
  }

  /**
   * Go to next floor (down)
   */
  private goDown(): void {
    if (this.isTransitioning) return;
    this.isTransitioning = true;

    console.log('Going down to next floor...');
    this.cameras.main.fadeOut(200);

    this.time.delayedCall(200, () => {
      const newFloor = this.mineSystem.descendFloor();
      if (newFloor) {
        this.currentFloorData = newFloor;
        this.buildFloor(newFloor);
        this.mineHUD.updateFloor(newFloor.floorNumber);
        console.log(`Now on floor ${newFloor.floorNumber}`);
      }

      this.cameras.main.fadeIn(200);
      this.time.delayedCall(200, () => {
        this.isTransitioning = false;
      });
    });
  }

  /**
   * Go to previous floor (up)
   */
  private goUp(): void {
    if (this.isTransitioning) {
      console.log('goUp blocked - already transitioning');
      return;
    }
    this.isTransitioning = true;

    const currentFloor = this.mineSystem.getCurrentFloor();
    console.log(`goUp called - current floor: ${currentFloor}`);

    // Check immediately if we should exit (floor 1)
    if (currentFloor <= 1) {
      console.log('On floor 1 - exiting mine directly');
      // Exit immediately without fade (more reliable)
      this.exitMine();
    } else {
      // Go up one floor with simple fade
      console.log('Ascending to previous floor...');
      this.cameras.main.fadeOut(200);

      this.time.delayedCall(200, () => {
        const newFloor = this.mineSystem.ascendFloor();
        if (newFloor) {
          this.currentFloorData = newFloor;
          this.buildFloor(newFloor);
          this.mineHUD.updateFloor(newFloor.floorNumber);
        }

        this.cameras.main.fadeIn(200);
        this.time.delayedCall(200, () => {
          this.isTransitioning = false;
        });
      });
    }
  }

  /**
   * Exit the mine
   */
  private exitMine(): void {
    console.log('Exiting mine to:', this.entranceMapId);

    // Mark as transitioning (may already be set by goUp)
    this.isTransitioning = true;

    // Clean up mine state
    this.mineSystem.exitMine();

    // Reset input manager keys (not keyboard listeners - those belong to the scene)
    this.inputManager.reset();

    // Simple, direct scene switch - no fades, no delays
    // Don't manually remove keyboard listeners - Phaser handles scene cleanup
    this.scene.start('GameScene', {
      fromMine: true,
      mapId: this.entranceMapId || 'mine',
      spawnId: 'mine_entrance', // Spawn at the mine entrance
    });
  }

  /**
   * Handle player-enemy collision
   */
  private onPlayerEnemyCollision(
    _player: Phaser.GameObjects.GameObject,
    enemyObj: Phaser.GameObjects.GameObject
  ): void {
    const enemy = enemyObj as MineEnemy;

    if (!enemy.isAlive() || !enemy.canAttack()) return;

    const damage = enemy.getContactDamage();
    const knockback = enemy.getKnockback();

    // Calculate knockback angle
    const angle = Phaser.Math.Angle.Between(enemy.x, enemy.y, this.player.x, this.player.y);

    const result = this.combatSystem.takeDamage(damage, knockback, angle);

    if (result.damageTaken > 0) {
      // Apply knockback to player
      const body = this.player.body as Phaser.Physics.Arcade.Body;
      body.setVelocity(result.knockbackX, result.knockbackY);

      // Update HUD
      this.mineHUD.updateHP(this.combatSystem.getHP(), this.combatSystem.getMaxHP());

      // Screen shake
      this.cameras.main.shake(100, 0.01);
    }
  }

  /**
   * Handle rock destruction
   */
  private onRockDestroyed(data: { revealedLadder: boolean; tileX: number; tileY: number }): void {
    if (data.revealedLadder && this.currentFloorData) {
      // Add ladder sprite
      const tileSize = MINE_CONSTANTS.TILE_SIZE;
      this.add.sprite(
        data.tileX * tileSize + tileSize / 2,
        data.tileY * tileSize + tileSize / 2,
        'ladder_down'
      ).setDepth(1);

      // Update tile data
      this.currentFloorData.tiles[data.tileY][data.tileX] = MineTileType.LADDER_DOWN;

      // Notification
      this.createDropText('Ladder Found!', data.tileX * tileSize, data.tileY * tileSize);
    }
  }

  /**
   * Handle enemy death
   */
  private onEnemyDied(_data: { drops: { itemId: string; quantity: number }[] }): void {
    // Drops are handled in update loop
  }

  /**
   * Handle ladder revealed event
   */
  private onLadderRevealed(_data: { x: number; y: number }): void {
    // Already handled in onRockDestroyed
  }

  /**
   * Handle player death
   */
  private onPlayerDied(): void {
    this.isTransitioning = true;

    // Death effect
    this.cameras.main.fadeOut(1000, 255, 0, 0);

    this.time.delayedCall(1500, () => {
      // Respawn at mine entrance
      this.combatSystem.fullRespawn();
      this.mineSystem.exitMine();
      this.scene.start('GameScene', {
        fromMine: true,
        mapId: this.entranceMapId,
        died: true,
      });
    });
  }

  /**
   * Shutdown scene - called automatically by Phaser when scene is stopped
   */
  shutdown(): void {
    console.log('MineScene shutdown called');

    // Clear floor entities and physics
    this.clearFloor();

    // Clean up floor graphics
    if (this.floorGraphics) {
      this.floorGraphics.destroy();
      this.floorGraphics = undefined;
    }
    if (this.wallBodies) {
      this.wallBodies.clear(true, true);
      this.wallBodies = null;
    }

    // Destroy player
    if (this.player) {
      this.player.destroy();
    }

    // Destroy HUD
    if (this.mineHUD) {
      this.mineHUD.destroy();
    }

    // Destroy ladder prompt
    if (this.ladderPrompt) {
      this.ladderPrompt.destroy();
      this.ladderPrompt = undefined;
    }

    // Remove event listeners from systems (not keyboard - Phaser cleans those up automatically)
    if (this.mineSystem) {
      this.mineSystem.events.off('ladderRevealed', this.onLadderRevealed, this);
    }
    if (this.combatSystem) {
      this.combatSystem.events.off('playerDied', this.onPlayerDied, this);
    }

    // Note: Don't remove keyboard listeners here - each scene has its own keyboard plugin
    // and Phaser automatically cleans them up when the scene is destroyed
  }
}
