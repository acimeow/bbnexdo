import Phaser from 'phaser';
import { CropData, CropQuality, calculateQuality } from '../data/crops';

export enum GrowthStage {
  SEED = 0,
  SPROUT = 1,
  GROWING = 2,
  MATURE = 3,
  HARVESTABLE = 4,
}

export class Crop extends Phaser.GameObjects.Sprite {
  private cropData: CropData;
  private growthStage: GrowthStage;
  private daysInStage: number;
  private totalDaysGrown: number;
  private wasWateredToday: boolean;
  private wateredDaysCount: number;
  private quality: CropQuality;
  private isRegrowing: boolean; // For multi-harvest crops

  constructor(scene: Phaser.Scene, x: number, y: number, cropData: CropData) {
    super(scene, x, y, Crop.getCropTextureName(cropData.id, GrowthStage.SEED));

    this.cropData = cropData;
    this.growthStage = GrowthStage.SEED;
    this.daysInStage = 0;
    this.totalDaysGrown = 0;
    this.wasWateredToday = false;
    this.wateredDaysCount = 0;
    this.quality = CropQuality.NORMAL;
    this.isRegrowing = false;

    // Add to scene
    scene.add.existing(this as any);

    // Set depth so crops are above tiles and visible
    this.setDepth(5);

    // Ensure crop is visible
    this.setVisible(true);
    this.setAlpha(1);
  }

  /**
   * Get crop data
   */
  public getCropData(): CropData {
    return this.cropData;
  }

  /**
   * Get current growth stage
   */
  public getGrowthStage(): GrowthStage {
    return this.growthStage;
  }

  /**
   * Get crop quality
   */
  public getQuality(): CropQuality {
    return this.quality;
  }

  /**
   * Check if crop is harvestable
   */
  public isHarvestable(): boolean {
    return this.growthStage === GrowthStage.HARVESTABLE;
  }

  /**
   * Check if crop can regrow after harvest
   */
  public canRegrow(): boolean {
    return this.cropData.regrowDays !== undefined;
  }

  /**
   * Set watered status for today
   */
  public setWatered(watered: boolean): void {
    this.wasWateredToday = watered;
  }

  /**
   * Grow the crop (called each new day)
   */
  public grow(): void {
    // Only grow if watered (except for regrowing crops that don't need daily water)
    if (!this.wasWateredToday && !this.isRegrowing) {
      return;
    }

    // Track watered days for quality calculation
    if (this.wasWateredToday) {
      this.wateredDaysCount++;
    }

    // Increment days in current stage
    this.daysInStage++;
    this.totalDaysGrown++;

    // Check if we should advance to next stage
    if (this.shouldAdvanceStage()) {
      this.advanceStage();
    }

    // Reset watered status for next day
    this.wasWateredToday = false;
  }

  /**
   * Check if crop should advance to next stage
   */
  private shouldAdvanceStage(): boolean {
    if (this.growthStage >= GrowthStage.HARVESTABLE) {
      return false;
    }

    const stageIndex = this.growthStage;
    const requiredDays = this.cropData.stages[stageIndex];

    return this.daysInStage >= requiredDays;
  }

  /**
   * Advance to next growth stage
   */
  private advanceStage(): void {
    if (this.growthStage < GrowthStage.HARVESTABLE) {
      this.growthStage++;
      this.daysInStage = 0;

      // Update visual
      this.updateVisual();

      // Calculate quality when reaching harvestable stage
      if (this.growthStage === GrowthStage.HARVESTABLE) {
        this.quality = calculateQuality(this.wateredDaysCount, this.totalDaysGrown);
      }
    }
  }

  /**
   * Reset crop for regrowth after harvest
   */
  public resetForRegrowth(): void {
    if (!this.canRegrow()) {
      return;
    }

    // Reset to growing stage for regrowth
    this.growthStage = GrowthStage.GROWING;
    this.daysInStage = 0;
    this.isRegrowing = true;

    // Keep quality tracking going
    this.totalDaysGrown = 0;
    this.wateredDaysCount = 0;

    this.updateVisual();
  }

  /**
   * Update visual sprite based on growth stage
   */
  private updateVisual(): void {
    const textureName = Crop.getCropTextureName(this.cropData.id, this.growthStage);
    this.setTexture(textureName);

    // Ensure crop remains visible after texture change
    this.setVisible(true);
    this.setAlpha(1);
    this.setDepth(5);
  }

  /**
   * Get texture name for a crop at a specific stage
   */
  private static getCropTextureName(cropId: string, stage: GrowthStage): string {
    return `${cropId}_stage${stage}`;
  }

  /**
   * Get quality multiplier for selling
   */
  public getQualityMultiplier(): number {
    switch (this.quality) {
      case CropQuality.NORMAL:
        return 1.0;
      case CropQuality.SILVER:
        return 1.25;
      case CropQuality.GOLD:
        return 1.5;
      case CropQuality.IRIDIUM:
        return 2.0;
      default:
        return 1.0;
    }
  }

  /**
   * Get sell price including quality bonus
   */
  public getSellPrice(): number {
    return Math.floor(this.cropData.sellPrice * this.getQualityMultiplier());
  }

  /**
   * Get debug info
   */
  public getDebugInfo(): string {
    return `${this.cropData.name} - Stage: ${this.growthStage}, Days: ${this.totalDaysGrown}, Quality: ${this.quality}`;
  }
}
