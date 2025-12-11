import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  EventBus,
  GameEvent,
  FriendshipLevelUpPayload,
  FriendshipPointsChangedPayload,
  HeartEventTriggerPayload,
  RegionUnlockPayload,
  GiftGivenPayload,
  TalkedToMascotPayload,
  HangoutCompletedPayload,
} from '../../systems/EventBus';
import { MascotId } from '../../data/mascots';
import { MapId } from '../../data/maps';

describe('EventBus', () => {
  beforeEach(() => {
    // Reset singleton before each test
    EventBus.reset();
  });

  describe('singleton pattern', () => {
    it('should return the same instance', () => {
      const instance1 = EventBus.getInstance();
      const instance2 = EventBus.getInstance();
      expect(instance1).toBe(instance2);
    });

    it('should create a new instance after reset', () => {
      const instance1 = EventBus.getInstance();
      EventBus.reset();
      const instance2 = EventBus.getInstance();
      expect(instance1).not.toBe(instance2);
    });
  });

  describe('subscribe/unsubscribe', () => {
    it('should subscribe to events', () => {
      const eventBus = EventBus.getInstance();
      const callback = vi.fn();

      eventBus.subscribe(GameEvent.FRIENDSHIP_LEVEL_UP, callback);
      eventBus.publish(GameEvent.FRIENDSHIP_LEVEL_UP, { mascotId: MascotId.CATBBI });

      expect(callback).toHaveBeenCalledWith({ mascotId: MascotId.CATBBI });
    });

    it('should unsubscribe from events', () => {
      const eventBus = EventBus.getInstance();
      const callback = vi.fn();

      eventBus.subscribe(GameEvent.FRIENDSHIP_LEVEL_UP, callback);
      eventBus.unsubscribe(GameEvent.FRIENDSHIP_LEVEL_UP, callback);
      eventBus.publish(GameEvent.FRIENDSHIP_LEVEL_UP, { mascotId: MascotId.CATBBI });

      expect(callback).not.toHaveBeenCalled();
    });

    it('should subscribe once', () => {
      const eventBus = EventBus.getInstance();
      const callback = vi.fn();

      eventBus.subscribeOnce(GameEvent.FRIENDSHIP_LEVEL_UP, callback);
      eventBus.publish(GameEvent.FRIENDSHIP_LEVEL_UP, { mascotId: MascotId.CATBBI });
      eventBus.publish(GameEvent.FRIENDSHIP_LEVEL_UP, { mascotId: MascotId.DALRING });

      expect(callback).toHaveBeenCalledTimes(1);
      expect(callback).toHaveBeenCalledWith({ mascotId: MascotId.CATBBI });
    });

    it('should handle multiple subscribers', () => {
      const eventBus = EventBus.getInstance();
      const callback1 = vi.fn();
      const callback2 = vi.fn();

      eventBus.subscribe(GameEvent.FRIENDSHIP_LEVEL_UP, callback1);
      eventBus.subscribe(GameEvent.FRIENDSHIP_LEVEL_UP, callback2);
      eventBus.publish(GameEvent.FRIENDSHIP_LEVEL_UP, { mascotId: MascotId.CATBBI });

      expect(callback1).toHaveBeenCalled();
      expect(callback2).toHaveBeenCalled();
    });
  });

  describe('emitFriendshipLevelUp', () => {
    it('should emit friendship level up event with correct payload', () => {
      const eventBus = EventBus.getInstance();
      const callback = vi.fn();

      eventBus.subscribe<FriendshipLevelUpPayload>(GameEvent.FRIENDSHIP_LEVEL_UP, callback);

      const payload: FriendshipLevelUpPayload = {
        mascotId: MascotId.CATBBI,
        oldLevel: 2,
        newLevel: 3,
      };
      eventBus.emitFriendshipLevelUp(payload);

      expect(callback).toHaveBeenCalledWith(payload);
    });
  });

  describe('emitFriendshipPointsChanged', () => {
    it('should emit friendship points changed event with correct payload', () => {
      const eventBus = EventBus.getInstance();
      const callback = vi.fn();

      eventBus.subscribe<FriendshipPointsChangedPayload>(
        GameEvent.FRIENDSHIP_POINTS_CHANGED,
        callback
      );

      const payload: FriendshipPointsChangedPayload = {
        mascotId: MascotId.DALRING,
        oldPoints: 50,
        newPoints: 60,
        level: 1,
        source: 'talk',
      };
      eventBus.emitFriendshipPointsChanged(payload);

      expect(callback).toHaveBeenCalledWith(payload);
    });
  });

  describe('emitHeartEventTrigger', () => {
    it('should emit heart event trigger with correct payload', () => {
      const eventBus = EventBus.getInstance();
      const callback = vi.fn();

      eventBus.subscribe<HeartEventTriggerPayload>(GameEvent.HEART_EVENT_TRIGGER, callback);

      const payload: HeartEventTriggerPayload = {
        mascotId: MascotId.MYNGMYNG,
        eventIndex: 4,
      };
      eventBus.emitHeartEventTrigger(payload);

      expect(callback).toHaveBeenCalledWith(payload);
    });
  });

  describe('emitRegionUnlock', () => {
    it('should emit region unlock event with correct payload', () => {
      const eventBus = EventBus.getInstance();
      const callback = vi.fn();

      eventBus.subscribe<RegionUnlockPayload>(GameEvent.REGION_UNLOCK, callback);

      const payload: RegionUnlockPayload = {
        mapId: MapId.MISTY_JUNGLE,
        unlockedBy: 'friendship',
        mascotId: MascotId.HANTATPUNG,
      };
      eventBus.emitRegionUnlock(payload);

      expect(callback).toHaveBeenCalledWith(payload);
    });
  });

  describe('emitGiftGiven', () => {
    it('should emit gift given event with correct payload', () => {
      const eventBus = EventBus.getInstance();
      const callback = vi.fn();

      eventBus.subscribe<GiftGivenPayload>(GameEvent.GIFT_GIVEN, callback);

      const payload: GiftGivenPayload = {
        mascotId: MascotId.SAMHANI,
        itemId: 'fish',
        preference: 'loved',
        pointsAwarded: 80,
        isBirthday: false,
      };
      eventBus.emitGiftGiven(payload);

      expect(callback).toHaveBeenCalledWith(payload);
    });

    it('should emit gift given event with birthday bonus', () => {
      const eventBus = EventBus.getInstance();
      const callback = vi.fn();

      eventBus.subscribe<GiftGivenPayload>(GameEvent.GIFT_GIVEN, callback);

      const payload: GiftGivenPayload = {
        mascotId: MascotId.WOONBABY,
        itemId: 'handmade_item',
        preference: 'loved',
        pointsAwarded: 160,
        isBirthday: true,
      };
      eventBus.emitGiftGiven(payload);

      expect(callback).toHaveBeenCalledWith(payload);
      expect(callback.mock.calls[0][0].isBirthday).toBe(true);
    });
  });

  describe('emitTalkedToMascot', () => {
    it('should emit talked to mascot event with correct payload', () => {
      const eventBus = EventBus.getInstance();
      const callback = vi.fn();

      eventBus.subscribe<TalkedToMascotPayload>(GameEvent.TALKED_TO_MASCOT, callback);

      const payload: TalkedToMascotPayload = {
        mascotId: MascotId.CATBBI,
        isFirstTimeToday: true,
        pointsAwarded: 10,
      };
      eventBus.emitTalkedToMascot(payload);

      expect(callback).toHaveBeenCalledWith(payload);
    });

    it('should emit with zero points when not first time today', () => {
      const eventBus = EventBus.getInstance();
      const callback = vi.fn();

      eventBus.subscribe<TalkedToMascotPayload>(GameEvent.TALKED_TO_MASCOT, callback);

      const payload: TalkedToMascotPayload = {
        mascotId: MascotId.DALRING,
        isFirstTimeToday: false,
        pointsAwarded: 0,
      };
      eventBus.emitTalkedToMascot(payload);

      expect(callback).toHaveBeenCalledWith(payload);
      expect(callback.mock.calls[0][0].pointsAwarded).toBe(0);
    });
  });

  describe('emitHangoutCompleted', () => {
    it('should emit hangout completed event with correct payload', () => {
      const eventBus = EventBus.getInstance();
      const callback = vi.fn();

      eventBus.subscribe<HangoutCompletedPayload>(GameEvent.HANGOUT_COMPLETED, callback);

      const payload: HangoutCompletedPayload = {
        mascotId: MascotId.MYNGMYNG,
        activityType: 'fishing',
        pointsAwarded: 150,
      };
      eventBus.emitHangoutCompleted(payload);

      expect(callback).toHaveBeenCalledWith(payload);
    });
  });

  describe('clearEvent', () => {
    it('should clear listeners for a specific event', () => {
      const eventBus = EventBus.getInstance();
      const callback = vi.fn();

      eventBus.subscribe(GameEvent.FRIENDSHIP_LEVEL_UP, callback);
      eventBus.clearEvent(GameEvent.FRIENDSHIP_LEVEL_UP);
      eventBus.publish(GameEvent.FRIENDSHIP_LEVEL_UP, {});

      // After clearing, the callback should not be called
      expect(callback).not.toHaveBeenCalled();
    });

    it('should allow re-subscribing after clearing', () => {
      const eventBus = EventBus.getInstance();
      const callback = vi.fn();

      eventBus.subscribe(GameEvent.FRIENDSHIP_LEVEL_UP, callback);
      eventBus.clearEvent(GameEvent.FRIENDSHIP_LEVEL_UP);

      // Re-subscribe
      eventBus.subscribe(GameEvent.FRIENDSHIP_LEVEL_UP, callback);
      eventBus.publish(GameEvent.FRIENDSHIP_LEVEL_UP, { test: true });

      expect(callback).toHaveBeenCalledWith({ test: true });
    });
  });

  describe('clearAll', () => {
    it('should clear all listeners', () => {
      const eventBus = EventBus.getInstance();
      const callback1 = vi.fn();
      const callback2 = vi.fn();

      eventBus.subscribe(GameEvent.FRIENDSHIP_LEVEL_UP, callback1);
      eventBus.subscribe(GameEvent.GIFT_GIVEN, callback2);

      eventBus.clearAll();

      eventBus.publish(GameEvent.FRIENDSHIP_LEVEL_UP, {});
      eventBus.publish(GameEvent.GIFT_GIVEN, {});

      expect(callback1).not.toHaveBeenCalled();
      expect(callback2).not.toHaveBeenCalled();
    });
  });

  describe('destroy', () => {
    it('should clear all listeners and reset instance', () => {
      const eventBus = EventBus.getInstance();
      const callback = vi.fn();

      eventBus.subscribe(GameEvent.FRIENDSHIP_LEVEL_UP, callback);
      eventBus.destroy();

      // Get new instance
      const newEventBus = EventBus.getInstance();
      newEventBus.publish(GameEvent.FRIENDSHIP_LEVEL_UP, {});

      expect(callback).not.toHaveBeenCalled();
      expect(newEventBus).not.toBe(eventBus);
    });
  });

  describe('all GameEvent types', () => {
    it('should have all expected event types defined', () => {
      expect(GameEvent.FRIENDSHIP_LEVEL_UP).toBe('friendshipLevelUp');
      expect(GameEvent.FRIENDSHIP_POINTS_CHANGED).toBe('friendshipPointsChanged');
      expect(GameEvent.DAILY_GIFT_GIVEN).toBe('dailyGiftGiven');
      expect(GameEvent.HEART_EVENT_TRIGGER).toBe('heartEventTrigger');
      expect(GameEvent.HEART_EVENT_COMPLETED).toBe('heartEventCompleted');
      expect(GameEvent.REGION_UNLOCK).toBe('regionUnlock');
      expect(GameEvent.MAP_CHANGED).toBe('mapChanged');
      expect(GameEvent.DAY_CHANGED).toBe('dayChanged');
      expect(GameEvent.SEASON_CHANGED).toBe('seasonChanged');
      expect(GameEvent.HOUR_CHANGED).toBe('hourChanged');
      expect(GameEvent.DIALOGUE_STARTED).toBe('dialogueStarted');
      expect(GameEvent.DIALOGUE_ENDED).toBe('dialogueEnded');
      expect(GameEvent.TALKED_TO_MASCOT).toBe('talkedToMascot');
      expect(GameEvent.GIFT_GIVEN).toBe('giftGiven');
      expect(GameEvent.HANGOUT_STARTED).toBe('hangoutStarted');
      expect(GameEvent.HANGOUT_COMPLETED).toBe('hangoutCompleted');
    });
  });
});
