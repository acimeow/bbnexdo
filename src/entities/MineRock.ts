import Phaser from 'phaser';
import {
  OreType,
  OreData,
  GemType,
  getOreData,
  getGemData,
  selectRandomGem,
  calculateDropQuantity,
} from '../data/mining';

/**
 * Drop item data
 */
export interface DropItem {
  itemId: string;
  quantity: number;
  isGem: boolean;
}

/**
 * MineRock - Breakable rock/ore entity in the mine
 *
 * Features:
 * - Different ore types with varying HP
 * - Drops resources when broken
 * - Chance to drop gems
 * - Can contain hidden ladder
 * - Visual feedback on hit
 */
export class MineRock extends Phaser.GameObjects.Sprite {
  // TypeScript compatibility for Phaser physics body
  declare body: Phaser.Physics.Arcade.Body;

  // Rock properties
  public readonly oreType: OreType;
  private oreData: OreData;
  private currentHP: number;
  private maxHP: number;
  private floorNumber: number;

  // Ladder hidden inside?
  private _containsLadder: boolean = false;

  // Position
  private tileX: number;
  private tileY: number;

  // Visual state
  private isShaking: boolean = false;
  private originalX: number;
  private originalY: number;

  // Event emitter
  public events: Phaser.Events.EventEmitter;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    tileX: number,
    tileY: number,
    oreType: OreType,
    floorNumber: number,
    containsLadder: boolean = false
  ) {
    super(scene, x, y, `ore_${oreType}`);

    this.oreType = oreType;
    this.oreData = getOreData(oreType);
    this.maxHP = this.oreData.hp;
    this.currentHP = this.maxHP;
    this.floorNumber = floorNumber;
    this._containsLadder = containsLadder;
    this.tileX = tileX;
    this.tileY = tileY;
    this.originalX = x;
    this.originalY = y;

    this.events = new Phaser.Events.EventEmitter();

    // Add to scene
    scene.add.existing(this);
    scene.physics.add.existing(this);

    // Configure sprite
    this.setDepth(3);
    this.setVisible(true);
    this.setAlpha(1);

    // Configure physics body (static obstacle)
    if (this.body) {
      this.body.setImmovable(true);
      this.body.setSize(28, 28);
      this.body.setOffset(2, 2);
    }

    // Set tint based on ore type
    this.setTint(this.oreData.color);
  }

  /**
   * Get tile coordinates
   */
  public getTileCoords(): { x: number; y: number } {
    return { x: this.tileX, y: this.tileY };
  }

  /**
   * Check if rock contains hidden ladder
   */
  public containsLadder(): boolean {
    return this._containsLadder;
  }

  /**
   * Get current HP
   */
  public getHP(): number {
    return this.currentHP;
  }

  /**
   * Get max HP
   */
  public getMaxHP(): number {
    return this.maxHP;
  }

  /**
   * Check if rock is broken
   */
  public isBroken(): boolean {
    return this.currentHP <= 0;
  }

  /**
   * Hit the rock with pickaxe
   * Returns drops if rock is destroyed
   */
  public hit(damage: number = 1): { destroyed: boolean; drops: DropItem[]; revealedLadder: boolean } {
    if (this.currentHP <= 0) {
      return { destroyed: true, drops: [], revealedLadder: false };
    }

    this.currentHP -= damage;

    // Visual feedback
    this.shake();
    this.flashWhite();

    // Emit hit event
    this.events.emit('hit', {
      currentHP: this.currentHP,
      maxHP: this.maxHP,
      damage,
    });

    if (this.currentHP <= 0) {
      // Rock is destroyed
      const drops = this.calculateDrops();
      const revealedLadder = this._containsLadder;

      this.events.emit('destroyed', {
        oreType: this.oreType,
        drops,
        revealedLadder,
        tileX: this.tileX,
        tileY: this.tileY,
      });

      // Play break animation
      this.playBreakEffect();

      return { destroyed: true, drops, revealedLadder };
    }

    return { destroyed: false, drops: [], revealedLadder: false };
  }

  /**
   * Calculate drops when rock is destroyed
   */
  private calculateDrops(): DropItem[] {
    const drops: DropItem[] = [];

    // Primary ore drop
    const quantity = calculateDropQuantity(
      this.oreData.dropQuantity.min,
      this.oreData.dropQuantity.max
    );

    drops.push({
      itemId: this.oreData.dropItemId,
      quantity,
      isGem: false,
    });

    // Gem drop chance
    if (Math.random() < this.oreData.gemDropChance) {
      const gemType = selectRandomGem(this.floorNumber);
      if (gemType) {
        const gemData = getGemData(gemType);
        drops.push({
          itemId: `gem_${gemData.name}`,
          quantity: 1,
          isGem: true,
        });
      }
    }

    return drops;
  }

  /**
   * Shake effect when hit
   */
  private shake(): void {
    if (this.isShaking || !this.active) return;

    this.isShaking = true;
    const shakeAmount = 3;
    const shakeDuration = 50;

    try {
      this.scene.tweens.add({
        targets: this,
        x: this.originalX + shakeAmount,
        duration: shakeDuration,
        yoyo: true,
        repeat: 2,
        onComplete: () => {
          if (this.active) {
            this.x = this.originalX;
          }
          this.isShaking = false;
        },
      });
    } catch (e) {
      this.isShaking = false;
      console.warn('Shake effect error:', e);
    }
  }

  /**
   * Flash white when hit
   */
  private flashWhite(): void {
    if (!this.active) return;

    try {
      this.setTint(0xffffff);
      this.scene.time.delayedCall(100, () => {
        if (this.active) {
          this.setTint(this.oreData.color);
        }
      });
    } catch (e) {
      console.warn('Flash effect error:', e);
    }
  }

  /**
   * Play break effect
   */
  private playBreakEffect(): void {
    // Create simple visual feedback instead of particles (more reliable)
    try {
      // Create a few small rectangles that fly outward
      for (let i = 0; i < 5; i++) {
        const angle = (Math.PI * 2 / 5) * i;
        const particle = this.scene.add.rectangle(
          this.x,
          this.y,
          4,
          4,
          this.oreData.color
        );
        particle.setDepth(50);

        this.scene.tweens.add({
          targets: particle,
          x: this.x + Math.cos(angle) * 30,
          y: this.y + Math.sin(angle) * 30,
          alpha: 0,
          scale: 0,
          duration: 300,
          onComplete: () => {
            particle.destroy();
          },
        });
      }
    } catch (e) {
      // Ignore particle errors
      console.warn('Break effect error:', e);
    }

    // Fade out and destroy
    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      scale: 0.5,
      duration: 150,
      onComplete: () => {
        this.destroy();
      },
    });
  }

  /**
   * Get ore display name
   */
  public getDisplayName(): string {
    return this.oreData.displayName;
  }

  /**
   * Get ore data
   */
  public getOreData(): OreData {
    return this.oreData;
  }

  /**
   * Check if player is near (for interaction hints)
   */
  public isPlayerNear(playerX: number, playerY: number, range: number = 48): boolean {
    const distance = Phaser.Math.Distance.Between(this.x, this.y, playerX, playerY);
    return distance <= range;
  }

  /**
   * Clean up
   */
  public destroy(fromScene?: boolean): void {
    this.events.removeAllListeners();
    super.destroy(fromScene);
  }
}
