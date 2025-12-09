import { describe, it, expect } from 'vitest';
import {
  CropQuality,
  SEED_IDS,
  CROP_IDS,
  CROPS,
  getCropData,
  getCropDataBySeed,
  getCropsBySeason,
  calculateQualityPrice,
  calculateQuality,
} from '../../data/crops';

describe('Crops Data', () => {
  describe('SEED_IDS', () => {
    it('should have all seed IDs defined', () => {
      expect(SEED_IDS.PARSNIP).toBe('seed_parsnip');
      expect(SEED_IDS.POTATO).toBe('seed_potato');
      expect(SEED_IDS.CAULIFLOWER).toBe('seed_cauliflower');
      expect(SEED_IDS.MELON).toBe('seed_melon');
      expect(SEED_IDS.TOMATO).toBe('seed_tomato');
      expect(SEED_IDS.BLUEBERRY).toBe('seed_blueberry');
      expect(SEED_IDS.PUMPKIN).toBe('seed_pumpkin');
      expect(SEED_IDS.CORN).toBe('seed_corn');
    });
  });

  describe('CROP_IDS', () => {
    it('should have all crop IDs defined', () => {
      expect(CROP_IDS.PARSNIP).toBe('crop_parsnip');
      expect(CROP_IDS.POTATO).toBe('crop_potato');
      expect(CROP_IDS.CAULIFLOWER).toBe('crop_cauliflower');
      expect(CROP_IDS.MELON).toBe('crop_melon');
      expect(CROP_IDS.TOMATO).toBe('crop_tomato');
      expect(CROP_IDS.BLUEBERRY).toBe('crop_blueberry');
      expect(CROP_IDS.PUMPKIN).toBe('crop_pumpkin');
      expect(CROP_IDS.CORN).toBe('crop_corn');
    });
  });

  describe('CROPS', () => {
    it('should contain all 8 crops', () => {
      expect(Object.keys(CROPS)).toHaveLength(8);
      expect(CROPS[CROP_IDS.PARSNIP]).toBeDefined();
      expect(CROPS[CROP_IDS.POTATO]).toBeDefined();
      expect(CROPS[CROP_IDS.CAULIFLOWER]).toBeDefined();
      expect(CROPS[CROP_IDS.MELON]).toBeDefined();
      expect(CROPS[CROP_IDS.TOMATO]).toBeDefined();
      expect(CROPS[CROP_IDS.BLUEBERRY]).toBeDefined();
      expect(CROPS[CROP_IDS.PUMPKIN]).toBeDefined();
      expect(CROPS[CROP_IDS.CORN]).toBeDefined();
    });

    it('should have correct Spring crops', () => {
      expect(CROPS[CROP_IDS.PARSNIP].season).toBe('Spring');
      expect(CROPS[CROP_IDS.POTATO].season).toBe('Spring');
      expect(CROPS[CROP_IDS.CAULIFLOWER].season).toBe('Spring');
    });

    it('should have correct Summer crops', () => {
      expect(CROPS[CROP_IDS.MELON].season).toBe('Summer');
      expect(CROPS[CROP_IDS.TOMATO].season).toBe('Summer');
      expect(CROPS[CROP_IDS.BLUEBERRY].season).toBe('Summer');
    });

    it('should have correct Autumn crops', () => {
      expect(CROPS[CROP_IDS.PUMPKIN].season).toBe('Autumn');
      expect(CROPS[CROP_IDS.CORN].season).toBe('Autumn');
    });

    it('should have correct parsnip properties', () => {
      const parsnip = CROPS[CROP_IDS.PARSNIP];
      expect(parsnip.name).toBe('Parsnip');
      expect(parsnip.seedId).toBe(SEED_IDS.PARSNIP);
      expect(parsnip.daysToGrow).toBe(4);
      expect(parsnip.stages).toEqual([1, 1, 1, 1]);
      expect(parsnip.sellPrice).toBe(35);
      expect(parsnip.seedPrice).toBe(20);
      expect(parsnip.regrowDays).toBeUndefined();
    });

    it('should have correct tomato properties (multi-harvest)', () => {
      const tomato = CROPS[CROP_IDS.TOMATO];
      expect(tomato.name).toBe('Tomato');
      expect(tomato.daysToGrow).toBe(11);
      expect(tomato.regrowDays).toBe(4);
    });

    it('should have correct blueberry properties (multi-harvest)', () => {
      const blueberry = CROPS[CROP_IDS.BLUEBERRY];
      expect(blueberry.regrowDays).toBe(4);
    });

    it('should have correct corn properties (multi-harvest)', () => {
      const corn = CROPS[CROP_IDS.CORN];
      expect(corn.regrowDays).toBe(4);
    });

    it('should have stages that sum to daysToGrow', () => {
      Object.values(CROPS).forEach((crop) => {
        const stagesSum = crop.stages.reduce((a, b) => a + b, 0);
        expect(stagesSum).toBe(crop.daysToGrow);
      });
    });

    it('should have all crops with 4 growth stages', () => {
      Object.values(CROPS).forEach((crop) => {
        expect(crop.stages).toHaveLength(4);
      });
    });
  });

  describe('getCropData', () => {
    it('should return crop data by ID', () => {
      const parsnip = getCropData(CROP_IDS.PARSNIP);
      expect(parsnip).toBeDefined();
      expect(parsnip?.name).toBe('Parsnip');
    });

    it('should return undefined for invalid ID', () => {
      const crop = getCropData('invalid_crop');
      expect(crop).toBeUndefined();
    });
  });

  describe('getCropDataBySeed', () => {
    it('should return crop data by seed ID', () => {
      const parsnip = getCropDataBySeed(SEED_IDS.PARSNIP);
      expect(parsnip).toBeDefined();
      expect(parsnip?.id).toBe(CROP_IDS.PARSNIP);
    });

    it('should return correct crop for each seed', () => {
      expect(getCropDataBySeed(SEED_IDS.POTATO)?.id).toBe(CROP_IDS.POTATO);
      expect(getCropDataBySeed(SEED_IDS.MELON)?.id).toBe(CROP_IDS.MELON);
      expect(getCropDataBySeed(SEED_IDS.PUMPKIN)?.id).toBe(CROP_IDS.PUMPKIN);
    });

    it('should return undefined for invalid seed ID', () => {
      const crop = getCropDataBySeed('invalid_seed');
      expect(crop).toBeUndefined();
    });
  });

  describe('getCropsBySeason', () => {
    it('should return all Spring crops', () => {
      const springCrops = getCropsBySeason('Spring');
      expect(springCrops).toHaveLength(3);
      expect(springCrops.map((c) => c.id)).toContain(CROP_IDS.PARSNIP);
      expect(springCrops.map((c) => c.id)).toContain(CROP_IDS.POTATO);
      expect(springCrops.map((c) => c.id)).toContain(CROP_IDS.CAULIFLOWER);
    });

    it('should return all Summer crops', () => {
      const summerCrops = getCropsBySeason('Summer');
      expect(summerCrops).toHaveLength(3);
      expect(summerCrops.map((c) => c.id)).toContain(CROP_IDS.MELON);
      expect(summerCrops.map((c) => c.id)).toContain(CROP_IDS.TOMATO);
      expect(summerCrops.map((c) => c.id)).toContain(CROP_IDS.BLUEBERRY);
    });

    it('should return all Autumn crops', () => {
      const autumnCrops = getCropsBySeason('Autumn');
      expect(autumnCrops).toHaveLength(2);
      expect(autumnCrops.map((c) => c.id)).toContain(CROP_IDS.PUMPKIN);
      expect(autumnCrops.map((c) => c.id)).toContain(CROP_IDS.CORN);
    });

    it('should return empty array for seasons with no crops', () => {
      const winterCrops = getCropsBySeason('Winter');
      expect(winterCrops).toHaveLength(0);
    });
  });

  describe('calculateQualityPrice', () => {
    it('should return base price for Normal quality', () => {
      expect(calculateQualityPrice(100, CropQuality.NORMAL)).toBe(100);
    });

    it('should return 125% for Silver quality', () => {
      expect(calculateQualityPrice(100, CropQuality.SILVER)).toBe(125);
    });

    it('should return 150% for Gold quality', () => {
      expect(calculateQualityPrice(100, CropQuality.GOLD)).toBe(150);
    });

    it('should return 200% for Iridium quality', () => {
      expect(calculateQualityPrice(100, CropQuality.IRIDIUM)).toBe(200);
    });

    it('should floor the result', () => {
      expect(calculateQualityPrice(33, CropQuality.SILVER)).toBe(41); // 33 * 1.25 = 41.25 -> 41
      expect(calculateQualityPrice(33, CropQuality.GOLD)).toBe(49); // 33 * 1.5 = 49.5 -> 49
    });
  });

  describe('calculateQuality', () => {
    it('should return NORMAL for low water ratio (< 50%)', () => {
      expect(calculateQuality(2, 10)).toBe(CropQuality.NORMAL); // 20%
      expect(calculateQuality(4, 10)).toBe(CropQuality.NORMAL); // 40%
    });

    it('should return SILVER for 50-74% water ratio', () => {
      expect(calculateQuality(5, 10)).toBe(CropQuality.SILVER); // 50%
      expect(calculateQuality(7, 10)).toBe(CropQuality.SILVER); // 70%
    });

    it('should return GOLD for 75-89% water ratio', () => {
      expect(calculateQuality(8, 10)).toBe(CropQuality.GOLD); // 80%
      expect(calculateQuality(8, 9)).toBe(CropQuality.GOLD); // 88.9%
    });

    it('should return IRIDIUM for >= 90% water ratio', () => {
      expect(calculateQuality(9, 10)).toBe(CropQuality.IRIDIUM); // 90%
      expect(calculateQuality(10, 10)).toBe(CropQuality.IRIDIUM); // 100%
    });

    it('should handle edge cases', () => {
      expect(calculateQuality(0, 10)).toBe(CropQuality.NORMAL);
      expect(calculateQuality(1, 1)).toBe(CropQuality.IRIDIUM);
    });
  });
});
