import { describe, it, expect } from 'vitest';
import {
  FlashbackType,
  FLASHBACKS,
  getFlashback,
  hasFlashback,
  getAllFlashbackIds,
  getFlashbackById,
} from '../../data/flashbacks';
import { FragmentId } from '../../data/memoryFragments';
import { CutsceneStepType } from '../../systems/CutsceneSystem';

describe('Flashbacks Data', () => {
  describe('FLASHBACKS registry', () => {
    it('should have exactly 3 flashbacks', () => {
      const flashbackIds = Object.keys(FLASHBACKS);
      expect(flashbackIds).toHaveLength(3);
    });

    it('should have flashbacks for fragments 8, 11, and 12', () => {
      expect(FLASHBACKS[8]).toBeDefined();
      expect(FLASHBACKS[11]).toBeDefined();
      expect(FLASHBACKS[12]).toBeDefined();
    });

    it('should not have flashbacks for other fragments', () => {
      expect(FLASHBACKS[1]).toBeUndefined();
      expect(FLASHBACKS[2]).toBeUndefined();
      expect(FLASHBACKS[9]).toBeUndefined();
    });
  });

  describe('Flashback 8 - The Perfect Harmony', () => {
    const flashback = FLASHBACKS[8];

    it('should have correct metadata', () => {
      expect(flashback.id).toBe('flashback_8');
      expect(flashback.fragmentId).toBe(8);
      expect(flashback.title).toBe('The Perfect Harmony');
      expect(flashback.type).toBe(FlashbackType.FLASHBACK);
    });

    it('should be skippable', () => {
      expect(flashback.skippable).toBe(true);
    });

    it('should have steps array', () => {
      expect(Array.isArray(flashback.steps)).toBe(true);
      expect(flashback.steps.length).toBeGreaterThan(0);
    });

    it('should start with fade out', () => {
      const firstStep = flashback.steps[0];
      expect(firstStep.type).toBe(CutsceneStepType.FADE);
    });

    it('should contain dialogue for all 6 mascots', () => {
      const dialogueSteps = flashback.steps.filter(
        (s) => s.type === CutsceneStepType.DIALOGUE
      );
      const speakers = new Set(
        dialogueSteps
          .filter((s) => 'speaker' in s && s.speaker)
          .map((s) => (s as any).speaker)
      );

      expect(speakers.has('Catbbi')).toBe(true);
      expect(speakers.has('Dalring')).toBe(true);
      expect(speakers.has('Myngmyng')).toBe(true);
      expect(speakers.has('Hantatpung')).toBe(true);
      expect(speakers.has('Samhani')).toBe(true);
      expect(speakers.has('Woonbaby')).toBe(true);
    });

    it('should set flashback_8_viewed flag at end', () => {
      const setFlagSteps = flashback.steps.filter(
        (s) => s.type === CutsceneStepType.SET_FLAG
      );
      const viewedFlag = setFlagSteps.find(
        (s) => 'flag' in s && s.flag === 'flashback_8_viewed'
      );
      expect(viewedFlag).toBeDefined();
    });
  });

  describe('Flashback 11 - The Fracture', () => {
    const flashback = FLASHBACKS[11];

    it('should have correct metadata', () => {
      expect(flashback.id).toBe('flashback_11');
      expect(flashback.fragmentId).toBe(11);
      expect(flashback.title).toBe('The Fracture');
      expect(flashback.type).toBe(FlashbackType.FLASHBACK);
    });

    it('should be skippable', () => {
      expect(flashback.skippable).toBe(true);
    });

    it('should contain camera shake effects', () => {
      const shakeSteps = flashback.steps.filter(
        (s) => s.type === CutsceneStepType.SHAKE_CAMERA
      );
      expect(shakeSteps.length).toBeGreaterThan(0);
    });

    it('should set guardian_sacrifice_known flag', () => {
      const setFlagSteps = flashback.steps.filter(
        (s) => s.type === CutsceneStepType.SET_FLAG
      );
      const sacrificeFlag = setFlagSteps.find(
        (s) => 'flag' in s && s.flag === 'guardian_sacrifice_known'
      );
      expect(sacrificeFlag).toBeDefined();
    });

    it('should contain narration about the guardians saving the world', () => {
      const dialogueSteps = flashback.steps.filter(
        (s) => s.type === CutsceneStepType.DIALOGUE && 'text' in s
      );
      // Look for key story elements in the flashback
      const allText = dialogueSteps.map((s) => (s as any).text.toLowerCase()).join(' ');
      expect(allText).toContain('darkness');
      expect(allText).toContain('world');
    });
  });

  describe('Flashback 12 - The Choice', () => {
    const flashback = FLASHBACKS[12];

    it('should have correct metadata', () => {
      expect(flashback.id).toBe('flashback_12');
      expect(flashback.fragmentId).toBe(12);
      expect(flashback.title).toBe('The Choice');
      expect(flashback.type).toBe(FlashbackType.FLASHBACK);
    });

    it('should NOT be skippable (final flashback)', () => {
      expect(flashback.skippable).toBe(false);
    });

    it('should contain a player choice', () => {
      const choiceSteps = flashback.steps.filter(
        (s) => s.type === CutsceneStepType.CHOICE
      );
      expect(choiceSteps.length).toBeGreaterThan(0);
    });

    it('should have two ending options', () => {
      const choiceStep = flashback.steps.find(
        (s) => s.type === CutsceneStepType.CHOICE
      ) as any;
      expect(choiceStep).toBeDefined();
      expect(choiceStep.choices).toHaveLength(2);
    });

    it('should have restore_guardians and stay_mortal choices', () => {
      const choiceStep = flashback.steps.find(
        (s) => s.type === CutsceneStepType.CHOICE
      ) as any;
      const choiceIds = choiceStep.choices.map((c: any) => c.id);
      expect(choiceIds).toContain('restore_guardians');
      expect(choiceIds).toContain('stay_mortal');
    });

    it('should set game_completed flag in both endings', () => {
      const setFlagSteps = flashback.steps.filter(
        (s) => s.type === CutsceneStepType.SET_FLAG && 'flag' in s
      );
      const completedFlags = setFlagSteps.filter(
        (s) => (s as any).flag === 'game_completed'
      );
      // Should be set in both guardian and mortal endings
      expect(completedFlags.length).toBeGreaterThanOrEqual(2);
    });

    it('should set unique ending achievement flags', () => {
      const setFlagSteps = flashback.steps.filter(
        (s) => s.type === CutsceneStepType.SET_FLAG && 'flag' in s
      );
      const flagNames = setFlagSteps.map((s) => (s as any).flag);
      expect(flagNames).toContain('guardian_ending_achieved');
      expect(flagNames).toContain('mortal_ending_achieved');
    });
  });

  describe('getFlashback', () => {
    it('should return flashback for valid fragment ID', () => {
      const flashback = getFlashback(8);
      expect(flashback).toBeDefined();
      expect(flashback?.fragmentId).toBe(8);
    });

    it('should return undefined for fragment without flashback', () => {
      const flashback = getFlashback(1);
      expect(flashback).toBeUndefined();
    });

    it('should return undefined for invalid fragment ID', () => {
      const flashback = getFlashback(99 as FragmentId);
      expect(flashback).toBeUndefined();
    });
  });

  describe('hasFlashback', () => {
    it('should return true for fragments with flashbacks', () => {
      expect(hasFlashback(8)).toBe(true);
      expect(hasFlashback(11)).toBe(true);
      expect(hasFlashback(12)).toBe(true);
    });

    it('should return false for fragments without flashbacks', () => {
      expect(hasFlashback(1)).toBe(false);
      expect(hasFlashback(2)).toBe(false);
      expect(hasFlashback(9)).toBe(false);
      expect(hasFlashback(10)).toBe(false);
    });
  });

  describe('getAllFlashbackIds', () => {
    it('should return array of fragment IDs with flashbacks', () => {
      const ids = getAllFlashbackIds();
      expect(ids).toHaveLength(3);
      expect(ids).toContain(8);
      expect(ids).toContain(11);
      expect(ids).toContain(12);
    });
  });

  describe('getFlashbackById', () => {
    it('should return flashback by string ID', () => {
      const flashback = getFlashbackById('flashback_8');
      expect(flashback).toBeDefined();
      expect(flashback?.title).toBe('The Perfect Harmony');
    });

    it('should return undefined for invalid ID', () => {
      const flashback = getFlashbackById('nonexistent');
      expect(flashback).toBeUndefined();
    });
  });

  describe('Flashback step structure', () => {
    it('should have valid step types in all flashbacks', () => {
      const validTypes = Object.values(CutsceneStepType);

      for (const flashback of Object.values(FLASHBACKS)) {
        for (const step of flashback.steps) {
          expect(validTypes).toContain(step.type);
        }
      }
    });

    it('should have required properties for dialogue steps', () => {
      for (const flashback of Object.values(FLASHBACKS)) {
        const dialogueSteps = flashback.steps.filter(
          (s) => s.type === CutsceneStepType.DIALOGUE
        );

        for (const step of dialogueSteps) {
          const dialogueStep = step as any;
          expect(typeof dialogueStep.speaker).toBe('string');
          expect(typeof dialogueStep.text).toBe('string');
        }
      }
    });

    it('should have duration for fade steps', () => {
      for (const flashback of Object.values(FLASHBACKS)) {
        const fadeSteps = flashback.steps.filter(
          (s) => s.type === CutsceneStepType.FADE
        );

        for (const step of fadeSteps) {
          const fadeStep = step as any;
          expect(typeof fadeStep.duration).toBe('number');
          expect(fadeStep.duration).toBeGreaterThan(0);
          expect(['in', 'out']).toContain(fadeStep.direction);
        }
      }
    });

    it('should have duration for wait steps', () => {
      for (const flashback of Object.values(FLASHBACKS)) {
        const waitSteps = flashback.steps.filter(
          (s) => s.type === CutsceneStepType.WAIT
        );

        for (const step of waitSteps) {
          const waitStep = step as any;
          expect(typeof waitStep.duration).toBe('number');
          expect(waitStep.duration).toBeGreaterThan(0);
        }
      }
    });
  });

  describe('Story continuity', () => {
    it('should follow chronological order (8 → 11 → 12)', () => {
      // Flashback 8 introduces the Guardians
      const fb8 = FLASHBACKS[8];
      const fb8Dialogue = fb8.steps
        .filter((s) => s.type === CutsceneStepType.DIALOGUE)
        .map((s) => (s as any).text)
        .join(' ');
      expect(fb8Dialogue.toLowerCase()).toContain('guardian');

      // Flashback 11 shows the sacrifice
      const fb11 = FLASHBACKS[11];
      const fb11Dialogue = fb11.steps
        .filter((s) => s.type === CutsceneStepType.DIALOGUE)
        .map((s) => (s as any).text)
        .join(' ');
      expect(fb11Dialogue.toLowerCase()).toContain('darkness');

      // Flashback 12 presents the final choice
      const fb12 = FLASHBACKS[12];
      const hasChoice = fb12.steps.some(
        (s) => s.type === CutsceneStepType.CHOICE
      );
      expect(hasChoice).toBe(true);
    });

    it('should reference all 6 mascots as Guardians', () => {
      const allDialogue = Object.values(FLASHBACKS)
        .flatMap((fb) => fb.steps)
        .filter((s) => s.type === CutsceneStepType.DIALOGUE)
        .map((s) => (s as any).speaker || '')
        .filter((s) => s);

      const mascotNames = ['Catbbi', 'Dalring', 'Myngmyng', 'Hantatpung', 'Samhani', 'Woonbaby'];

      for (const name of mascotNames) {
        expect(allDialogue).toContain(name);
      }
    });
  });
});
