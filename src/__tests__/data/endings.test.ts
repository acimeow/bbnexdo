import { describe, it, expect } from 'vitest';
import {
  EndingId,
  FinalChoiceId,
  FINAL_CHOICE_START,
  FINAL_CHOICE_REQUIREMENTS,
  TRUE_HARMONY_REQUIREMENTS,
  ENDING_A_RETURN_TO_DUTY,
  ENDING_B_STAY_AS_WE_ARE,
  ENDING_C_TRUE_HARMONY,
  ENDINGS,
  getEndingData,
  getAllEndingIds,
  canUnlockTrueHarmony,
  canAccessFinalChoice,
  getFinalChoices,
} from '../../data/endings';
import { CutsceneStepType } from '../../systems/CutsceneSystem';

describe('Endings Data', () => {
  describe('EndingId enum', () => {
    it('should have 3 endings', () => {
      const endingIds = Object.values(EndingId);
      expect(endingIds.length).toBe(3);
    });

    it('should have correct ending IDs', () => {
      expect(EndingId.RETURN_TO_DUTY).toBe('ending_a_return_to_duty');
      expect(EndingId.STAY_AS_WE_ARE).toBe('ending_b_stay_as_we_are');
      expect(EndingId.TRUE_HARMONY).toBe('ending_c_true_harmony');
    });
  });

  describe('FinalChoiceId enum', () => {
    it('should have 3 choice options', () => {
      const choiceIds = Object.values(FinalChoiceId);
      expect(choiceIds.length).toBe(3);
    });

    it('should have correct choice IDs', () => {
      expect(FinalChoiceId.RESTORE_POWERS).toBe('restore_powers');
      expect(FinalChoiceId.STAY_MORTAL).toBe('stay_mortal');
      expect(FinalChoiceId.TRUE_HARMONY).toBe('true_harmony');
    });
  });

  describe('FINAL_CHOICE_REQUIREMENTS', () => {
    it('should require level 8 for all mascots', () => {
      expect(FINAL_CHOICE_REQUIREMENTS.allMascotsLevel).toBe(8);
    });

    it('should require 12 fragments collected', () => {
      expect(FINAL_CHOICE_REQUIREMENTS.fragmentsCollected).toBe(12);
    });

    it('should require ready_for_ending flag', () => {
      expect(FINAL_CHOICE_REQUIREMENTS.requiredFlags).toContain('ready_for_ending');
    });
  });

  describe('TRUE_HARMONY_REQUIREMENTS', () => {
    it('should require level 10 for all mascots', () => {
      expect(TRUE_HARMONY_REQUIREMENTS.allMascotsLevel).toBe(10);
    });

    it('should require 12 fragments collected', () => {
      expect(TRUE_HARMONY_REQUIREMENTS.fragmentsCollected).toBe(12);
    });
  });

  describe('FINAL_CHOICE_START', () => {
    it('should be an array of cutscene steps', () => {
      expect(Array.isArray(FINAL_CHOICE_START)).toBe(true);
      expect(FINAL_CHOICE_START.length).toBeGreaterThan(0);
    });

    it('should start with a fade out', () => {
      const firstStep = FINAL_CHOICE_START[0];
      expect(firstStep.type).toBe(CutsceneStepType.FADE);
    });

    it('should include dialogue from all six mascots', () => {
      const dialogueSteps = FINAL_CHOICE_START.filter(
        step => step.type === CutsceneStepType.DIALOGUE
      );
      expect(dialogueSteps.length).toBeGreaterThan(5);

      // Check that multiple mascots speak
      const speakers = dialogueSteps
        .filter(step => 'speaker' in step)
        .map(step => (step as any).speaker);
      expect(speakers).toContain('Catbbi');
      expect(speakers).toContain('Dalring');
      expect(speakers).toContain('MyngMyng');
    });

    it('should have valid step types', () => {
      FINAL_CHOICE_START.forEach(step => {
        expect(Object.values(CutsceneStepType)).toContain(step.type);
      });
    });
  });

  describe('ENDING_A_RETURN_TO_DUTY', () => {
    it('should have correct ID', () => {
      expect(ENDING_A_RETURN_TO_DUTY.id).toBe(EndingId.RETURN_TO_DUTY);
    });

    it('should have title and subtitle', () => {
      expect(ENDING_A_RETURN_TO_DUTY.title).toBe('Return to Duty');
      expect(ENDING_A_RETURN_TO_DUTY.subtitle).toBe('The Guardians Rise Again');
    });

    it('should have epilogue text', () => {
      expect(ENDING_A_RETURN_TO_DUTY.epilogueText.length).toBeGreaterThan(0);
    });

    it('should have cutscene steps', () => {
      expect(ENDING_A_RETURN_TO_DUTY.steps.length).toBeGreaterThan(0);
    });

    it('should set ending_a_complete flag', () => {
      const flagSteps = ENDING_A_RETURN_TO_DUTY.steps.filter(
        step => step.type === CutsceneStepType.SET_FLAG
      );
      const flags = flagSteps.map(step => (step as any).flag);
      expect(flags).toContain('ending_a_complete');
      expect(flags).toContain('game_completed');
    });

    it('should require level 8 mascots and 12 fragments', () => {
      expect(ENDING_A_RETURN_TO_DUTY.unlockRequirements.allMascotsLevel).toBe(8);
      expect(ENDING_A_RETURN_TO_DUTY.unlockRequirements.fragmentsCollected).toBe(12);
    });
  });

  describe('ENDING_B_STAY_AS_WE_ARE', () => {
    it('should have correct ID', () => {
      expect(ENDING_B_STAY_AS_WE_ARE.id).toBe(EndingId.STAY_AS_WE_ARE);
    });

    it('should have title and subtitle', () => {
      expect(ENDING_B_STAY_AS_WE_ARE.title).toBe('Stay As We Are');
      expect(ENDING_B_STAY_AS_WE_ARE.subtitle).toBe('Friendship Forever');
    });

    it('should have epilogue text', () => {
      expect(ENDING_B_STAY_AS_WE_ARE.epilogueText.length).toBeGreaterThan(0);
    });

    it('should have cutscene steps', () => {
      expect(ENDING_B_STAY_AS_WE_ARE.steps.length).toBeGreaterThan(0);
    });

    it('should set ending_b_complete flag', () => {
      const flagSteps = ENDING_B_STAY_AS_WE_ARE.steps.filter(
        step => step.type === CutsceneStepType.SET_FLAG
      );
      const flags = flagSteps.map(step => (step as any).flag);
      expect(flags).toContain('ending_b_complete');
      expect(flags).toContain('game_completed');
    });

    it('should require level 8 mascots and 12 fragments', () => {
      expect(ENDING_B_STAY_AS_WE_ARE.unlockRequirements.allMascotsLevel).toBe(8);
      expect(ENDING_B_STAY_AS_WE_ARE.unlockRequirements.fragmentsCollected).toBe(12);
    });
  });

  describe('ENDING_C_TRUE_HARMONY', () => {
    it('should have correct ID', () => {
      expect(ENDING_C_TRUE_HARMONY.id).toBe(EndingId.TRUE_HARMONY);
    });

    it('should have title and subtitle', () => {
      expect(ENDING_C_TRUE_HARMONY.title).toBe('True Harmony');
      expect(ENDING_C_TRUE_HARMONY.subtitle).toBe('The Best of Both Worlds');
    });

    it('should have epilogue text with TRUE ENDING marker', () => {
      expect(ENDING_C_TRUE_HARMONY.epilogueText.length).toBeGreaterThan(0);
      const lastLine = ENDING_C_TRUE_HARMONY.epilogueText[ENDING_C_TRUE_HARMONY.epilogueText.length - 1];
      expect(lastLine).toContain('TRUE ENDING');
    });

    it('should have cutscene steps', () => {
      expect(ENDING_C_TRUE_HARMONY.steps.length).toBeGreaterThan(0);
    });

    it('should set ending_c_complete and true_ending_complete flags', () => {
      const flagSteps = ENDING_C_TRUE_HARMONY.steps.filter(
        step => step.type === CutsceneStepType.SET_FLAG
      );
      const flags = flagSteps.map(step => (step as any).flag);
      expect(flags).toContain('ending_c_complete');
      expect(flags).toContain('true_ending_complete');
      expect(flags).toContain('game_completed');
    });

    it('should require level 10 mascots and 12 fragments (highest requirements)', () => {
      expect(ENDING_C_TRUE_HARMONY.unlockRequirements.allMascotsLevel).toBe(10);
      expect(ENDING_C_TRUE_HARMONY.unlockRequirements.fragmentsCollected).toBe(12);
    });
  });

  describe('ENDINGS constant', () => {
    it('should contain all 3 endings', () => {
      expect(Object.keys(ENDINGS).length).toBe(3);
    });

    it('should be indexed by EndingId', () => {
      expect(ENDINGS[EndingId.RETURN_TO_DUTY]).toBe(ENDING_A_RETURN_TO_DUTY);
      expect(ENDINGS[EndingId.STAY_AS_WE_ARE]).toBe(ENDING_B_STAY_AS_WE_ARE);
      expect(ENDINGS[EndingId.TRUE_HARMONY]).toBe(ENDING_C_TRUE_HARMONY);
    });
  });

  describe('getEndingData', () => {
    it('should return correct ending data for RETURN_TO_DUTY', () => {
      const ending = getEndingData(EndingId.RETURN_TO_DUTY);
      expect(ending.id).toBe(EndingId.RETURN_TO_DUTY);
      expect(ending.title).toBe('Return to Duty');
    });

    it('should return correct ending data for STAY_AS_WE_ARE', () => {
      const ending = getEndingData(EndingId.STAY_AS_WE_ARE);
      expect(ending.id).toBe(EndingId.STAY_AS_WE_ARE);
      expect(ending.title).toBe('Stay As We Are');
    });

    it('should return correct ending data for TRUE_HARMONY', () => {
      const ending = getEndingData(EndingId.TRUE_HARMONY);
      expect(ending.id).toBe(EndingId.TRUE_HARMONY);
      expect(ending.title).toBe('True Harmony');
    });
  });

  describe('getAllEndingIds', () => {
    it('should return all 3 ending IDs', () => {
      const ids = getAllEndingIds();
      expect(ids.length).toBe(3);
    });

    it('should contain all EndingId values', () => {
      const ids = getAllEndingIds();
      expect(ids).toContain(EndingId.RETURN_TO_DUTY);
      expect(ids).toContain(EndingId.STAY_AS_WE_ARE);
      expect(ids).toContain(EndingId.TRUE_HARMONY);
    });
  });

  describe('canUnlockTrueHarmony', () => {
    it('should return true when level 10 all mascots and 12 fragments', () => {
      expect(canUnlockTrueHarmony(10, 12)).toBe(true);
    });

    it('should return false when mascots below level 10', () => {
      expect(canUnlockTrueHarmony(9, 12)).toBe(false);
      expect(canUnlockTrueHarmony(8, 12)).toBe(false);
      expect(canUnlockTrueHarmony(5, 12)).toBe(false);
    });

    it('should return false when fragments below 12', () => {
      expect(canUnlockTrueHarmony(10, 11)).toBe(false);
      expect(canUnlockTrueHarmony(10, 8)).toBe(false);
      expect(canUnlockTrueHarmony(10, 0)).toBe(false);
    });

    it('should return false when both requirements not met', () => {
      expect(canUnlockTrueHarmony(8, 8)).toBe(false);
      expect(canUnlockTrueHarmony(9, 11)).toBe(false);
    });

    it('should return true when exceeding requirements', () => {
      expect(canUnlockTrueHarmony(10, 15)).toBe(true);
    });
  });

  describe('canAccessFinalChoice', () => {
    const mockHasFlag = (flag: string) => flag === 'ready_for_ending';
    const mockNoFlags = () => false;

    it('should return true when all requirements met', () => {
      expect(canAccessFinalChoice(8, 12, mockHasFlag)).toBe(true);
    });

    it('should return false when mascots below level 8', () => {
      expect(canAccessFinalChoice(7, 12, mockHasFlag)).toBe(false);
      expect(canAccessFinalChoice(5, 12, mockHasFlag)).toBe(false);
    });

    it('should return false when fragments below 12', () => {
      expect(canAccessFinalChoice(8, 11, mockHasFlag)).toBe(false);
      expect(canAccessFinalChoice(8, 8, mockHasFlag)).toBe(false);
    });

    it('should return false when ready_for_ending flag not set', () => {
      expect(canAccessFinalChoice(8, 12, mockNoFlags)).toBe(false);
    });

    it('should return true when exceeding requirements', () => {
      expect(canAccessFinalChoice(10, 12, mockHasFlag)).toBe(true);
      expect(canAccessFinalChoice(8, 15, mockHasFlag)).toBe(true);
    });
  });

  describe('getFinalChoices', () => {
    it('should return 2 choices when True Harmony not available', () => {
      const choices = getFinalChoices(false);
      expect(choices.length).toBe(2);
    });

    it('should return 3 choices when True Harmony is available', () => {
      const choices = getFinalChoices(true);
      expect(choices.length).toBe(3);
    });

    it('should always include RESTORE_POWERS choice', () => {
      const choicesWithout = getFinalChoices(false);
      const choicesWith = getFinalChoices(true);

      expect(choicesWithout.some(c => c.id === FinalChoiceId.RESTORE_POWERS)).toBe(true);
      expect(choicesWith.some(c => c.id === FinalChoiceId.RESTORE_POWERS)).toBe(true);
    });

    it('should always include STAY_MORTAL choice', () => {
      const choicesWithout = getFinalChoices(false);
      const choicesWith = getFinalChoices(true);

      expect(choicesWithout.some(c => c.id === FinalChoiceId.STAY_MORTAL)).toBe(true);
      expect(choicesWith.some(c => c.id === FinalChoiceId.STAY_MORTAL)).toBe(true);
    });

    it('should only include TRUE_HARMONY when available', () => {
      const choicesWithout = getFinalChoices(false);
      const choicesWith = getFinalChoices(true);

      expect(choicesWithout.some(c => c.id === FinalChoiceId.TRUE_HARMONY)).toBe(false);
      expect(choicesWith.some(c => c.id === FinalChoiceId.TRUE_HARMONY)).toBe(true);
    });

    it('should map choices to correct endings', () => {
      const choices = getFinalChoices(true);

      const restoreChoice = choices.find(c => c.id === FinalChoiceId.RESTORE_POWERS);
      expect(restoreChoice?.endingId).toBe(EndingId.RETURN_TO_DUTY);

      const stayChoice = choices.find(c => c.id === FinalChoiceId.STAY_MORTAL);
      expect(stayChoice?.endingId).toBe(EndingId.STAY_AS_WE_ARE);

      const harmonyChoice = choices.find(c => c.id === FinalChoiceId.TRUE_HARMONY);
      expect(harmonyChoice?.endingId).toBe(EndingId.TRUE_HARMONY);
    });

    it('should have descriptive text for each choice', () => {
      const choices = getFinalChoices(true);

      choices.forEach(choice => {
        expect(choice.text).toBeDefined();
        expect(choice.text.length).toBeGreaterThan(10);
      });
    });
  });

  describe('Ending epilogue content', () => {
    it('RETURN_TO_DUTY should have bittersweet epilogue', () => {
      const epilogue = ENDING_A_RETURN_TO_DUTY.epilogueText.join(' ');
      expect(epilogue).toContain('Guardian Realm');
      expect(epilogue).toContain('remember');
    });

    it('STAY_AS_WE_ARE should have happy epilogue', () => {
      const epilogue = ENDING_B_STAY_AS_WE_ARE.epilogueText.join(' ');
      expect(epilogue).toContain('chose');
      expect(epilogue).toContain('love');
    });

    it('TRUE_HARMONY should have triumphant epilogue', () => {
      const epilogue = ENDING_C_TRUE_HARMONY.epilogueText.join(' ');
      expect(epilogue).toContain('both worlds');
      expect(epilogue).toContain('TRUE ENDING');
    });
  });

  describe('Ending credits music', () => {
    it('each ending should have distinct credits music', () => {
      expect(ENDING_A_RETURN_TO_DUTY.creditsMusic).toBe('credits_bittersweet');
      expect(ENDING_B_STAY_AS_WE_ARE.creditsMusic).toBe('credits_happy');
      expect(ENDING_C_TRUE_HARMONY.creditsMusic).toBe('credits_triumphant');
    });

    it('all endings should have unique music keys', () => {
      const musicKeys = [
        ENDING_A_RETURN_TO_DUTY.creditsMusic,
        ENDING_B_STAY_AS_WE_ARE.creditsMusic,
        ENDING_C_TRUE_HARMONY.creditsMusic,
      ];
      const uniqueKeys = new Set(musicKeys);
      expect(uniqueKeys.size).toBe(3);
    });
  });

  describe('Cutscene step validity', () => {
    const allEndings = [ENDING_A_RETURN_TO_DUTY, ENDING_B_STAY_AS_WE_ARE, ENDING_C_TRUE_HARMONY];

    it('all endings should have valid step types', () => {
      allEndings.forEach(ending => {
        ending.steps.forEach(step => {
          expect(Object.values(CutsceneStepType)).toContain(step.type);
        });
      });
    });

    it('dialogue steps should have speaker and text', () => {
      allEndings.forEach(ending => {
        const dialogueSteps = ending.steps.filter(
          step => step.type === CutsceneStepType.DIALOGUE
        );
        dialogueSteps.forEach(step => {
          const dialogueStep = step as any;
          expect(dialogueStep.speaker).toBeDefined();
          expect(dialogueStep.text).toBeDefined();
        });
      });
    });

    it('each ending should set game_completed flag', () => {
      allEndings.forEach(ending => {
        const flagSteps = ending.steps.filter(
          step => step.type === CutsceneStepType.SET_FLAG
        );
        const flags = flagSteps.map(step => (step as any).flag);
        expect(flags).toContain('game_completed');
      });
    });
  });
});
