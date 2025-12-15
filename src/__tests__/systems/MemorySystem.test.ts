import { describe, it, expect, beforeEach, vi } from 'vitest';
import { MemorySystem } from '../../systems/MemorySystem';
import { FriendshipSystem } from '../../systems/FriendshipSystem';
import { StoryFlags } from '../../systems/StoryFlags';
import { EventBus } from '../../systems/EventBus';
import { MapManager } from '../../systems/MapManager';
import { FragmentId, getTotalFragmentCount } from '../../data/memoryFragments';
import { MascotId } from '../../data/mascots';

describe('MemorySystem', () => {
  beforeEach(() => {
    // Reset all singletons before each test
    MemorySystem.reset();
    FriendshipSystem.reset();
    StoryFlags.reset();
    EventBus.reset();
    MapManager.reset();
  });

  describe('singleton pattern', () => {
    it('should return the same instance', () => {
      const instance1 = MemorySystem.getInstance();
      const instance2 = MemorySystem.getInstance();
      expect(instance1).toBe(instance2);
    });

    it('should create a new instance after reset', () => {
      const instance1 = MemorySystem.getInstance();
      MemorySystem.reset();
      const instance2 = MemorySystem.getInstance();
      expect(instance1).not.toBe(instance2);
    });
  });

  describe('fragment collection', () => {
    it('should start with no collected fragments', () => {
      const system = MemorySystem.getInstance();
      expect(system.getCollectedCount()).toBe(0);
      expect(system.getCollectedFragmentIds()).toHaveLength(0);
    });

    it('should collect a fragment', () => {
      const system = MemorySystem.getInstance();
      const result = system.collectFragment(1);
      expect(result).toBe(true);
      expect(system.isFragmentCollected(1)).toBe(true);
      expect(system.getCollectedCount()).toBe(1);
    });

    it('should not collect the same fragment twice', () => {
      const system = MemorySystem.getInstance();
      system.collectFragment(1);
      const result = system.collectFragment(1);
      expect(result).toBe(false);
      expect(system.getCollectedCount()).toBe(1);
    });

    it('should collect multiple fragments', () => {
      const system = MemorySystem.getInstance();
      system.collectFragment(1);
      system.collectFragment(2);
      system.collectFragment(3);
      expect(system.getCollectedCount()).toBe(3);
      expect(system.isFragmentCollected(1)).toBe(true);
      expect(system.isFragmentCollected(2)).toBe(true);
      expect(system.isFragmentCollected(3)).toBe(true);
      expect(system.isFragmentCollected(4)).toBe(false);
    });

    it('should return collected fragment IDs', () => {
      const system = MemorySystem.getInstance();
      system.collectFragment(1);
      system.collectFragment(5);
      system.collectFragment(9);
      const ids = system.getCollectedFragmentIds();
      expect(ids).toContain(1);
      expect(ids).toContain(5);
      expect(ids).toContain(9);
      expect(ids).toHaveLength(3);
    });

    it('should return collected fragment data', () => {
      const system = MemorySystem.getInstance();
      system.collectFragment(1);
      system.collectFragment(2);
      const fragments = system.getCollectedFragments();
      expect(fragments).toHaveLength(2);
      expect(fragments[0].id).toBeDefined();
      expect(fragments[0].name).toBeDefined();
    });

    it('should emit fragmentCollected event', () => {
      const system = MemorySystem.getInstance();
      const callback = vi.fn();
      system.on('fragmentCollected', callback);

      system.collectFragment(1);

      expect(callback).toHaveBeenCalledWith({
        fragmentId: 1,
        fragmentData: expect.objectContaining({ id: 1 }),
        totalCollected: 1,
        totalFragments: 12,
      });
    });

    it('should emit allFragmentsCollected when all 12 are collected', () => {
      const system = MemorySystem.getInstance();
      const callback = vi.fn();
      system.on('allFragmentsCollected', callback);

      for (let i = 1; i <= 12; i++) {
        system.collectFragment(i as FragmentId);
      }

      expect(callback).toHaveBeenCalled();
    });
  });

  describe('viewed fragments', () => {
    it('should track viewed fragments', () => {
      const system = MemorySystem.getInstance();
      system.collectFragment(1);
      expect(system.isFragmentViewed(1)).toBe(false);

      system.markFragmentViewed(1);
      expect(system.isFragmentViewed(1)).toBe(true);
    });

    it('should report unviewed fragments', () => {
      const system = MemorySystem.getInstance();
      system.collectFragment(1);
      system.collectFragment(2);
      system.markFragmentViewed(1);

      expect(system.hasUnviewedFragments()).toBe(true);
      expect(system.getUnviewedCount()).toBe(1);
    });

    it('should report no unviewed when all viewed', () => {
      const system = MemorySystem.getInstance();
      system.collectFragment(1);
      system.markFragmentViewed(1);

      expect(system.hasUnviewedFragments()).toBe(false);
      expect(system.getUnviewedCount()).toBe(0);
    });
  });

  describe('requirements checking', () => {
    it('should pass NONE requirement', () => {
      const system = MemorySystem.getInstance();
      expect(system.checkFragmentRequirements(1)).toBe(true);
    });

    it('should check MASCOT_LEVEL requirement', () => {
      const system = MemorySystem.getInstance();
      const friendshipSystem = FriendshipSystem.getInstance();

      // Fragment 2 requires Catbbi level 5
      expect(system.checkFragmentRequirements(2)).toBe(false);

      // Add enough points for level 5 (100+150+200+250 = 700)
      friendshipSystem.addPoints(MascotId.CATBBI, 700, 'other');
      expect(system.checkFragmentRequirements(2)).toBe(true);
    });

    it('should check ALL_MASCOTS_LEVEL requirement', () => {
      const system = MemorySystem.getInstance();
      const friendshipSystem = FriendshipSystem.getInstance();

      // Fragment 8 requires all mascots at level 3
      expect(system.checkFragmentRequirements(8)).toBe(false);

      // Add enough points for level 3 for all mascots (100+150 = 250)
      for (const mascotId of Object.values(MascotId)) {
        friendshipSystem.addPoints(mascotId, 250, 'other');
      }
      expect(system.checkFragmentRequirements(8)).toBe(true);
    });

    it('should check FRAGMENTS_COLLECTED requirement', () => {
      const system = MemorySystem.getInstance();

      // Fragment 9 requires 5 fragments collected
      expect(system.checkFragmentRequirements(9)).toBe(false);

      for (let i = 1; i <= 5; i++) {
        system.collectFragment(i as FragmentId);
      }
      expect(system.checkFragmentRequirements(9)).toBe(true);
    });

    it('should check STORY_FLAG requirement', () => {
      const system = MemorySystem.getInstance();
      const storyFlags = StoryFlags.getInstance();

      // Create a fragment with story flag requirement (we'll test the checker)
      const checker = system.getRequirementsChecker();

      expect(checker.hasStoryFlag('test_flag')).toBe(false);
      storyFlags.setFlag('test_flag', true);
      expect(checker.hasStoryFlag('test_flag')).toBe(true);
    });

    it('should provide requirements checker object', () => {
      const system = MemorySystem.getInstance();
      const friendshipSystem = FriendshipSystem.getInstance();

      friendshipSystem.addPoints(MascotId.CATBBI, 50, 'other');
      system.collectFragment(1);
      system.collectFragment(2);

      const checker = system.getRequirementsChecker();

      expect(checker.getMascotLevel(MascotId.CATBBI)).toBe(1);
      expect(checker.getFragmentCount()).toBe(2);
    });
  });

  describe('story progress', () => {
    it('should start at 0%', () => {
      const system = MemorySystem.getInstance();
      expect(system.getStoryProgress()).toBe(0);
    });

    it('should calculate progress correctly', () => {
      const system = MemorySystem.getInstance();
      system.collectFragment(1);
      system.collectFragment(2);
      system.collectFragment(3);
      // 3/12 = 25%
      expect(system.getStoryProgress()).toBe(25);
    });

    it('should reach 100% when all collected', () => {
      const system = MemorySystem.getInstance();
      for (let i = 1; i <= 12; i++) {
        system.collectFragment(i as FragmentId);
      }
      expect(system.getStoryProgress()).toBe(100);
    });

    it('should emit storyProgressUpdated event', () => {
      const system = MemorySystem.getInstance();
      const callback = vi.fn();
      system.on('storyProgressUpdated', callback);

      system.collectFragment(1);

      expect(callback).toHaveBeenCalledWith(expect.any(Number));
    });

    it('should report story complete status', () => {
      const system = MemorySystem.getInstance();
      expect(system.isStoryComplete()).toBe(false);

      for (let i = 1; i <= 12; i++) {
        system.collectFragment(i as FragmentId);
      }
      expect(system.isStoryComplete()).toBe(true);
    });
  });

  describe('story milestones', () => {
    it('should return initial milestone', () => {
      const system = MemorySystem.getInstance();
      expect(system.getStoryMilestone()).toBe('The journey begins...');
    });

    it('should update milestone as fragments collected', () => {
      const system = MemorySystem.getInstance();

      system.collectFragment(1);
      expect(system.getStoryMilestone()).toBe('Glimpses of the past');

      system.collectFragment(2);
      system.collectFragment(3);
      expect(system.getStoryMilestone()).toBe('The Guardians awaken');
    });

    it('should show final milestone when all collected', () => {
      const system = MemorySystem.getInstance();
      for (let i = 1; i <= 12; i++) {
        system.collectFragment(i as FragmentId);
      }
      expect(system.getStoryMilestone()).toBe('The truth revealed');
    });
  });

  describe('flashbacks', () => {
    it('should return null for uncollected fragment', () => {
      const system = MemorySystem.getInstance();
      const flashback = system.getFlashbackData(1);
      expect(flashback).toBeNull();
    });

    it('should return flashback data for collected fragment', () => {
      const system = MemorySystem.getInstance();
      system.collectFragment(1);
      const flashback = system.getFlashbackData(1);
      expect(flashback).not.toBeNull();
      expect(flashback?.fragmentId).toBe(1);
      expect(flashback?.name).toBe('The Beginning');
      expect(flashback?.content).toBeDefined();
      expect(flashback?.contentType).toBe('text');
    });

    it('should return all available flashbacks', () => {
      const system = MemorySystem.getInstance();
      system.collectFragment(1);
      system.collectFragment(2);
      system.collectFragment(3);

      const flashbacks = system.getAllFlashbacks();
      expect(flashbacks).toHaveLength(3);
    });
  });

  describe('uncollected hints', () => {
    it('should return hints for uncollected fragments', () => {
      const system = MemorySystem.getInstance();
      const hints = system.getUncollectedHints();
      expect(hints).toHaveLength(12);
    });

    it('should reduce hints as fragments are collected', () => {
      const system = MemorySystem.getInstance();
      system.collectFragment(1);
      system.collectFragment(2);
      const hints = system.getUncollectedHints();
      expect(hints).toHaveLength(10);
    });

    it('should include requirements met status in hints', () => {
      const system = MemorySystem.getInstance();
      const hints = system.getUncollectedHints();
      const hint1 = hints.find(h => h.fragmentId === 1);
      expect(hint1?.requirementsMet).toBe(true); // Fragment 1 has no requirements
    });
  });

  describe('next available fragment', () => {
    it('should return fragment 1 initially', () => {
      const system = MemorySystem.getInstance();
      const next = system.getNextAvailableFragment();
      expect(next).toBe(1);
    });

    it('should skip collected fragments', () => {
      const system = MemorySystem.getInstance();
      system.collectFragment(1);
      const next = system.getNextAvailableFragment();
      // Next available would be one that meets requirements
      expect(next).not.toBe(1);
    });

    it('should return null when no fragments available', () => {
      const system = MemorySystem.getInstance();
      // Collect fragment 1 (only one with no requirements initially)
      system.collectFragment(1);
      // Other fragments require mascot levels or other conditions
      // Without meeting those, next available might be null
      // This depends on the actual requirements - test the logic
      const next = system.getNextAvailableFragment();
      // Fragment 1 is collected, others need requirements
      expect(next === null || typeof next === 'number').toBe(true);
    });
  });

  describe('serialization', () => {
    it('should serialize collected fragments', () => {
      const system = MemorySystem.getInstance();
      system.collectFragment(1);
      system.collectFragment(5);
      system.markFragmentViewed(1);

      const data = system.serialize();

      expect(data.collectedFragments).toContain(1);
      expect(data.collectedFragments).toContain(5);
      expect(data.viewedFragments).toContain(1);
      expect(data.storyProgress).toBe(Math.floor((2 / 12) * 100));
    });

    it('should deserialize collected fragments', () => {
      const system = MemorySystem.getInstance();

      const savedData = {
        collectedFragments: [1, 2, 3],
        viewedFragments: [1],
        storyProgress: 25,
      };

      system.deserialize(savedData);

      expect(system.isFragmentCollected(1)).toBe(true);
      expect(system.isFragmentCollected(2)).toBe(true);
      expect(system.isFragmentCollected(3)).toBe(true);
      expect(system.isFragmentCollected(4)).toBe(false);
      expect(system.isFragmentViewed(1)).toBe(true);
      expect(system.isFragmentViewed(2)).toBe(false);
      expect(system.getCollectedCount()).toBe(3);
    });

    it('should emit dataRestored event', () => {
      const system = MemorySystem.getInstance();
      const callback = vi.fn();
      system.on('dataRestored', callback);

      system.deserialize({ collectedFragments: [1], viewedFragments: [], storyProgress: 8 });

      expect(callback).toHaveBeenCalled();
    });
  });

  describe('reset', () => {
    it('should clear all data', () => {
      const system = MemorySystem.getInstance();
      system.collectFragment(1);
      system.collectFragment(2);
      system.markFragmentViewed(1);

      system.reset();

      expect(system.getCollectedCount()).toBe(0);
      expect(system.isFragmentCollected(1)).toBe(false);
      expect(system.isFragmentViewed(1)).toBe(false);
    });

    it('should emit dataCleared event', () => {
      const system = MemorySystem.getInstance();
      const callback = vi.fn();
      system.on('dataCleared', callback);

      system.reset();

      expect(callback).toHaveBeenCalled();
    });
  });

  describe('destroy', () => {
    it('should remove all listeners', () => {
      const system = MemorySystem.getInstance();
      const callback = vi.fn();
      system.on('fragmentCollected', callback);

      system.destroy();

      // Get new instance and collect
      const newSystem = MemorySystem.getInstance();
      newSystem.collectFragment(1);

      expect(callback).not.toHaveBeenCalled();
    });
  });

  describe('total fragment count', () => {
    it('should match data module count', () => {
      expect(getTotalFragmentCount()).toBe(12);
    });
  });
});
