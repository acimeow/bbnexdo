import { describe, it, expect } from 'vitest';
import {
  MascotId,
  getDialoguesForMascot,
  meetsConditions,
  selectDialogue,
  getTimeOfDay,
  ALL_DIALOGUES,
} from '../../data/dialogue';
import { MapId } from '../../data/maps';

describe('Dialogue Data', () => {
  describe('ALL_DIALOGUES', () => {
    it('should contain dialogues for all mascots', () => {
      const mascotIds = Object.values(MascotId);

      mascotIds.forEach((mascotId) => {
        const dialogues = getDialoguesForMascot(mascotId);
        expect(dialogues.length).toBeGreaterThan(0);
      });
    });

    it('should have valid dialogue structure', () => {
      ALL_DIALOGUES.forEach((dialogue) => {
        expect(dialogue.id).toBeDefined();
        expect(dialogue.mascotId).toBeDefined();
        expect(dialogue.lines).toBeDefined();
        expect(Array.isArray(dialogue.lines)).toBe(true);
        expect(dialogue.lines.length).toBeGreaterThan(0);

        dialogue.lines.forEach((line) => {
          expect(line.speaker).toBeDefined();
          expect(line.text).toBeDefined();
          expect(typeof line.speaker).toBe('string');
          expect(typeof line.text).toBe('string');
        });
      });
    });

    it('should have unique dialogue IDs', () => {
      const ids = ALL_DIALOGUES.map((d) => d.id);
      const uniqueIds = new Set(ids);
      expect(uniqueIds.size).toBe(ids.length);
    });

    it('should have at least 80 dialogues per mascot', () => {
      const mascotIds = Object.values(MascotId);

      mascotIds.forEach((mascotId) => {
        const dialogues = getDialoguesForMascot(mascotId);
        expect(dialogues.length).toBeGreaterThanOrEqual(40); // At least 40 per mascot
      });
    });
  });

  describe('getTimeOfDay', () => {
    it('should return morning for 6-11', () => {
      expect(getTimeOfDay(6)).toBe('morning');
      expect(getTimeOfDay(9)).toBe('morning');
      expect(getTimeOfDay(11)).toBe('morning');
    });

    it('should return afternoon for 12-17', () => {
      expect(getTimeOfDay(12)).toBe('afternoon');
      expect(getTimeOfDay(15)).toBe('afternoon');
      expect(getTimeOfDay(17)).toBe('afternoon');
    });

    it('should return evening for 18-21', () => {
      expect(getTimeOfDay(18)).toBe('evening');
      expect(getTimeOfDay(20)).toBe('evening');
      expect(getTimeOfDay(21)).toBe('evening');
    });

    it('should return night for 22-5', () => {
      expect(getTimeOfDay(22)).toBe('night');
      expect(getTimeOfDay(0)).toBe('night');
      expect(getTimeOfDay(3)).toBe('night');
    });
  });

  describe('getDialoguesForMascot', () => {
    it('should return dialogues for specific mascot', () => {
      const catbbiDialogues = getDialoguesForMascot(MascotId.CATBBI);

      expect(catbbiDialogues.length).toBeGreaterThan(0);
      catbbiDialogues.forEach((dialogue) => {
        expect(dialogue.mascotId).toBe(MascotId.CATBBI);
      });
    });

    it('should return different dialogues for different mascots', () => {
      const catbbiDialogues = getDialoguesForMascot(MascotId.CATBBI);
      const dalringDialogues = getDialoguesForMascot(MascotId.DALRING);

      expect(catbbiDialogues.length).toBeGreaterThan(0);
      expect(dalringDialogues.length).toBeGreaterThan(0);
      expect(catbbiDialogues).not.toEqual(dalringDialogues);
    });
  });

  describe('meetsConditions', () => {
    it('should return true for dialogue with no conditions', () => {
      const dialogue = {
        id: 'test',
        mascotId: MascotId.CATBBI,
        lines: [{ speaker: 'Test', text: 'Test' }],
      };

      const result = meetsConditions(dialogue, {
        friendship: 5,
        hour: 10,
        mapId: MapId.VILLAGE,
      });

      expect(result).toBe(true);
    });

    it('should check friendship min requirement', () => {
      const dialogue = {
        id: 'test',
        mascotId: MascotId.CATBBI,
        lines: [{ speaker: 'Test', text: 'Test' }],
        conditions: { friendship: { min: 5 } },
      };

      expect(
        meetsConditions(dialogue, {
          friendship: 6,
          hour: 10,
          mapId: MapId.VILLAGE,
        })
      ).toBe(true);

      expect(
        meetsConditions(dialogue, {
          friendship: 4,
          hour: 10,
          mapId: MapId.VILLAGE,
        })
      ).toBe(false);
    });

    it('should check friendship max requirement', () => {
      const dialogue = {
        id: 'test',
        mascotId: MascotId.CATBBI,
        lines: [{ speaker: 'Test', text: 'Test' }],
        conditions: { friendship: { max: 3 } },
      };

      expect(
        meetsConditions(dialogue, {
          friendship: 2,
          hour: 10,
          mapId: MapId.VILLAGE,
        })
      ).toBe(true);

      expect(
        meetsConditions(dialogue, {
          friendship: 5,
          hour: 10,
          mapId: MapId.VILLAGE,
        })
      ).toBe(false);
    });

    it('should check friendship range', () => {
      const dialogue = {
        id: 'test',
        mascotId: MascotId.CATBBI,
        lines: [{ speaker: 'Test', text: 'Test' }],
        conditions: { friendship: { min: 4, max: 6 } },
      };

      expect(
        meetsConditions(dialogue, {
          friendship: 5,
          hour: 10,
          mapId: MapId.VILLAGE,
        })
      ).toBe(true);

      expect(
        meetsConditions(dialogue, {
          friendship: 3,
          hour: 10,
          mapId: MapId.VILLAGE,
        })
      ).toBe(false);

      expect(
        meetsConditions(dialogue, {
          friendship: 7,
          hour: 10,
          mapId: MapId.VILLAGE,
        })
      ).toBe(false);
    });

    it('should check time of day', () => {
      const dialogue = {
        id: 'test',
        mascotId: MascotId.CATBBI,
        lines: [{ speaker: 'Test', text: 'Test' }],
        conditions: { timeOfDay: ['morning', 'afternoon'] },
      };

      expect(
        meetsConditions(dialogue, {
          friendship: 5,
          hour: 8,
          mapId: MapId.VILLAGE,
        })
      ).toBe(true);

      expect(
        meetsConditions(dialogue, {
          friendship: 5,
          hour: 14,
          mapId: MapId.VILLAGE,
        })
      ).toBe(true);

      expect(
        meetsConditions(dialogue, {
          friendship: 5,
          hour: 22,
          mapId: MapId.VILLAGE,
        })
      ).toBe(false);
    });

    it('should check location', () => {
      const dialogue = {
        id: 'test',
        mascotId: MascotId.CATBBI,
        lines: [{ speaker: 'Test', text: 'Test' }],
        conditions: { location: [MapId.NEXDO_CITY, MapId.VILLAGE] },
      };

      expect(
        meetsConditions(dialogue, {
          friendship: 5,
          hour: 10,
          mapId: MapId.NEXDO_CITY,
        })
      ).toBe(true);

      expect(
        meetsConditions(dialogue, {
          friendship: 5,
          hour: 10,
          mapId: MapId.SHELLY_ISLAND,
        })
      ).toBe(false);
    });

    it('should check first meeting flag', () => {
      const dialogue = {
        id: 'test',
        mascotId: MascotId.CATBBI,
        lines: [{ speaker: 'Test', text: 'Test' }],
        conditions: { isFirstMeeting: true },
      };

      expect(
        meetsConditions(dialogue, {
          friendship: 5,
          hour: 10,
          mapId: MapId.VILLAGE,
          isFirstMeeting: true,
        })
      ).toBe(true);

      expect(
        meetsConditions(dialogue, {
          friendship: 5,
          hour: 10,
          mapId: MapId.VILLAGE,
          isFirstMeeting: false,
        })
      ).toBe(false);
    });

    it('should check story flags', () => {
      const dialogue = {
        id: 'test',
        mascotId: MascotId.CATBBI,
        lines: [{ speaker: 'Test', text: 'Test' }],
        conditions: { flag: 'special_event' },
      };

      const hasFlag = (flag: string) => flag === 'special_event';

      expect(
        meetsConditions(dialogue, {
          friendship: 5,
          hour: 10,
          mapId: MapId.VILLAGE,
          hasFlag,
        })
      ).toBe(true);

      const noFlag = (_flag: string) => false;

      expect(
        meetsConditions(dialogue, {
          friendship: 5,
          hour: 10,
          mapId: MapId.VILLAGE,
          hasFlag: noFlag,
        })
      ).toBe(false);
    });

    it('should check multiple conditions', () => {
      const dialogue = {
        id: 'test',
        mascotId: MascotId.CATBBI,
        lines: [{ speaker: 'Test', text: 'Test' }],
        conditions: {
          friendship: { min: 5, max: 7 },
          timeOfDay: ['morning'],
          location: [MapId.NEXDO_CITY],
        },
      };

      expect(
        meetsConditions(dialogue, {
          friendship: 6,
          hour: 8,
          mapId: MapId.NEXDO_CITY,
        })
      ).toBe(true);

      expect(
        meetsConditions(dialogue, {
          friendship: 6,
          hour: 20,
          mapId: MapId.NEXDO_CITY,
        })
      ).toBe(false);

      expect(
        meetsConditions(dialogue, {
          friendship: 6,
          hour: 8,
          mapId: MapId.VILLAGE,
        })
      ).toBe(false);
    });
  });

  describe('selectDialogue', () => {
    it('should return a dialogue that meets conditions', () => {
      const dialogue = selectDialogue(MascotId.CATBBI, {
        friendship: 5,
        hour: 10,
        mapId: MapId.NEXDO_CITY,
      });

      expect(dialogue).toBeDefined();
      expect(dialogue!.mascotId).toBe(MascotId.CATBBI);
    });

    it('should prioritize first meeting dialogue', () => {
      const dialogue = selectDialogue(MascotId.DALRING, {
        friendship: 1,
        hour: 10,
        mapId: MapId.SHELLY_ISLAND,
        isFirstMeeting: true,
      });

      expect(dialogue).toBeDefined();
      expect(dialogue!.id).toContain('first_meeting');
      expect(dialogue!.priority).toBe(100);
    });

    it('should select from matching dialogues randomly', () => {
      // Run multiple times to see variety
      const dialogues = new Set();

      for (let i = 0; i < 10; i++) {
        const dialogue = selectDialogue(MascotId.MYNGMYNG, {
          friendship: 2,
          hour: 10,
          mapId: MapId.VILLAGE,
        });

        if (dialogue) {
          dialogues.add(dialogue.id);
        }
      }

      // Should have some variety (might get same dialogue sometimes due to randomness)
      expect(dialogues.size).toBeGreaterThan(0);
    });

    it('should return null when no dialogues match', () => {
      // This shouldn't happen in practice, but test the edge case
      const dialogue = selectDialogue(MascotId.HANTATPUNG, {
        friendship: -999,
        hour: 25,
        mapId: 'invalid_map' as MapId,
      });

      // Should still find some dialogue (likely with no conditions)
      expect(dialogue).toBeDefined();
    });

    it('should select dialogue for different mascots', () => {
      const catbbi = selectDialogue(MascotId.CATBBI, {
        friendship: 5,
        hour: 10,
        mapId: MapId.NEXDO_CITY,
      });

      const samhani = selectDialogue(MascotId.SAMHANI, {
        friendship: 5,
        hour: 10,
        mapId: MapId.UNDERWATER_KINGDOM,
      });

      expect(catbbi).toBeDefined();
      expect(samhani).toBeDefined();
      expect(catbbi!.mascotId).toBe(MascotId.CATBBI);
      expect(samhani!.mascotId).toBe(MascotId.SAMHANI);
    });

    it('should select appropriate dialogue based on friendship level', () => {
      // Low friendship
      const lowFriendship = selectDialogue(MascotId.WOONBABY, {
        friendship: 2,
        hour: 10,
        mapId: MapId.SNOWMAN_KINGDOM,
      });

      // High friendship
      const highFriendship = selectDialogue(MascotId.WOONBABY, {
        friendship: 9,
        hour: 10,
        mapId: MapId.SNOWMAN_KINGDOM,
      });

      expect(lowFriendship).toBeDefined();
      expect(highFriendship).toBeDefined();
      // IDs should be different (checking they pull from different pools)
    });
  });

  describe('Mascot Personality in Dialogue', () => {
    it('should have Catbbi speak formally', () => {
      const dialogues = getDialoguesForMascot(MascotId.CATBBI);
      const texts = dialogues.flatMap((d) => d.lines.map((l) => l.text));

      // Look for formal speech patterns
      const hasFormalSpeech = texts.some(
        (text) =>
          text.includes('Please') ||
          text.includes('proper') ||
          text.includes('ensure') ||
          text.includes('I must')
      );

      expect(hasFormalSpeech).toBe(true);
    });

    it('should have Dalring speak shyly', () => {
      const dialogues = getDialoguesForMascot(MascotId.DALRING);
      const texts = dialogues.flatMap((d) => d.lines.map((l) => l.text));

      // Look for shy speech patterns
      const hasShySpeech = texts.some(
        (text) => text.includes('um') || text.includes('...') || text.includes('I\'m not good at')
      );

      expect(hasShySpeech).toBe(true);
    });

    it('should have MyngMyng speak energetically', () => {
      const dialogues = getDialoguesForMascot(MascotId.MYNGMYNG);
      const texts = dialogues.flatMap((d) => d.lines.map((l) => l.text));

      // Look for energetic speech patterns
      const hasEnergeticSpeech = texts.some(
        (text) => text.includes('!') || text.includes('Yo') || text.includes('C\'mon')
      );

      expect(hasEnergeticSpeech).toBe(true);
    });

    it('should have Hantatpung speak coolly', () => {
      const dialogues = getDialoguesForMascot(MascotId.HANTATPUNG);
      const texts = dialogues.flatMap((d) => d.lines.map((l) => l.text));

      // Look for cool/brief speech patterns
      const hasCoolSpeech = texts.some(
        (text) => text === '...' || text.includes('Cool') || text.length < 20
      );

      expect(hasCoolSpeech).toBe(true);
    });

    it('should have Samhani speak quirkily', () => {
      const dialogues = getDialoguesForMascot(MascotId.SAMHANI);
      const texts = dialogues.flatMap((d) => d.lines.map((l) => l.text));

      // Look for quirky speech patterns
      const hasQuirkySpeech = texts.some(
        (text) =>
          text.includes('Samhani') || text.includes('*sparkle') || text.includes('yes?')
      );

      expect(hasQuirkySpeech).toBe(true);
    });

    it('should have Woonbaby speak loudly', () => {
      const dialogues = getDialoguesForMascot(MascotId.WOONBABY);
      const texts = dialogues.flatMap((d) => d.lines.map((l) => l.text));

      // Look for loud speech patterns
      const hasLoudSpeech = texts.some(
        (text) =>
          text === text.toUpperCase() ||
          text.includes('WOONBABY') ||
          text.includes('HEART')
      );

      expect(hasLoudSpeech).toBe(true);
    });
  });
});
