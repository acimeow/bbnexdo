import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  FriendshipSystem,
  POINTS_PER_LEVEL,
  FRIENDSHIP_POINTS,
  HEART_EVENT_LEVELS,
} from '../../systems/FriendshipSystem';
import { EventBus } from '../../systems/EventBus';
import { MapManager } from '../../systems/MapManager';
import { MascotId, GiftPreference } from '../../data/mascots';

describe('FriendshipSystem', () => {
  beforeEach(() => {
    // Reset singletons before each test
    FriendshipSystem.reset();
    EventBus.reset();
    MapManager.reset();
  });

  describe('singleton pattern', () => {
    it('should return the same instance', () => {
      const instance1 = FriendshipSystem.getInstance();
      const instance2 = FriendshipSystem.getInstance();
      expect(instance1).toBe(instance2);
    });

    it('should create a new instance after reset', () => {
      const instance1 = FriendshipSystem.getInstance();
      FriendshipSystem.reset();
      const instance2 = FriendshipSystem.getInstance();
      expect(instance1).not.toBe(instance2);
    });
  });

  describe('initialization', () => {
    it('should initialize all mascots with default values', () => {
      const system = FriendshipSystem.getInstance();

      for (const mascotId of Object.values(MascotId)) {
        const friendship = system.getFriendship(mascotId);
        expect(friendship).toBeDefined();
        expect(friendship!.level).toBe(1);
        expect(friendship!.points).toBe(0);
        expect(friendship!.totalPoints).toBe(0);
        expect(friendship!.dailyGiftGiven).toBe(false);
        expect(friendship!.talkedToday).toBe(false);
        expect(friendship!.heartEventsCompleted).toEqual([]);
        expect(friendship!.firstMeetingComplete).toBe(false);
      }
    });
  });

  describe('POINTS_PER_LEVEL', () => {
    it('should have correct point thresholds', () => {
      expect(POINTS_PER_LEVEL[0]).toBe(100); // Level 1→2
      expect(POINTS_PER_LEVEL[1]).toBe(150); // Level 2→3
      expect(POINTS_PER_LEVEL[2]).toBe(200); // Level 3→4
      expect(POINTS_PER_LEVEL[3]).toBe(250); // Level 4→5
      expect(POINTS_PER_LEVEL[4]).toBe(300); // Level 5→6
      expect(POINTS_PER_LEVEL[5]).toBe(400); // Level 6→7
      expect(POINTS_PER_LEVEL[6]).toBe(500); // Level 7→8
      expect(POINTS_PER_LEVEL[7]).toBe(600); // Level 8→9
      expect(POINTS_PER_LEVEL[8]).toBe(750); // Level 9→10
    });

    it('should have 9 level transitions', () => {
      expect(POINTS_PER_LEVEL.length).toBe(9);
    });
  });

  describe('FRIENDSHIP_POINTS', () => {
    it('should have correct point values', () => {
      expect(FRIENDSHIP_POINTS.TALK_DAILY).toBe(10);
      expect(FRIENDSHIP_POINTS.GIFT_LOVED).toBe(80);
      expect(FRIENDSHIP_POINTS.GIFT_LIKED).toBe(40);
      expect(FRIENDSHIP_POINTS.GIFT_NEUTRAL).toBe(20);
      expect(FRIENDSHIP_POINTS.GIFT_DISLIKED).toBe(-20);
      expect(FRIENDSHIP_POINTS.GIFT_HATED).toBe(-40);
      expect(FRIENDSHIP_POINTS.HANGOUT_MIN).toBe(100);
      expect(FRIENDSHIP_POINTS.HANGOUT_MAX).toBe(200);
    });
  });

  describe('getLevel', () => {
    it('should return level 1 for new mascot', () => {
      const system = FriendshipSystem.getInstance();
      expect(system.getLevel(MascotId.CATBBI)).toBe(1);
    });
  });

  describe('getPoints', () => {
    it('should return 0 points for new mascot', () => {
      const system = FriendshipSystem.getInstance();
      expect(system.getPoints(MascotId.CATBBI)).toBe(0);
    });
  });

  describe('getPointsForNextLevel', () => {
    it('should return points needed for next level', () => {
      const system = FriendshipSystem.getInstance();
      expect(system.getPointsForNextLevel(MascotId.CATBBI)).toBe(100);
    });

    it('should return 0 at max level', () => {
      const system = FriendshipSystem.getInstance();
      // Manually set to max level
      system.addPoints(MascotId.CATBBI, 3250, 'other'); // Sum of all level thresholds
      expect(system.getLevel(MascotId.CATBBI)).toBe(10);
      expect(system.getPointsForNextLevel(MascotId.CATBBI)).toBe(0);
    });
  });

  describe('getLevelProgress', () => {
    it('should return 0 for new mascot', () => {
      const system = FriendshipSystem.getInstance();
      expect(system.getLevelProgress(MascotId.CATBBI)).toBe(0);
    });

    it('should return 50 when halfway to next level', () => {
      const system = FriendshipSystem.getInstance();
      system.addPoints(MascotId.CATBBI, 50, 'other'); // 50/100 = 50%
      expect(system.getLevelProgress(MascotId.CATBBI)).toBe(50);
    });

    it('should return 100 at max level', () => {
      const system = FriendshipSystem.getInstance();
      system.addPoints(MascotId.CATBBI, 3250, 'other');
      expect(system.getLevelProgress(MascotId.CATBBI)).toBe(100);
    });
  });

  describe('addPoints', () => {
    it('should add points to mascot', () => {
      const system = FriendshipSystem.getInstance();
      system.addPoints(MascotId.CATBBI, 25, 'talk');
      expect(system.getPoints(MascotId.CATBBI)).toBe(25);
    });

    it('should track total points', () => {
      const system = FriendshipSystem.getInstance();
      system.addPoints(MascotId.CATBBI, 25, 'talk');
      system.addPoints(MascotId.CATBBI, 25, 'gift');
      expect(system.getTotalPoints(MascotId.CATBBI)).toBe(50);
    });

    it('should emit pointsChanged event', () => {
      const system = FriendshipSystem.getInstance();
      const callback = vi.fn();
      system.on('pointsChanged', callback);

      system.addPoints(MascotId.CATBBI, 25, 'talk');

      expect(callback).toHaveBeenCalledWith({
        mascotId: MascotId.CATBBI,
        oldPoints: 0,
        newPoints: 25,
        level: 1,
        source: 'talk',
      });
    });

    it('should trigger level up when threshold reached', () => {
      const system = FriendshipSystem.getInstance();
      const callback = vi.fn();
      system.on('levelUp', callback);

      system.addPoints(MascotId.CATBBI, 100, 'gift');

      expect(system.getLevel(MascotId.CATBBI)).toBe(2);
      expect(callback).toHaveBeenCalledWith({
        mascotId: MascotId.CATBBI,
        oldLevel: 1,
        newLevel: 2,
      });
    });

    it('should handle multiple level ups at once', () => {
      const system = FriendshipSystem.getInstance();
      // Add enough for 3 levels (100 + 150 + 200 = 450)
      system.addPoints(MascotId.CATBBI, 450, 'hangout');
      expect(system.getLevel(MascotId.CATBBI)).toBe(4);
    });

    it('should carry over excess points after level up', () => {
      const system = FriendshipSystem.getInstance();
      system.addPoints(MascotId.CATBBI, 125, 'gift'); // 100 for level + 25 extra
      expect(system.getLevel(MascotId.CATBBI)).toBe(2);
      expect(system.getPoints(MascotId.CATBBI)).toBe(25);
    });
  });

  describe('removePoints', () => {
    it('should remove points from mascot', () => {
      const system = FriendshipSystem.getInstance();
      system.addPoints(MascotId.CATBBI, 50, 'talk');
      system.removePoints(MascotId.CATBBI, 20);
      expect(system.getPoints(MascotId.CATBBI)).toBe(30);
    });

    it('should not go below 0', () => {
      const system = FriendshipSystem.getInstance();
      system.addPoints(MascotId.CATBBI, 20, 'talk');
      const removed = system.removePoints(MascotId.CATBBI, 50);
      expect(system.getPoints(MascotId.CATBBI)).toBe(0);
      expect(removed).toBe(20); // Only removed what was available
    });

    it('should emit pointsChanged event', () => {
      const system = FriendshipSystem.getInstance();
      system.addPoints(MascotId.CATBBI, 50, 'talk');

      const callback = vi.fn();
      system.on('pointsChanged', callback);

      system.removePoints(MascotId.CATBBI, 20);

      expect(callback).toHaveBeenCalledWith({
        mascotId: MascotId.CATBBI,
        oldPoints: 50,
        newPoints: 30,
        level: 1,
        source: 'other',
      });
    });
  });

  describe('recordTalk', () => {
    it('should award 10 points on first talk of day', () => {
      const system = FriendshipSystem.getInstance();
      const points = system.recordTalk(MascotId.CATBBI);
      expect(points).toBe(10);
      expect(system.getPoints(MascotId.CATBBI)).toBe(10);
    });

    it('should award 0 points on subsequent talks same day', () => {
      const system = FriendshipSystem.getInstance();
      system.recordTalk(MascotId.CATBBI);
      const points = system.recordTalk(MascotId.CATBBI);
      expect(points).toBe(0);
      expect(system.getPoints(MascotId.CATBBI)).toBe(10);
    });

    it('should mark talkedToday as true', () => {
      const system = FriendshipSystem.getInstance();
      system.recordTalk(MascotId.CATBBI);
      expect(system.hasTalkedToday(MascotId.CATBBI)).toBe(true);
    });

    it('should mark firstMeetingComplete on first talk ever', () => {
      const system = FriendshipSystem.getInstance();
      expect(system.hasMetMascot(MascotId.CATBBI)).toBe(false);
      system.recordTalk(MascotId.CATBBI);
      expect(system.hasMetMascot(MascotId.CATBBI)).toBe(true);
    });

    it('should emit firstMeeting event on first talk', () => {
      const system = FriendshipSystem.getInstance();
      const callback = vi.fn();
      system.on('firstMeeting', callback);

      system.recordTalk(MascotId.CATBBI);

      expect(callback).toHaveBeenCalledWith(MascotId.CATBBI);
    });
  });

  describe('giveGift', () => {
    it('should award 80 points for loved gift', () => {
      const system = FriendshipSystem.getInstance();
      // Catbbi loves cleaning_tools
      const result = system.giveGift(MascotId.CATBBI, 'cleaning_tools', 1, 'Summer');
      expect(result.points).toBe(80);
      expect(result.preference).toBe(GiftPreference.LOVED);
    });

    it('should award 40 points for liked gift', () => {
      const system = FriendshipSystem.getInstance();
      // Catbbi likes tidy_decoration
      const result = system.giveGift(MascotId.CATBBI, 'tidy_decoration', 1, 'Summer');
      expect(result.points).toBe(40);
      expect(result.preference).toBe(GiftPreference.LIKED);
    });

    it('should award 20 points for neutral gift', () => {
      const system = FriendshipSystem.getInstance();
      const result = system.giveGift(MascotId.CATBBI, 'random_item', 1, 'Summer');
      expect(result.points).toBe(20);
      expect(result.preference).toBe(GiftPreference.NEUTRAL);
    });

    it('should remove 40 points for hated gift', () => {
      const system = FriendshipSystem.getInstance();
      // Add some points first
      system.addPoints(MascotId.CATBBI, 50, 'talk');
      // Catbbi hates trash
      const result = system.giveGift(MascotId.CATBBI, 'trash', 1, 'Summer');
      expect(result.points).toBe(-40);
      expect(result.preference).toBe(GiftPreference.HATED);
      expect(system.getPoints(MascotId.CATBBI)).toBe(10);
    });

    it('should double points on birthday', () => {
      const system = FriendshipSystem.getInstance();
      // Catbbi's birthday is Spring 7
      const result = system.giveGift(MascotId.CATBBI, 'cleaning_tools', 7, 'Spring');
      expect(result.points).toBe(160); // 80 * 2
      expect(result.isBirthday).toBe(true);
    });

    it('should only allow one gift per day', () => {
      const system = FriendshipSystem.getInstance();
      system.giveGift(MascotId.CATBBI, 'cleaning_tools', 1, 'Summer');
      const result = system.giveGift(MascotId.CATBBI, 'cleaning_tools', 1, 'Summer');
      expect(result.points).toBe(0);
      expect(system.hasGivenGiftToday(MascotId.CATBBI)).toBe(true);
    });

    it('should emit giftGiven event', () => {
      const system = FriendshipSystem.getInstance();
      const callback = vi.fn();
      system.on('giftGiven', callback);

      system.giveGift(MascotId.CATBBI, 'cleaning_tools', 1, 'Summer');

      expect(callback).toHaveBeenCalledWith({
        mascotId: MascotId.CATBBI,
        itemId: 'cleaning_tools',
        preference: GiftPreference.LOVED,
        points: 80,
        isBirthday: false,
      });
    });
  });

  describe('completeHangout', () => {
    it('should award between 100-200 points', () => {
      const system = FriendshipSystem.getInstance();
      const points = system.completeHangout(MascotId.CATBBI, 'fishing');
      expect(points).toBeGreaterThanOrEqual(100);
      expect(points).toBeLessThanOrEqual(200);
    });

    it('should emit hangoutCompleted event', () => {
      const system = FriendshipSystem.getInstance();
      const callback = vi.fn();
      system.on('hangoutCompleted', callback);

      system.completeHangout(MascotId.CATBBI, 'fishing');

      expect(callback).toHaveBeenCalled();
      const callArg = callback.mock.calls[0][0];
      expect(callArg.mascotId).toBe(MascotId.CATBBI);
      expect(callArg.activityType).toBe('fishing');
      expect(callArg.points).toBeGreaterThanOrEqual(100);
    });
  });

  describe('heart events', () => {
    it('should trigger heart event at level 2', () => {
      const system = FriendshipSystem.getInstance();
      const callback = vi.fn();
      system.on('heartEventTrigger', callback);

      system.addPoints(MascotId.CATBBI, 100, 'gift');

      expect(callback).toHaveBeenCalledWith({
        mascotId: MascotId.CATBBI,
        eventIndex: 2,
      });
    });

    it('should trigger heart events at correct levels', () => {
      expect(HEART_EVENT_LEVELS).toEqual([2, 4, 6, 8, 10]);
    });

    it('should mark heart event as completed', () => {
      const system = FriendshipSystem.getInstance();
      system.addPoints(MascotId.CATBBI, 100, 'gift'); // Level 2
      system.completeHeartEvent(MascotId.CATBBI, 2);

      const friendship = system.getFriendship(MascotId.CATBBI);
      expect(friendship!.heartEventsCompleted).toContain(2);
    });

    it('should check if heart event is available', () => {
      const system = FriendshipSystem.getInstance();
      system.addPoints(MascotId.CATBBI, 100, 'gift'); // Level 2

      expect(system.isHeartEventAvailable(MascotId.CATBBI, 2)).toBe(true);
      expect(system.isHeartEventAvailable(MascotId.CATBBI, 4)).toBe(false);

      system.completeHeartEvent(MascotId.CATBBI, 2);
      expect(system.isHeartEventAvailable(MascotId.CATBBI, 2)).toBe(false);
    });

    it('should get all available heart events', () => {
      const system = FriendshipSystem.getInstance();
      // Add enough for level 4 (100 + 150 + 200 = 450)
      system.addPoints(MascotId.CATBBI, 450, 'gift');

      const available = system.getAvailableHeartEvents(MascotId.CATBBI);
      expect(available).toContain(2);
      expect(available).toContain(4);
      expect(available).not.toContain(6);
    });

    it('should not trigger same heart event twice', () => {
      const system = FriendshipSystem.getInstance();
      system.addPoints(MascotId.CATBBI, 100, 'gift'); // Level 2
      system.completeHeartEvent(MascotId.CATBBI, 2);

      const callback = vi.fn();
      system.on('heartEventTrigger', callback);

      // Try to add more points (shouldn't trigger level 2 again)
      system.addPoints(MascotId.CATBBI, 50, 'gift');

      // Callback should not be called for level 2 again
      const calls = callback.mock.calls.filter(
        (call) => call[0].eventIndex === 2
      );
      expect(calls.length).toBe(0);
    });
  });

  describe('resetDailyGifts', () => {
    it('should reset daily gift flags', () => {
      const system = FriendshipSystem.getInstance();
      system.giveGift(MascotId.CATBBI, 'item', 1, 'Summer');
      expect(system.hasGivenGiftToday(MascotId.CATBBI)).toBe(true);

      system.resetDailyGifts();
      expect(system.hasGivenGiftToday(MascotId.CATBBI)).toBe(false);
    });

    it('should reset talked today flags', () => {
      const system = FriendshipSystem.getInstance();
      system.recordTalk(MascotId.CATBBI);
      expect(system.hasTalkedToday(MascotId.CATBBI)).toBe(true);

      system.resetDailyGifts();
      expect(system.hasTalkedToday(MascotId.CATBBI)).toBe(false);
    });

    it('should reset for all mascots', () => {
      const system = FriendshipSystem.getInstance();
      for (const mascotId of Object.values(MascotId)) {
        system.recordTalk(mascotId);
        system.giveGift(mascotId, 'item', 1, 'Summer');
      }

      system.resetDailyGifts();

      for (const mascotId of Object.values(MascotId)) {
        expect(system.hasTalkedToday(mascotId)).toBe(false);
        expect(system.hasGivenGiftToday(mascotId)).toBe(false);
      }
    });

    it('should emit dailyReset event', () => {
      const system = FriendshipSystem.getInstance();
      const callback = vi.fn();
      system.on('dailyReset', callback);

      system.resetDailyGifts();

      expect(callback).toHaveBeenCalled();
    });
  });

  describe('getMascotsByFriendship', () => {
    it('should return mascots sorted by level (highest first)', () => {
      const system = FriendshipSystem.getInstance();
      system.addPoints(MascotId.DALRING, 100, 'gift'); // Level 2
      system.addPoints(MascotId.CATBBI, 250, 'gift'); // Level 3

      const sorted = system.getMascotsByFriendship();
      expect(sorted[0]).toBe(MascotId.CATBBI);
      expect(sorted[1]).toBe(MascotId.DALRING);
    });

    it('should sort by points when levels are equal', () => {
      const system = FriendshipSystem.getInstance();
      system.addPoints(MascotId.DALRING, 50, 'gift');
      system.addPoints(MascotId.CATBBI, 25, 'gift');

      const sorted = system.getMascotsByFriendship();
      // Dalring has more points at same level
      expect(sorted.indexOf(MascotId.DALRING)).toBeLessThan(
        sorted.indexOf(MascotId.CATBBI)
      );
    });
  });

  describe('serialize/deserialize', () => {
    it('should serialize friendship data', () => {
      const system = FriendshipSystem.getInstance();
      system.addPoints(MascotId.CATBBI, 50, 'talk');
      system.recordTalk(MascotId.CATBBI);

      const data = system.serialize();

      expect(data[MascotId.CATBBI]).toBeDefined();
      expect(data[MascotId.CATBBI].points).toBe(60); // 50 + 10 from talk
      expect(data[MascotId.CATBBI].talkedToday).toBe(true);
    });

    it('should deserialize friendship data', () => {
      const system = FriendshipSystem.getInstance();

      const savedData = {
        [MascotId.CATBBI]: {
          mascotId: MascotId.CATBBI,
          level: 3,
          points: 75,
          totalPoints: 325,
          dailyGiftGiven: true,
          talkedToday: true,
          heartEventsCompleted: [2],
          firstMeetingComplete: true,
        },
      };

      system.deserialize(savedData as any);

      expect(system.getLevel(MascotId.CATBBI)).toBe(3);
      expect(system.getPoints(MascotId.CATBBI)).toBe(75);
      expect(system.hasGivenGiftToday(MascotId.CATBBI)).toBe(true);
      expect(system.hasMetMascot(MascotId.CATBBI)).toBe(true);
    });
  });

  describe('reset', () => {
    it('should reset all friendship data', () => {
      const system = FriendshipSystem.getInstance();
      system.addPoints(MascotId.CATBBI, 100, 'gift');
      system.recordTalk(MascotId.CATBBI);

      system.reset();

      expect(system.getLevel(MascotId.CATBBI)).toBe(1);
      expect(system.getPoints(MascotId.CATBBI)).toBe(0);
      expect(system.hasTalkedToday(MascotId.CATBBI)).toBe(false);
      expect(system.hasMetMascot(MascotId.CATBBI)).toBe(false);
    });
  });

  describe('destroy', () => {
    it('should remove all listeners and clear data', () => {
      const system = FriendshipSystem.getInstance();
      const callback = vi.fn();
      system.on('pointsChanged', callback);

      system.destroy();

      // Get new instance
      const newSystem = FriendshipSystem.getInstance();
      newSystem.addPoints(MascotId.CATBBI, 50, 'talk');

      expect(callback).not.toHaveBeenCalled();
    });
  });
});
