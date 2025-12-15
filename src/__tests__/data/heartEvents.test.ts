import { describe, it, expect } from 'vitest';
import {
  HEART_EVENTS,
  HeartEventId,
  HEART_EVENT_FLAGS,
  getAllHeartEvents,
  getHeartEvent,
  getHeartEventsForMascot,
  getHeartEventByLevel,
  CATBBI_HEART_EVENT,
  DALRING_HEART_EVENT,
  MYNGMYNG_HEART_EVENT,
  HANTATPUNG_HEART_EVENT,
  SAMHANI_HEART_EVENT,
  WOONBABY_HEART_EVENT,
} from '../../data/heartEvents';
import { MascotId } from '../../data/mascots';
import { MapId } from '../../data/maps';
import { CutsceneStepType } from '../../systems/CutsceneSystem';

describe('Heart Events Data', () => {
  describe('HEART_EVENTS collection', () => {
    it('should have 6 heart events (one per mascot)', () => {
      const events = getAllHeartEvents();
      expect(events.length).toBe(6);
    });

    it('should have events for all mascots', () => {
      const mascotIds = Object.values(MascotId);
      mascotIds.forEach(mascotId => {
        const events = getHeartEventsForMascot(mascotId);
        expect(events.length).toBeGreaterThan(0);
      });
    });

    it('should have unique IDs for all events', () => {
      const events = getAllHeartEvents();
      const ids = events.map(e => e.id);
      const uniqueIds = new Set(ids);
      expect(uniqueIds.size).toBe(ids.length);
    });

    it('should have unique cutscene IDs for all events', () => {
      const events = getAllHeartEvents();
      const cutsceneIds = events.map(e => e.cutscene.id);
      const uniqueIds = new Set(cutsceneIds);
      expect(uniqueIds.size).toBe(cutsceneIds.length);
    });
  });

  describe('HeartEventId enum', () => {
    it('should have 6 event IDs', () => {
      const ids = Object.values(HeartEventId);
      expect(ids.length).toBe(6);
    });

    it('should match HEART_EVENTS keys', () => {
      const enumIds = Object.values(HeartEventId);
      enumIds.forEach(id => {
        expect(HEART_EVENTS[id]).toBeDefined();
      });
    });
  });

  describe('HEART_EVENT_FLAGS', () => {
    it('should have flags for all events', () => {
      expect(HEART_EVENT_FLAGS.CATBBI_VULNERABLE_DIALOGUE).toBeDefined();
      expect(HEART_EVENT_FLAGS.DALRING_SECRET_GARDEN_ACCESS).toBeDefined();
      expect(HEART_EVENT_FLAGS.MYNGMYNG_SERIOUS_DIALOGUE).toBeDefined();
      expect(HEART_EVENT_FLAGS.HANTATPUNG_REMOVES_SUNGLASSES).toBeDefined();
      expect(HEART_EVENT_FLAGS.SAMHANI_DREAM_REALM_HINT).toBeDefined();
      expect(HEART_EVENT_FLAGS.WOONBABY_HEART_SHRINE_MEDITATION).toBeDefined();
    });
  });

  describe('getHeartEvent', () => {
    it('should return event by ID', () => {
      const event = getHeartEvent(HeartEventId.CATBBI_BENEATH_SURFACE);
      expect(event).toBeDefined();
      expect(event?.id).toBe(HeartEventId.CATBBI_BENEATH_SURFACE);
    });

    it('should return undefined for invalid ID', () => {
      const event = getHeartEvent('invalid' as HeartEventId);
      expect(event).toBeUndefined();
    });
  });

  describe('getHeartEventsForMascot', () => {
    it('should return events for Catbbi', () => {
      const events = getHeartEventsForMascot(MascotId.CATBBI);
      expect(events.length).toBe(1);
      expect(events[0].conditions.mascotId).toBe(MascotId.CATBBI);
    });

    it('should return events for each mascot', () => {
      Object.values(MascotId).forEach(mascotId => {
        const events = getHeartEventsForMascot(mascotId);
        expect(events.length).toBeGreaterThan(0);
        events.forEach(event => {
          expect(event.conditions.mascotId).toBe(mascotId);
        });
      });
    });
  });

  describe('getHeartEventByLevel', () => {
    it('should return event for mascot at specific level', () => {
      const event = getHeartEventByLevel(MascotId.CATBBI, 4);
      expect(event).toBeDefined();
      expect(event?.conditions.mascotId).toBe(MascotId.CATBBI);
      expect(event?.conditions.friendshipLevel).toBe(4);
    });

    it('should return undefined for non-existent level', () => {
      const event = getHeartEventByLevel(MascotId.CATBBI, 99);
      expect(event).toBeUndefined();
    });
  });

  describe('CATBBI_HEART_EVENT', () => {
    it('should have correct conditions', () => {
      expect(CATBBI_HEART_EVENT.conditions.mascotId).toBe(MascotId.CATBBI);
      expect(CATBBI_HEART_EVENT.conditions.friendshipLevel).toBe(4);
      expect(CATBBI_HEART_EVENT.conditions.location?.mapId).toBe(MapId.NEXDO_CITY);
      expect(CATBBI_HEART_EVENT.conditions.time?.hours?.min).toBe(10);
      expect(CATBBI_HEART_EVENT.conditions.time?.hours?.max).toBe(16);
    });

    it('should have cutscene with dialogue steps', () => {
      const dialogueSteps = CATBBI_HEART_EVENT.cutscene.steps.filter(
        step => step.type === CutsceneStepType.DIALOGUE
      );
      expect(dialogueSteps.length).toBeGreaterThan(5);
    });

    it('should have a choice step', () => {
      const choiceStep = CATBBI_HEART_EVENT.cutscene.steps.find(
        step => step.type === CutsceneStepType.CHOICE
      );
      expect(choiceStep).toBeDefined();
    });

    it('should have 3 choices in the choice step', () => {
      const choiceStep = CATBBI_HEART_EVENT.cutscene.steps.find(
        step => step.type === CutsceneStepType.CHOICE
      ) as any;
      expect(choiceStep?.choices.length).toBe(3);
    });

    it('should have rewards', () => {
      expect(CATBBI_HEART_EVENT.cutscene.rewards?.friendship?.[MascotId.CATBBI]).toBe(3);
      expect(CATBBI_HEART_EVENT.cutscene.rewards?.flags?.[HEART_EVENT_FLAGS.CATBBI_VULNERABLE_DIALOGUE]).toBe(true);
    });

    it('should not be skippable', () => {
      expect(CATBBI_HEART_EVENT.cutscene.skippable).toBe(false);
    });
  });

  describe('DALRING_HEART_EVENT', () => {
    it('should have correct conditions', () => {
      expect(DALRING_HEART_EVENT.conditions.mascotId).toBe(MascotId.DALRING);
      expect(DALRING_HEART_EVENT.conditions.friendshipLevel).toBe(4);
      expect(DALRING_HEART_EVENT.conditions.location?.mapId).toBe(MapId.SHELLY_ISLAND);
      expect(DALRING_HEART_EVENT.conditions.time?.hours?.min).toBe(17);
      expect(DALRING_HEART_EVENT.conditions.time?.hours?.max).toBe(19);
    });

    it('should have dialogue about secret garden', () => {
      const dialogueSteps = DALRING_HEART_EVENT.cutscene.steps.filter(
        step => step.type === CutsceneStepType.DIALOGUE
      ) as any[];
      const gardenDialogue = dialogueSteps.find(step =>
        step.text?.includes('secret')
      );
      expect(gardenDialogue).toBeDefined();
    });

    it('should have 2 choices', () => {
      const choiceStep = DALRING_HEART_EVENT.cutscene.steps.find(
        step => step.type === CutsceneStepType.CHOICE
      ) as any;
      expect(choiceStep?.choices.length).toBe(2);
    });

    it('should unlock secret garden access', () => {
      expect(DALRING_HEART_EVENT.cutscene.rewards?.flags?.[HEART_EVENT_FLAGS.DALRING_SECRET_GARDEN_ACCESS]).toBe(true);
    });
  });

  describe('MYNGMYNG_HEART_EVENT', () => {
    it('should have correct conditions', () => {
      expect(MYNGMYNG_HEART_EVENT.conditions.mascotId).toBe(MascotId.MYNGMYNG);
      expect(MYNGMYNG_HEART_EVENT.conditions.friendshipLevel).toBe(4);
      expect(MYNGMYNG_HEART_EVENT.conditions.location?.mapId).toBe(MapId.NEXDO_CITY);
      expect(MYNGMYNG_HEART_EVENT.conditions.time?.hours?.min).toBe(21);
    });

    it('should have dialogue about being more than the fun one', () => {
      const dialogueSteps = MYNGMYNG_HEART_EVENT.cutscene.steps.filter(
        step => step.type === CutsceneStepType.DIALOGUE
      ) as any[];
      const funDialogue = dialogueSteps.find(step =>
        step.text?.includes('fun')
      );
      expect(funDialogue).toBeDefined();
    });

    it('should unlock serious dialogue options', () => {
      expect(MYNGMYNG_HEART_EVENT.cutscene.rewards?.flags?.[HEART_EVENT_FLAGS.MYNGMYNG_SERIOUS_DIALOGUE]).toBe(true);
    });
  });

  describe('HANTATPUNG_HEART_EVENT', () => {
    it('should have correct conditions', () => {
      expect(HANTATPUNG_HEART_EVENT.conditions.mascotId).toBe(MascotId.HANTATPUNG);
      expect(HANTATPUNG_HEART_EVENT.conditions.friendshipLevel).toBe(4);
      expect(HANTATPUNG_HEART_EVENT.conditions.location?.mapId).toBe(MapId.MISTY_JUNGLE);
      // Midnight trigger
      expect(HANTATPUNG_HEART_EVENT.conditions.time?.hours?.min).toBe(0);
      expect(HANTATPUNG_HEART_EVENT.conditions.time?.hours?.max).toBe(2);
    });

    it('should have dialogue about eyes seeing too much', () => {
      const dialogueSteps = HANTATPUNG_HEART_EVENT.cutscene.steps.filter(
        step => step.type === CutsceneStepType.DIALOGUE
      ) as any[];
      const eyeDialogue = dialogueSteps.find(step =>
        step.text?.includes('eyes')
      );
      expect(eyeDialogue).toBeDefined();
    });

    it('should have dialogue about camera truth', () => {
      const dialogueSteps = HANTATPUNG_HEART_EVENT.cutscene.steps.filter(
        step => step.type === CutsceneStepType.DIALOGUE
      ) as any[];
      const cameraDialogue = dialogueSteps.find(step =>
        step.text?.includes('camera')
      );
      expect(cameraDialogue).toBeDefined();
    });

    it('should unlock sunglasses removal', () => {
      expect(HANTATPUNG_HEART_EVENT.cutscene.rewards?.flags?.[HEART_EVENT_FLAGS.HANTATPUNG_REMOVES_SUNGLASSES]).toBe(true);
    });

    it('should give mysterious photo item', () => {
      expect(HANTATPUNG_HEART_EVENT.cutscene.rewards?.items).toBeDefined();
      expect(HANTATPUNG_HEART_EVENT.cutscene.rewards?.items?.[0].itemId).toBe('mysterious_photo');
    });
  });

  describe('SAMHANI_HEART_EVENT', () => {
    it('should have correct conditions', () => {
      expect(SAMHANI_HEART_EVENT.conditions.mascotId).toBe(MascotId.SAMHANI);
      expect(SAMHANI_HEART_EVENT.conditions.friendshipLevel).toBe(4);
      // No specific location - can trigger anywhere
      expect(SAMHANI_HEART_EVENT.conditions.location).toBeUndefined();
      // After midnight
      expect(SAMHANI_HEART_EVENT.conditions.time?.hours?.min).toBe(0);
    });

    it('should have probability trigger', () => {
      expect(SAMHANI_HEART_EVENT.conditions.probability).toBe(0.3);
    });

    it('should have higher priority (random events)', () => {
      expect(SAMHANI_HEART_EVENT.priority).toBe(15);
    });

    it('should have dialogue about the between-place', () => {
      const dialogueSteps = SAMHANI_HEART_EVENT.cutscene.steps.filter(
        step => step.type === CutsceneStepType.DIALOGUE
      ) as any[];
      const betweenDialogue = dialogueSteps.find(step =>
        step.text?.includes('between')
      );
      expect(betweenDialogue).toBeDefined();
    });

    it('should unlock dream realm hint', () => {
      expect(SAMHANI_HEART_EVENT.cutscene.rewards?.flags?.[HEART_EVENT_FLAGS.SAMHANI_DREAM_REALM_HINT]).toBe(true);
    });

    it('should have fade effects with purple color', () => {
      const fadeSteps = SAMHANI_HEART_EVENT.cutscene.steps.filter(
        step => step.type === CutsceneStepType.FADE
      ) as any[];
      const purpleFade = fadeSteps.find(step =>
        step.color?.b === 255 || step.color?.r === 150
      );
      expect(purpleFade).toBeDefined();
    });
  });

  describe('WOONBABY_HEART_EVENT', () => {
    it('should have correct conditions', () => {
      expect(WOONBABY_HEART_EVENT.conditions.mascotId).toBe(MascotId.WOONBABY);
      expect(WOONBABY_HEART_EVENT.conditions.friendshipLevel).toBe(4);
      expect(WOONBABY_HEART_EVENT.conditions.location?.mapId).toBe(MapId.SNOWMAN_KINGDOM);
      // Any time of day
      expect(WOONBABY_HEART_EVENT.conditions.time).toBeUndefined();
    });

    it('should have dialogue about feeling everyone', () => {
      const dialogueSteps = WOONBABY_HEART_EVENT.cutscene.steps.filter(
        step => step.type === CutsceneStepType.DIALOGUE
      ) as any[];
      const feelDialogue = dialogueSteps.find(step =>
        step.text?.includes('feel')
      );
      expect(feelDialogue).toBeDefined();
    });

    it('should have dialogue about heart connections', () => {
      const dialogueSteps = WOONBABY_HEART_EVENT.cutscene.steps.filter(
        step => step.type === CutsceneStepType.DIALOGUE
      ) as any[];
      const heartDialogue = dialogueSteps.find(step =>
        step.text?.includes('heart')
      );
      expect(heartDialogue).toBeDefined();
    });

    it('should unlock heart shrine meditation', () => {
      expect(WOONBABY_HEART_EVENT.cutscene.rewards?.flags?.[HEART_EVENT_FLAGS.WOONBABY_HEART_SHRINE_MEDITATION]).toBe(true);
    });

    it('should have warm pink fade out', () => {
      const fadeSteps = WOONBABY_HEART_EVENT.cutscene.steps.filter(
        step => step.type === CutsceneStepType.FADE
      ) as any[];
      const pinkFade = fadeSteps.find(step =>
        step.color?.r === 255 && step.color?.g === 200
      );
      expect(pinkFade).toBeDefined();
    });
  });

  describe('All events structure validation', () => {
    it('all events should have required fields', () => {
      const events = getAllHeartEvents();
      events.forEach(event => {
        expect(event.id).toBeDefined();
        expect(event.conditions).toBeDefined();
        expect(event.conditions.mascotId).toBeDefined();
        expect(event.conditions.friendshipLevel).toBeDefined();
        expect(event.cutscene).toBeDefined();
        expect(event.cutscene.id).toBeDefined();
        expect(event.cutscene.steps).toBeDefined();
        expect(event.cutscene.steps.length).toBeGreaterThan(0);
      });
    });

    it('all events should have fade in and fade out', () => {
      const events = getAllHeartEvents();
      events.forEach(event => {
        const fadeSteps = event.cutscene.steps.filter(
          step => step.type === CutsceneStepType.FADE
        ) as any[];
        const fadeIn = fadeSteps.find(step => step.direction === 'in');
        const fadeOut = fadeSteps.find(step => step.direction === 'out');
        expect(fadeIn).toBeDefined();
        expect(fadeOut).toBeDefined();
      });
    });

    it('all events should have friendship rewards', () => {
      const events = getAllHeartEvents();
      events.forEach(event => {
        expect(event.cutscene.rewards?.friendship).toBeDefined();
        const mascotId = event.conditions.mascotId;
        expect(event.cutscene.rewards?.friendship?.[mascotId]).toBe(3);
      });
    });

    it('all events should have priority', () => {
      const events = getAllHeartEvents();
      events.forEach(event => {
        expect(event.priority).toBeDefined();
        expect(event.priority).toBeGreaterThan(0);
      });
    });

    it('all events should not be skippable', () => {
      const events = getAllHeartEvents();
      events.forEach(event => {
        expect(event.cutscene.skippable).toBe(false);
      });
    });

    it('all events should have at least 10 steps', () => {
      const events = getAllHeartEvents();
      events.forEach(event => {
        expect(event.cutscene.steps.length).toBeGreaterThanOrEqual(10);
      });
    });

    it('all events should have SET_FLAG step for their unlock flag', () => {
      const events = getAllHeartEvents();
      events.forEach(event => {
        const setFlagSteps = event.cutscene.steps.filter(
          step => step.type === CutsceneStepType.SET_FLAG
        );
        expect(setFlagSteps.length).toBeGreaterThan(0);
      });
    });
  });
});
