import { describe, it, expect, vi, beforeEach } from 'vitest';
import { FarmTile, TileState } from '../../entities/FarmTile';
import { Crop } from '../../entities/Crop';
import { CROPS, CROP_IDS } from '../../data/crops';

// Mock scene
const createMockScene = () => ({
  add: {
    existing: vi.fn((obj: any) => obj),
  },
  time: {
    addEvent: vi.fn(),
  },
});

describe('FarmTile', () => {
  let mockScene: any;

  beforeEach(() => {
    mockScene = createMockScene();
  });

  describe('constructor', () => {
    it('should initialize with correct default state', () => {
      const tile = new FarmTile(mockScene, 100, 100, 5, 5);

      expect(tile.getState()).toBe(TileState.NORMAL);
      expect(tile.isWatered()).toBe(false);
      expect(tile.getCrop()).toBeNull();
      expect(tile.getTileCoords()).toEqual({ x: 5, y: 5 });
    });

    it('should add itself to the scene', () => {
      const tile = new FarmTile(mockScene, 100, 100, 5, 5);
      expect(mockScene.add.existing).toHaveBeenCalledWith(tile);
    });
  });

  describe('till', () => {
    it('should till normal soil successfully', () => {
      const tile = new FarmTile(mockScene, 100, 100, 5, 5);
      const result = tile.till();

      expect(result).toBe(true);
      expect(tile.getState()).toBe(TileState.TILLED);
    });

    it('should not till already tilled soil', () => {
      const tile = new FarmTile(mockScene, 100, 100, 5, 5);
      tile.till();
      const result = tile.till();

      expect(result).toBe(false);
      expect(tile.getState()).toBe(TileState.TILLED);
    });

    it('should reset watered state when tilling', () => {
      const tile = new FarmTile(mockScene, 100, 100, 5, 5);
      tile.till();

      expect(tile.isWatered()).toBe(false);
    });
  });

  describe('water', () => {
    it('should water tilled soil', () => {
      const tile = new FarmTile(mockScene, 100, 100, 5, 5);
      tile.till();
      const result = tile.water();

      expect(result).toBe(true);
      expect(tile.isWatered()).toBe(true);
    });

    it('should not water normal (untilled) soil', () => {
      const tile = new FarmTile(mockScene, 100, 100, 5, 5);
      const result = tile.water();

      expect(result).toBe(false);
      expect(tile.isWatered()).toBe(false);
    });

    it('should water planted crops', () => {
      const tile = new FarmTile(mockScene, 100, 100, 5, 5);
      tile.till();

      const crop = new Crop(mockScene, 100, 100, CROPS[CROP_IDS.PARSNIP]);
      tile.plant(crop);

      const result = tile.water();
      expect(result).toBe(true);
      expect(tile.isWatered()).toBe(true);
    });
  });

  describe('plant', () => {
    it('should plant crop on tilled soil', () => {
      const tile = new FarmTile(mockScene, 100, 100, 5, 5);
      tile.till();

      const crop = new Crop(mockScene, 100, 100, CROPS[CROP_IDS.PARSNIP]);
      const result = tile.plant(crop);

      expect(result).toBe(true);
      expect(tile.getState()).toBe(TileState.PLANTED);
      expect(tile.getCrop()).toBe(crop);
    });

    it('should not plant on untilled soil', () => {
      const tile = new FarmTile(mockScene, 100, 100, 5, 5);
      const crop = new Crop(mockScene, 100, 100, CROPS[CROP_IDS.PARSNIP]);
      const result = tile.plant(crop);

      expect(result).toBe(false);
      expect(tile.getCrop()).toBeNull();
    });

    it('should not plant if crop already exists', () => {
      const tile = new FarmTile(mockScene, 100, 100, 5, 5);
      tile.till();

      const crop1 = new Crop(mockScene, 100, 100, CROPS[CROP_IDS.PARSNIP]);
      const crop2 = new Crop(mockScene, 100, 100, CROPS[CROP_IDS.POTATO]);

      tile.plant(crop1);
      const result = tile.plant(crop2);

      expect(result).toBe(false);
      expect(tile.getCrop()).toBe(crop1);
    });

    it('should water crop if tile is already watered', () => {
      const tile = new FarmTile(mockScene, 100, 100, 5, 5);
      tile.till();
      tile.water();

      const crop = new Crop(mockScene, 100, 100, CROPS[CROP_IDS.PARSNIP]);
      const setWateredSpy = vi.spyOn(crop, 'setWatered');

      tile.plant(crop);

      expect(setWateredSpy).toHaveBeenCalledWith(true);
    });
  });

  describe('harvest', () => {
    it('should return null if no crop', () => {
      const tile = new FarmTile(mockScene, 100, 100, 5, 5);
      const result = tile.harvest();

      expect(result).toBeNull();
    });

    it('should return null if crop is not harvestable', () => {
      const tile = new FarmTile(mockScene, 100, 100, 5, 5);
      tile.till();

      const crop = new Crop(mockScene, 100, 100, CROPS[CROP_IDS.PARSNIP]);
      tile.plant(crop);

      const result = tile.harvest();
      expect(result).toBeNull();
    });

    it('should harvest harvestable crop', () => {
      const tile = new FarmTile(mockScene, 100, 100, 5, 5);
      tile.till();

      const crop = new Crop(mockScene, 100, 100, CROPS[CROP_IDS.PARSNIP]);
      tile.plant(crop);

      // Mock the crop as harvestable
      vi.spyOn(crop, 'isHarvestable').mockReturnValue(true);
      vi.spyOn(crop, 'canRegrow').mockReturnValue(false);

      const result = tile.harvest();

      expect(result).toBe(crop);
      expect(tile.getCrop()).toBeNull();
      expect(tile.getState()).toBe(TileState.TILLED);
    });

    it('should reset regrowing crop instead of removing it', () => {
      const tile = new FarmTile(mockScene, 100, 100, 5, 5);
      tile.till();

      const crop = new Crop(mockScene, 100, 100, CROPS[CROP_IDS.TOMATO]);
      tile.plant(crop);

      // Mock the crop as harvestable and regrowing
      vi.spyOn(crop, 'isHarvestable').mockReturnValue(true);
      vi.spyOn(crop, 'canRegrow').mockReturnValue(true);
      const resetSpy = vi.spyOn(crop, 'resetForRegrowth');

      const result = tile.harvest();

      expect(result).toBe(crop);
      expect(resetSpy).toHaveBeenCalled();
      expect(tile.getCrop()).toBe(crop); // Crop should still be there
    });
  });

  describe('processDailyGrowth', () => {
    it('should decrease water days remaining', () => {
      const tile = new FarmTile(mockScene, 100, 100, 5, 5);
      tile.till();
      tile.water();

      expect(tile.isWatered()).toBe(true);

      tile.processDailyGrowth();

      expect(tile.isWatered()).toBe(false);
    });

    it('should call grow on planted crop', () => {
      const tile = new FarmTile(mockScene, 100, 100, 5, 5);
      tile.till();

      const crop = new Crop(mockScene, 100, 100, CROPS[CROP_IDS.PARSNIP]);
      const growSpy = vi.spyOn(crop, 'grow');

      tile.plant(crop);
      tile.processDailyGrowth();

      expect(growSpy).toHaveBeenCalled();
    });
  });

  describe('reset', () => {
    it('should reset tile to normal state', () => {
      const tile = new FarmTile(mockScene, 100, 100, 5, 5);
      tile.till();
      tile.water();

      tile.reset();

      expect(tile.getState()).toBe(TileState.NORMAL);
      expect(tile.isWatered()).toBe(false);
      expect(tile.getCrop()).toBeNull();
    });

    it('should destroy crop when resetting', () => {
      const tile = new FarmTile(mockScene, 100, 100, 5, 5);
      tile.till();

      const crop = new Crop(mockScene, 100, 100, CROPS[CROP_IDS.PARSNIP]);
      const destroySpy = vi.spyOn(crop, 'destroy');

      tile.plant(crop);
      tile.reset();

      expect(destroySpy).toHaveBeenCalled();
      expect(tile.getCrop()).toBeNull();
    });
  });

  describe('getTileCoords', () => {
    it('should return correct tile coordinates', () => {
      const tile = new FarmTile(mockScene, 100, 100, 7, 3);
      const coords = tile.getTileCoords();

      expect(coords).toEqual({ x: 7, y: 3 });
    });
  });
});
