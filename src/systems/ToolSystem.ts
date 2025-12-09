import Phaser from 'phaser';
import { Item, TOOL_IDS, getItem, isTool } from '../data/items';
import { PlayerStats } from './PlayerStats';

export interface ToolUseResult {
  success: boolean;
  reason?: string;
  energyUsed?: number;
}

export class ToolSystem {
  private scene: Phaser.Scene;
  private playerStats: PlayerStats;

  // Current equipped tool
  private equippedTool: string | null = null;

  // Watering can water level
  private wateringCanWater: number = 40; // Starts full

  // Tool animation state
  private isUsingTool: boolean = false;

  // Tool range (in tiles)
  private readonly TOOL_RANGE = 1;

  // Event emitter
  public events: Phaser.Events.EventEmitter;

  constructor(scene: Phaser.Scene, playerStats: PlayerStats) {
    this.scene = scene;
    this.playerStats = playerStats;
    this.events = new Phaser.Events.EventEmitter();
  }

  /**
   * Equip a tool
   */
  public equipTool(toolId: string | null): boolean {
    if (toolId === null) {
      this.equippedTool = null;
      this.events.emit('toolEquipped', null);
      return true;
    }

    if (!isTool(toolId)) {
      console.warn(`Cannot equip ${toolId} - not a tool`);
      return false;
    }

    this.equippedTool = toolId;
    this.events.emit('toolEquipped', toolId);
    return true;
  }

  /**
   * Get currently equipped tool
   */
  public getEquippedTool(): Item | null {
    if (!this.equippedTool) return null;
    return getItem(this.equippedTool) || null;
  }

  /**
   * Get equipped tool ID
   */
  public getEquippedToolId(): string | null {
    return this.equippedTool;
  }

  /**
   * Check if currently using a tool
   */
  public isToolInUse(): boolean {
    return this.isUsingTool;
  }

  /**
   * Use the currently equipped tool
   */
  public useTool(targetX: number, targetY: number, direction: string): ToolUseResult {
    // Check if a tool is equipped
    if (!this.equippedTool) {
      return { success: false, reason: 'No tool equipped' };
    }

    // Check if already using a tool
    if (this.isUsingTool) {
      return { success: false, reason: 'Tool already in use' };
    }

    const tool = getItem(this.equippedTool);
    if (!tool) {
      return { success: false, reason: 'Invalid tool' };
    }

    // Check energy cost
    const energyCost = tool.energyCost || 0;
    if (!this.playerStats.hasEnergy(energyCost)) {
      return { success: false, reason: 'Not enough energy' };
    }

    // Special check for watering can
    if (this.equippedTool === TOOL_IDS.WATERING_CAN) {
      if (this.wateringCanWater <= 0) {
        return { success: false, reason: 'Watering can is empty' };
      }
    }

    // Consume energy
    this.playerStats.removeEnergy(energyCost);

    // Start tool animation state
    this.isUsingTool = true;

    // Handle tool-specific logic
    this.handleToolEffect(this.equippedTool, targetX, targetY, direction);

    // Emit tool use event
    this.events.emit('toolUsed', {
      toolId: this.equippedTool,
      targetX,
      targetY,
      direction,
    });

    // Reset tool animation state after a delay
    this.scene.time.delayedCall(400, () => {
      this.isUsingTool = false;
      this.events.emit('toolAnimationComplete');
    });

    return { success: true, energyUsed: energyCost };
  }

  /**
   * Handle tool-specific effects
   */
  private handleToolEffect(toolId: string, targetX: number, targetY: number, _direction: string): void {
    switch (toolId) {
      case TOOL_IDS.HOE:
        this.handleHoeEffect(targetX, targetY);
        break;
      case TOOL_IDS.WATERING_CAN:
        this.handleWateringCanEffect(targetX, targetY);
        break;
      case TOOL_IDS.SCYTHE:
        this.handleScytheEffect(targetX, targetY);
        break;
      case TOOL_IDS.AXE:
        this.handleAxeEffect(targetX, targetY);
        break;
      case TOOL_IDS.PICKAXE:
        this.handlePickaxeEffect(targetX, targetY);
        break;
      case TOOL_IDS.FISHING_ROD:
        this.handleFishingRodEffect(targetX, targetY);
        break;
    }
  }

  /**
   * Handle hoe effect (till soil)
   */
  private handleHoeEffect(targetX: number, targetY: number): void {
    // Emit event for GameScene to handle tile changes
    this.events.emit('tillSoil', { x: targetX, y: targetY });
  }

  /**
   * Handle watering can effect
   */
  private handleWateringCanEffect(targetX: number, targetY: number): void {
    // Decrease water level
    this.wateringCanWater = Math.max(0, this.wateringCanWater - 1);
    this.events.emit('waterLevelChanged', this.wateringCanWater, 40);

    // Emit event for GameScene to handle watering
    this.events.emit('waterTile', { x: targetX, y: targetY });
  }

  /**
   * Handle scythe effect (harvest/cut)
   */
  private handleScytheEffect(targetX: number, targetY: number): void {
    // Emit event for GameScene to handle harvesting
    this.events.emit('harvestCrop', { x: targetX, y: targetY });
  }

  /**
   * Handle axe effect (chop wood)
   */
  private handleAxeEffect(targetX: number, targetY: number): void {
    // Emit event for GameScene to handle chopping
    this.events.emit('chopWood', { x: targetX, y: targetY });
  }

  /**
   * Handle pickaxe effect (break rocks)
   */
  private handlePickaxeEffect(targetX: number, targetY: number): void {
    // Emit event for GameScene to handle mining
    this.events.emit('breakRock', { x: targetX, y: targetY });
  }

  /**
   * Handle fishing rod effect
   */
  private handleFishingRodEffect(targetX: number, targetY: number): void {
    // Emit event for GameScene to handle fishing
    this.events.emit('startFishing', { x: targetX, y: targetY });
  }

  /**
   * Get watering can water level
   */
  public getWaterLevel(): number {
    return this.wateringCanWater;
  }

  /**
   * Get max water level
   */
  public getMaxWaterLevel(): number {
    return 40;
  }

  /**
   * Refill watering can
   */
  public refillWateringCan(): void {
    this.wateringCanWater = 40;
    this.events.emit('waterLevelChanged', this.wateringCanWater, 40);
  }

  /**
   * Set watering can water level
   */
  public setWaterLevel(amount: number): void {
    this.wateringCanWater = Math.max(0, Math.min(40, amount));
    this.events.emit('waterLevelChanged', this.wateringCanWater, 40);
  }

  /**
   * Calculate target tile based on player position and direction
   */
  public getTargetTile(
    playerX: number,
    playerY: number,
    direction: string,
    tileSize: number = 32
  ): { x: number; y: number; tileX: number; tileY: number } {
    // Convert player position to tile coordinates
    const playerTileX = Math.floor(playerX / tileSize);
    const playerTileY = Math.floor(playerY / tileSize);

    // Calculate target tile based on direction
    let targetTileX = playerTileX;
    let targetTileY = playerTileY;

    switch (direction) {
      case 'up':
        targetTileY -= this.TOOL_RANGE;
        break;
      case 'down':
        targetTileY += this.TOOL_RANGE;
        break;
      case 'left':
        targetTileX -= this.TOOL_RANGE;
        break;
      case 'right':
        targetTileX += this.TOOL_RANGE;
        break;
    }

    return {
      x: targetTileX * tileSize,
      y: targetTileY * tileSize,
      tileX: targetTileX,
      tileY: targetTileY,
    };
  }

  /**
   * Clean up
   */
  public destroy(): void {
    this.events.removeAllListeners();
  }
}
