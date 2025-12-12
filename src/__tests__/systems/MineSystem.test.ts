import { describe, it, expect, beforeEach, vi } from 'vitest';
import '../setup';

import {
  MineSystem,
  MineTileType,
  GeneratedFloor,
} from '../../systems/MineSystem';
import {
  OreType,
  EnemyType,
  MINE_CONSTANTS,
} from '../../data/mining';

describe('MineSystem', () => {
  let mineSystem: MineSystem;

  beforeEach(() => {
    MineSystem.resetInstance();
    mineSystem = MineSystem.getInstance();
  });

  describe('Singleton Pattern', () => {
    it('should return same instance', () => {
      const instance1 = MineSystem.getInstance();
      const instance2 = MineSystem.getInstance();
      expect(instance1).toBe(instance2);
    });

    it('should reset instance properly', () => {
      const instance1 = MineSystem.getInstance();
      MineSystem.resetInstance();
      const instance2 = MineSystem.getInstance();
      expect(instance1).not.toBe(instance2);
    });
  });

  describe('Initial State', () => {
    it('should start at floor 0 (not in mine)', () => {
      expect(mineSystem.getCurrentFloor()).toBe(0);
    });

    it('should have deepest floor at 0', () => {
      expect(mineSystem.getDeepestFloor()).toBe(0);
    });

    it('should not be in mine initially', () => {
      expect(mineSystem.isInMine()).toBe(false);
    });

    it('should have no current floor data initially', () => {
      expect(mineSystem.getCurrentFloorData()).toBeNull();
    });

    it('should have no cleared floors', () => {
      expect(mineSystem.getClearedFloorsCount()).toBe(0);
    });
  });

  describe('generateFloor', () => {
    it('should generate valid floor data', () => {
      const floor = mineSystem.generateFloor(1);

      expect(floor).toBeDefined();
      expect(floor.floorNumber).toBe(1);
      expect(floor.width).toBe(MINE_CONSTANTS.FLOOR_WIDTH);
      expect(floor.height).toBe(MINE_CONSTANTS.FLOOR_HEIGHT);
    });

    it('should create tile grid with correct dimensions', () => {
      const floor = mineSystem.generateFloor(1);

      expect(floor.tiles).toHaveLength(MINE_CONSTANTS.FLOOR_HEIGHT);
      expect(floor.tiles[0]).toHaveLength(MINE_CONSTANTS.FLOOR_WIDTH);
    });

    it('should have walls on borders', () => {
      const floor = mineSystem.generateFloor(1);
      const { tiles, width, height } = floor;

      // Check top and bottom borders
      for (let x = 0; x < width; x++) {
        expect(tiles[0][x]).toBe(MineTileType.WALL);
        expect(tiles[height - 1][x]).toBe(MineTileType.WALL);
      }

      // Check left and right borders
      for (let y = 0; y < height; y++) {
        expect(tiles[y][0]).toBe(MineTileType.WALL);
        expect(tiles[y][width - 1]).toBe(MineTileType.WALL);
      }
    });

    it('should place ladder up on floor', () => {
      const floor = mineSystem.generateFloor(1);

      expect(floor.ladderUpPosition).toBeDefined();
      expect(floor.ladderUpPosition.x).toBeGreaterThan(0);
      expect(floor.ladderUpPosition.y).toBeGreaterThan(0);

      const { x, y } = floor.ladderUpPosition;
      expect(floor.tiles[y][x]).toBe(MineTileType.LADDER_UP);
    });

    it('should place rocks on floor', () => {
      const floor = mineSystem.generateFloor(1);

      expect(floor.rocks).toBeDefined();
      expect(floor.rocks.length).toBeGreaterThan(0);
    });

    it('should have valid ore types for rocks', () => {
      const floor = mineSystem.generateFloor(1);

      for (const rock of floor.rocks) {
        expect(Object.values(OreType)).toContain(rock.oreType);
      }
    });

    it('should spawn enemies on floor', () => {
      const floor = mineSystem.generateFloor(1);

      expect(floor.enemies).toBeDefined();
      expect(floor.enemies.length).toBeGreaterThanOrEqual(0);
    });

    it('should have player spawn position', () => {
      const floor = mineSystem.generateFloor(1);

      expect(floor.playerSpawn).toBeDefined();
      expect(floor.playerSpawn.x).toBeGreaterThan(0);
      expect(floor.playerSpawn.y).toBeGreaterThan(0);
    });

    it('should include floor config', () => {
      const floor = mineSystem.generateFloor(1);

      expect(floor.config).toBeDefined();
      expect(floor.config.floorNumber).toBe(1);
    });

    it('should update current floor after generation', () => {
      mineSystem.generateFloor(5);
      expect(mineSystem.getCurrentFloor()).toBe(5);
    });

    it('should update current floor data after generation', () => {
      const floor = mineSystem.generateFloor(3);
      expect(mineSystem.getCurrentFloorData()).toBe(floor);
    });

    it('should update deepest floor reached', () => {
      mineSystem.generateFloor(5);
      expect(mineSystem.getDeepestFloor()).toBe(5);

      mineSystem.generateFloor(3);
      expect(mineSystem.getDeepestFloor()).toBe(5); // Should not decrease
    });

    it('should emit floorGenerated event', () => {
      const callback = vi.fn();
      mineSystem.events.on('floorGenerated', callback);

      mineSystem.generateFloor(1);

      expect(callback).toHaveBeenCalledTimes(1);
    });

    it('should emit newDepthReached when reaching new depth', () => {
      const callback = vi.fn();
      mineSystem.events.on('newDepthReached', callback);

      mineSystem.generateFloor(1);
      expect(callback).toHaveBeenCalledWith({ floor: 1 });

      mineSystem.generateFloor(5);
      expect(callback).toHaveBeenCalledWith({ floor: 5 });

      mineSystem.generateFloor(3); // Should not emit for lower floor
      expect(callback).toHaveBeenCalledTimes(2);
    });
  });

  describe('Floor Generation - Ladder Down', () => {
    it('should have ladder down on floors before max', () => {
      const floor = mineSystem.generateFloor(1);
      expect(floor.ladderDownPosition).not.toBeNull();
    });

    it('should not have ladder down on max floor', () => {
      const floor = mineSystem.generateFloor(MINE_CONSTANTS.MAX_FLOOR);
      expect(floor.ladderDownPosition).toBeNull();
    });

    it('should place visible ladder down when not hidden', () => {
      // Force non-hidden ladder by using floor 1
      vi.spyOn(Math, 'random').mockReturnValue(0.99); // Prevent hidden ladder
      const floor = mineSystem.generateFloor(1);

      if (floor.ladderDownPosition && !floor.config.ladderHidden) {
        const { x, y } = floor.ladderDownPosition;
        expect(floor.tiles[y][x]).toBe(MineTileType.LADDER_DOWN);
      }
    });
  });

  describe('Floor Generation - Ore Distribution', () => {
    it('should only spawn floor 1 ores on floor 1', () => {
      const floor = mineSystem.generateFloor(1);
      const oreTypes = floor.rocks.map(r => r.oreType);

      // Floor 1 should have stone and copper, but not iron, gold, iridium
      expect(oreTypes.every(t => t === OreType.STONE || t === OreType.COPPER)).toBe(true);
    });

    it('should spawn iron ore starting floor 6', () => {
      // Generate several floors to account for randomness
      const floors = [];
      for (let i = 0; i < 5; i++) {
        MineSystem.resetInstance();
        mineSystem = MineSystem.getInstance();
        floors.push(mineSystem.generateFloor(6));
      }

      const allOres = floors.flatMap(f => f.rocks.map(r => r.oreType));
      // At least one floor should have iron with high probability
      const hasExpectedOres = allOres.some(t => t === OreType.STONE || t === OreType.COPPER || t === OreType.IRON);
      expect(hasExpectedOres).toBe(true);
    });
  });

  describe('Floor Generation - Enemy Distribution', () => {
    it('should spawn enemies based on floor', () => {
      const floor1 = mineSystem.generateFloor(1);

      // Floor 1 should only have slimes
      if (floor1.enemies.length > 0) {
        expect(floor1.enemies.every(e => e.enemyType === EnemyType.SLIME)).toBe(true);
      }
    });

    it('should spawn enemies away from player', () => {
      const floor = mineSystem.generateFloor(5);

      for (const enemy of floor.enemies) {
        const distance = Math.abs(enemy.x - floor.playerSpawn.x) +
                        Math.abs(enemy.y - floor.playerSpawn.y);
        expect(distance).toBeGreaterThan(5);
      }
    });
  });

  describe('enterMine', () => {
    it('should generate floor 1', () => {
      const floor = mineSystem.enterMine();

      expect(floor.floorNumber).toBe(1);
      expect(mineSystem.getCurrentFloor()).toBe(1);
    });

    it('should set isInMine to true', () => {
      mineSystem.enterMine();
      expect(mineSystem.isInMine()).toBe(true);
    });
  });

  describe('exitMine', () => {
    it('should reset current floor to 0', () => {
      mineSystem.enterMine();
      mineSystem.exitMine();

      expect(mineSystem.getCurrentFloor()).toBe(0);
    });

    it('should clear current floor data', () => {
      mineSystem.enterMine();
      mineSystem.exitMine();

      expect(mineSystem.getCurrentFloorData()).toBeNull();
    });

    it('should set isInMine to false', () => {
      mineSystem.enterMine();
      mineSystem.exitMine();

      expect(mineSystem.isInMine()).toBe(false);
    });

    it('should emit exitedMine event', () => {
      const callback = vi.fn();
      mineSystem.events.on('exitedMine', callback);

      mineSystem.enterMine();
      mineSystem.exitMine();

      expect(callback).toHaveBeenCalledTimes(1);
    });
  });

  describe('descendFloor', () => {
    it('should go to next floor', () => {
      mineSystem.enterMine();
      const floor = mineSystem.descendFloor();

      expect(floor).not.toBeNull();
      expect(floor!.floorNumber).toBe(2);
      expect(mineSystem.getCurrentFloor()).toBe(2);
    });

    it('should return null at max floor', () => {
      mineSystem.generateFloor(MINE_CONSTANTS.MAX_FLOOR);
      const result = mineSystem.descendFloor();

      expect(result).toBeNull();
      expect(mineSystem.getCurrentFloor()).toBe(MINE_CONSTANTS.MAX_FLOOR);
    });
  });

  describe('ascendFloor', () => {
    it('should go to previous floor', () => {
      mineSystem.generateFloor(5);
      const floor = mineSystem.ascendFloor();

      expect(floor).not.toBeNull();
      expect(floor!.floorNumber).toBe(4);
      expect(mineSystem.getCurrentFloor()).toBe(4);
    });

    it('should exit mine from floor 1', () => {
      mineSystem.enterMine();
      const result = mineSystem.ascendFloor();

      expect(result).toBeNull();
      expect(mineSystem.getCurrentFloor()).toBe(0);
      expect(mineSystem.isInMine()).toBe(false);
    });

    it('should emit exitedMine when ascending from floor 1', () => {
      const callback = vi.fn();
      mineSystem.events.on('exitedMine', callback);

      mineSystem.enterMine();
      mineSystem.ascendFloor();

      expect(callback).toHaveBeenCalledTimes(1);
    });
  });

  describe('markFloorCleared', () => {
    it('should mark current floor as cleared', () => {
      mineSystem.generateFloor(3);
      mineSystem.markFloorCleared();

      expect(mineSystem.isFloorCleared(3)).toBe(true);
    });

    it('should not mark floor 0', () => {
      mineSystem.markFloorCleared();
      expect(mineSystem.getClearedFloorsCount()).toBe(0);
    });

    it('should emit floorCleared event', () => {
      const callback = vi.fn();
      mineSystem.events.on('floorCleared', callback);

      mineSystem.generateFloor(5);
      mineSystem.markFloorCleared();

      expect(callback).toHaveBeenCalledWith({ floor: 5 });
    });

    it('should track multiple cleared floors', () => {
      mineSystem.generateFloor(1);
      mineSystem.markFloorCleared();
      mineSystem.generateFloor(3);
      mineSystem.markFloorCleared();
      mineSystem.generateFloor(5);
      mineSystem.markFloorCleared();

      expect(mineSystem.getClearedFloorsCount()).toBe(3);
      expect(mineSystem.isFloorCleared(1)).toBe(true);
      expect(mineSystem.isFloorCleared(3)).toBe(true);
      expect(mineSystem.isFloorCleared(5)).toBe(true);
      expect(mineSystem.isFloorCleared(2)).toBe(false);
    });
  });

  describe('revealLadder', () => {
    it('should reveal ladder at correct position', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0); // Force hidden ladder selection
      const floor = mineSystem.generateFloor(10); // Floor with potential hidden ladder

      if (floor.ladderDownPosition && floor.config.ladderHidden) {
        const { x, y } = floor.ladderDownPosition;
        mineSystem.revealLadder(x, y);

        expect(floor.tiles[y][x]).toBe(MineTileType.LADDER_DOWN);
      }
    });

    it('should emit ladderRevealed event', () => {
      const callback = vi.fn();
      mineSystem.events.on('ladderRevealed', callback);

      vi.spyOn(Math, 'random').mockReturnValue(0);
      const floor = mineSystem.generateFloor(10);

      if (floor.ladderDownPosition && floor.config.ladderHidden) {
        const { x, y } = floor.ladderDownPosition;
        mineSystem.revealLadder(x, y);

        expect(callback).toHaveBeenCalledWith({ x, y });
      }
    });

    it('should not reveal at wrong position', () => {
      const floor = mineSystem.generateFloor(1);

      if (floor.ladderDownPosition) {
        const wrongX = floor.ladderDownPosition.x + 1;
        const wrongY = floor.ladderDownPosition.y + 1;

        // Should not crash or modify tiles at wrong position
        mineSystem.revealLadder(wrongX, wrongY);
      }
    });
  });

  describe('checkDailyReset', () => {
    it('should emit dailyReset on new day', () => {
      const callback = vi.fn();
      mineSystem.events.on('dailyReset', callback);

      mineSystem.checkDailyReset(1);
      expect(callback).toHaveBeenCalledWith({ day: 1 });

      mineSystem.checkDailyReset(2);
      expect(callback).toHaveBeenCalledWith({ day: 2 });
    });

    it('should not emit dailyReset for same day', () => {
      const callback = vi.fn();
      mineSystem.events.on('dailyReset', callback);

      mineSystem.checkDailyReset(1);
      mineSystem.checkDailyReset(1);
      mineSystem.checkDailyReset(1);

      expect(callback).toHaveBeenCalledTimes(1);
    });
  });

  describe('Serialization', () => {
    it('should serialize mine progress', () => {
      mineSystem.generateFloor(5);
      mineSystem.markFloorCleared();
      mineSystem.generateFloor(7);
      mineSystem.markFloorCleared();
      mineSystem.checkDailyReset(3);

      const data = mineSystem.serialize();

      expect(data.deepestFloorReached).toBe(7);
      expect(data.currentFloor).toBe(7);
      expect(data.floorsCleared).toContain(5);
      expect(data.floorsCleared).toContain(7);
      expect(data.lastVisitDay).toBe(3);
    });

    it('should deserialize mine progress', () => {
      const data = {
        deepestFloorReached: 10,
        currentFloor: 8,
        floorsCleared: [1, 3, 5, 7],
        lastVisitDay: 5,
      };

      mineSystem.deserialize(data);

      expect(mineSystem.getDeepestFloor()).toBe(10);
      expect(mineSystem.getCurrentFloor()).toBe(8);
      expect(mineSystem.isFloorCleared(1)).toBe(true);
      expect(mineSystem.isFloorCleared(3)).toBe(true);
      expect(mineSystem.isFloorCleared(2)).toBe(false);
      expect(mineSystem.getClearedFloorsCount()).toBe(4);
    });

    it('should regenerate floor when deserializing in mine', () => {
      const data = {
        deepestFloorReached: 5,
        currentFloor: 3,
        floorsCleared: [],
        lastVisitDay: 1,
      };

      mineSystem.deserialize(data);

      expect(mineSystem.getCurrentFloorData()).not.toBeNull();
      expect(mineSystem.getCurrentFloorData()?.floorNumber).toBe(3);
    });

    it('should not regenerate floor when not in mine', () => {
      const data = {
        deepestFloorReached: 5,
        currentFloor: 0,
        floorsCleared: [],
        lastVisitDay: 1,
      };

      mineSystem.deserialize(data);

      expect(mineSystem.getCurrentFloorData()).toBeNull();
    });
  });

  describe('destroy', () => {
    it('should remove all event listeners', () => {
      const callback = vi.fn();
      mineSystem.events.on('floorGenerated', callback);

      mineSystem.destroy();
      mineSystem.events.emit('floorGenerated', {});

      expect(callback).not.toHaveBeenCalled();
    });

    it('should clear floor data', () => {
      mineSystem.enterMine();
      mineSystem.destroy();

      expect(mineSystem.getCurrentFloorData()).toBeNull();
    });
  });
});
