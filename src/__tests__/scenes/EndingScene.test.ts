import { describe, it, expect, beforeEach } from 'vitest';
import { FriendshipSystem } from '../../systems/FriendshipSystem';
import { MemorySystem } from '../../systems/MemorySystem';
import { StoryFlags } from '../../systems/StoryFlags';
import { StorySystem } from '../../systems/StorySystem';
import { CutsceneSystem } from '../../systems/CutsceneSystem';
import { EventBus } from '../../systems/EventBus';
import { MapManager } from '../../systems/MapManager';
import { MascotId, getAllMascotIds } from '../../data/mascots';
import {
  EndingId,
  canUnlockTrueHarmony,
  canAccessFinalChoice,
  getFinalChoices,
  getEndingData,
  FINAL_CHOICE_START,
} from '../../data/endings';
import type { FragmentId } from '../../data/memoryFragments';

/**
 * Tests for EndingScene integration with game systems
 *
 * Note: The actual EndingScene requires Phaser scene mocking.
 * These tests verify that game systems provide all data needed by the scene.
 */
describe('EndingScene integration with game systems', () => {
  let friendshipSystem: FriendshipSystem;
  let memorySystem: MemorySystem;
  let storySystem: StorySystem;
  let storyFlags: StoryFlags;

  beforeEach(() => {
    // Reset all singletons
    FriendshipSystem.reset();
    MemorySystem.reset();
    StorySystem.reset();
    StoryFlags.reset();
    CutsceneSystem.reset();
    EventBus.reset();
    MapManager.reset();

    friendshipSystem = FriendshipSystem.getInstance();
    memorySystem = MemorySystem.getInstance();
    storySystem = StorySystem.getInstance();
    storyFlags = StoryFlags.getInstance();
  });

  describe('ending requirements checking', () => {
    it('should not allow final choice with low friendship levels', () => {
      // Default level 1 for all mascots
      const minLevel = getMinMascotLevel(friendshipSystem);
      expect(minLevel).toBe(1);
      expect(canAccessFinalChoice(minLevel, 0, (flag) => storyFlags.hasFlag(flag))).toBe(false);
    });

    it('should not allow final choice without enough fragments', () => {
      // Set all mascots to level 8
      setAllMascotsToLevel(friendshipSystem, 8);
      const minLevel = getMinMascotLevel(friendshipSystem);

      expect(minLevel).toBe(8);
      expect(memorySystem.getCollectedCount()).toBe(0);
      expect(canAccessFinalChoice(minLevel, 0, (flag) => storyFlags.hasFlag(flag))).toBe(false);
    });

    it('should not allow final choice without ready_for_ending flag', () => {
      // Set all mascots to level 8 and collect all fragments
      setAllMascotsToLevel(friendshipSystem, 8);
      collectAllFragments(memorySystem);

      const minLevel = getMinMascotLevel(friendshipSystem);
      const fragmentCount = memorySystem.getCollectedCount();

      expect(minLevel).toBe(8);
      expect(fragmentCount).toBe(12);
      expect(canAccessFinalChoice(minLevel, fragmentCount, (flag) => storyFlags.hasFlag(flag))).toBe(false);
    });

    it('should allow final choice when all requirements met', () => {
      // Set all mascots to level 8
      setAllMascotsToLevel(friendshipSystem, 8);
      // Collect all fragments
      collectAllFragments(memorySystem);
      // Set ready flag
      storyFlags.setFlag('ready_for_ending', true);

      const minLevel = getMinMascotLevel(friendshipSystem);
      const fragmentCount = memorySystem.getCollectedCount();

      expect(canAccessFinalChoice(minLevel, fragmentCount, (flag) => storyFlags.hasFlag(flag))).toBe(true);
    });
  });

  describe('True Harmony ending unlock', () => {
    it('should not unlock True Harmony with level 8 mascots', () => {
      setAllMascotsToLevel(friendshipSystem, 8);
      collectAllFragments(memorySystem);

      const minLevel = getMinMascotLevel(friendshipSystem);
      const fragmentCount = memorySystem.getCollectedCount();

      expect(canUnlockTrueHarmony(minLevel, fragmentCount)).toBe(false);
    });

    it('should not unlock True Harmony with level 9 mascots', () => {
      setAllMascotsToLevel(friendshipSystem, 9);
      collectAllFragments(memorySystem);

      const minLevel = getMinMascotLevel(friendshipSystem);
      const fragmentCount = memorySystem.getCollectedCount();

      expect(canUnlockTrueHarmony(minLevel, fragmentCount)).toBe(false);
    });

    it('should unlock True Harmony with level 10 mascots and all fragments', () => {
      setAllMascotsToLevel(friendshipSystem, 10);
      collectAllFragments(memorySystem);

      const minLevel = getMinMascotLevel(friendshipSystem);
      const fragmentCount = memorySystem.getCollectedCount();

      expect(minLevel).toBe(10);
      expect(fragmentCount).toBe(12);
      expect(canUnlockTrueHarmony(minLevel, fragmentCount)).toBe(true);
    });

    it('should not unlock True Harmony with one mascot below level 10', () => {
      // Set 5 mascots to level 10, one to level 9
      const mascotIds = getAllMascotIds();
      mascotIds.forEach((id, index) => {
        const targetLevel = index === 0 ? 9 : 10;
        setMascotToLevel(friendshipSystem, id, targetLevel);
      });
      collectAllFragments(memorySystem);

      const minLevel = getMinMascotLevel(friendshipSystem);
      expect(minLevel).toBe(9);
      expect(canUnlockTrueHarmony(minLevel, 12)).toBe(false);
    });
  });

  describe('final choices availability', () => {
    it('should show 2 choices when True Harmony not available', () => {
      const choices = getFinalChoices(false);
      expect(choices.length).toBe(2);
    });

    it('should show 3 choices when True Harmony is available', () => {
      const choices = getFinalChoices(true);
      expect(choices.length).toBe(3);
    });

    it('should calculate True Harmony availability from game state', () => {
      // Not available at start
      let minLevel = getMinMascotLevel(friendshipSystem);
      let fragmentCount = memorySystem.getCollectedCount();
      expect(getFinalChoices(canUnlockTrueHarmony(minLevel, fragmentCount)).length).toBe(2);

      // Available after maxing out
      setAllMascotsToLevel(friendshipSystem, 10);
      collectAllFragments(memorySystem);

      minLevel = getMinMascotLevel(friendshipSystem);
      fragmentCount = memorySystem.getCollectedCount();
      expect(getFinalChoices(canUnlockTrueHarmony(minLevel, fragmentCount)).length).toBe(3);
    });
  });

  describe('ending data retrieval', () => {
    it('should provide ending data for RETURN_TO_DUTY', () => {
      const ending = getEndingData(EndingId.RETURN_TO_DUTY);
      expect(ending.title).toBe('Return to Duty');
      expect(ending.steps.length).toBeGreaterThan(0);
      expect(ending.epilogueText.length).toBeGreaterThan(0);
    });

    it('should provide ending data for STAY_AS_WE_ARE', () => {
      const ending = getEndingData(EndingId.STAY_AS_WE_ARE);
      expect(ending.title).toBe('Stay As We Are');
      expect(ending.steps.length).toBeGreaterThan(0);
      expect(ending.epilogueText.length).toBeGreaterThan(0);
    });

    it('should provide ending data for TRUE_HARMONY', () => {
      const ending = getEndingData(EndingId.TRUE_HARMONY);
      expect(ending.title).toBe('True Harmony');
      expect(ending.steps.length).toBeGreaterThan(0);
      expect(ending.epilogueText.length).toBeGreaterThan(0);
    });
  });

  describe('common start sequence', () => {
    it('should have FINAL_CHOICE_START available for all endings', () => {
      expect(FINAL_CHOICE_START).toBeDefined();
      expect(FINAL_CHOICE_START.length).toBeGreaterThan(0);
    });

    it('should include dialogue from mascots', () => {
      const dialogueSteps = FINAL_CHOICE_START.filter(
        step => step.type === 'DIALOGUE'
      );
      expect(dialogueSteps.length).toBeGreaterThan(5);
    });
  });

  describe('ending flags', () => {
    it('should set ending_a_complete flag for RETURN_TO_DUTY', () => {
      const ending = getEndingData(EndingId.RETURN_TO_DUTY);
      const flagSteps = ending.steps.filter(step => step.type === 'SET_FLAG');
      const flags = flagSteps.map(step => (step as any).flag);
      expect(flags).toContain('ending_a_complete');
    });

    it('should set ending_b_complete flag for STAY_AS_WE_ARE', () => {
      const ending = getEndingData(EndingId.STAY_AS_WE_ARE);
      const flagSteps = ending.steps.filter(step => step.type === 'SET_FLAG');
      const flags = flagSteps.map(step => (step as any).flag);
      expect(flags).toContain('ending_b_complete');
    });

    it('should set ending_c_complete and true_ending_complete flags for TRUE_HARMONY', () => {
      const ending = getEndingData(EndingId.TRUE_HARMONY);
      const flagSteps = ending.steps.filter(step => step.type === 'SET_FLAG');
      const flags = flagSteps.map(step => (step as any).flag);
      expect(flags).toContain('ending_c_complete');
      expect(flags).toContain('true_ending_complete');
    });

    it('should set game_completed flag for all endings', () => {
      for (const endingId of Object.values(EndingId)) {
        const ending = getEndingData(endingId);
        const flagSteps = ending.steps.filter(step => step.type === 'SET_FLAG');
        const flags = flagSteps.map(step => (step as any).flag);
        expect(flags).toContain('game_completed');
      }
    });
  });

  describe('friendship system integration', () => {
    it('should correctly calculate minimum mascot level', () => {
      // All at level 1
      expect(getMinMascotLevel(friendshipSystem)).toBe(1);

      // Raise one to level 5, min should still be 1
      setMascotToLevel(friendshipSystem, MascotId.CATBBI, 5);
      expect(getMinMascotLevel(friendshipSystem)).toBe(1);

      // Raise all to level 5
      setAllMascotsToLevel(friendshipSystem, 5);
      expect(getMinMascotLevel(friendshipSystem)).toBe(5);

      // Raise all to level 10
      setAllMascotsToLevel(friendshipSystem, 10);
      expect(getMinMascotLevel(friendshipSystem)).toBe(10);
    });
  });

  describe('memory system integration', () => {
    it('should track fragment collection count', () => {
      expect(memorySystem.getCollectedCount()).toBe(0);

      memorySystem.collectFragment(1 as FragmentId);
      expect(memorySystem.getCollectedCount()).toBe(1);

      memorySystem.collectFragment(2 as FragmentId);
      memorySystem.collectFragment(3 as FragmentId);
      expect(memorySystem.getCollectedCount()).toBe(3);
    });

    it('should correctly report when all fragments collected', () => {
      collectAllFragments(memorySystem);
      expect(memorySystem.getCollectedCount()).toBe(12);
    });
  });

  describe('story flags integration', () => {
    it('should track ready_for_ending flag', () => {
      expect(storyFlags.hasFlag('ready_for_ending')).toBe(false);

      storyFlags.setFlag('ready_for_ending', true);
      expect(storyFlags.hasFlag('ready_for_ending')).toBe(true);
    });

    it('should track ending completion flags', () => {
      expect(storyFlags.hasFlag('ending_a_complete')).toBe(false);
      expect(storyFlags.hasFlag('game_completed')).toBe(false);

      storyFlags.setFlag('ending_a_complete', true);
      storyFlags.setFlag('game_completed', true);

      expect(storyFlags.hasFlag('ending_a_complete')).toBe(true);
      expect(storyFlags.hasFlag('game_completed')).toBe(true);
    });
  });

  describe('credits theme selection', () => {
    it('should provide distinct credits music for each ending', () => {
      const endingA = getEndingData(EndingId.RETURN_TO_DUTY);
      const endingB = getEndingData(EndingId.STAY_AS_WE_ARE);
      const endingC = getEndingData(EndingId.TRUE_HARMONY);

      expect(endingA.creditsMusic).toBe('credits_bittersweet');
      expect(endingB.creditsMusic).toBe('credits_happy');
      expect(endingC.creditsMusic).toBe('credits_triumphant');

      // All unique
      const musicKeys = [endingA.creditsMusic, endingB.creditsMusic, endingC.creditsMusic];
      expect(new Set(musicKeys).size).toBe(3);
    });
  });
});

// Helper functions

function getMinMascotLevel(friendshipSystem: FriendshipSystem): number {
  const mascotIds = getAllMascotIds();
  const levels = mascotIds.map(id => friendshipSystem.getLevel(id));
  return Math.min(...levels);
}

function setMascotToLevel(friendshipSystem: FriendshipSystem, mascotId: MascotId, level: number): void {
  // Add enough points to reach the target level
  // Points needed per level: 100, 150, 200, 250, 300, 400, 500, 600, 750
  const pointsPerLevel = [0, 100, 150, 200, 250, 300, 400, 500, 600, 750];
  let totalPointsNeeded = 0;
  for (let i = 1; i < level; i++) {
    totalPointsNeeded += pointsPerLevel[i];
  }
  friendshipSystem.addPoints(mascotId, totalPointsNeeded, 'other');
}

function setAllMascotsToLevel(friendshipSystem: FriendshipSystem, level: number): void {
  const mascotIds = getAllMascotIds();
  mascotIds.forEach(id => {
    setMascotToLevel(friendshipSystem, id, level);
  });
}

function collectAllFragments(memorySystem: MemorySystem): void {
  for (let i = 1; i <= 12; i++) {
    memorySystem.collectFragment(i as FragmentId);
  }
}
