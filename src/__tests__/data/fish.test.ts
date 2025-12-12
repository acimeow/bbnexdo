import { describe, it, expect, beforeEach } from 'vitest';
import {
  FISH,
  FISH_IDS,
  FishRarity,
  FishQuality,
  TimeOfDay,
  FISH_QUALITY_MULTIPLIERS,
  getFishData,
  getFishByLocation,
  getFishByLocationAndSeason,
  getFishByTime,
  getTimeOfDay,
  getAvailableFish,
  getFishByRarity,
  getLegendaryFish,
  calculateFishPrice,
  generateFishSize,
  determineFishQuality,
} from '../../data/fish';
import { MapId } from '../../data/maps';
import { Season } from '../../systems/TimeSystem';

describe('Fish Data', () => {
  describe('FISH constant', () => {
    it('should have all 20 fish defined', () => {
      expect(Object.keys(FISH).length).toBe(20);
    });

    it('should have all FISH_IDS as keys', () => {
      const fishIds = Object.values(FISH_IDS);
      fishIds.forEach(id => {
        expect(FISH[id]).toBeDefined();
        expect(FISH[id].id).toBe(id);
      });
    });

    it('should have valid data for each fish', () => {
      Object.values(FISH).forEach(fish => {
        expect(fish.id).toBeTruthy();
        expect(fish.name).toBeTruthy();
        expect(fish.description).toBeTruthy();
        expect(fish.locations.length).toBeGreaterThan(0);
        expect(fish.seasons.length).toBeGreaterThan(0);
        expect(fish.timeOfDay.length).toBeGreaterThan(0);
        expect(fish.difficulty).toBeGreaterThanOrEqual(1);
        expect(fish.difficulty).toBeLessThanOrEqual(10);
        expect(fish.basePrice).toBeGreaterThan(0);
        expect(fish.minSize).toBeGreaterThan(0);
        expect(fish.maxSize).toBeGreaterThan(fish.minSize);
        expect(Object.values(FishRarity)).toContain(fish.rarity);
      });
    });
  });

  describe('Common fish', () => {
    it('should have sardine available in multiple regions', () => {
      const sardine = FISH[FISH_IDS.SARDINE];
      expect(sardine.locations.length).toBeGreaterThanOrEqual(2);
      expect(sardine.rarity).toBe(FishRarity.COMMON);
    });

    it('should have anchovy available in spring and autumn', () => {
      const anchovy = FISH[FISH_IDS.ANCHOVY];
      expect(anchovy.seasons).toContain(Season.SPRING);
      expect(anchovy.seasons).toContain(Season.AUTUMN);
    });

    it('should have carp available all seasons', () => {
      const carp = FISH[FISH_IDS.CARP];
      expect(carp.seasons.length).toBe(4);
    });

    it('should have catfish available at night', () => {
      const catfish = FISH[FISH_IDS.CATFISH];
      expect(catfish.timeOfDay).toContain(TimeOfDay.NIGHT);
    });
  });

  describe('Village fish', () => {
    it('should have trout only in village', () => {
      const trout = FISH[FISH_IDS.TROUT];
      expect(trout.locations).toEqual([MapId.VILLAGE]);
      expect(trout.rarity).toBe(FishRarity.UNCOMMON);
    });

    it('should have bass in summer and autumn', () => {
      const bass = FISH[FISH_IDS.BASS];
      expect(bass.seasons).toContain(Season.SUMMER);
      expect(bass.seasons).toContain(Season.AUTUMN);
    });

    it('should have salmon only in autumn', () => {
      const salmon = FISH[FISH_IDS.SALMON];
      expect(salmon.seasons).toEqual([Season.AUTUMN]);
      expect(salmon.rarity).toBe(FishRarity.RARE);
    });
  });

  describe('Shelly Island fish', () => {
    it('should have tropical fish on Shelly Island', () => {
      const tropicalFish = FISH[FISH_IDS.TROPICAL_FISH];
      expect(tropicalFish.locations).toContain(MapId.SHELLY_ISLAND);
    });

    it('should have pufferfish as rare', () => {
      const pufferfish = FISH[FISH_IDS.PUFFERFISH];
      expect(pufferfish.rarity).toBe(FishRarity.RARE);
      expect(pufferfish.difficulty).toBeGreaterThanOrEqual(5);
    });
  });

  describe('Snowman Kingdom fish', () => {
    it('should have ice fish only in winter', () => {
      const iceFish = FISH[FISH_IDS.ICE_FISH];
      expect(iceFish.seasons).toEqual([Season.WINTER]);
      expect(iceFish.locations).toContain(MapId.SNOWMAN_KINGDOM);
    });

    it('should have glacier fish as rare', () => {
      const glacierFish = FISH[FISH_IDS.GLACIER_FISH];
      expect(glacierFish.rarity).toBe(FishRarity.RARE);
    });
  });

  describe('Underwater Kingdom fish', () => {
    it('should have deep sea fish in underwater kingdom', () => {
      const deepSeaFish = FISH[FISH_IDS.DEEP_SEA_FISH];
      expect(deepSeaFish.locations).toContain(MapId.UNDERWATER_KINGDOM);
    });

    it('should have anglerfish at night only', () => {
      const anglerfish = FISH[FISH_IDS.ANGLERFISH];
      expect(anglerfish.timeOfDay).toEqual([TimeOfDay.NIGHT]);
    });
  });

  describe('Legendary fish', () => {
    it('should have 3 legendary fish', () => {
      const legendaryFish = getLegendaryFish();
      expect(legendaryFish.length).toBe(3);
    });

    it('should have legendary fish with difficulty 10', () => {
      const legendaryFish = getLegendaryFish();
      legendaryFish.forEach(fish => {
        expect(fish.difficulty).toBe(10);
        expect(fish.rarity).toBe(FishRarity.LEGENDARY);
        expect(fish.basePrice).toBeGreaterThanOrEqual(5000);
      });
    });

    it('should have legend fish in village', () => {
      const legendFish = FISH[FISH_IDS.LEGEND_FISH];
      expect(legendFish.locations).toContain(MapId.VILLAGE);
    });

    it('should have ocean king on Shelly Island', () => {
      const oceanKing = FISH[FISH_IDS.OCEAN_KING];
      expect(oceanKing.locations).toContain(MapId.SHELLY_ISLAND);
    });

    it('should have ice legend in Snowman Kingdom', () => {
      const iceLegend = FISH[FISH_IDS.ICE_LEGEND];
      expect(iceLegend.locations).toContain(MapId.SNOWMAN_KINGDOM);
    });
  });
});

describe('Fish Helper Functions', () => {
  describe('getFishData', () => {
    it('should return fish data for valid ID', () => {
      const sardine = getFishData(FISH_IDS.SARDINE);
      expect(sardine).toBeDefined();
      expect(sardine?.id).toBe(FISH_IDS.SARDINE);
    });

    it('should return undefined for invalid ID', () => {
      const invalid = getFishData('invalid_fish');
      expect(invalid).toBeUndefined();
    });
  });

  describe('getFishByLocation', () => {
    it('should return fish available in Village', () => {
      const villageFish = getFishByLocation(MapId.VILLAGE);
      expect(villageFish.length).toBeGreaterThan(0);
      villageFish.forEach(fish => {
        expect(fish.locations).toContain(MapId.VILLAGE);
      });
    });

    it('should return fish available in Shelly Island', () => {
      const shellyFish = getFishByLocation(MapId.SHELLY_ISLAND);
      expect(shellyFish.length).toBeGreaterThan(0);
      shellyFish.forEach(fish => {
        expect(fish.locations).toContain(MapId.SHELLY_ISLAND);
      });
    });

    it('should return empty array for location with no fish', () => {
      // Mine has no fishing spots
      const mineFish = getFishByLocation(MapId.MINE);
      expect(mineFish.length).toBe(0);
    });
  });

  describe('getFishByLocationAndSeason', () => {
    it('should filter by location and season', () => {
      const villageSpringFish = getFishByLocationAndSeason(MapId.VILLAGE, Season.SPRING);
      expect(villageSpringFish.length).toBeGreaterThan(0);
      villageSpringFish.forEach(fish => {
        expect(fish.locations).toContain(MapId.VILLAGE);
        expect(fish.seasons).toContain(Season.SPRING);
      });
    });

    it('should return salmon only in autumn for village', () => {
      const villageSummerFish = getFishByLocationAndSeason(MapId.VILLAGE, Season.SUMMER);
      const villageAutumnFish = getFishByLocationAndSeason(MapId.VILLAGE, Season.AUTUMN);

      const salmonInSummer = villageSummerFish.find(f => f.id === FISH_IDS.SALMON);
      const salmonInAutumn = villageAutumnFish.find(f => f.id === FISH_IDS.SALMON);

      expect(salmonInSummer).toBeUndefined();
      expect(salmonInAutumn).toBeDefined();
    });
  });

  describe('getTimeOfDay', () => {
    it('should return MORNING for hours 6-11', () => {
      expect(getTimeOfDay(6)).toBe(TimeOfDay.MORNING);
      expect(getTimeOfDay(11)).toBe(TimeOfDay.MORNING);
    });

    it('should return AFTERNOON for hours 12-17', () => {
      expect(getTimeOfDay(12)).toBe(TimeOfDay.AFTERNOON);
      expect(getTimeOfDay(17)).toBe(TimeOfDay.AFTERNOON);
    });

    it('should return EVENING for hours 18-21', () => {
      expect(getTimeOfDay(18)).toBe(TimeOfDay.EVENING);
      expect(getTimeOfDay(21)).toBe(TimeOfDay.EVENING);
    });

    it('should return NIGHT for hours 22-5', () => {
      expect(getTimeOfDay(22)).toBe(TimeOfDay.NIGHT);
      expect(getTimeOfDay(0)).toBe(TimeOfDay.NIGHT);
      expect(getTimeOfDay(5)).toBe(TimeOfDay.NIGHT);
    });
  });

  describe('getFishByTime', () => {
    it('should include fish available at ANY time', () => {
      const morningFish = getFishByTime(8);
      const anyTimeFish = morningFish.filter(f => f.timeOfDay.includes(TimeOfDay.ANY));
      expect(anyTimeFish.length).toBeGreaterThan(0);
    });

    it('should include catfish at night', () => {
      const nightFish = getFishByTime(23);
      const catfish = nightFish.find(f => f.id === FISH_IDS.CATFISH);
      expect(catfish).toBeDefined();
    });

    it('should not include catfish in morning', () => {
      const morningFish = getFishByTime(8);
      const catfish = morningFish.find(f => f.id === FISH_IDS.CATFISH);
      expect(catfish).toBeUndefined();
    });
  });

  describe('getAvailableFish', () => {
    it('should combine location, season, and time filters', () => {
      const available = getAvailableFish(MapId.VILLAGE, Season.SPRING, 8);
      expect(available.length).toBeGreaterThan(0);

      available.forEach(fish => {
        expect(fish.locations).toContain(MapId.VILLAGE);
        expect(fish.seasons).toContain(Season.SPRING);
        const timeMatch = fish.timeOfDay.includes(TimeOfDay.ANY) ||
                         fish.timeOfDay.includes(TimeOfDay.MORNING);
        expect(timeMatch).toBe(true);
      });
    });
  });

  describe('getFishByRarity', () => {
    it('should return all common fish', () => {
      const commonFish = getFishByRarity(FishRarity.COMMON);
      expect(commonFish.length).toBeGreaterThan(0);
      commonFish.forEach(fish => {
        expect(fish.rarity).toBe(FishRarity.COMMON);
      });
    });

    it('should return all rare fish', () => {
      const rareFish = getFishByRarity(FishRarity.RARE);
      expect(rareFish.length).toBeGreaterThan(0);
      rareFish.forEach(fish => {
        expect(fish.rarity).toBe(FishRarity.RARE);
      });
    });
  });
});

describe('Fish Quality System', () => {
  describe('FISH_QUALITY_MULTIPLIERS', () => {
    it('should have correct multipliers', () => {
      expect(FISH_QUALITY_MULTIPLIERS[FishQuality.NORMAL]).toBe(1.0);
      expect(FISH_QUALITY_MULTIPLIERS[FishQuality.SILVER]).toBe(1.25);
      expect(FISH_QUALITY_MULTIPLIERS[FishQuality.GOLD]).toBe(1.5);
      expect(FISH_QUALITY_MULTIPLIERS[FishQuality.IRIDIUM]).toBe(2.0);
    });
  });

  describe('determineFishQuality', () => {
    it('should return NORMAL for low performance', () => {
      expect(determineFishQuality(0.3)).toBe(FishQuality.NORMAL);
      expect(determineFishQuality(0.59)).toBe(FishQuality.NORMAL);
    });

    it('should return SILVER for medium performance', () => {
      expect(determineFishQuality(0.6)).toBe(FishQuality.SILVER);
      expect(determineFishQuality(0.79)).toBe(FishQuality.SILVER);
    });

    it('should return GOLD for good performance', () => {
      expect(determineFishQuality(0.8)).toBe(FishQuality.GOLD);
      expect(determineFishQuality(0.94)).toBe(FishQuality.GOLD);
    });

    it('should return IRIDIUM for excellent performance', () => {
      expect(determineFishQuality(0.95)).toBe(FishQuality.IRIDIUM);
      expect(determineFishQuality(1.0)).toBe(FishQuality.IRIDIUM);
    });
  });

  describe('generateFishSize', () => {
    it('should generate size within fish min/max range', () => {
      const sardine = FISH[FISH_IDS.SARDINE];
      for (let i = 0; i < 50; i++) {
        const size = generateFishSize(sardine);
        expect(size).toBeGreaterThanOrEqual(sardine.minSize);
        expect(size).toBeLessThanOrEqual(sardine.maxSize);
      }
    });

    it('should generate different sizes', () => {
      const salmon = FISH[FISH_IDS.SALMON];
      const sizes = new Set<number>();
      for (let i = 0; i < 100; i++) {
        sizes.add(generateFishSize(salmon));
      }
      // Should have multiple different sizes
      expect(sizes.size).toBeGreaterThan(5);
    });
  });

  describe('calculateFishPrice', () => {
    it('should calculate base price for normal quality average size', () => {
      const sardine = FISH[FISH_IDS.SARDINE];
      const avgSize = (sardine.minSize + sardine.maxSize) / 2;
      const price = calculateFishPrice(sardine, avgSize, FishQuality.NORMAL);

      // Price should be around base price
      expect(price).toBeGreaterThan(sardine.basePrice * 0.8);
      expect(price).toBeLessThan(sardine.basePrice * 1.2);
    });

    it('should increase price for higher quality', () => {
      const bass = FISH[FISH_IDS.BASS];
      const avgSize = (bass.minSize + bass.maxSize) / 2;

      const normalPrice = calculateFishPrice(bass, avgSize, FishQuality.NORMAL);
      const silverPrice = calculateFishPrice(bass, avgSize, FishQuality.SILVER);
      const goldPrice = calculateFishPrice(bass, avgSize, FishQuality.GOLD);
      const iridiumPrice = calculateFishPrice(bass, avgSize, FishQuality.IRIDIUM);

      expect(silverPrice).toBeGreaterThan(normalPrice);
      expect(goldPrice).toBeGreaterThan(silverPrice);
      expect(iridiumPrice).toBeGreaterThan(goldPrice);
    });

    it('should increase price for larger fish', () => {
      const salmon = FISH[FISH_IDS.SALMON];

      const smallPrice = calculateFishPrice(salmon, salmon.minSize, FishQuality.NORMAL);
      const largePrice = calculateFishPrice(salmon, salmon.maxSize, FishQuality.NORMAL);

      expect(largePrice).toBeGreaterThan(smallPrice);
    });
  });
});
