import Phaser from 'phaser';
import { Crop } from './Crop';

export enum TileState {
  NORMAL = 'NORMAL',
  TILLED = 'TILLED',
  WATERED = 'WATERED',
  PLANTED = 'PLANTED',
}

export class FarmTile extends Phaser.GameObjects.Sprite {
  private tileState: TileState;
  private watered: boolean;
  private crop: Crop | null;
  private tileX: number;
  private tileY: number;
  private waterDaysRemaining: number;

  constructor(scene: Phaser.Scene, x: number, y: number, tileX: number, tileY: number) {
    super(scene, x, y, 'tile_normal');

    this.tileX = tileX;
    this.tileY = tileY;
    this.tileState = TileState.NORMAL;
    this.watered = false;
    this.crop = null;
    this.waterDaysRemaining = 0;

    // Add to scene
    scene.add.existing(this as any);

    // Set depth so tiles are below crops
    this.setDepth(0);

    // Update visual
    this.updateVisual();
  }

  /**
   * Get tile coordinates
   */
  public getTileCoords(): { x: number; y: number } {
    return { x: this.tileX, y: this.tileY };
  }

  /**
   * Get current state
   */
  public getState(): TileState {
    return this.tileState;
  }

  /**
   * Check if tile is watered
   */
  public isWatered(): boolean {
    return this.watered;
  }

  /**
   * Get the crop growing on this tile
   */
  public getCrop(): Crop | null {
    return this.crop;
  }

  /**
   * Till the soil
   */
  public till(): boolean {
    if (this.tileState === TileState.NORMAL) {
      this.tileState = TileState.TILLED;
      this.watered = false;
      this.updateVisual();
      return true;
    }
    return false;
  }

  /**
   * Water the tile
   */
  public water(): boolean {
    if (this.tileState === TileState.TILLED || this.tileState === TileState.PLANTED) {
      this.watered = true;
      this.waterDaysRemaining = 1;

      // Update visual for watered state
      this.updateVisual();

      // Water the crop if present
      if (this.crop) {
        this.crop.setWatered(true);
      }

      return true;
    }
    return false;
  }

  /**
   * Plant a seed on this tile
   */
  public plant(crop: Crop): boolean {
    if (this.tileState === TileState.TILLED && this.crop === null) {
      this.crop = crop;
      this.tileState = TileState.PLANTED;

      // Position the crop sprite on this tile
      crop.setPosition(this.x, this.y);

      // If tile is watered, water the crop immediately
      if (this.watered) {
        crop.setWatered(true);
      }

      this.updateVisual();
      return true;
    }
    return false;
  }

  /**
   * Harvest the crop
   */
  public harvest(): Crop | null {
    if (this.crop && this.crop.isHarvestable()) {
      const harvestedCrop = this.crop;

      // Check if crop regrows
      if (harvestedCrop.canRegrow()) {
        // Reset crop to regrow stage instead of removing it
        harvestedCrop.resetForRegrowth();
      } else {
        // Remove crop completely
        this.crop.destroy();
        this.crop = null;
        this.tileState = TileState.TILLED;
      }

      this.updateVisual();
      return harvestedCrop;
    }
    return null;
  }

  /**
   * Process daily growth (called each new day)
   */
  public processDailyGrowth(): void {
    // Decrease water days
    if (this.waterDaysRemaining > 0) {
      this.waterDaysRemaining--;
      if (this.waterDaysRemaining === 0) {
        this.watered = false;
        this.updateVisual();
      }
    }

    // Grow the crop if present
    if (this.crop) {
      this.crop.grow();

      // Reset watered state for next day
      this.crop.setWatered(false);
    }
  }

  /**
   * Reset tile to normal state (e.g., at season change)
   */
  public reset(): void {
    if (this.crop) {
      this.crop.destroy();
      this.crop = null;
    }
    this.tileState = TileState.NORMAL;
    this.watered = false;
    this.waterDaysRemaining = 0;
    this.updateVisual();
  }

  /**
   * Update visual appearance based on state
   */
  private updateVisual(): void {
    if (this.tileState === TileState.PLANTED) {
      // Show watered or dry tilled soil based on watered state
      if (this.watered) {
        this.setTexture('tile_watered');
      } else {
        this.setTexture('tile_tilled');
      }
    } else if (this.tileState === TileState.TILLED) {
      if (this.watered) {
        this.setTexture('tile_watered');
      } else {
        this.setTexture('tile_tilled');
      }
    } else if (this.tileState === TileState.NORMAL) {
      this.setTexture('tile_normal');
    }
  }

  /**
   * Clean up
   */
  public destroy(fromScene?: boolean): void {
    if (this.crop) {
      this.crop.destroy();
      this.crop = null;
    }
    super.destroy(fromScene);
  }
}
