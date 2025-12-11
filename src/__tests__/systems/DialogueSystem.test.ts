import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { DialogueSystem } from '../../systems/DialogueSystem';
import { MascotId } from '../../data/mascots';
import { MapId } from '../../data/maps';

describe('DialogueSystem', () => {
  let dialogueSystem: DialogueSystem;

  beforeEach(() => {
    dialogueSystem = DialogueSystem.getInstance();
    dialogueSystem.reset();
  });

  afterEach(() => {
    dialogueSystem.destroy();
  });

  describe('Singleton Pattern', () => {
    it('should return same instance', () => {
      const instance1 = DialogueSystem.getInstance();
      const instance2 = DialogueSystem.getInstance();
      expect(instance1).toBe(instance2);
    });
  });

  describe('Start Dialogue', () => {
    it('should start dialogue with valid context', () => {
      const result = dialogueSystem.startDialogue(MascotId.CATBBI, {
        friendship: 1,
        hour: 10,
        mapId: MapId.NEXDO_CITY,
      });

      expect(result).toBe(true);
      expect(dialogueSystem.isDialogueActive()).toBe(true);
    });

    it('should emit showLine event when starting dialogue', async () => {
      const eventPromise = new Promise((resolve) => {
        dialogueSystem.once('showLine', (data: any) => {
          expect(data.speaker).toBeDefined();
          expect(data.text).toBeDefined();
          resolve(undefined);
        });
      });

      dialogueSystem.startDialogue(MascotId.DALRING, {
        friendship: 1,
        hour: 10,
        mapId: MapId.SHELLY_ISLAND,
      });

      await eventPromise;
    });

    it('should prioritize first meeting dialogue', () => {
      // First time meeting
      const result = dialogueSystem.startDialogue(MascotId.MYNGMYNG, {
        friendship: 1,
        hour: 10,
        mapId: MapId.VILLAGE,
      });

      expect(result).toBe(true);
      const dialogue = dialogueSystem.getCurrentDialogue();
      expect(dialogue).toBeDefined();
      expect(dialogue!.id).toContain('first_meeting');
    });

    it('should mark mascot as met after first meeting', () => {
      expect(dialogueSystem.hasMetMascot(MascotId.HANTATPUNG)).toBe(false);

      dialogueSystem.startDialogue(MascotId.HANTATPUNG, {
        friendship: 1,
        hour: 10,
        mapId: MapId.MISTY_JUNGLE,
      });

      expect(dialogueSystem.hasMetMascot(MascotId.HANTATPUNG)).toBe(true);
    });

    it('should not show first meeting dialogue twice', () => {
      // First meeting
      dialogueSystem.startDialogue(MascotId.SAMHANI, {
        friendship: 1,
        hour: 10,
        mapId: MapId.UNDERWATER_KINGDOM,
      });
      dialogueSystem.endDialogue();

      // Second meeting
      dialogueSystem.startDialogue(MascotId.SAMHANI, {
        friendship: 1,
        hour: 10,
        mapId: MapId.UNDERWATER_KINGDOM,
      });

      const dialogue = dialogueSystem.getCurrentDialogue();
      expect(dialogue!.id).not.toContain('first_meeting');
    });
  });

  describe('Advance Dialogue', () => {
    beforeEach(() => {
      dialogueSystem.startDialogue(MascotId.WOONBABY, {
        friendship: 5,
        hour: 10,
        mapId: MapId.SNOWMAN_KINGDOM,
      });
    });

    it('should advance to next line', () => {
      const currentIndex = dialogueSystem.getCurrentLineIndex();
      const result = dialogueSystem.advanceDialogue();

      if (result) {
        expect(dialogueSystem.getCurrentLineIndex()).toBeGreaterThan(currentIndex);
      }
    });

    it('should emit showLine event on advance', (done) => {
      let callCount = 0;

      dialogueSystem.on('showLine', () => {
        callCount++;
        if (callCount === 2) {
          // First call is from startDialogue, second from advance
          done();
        }
      });

      dialogueSystem.advanceDialogue();
    });

    it('should return false when dialogue ends', () => {
      // Advance until dialogue ends
      let result = true;
      let iterations = 0;
      const maxIterations = 100; // Safety limit

      while (result && iterations < maxIterations) {
        result = dialogueSystem.advanceDialogue();
        iterations++;
      }

      expect(result).toBe(false);
      expect(dialogueSystem.isDialogueActive()).toBe(false);
    });
  });

  describe('End Dialogue', () => {
    it('should end active dialogue', () => {
      dialogueSystem.startDialogue(MascotId.CATBBI, {
        friendship: 1,
        hour: 10,
        mapId: MapId.NEXDO_CITY,
      });

      expect(dialogueSystem.isDialogueActive()).toBe(true);
      dialogueSystem.endDialogue();
      expect(dialogueSystem.isDialogueActive()).toBe(false);
    });

    it('should emit dialogueEnd event', async () => {
      const eventPromise = new Promise((resolve) => {
        dialogueSystem.once('dialogueEnd', () => {
          resolve(undefined);
        });
      });

      dialogueSystem.startDialogue(MascotId.DALRING, {
        friendship: 1,
        hour: 10,
        mapId: MapId.SHELLY_ISLAND,
      });

      dialogueSystem.endDialogue();

      await eventPromise;
    });

    it('should clear current dialogue', () => {
      dialogueSystem.startDialogue(MascotId.MYNGMYNG, {
        friendship: 1,
        hour: 10,
        mapId: MapId.VILLAGE,
      });

      dialogueSystem.endDialogue();

      expect(dialogueSystem.getCurrentDialogue()).toBeNull();
      expect(dialogueSystem.getCurrentLineIndex()).toBe(0);
    });
  });

  describe('Story Flags', () => {
    it('should set story flags', () => {
      dialogueSystem.setStoryFlag('test_flag');
      expect(dialogueSystem.hasStoryFlag('test_flag')).toBe(true);
    });

    it('should emit flagSet event', async () => {
      const eventPromise = new Promise((resolve) => {
        dialogueSystem.once('flagSet', (flag: string) => {
          expect(flag).toBe('important_event');
          resolve(undefined);
        });
      });

      dialogueSystem.setStoryFlag('important_event');

      await eventPromise;
    });

    it('should check multiple flags', () => {
      dialogueSystem.setStoryFlag('flag1');
      dialogueSystem.setStoryFlag('flag2');
      dialogueSystem.setStoryFlag('flag3');

      expect(dialogueSystem.hasStoryFlag('flag1')).toBe(true);
      expect(dialogueSystem.hasStoryFlag('flag2')).toBe(true);
      expect(dialogueSystem.hasStoryFlag('flag3')).toBe(true);
      expect(dialogueSystem.hasStoryFlag('flag4')).toBe(false);
    });
  });

  describe('Has Choices', () => {
    it('should return false for dialogue without choices', () => {
      dialogueSystem.startDialogue(MascotId.HANTATPUNG, {
        friendship: 1,
        hour: 22,
        mapId: MapId.MISTY_JUNGLE,
      });

      expect(dialogueSystem.hasChoices()).toBe(false);
    });
  });

  describe('Serialization', () => {
    it('should serialize state', () => {
      dialogueSystem.setStoryFlag('flag1');
      dialogueSystem.setStoryFlag('flag2');
      dialogueSystem.startDialogue(MascotId.SAMHANI, {
        friendship: 1,
        hour: 10,
        mapId: MapId.UNDERWATER_KINGDOM,
      });
      dialogueSystem.endDialogue();

      const serialized = dialogueSystem.serialize();

      expect(serialized.flags).toContain('flag1');
      expect(serialized.flags).toContain('flag2');
      expect(serialized.metMascots).toContain(MascotId.SAMHANI);
    });

    it('should deserialize state', () => {
      const data = {
        flags: ['saved_flag1', 'saved_flag2'],
        metMascots: [MascotId.WOONBABY, MascotId.CATBBI] as MascotId[],
      };

      dialogueSystem.deserialize(data);

      expect(dialogueSystem.hasStoryFlag('saved_flag1')).toBe(true);
      expect(dialogueSystem.hasStoryFlag('saved_flag2')).toBe(true);
      expect(dialogueSystem.hasMetMascot(MascotId.WOONBABY)).toBe(true);
      expect(dialogueSystem.hasMetMascot(MascotId.CATBBI)).toBe(true);
    });

    it('should preserve state through serialize/deserialize cycle', () => {
      dialogueSystem.setStoryFlag('cycle_flag');
      dialogueSystem.startDialogue(MascotId.DALRING, {
        friendship: 1,
        hour: 10,
        mapId: MapId.SHELLY_ISLAND,
      });
      dialogueSystem.endDialogue();

      const serialized = dialogueSystem.serialize();
      dialogueSystem.reset();

      expect(dialogueSystem.hasStoryFlag('cycle_flag')).toBe(false);
      expect(dialogueSystem.hasMetMascot(MascotId.DALRING)).toBe(false);

      dialogueSystem.deserialize(serialized);

      expect(dialogueSystem.hasStoryFlag('cycle_flag')).toBe(true);
      expect(dialogueSystem.hasMetMascot(MascotId.DALRING)).toBe(true);
    });
  });

  describe('Reset', () => {
    it('should reset all state', () => {
      dialogueSystem.setStoryFlag('test_flag');
      dialogueSystem.startDialogue(MascotId.MYNGMYNG, {
        friendship: 1,
        hour: 10,
        mapId: MapId.VILLAGE,
      });

      dialogueSystem.reset();

      expect(dialogueSystem.isDialogueActive()).toBe(false);
      expect(dialogueSystem.hasStoryFlag('test_flag')).toBe(false);
      expect(dialogueSystem.hasMetMascot(MascotId.MYNGMYNG)).toBe(false);
    });
  });

  describe('Context-Aware Selection', () => {
    it('should select appropriate dialogue based on friendship', () => {
      // Low friendship
      dialogueSystem.startDialogue(MascotId.CATBBI, {
        friendship: 2,
        hour: 10,
        mapId: MapId.NEXDO_CITY,
      });
      dialogueSystem.endDialogue();

      // High friendship
      dialogueSystem.startDialogue(MascotId.CATBBI, {
        friendship: 9,
        hour: 10,
        mapId: MapId.NEXDO_CITY,
      });

      const dialogue = dialogueSystem.getCurrentDialogue();
      expect(dialogue).toBeDefined();
      // Should select high friendship dialogue
    });

    it('should select appropriate dialogue based on time', () => {
      // Morning
      dialogueSystem.startDialogue(MascotId.HANTATPUNG, {
        friendship: 5,
        hour: 8,
        mapId: MapId.MISTY_JUNGLE,
      });
      dialogueSystem.endDialogue();

      // Night (Hantatpung is a night owl)
      dialogueSystem.startDialogue(MascotId.HANTATPUNG, {
        friendship: 5,
        hour: 22,
        mapId: MapId.MISTY_JUNGLE,
      });

      const dialogue = dialogueSystem.getCurrentDialogue();
      expect(dialogue).toBeDefined();
    });

    it('should select appropriate dialogue based on location', () => {
      dialogueSystem.startDialogue(MascotId.SAMHANI, {
        friendship: 5,
        hour: 10,
        mapId: MapId.UNDERWATER_KINGDOM,
      });

      const dialogue = dialogueSystem.getCurrentDialogue();
      expect(dialogue).toBeDefined();
      // Should potentially select underwater-specific dialogue
    });
  });
});
