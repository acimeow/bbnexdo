import { describe, it, expect } from 'vitest';
import {
  HANGOUT_DIALOGUE,
  HangoutCommentType,
  getHangoutComment,
  getAllHangoutComments,
  getMascotDialogueCount,
} from '../../data/hangoutDialogue';
import { MascotId } from '../../data/mascots';

describe('hangoutDialogue data', () => {
  describe('HANGOUT_DIALOGUE structure', () => {
    it('should have dialogue for all mascots', () => {
      for (const mascotId of Object.values(MascotId)) {
        expect(HANGOUT_DIALOGUE[mascotId]).toBeDefined();
      }
    });

    it('should have all comment types for each mascot', () => {
      for (const mascotId of Object.values(MascotId)) {
        for (const commentType of Object.values(HangoutCommentType)) {
          expect(HANGOUT_DIALOGUE[mascotId][commentType]).toBeDefined();
          expect(Array.isArray(HANGOUT_DIALOGUE[mascotId][commentType])).toBe(true);
          expect(HANGOUT_DIALOGUE[mascotId][commentType].length).toBeGreaterThan(0);
        }
      }
    });

    it('should have at least 5 lines for each activity type', () => {
      const activityTypes = [
        HangoutCommentType.FARMING,
        HangoutCommentType.MINING,
        HangoutCommentType.FISHING,
        HangoutCommentType.EXPLORING,
        HangoutCommentType.EATING,
        HangoutCommentType.TALKING,
      ];

      for (const mascotId of Object.values(MascotId)) {
        for (const activityType of activityTypes) {
          expect(HANGOUT_DIALOGUE[mascotId][activityType].length).toBeGreaterThanOrEqual(5);
        }
      }
    });
  });

  describe('Catbbi dialogue', () => {
    it('should have organized and efficient personality in dialogue', () => {
      const startDialogues = HANGOUT_DIALOGUE[MascotId.CATBBI][HangoutCommentType.START];
      const hasOrganizedTheme = startDialogues.some(
        (d) =>
          d.toLowerCase().includes('efficient') ||
          d.toLowerCase().includes('schedule') ||
          d.toLowerCase().includes('properly')
      );
      expect(hasOrganizedTheme).toBe(true);
    });
  });

  describe('Dalring dialogue', () => {
    it('should have shy and donut-loving personality', () => {
      const dialogues = HANGOUT_DIALOGUE[MascotId.DALRING];
      const hasDonutReference = Object.values(dialogues)
        .flat()
        .some((d) => d.toLowerCase().includes('donut'));
      expect(hasDonutReference).toBe(true);

      const hasShyTheme = dialogues[HangoutCommentType.START].some(
        (d) => d.includes('O-oh') || d.includes('nervous') || d.includes('shy')
      );
      expect(hasShyTheme).toBe(true);
    });
  });

  describe('MyngMyng dialogue', () => {
    it('should have outgoing and joking personality', () => {
      const dialogues = HANGOUT_DIALOGUE[MascotId.MYNGMYNG];
      const hasJokes = Object.values(dialogues)
        .flat()
        .some((d) => d.includes('HAHA') || d.includes('joke') || d.includes('Get it?'));
      expect(hasJokes).toBe(true);
    });
  });

  describe('Hantatpung dialogue', () => {
    it('should have mysterious personality', () => {
      const dialogues = HANGOUT_DIALOGUE[MascotId.HANTATPUNG];
      const hasMysteriousTheme = dialogues[HangoutCommentType.START].some(
        (d) =>
          d.toLowerCase().includes('interesting') ||
          d.toLowerCase().includes('sunglasses') ||
          d.includes('...')
      );
      expect(hasMysteriousTheme).toBe(true);
    });
  });

  describe('Samhani dialogue', () => {
    it('should have fish-loving and alien personality', () => {
      const dialogues = HANGOUT_DIALOGUE[MascotId.SAMHANI];
      const hasFishReference = Object.values(dialogues)
        .flat()
        .some((d) => d.toLowerCase().includes('fish'));
      expect(hasFishReference).toBe(true);

      const hasAlienTheme = Object.values(dialogues)
        .flat()
        .some(
          (d) =>
            d.toLowerCase().includes('antenna') ||
            d.toLowerCase().includes('planet') ||
            d.toLowerCase().includes('alien')
        );
      expect(hasAlienTheme).toBe(true);
    });
  });

  describe('Woonbaby dialogue', () => {
    it('should have emotional and enthusiastic personality', () => {
      const dialogues = HANGOUT_DIALOGUE[MascotId.WOONBABY];
      const hasEmotionalTheme = Object.values(dialogues)
        .flat()
        .some(
          (d) =>
            d.includes('!') ||
            d.toLowerCase().includes('happy') ||
            d.toLowerCase().includes('love')
        );
      expect(hasEmotionalTheme).toBe(true);

      // Should have multiple exclamation marks showing enthusiasm
      const startDialogues = dialogues[HangoutCommentType.START];
      const hasExcitedTone = startDialogues.some((d) => (d.match(/!/g) || []).length >= 2);
      expect(hasExcitedTone).toBe(true);
    });
  });

  describe('getHangoutComment', () => {
    it('should return a random comment for valid mascot and type', () => {
      const comment = getHangoutComment(MascotId.CATBBI, HangoutCommentType.START);
      expect(comment).not.toBeNull();
      expect(typeof comment).toBe('string');
    });

    it('should return null for invalid mascot', () => {
      const comment = getHangoutComment('invalid' as MascotId, HangoutCommentType.START);
      expect(comment).toBeNull();
    });

    it('should return a comment from the correct category', () => {
      const comment = getHangoutComment(MascotId.CATBBI, HangoutCommentType.START);
      const validComments = HANGOUT_DIALOGUE[MascotId.CATBBI][HangoutCommentType.START];
      expect(validComments).toContain(comment);
    });
  });

  describe('getAllHangoutComments', () => {
    it('should return all comments for a mascot and type', () => {
      const comments = getAllHangoutComments(MascotId.CATBBI, HangoutCommentType.START);
      expect(comments).toEqual(HANGOUT_DIALOGUE[MascotId.CATBBI][HangoutCommentType.START]);
    });

    it('should return empty array for invalid mascot', () => {
      const comments = getAllHangoutComments('invalid' as MascotId, HangoutCommentType.START);
      expect(comments).toEqual([]);
    });
  });

  describe('getMascotDialogueCount', () => {
    it('should return total dialogue count for each mascot', () => {
      for (const mascotId of Object.values(MascotId)) {
        const count = getMascotDialogueCount(mascotId);
        expect(count).toBeGreaterThanOrEqual(30); // ~30 lines per mascot
      }
    });

    it('should return 0 for invalid mascot', () => {
      const count = getMascotDialogueCount('invalid' as MascotId);
      expect(count).toBe(0);
    });
  });

  describe('HangoutCommentType enum', () => {
    it('should have all required comment types', () => {
      expect(HangoutCommentType.START).toBe('START');
      expect(HangoutCommentType.END_GREAT).toBe('END_GREAT');
      expect(HangoutCommentType.END_GOOD).toBe('END_GOOD');
      expect(HangoutCommentType.END_SHORT).toBe('END_SHORT');
      expect(HangoutCommentType.FARMING).toBe('FARMING');
      expect(HangoutCommentType.MINING).toBe('MINING');
      expect(HangoutCommentType.FISHING).toBe('FISHING');
      expect(HangoutCommentType.EXPLORING).toBe('EXPLORING');
      expect(HangoutCommentType.EATING).toBe('EATING');
      expect(HangoutCommentType.TALKING).toBe('TALKING');
      expect(HangoutCommentType.IDLE).toBe('IDLE');
    });
  });

  describe('dialogue quality', () => {
    it('should not have empty strings in dialogue', () => {
      for (const mascotId of Object.values(MascotId)) {
        for (const commentType of Object.values(HangoutCommentType)) {
          const comments = HANGOUT_DIALOGUE[mascotId][commentType];
          for (const comment of comments) {
            expect(comment.trim().length).toBeGreaterThan(0);
          }
        }
      }
    });

    it('should have unique dialogue lines within each category', () => {
      for (const mascotId of Object.values(MascotId)) {
        for (const commentType of Object.values(HangoutCommentType)) {
          const comments = HANGOUT_DIALOGUE[mascotId][commentType];
          const uniqueComments = new Set(comments);
          expect(uniqueComments.size).toBe(comments.length);
        }
      }
    });
  });
});
