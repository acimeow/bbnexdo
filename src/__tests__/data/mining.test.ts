import { describe, it, expect, beforeEach, vi } from 'vitest';
import '../setup';

import {
  OreType,
  GemType,
  EnemyType,
  ORES,
  GEMS,
  ENEMIES,
  MINE_CONSTANTS,
  getOreData,
  getGemData,
  getEnemyData,
  getOresForFloor,
  getEnemiesForFloor,
  getGemsForFloor,
  getFloorConfig,
  selectRandomOre,
  selectRandomEnemy,
  selectRandomGem,
  calculateDropQuantity,
} from '../../data/mining';

describe('Mining Data', () => {
  describe('MINE_CONSTANTS', () => {
    it('should have correct floor dimensions', () => {
      expect(MINE_CONSTANTS.FLOOR_WIDTH).toBe(15);
      expect(MINE_CONSTANTS.FLOOR_HEIGHT).toBe(15);
    });

    it('should have correct tile size', () => {
      expect(MINE_CONSTANTS.TILE_SIZE).toBe(32);
    });

    it('should have correct max floor', () => {
      expect(MINE_CONSTANTS.MAX_FLOOR).toBe(20);
    });

    it('should have correct entrance floor', () => {
      expect(MINE_CONSTANTS.ENTRANCE_FLOOR).toBe(0);
    });

    it('should have ladder search rocks defined', () => {
      expect(MINE_CONSTANTS.LADDER_SEARCH_ROCKS).toBe(5);
    });
  });

  describe('ORES', () => {
    it('should have all 5 ore types defined', () => {
      expect(Object.keys(ORES)).toHaveLength(5);
      expect(ORES[OreType.STONE]).toBeDefined();
      expect(ORES[OreType.COPPER]).toBeDefined();
      expect(ORES[OreType.IRON]).toBeDefined();
      expect(ORES[OreType.GOLD]).toBeDefined();
      expect(ORES[OreType.IRIDIUM]).toBeDefined();
    });

    it('should have correct stone properties', () => {
      const stone = ORES[OreType.STONE];
      expect(stone.hp).toBe(2);
      expect(stone.dropItemId).toBe('ore_stone');
      expect(stone.minFloor).toBe(1);
      expect(stone.maxFloor).toBe(20);
    });

    it('should have correct copper properties', () => {
      const copper = ORES[OreType.COPPER];
      expect(copper.hp).toBe(3);
      expect(copper.minFloor).toBe(1);
      expect(copper.maxFloor).toBe(10);
    });

    it('should have correct iron properties', () => {
      const iron = ORES[OreType.IRON];
      expect(iron.hp).toBe(4);
      expect(iron.minFloor).toBe(6);
      expect(iron.maxFloor).toBe(15);
    });

    it('should have correct gold properties', () => {
      const gold = ORES[OreType.GOLD];
      expect(gold.hp).toBe(5);
      expect(gold.minFloor).toBe(11);
      expect(gold.maxFloor).toBe(20);
    });

    it('should have correct iridium properties', () => {
      const iridium = ORES[OreType.IRIDIUM];
      expect(iridium.hp).toBe(8);
      expect(iridium.minFloor).toBe(16);
      expect(iridium.maxFloor).toBe(20);
    });

    it('should have increasing gem drop chances with rarity', () => {
      expect(ORES[OreType.STONE].gemDropChance).toBeLessThan(ORES[OreType.COPPER].gemDropChance);
      expect(ORES[OreType.COPPER].gemDropChance).toBeLessThan(ORES[OreType.IRON].gemDropChance);
      expect(ORES[OreType.IRON].gemDropChance).toBeLessThan(ORES[OreType.GOLD].gemDropChance);
      expect(ORES[OreType.GOLD].gemDropChance).toBeLessThan(ORES[OreType.IRIDIUM].gemDropChance);
    });

    it('should have valid drop quantities for all ores', () => {
      for (const ore of Object.values(ORES)) {
        expect(ore.dropQuantity.min).toBeGreaterThan(0);
        expect(ore.dropQuantity.max).toBeGreaterThanOrEqual(ore.dropQuantity.min);
      }
    });
  });

  describe('GEMS', () => {
    it('should have all 6 gem types defined', () => {
      expect(Object.keys(GEMS)).toHaveLength(6);
      expect(GEMS[GemType.QUARTZ]).toBeDefined();
      expect(GEMS[GemType.AMETHYST]).toBeDefined();
      expect(GEMS[GemType.TOPAZ]).toBeDefined();
      expect(GEMS[GemType.RUBY]).toBeDefined();
      expect(GEMS[GemType.EMERALD]).toBeDefined();
      expect(GEMS[GemType.DIAMOND]).toBeDefined();
    });

    it('should have increasing values with rarity', () => {
      expect(GEMS[GemType.QUARTZ].value).toBeLessThan(GEMS[GemType.AMETHYST].value);
      expect(GEMS[GemType.AMETHYST].value).toBeLessThan(GEMS[GemType.TOPAZ].value);
      expect(GEMS[GemType.TOPAZ].value).toBeLessThan(GEMS[GemType.RUBY].value);
      expect(GEMS[GemType.RUBY].value).toBeLessThan(GEMS[GemType.EMERALD].value);
      expect(GEMS[GemType.EMERALD].value).toBeLessThan(GEMS[GemType.DIAMOND].value);
    });

    it('should have increasing minimum floors with rarity', () => {
      expect(GEMS[GemType.QUARTZ].minFloor).toBeLessThanOrEqual(GEMS[GemType.AMETHYST].minFloor);
      expect(GEMS[GemType.AMETHYST].minFloor).toBeLessThanOrEqual(GEMS[GemType.TOPAZ].minFloor);
      expect(GEMS[GemType.TOPAZ].minFloor).toBeLessThanOrEqual(GEMS[GemType.RUBY].minFloor);
      expect(GEMS[GemType.RUBY].minFloor).toBeLessThanOrEqual(GEMS[GemType.EMERALD].minFloor);
      expect(GEMS[GemType.EMERALD].minFloor).toBeLessThanOrEqual(GEMS[GemType.DIAMOND].minFloor);
    });

    it('should have diamond available on floor 18+', () => {
      expect(GEMS[GemType.DIAMOND].minFloor).toBe(18);
    });
  });

  describe('ENEMIES', () => {
    it('should have all 3 enemy types defined', () => {
      expect(Object.keys(ENEMIES)).toHaveLength(3);
      expect(ENEMIES[EnemyType.SLIME]).toBeDefined();
      expect(ENEMIES[EnemyType.BAT]).toBeDefined();
      expect(ENEMIES[EnemyType.SHADOW]).toBeDefined();
    });

    it('should have correct slime properties', () => {
      const slime = ENEMIES[EnemyType.SLIME];
      expect(slime.minFloor).toBe(1);
      expect(slime.maxFloor).toBe(10);
      expect(slime.behavior).toBe('chase');
      expect(slime.isFlying).toBe(false);
    });

    it('should have correct bat properties', () => {
      const bat = ENEMIES[EnemyType.BAT];
      expect(bat.minFloor).toBe(5);
      expect(bat.maxFloor).toBe(15);
      expect(bat.behavior).toBe('patrol');
      expect(bat.isFlying).toBe(true);
    });

    it('should have correct shadow properties', () => {
      const shadow = ENEMIES[EnemyType.SHADOW];
      expect(shadow.minFloor).toBe(10);
      expect(shadow.maxFloor).toBe(20);
      expect(shadow.behavior).toBe('ambush');
      expect(shadow.isFlying).toBe(false);
    });

    it('should have increasing difficulty with floor', () => {
      expect(ENEMIES[EnemyType.SLIME].damage).toBeLessThan(ENEMIES[EnemyType.BAT].damage);
      expect(ENEMIES[EnemyType.BAT].damage).toBeLessThan(ENEMIES[EnemyType.SHADOW].damage);
    });

    it('should have unique behaviors for each enemy', () => {
      const behaviors = Object.values(ENEMIES).map(e => e.behavior);
      const uniqueBehaviors = new Set(behaviors);
      expect(uniqueBehaviors.size).toBe(3);
    });
  });

  describe('getOreData', () => {
    it('should return correct ore data', () => {
      expect(getOreData(OreType.STONE)).toEqual(ORES[OreType.STONE]);
      expect(getOreData(OreType.IRIDIUM)).toEqual(ORES[OreType.IRIDIUM]);
    });
  });

  describe('getGemData', () => {
    it('should return correct gem data', () => {
      expect(getGemData(GemType.DIAMOND)).toEqual(GEMS[GemType.DIAMOND]);
      expect(getGemData(GemType.QUARTZ)).toEqual(GEMS[GemType.QUARTZ]);
    });
  });

  describe('getEnemyData', () => {
    it('should return correct enemy data', () => {
      expect(getEnemyData(EnemyType.SLIME)).toEqual(ENEMIES[EnemyType.SLIME]);
      expect(getEnemyData(EnemyType.SHADOW)).toEqual(ENEMIES[EnemyType.SHADOW]);
    });
  });

  describe('getOresForFloor', () => {
    it('should return stone and copper for floor 1', () => {
      const ores = getOresForFloor(1);
      const oreIds = ores.map(o => o.id);
      expect(oreIds).toContain(OreType.STONE);
      expect(oreIds).toContain(OreType.COPPER);
      expect(oreIds).not.toContain(OreType.IRON);
    });

    it('should return stone, iron, and copper for floor 6', () => {
      const ores = getOresForFloor(6);
      const oreIds = ores.map(o => o.id);
      expect(oreIds).toContain(OreType.STONE);
      expect(oreIds).toContain(OreType.COPPER);
      expect(oreIds).toContain(OreType.IRON);
    });

    it('should return stone, iron, and gold for floor 11', () => {
      const ores = getOresForFloor(11);
      const oreIds = ores.map(o => o.id);
      expect(oreIds).toContain(OreType.STONE);
      expect(oreIds).not.toContain(OreType.COPPER); // Copper ends at floor 10
      expect(oreIds).toContain(OreType.IRON);
      expect(oreIds).toContain(OreType.GOLD);
    });

    it('should return stone, gold, and iridium for floor 16', () => {
      const ores = getOresForFloor(16);
      const oreIds = ores.map(o => o.id);
      expect(oreIds).toContain(OreType.STONE);
      expect(oreIds).not.toContain(OreType.IRON); // Iron ends at floor 15
      expect(oreIds).toContain(OreType.GOLD);
      expect(oreIds).toContain(OreType.IRIDIUM);
    });
  });

  describe('getEnemiesForFloor', () => {
    it('should return only slime for floor 1', () => {
      const enemies = getEnemiesForFloor(1);
      expect(enemies).toHaveLength(1);
      expect(enemies[0].id).toBe(EnemyType.SLIME);
    });

    it('should return slime and bat for floor 5', () => {
      const enemies = getEnemiesForFloor(5);
      const enemyIds = enemies.map(e => e.id);
      expect(enemyIds).toContain(EnemyType.SLIME);
      expect(enemyIds).toContain(EnemyType.BAT);
    });

    it('should return all enemies for floor 10', () => {
      const enemies = getEnemiesForFloor(10);
      expect(enemies).toHaveLength(3);
    });

    it('should return only shadow for floor 15+', () => {
      const enemies = getEnemiesForFloor(16);
      expect(enemies).toHaveLength(1);
      expect(enemies[0].id).toBe(EnemyType.SHADOW);
    });
  });

  describe('getGemsForFloor', () => {
    it('should return only quartz for floor 1', () => {
      const gems = getGemsForFloor(1);
      expect(gems).toHaveLength(1);
      expect(gems[0].id).toBe(GemType.QUARTZ);
    });

    it('should return more gems as floors increase', () => {
      const floor5Gems = getGemsForFloor(5);
      const floor10Gems = getGemsForFloor(10);
      const floor18Gems = getGemsForFloor(18);

      expect(floor5Gems.length).toBeLessThan(floor10Gems.length);
      expect(floor10Gems.length).toBeLessThan(floor18Gems.length);
    });

    it('should return all gems for floor 18+', () => {
      const gems = getGemsForFloor(18);
      expect(gems).toHaveLength(6);
    });
  });

  describe('getFloorConfig', () => {
    it('should return correct config for floor 1', () => {
      const config = getFloorConfig(1);
      expect(config.floorNumber).toBe(1);
      expect(config.width).toBe(MINE_CONSTANTS.FLOOR_WIDTH);
      expect(config.height).toBe(MINE_CONSTANTS.FLOOR_HEIGHT);
      expect(config.difficulty).toBe(1);
    });

    it('should increase difficulty with floor', () => {
      const config1 = getFloorConfig(1);
      const config10 = getFloorConfig(10);
      const config20 = getFloorConfig(20);

      expect(config10.difficulty).toBeGreaterThan(config1.difficulty);
      expect(config20.difficulty).toBeGreaterThan(config10.difficulty);
    });

    it('should clamp floor number to valid range', () => {
      const configNegative = getFloorConfig(-5);
      const configOverMax = getFloorConfig(100);

      expect(configNegative.floorNumber).toBe(1);
      expect(configOverMax.floorNumber).toBe(MINE_CONSTANTS.MAX_FLOOR);
    });

    it('should have more rocks on deeper floors', () => {
      const config1 = getFloorConfig(1);
      const config20 = getFloorConfig(20);

      expect(config20.rockCount.min).toBeGreaterThan(config1.rockCount.min);
    });

    it('should have more enemies on deeper floors', () => {
      const config1 = getFloorConfig(1);
      const config20 = getFloorConfig(20);

      expect(config20.enemyCount.min).toBeGreaterThan(config1.enemyCount.min);
    });

    it('should have available ores based on floor', () => {
      const config1 = getFloorConfig(1);
      const config20 = getFloorConfig(20);

      expect(config1.availableOres).toContain(OreType.STONE);
      expect(config1.availableOres).not.toContain(OreType.IRIDIUM);
      expect(config20.availableOres).toContain(OreType.IRIDIUM);
    });

    it('should have available enemies based on floor', () => {
      const config1 = getFloorConfig(1);
      const config20 = getFloorConfig(20);

      expect(config1.availableEnemies).toContain(EnemyType.SLIME);
      expect(config1.availableEnemies).not.toContain(EnemyType.SHADOW);
      expect(config20.availableEnemies).toContain(EnemyType.SHADOW);
    });
  });

  describe('selectRandomOre', () => {
    beforeEach(() => {
      vi.spyOn(Math, 'random');
    });

    it('should return an ore from available list', () => {
      const availableOres = [OreType.STONE, OreType.COPPER];
      const selected = selectRandomOre(availableOres);
      expect(availableOres).toContain(selected);
    });

    it('should return first ore when random is 0', () => {
      vi.mocked(Math.random).mockReturnValue(0);
      const selected = selectRandomOre([OreType.STONE, OreType.COPPER]);
      expect(selected).toBe(OreType.STONE);
    });

    it('should handle single ore', () => {
      const selected = selectRandomOre([OreType.IRIDIUM]);
      expect(selected).toBe(OreType.IRIDIUM);
    });
  });

  describe('selectRandomEnemy', () => {
    beforeEach(() => {
      vi.spyOn(Math, 'random');
    });

    it('should return an enemy from available list', () => {
      const availableEnemies = [EnemyType.SLIME, EnemyType.BAT];
      const selected = selectRandomEnemy(availableEnemies);
      expect(availableEnemies).toContain(selected);
    });

    it('should return first enemy when random is 0', () => {
      vi.mocked(Math.random).mockReturnValue(0);
      const selected = selectRandomEnemy([EnemyType.SLIME, EnemyType.BAT]);
      expect(selected).toBe(EnemyType.SLIME);
    });
  });

  describe('selectRandomGem', () => {
    beforeEach(() => {
      vi.spyOn(Math, 'random');
    });

    it('should return a gem for valid floor', () => {
      vi.mocked(Math.random).mockReturnValue(0);
      const gem = selectRandomGem(1);
      expect(gem).toBe(GemType.QUARTZ);
    });

    it('should return null for floor 0', () => {
      // Floor 0 has no gems since minFloor starts at 1
      const gem = selectRandomGem(0);
      expect(gem).toBeNull();
    });

    it('should be able to return rarer gems on higher floors', () => {
      vi.mocked(Math.random).mockReturnValue(0.99);
      const gem = selectRandomGem(18);
      expect(gem).not.toBeNull();
    });
  });

  describe('calculateDropQuantity', () => {
    beforeEach(() => {
      vi.spyOn(Math, 'random');
    });

    it('should return min when random is 0', () => {
      vi.mocked(Math.random).mockReturnValue(0);
      expect(calculateDropQuantity(1, 5)).toBe(1);
    });

    it('should return max when random is close to 1', () => {
      vi.mocked(Math.random).mockReturnValue(0.999);
      expect(calculateDropQuantity(1, 5)).toBe(5);
    });

    it('should return within range', () => {
      vi.mocked(Math.random).mockReturnValue(0.5);
      const result = calculateDropQuantity(2, 4);
      expect(result).toBeGreaterThanOrEqual(2);
      expect(result).toBeLessThanOrEqual(4);
    });

    it('should return same value when min equals max', () => {
      expect(calculateDropQuantity(3, 3)).toBe(3);
    });
  });
});
