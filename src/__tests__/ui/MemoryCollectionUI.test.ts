import { describe, it, expect, beforeEach } from 'vitest';
import { MemorySystem } from '../../systems/MemorySystem';
import { FriendshipSystem } from '../../systems/FriendshipSystem';
import { StoryFlags } from '../../systems/StoryFlags';
import { EventBus } from '../../systems/EventBus';
import { MapManager } from '../../systems/MapManager';
import { FragmentId, getAllFragmentIds, getFragmentData } from '../../data/memoryFragments';

/**
 * Tests for MemoryCollectionUI integration with MemorySystem
 *
 * Note: The actual UI rendering is tested through the MemorySystem
 * since Phaser UI components require complex mocking.
 * These tests verify that MemorySystem provides all data needed by the UI.
 */
describe('MemoryCollectionUI integration with MemorySystem', () => {
  let memorySystem: MemorySystem;

  beforeEach(() => {
    // Reset singletons
    MemorySystem.reset();
    FriendshipSystem.reset();
    StoryFlags.reset();
    EventBus.reset();
    MapManager.reset();

    memorySystem = MemorySystem.getInstance();
  });

  describe('fragment slot data', () => {
    it('should provide data for all 12 fragment slots', () => {
      const ids = getAllFragmentIds();
      expect(ids).toHaveLength(12);

      for (const id of ids) {
        const data = getFragmentData(id);
        expect(data).toBeDefined();
        expect(data.id).toBe(id);
        expect(data.name).toBeDefined();
        expect(data.color).toBeDefined();
      }
    });

    it('should track collected state for each slot', () => {
      for (const id of getAllFragmentIds()) {
        expect(memorySystem.isFragmentCollected(id)).toBe(false);
      }

      memorySystem.collectFragment(1);
      memorySystem.collectFragment(5);
      memorySystem.collectFragment(9);

      expect(memorySystem.isFragmentCollected(1)).toBe(true);
      expect(memorySystem.isFragmentCollected(5)).toBe(true);
      expect(memorySystem.isFragmentCollected(9)).toBe(true);
      expect(memorySystem.isFragmentCollected(2)).toBe(false);
    });

    it('should track viewed state for "new" indicator', () => {
      memorySystem.collectFragment(1);
      memorySystem.collectFragment(2);

      expect(memorySystem.isFragmentViewed(1)).toBe(false);
      expect(memorySystem.isFragmentViewed(2)).toBe(false);

      memorySystem.markFragmentViewed(1);

      expect(memorySystem.isFragmentViewed(1)).toBe(true);
      expect(memorySystem.isFragmentViewed(2)).toBe(false);
    });

    it('should provide unviewed count for UI badge', () => {
      expect(memorySystem.getUnviewedCount()).toBe(0);

      memorySystem.collectFragment(1);
      memorySystem.collectFragment(2);
      memorySystem.collectFragment(3);

      expect(memorySystem.getUnviewedCount()).toBe(3);

      memorySystem.markFragmentViewed(1);
      expect(memorySystem.getUnviewedCount()).toBe(2);

      memorySystem.markFragmentViewed(2);
      memorySystem.markFragmentViewed(3);
      expect(memorySystem.getUnviewedCount()).toBe(0);
    });
  });

  describe('progress display data', () => {
    it('should provide progress as count', () => {
      expect(memorySystem.getCollectedCount()).toBe(0);

      memorySystem.collectFragment(1);
      expect(memorySystem.getCollectedCount()).toBe(1);

      memorySystem.collectFragment(2);
      memorySystem.collectFragment(3);
      expect(memorySystem.getCollectedCount()).toBe(3);
    });

    it('should provide progress as percentage', () => {
      expect(memorySystem.getStoryProgress()).toBe(0);

      // Collect 3 out of 12 = 25%
      memorySystem.collectFragment(1);
      memorySystem.collectFragment(2);
      memorySystem.collectFragment(3);
      expect(memorySystem.getStoryProgress()).toBe(25);

      // Collect 6 out of 12 = 50%
      memorySystem.collectFragment(4);
      memorySystem.collectFragment(5);
      memorySystem.collectFragment(6);
      expect(memorySystem.getStoryProgress()).toBe(50);
    });

    it('should provide story milestone text', () => {
      expect(memorySystem.getStoryMilestone()).toBe('The journey begins...');

      memorySystem.collectFragment(1);
      expect(memorySystem.getStoryMilestone()).toBe('Glimpses of the past');

      memorySystem.collectFragment(2);
      memorySystem.collectFragment(3);
      expect(memorySystem.getStoryMilestone()).toBe('The Guardians awaken');

      // Collect more for next milestone
      memorySystem.collectFragment(4);
      memorySystem.collectFragment(5);
      memorySystem.collectFragment(6);
      expect(memorySystem.getStoryMilestone()).toBe('Truth emerges');
    });
  });

  describe('detail panel data for collected fragments', () => {
    it('should provide flashback data for viewing', () => {
      memorySystem.collectFragment(1);

      const flashback = memorySystem.getFlashbackData(1);
      expect(flashback).not.toBeNull();
      expect(flashback?.fragmentId).toBe(1);
      expect(flashback?.name).toBe('The Beginning');
      expect(flashback?.content).toBeDefined();
      expect(flashback?.contentType).toBe('text');
    });

    it('should return null for uncollected fragments', () => {
      const flashback = memorySystem.getFlashbackData(1);
      expect(flashback).toBeNull();
    });

    it('should provide content types for UI rendering', () => {
      // Collect fragments with different content types
      memorySystem.collectFragment(1); // text
      memorySystem.collectFragment(2); // vision
      memorySystem.collectFragment(11); // flashback

      const text = memorySystem.getFlashbackData(1);
      const vision = memorySystem.getFlashbackData(2);
      const flashback = memorySystem.getFlashbackData(11);

      expect(text?.contentType).toBe('text');
      expect(vision?.contentType).toBe('vision');
      expect(flashback?.contentType).toBe('flashback');
    });
  });

  describe('hint panel data for uncollected fragments', () => {
    it('should provide hints for all uncollected fragments', () => {
      const hints = memorySystem.getUncollectedHints();
      expect(hints).toHaveLength(12);

      for (const hint of hints) {
        expect(hint.fragmentId).toBeDefined();
        expect(hint.hint).toBeDefined();
        expect(typeof hint.requirementsMet).toBe('boolean');
      }
    });

    it('should reduce hints as fragments are collected', () => {
      memorySystem.collectFragment(1);
      expect(memorySystem.getUncollectedHints()).toHaveLength(11);

      memorySystem.collectFragment(2);
      memorySystem.collectFragment(3);
      expect(memorySystem.getUncollectedHints()).toHaveLength(9);
    });

    it('should indicate which fragments have requirements met', () => {
      const hints = memorySystem.getUncollectedHints();

      // Fragment 1 has no requirements
      const hint1 = hints.find(h => h.fragmentId === 1);
      expect(hint1?.requirementsMet).toBe(true);

      // Fragment 2 requires Catbbi level 5
      const hint2 = hints.find(h => h.fragmentId === 2);
      expect(hint2?.requirementsMet).toBe(false);
    });
  });

  describe('complete collection', () => {
    it('should report story complete when all collected', () => {
      expect(memorySystem.isStoryComplete()).toBe(false);

      for (let i = 1; i <= 12; i++) {
        memorySystem.collectFragment(i as FragmentId);
      }

      expect(memorySystem.isStoryComplete()).toBe(true);
      expect(memorySystem.getStoryProgress()).toBe(100);
      expect(memorySystem.getStoryMilestone()).toBe('The truth revealed');
    });

    it('should provide all flashbacks when complete', () => {
      for (let i = 1; i <= 12; i++) {
        memorySystem.collectFragment(i as FragmentId);
      }

      const flashbacks = memorySystem.getAllFlashbacks();
      expect(flashbacks).toHaveLength(12);
    });
  });

  describe('serialization for save/load', () => {
    it('should serialize collected and viewed state', () => {
      memorySystem.collectFragment(1);
      memorySystem.collectFragment(5);
      memorySystem.collectFragment(9);
      memorySystem.markFragmentViewed(1);
      memorySystem.markFragmentViewed(5);

      const data = memorySystem.serialize();

      expect(data.collectedFragments).toContain(1);
      expect(data.collectedFragments).toContain(5);
      expect(data.collectedFragments).toContain(9);
      expect(data.viewedFragments).toContain(1);
      expect(data.viewedFragments).toContain(5);
      expect(data.viewedFragments).not.toContain(9);
    });

    it('should restore state from serialized data', () => {
      const savedData = {
        collectedFragments: [1, 2, 3, 4, 5],
        viewedFragments: [1, 2],
        storyProgress: 41,
      };

      memorySystem.deserialize(savedData);

      expect(memorySystem.getCollectedCount()).toBe(5);
      expect(memorySystem.isFragmentCollected(1)).toBe(true);
      expect(memorySystem.isFragmentCollected(5)).toBe(true);
      expect(memorySystem.isFragmentCollected(6)).toBe(false);
      expect(memorySystem.isFragmentViewed(1)).toBe(true);
      expect(memorySystem.isFragmentViewed(3)).toBe(false);
    });
  });

  describe('requirements checking for slot display', () => {
    it('should check fragment requirements', () => {
      // Fragment 1 - no requirements
      expect(memorySystem.checkFragmentRequirements(1)).toBe(true);

      // Fragment 2 - requires Catbbi level 5
      expect(memorySystem.checkFragmentRequirements(2)).toBe(false);

      // Fragment 9 - requires 5 fragments collected
      expect(memorySystem.checkFragmentRequirements(9)).toBe(false);
    });

    it('should update requirements as progress is made', () => {
      // Collect 5 fragments
      for (let i = 1; i <= 5; i++) {
        memorySystem.collectFragment(i as FragmentId);
      }

      // Fragment 9 should now be available (requires 5 fragments)
      expect(memorySystem.checkFragmentRequirements(9)).toBe(true);
    });
  });
});
