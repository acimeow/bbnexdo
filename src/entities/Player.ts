import Phaser from 'phaser';
import { ToolSystem } from '../systems/ToolSystem';
import { InventorySystem, InventorySlot } from '../systems/InventorySystem';
import { ItemType, TOOL_IDS } from '../data/items';
import { FishingSystem } from '../systems/FishingSystem';
import { EffectsSystem } from '../systems/EffectsSystem';
import { ParticleType } from '../effects/Particles';

export type Direction = 'up' | 'down' | 'left' | 'right';

export class Player extends Phaser.GameObjects.Sprite {
  declare body: Phaser.Physics.Arcade.Body;
  private speed: number = 160;
  private currentDirection: Direction = 'down';
  private toolSystem: ToolSystem | null = null;
  private inventorySystem: InventorySystem | null = null;
  private fishingSystem: FishingSystem | null = null;
  private effectsSystem: EffectsSystem | null = null;
  private isUsingTool: boolean = false;
  private isFishing: boolean = false;

  // Dust trail tracking
  private dustTimer: number = 0;
  private dustInterval: number = 150; // ms between dust particles

  // Fishing visuals
  private fishingLine?: Phaser.GameObjects.Graphics;
  private fishingRodSprite?: Phaser.GameObjects.Sprite;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'player');

    // Add to scene
    scene.add.existing(this as any);
    scene.physics.add.existing(this as any);

    // Set up physics body
    this.body = this.body as Phaser.Physics.Arcade.Body;
    this.body.setSize(16, 16);
    this.body.setOffset(8, 24); // Offset for top-down view (centered at feet)
    this.body.setCollideWorldBounds(true);

    // Initialize animations if they exist
    this.createAnimations();
  }

  /**
   * Create walking animations for all four directions
   */
  private createAnimations(): void {
    const anims = this.scene.anims;

    // Check if animations already exist to avoid recreating them
    if (!anims.exists('idle_down')) {
      // For now, we'll create simple frame-based animations
      // In a real game, these would use sprite sheets

      // Idle states (single frame)
      anims.create({
        key: 'idle_down',
        frames: [{ key: 'player', frame: 0 }],
        frameRate: 1,
      });

      anims.create({
        key: 'idle_up',
        frames: [{ key: 'player', frame: 0 }],
        frameRate: 1,
      });

      anims.create({
        key: 'idle_left',
        frames: [{ key: 'player', frame: 0 }],
        frameRate: 1,
      });

      anims.create({
        key: 'idle_right',
        frames: [{ key: 'player', frame: 0 }],
        frameRate: 1,
      });

      // Walking animations (would normally cycle through frames)
      anims.create({
        key: 'walk_down',
        frames: [{ key: 'player', frame: 0 }],
        frameRate: 8,
        repeat: -1,
      });

      anims.create({
        key: 'walk_up',
        frames: [{ key: 'player', frame: 0 }],
        frameRate: 8,
        repeat: -1,
      });

      anims.create({
        key: 'walk_left',
        frames: [{ key: 'player', frame: 0 }],
        frameRate: 8,
        repeat: -1,
      });

      anims.create({
        key: 'walk_right',
        frames: [{ key: 'player', frame: 0 }],
        frameRate: 8,
        repeat: -1,
      });
    }

    // Start with idle animation (only if it exists)
    if (this.scene.anims.exists('idle_down')) {
      this.play('idle_down');
    }
  }

  /**
   * Set the tool system for the player
   */
  public setToolSystem(toolSystem: ToolSystem): void {
    this.toolSystem = toolSystem;

    // Listen for tool animation completion
    toolSystem.events.on('toolAnimationComplete', () => {
      this.isUsingTool = false;
    });
  }

  /**
   * Set the inventory system for the player
   */
  public setInventorySystem(inventorySystem: InventorySystem): void {
    this.inventorySystem = inventorySystem;
  }

  /**
   * Set the effects system for the player
   */
  public setEffectsSystem(effectsSystem: EffectsSystem): void {
    this.effectsSystem = effectsSystem;
  }

  /**
   * Set the fishing system for the player
   */
  public setFishingSystem(fishingSystem: FishingSystem): void {
    this.fishingSystem = fishingSystem;

    // Listen for fishing events
    fishingSystem.events.on('fishingStarted', () => {
      this.isFishing = true;
      this.stopMovement();
      this.playFishingCastAnimation();
    });

    fishingSystem.events.on('waitingForBite', () => {
      this.playFishingWaitAnimation();
    });

    fishingSystem.events.on('fishBite', () => {
      this.playFishingBiteAnimation();
    });

    fishingSystem.events.on('fishingEnded', () => {
      this.isFishing = false;
      this.cleanupFishingVisuals();
    });

    fishingSystem.events.on('fishCaught', () => {
      this.playFishingReelAnimation();
    });
  }

  /**
   * Get the currently equipped item from toolbar
   */
  public getEquippedItem(): InventorySlot {
    if (!this.inventorySystem) {
      return { item: null, quantity: 0 };
    }
    return this.inventorySystem.getEquippedItem();
  }

  /**
   * Check if the equipped item is a tool
   */
  public hasToolEquipped(): boolean {
    const equipped = this.getEquippedItem();
    return equipped.item?.type === ItemType.TOOL;
  }

  /**
   * Check if the equipped item is a seed
   */
  public hasSeedEquipped(): boolean {
    const equipped = this.getEquippedItem();
    return equipped.item?.type === ItemType.SEED;
  }

  /**
   * Check if the equipped item is a fishing rod
   */
  public hasFishingRodEquipped(): boolean {
    const equipped = this.getEquippedItem();
    return equipped.item?.id === TOOL_IDS.FISHING_ROD;
  }

  /**
   * Check if player is currently fishing
   */
  public isFishingActive(): boolean {
    return this.isFishing;
  }

  /**
   * Get the selected toolbar index
   */
  public getSelectedToolbarIndex(): number {
    if (!this.inventorySystem) {
      return 0;
    }
    return this.inventorySystem.getSelectedToolbarIndex();
  }

  /**
   * Set the selected toolbar slot
   */
  public setSelectedToolbarIndex(index: number): void {
    if (this.inventorySystem) {
      this.inventorySystem.setSelectedToolbarIndex(index);
    }
  }

  /**
   * Update player movement based on velocity
   * @param velocityX Horizontal velocity
   * @param velocityY Vertical velocity
   * @param delta Optional delta time for dust particles
   */
  public updateMovement(velocityX: number, velocityY: number, delta: number = 16): void {
    // Prevent movement during tool use or fishing
    if (this.isUsingTool || this.isFishing) {
      this.body.setVelocity(0, 0);
      return;
    }

    // Set velocity
    this.body.setVelocity(velocityX, velocityY);

    // Normalize diagonal movement
    if (velocityX !== 0 && velocityY !== 0) {
      this.body.setVelocity(
        velocityX * Math.SQRT1_2,
        velocityY * Math.SQRT1_2
      );
    }

    // Track if moving and create dust particles
    const isMoving = velocityX !== 0 || velocityY !== 0;
    if (isMoving) {
      this.dustTimer += delta;
      if (this.dustTimer >= this.dustInterval) {
        this.createDustParticles();
        this.dustTimer = 0;
      }
    } else {
      this.dustTimer = 0;
    }

    // Update animation based on movement
    this.updateAnimation(velocityX, velocityY);
  }

  /**
   * Create dust particles at player's feet
   */
  private createDustParticles(): void {
    if (!this.effectsSystem || !this.effectsSystem.isInitialized()) return;

    // Spawn dust at player's feet (offset below sprite)
    this.effectsSystem.spawnParticles(
      ParticleType.DUST,
      this.x,
      this.y + 20,
      { count: 2 }
    );
  }

  /**
   * Update animation based on movement direction
   */
  private updateAnimation(velocityX: number, velocityY: number): void {
    const isMoving = velocityX !== 0 || velocityY !== 0;

    if (!isMoving) {
      // Play idle animation
      const idleKey = `idle_${this.currentDirection}`;
      if (this.scene.anims.exists(idleKey)) {
        this.play(idleKey, true);
      }
      return;
    }

    // Determine direction (prioritize vertical movement)
    if (velocityY > 0) {
      this.currentDirection = 'down';
    } else if (velocityY < 0) {
      this.currentDirection = 'up';
    } else if (velocityX < 0) {
      this.currentDirection = 'left';
    } else if (velocityX > 0) {
      this.currentDirection = 'right';
    }

    // Play walking animation
    const walkKey = `walk_${this.currentDirection}`;
    if (this.scene.anims.exists(walkKey)) {
      this.play(walkKey, true);
    }
  }

  /**
   * Get the player's current facing direction
   */
  public getDirection(): Direction {
    return this.currentDirection;
  }

  /**
   * Get the player's movement speed
   */
  public getSpeed(): number {
    return this.speed;
  }

  /**
   * Set the player's movement speed
   */
  public setSpeed(speed: number): void {
    this.speed = speed;
  }

  /**
   * Stop the player's movement
   */
  public stopMovement(): void {
    this.body.setVelocity(0, 0);
    const idleKey = `idle_${this.currentDirection}`;
    if (this.scene.anims.exists(idleKey)) {
      this.play(idleKey, true);
    }
  }

  /**
   * Get the player's physics body
   */
  public getBody(): Phaser.Physics.Arcade.Body {
    return this.body;
  }

  /**
   * Use the currently equipped item (tool or seed)
   * Returns object with success status and action type
   */
  public useEquippedItem(): { success: boolean; action: 'tool' | 'seed' | 'none' } {
    if (this.isUsingTool) {
      return { success: false, action: 'none' };
    }

    const equipped = this.getEquippedItem();
    if (!equipped.item) {
      return { success: false, action: 'none' };
    }

    // Check if it's a tool
    if (equipped.item.type === ItemType.TOOL) {
      return { success: this.useTool(), action: 'tool' };
    }

    // Check if it's a seed (handled by farming system via events)
    if (equipped.item.type === ItemType.SEED) {
      // Emit event for farming system to handle
      this.scene.events.emit('playerUseSeed', equipped.item, this.x, this.y, this.currentDirection);
      return { success: true, action: 'seed' };
    }

    return { success: false, action: 'none' };
  }

  /**
   * Use the currently equipped tool
   */
  public useTool(): boolean {
    if (!this.toolSystem) {
      return false;
    }

    if (this.isUsingTool) {
      return false;
    }

    // Check if equipped item is a tool
    const equipped = this.getEquippedItem();
    if (!equipped.item || equipped.item.type !== ItemType.TOOL) {
      return false;
    }

    // Calculate target tile based on facing direction
    const target = this.toolSystem.getTargetTile(this.x, this.y, this.currentDirection);

    // Use the tool (ToolSystem will handle selecting the right tool based on equipped item)
    const result = this.toolSystem.useTool(target.tileX, target.tileY, this.currentDirection);

    if (result.success) {
      this.isUsingTool = true;
      this.playToolAnimation();
    }

    return result.success;
  }

  /**
   * Play tool swing animation
   */
  private playToolAnimation(): void {
    // Create a simple tool swing animation
    // In the future, this can be expanded to show actual tool sprites
    const originalScale = this.scaleX;

    // Quick scale animation to simulate a swing
    this.scene.tweens.add({
      targets: this,
      scaleX: originalScale * 1.2,
      scaleY: originalScale * 1.2,
      duration: 100,
      yoyo: true,
      ease: 'Quad.easeOut',
    });

    // Spawn tool-specific particles
    this.spawnToolParticles();

    // Play attack animation based on direction
    const animKey = `tool_${this.currentDirection}`;
    if (this.scene.anims.exists(animKey)) {
      this.play(animKey);
    }
  }

  /**
   * Spawn particles based on currently equipped tool
   */
  private spawnToolParticles(): void {
    if (!this.effectsSystem || !this.effectsSystem.isInitialized()) return;

    const equipped = this.getEquippedItem();
    if (!equipped.item) return;

    // Calculate target position based on facing direction
    const tileSize = 32;
    let targetX = this.x;
    let targetY = this.y;

    switch (this.currentDirection) {
      case 'up':
        targetY -= tileSize;
        break;
      case 'down':
        targetY += tileSize;
        break;
      case 'left':
        targetX -= tileSize;
        break;
      case 'right':
        targetX += tileSize;
        break;
    }

    // Spawn particles based on tool type
    switch (equipped.item.id) {
      case TOOL_IDS.HOE:
        this.effectsSystem.spawnParticles(ParticleType.DIRT, targetX, targetY);
        break;
      case TOOL_IDS.WATERING_CAN:
        this.effectsSystem.spawnParticles(ParticleType.WATER, targetX, targetY - 10);
        break;
      case TOOL_IDS.SCYTHE:
        this.effectsSystem.spawnParticles(ParticleType.GRASS, targetX, targetY);
        break;
      case TOOL_IDS.AXE:
        this.effectsSystem.spawnParticles(ParticleType.WOOD, targetX, targetY);
        break;
      case TOOL_IDS.PICKAXE:
        this.effectsSystem.spawnParticles(ParticleType.MINING, targetX, targetY);
        break;
    }
  }

  /**
   * Check if player is using a tool
   */
  public isToolActive(): boolean {
    return this.isUsingTool;
  }

  /**
   * Set direction manually (useful for tool targeting)
   */
  public setDirection(direction: Direction): void {
    this.currentDirection = direction;
    // Only play animation if it exists
    const animKey = `idle_${direction}`;
    if (this.scene.anims.exists(animKey)) {
      this.play(animKey, true);
    }
  }

  /**
   * Try to start fishing at the player's position
   */
  public tryFishing(): boolean {
    if (!this.fishingSystem) {
      return false;
    }

    if (this.isFishing || this.isUsingTool) {
      return false;
    }

    // Check if fishing rod is equipped
    if (!this.hasFishingRodEquipped()) {
      return false;
    }

    // Calculate target position based on facing direction
    const tileSize = 32;
    let targetTileX = Math.floor(this.x / tileSize);
    let targetTileY = Math.floor(this.y / tileSize);

    switch (this.currentDirection) {
      case 'up':
        targetTileY -= 1;
        break;
      case 'down':
        targetTileY += 1;
        break;
      case 'left':
        targetTileX -= 1;
        break;
      case 'right':
        targetTileX += 1;
        break;
    }

    // Try to start fishing
    return this.fishingSystem.startFishing(this.x, this.y, targetTileX, targetTileY);
  }

  /**
   * Hook a fish (when fish bites and player presses action)
   */
  public hookFish(): boolean {
    if (!this.fishingSystem) {
      return false;
    }

    return this.fishingSystem.hookFish();
  }

  /**
   * Cancel fishing
   */
  public cancelFishing(): void {
    if (this.fishingSystem) {
      this.fishingSystem.cancelFishing();
    }
    this.isFishing = false;
    this.cleanupFishingVisuals();
  }

  /**
   * Play fishing cast animation
   */
  private playFishingCastAnimation(): void {
    // Create fishing line graphics
    this.fishingLine = this.scene.add.graphics();
    this.fishingLine.setDepth(this.depth - 1);

    // Simple scale animation for casting
    const originalScale = this.scaleX;
    this.scene.tweens.add({
      targets: this,
      scaleX: originalScale * 1.1,
      scaleY: originalScale * 0.9,
      duration: 200,
      yoyo: true,
      ease: 'Quad.easeOut',
    });

    // Add splash effect at water target
    this.scene.time.delayedCall(250, () => {
      this.createFishingSplash();
    });
  }

  /**
   * Create splash effect for fishing
   */
  private createFishingSplash(): void {
    if (!this.effectsSystem || !this.effectsSystem.isInitialized()) return;

    // Calculate target position based on facing direction
    const tileSize = 32;
    let targetX = this.x;
    let targetY = this.y;

    switch (this.currentDirection) {
      case 'up':
        targetY -= tileSize * 2;
        break;
      case 'down':
        targetY += tileSize * 2;
        break;
      case 'left':
        targetX -= tileSize * 2;
        break;
      case 'right':
        targetX += tileSize * 2;
        break;
    }

    // Spawn splash particles
    this.effectsSystem.spawnParticles(ParticleType.FISH_SPLASH, targetX, targetY);

    // Create ripple effect
    this.effectsSystem.createRipple(targetX, targetY);
  }

  /**
   * Play fishing wait animation (idle with rod)
   */
  private playFishingWaitAnimation(): void {
    // Draw the fishing line
    if (this.fishingLine) {
      this.updateFishingLine();
    }
  }

  /**
   * Update the fishing line visual
   */
  private updateFishingLine(): void {
    if (!this.fishingLine) return;

    this.fishingLine.clear();
    this.fishingLine.lineStyle(2, 0x8b4513);

    // Line goes from player to water
    const lineEndX = this.x;
    const lineEndY = this.y - 48;

    // Draw line
    this.fishingLine.beginPath();
    this.fishingLine.moveTo(this.x + 8, this.y - 8);
    this.fishingLine.lineTo(lineEndX, lineEndY);
    this.fishingLine.strokePath();
  }

  /**
   * Play animation when fish bites
   */
  private playFishingBiteAnimation(): void {
    // Shake the player sprite
    this.scene.tweens.add({
      targets: this,
      x: this.x + 3,
      duration: 50,
      yoyo: true,
      repeat: 3,
    });
  }

  /**
   * Play reel animation when catching fish
   */
  private playFishingReelAnimation(): void {
    // Pull back animation
    const originalY = this.y;
    this.scene.tweens.add({
      targets: this,
      y: originalY + 5,
      duration: 100,
      yoyo: true,
      ease: 'Quad.easeOut',
    });
  }

  /**
   * Clean up fishing visual elements
   */
  private cleanupFishingVisuals(): void {
    if (this.fishingLine) {
      this.fishingLine.destroy();
      this.fishingLine = undefined;
    }

    if (this.fishingRodSprite) {
      this.fishingRodSprite.destroy();
      this.fishingRodSprite = undefined;
    }
  }

  /**
   * Get the fishing system
   */
  public getFishingSystem(): FishingSystem | null {
    return this.fishingSystem;
  }
}
