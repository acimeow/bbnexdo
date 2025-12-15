import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  HangoutSystem,
  HangoutActivity,
  MascotMood,
  ACTIVITY_POINTS,
  HANGOUT_MIN_FRIENDSHIP_LEVEL,
  MAX_HANGOUT_DURATION,
  DeclineReason,
} from '../../systems/HangoutSystem';
import { FriendshipSystem } from '../../systems/FriendshipSystem';
import { EventBus } from '../../systems/EventBus';
import { MapManager } from '../../systems/MapManager';
import { MascotId } from '../../data/mascots';

describe('HangoutSystem', () => {
  beforeEach(() => {
    // Reset singletons before each test
    HangoutSystem.reset();
    FriendshipSystem.reset();
    EventBus.reset();
    MapManager.reset();
  });

  describe('singleton pattern', () => {
    it('should return the same instance', () => {
      const instance1 = HangoutSystem.getInstance();
      const instance2 = HangoutSystem.getInstance();
      expect(instance1).toBe(instance2);
    });

    it('should create a new instance after reset', () => {
      const instance1 = HangoutSystem.getInstance();
      HangoutSystem.reset();
      const instance2 = HangoutSystem.getInstance();
      expect(instance1).not.toBe(instance2);
    });
  });

  describe('canHangout', () => {
    it('should return false if friendship level is too low', () => {
      const hangoutSystem = HangoutSystem.getInstance();
      const result = hangoutSystem.canHangout(MascotId.CATBBI);

      expect(result.canHangout).toBe(false);
      expect(result.reason).toBe(DeclineReason.LOW_FRIENDSHIP);
    });

    it('should return true if friendship level is sufficient', () => {
      const hangoutSystem = HangoutSystem.getInstance();
      const friendshipSystem = FriendshipSystem.getInstance();

      // Add enough points to reach level 3
      friendshipSystem.addPoints(MascotId.CATBBI, 250, 'other'); // 100 + 150 = level 3

      const result = hangoutSystem.canHangout(MascotId.CATBBI);
      expect(result.canHangout).toBe(true);
    });

    it('should return false if already in a hangout', () => {
      const hangoutSystem = HangoutSystem.getInstance();
      const friendshipSystem = FriendshipSystem.getInstance();

      // Set up sufficient friendship
      friendshipSystem.addPoints(MascotId.CATBBI, 250, 'other');
      friendshipSystem.addPoints(MascotId.DALRING, 250, 'other');

      // Start hangout with one mascot
      hangoutSystem.startHangout(MascotId.CATBBI, 0);

      // Try to hangout with another
      const result = hangoutSystem.canHangout(MascotId.DALRING);
      expect(result.canHangout).toBe(false);
      expect(result.reason).toBe(DeclineReason.BUSY);
    });

    it('should return false if already hung out today', () => {
      const hangoutSystem = HangoutSystem.getInstance();
      const friendshipSystem = FriendshipSystem.getInstance();

      friendshipSystem.addPoints(MascotId.CATBBI, 250, 'other');

      // Start and end hangout
      hangoutSystem.startHangout(MascotId.CATBBI, 0);
      hangoutSystem.endHangout();

      // Try to hangout again
      const result = hangoutSystem.canHangout(MascotId.CATBBI);
      expect(result.canHangout).toBe(false);
      expect(result.reason).toBe(DeclineReason.ALREADY_HUNG_OUT);
    });
  });

  describe('requestHangout', () => {
    it('should decline if friendship is too low', () => {
      const hangoutSystem = HangoutSystem.getInstance();
      const result = hangoutSystem.requestHangout(MascotId.CATBBI);

      expect(result.accepted).toBe(false);
      expect(result.reason).toBe(DeclineReason.LOW_FRIENDSHIP);
    });

    it('should accept when friendship is sufficient', () => {
      const hangoutSystem = HangoutSystem.getInstance();
      const friendshipSystem = FriendshipSystem.getInstance();

      // Mock random to avoid the 10% busy chance
      vi.spyOn(Math, 'random').mockReturnValue(0.5);

      friendshipSystem.addPoints(MascotId.CATBBI, 250, 'other');

      const result = hangoutSystem.requestHangout(MascotId.CATBBI);
      expect(result.accepted).toBe(true);

      vi.restoreAllMocks();
    });
  });

  describe('startHangout', () => {
    it('should start a hangout session', () => {
      const hangoutSystem = HangoutSystem.getInstance();
      const friendshipSystem = FriendshipSystem.getInstance();

      friendshipSystem.addPoints(MascotId.CATBBI, 250, 'other');

      const started = hangoutSystem.startHangout(MascotId.CATBBI, 360); // 6:00 AM
      expect(started).toBe(true);
      expect(hangoutSystem.isInHangout()).toBe(true);
      expect(hangoutSystem.getCurrentHangoutMascot()).toBe(MascotId.CATBBI);
    });

    it('should emit hangoutStarted event', () => {
      const hangoutSystem = HangoutSystem.getInstance();
      const friendshipSystem = FriendshipSystem.getInstance();

      friendshipSystem.addPoints(MascotId.CATBBI, 250, 'other');

      const callback = vi.fn();
      hangoutSystem.on('hangoutStarted', callback);

      hangoutSystem.startHangout(MascotId.CATBBI, 360);

      expect(callback).toHaveBeenCalledWith({
        mascotId: MascotId.CATBBI,
        mascotName: 'Catbbi',
      });
    });

    it('should not start if already in hangout', () => {
      const hangoutSystem = HangoutSystem.getInstance();
      const friendshipSystem = FriendshipSystem.getInstance();

      friendshipSystem.addPoints(MascotId.CATBBI, 250, 'other');
      friendshipSystem.addPoints(MascotId.DALRING, 250, 'other');

      hangoutSystem.startHangout(MascotId.CATBBI, 0);
      const started = hangoutSystem.startHangout(MascotId.DALRING, 0);

      expect(started).toBe(false);
    });
  });

  describe('completeActivity', () => {
    it('should track completed activities', () => {
      const hangoutSystem = HangoutSystem.getInstance();
      const friendshipSystem = FriendshipSystem.getInstance();

      friendshipSystem.addPoints(MascotId.CATBBI, 250, 'other');
      hangoutSystem.startHangout(MascotId.CATBBI, 0);

      const result = hangoutSystem.completeActivity(HangoutActivity.FARMING);
      expect(result.success).toBe(true);
      expect(result.points).toBeGreaterThan(0);
      expect(hangoutSystem.getActivitiesCompletedCount()).toBe(1);
    });

    it('should return failure if not in hangout', () => {
      const hangoutSystem = HangoutSystem.getInstance();

      const result = hangoutSystem.completeActivity(HangoutActivity.FARMING);
      expect(result.success).toBe(false);
      expect(result.points).toBe(0);
    });

    it('should apply mascot-specific bonuses', () => {
      const hangoutSystem = HangoutSystem.getInstance();
      const friendshipSystem = FriendshipSystem.getInstance();

      // Catbbi gives bonus to farming
      friendshipSystem.addPoints(MascotId.CATBBI, 250, 'other');
      hangoutSystem.startHangout(MascotId.CATBBI, 0);

      const result = hangoutSystem.completeActivity(HangoutActivity.FARMING);
      expect(result.bonusApplied).toBe(true);
      expect(result.points).toBeGreaterThan(ACTIVITY_POINTS[HangoutActivity.FARMING]);
    });

    it('should emit activityCompleted event', () => {
      const hangoutSystem = HangoutSystem.getInstance();
      const friendshipSystem = FriendshipSystem.getInstance();

      friendshipSystem.addPoints(MascotId.CATBBI, 250, 'other');
      hangoutSystem.startHangout(MascotId.CATBBI, 0);

      const callback = vi.fn();
      hangoutSystem.on('activityCompleted', callback);

      hangoutSystem.completeActivity(HangoutActivity.FARMING);

      expect(callback).toHaveBeenCalled();
    });
  });

  describe('getMascotMood', () => {
    it('should return NEUTRAL initially', () => {
      const hangoutSystem = HangoutSystem.getInstance();
      const friendshipSystem = FriendshipSystem.getInstance();

      friendshipSystem.addPoints(MascotId.CATBBI, 250, 'other');
      hangoutSystem.startHangout(MascotId.CATBBI, 0);

      expect(hangoutSystem.getMascotMood()).toBe(MascotMood.NEUTRAL);
    });

    it('should update mood based on activities completed', () => {
      const hangoutSystem = HangoutSystem.getInstance();
      const friendshipSystem = FriendshipSystem.getInstance();

      friendshipSystem.addPoints(MascotId.CATBBI, 250, 'other');
      hangoutSystem.startHangout(MascotId.CATBBI, 0);

      // Complete 6 activities for HAPPY mood
      for (let i = 0; i < 6; i++) {
        hangoutSystem.completeActivity(HangoutActivity.TALKING);
      }

      expect(hangoutSystem.getMascotMood()).toBe(MascotMood.HAPPY);
    });

    it('should return CONTENT with 3-5 activities', () => {
      const hangoutSystem = HangoutSystem.getInstance();
      const friendshipSystem = FriendshipSystem.getInstance();

      friendshipSystem.addPoints(MascotId.CATBBI, 250, 'other');
      hangoutSystem.startHangout(MascotId.CATBBI, 0);

      for (let i = 0; i < 3; i++) {
        hangoutSystem.completeActivity(HangoutActivity.TALKING);
      }

      expect(hangoutSystem.getMascotMood()).toBe(MascotMood.CONTENT);
    });
  });

  describe('endHangout', () => {
    it('should end hangout and return results', () => {
      const hangoutSystem = HangoutSystem.getInstance();
      const friendshipSystem = FriendshipSystem.getInstance();

      friendshipSystem.addPoints(MascotId.CATBBI, 250, 'other');
      hangoutSystem.startHangout(MascotId.CATBBI, 0);
      hangoutSystem.completeActivity(HangoutActivity.FARMING);

      const result = hangoutSystem.endHangout();

      expect(result).not.toBeNull();
      expect(result!.success).toBe(true);
      expect(result!.activitiesCompleted).toBe(1);
      expect(result!.friendshipPointsAwarded).toBeGreaterThan(0);
      expect(hangoutSystem.isInHangout()).toBe(false);
    });

    it('should return null if not in hangout', () => {
      const hangoutSystem = HangoutSystem.getInstance();

      const result = hangoutSystem.endHangout();
      expect(result).toBeNull();
    });

    it('should emit hangoutEnded event', () => {
      const hangoutSystem = HangoutSystem.getInstance();
      const friendshipSystem = FriendshipSystem.getInstance();

      friendshipSystem.addPoints(MascotId.CATBBI, 250, 'other');
      hangoutSystem.startHangout(MascotId.CATBBI, 0);

      const callback = vi.fn();
      hangoutSystem.on('hangoutEnded', callback);

      hangoutSystem.endHangout();

      expect(callback).toHaveBeenCalled();
    });
  });

  describe('checkHangoutDuration', () => {
    it('should set mood to TIRED if hangout exceeds max duration', () => {
      const hangoutSystem = HangoutSystem.getInstance();
      const friendshipSystem = FriendshipSystem.getInstance();

      friendshipSystem.addPoints(MascotId.CATBBI, 250, 'other');
      hangoutSystem.startHangout(MascotId.CATBBI, 0);

      // Simulate long duration
      hangoutSystem.checkHangoutDuration(MAX_HANGOUT_DURATION + 1);

      expect(hangoutSystem.getMascotMood()).toBe(MascotMood.TIRED);
    });
  });

  describe('resetDailyHangouts', () => {
    it('should reset daily hangouts', () => {
      const hangoutSystem = HangoutSystem.getInstance();
      const friendshipSystem = FriendshipSystem.getInstance();

      friendshipSystem.addPoints(MascotId.CATBBI, 250, 'other');

      // Do a hangout
      hangoutSystem.startHangout(MascotId.CATBBI, 0);
      hangoutSystem.endHangout();

      // Should not be able to hangout again today
      expect(hangoutSystem.canHangout(MascotId.CATBBI).canHangout).toBe(false);

      // Reset daily hangouts
      hangoutSystem.resetDailyHangouts();

      // Should be able to hangout again
      expect(hangoutSystem.canHangout(MascotId.CATBBI).canHangout).toBe(true);
    });
  });

  describe('setGameDay', () => {
    it('should reset daily hangouts when day changes', () => {
      const hangoutSystem = HangoutSystem.getInstance();
      const friendshipSystem = FriendshipSystem.getInstance();

      friendshipSystem.addPoints(MascotId.CATBBI, 250, 'other');

      hangoutSystem.startHangout(MascotId.CATBBI, 0);
      hangoutSystem.endHangout();

      // Change day
      hangoutSystem.setGameDay(2);

      expect(hangoutSystem.canHangout(MascotId.CATBBI).canHangout).toBe(true);
    });
  });

  describe('serialization', () => {
    it('should serialize hangout state', () => {
      const hangoutSystem = HangoutSystem.getInstance();
      const friendshipSystem = FriendshipSystem.getInstance();

      friendshipSystem.addPoints(MascotId.CATBBI, 250, 'other');
      hangoutSystem.startHangout(MascotId.CATBBI, 0);

      const serialized = hangoutSystem.serialize();

      expect(serialized.currentSession).not.toBeNull();
      expect(serialized.currentSession!.mascotId).toBe(MascotId.CATBBI);
      expect(serialized.currentGameDay).toBe(1);
    });

    it('should deserialize hangout state', () => {
      const hangoutSystem = HangoutSystem.getInstance();

      const data = {
        currentSession: null,
        hangoutHistory: { [MascotId.CATBBI]: [1, 2, 3] },
        currentGameDay: 5,
        dailyHangouts: [MascotId.CATBBI],
      };

      hangoutSystem.deserialize(data);

      expect(hangoutSystem.getHangoutHistory(MascotId.CATBBI)).toEqual([1, 2, 3]);
    });
  });

  describe('ACTIVITY_POINTS constant', () => {
    it('should have correct point values', () => {
      expect(ACTIVITY_POINTS[HangoutActivity.FARMING]).toBe(15);
      expect(ACTIVITY_POINTS[HangoutActivity.MINING]).toBe(20);
      expect(ACTIVITY_POINTS[HangoutActivity.FISHING]).toBe(15);
      expect(ACTIVITY_POINTS[HangoutActivity.EXPLORING]).toBe(10);
      expect(ACTIVITY_POINTS[HangoutActivity.EATING]).toBe(25);
      expect(ACTIVITY_POINTS[HangoutActivity.TALKING]).toBe(10);
    });
  });

  describe('HANGOUT_MIN_FRIENDSHIP_LEVEL constant', () => {
    it('should be 3', () => {
      expect(HANGOUT_MIN_FRIENDSHIP_LEVEL).toBe(3);
    });
  });
});
