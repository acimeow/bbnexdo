import { describe, it, expect, vi, beforeEach } from 'vitest';
import { FarmingSystem } from '../../systems/FarmingSystem';
import { SEED_IDS, CROP_IDS } from '../../data/crops';
import { TileState } from '../../entities/FarmTile';

// Mock scene
const createMockScene = () => ({
  add: {
    existing: vi.fn((obj: any) => obj),
  },
  time: {
    addEvent: vi.fn(),
  },
});

describe('FarmingSystem', () => {
  let mockScene: any;
  let farmingSystem: FarmingSystem;

  beforeEach(() => {
    mockScene = createMockScene();
    farmingSystem = new FarmingSystem(mockScene, { startX: 2, startY: 2, width: 4, height: 4 }, 32);
  });

  describe('constructor', () => {
    it('should initialize with correct farmable area', () => {
      const area = farmingSystem.getFarmableArea();

      expect(area).toEqual({ startX: 2, startY: 2, width: 4, height: 4 });
    });

    it('should create all farm tiles in the area', () => {
      // 4x4 area should have 16 tiles
      const tile1 = farmingSystem.getTileAt(2, 2);
      const tile2 = farmingSystem.getTileAt(5, 5);
      const outsideTile = farmingSystem.getTileAt(1, 1);

      expect(tile1).not.toBeNull();
      expect(tile2).not.toBeNull();
      expect(outsideTile).toBeNull();
    });
  });

  describe('isFarmable', () => {
    it('should return true for coordinates in farmable area', () => {
      expect(farmingSystem.isFarmable(2, 2)).toBe(true);
      expect(farmingSystem.isFarmable(3, 3)).toBe(true);
      expect(farmingSystem.isFarmable(5, 5)).toBe(true);
    });

    it('should return false for coordinates outside farmable area', () => {
      expect(farmingSystem.isFarmable(1, 1)).toBe(false);
      expect(farmingSystem.isFarmable(6, 6)).toBe(false);
      expect(farmingSystem.isFarmable(0, 0)).toBe(false);
    });
  });

  describe('getTileAt', () => {
    it('should return tile for valid coordinates', () => {
      const tile = farmingSystem.getTileAt(2, 2);
      expect(tile).not.toBeNull();
      expect(tile?.getTileCoords()).toEqual({ x: 2, y: 2 });
    });

    it('should return null for invalid coordinates', () => {
      const tile = farmingSystem.getTileAt(100, 100);
      expect(tile).toBeNull();
    });
  });

  describe('tillSoil', () => {
    it('should till soil at valid coordinates', () => {
      const result = farmingSystem.tillSoil(2, 2);
      expect(result).toBe(true);

      const tile = farmingSystem.getTileAt(2, 2);
      expect(tile?.getState()).toBe(TileState.TILLED);
    });

    it('should return false for invalid coordinates', () => {
      const result = farmingSystem.tillSoil(100, 100);
      expect(result).toBe(false);
    });

    it('should emit soilTilled event', () => {
      const eventSpy = vi.fn();
      farmingSystem.events.on('soilTilled', eventSpy);

      farmingSystem.tillSoil(2, 2);

      expect(eventSpy).toHaveBeenCalledWith({ x: 2, y: 2 });
    });

    it('should not till already tilled soil', () => {
      farmingSystem.tillSoil(2, 2);
      const result = farmingSystem.tillSoil(2, 2);

      expect(result).toBe(false);
    });
  });

  describe('waterTile', () => {
    it('should water tilled soil', () => {
      farmingSystem.tillSoil(2, 2);
      const result = farmingSystem.waterTile(2, 2);

      expect(result).toBe(true);

      const tile = farmingSystem.getTileAt(2, 2);
      expect(tile?.isWatered()).toBe(true);
    });

    it('should not water untilled soil', () => {
      const result = farmingSystem.waterTile(2, 2);
      expect(result).toBe(false);
    });

    it('should emit tileWatered event', () => {
      const eventSpy = vi.fn();
      farmingSystem.events.on('tileWatered', eventSpy);

      farmingSystem.tillSoil(2, 2);
      farmingSystem.waterTile(2, 2);

      expect(eventSpy).toHaveBeenCalledWith({ x: 2, y: 2 });
    });
  });

  describe('plantCrop', () => {
    it('should plant crop on tilled soil', () => {
      farmingSystem.tillSoil(2, 2);
      const result = farmingSystem.plantCrop(2, 2, SEED_IDS.PARSNIP);

      expect(result).toBe(true);

      const tile = farmingSystem.getTileAt(2, 2);
      expect(tile?.getState()).toBe(TileState.PLANTED);
      expect(tile?.getCrop()).not.toBeNull();
    });

    it('should not plant on untilled soil', () => {
      const result = farmingSystem.plantCrop(2, 2, SEED_IDS.PARSNIP);
      expect(result).toBe(false);
    });

    it('should emit cropPlanted event', () => {
      const eventSpy = vi.fn();
      farmingSystem.events.on('cropPlanted', eventSpy);

      farmingSystem.tillSoil(2, 2);
      farmingSystem.plantCrop(2, 2, SEED_IDS.PARSNIP);

      expect(eventSpy).toHaveBeenCalledWith({
        x: 2,
        y: 2,
        cropId: CROP_IDS.PARSNIP,
      });
    });

    it('should return false for invalid seed ID', () => {
      farmingSystem.tillSoil(2, 2);
      const result = farmingSystem.plantCrop(2, 2, 'invalid_seed');

      expect(result).toBe(false);
    });

    it('should create crop at correct position', () => {
      farmingSystem.tillSoil(2, 2);
      farmingSystem.plantCrop(2, 2, SEED_IDS.PARSNIP);

      const tile = farmingSystem.getTileAt(2, 2);
      const crop = tile?.getCrop();

      expect(crop).not.toBeNull();
      expect(crop?.getCropData().id).toBe(CROP_IDS.PARSNIP);
    });
  });

  describe('harvestCrop', () => {
    it('should return success false if no tile', () => {
      const result = farmingSystem.harvestCrop(100, 100);

      expect(result.success).toBe(false);
      expect(result.reason).toBe('No tile at location');
    });

    it('should return success false if no crop', () => {
      const result = farmingSystem.harvestCrop(2, 2);

      expect(result.success).toBe(false);
      expect(result.reason).toBe('No harvestable crop');
    });

    it('should harvest harvestable crop', () => {
      farmingSystem.tillSoil(2, 2);
      farmingSystem.plantCrop(2, 2, SEED_IDS.PARSNIP);

      const tile = farmingSystem.getTileAt(2, 2);
      const crop = tile?.getCrop();

      // Mock crop as harvestable
      if (crop) {
        vi.spyOn(crop, 'isHarvestable').mockReturnValue(true);
        vi.spyOn(crop, 'canRegrow').mockReturnValue(false);
      }

      const result = farmingSystem.harvestCrop(2, 2);

      expect(result.success).toBe(true);
      expect(result.crop).toBe(crop);
    });

    it('should emit cropHarvested event', () => {
      const eventSpy = vi.fn();
      farmingSystem.events.on('cropHarvested', eventSpy);

      farmingSystem.tillSoil(2, 2);
      farmingSystem.plantCrop(2, 2, SEED_IDS.PARSNIP);

      const tile = farmingSystem.getTileAt(2, 2);
      const crop = tile?.getCrop();

      if (crop) {
        vi.spyOn(crop, 'isHarvestable').mockReturnValue(true);
        vi.spyOn(crop, 'canRegrow').mockReturnValue(false);
        vi.spyOn(crop, 'getQuality').mockReturnValue('Normal' as any);
        vi.spyOn(crop, 'getSellPrice').mockReturnValue(35);
      }

      farmingSystem.harvestCrop(2, 2);

      expect(eventSpy).toHaveBeenCalled();
    });

    it('should return detailed harvest result with item info', () => {
      farmingSystem.tillSoil(2, 2);
      farmingSystem.plantCrop(2, 2, SEED_IDS.PARSNIP);

      const tile = farmingSystem.getTileAt(2, 2);
      const crop = tile?.getCrop();

      if (crop) {
        vi.spyOn(crop, 'isHarvestable').mockReturnValue(true);
        vi.spyOn(crop, 'canRegrow').mockReturnValue(false);
        vi.spyOn(crop, 'getQuality').mockReturnValue('Gold' as any);
        vi.spyOn(crop, 'getSellPrice').mockReturnValue(52);
      }

      const result = farmingSystem.harvestCrop(2, 2);

      expect(result.success).toBe(true);
      expect(result.itemId).toBe(CROP_IDS.PARSNIP);
      expect(result.itemName).toBe('Parsnip');
      expect(result.quantity).toBe(1);
      expect(result.quality).toBe('Gold');
      expect(result.sellPrice).toBe(52);
    });
  });

  describe('processDailyGrowth', () => {
    it('should process growth for all tiles', () => {
      // Plant crops on multiple tiles
      farmingSystem.tillSoil(2, 2);
      farmingSystem.plantCrop(2, 2, SEED_IDS.PARSNIP);

      farmingSystem.tillSoil(3, 3);
      farmingSystem.plantCrop(3, 3, SEED_IDS.POTATO);

      const tile1 = farmingSystem.getTileAt(2, 2);
      const tile2 = farmingSystem.getTileAt(3, 3);

      const spy1 = vi.spyOn(tile1 as any, 'processDailyGrowth');
      const spy2 = vi.spyOn(tile2 as any, 'processDailyGrowth');

      farmingSystem.processDailyGrowth();

      expect(spy1).toHaveBeenCalled();
      expect(spy2).toHaveBeenCalled();
    });

    it('should emit dailyGrowthProcessed event', () => {
      const eventSpy = vi.fn();
      farmingSystem.events.on('dailyGrowthProcessed', eventSpy);

      farmingSystem.processDailyGrowth();

      expect(eventSpy).toHaveBeenCalled();
    });
  });

  describe('resetAllTiles', () => {
    it('should reset all tiles to normal state', () => {
      // Till some soil
      farmingSystem.tillSoil(2, 2);
      farmingSystem.tillSoil(3, 3);

      farmingSystem.resetAllTiles();

      const tile1 = farmingSystem.getTileAt(2, 2);
      const tile2 = farmingSystem.getTileAt(3, 3);

      expect(tile1?.getState()).toBe(TileState.NORMAL);
      expect(tile2?.getState()).toBe(TileState.NORMAL);
    });

    it('should emit tilesReset event', () => {
      const eventSpy = vi.fn();
      farmingSystem.events.on('tilesReset', eventSpy);

      farmingSystem.resetAllTiles();

      expect(eventSpy).toHaveBeenCalled();
    });
  });

  describe('getTilesWithCrops', () => {
    it('should return tiles with crops', () => {
      farmingSystem.tillSoil(2, 2);
      farmingSystem.plantCrop(2, 2, SEED_IDS.PARSNIP);

      farmingSystem.tillSoil(3, 3);
      farmingSystem.plantCrop(3, 3, SEED_IDS.POTATO);

      const tilesWithCrops = farmingSystem.getTilesWithCrops();

      expect(tilesWithCrops).toHaveLength(2);
    });

    it('should return empty array if no crops', () => {
      const tilesWithCrops = farmingSystem.getTilesWithCrops();
      expect(tilesWithCrops).toHaveLength(0);
    });
  });

  describe('getHarvestableTiles', () => {
    it('should return only harvestable tiles', () => {
      farmingSystem.tillSoil(2, 2);
      farmingSystem.plantCrop(2, 2, SEED_IDS.PARSNIP);

      farmingSystem.tillSoil(3, 3);
      farmingSystem.plantCrop(3, 3, SEED_IDS.POTATO);

      const tile1 = farmingSystem.getTileAt(2, 2);
      const crop1 = tile1?.getCrop();

      // Make only one crop harvestable
      if (crop1) {
        vi.spyOn(crop1, 'isHarvestable').mockReturnValue(true);
      }

      const harvestableTiles = farmingSystem.getHarvestableTiles();

      expect(harvestableTiles).toHaveLength(1);
      expect(harvestableTiles[0]).toBe(tile1);
    });

    it('should return empty array if no harvestable crops', () => {
      farmingSystem.tillSoil(2, 2);
      farmingSystem.plantCrop(2, 2, SEED_IDS.PARSNIP);

      const harvestableTiles = farmingSystem.getHarvestableTiles();

      expect(harvestableTiles).toHaveLength(0);
    });
  });

  describe('destroy', () => {
    it('should clean up all tiles and listeners', () => {
      const removeListenersSpy = vi.spyOn(farmingSystem.events, 'removeAllListeners');

      farmingSystem.destroy();

      expect(removeListenersSpy).toHaveBeenCalled();
    });
  });

  describe('integration test - full crop lifecycle', () => {
    it('should complete full farming cycle', () => {
      // 1. Till soil
      const tillResult = farmingSystem.tillSoil(2, 2);
      expect(tillResult).toBe(true);

      // 2. Water soil
      const waterResult = farmingSystem.waterTile(2, 2);
      expect(waterResult).toBe(true);

      // 3. Plant crop
      const plantResult = farmingSystem.plantCrop(2, 2, SEED_IDS.PARSNIP);
      expect(plantResult).toBe(true);

      // 4. Get the tile and crop
      const tile = farmingSystem.getTileAt(2, 2);
      expect(tile?.getState()).toBe(TileState.PLANTED);
      expect(tile?.getCrop()).not.toBeNull();

      // 5. Verify crop data
      const crop = tile?.getCrop();
      expect(crop?.getCropData().id).toBe(CROP_IDS.PARSNIP);

      // 6. Process daily growth (would normally happen over 4 days)
      farmingSystem.processDailyGrowth();

      // 7. Mock harvest (need to make crop harvestable first)
      if (crop) {
        vi.spyOn(crop, 'isHarvestable').mockReturnValue(true);
        vi.spyOn(crop, 'canRegrow').mockReturnValue(false);
      }

      const harvestResult = farmingSystem.harvestCrop(2, 2);
      expect(harvestResult.success).toBe(true);
      expect(harvestResult.crop).toBe(crop);

      // 8. Verify tile state after harvest
      expect(tile?.getState()).toBe(TileState.TILLED);
      expect(tile?.getCrop()).toBeNull();
    });
  });

  describe('Serialization', () => {
    describe('serialize', () => {
      it('should serialize empty farm state', () => {
        const state = farmingSystem.serialize();

        expect(state).toHaveProperty('farmableArea');
        expect(state).toHaveProperty('tileSize');
        expect(state).toHaveProperty('tiles');
        expect(state.tiles).toBeInstanceOf(Array);
        expect(state.tiles.length).toBeGreaterThan(0); // Has all tiles, even if not tilled
      });

      it('should serialize tilled tiles', () => {
        farmingSystem.tillSoil(2, 2);
        farmingSystem.tillSoil(3, 3);

        const state = farmingSystem.serialize();
        const tilledTiles = state.tiles.filter((t: any) => t.state === 'TILLED');

        expect(tilledTiles.length).toBeGreaterThanOrEqual(2);
      });

      it('should serialize watered tiles', () => {
        farmingSystem.tillSoil(2, 2);
        farmingSystem.waterTile(2, 2);

        const state = farmingSystem.serialize();
        const wateredTile = state.tiles.find((t: any) => t.x === 2 && t.y === 2);

        expect(wateredTile).toBeDefined();
        expect(wateredTile.watered).toBe(true);
      });

      it('should serialize planted crops with growth stage', () => {
        farmingSystem.tillSoil(2, 2);
        farmingSystem.plantCrop(2, 2, SEED_IDS.PARSNIP);

        const state = farmingSystem.serialize();
        const plantedTile = state.tiles.find((t: any) => t.x === 2 && t.y === 2);

        expect(plantedTile).toBeDefined();
        expect(plantedTile.state).toBe('PLANTED');
        expect(plantedTile.crop).toBeDefined();
        expect(plantedTile.crop.seedId).toBe(SEED_IDS.PARSNIP);
        expect(plantedTile.crop.growthStage).toBeDefined();
      });

      it('should serialize crop quality', () => {
        farmingSystem.tillSoil(2, 2);
        farmingSystem.plantCrop(2, 2, SEED_IDS.PARSNIP);

        const state = farmingSystem.serialize();
        const plantedTile = state.tiles.find((t: any) => t.x === 2 && t.y === 2);

        expect(plantedTile.crop.quality).toBeDefined();
      });
    });

    describe('deserialize', () => {
      it('should handle empty state gracefully', () => {
        expect(() => farmingSystem.deserialize(null)).not.toThrow();
        expect(() => farmingSystem.deserialize({})).not.toThrow();
        expect(() => farmingSystem.deserialize({ tiles: null })).not.toThrow();
      });

      it('should restore tilled tiles', () => {
        const state = {
          tiles: [
            { x: 2, y: 2, state: 'TILLED', watered: false },
            { x: 3, y: 3, state: 'TILLED', watered: false },
          ],
        };

        farmingSystem.deserialize(state);

        const tile1 = farmingSystem.getTileAt(2, 2);
        const tile2 = farmingSystem.getTileAt(3, 3);

        expect(tile1?.getState()).toBe(TileState.TILLED);
        expect(tile2?.getState()).toBe(TileState.TILLED);
      });

      it('should restore watered state', () => {
        const state = {
          tiles: [{ x: 2, y: 2, state: 'TILLED', watered: true }],
        };

        farmingSystem.deserialize(state);

        const tile = farmingSystem.getTileAt(2, 2);
        expect(tile?.isWatered()).toBe(true);
      });

      it('should restore planted crops', () => {
        const state = {
          tiles: [
            {
              x: 2,
              y: 2,
              state: 'PLANTED',
              watered: false,
              crop: {
                seedId: SEED_IDS.PARSNIP,
                growthStage: 2,
                quality: 'NORMAL',
              },
            },
          ],
        };

        farmingSystem.deserialize(state);

        const tile = farmingSystem.getTileAt(2, 2);
        expect(tile?.getState()).toBe(TileState.PLANTED);
        expect(tile?.getCrop()).toBeDefined();
        expect(tile?.getCrop()?.getCropData().id).toBe(CROP_IDS.PARSNIP);
      });

      it('should skip tiles not in farmable area', () => {
        const state = {
          tiles: [
            { x: 100, y: 100, state: 'TILLED', watered: false }, // Outside farmable area
          ],
        };

        // Should not throw
        expect(() => farmingSystem.deserialize(state)).not.toThrow();
      });
    });

    describe('Round-Trip', () => {
      it('should preserve farm state through serialize/deserialize cycle', () => {
        // Set up a complex farm state
        farmingSystem.tillSoil(2, 2);
        farmingSystem.waterTile(2, 2);
        farmingSystem.tillSoil(3, 3);
        farmingSystem.plantCrop(3, 3, SEED_IDS.PARSNIP);
        farmingSystem.tillSoil(4, 4);

        // Serialize
        const state = farmingSystem.serialize();

        // Create new farming system and deserialize
        const newFarmingSystem = new FarmingSystem(
          mockScene,
          { startX: 2, startY: 2, width: 4, height: 4 },
          32
        );
        newFarmingSystem.deserialize(state);

        // Verify state was restored
        expect(newFarmingSystem.getTileAt(2, 2)?.getState()).toBe(TileState.TILLED);
        expect(newFarmingSystem.getTileAt(2, 2)?.isWatered()).toBe(true);
        expect(newFarmingSystem.getTileAt(3, 3)?.getState()).toBe(TileState.PLANTED);
        expect(newFarmingSystem.getTileAt(3, 3)?.getCrop()).toBeDefined();
        expect(newFarmingSystem.getTileAt(4, 4)?.getState()).toBe(TileState.TILLED);
      });
    });
  });
});
