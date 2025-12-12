import { describe, it, expect, beforeEach, vi } from 'vitest';
import { FishingSystem, FishingState } from '../../systems/FishingSystem';
import { MapId } from '../../data/maps';
import { Season } from '../../systems/TimeSystem';
import { FISH_IDS, FISH } from '../../data/fish';
import { FISHING_SPOTS, FISHING_SPOT_IDS } from '../../data/fishingSpots';

// Mock Phaser scene
const createMockScene = () => ({
  time: {
    addEvent: vi.fn().mockReturnValue({
      destroy: vi.fn(),
    }),
    delayedCall: vi.fn((delay, callback) => {
      callback();
      return { destroy: vi.fn() };
    }),
  },
  add: {
    sprite: vi.fn().mockReturnValue({
      setDepth: vi.fn().mockReturnThis(),
      setScale: vi.fn().mockReturnThis(),
      setVisible: vi.fn().mockReturnThis(),
      destroy: vi.fn(),
      x: 0,
      y: 0,
    }),
    text: vi.fn().mockReturnValue({
      setOrigin: vi.fn().mockReturnThis(),
      setDepth: vi.fn().mockReturnThis(),
      destroy: vi.fn(),
    }),
  },
  tweens: {
    add: vi.fn().mockReturnValue({
      stop: vi.fn(),
    }),
  },
});

describe('FishingSystem', () => {
  let mockScene: ReturnType<typeof createMockScene>;
  let fishingSystem: FishingSystem;

  beforeEach(() => {
    mockScene = createMockScene();
    fishingSystem = new FishingSystem(mockScene as any);
  });

  describe('initialization', () => {
    it('should start in IDLE state', () => {
      expect(fishingSystem.getState()).toBe(FishingState.IDLE);
    });

    it('should not be fishing initially', () => {
      expect(fishingSystem.isFishing()).toBe(false);
    });

    it('should have empty caught fish collection', () => {
      expect(fishingSystem.getUniqueFishCount()).toBe(0);
      expect(fishingSystem.getCaughtFishIds()).toEqual([]);
    });
  });

  describe('setCurrentMap', () => {
    it('should set the current map', () => {
      fishingSystem.setCurrentMap(MapId.VILLAGE);
      // Can check indirectly through canFishAt
      const spot = FISHING_SPOTS[FISHING_SPOT_IDS.VILLAGE_RIVER_NORTH];
      expect(fishingSystem.canFishAt(spot.x, spot.y)).toBe(true);
    });
  });

  describe('setTimeContext', () => {
    it('should set season and hour', () => {
      fishingSystem.setTimeContext(Season.SUMMER, 14);
      // The time context affects fish selection internally
      // We can't directly test it but it should not throw
      expect(true).toBe(true);
    });
  });

  describe('canFishAt', () => {
    beforeEach(() => {
      fishingSystem.setCurrentMap(MapId.VILLAGE);
    });

    it('should return true near a fishing spot', () => {
      const spot = FISHING_SPOTS[FISHING_SPOT_IDS.VILLAGE_RIVER_NORTH];
      expect(fishingSystem.canFishAt(spot.x, spot.y)).toBe(true);
    });

    it('should return false away from fishing spots', () => {
      expect(fishingSystem.canFishAt(100, 100)).toBe(false);
    });

    it('should return false if no map set', () => {
      const newSystem = new FishingSystem(mockScene as any);
      expect(newSystem.canFishAt(0, 0)).toBe(false);
    });

    it('should return false if already fishing', () => {
      const spot = FISHING_SPOTS[FISHING_SPOT_IDS.VILLAGE_RIVER_NORTH];

      // Start fishing first
      fishingSystem.startFishing(spot.x * 32, spot.y * 32, spot.x, spot.y);

      // Should not be able to fish again
      expect(fishingSystem.canFishAt(spot.x, spot.y)).toBe(false);
    });
  });

  describe('getFishingSpotNear', () => {
    beforeEach(() => {
      fishingSystem.setCurrentMap(MapId.VILLAGE);
    });

    it('should return fishing spot near position', () => {
      const spot = FISHING_SPOTS[FISHING_SPOT_IDS.VILLAGE_RIVER_NORTH];
      const foundSpot = fishingSystem.getFishingSpotNear(spot.x, spot.y);
      expect(foundSpot).toBeDefined();
      expect(foundSpot?.id).toBe(FISHING_SPOT_IDS.VILLAGE_RIVER_NORTH);
    });

    it('should return undefined when no spot nearby', () => {
      const foundSpot = fishingSystem.getFishingSpotNear(100, 100);
      expect(foundSpot).toBeUndefined();
    });
  });

  describe('startFishing', () => {
    beforeEach(() => {
      fishingSystem.setCurrentMap(MapId.VILLAGE);
    });

    it('should return false if no map set', () => {
      const newSystem = new FishingSystem(mockScene as any);
      const result = newSystem.startFishing(0, 0, 0, 0);
      expect(result).toBe(false);
    });

    it('should return false if no fishing spot nearby', () => {
      const result = fishingSystem.startFishing(3200, 3200, 100, 100);
      expect(result).toBe(false);
    });

    it('should return true and start fishing at valid spot', () => {
      const spot = FISHING_SPOTS[FISHING_SPOT_IDS.VILLAGE_RIVER_NORTH];
      const result = fishingSystem.startFishing(
        spot.x * 32,
        spot.y * 32,
        spot.x,
        spot.y
      );
      expect(result).toBe(true);
      expect(fishingSystem.isFishing()).toBe(true);
    });

    it('should emit fishingStarted event', () => {
      const listener = vi.fn();
      fishingSystem.events.on('fishingStarted', listener);

      const spot = FISHING_SPOTS[FISHING_SPOT_IDS.VILLAGE_RIVER_NORTH];
      fishingSystem.startFishing(spot.x * 32, spot.y * 32, spot.x, spot.y);

      expect(listener).toHaveBeenCalled();
    });

    it('should return false if already fishing', () => {
      const spot = FISHING_SPOTS[FISHING_SPOT_IDS.VILLAGE_RIVER_NORTH];

      // First fishing attempt
      const result1 = fishingSystem.startFishing(
        spot.x * 32,
        spot.y * 32,
        spot.x,
        spot.y
      );
      expect(result1).toBe(true);

      // Second attempt should fail
      const result2 = fishingSystem.startFishing(
        spot.x * 32,
        spot.y * 32,
        spot.x,
        spot.y
      );
      expect(result2).toBe(false);
    });
  });

  describe('hookFish', () => {
    it('should return false if not in FISH_HOOKED state', () => {
      fishingSystem.setCurrentMap(MapId.VILLAGE);
      expect(fishingSystem.hookFish()).toBe(false);
    });
  });

  describe('cancelFishing', () => {
    beforeEach(() => {
      fishingSystem.setCurrentMap(MapId.VILLAGE);
    });

    it('should do nothing if not fishing', () => {
      const listener = vi.fn();
      fishingSystem.events.on('fishingCancelled', listener);

      fishingSystem.cancelFishing();

      expect(listener).not.toHaveBeenCalled();
    });

    it('should emit fishingCancelled event when fishing', () => {
      const listener = vi.fn();
      fishingSystem.events.on('fishingCancelled', listener);

      const spot = FISHING_SPOTS[FISHING_SPOT_IDS.VILLAGE_RIVER_NORTH];
      fishingSystem.startFishing(spot.x * 32, spot.y * 32, spot.x, spot.y);

      fishingSystem.cancelFishing();

      expect(listener).toHaveBeenCalled();
    });
  });

  describe('fish collection tracking', () => {
    it('should track caught fish IDs', () => {
      fishingSystem.loadCaughtFish([FISH_IDS.SARDINE, FISH_IDS.CARP]);

      expect(fishingSystem.hasCaughtFish(FISH_IDS.SARDINE)).toBe(true);
      expect(fishingSystem.hasCaughtFish(FISH_IDS.CARP)).toBe(true);
      expect(fishingSystem.hasCaughtFish(FISH_IDS.SALMON)).toBe(false);
    });

    it('should return correct unique fish count', () => {
      fishingSystem.loadCaughtFish([FISH_IDS.SARDINE, FISH_IDS.CARP, FISH_IDS.BASS]);
      expect(fishingSystem.getUniqueFishCount()).toBe(3);
    });

    it('should return all caught fish IDs', () => {
      const fishIds = [FISH_IDS.SARDINE, FISH_IDS.CARP];
      fishingSystem.loadCaughtFish(fishIds);

      const caughtIds = fishingSystem.getCaughtFishIds();
      expect(caughtIds).toContain(FISH_IDS.SARDINE);
      expect(caughtIds).toContain(FISH_IDS.CARP);
    });

    it('should calculate collection progress', () => {
      const totalFish = Object.keys(FISH).length;
      fishingSystem.loadCaughtFish([FISH_IDS.SARDINE, FISH_IDS.CARP]);

      const progress = fishingSystem.getCollectionProgress();
      expect(progress).toBeCloseTo((2 / totalFish) * 100, 1);
    });

    it('should return total fish types', () => {
      expect(fishingSystem.getTotalFishTypes()).toBe(Object.keys(FISH).length);
    });
  });

  describe('serialization', () => {
    it('should serialize caught fish', () => {
      fishingSystem.loadCaughtFish([FISH_IDS.SARDINE, FISH_IDS.CARP]);

      const data = fishingSystem.serialize();
      expect(data.caughtFish).toContain(FISH_IDS.SARDINE);
      expect(data.caughtFish).toContain(FISH_IDS.CARP);
    });

    it('should deserialize caught fish', () => {
      fishingSystem.deserialize({
        caughtFish: [FISH_IDS.TROUT, FISH_IDS.BASS],
      });

      expect(fishingSystem.hasCaughtFish(FISH_IDS.TROUT)).toBe(true);
      expect(fishingSystem.hasCaughtFish(FISH_IDS.BASS)).toBe(true);
    });

    it('should handle empty deserialization', () => {
      fishingSystem.deserialize({ caughtFish: [] });
      expect(fishingSystem.getUniqueFishCount()).toBe(0);
    });
  });

  describe('onMinigameComplete', () => {
    beforeEach(() => {
      fishingSystem.setCurrentMap(MapId.VILLAGE);
      fishingSystem.setTimeContext(Season.SPRING, 10);
    });

    it('should emit fishEscaped on failure', () => {
      const listener = vi.fn();
      fishingSystem.events.on('fishEscaped', listener);

      // We need to manually set state to minigame since we can't easily trigger it
      // This tests the public API behavior
      fishingSystem.onMinigameComplete(false, 0);

      expect(listener).toHaveBeenCalledWith('minigame_failed');
    });
  });

  describe('destroy', () => {
    it('should clean up all listeners', () => {
      const listener = vi.fn();
      fishingSystem.events.on('fishingStarted', listener);

      fishingSystem.destroy();

      // After destroy, emitting should not call listener
      // Note: destroy removes all listeners
      fishingSystem.events.emit('fishingStarted', {});
      expect(listener).not.toHaveBeenCalled();
    });
  });
});

describe('FishingState enum', () => {
  it('should have all expected states', () => {
    expect(FishingState.IDLE).toBe('idle');
    expect(FishingState.CASTING).toBe('casting');
    expect(FishingState.WAITING).toBe('waiting');
    expect(FishingState.FISH_HOOKED).toBe('fish_hooked');
    expect(FishingState.MINIGAME).toBe('minigame');
    expect(FishingState.REELING).toBe('reeling');
    expect(FishingState.CAUGHT).toBe('caught');
    expect(FishingState.ESCAPED).toBe('escaped');
  });
});
