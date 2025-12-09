import Phaser from 'phaser';
import { FarmTile } from '../entities/FarmTile';
import { Crop } from '../entities/Crop';
import { getCropDataBySeed, CropQuality } from '../data/crops';

export interface HarvestResult {
  success: boolean;
  crop?: Crop;
  itemId?: string;
  itemName?: string;
  quantity?: number;
  quality?: CropQuality;
  sellPrice?: number;
  reason?: string;
}

export class FarmingSystem {
  private scene: Phaser.Scene;
  private farmTiles: Map<string, FarmTile>;
  private farmableArea: { startX: number; startY: number; width: number; height: number };
  private tileSize: number;

  // Event emitter
  public events: Phaser.Events.EventEmitter;

  constructor(
    scene: Phaser.Scene,
    farmableArea: { startX: number; startY: number; width: number; height: number },
    tileSize: number = 32
  ) {
    this.scene = scene;
    this.farmTiles = new Map();
    this.farmableArea = farmableArea;
    this.tileSize = tileSize;
    this.events = new Phaser.Events.EventEmitter();

    this.initializeFarmTiles();
  }

  /**
   * Initialize all farm tiles in the farmable area
   */
  private initializeFarmTiles(): void {
    const { startX, startY, width, height } = this.farmableArea;

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const tileX = startX + x;
        const tileY = startY + y;
        const worldX = tileX * this.tileSize + this.tileSize / 2;
        const worldY = tileY * this.tileSize + this.tileSize / 2;

        const tile = new FarmTile(this.scene, worldX, worldY, tileX, tileY);
        this.farmTiles.set(this.getTileKey(tileX, tileY), tile);
      }
    }
  }

  /**
   * Get tile key for map storage
   */
  private getTileKey(x: number, y: number): string {
    return `${x},${y}`;
  }

  /**
   * Get farm tile at specific coordinates
   */
  public getTileAt(tileX: number, tileY: number): FarmTile | null {
    const key = this.getTileKey(tileX, tileY);
    return this.farmTiles.get(key) || null;
  }

  /**
   * Check if coordinates are in farmable area
   */
  public isFarmable(tileX: number, tileY: number): boolean {
    const { startX, startY, width, height } = this.farmableArea;
    return (
      tileX >= startX &&
      tileX < startX + width &&
      tileY >= startY &&
      tileY < startY + height
    );
  }

  /**
   * Till soil at coordinates
   */
  public tillSoil(tileX: number, tileY: number): boolean {
    const tile = this.getTileAt(tileX, tileY);
    if (tile && tile.till()) {
      this.events.emit('soilTilled', { x: tileX, y: tileY });
      return true;
    }
    return false;
  }

  /**
   * Water tile at coordinates
   */
  public waterTile(tileX: number, tileY: number): boolean {
    const tile = this.getTileAt(tileX, tileY);
    if (tile && tile.water()) {
      this.events.emit('tileWatered', { x: tileX, y: tileY });
      return true;
    }
    return false;
  }

  /**
   * Plant crop at coordinates
   */
  public plantCrop(tileX: number, tileY: number, seedId: string): boolean {
    const tile = this.getTileAt(tileX, tileY);
    if (!tile) {
      return false;
    }

    // Get crop data from seed ID
    const cropData = getCropDataBySeed(seedId);
    if (!cropData) {
      console.warn(`No crop data found for seed: ${seedId}`);
      return false;
    }

    // Create crop instance
    const worldX = tileX * this.tileSize + this.tileSize / 2;
    const worldY = tileY * this.tileSize + this.tileSize / 2;
    const crop = new Crop(this.scene, worldX, worldY, cropData);

    // Plant on tile
    if (tile.plant(crop)) {
      this.events.emit('cropPlanted', { x: tileX, y: tileY, cropId: cropData.id });
      return true;
    } else {
      // Failed to plant, destroy crop instance
      crop.destroy();
      return false;
    }
  }

  /**
   * Harvest crop at coordinates
   */
  public harvestCrop(tileX: number, tileY: number): HarvestResult {
    const tile = this.getTileAt(tileX, tileY);
    if (!tile) {
      return { success: false, reason: 'No tile at location' };
    }

    const crop = tile.harvest();
    if (crop) {
      const cropData = crop.getCropData();
      const quality = crop.getQuality();
      const sellPrice = crop.getSellPrice();

      // Some crops give multiple items (e.g., blueberries)
      // For now, all crops give 1 item, but this can be expanded
      const quantity = 1;

      this.events.emit('cropHarvested', {
        x: tileX,
        y: tileY,
        cropId: cropData.id,
        itemName: cropData.name,
        quality: quality,
        quantity: quantity,
        price: sellPrice,
      });

      return {
        success: true,
        crop,
        itemId: cropData.id,
        itemName: cropData.name,
        quantity,
        quality,
        sellPrice,
      };
    }

    return { success: false, reason: 'No harvestable crop' };
  }

  /**
   * Process daily growth for all tiles
   * This should be called when a new day starts
   */
  public processDailyGrowth(): void {
    this.farmTiles.forEach((tile) => {
      tile.processDailyGrowth();
    });
    this.events.emit('dailyGrowthProcessed');
  }

  /**
   * Reset all tiles (e.g., at season change)
   */
  public resetAllTiles(): void {
    this.farmTiles.forEach((tile) => {
      tile.reset();
    });
    this.events.emit('tilesReset');
  }

  /**
   * Get all tiles with crops
   */
  public getTilesWithCrops(): FarmTile[] {
    const tilesWithCrops: FarmTile[] = [];
    this.farmTiles.forEach((tile) => {
      if (tile.getCrop()) {
        tilesWithCrops.push(tile);
      }
    });
    return tilesWithCrops;
  }

  /**
   * Get all harvestable tiles
   */
  public getHarvestableTiles(): FarmTile[] {
    const harvestable: FarmTile[] = [];
    this.farmTiles.forEach((tile) => {
      const crop = tile.getCrop();
      if (crop && crop.isHarvestable()) {
        harvestable.push(tile);
      }
    });
    return harvestable;
  }

  /**
   * Get farmable area info
   */
  public getFarmableArea(): { startX: number; startY: number; width: number; height: number } {
    return { ...this.farmableArea };
  }

  /**
   * Clean up
   */
  public destroy(): void {
    this.farmTiles.forEach((tile) => {
      tile.destroy();
    });
    this.farmTiles.clear();
    this.events.removeAllListeners();
  }
}
