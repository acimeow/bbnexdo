import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import '../setup';
import Phaser from 'phaser';
import {
  HeartEventTrigger,
  HeartEvent,
  HeartEventConditions,
} from '../../systems/HeartEventTrigger';
import { CutsceneSystem, CutsceneStepType, DialogueStep } from '../../systems/CutsceneSystem';
import { StoryFlags } from '../../systems/StoryFlags';
import { MapManager } from '../../systems/MapManager';
import { TimeSystem, TimeData } from '../../systems/TimeSystem';
import { MascotId } from '../../data/mascots';
import { MapId } from '../../data/maps';
import { Season, TimeOfDay, DayOfWeek } from '../../data/seasons';

describe('HeartEventTrigger', () => {
  let heartEventTrigger: HeartEventTrigger;
  let cutsceneSystem: CutsceneSystem;
  let storyFlags: StoryFlags;
  let mapManager: MapManager;
  let timeSystem: TimeSystem;
  let mockScene: Phaser.Scene;

  // Create mock time data
  function createMockTimeData(overrides: Partial<TimeData> = {}): TimeData {
    return {
      minute: 0,
      hour: 10,
      day: 1,
      season: Season.SPRING,
      year: 1,
      dayOfWeek: 0,
      dayOfWeekName: 'Monday' as DayOfWeek,
      totalDays: 1,
      timeOfDay: TimeOfDay.MORNING,
      isPaused: false,
      ...overrides,
    };
  }

  // Helper to create a heart event
  function createHeartEvent(
    id: string,
    mascotId: MascotId,
    friendshipLevel: number,
    additionalConditions: Partial<HeartEventConditions> = {}
  ): HeartEvent {
    return {
      id,
      conditions: {
        mascotId,
        friendshipLevel,
        ...additionalConditions,
      },
      cutscene: {
        id: `${id}_cutscene`,
        steps: [
          {
            type: CutsceneStepType.DIALOGUE,
            speaker: 'Test',
            text: 'Hello!',
          } as DialogueStep,
        ],
      },
    };
  }

  beforeEach(() => {
    // Reset all singletons
    HeartEventTrigger.reset();
    CutsceneSystem.reset();
    StoryFlags.reset();
    MapManager.reset();

    heartEventTrigger = HeartEventTrigger.getInstance();
    cutsceneSystem = CutsceneSystem.getInstance();
    storyFlags = StoryFlags.getInstance();
    mapManager = MapManager.getInstance();

    // Create mock scene and time system
    mockScene = new Phaser.Scene({});
    timeSystem = new TimeSystem(mockScene);

    cutsceneSystem.initialize(mockScene);
    heartEventTrigger.initialize(timeSystem);

    // Set current map
    mapManager.setCurrentMap(MapId.VILLAGE);
  });

  afterEach(() => {
    HeartEventTrigger.reset();
    CutsceneSystem.reset();
    StoryFlags.reset();
    MapManager.reset();
  });

  describe('singleton pattern', () => {
    it('should return the same instance', () => {
      const instance1 = HeartEventTrigger.getInstance();
      const instance2 = HeartEventTrigger.getInstance();
      expect(instance1).toBe(instance2);
    });

    it('should create new instance after reset', () => {
      const instance1 = HeartEventTrigger.getInstance();
      HeartEventTrigger.reset();
      const instance2 = HeartEventTrigger.getInstance();
      expect(instance1).not.toBe(instance2);
    });
  });

  describe('event registration', () => {
    it('should register a heart event', () => {
      const event = createHeartEvent('test_event', MascotId.CATBBI, 2);
      heartEventTrigger.registerHeartEvent(event);

      expect(heartEventTrigger.hasHeartEvent('test_event')).toBe(true);
    });

    it('should get registered heart event', () => {
      const event = createHeartEvent('test_event', MascotId.CATBBI, 2);
      heartEventTrigger.registerHeartEvent(event);

      const retrieved = heartEventTrigger.getHeartEvent('test_event');
      expect(retrieved?.id).toBe('test_event');
    });

    it('should register multiple heart events', () => {
      const events = [
        createHeartEvent('event1', MascotId.CATBBI, 2),
        createHeartEvent('event2', MascotId.DALRING, 3),
      ];
      heartEventTrigger.registerHeartEvents(events);

      expect(heartEventTrigger.hasHeartEvent('event1')).toBe(true);
      expect(heartEventTrigger.hasHeartEvent('event2')).toBe(true);
    });

    it('should also register associated cutscene', () => {
      const event = createHeartEvent('test_event', MascotId.CATBBI, 2);
      heartEventTrigger.registerHeartEvent(event);

      expect(cutsceneSystem.hasCutscene('test_event_cutscene')).toBe(true);
    });
  });

  describe('friendship level checking', () => {
    it('should block event if friendship level not met', () => {
      const event = createHeartEvent('friendship_test', MascotId.CATBBI, 5);
      heartEventTrigger.registerHeartEvent(event);

      // Default friendship is 0
      expect(heartEventTrigger.canTriggerEvent('friendship_test')).toBe(false);
    });

    it('should allow event if friendship level met', () => {
      const event = createHeartEvent('friendship_test', MascotId.CATBBI, 3);
      heartEventTrigger.registerHeartEvent(event);

      mapManager.setFriendshipLevel(MascotId.CATBBI, 3);
      expect(heartEventTrigger.canTriggerEvent('friendship_test')).toBe(true);
    });

    it('should allow event if friendship level exceeds requirement', () => {
      const event = createHeartEvent('friendship_test', MascotId.CATBBI, 3);
      heartEventTrigger.registerHeartEvent(event);

      mapManager.setFriendshipLevel(MascotId.CATBBI, 5);
      expect(heartEventTrigger.canTriggerEvent('friendship_test')).toBe(true);
    });
  });

  describe('location conditions', () => {
    it('should check map ID condition', () => {
      const event = createHeartEvent('location_test', MascotId.CATBBI, 0, {
        location: { mapId: MapId.NEXDO_CITY },
      });
      heartEventTrigger.registerHeartEvent(event);

      // Current map is VILLAGE
      expect(heartEventTrigger.canTriggerEvent('location_test', null, MapId.VILLAGE)).toBe(false);
      expect(heartEventTrigger.canTriggerEvent('location_test', null, MapId.NEXDO_CITY)).toBe(true);
    });

    it('should check multiple map IDs', () => {
      const event = createHeartEvent('multi_location_test', MascotId.CATBBI, 0, {
        location: { mapId: [MapId.VILLAGE, MapId.NEXDO_CITY] },
      });
      heartEventTrigger.registerHeartEvent(event);

      expect(heartEventTrigger.canTriggerEvent('multi_location_test', null, MapId.VILLAGE)).toBe(true);
      expect(heartEventTrigger.canTriggerEvent('multi_location_test', null, MapId.NEXDO_CITY)).toBe(true);
      expect(heartEventTrigger.canTriggerEvent('multi_location_test', null, MapId.MINE)).toBe(false);
    });

    it('should check tile area condition', () => {
      const event = createHeartEvent('area_test', MascotId.CATBBI, 0, {
        location: { tileArea: { x: 10, y: 10, width: 5, height: 5 } },
      });
      heartEventTrigger.registerHeartEvent(event);

      // Player at (11, 11) in tiles = (352, 352) in pixels
      heartEventTrigger.updatePlayerPosition(352, 352);
      expect(heartEventTrigger.canTriggerEvent('area_test', null, MapId.VILLAGE)).toBe(true);

      // Player at (0, 0)
      heartEventTrigger.updatePlayerPosition(0, 0);
      expect(heartEventTrigger.canTriggerEvent('area_test', null, MapId.VILLAGE)).toBe(false);
    });

    it('should check near mascot condition', () => {
      const event = createHeartEvent('near_mascot_test', MascotId.CATBBI, 0, {
        location: { nearMascot: MascotId.DALRING },
      });
      heartEventTrigger.registerHeartEvent(event);

      expect(heartEventTrigger.canTriggerEvent('near_mascot_test', null, MapId.VILLAGE)).toBe(false);

      heartEventTrigger.addPresentMascot(MascotId.DALRING);
      expect(heartEventTrigger.canTriggerEvent('near_mascot_test', null, MapId.VILLAGE)).toBe(true);
    });
  });

  describe('time conditions', () => {
    it('should check time of day condition', () => {
      const event = createHeartEvent('time_test', MascotId.CATBBI, 0, {
        time: { timeOfDay: [TimeOfDay.MORNING, TimeOfDay.AFTERNOON] },
      });
      heartEventTrigger.registerHeartEvent(event);

      const morningTime = createMockTimeData({ hour: 10 }); // Morning
      expect(heartEventTrigger.canTriggerEvent('time_test', morningTime)).toBe(true);

      const nightTime = createMockTimeData({ hour: 22 }); // Night
      expect(heartEventTrigger.canTriggerEvent('time_test', nightTime)).toBe(false);
    });

    it('should check hours range condition', () => {
      const event = createHeartEvent('hours_test', MascotId.CATBBI, 0, {
        time: { hours: { min: 9, max: 17 } },
      });
      heartEventTrigger.registerHeartEvent(event);

      const validTime = createMockTimeData({ hour: 12 });
      expect(heartEventTrigger.canTriggerEvent('hours_test', validTime)).toBe(true);

      const invalidTime = createMockTimeData({ hour: 20 });
      expect(heartEventTrigger.canTriggerEvent('hours_test', invalidTime)).toBe(false);
    });

    it('should check day of week condition', () => {
      const event = createHeartEvent('weekday_test', MascotId.CATBBI, 0, {
        time: { dayOfWeek: ['Monday', 'Friday'] as DayOfWeek[] },
      });
      heartEventTrigger.registerHeartEvent(event);

      const mondayTime = createMockTimeData({ dayOfWeekName: 'Monday' as DayOfWeek });
      expect(heartEventTrigger.canTriggerEvent('weekday_test', mondayTime)).toBe(true);

      const tuesdayTime = createMockTimeData({ dayOfWeekName: 'Tuesday' as DayOfWeek });
      expect(heartEventTrigger.canTriggerEvent('weekday_test', tuesdayTime)).toBe(false);
    });

    it('should check season condition', () => {
      const event = createHeartEvent('season_test', MascotId.CATBBI, 0, {
        time: { season: [Season.SPRING, Season.SUMMER] },
      });
      heartEventTrigger.registerHeartEvent(event);

      const springTime = createMockTimeData({ season: Season.SPRING });
      expect(heartEventTrigger.canTriggerEvent('season_test', springTime)).toBe(true);

      const winterTime = createMockTimeData({ season: Season.WINTER });
      expect(heartEventTrigger.canTriggerEvent('season_test', winterTime)).toBe(false);
    });

    it('should check specific day condition', () => {
      const event = createHeartEvent('day_test', MascotId.CATBBI, 0, {
        time: { day: 15 },
      });
      heartEventTrigger.registerHeartEvent(event);

      const correctDay = createMockTimeData({ day: 15 });
      expect(heartEventTrigger.canTriggerEvent('day_test', correctDay)).toBe(true);

      const wrongDay = createMockTimeData({ day: 10 });
      expect(heartEventTrigger.canTriggerEvent('day_test', wrongDay)).toBe(false);
    });

    it('should check day range condition', () => {
      const event = createHeartEvent('day_range_test', MascotId.CATBBI, 0, {
        time: { day: { min: 10, max: 20 } },
      });
      heartEventTrigger.registerHeartEvent(event);

      const validDay = createMockTimeData({ day: 15 });
      expect(heartEventTrigger.canTriggerEvent('day_range_test', validDay)).toBe(true);

      const invalidDay = createMockTimeData({ day: 5 });
      expect(heartEventTrigger.canTriggerEvent('day_range_test', invalidDay)).toBe(false);
    });
  });

  describe('flag conditions', () => {
    it('should check required flags', () => {
      const event = createHeartEvent('flag_test', MascotId.CATBBI, 0, {
        requiredFlags: { 'story_flag': true },
      });
      heartEventTrigger.registerHeartEvent(event);

      expect(heartEventTrigger.canTriggerEvent('flag_test')).toBe(false);

      storyFlags.setFlag('story_flag', true);
      expect(heartEventTrigger.canTriggerEvent('flag_test')).toBe(true);
    });

    it('should check required events', () => {
      const event = createHeartEvent('event_test', MascotId.CATBBI, 0, {
        requiredEvents: ['prerequisite_event'],
      });
      heartEventTrigger.registerHeartEvent(event);

      expect(heartEventTrigger.canTriggerEvent('event_test')).toBe(false);

      storyFlags.completeEvent('prerequisite_event');
      expect(heartEventTrigger.canTriggerEvent('event_test')).toBe(true);
    });

    it('should check notEvents condition', () => {
      const event = createHeartEvent('not_event_test', MascotId.CATBBI, 0, {
        notEvents: ['blocking_event'],
      });
      heartEventTrigger.registerHeartEvent(event);

      expect(heartEventTrigger.canTriggerEvent('not_event_test')).toBe(true);

      storyFlags.completeEvent('blocking_event');
      expect(heartEventTrigger.canTriggerEvent('not_event_test')).toBe(false);
    });
  });

  describe('mascot presence', () => {
    it('should check required mascots present', () => {
      const event = createHeartEvent('mascot_present_test', MascotId.CATBBI, 0, {
        requiredMascots: [MascotId.DALRING, MascotId.MYNGMYNG],
      });
      heartEventTrigger.registerHeartEvent(event);

      expect(heartEventTrigger.canTriggerEvent('mascot_present_test')).toBe(false);

      heartEventTrigger.addPresentMascot(MascotId.DALRING);
      expect(heartEventTrigger.canTriggerEvent('mascot_present_test')).toBe(false);

      heartEventTrigger.addPresentMascot(MascotId.MYNGMYNG);
      expect(heartEventTrigger.canTriggerEvent('mascot_present_test')).toBe(true);
    });

    it('should update present mascots', () => {
      heartEventTrigger.updatePresentMascots([MascotId.CATBBI, MascotId.DALRING]);

      const event = createHeartEvent('presence_test', MascotId.CATBBI, 0, {
        location: { nearMascot: MascotId.DALRING },
      });
      heartEventTrigger.registerHeartEvent(event);

      expect(heartEventTrigger.canTriggerEvent('presence_test', null, MapId.VILLAGE)).toBe(true);

      heartEventTrigger.removePresentMascot(MascotId.DALRING);
      expect(heartEventTrigger.canTriggerEvent('presence_test', null, MapId.VILLAGE)).toBe(false);
    });
  });

  describe('weather conditions', () => {
    it('should check weather condition', () => {
      const event = createHeartEvent('weather_test', MascotId.CATBBI, 0, {
        weather: ['rainy', 'stormy'],
      });
      heartEventTrigger.registerHeartEvent(event);

      heartEventTrigger.updateWeather('sunny');
      expect(heartEventTrigger.canTriggerEvent('weather_test')).toBe(false);

      heartEventTrigger.updateWeather('rainy');
      expect(heartEventTrigger.canTriggerEvent('weather_test')).toBe(true);
    });
  });

  describe('probability', () => {
    it('should respect probability condition', () => {
      const event = createHeartEvent('probability_test', MascotId.CATBBI, 0, {
        probability: 0, // Never trigger
      });
      heartEventTrigger.registerHeartEvent(event);

      expect(heartEventTrigger.canTriggerEvent('probability_test')).toBe(false);
    });
  });

  describe('completion checking', () => {
    it('should block already completed event', () => {
      const event = createHeartEvent('completed_test', MascotId.CATBBI, 0);
      heartEventTrigger.registerHeartEvent(event);

      storyFlags.completeEvent('completed_test');
      expect(heartEventTrigger.canTriggerEvent('completed_test')).toBe(false);
    });

    it('should allow repeatable event even if completed', () => {
      const event = createHeartEvent('repeatable_test', MascotId.CATBBI, 0);
      event.repeatable = true;
      heartEventTrigger.registerHeartEvent(event);

      storyFlags.completeEvent('repeatable_test');
      expect(heartEventTrigger.canTriggerEvent('repeatable_test')).toBe(true);
    });
  });

  describe('event triggering', () => {
    it('should trigger event and emit events', () => {
      const event = createHeartEvent('trigger_test', MascotId.CATBBI, 0);
      heartEventTrigger.registerHeartEvent(event);

      let triggered = false;
      heartEventTrigger.events.on('heartEventTriggered', (data: any) => {
        expect(data.eventId).toBe('trigger_test');
        expect(data.mascotId).toBe(MascotId.CATBBI);
        triggered = true;
      });

      heartEventTrigger.triggerEvent('trigger_test');
      expect(triggered).toBe(true);
    });

    it('should check all triggers and return triggered ID', () => {
      const event = createHeartEvent('check_all_test', MascotId.CATBBI, 0);
      heartEventTrigger.registerHeartEvent(event);

      const triggeredId = heartEventTrigger.checkAllTriggers();
      expect(triggeredId).toBe('check_all_test');
    });

    it('should trigger higher priority events first', () => {
      const lowPriority = createHeartEvent('low_priority', MascotId.CATBBI, 0);
      lowPriority.priority = 1;

      const highPriority = createHeartEvent('high_priority', MascotId.DALRING, 0);
      highPriority.priority = 10;

      heartEventTrigger.registerHeartEvents([lowPriority, highPriority]);

      const triggeredId = heartEventTrigger.checkAllTriggers();
      expect(triggeredId).toBe('high_priority');
    });

    it('should not trigger if cutscene already playing', () => {
      const event = createHeartEvent('no_interrupt_test', MascotId.CATBBI, 0);
      heartEventTrigger.registerHeartEvent(event);

      // Play another cutscene first
      cutsceneSystem.registerCutscene({
        id: 'other_cutscene',
        steps: [{ type: CutsceneStepType.DIALOGUE, speaker: 'A', text: 'B' } as DialogueStep],
      });
      cutsceneSystem.playCutscene('other_cutscene');

      const triggeredId = heartEventTrigger.checkAllTriggers();
      expect(triggeredId).toBeNull();
    });
  });

  describe('queries', () => {
    it('should get events for mascot', () => {
      const catEvents = [
        createHeartEvent('cat_event1', MascotId.CATBBI, 2),
        createHeartEvent('cat_event2', MascotId.CATBBI, 4),
      ];
      const dalEvent = createHeartEvent('dal_event', MascotId.DALRING, 3);

      heartEventTrigger.registerHeartEvents([...catEvents, dalEvent]);

      const events = heartEventTrigger.getEventsForMascot(MascotId.CATBBI);
      expect(events.length).toBe(2);
      expect(events.map(e => e.id)).toContain('cat_event1');
      expect(events.map(e => e.id)).toContain('cat_event2');
    });

    it('should get available events for mascot', () => {
      const event1 = createHeartEvent('available_test1', MascotId.CATBBI, 0);
      const event2 = createHeartEvent('available_test2', MascotId.CATBBI, 5);

      heartEventTrigger.registerHeartEvents([event1, event2]);

      // No friendship, only first should be available
      const available = heartEventTrigger.getAvailableEventsForMascot(MascotId.CATBBI);
      expect(available.length).toBe(1);
      expect(available[0].id).toBe('available_test1');
    });

    it('should get next heart event level', () => {
      const event1 = createHeartEvent('level_test1', MascotId.CATBBI, 2);
      const event2 = createHeartEvent('level_test2', MascotId.CATBBI, 4);
      const event3 = createHeartEvent('level_test3', MascotId.CATBBI, 6);

      heartEventTrigger.registerHeartEvents([event1, event2, event3]);

      // At level 0, next should be 2
      expect(heartEventTrigger.getNextHeartEventLevel(MascotId.CATBBI)).toBe(2);

      // Complete first event and raise friendship
      storyFlags.completeEvent('level_test1');
      mapManager.setFriendshipLevel(MascotId.CATBBI, 3);
      expect(heartEventTrigger.getNextHeartEventLevel(MascotId.CATBBI)).toBe(4);
    });

    it('should return null if no more heart events', () => {
      const event = createHeartEvent('only_event', MascotId.CATBBI, 2);
      heartEventTrigger.registerHeartEvent(event);

      storyFlags.completeEvent('only_event');
      mapManager.setFriendshipLevel(MascotId.CATBBI, 10);

      expect(heartEventTrigger.getNextHeartEventLevel(MascotId.CATBBI)).toBeNull();
    });

    it('should get completed events', () => {
      const event1 = createHeartEvent('completed1', MascotId.CATBBI, 0);
      const event2 = createHeartEvent('completed2', MascotId.DALRING, 0);
      heartEventTrigger.registerHeartEvents([event1, event2]);

      storyFlags.completeEvent('completed1');

      const completed = heartEventTrigger.getCompletedEvents();
      expect(completed).toContain('completed1');
      expect(completed).not.toContain('completed2');
    });

    it('should get mascot event progress', () => {
      const events = [
        createHeartEvent('progress1', MascotId.CATBBI, 2),
        createHeartEvent('progress2', MascotId.CATBBI, 4),
        createHeartEvent('progress3', MascotId.CATBBI, 6),
      ];
      heartEventTrigger.registerHeartEvents(events);

      storyFlags.completeEvent('progress1');
      mapManager.setFriendshipLevel(MascotId.CATBBI, 3);

      const progress = heartEventTrigger.getMascotEventProgress(MascotId.CATBBI);
      expect(progress.total).toBe(3);
      expect(progress.completed).toBe(1);
      expect(progress.nextLevel).toBe(4);
    });
  });
});
