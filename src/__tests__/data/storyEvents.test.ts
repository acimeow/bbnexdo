import { describe, it, expect } from 'vitest';
import {
  StoryStage,
  StoryEventId,
  STORY_EVENTS,
  STORY_STAGE_CONFIG,
  getStoryEvent,
  getAllStoryEventIds,
  getEventsForStage,
  getAutoTriggerEventsForStage,
  getStageConfig,
  getNextStageHint,
  getCurrentStageDescription,
} from '../../data/storyEvents';
import { CutsceneStepType } from '../../systems/CutsceneSystem';

describe('Story Events Data', () => {
  describe('StoryStage enum', () => {
    it('should have 9 story stages', () => {
      const stages = Object.values(StoryStage).filter(v => typeof v === 'number');
      expect(stages.length).toBe(9);
    });

    it('should have stages in correct order (0-8)', () => {
      expect(StoryStage.STAGE_0).toBe(0);
      expect(StoryStage.STAGE_1).toBe(1);
      expect(StoryStage.STAGE_2).toBe(2);
      expect(StoryStage.STAGE_3).toBe(3);
      expect(StoryStage.STAGE_4).toBe(4);
      expect(StoryStage.STAGE_5).toBe(5);
      expect(StoryStage.STAGE_6).toBe(6);
      expect(StoryStage.STAGE_7).toBe(7);
      expect(StoryStage.STAGE_END).toBe(8);
    });
  });

  describe('StoryEventId enum', () => {
    it('should have 4 story events', () => {
      const eventIds = Object.values(StoryEventId);
      expect(eventIds.length).toBe(4);
    });

    it('should have all expected event IDs', () => {
      expect(StoryEventId.THE_GATHERING).toBe('the_gathering');
      expect(StoryEventId.FIRST_DREAM).toBe('first_dream');
      expect(StoryEventId.THE_TRUTH_EMERGES).toBe('the_truth_emerges');
      expect(StoryEventId.THE_FINAL_NIGHT).toBe('the_final_night');
    });
  });

  describe('STORY_EVENTS', () => {
    it('should have all 4 story events defined', () => {
      expect(Object.keys(STORY_EVENTS).length).toBe(4);
      expect(STORY_EVENTS[StoryEventId.THE_GATHERING]).toBeDefined();
      expect(STORY_EVENTS[StoryEventId.FIRST_DREAM]).toBeDefined();
      expect(STORY_EVENTS[StoryEventId.THE_TRUTH_EMERGES]).toBeDefined();
      expect(STORY_EVENTS[StoryEventId.THE_FINAL_NIGHT]).toBeDefined();
    });

    it('should have required properties for each event', () => {
      Object.values(STORY_EVENTS).forEach(event => {
        expect(event.id).toBeDefined();
        expect(event.title).toBeDefined();
        expect(event.description).toBeDefined();
        expect(event.stage).toBeDefined();
        expect(event.conditions).toBeDefined();
        expect(event.steps).toBeInstanceOf(Array);
        expect(event.steps.length).toBeGreaterThan(0);
      });
    });

    it('should have valid cutscene steps', () => {
      Object.values(STORY_EVENTS).forEach(event => {
        event.steps.forEach(step => {
          expect(step.type).toBeDefined();
          expect(Object.values(CutsceneStepType)).toContain(step.type);
        });
      });
    });
  });

  describe('THE_GATHERING event', () => {
    const event = STORY_EVENTS[StoryEventId.THE_GATHERING];

    it('should trigger at STAGE_1', () => {
      expect(event.stage).toBe(StoryStage.STAGE_1);
    });

    it('should require meeting all mascots', () => {
      expect(event.conditions.requiredFlags).toContain('met_catbbi');
      expect(event.conditions.requiredFlags).toContain('met_dalring');
      expect(event.conditions.requiredFlags).toContain('met_myngmyng');
      expect(event.conditions.requiredFlags).toContain('met_hantatpung');
      expect(event.conditions.requiredFlags).toContain('met_samhani');
      expect(event.conditions.requiredFlags).toContain('met_woonbaby');
    });

    it('should auto-trigger and be skippable', () => {
      expect(event.autoTrigger).toBe(true);
      expect(event.skippable).toBe(true);
    });

    it('should set gathering_complete flag', () => {
      expect(event.setFlags).toContain('gathering_complete');
    });
  });

  describe('FIRST_DREAM event', () => {
    const event = STORY_EVENTS[StoryEventId.FIRST_DREAM];

    it('should trigger at STAGE_3', () => {
      expect(event.stage).toBe(StoryStage.STAGE_3);
    });

    it('should require at least 1 fragment and night time', () => {
      expect(event.conditions.fragmentCount).toBe(1);
      expect(event.conditions.timeOfDay).toBe('night');
    });

    it('should set first_dream_viewed flag', () => {
      expect(event.setFlags).toContain('first_dream_viewed');
    });
  });

  describe('THE_TRUTH_EMERGES event', () => {
    const event = STORY_EVENTS[StoryEventId.THE_TRUTH_EMERGES];

    it('should trigger at STAGE_5', () => {
      expect(event.stage).toBe(StoryStage.STAGE_5);
    });

    it('should require flashback_8_viewed flag', () => {
      expect(event.conditions.requiredFlags).toContain('flashback_8_viewed');
    });

    it('should not be skippable', () => {
      expect(event.skippable).toBe(false);
    });

    it('should set mascots_seeking_memories flag', () => {
      expect(event.setFlags).toContain('mascots_seeking_memories');
    });
  });

  describe('THE_FINAL_NIGHT event', () => {
    const event = STORY_EVENTS[StoryEventId.THE_FINAL_NIGHT];

    it('should trigger at STAGE_7', () => {
      expect(event.stage).toBe(StoryStage.STAGE_7);
    });

    it('should require all 12 fragments', () => {
      expect(event.conditions.fragmentCount).toBe(12);
    });

    it('should require all mascots at level 8+', () => {
      expect(event.conditions.allMascotsMinLevel).toBe(8);
    });

    it('should require flashback_11_viewed flag', () => {
      expect(event.conditions.requiredFlags).toContain('flashback_11_viewed');
    });

    it('should require night time', () => {
      expect(event.conditions.timeOfDay).toBe('night');
    });

    it('should set ready_for_ending flag', () => {
      expect(event.setFlags).toContain('ready_for_ending');
    });
  });

  describe('STORY_STAGE_CONFIG', () => {
    it('should have config for all 9 stages', () => {
      expect(Object.keys(STORY_STAGE_CONFIG).length).toBe(9);
    });

    it('should have required properties for each stage config', () => {
      Object.values(STORY_STAGE_CONFIG).forEach(config => {
        expect(config.stage).toBeDefined();
        expect(config.name).toBeDefined();
        expect(config.description).toBeDefined();
        expect(config.hint).toBeDefined();
        expect(config.requirements).toBeDefined();
      });
    });

    it('should have correct stage names', () => {
      expect(STORY_STAGE_CONFIG[StoryStage.STAGE_0].name).toBe('New Arrival');
      expect(STORY_STAGE_CONFIG[StoryStage.STAGE_1].name).toBe('The Six');
      expect(STORY_STAGE_CONFIG[StoryStage.STAGE_7].name).toBe('Ready for the Ending');
      expect(STORY_STAGE_CONFIG[StoryStage.STAGE_END].name).toBe('The Choice');
    });
  });

  describe('getStoryEvent', () => {
    it('should return correct event for valid ID', () => {
      const event = getStoryEvent(StoryEventId.THE_GATHERING);
      expect(event.id).toBe(StoryEventId.THE_GATHERING);
      expect(event.title).toBe('The Gathering');
    });

    it('should return all events with correct IDs', () => {
      getAllStoryEventIds().forEach(eventId => {
        const event = getStoryEvent(eventId);
        expect(event.id).toBe(eventId);
      });
    });
  });

  describe('getAllStoryEventIds', () => {
    it('should return all 4 event IDs', () => {
      const ids = getAllStoryEventIds();
      expect(ids.length).toBe(4);
      expect(ids).toContain(StoryEventId.THE_GATHERING);
      expect(ids).toContain(StoryEventId.FIRST_DREAM);
      expect(ids).toContain(StoryEventId.THE_TRUTH_EMERGES);
      expect(ids).toContain(StoryEventId.THE_FINAL_NIGHT);
    });
  });

  describe('getEventsForStage', () => {
    it('should return correct events for STAGE_1', () => {
      const events = getEventsForStage(StoryStage.STAGE_1);
      expect(events.length).toBe(1);
      expect(events[0].id).toBe(StoryEventId.THE_GATHERING);
    });

    it('should return correct events for STAGE_3', () => {
      const events = getEventsForStage(StoryStage.STAGE_3);
      expect(events.length).toBe(1);
      expect(events[0].id).toBe(StoryEventId.FIRST_DREAM);
    });

    it('should return empty array for stages with no events', () => {
      const events = getEventsForStage(StoryStage.STAGE_0);
      expect(events.length).toBe(0);
    });
  });

  describe('getAutoTriggerEventsForStage', () => {
    it('should return only auto-trigger events', () => {
      const events = getAutoTriggerEventsForStage(StoryStage.STAGE_1);
      expect(events.length).toBe(1);
      expect(events[0].autoTrigger).toBe(true);
    });

    it('should return all auto-trigger events for STAGE_5', () => {
      const events = getAutoTriggerEventsForStage(StoryStage.STAGE_5);
      expect(events.length).toBeGreaterThan(0);
      events.forEach(event => {
        expect(event.autoTrigger).toBe(true);
      });
    });
  });

  describe('getStageConfig', () => {
    it('should return correct config for each stage', () => {
      const config0 = getStageConfig(StoryStage.STAGE_0);
      expect(config0.name).toBe('New Arrival');

      const config7 = getStageConfig(StoryStage.STAGE_7);
      expect(config7.name).toBe('Ready for the Ending');
    });
  });

  describe('getNextStageHint', () => {
    it('should return hint for next stage', () => {
      const hint = getNextStageHint(StoryStage.STAGE_0);
      expect(hint).toBe(STORY_STAGE_CONFIG[StoryStage.STAGE_1].hint);
    });

    it('should return completion message for STAGE_END', () => {
      const hint = getNextStageHint(StoryStage.STAGE_END);
      expect(hint).toBe('You have completed the story.');
    });
  });

  describe('getCurrentStageDescription', () => {
    it('should return correct description for each stage', () => {
      const desc = getCurrentStageDescription(StoryStage.STAGE_0);
      expect(desc).toBe(STORY_STAGE_CONFIG[StoryStage.STAGE_0].description);
    });
  });

  describe('Stage requirements', () => {
    it('STAGE_1 should require meeting 6 mascots', () => {
      const config = STORY_STAGE_CONFIG[StoryStage.STAGE_1];
      expect(config.requirements.mascotsMetCount).toBe(6);
    });

    it('STAGE_2 should require at least one mascot at level 5', () => {
      const config = STORY_STAGE_CONFIG[StoryStage.STAGE_2];
      expect(config.requirements.mascotLevelMin).toBe(5);
    });

    it('STAGE_3 should require 1 fragment', () => {
      const config = STORY_STAGE_CONFIG[StoryStage.STAGE_3];
      expect(config.requirements.fragmentCount).toBe(1);
    });

    it('STAGE_4 should require all mascots at level 5 and 5 fragments', () => {
      const config = STORY_STAGE_CONFIG[StoryStage.STAGE_4];
      expect(config.requirements.mascotLevelAll).toBe(5);
      expect(config.requirements.fragmentCount).toBe(5);
    });

    it('STAGE_7 should require all mascots at level 8 and 12 fragments', () => {
      const config = STORY_STAGE_CONFIG[StoryStage.STAGE_7];
      expect(config.requirements.mascotLevelAll).toBe(8);
      expect(config.requirements.fragmentCount).toBe(12);
    });
  });
});
