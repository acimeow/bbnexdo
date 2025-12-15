import { describe, it, expect, beforeEach, vi } from 'vitest';
import { StorySystem } from '../../systems/StorySystem';
import { FriendshipSystem } from '../../systems/FriendshipSystem';
import { MemorySystem } from '../../systems/MemorySystem';
import { StoryFlags } from '../../systems/StoryFlags';
import { DialogueSystem } from '../../systems/DialogueSystem';
import { EventBus } from '../../systems/EventBus';
import { MapManager } from '../../systems/MapManager';
import { StoryStage, StoryEventId } from '../../data/storyEvents';
import { MascotId } from '../../data/mascots';
import type { FragmentId } from '../../data/memoryFragments';

describe('StorySystem', () => {
  beforeEach(() => {
    // Reset all singletons before each test
    StorySystem.reset();
    FriendshipSystem.reset();
    MemorySystem.reset();
    StoryFlags.reset();
    DialogueSystem.reset();
    EventBus.reset();
    MapManager.reset();
  });

  describe('singleton pattern', () => {
    it('should return the same instance', () => {
      const instance1 = StorySystem.getInstance();
      const instance2 = StorySystem.getInstance();
      expect(instance1).toBe(instance2);
    });

    it('should create a new instance after reset', () => {
      const instance1 = StorySystem.getInstance();
      StorySystem.reset();
      const instance2 = StorySystem.getInstance();
      expect(instance1).not.toBe(instance2);
    });
  });

  describe('initialization', () => {
    it('should start at STAGE_0', () => {
      const system = StorySystem.getInstance();
      expect(system.getCurrentStage()).toBe(StoryStage.STAGE_0);
    });

    it('should have correct stage name for STAGE_0', () => {
      const system = StorySystem.getInstance();
      expect(system.getCurrentStageName()).toBe('New Arrival');
    });

    it('should have correct stage description', () => {
      const system = StorySystem.getInstance();
      const description = system.getCurrentStageDescription();
      expect(description).toContain('just arrived');
    });
  });

  describe('getCurrentStage', () => {
    it('should return current stage', () => {
      const system = StorySystem.getInstance();
      expect(system.getCurrentStage()).toBe(StoryStage.STAGE_0);
    });
  });

  describe('getCurrentStageName', () => {
    it('should return stage name', () => {
      const system = StorySystem.getInstance();
      expect(system.getCurrentStageName()).toBe('New Arrival');
    });
  });

  describe('getNextHint', () => {
    it('should return hint for STAGE_1 when at STAGE_0', () => {
      const system = StorySystem.getInstance();
      const hint = system.getNextHint();
      expect(hint).toContain('Build friendships');
    });
  });

  describe('setStage', () => {
    it('should set stage directly', () => {
      const system = StorySystem.getInstance();
      system.setStage(StoryStage.STAGE_3);
      expect(system.getCurrentStage()).toBe(StoryStage.STAGE_3);
    });

    it('should emit stageChanged event', () => {
      const system = StorySystem.getInstance();
      const callback = vi.fn();
      system.on('stageChanged', callback);

      system.setStage(StoryStage.STAGE_2);

      expect(callback).toHaveBeenCalled();
      const payload = callback.mock.calls[0][0];
      expect(payload.previousStage).toBe(StoryStage.STAGE_0);
      expect(payload.newStage).toBe(StoryStage.STAGE_2);
    });
  });

  describe('advanceStage', () => {
    it('should advance to next stage', () => {
      const system = StorySystem.getInstance();
      system.advanceStage();
      expect(system.getCurrentStage()).toBe(StoryStage.STAGE_1);
    });

    it('should not advance past STAGE_END', () => {
      const system = StorySystem.getInstance();
      system.setStage(StoryStage.STAGE_END);
      system.advanceStage();
      expect(system.getCurrentStage()).toBe(StoryStage.STAGE_END);
    });

    it('should emit stageChanged event', () => {
      const system = StorySystem.getInstance();
      const callback = vi.fn();
      system.on('stageChanged', callback);

      system.advanceStage();

      expect(callback).toHaveBeenCalled();
    });

    it('should set story flag for new stage', () => {
      const system = StorySystem.getInstance();
      const storyFlags = StoryFlags.getInstance();

      system.advanceStage();

      expect(storyFlags.hasFlag('story_stage_1')).toBe(true);
    });
  });

  describe('checkStageProgress', () => {
    it('should not advance from STAGE_0 without meeting mascots', () => {
      const system = StorySystem.getInstance();
      const advanced = system.checkStageProgress();
      expect(advanced).toBe(false);
      expect(system.getCurrentStage()).toBe(StoryStage.STAGE_0);
    });

    it('should not advance past STAGE_END', () => {
      const system = StorySystem.getInstance();
      system.setStage(StoryStage.STAGE_END);
      const advanced = system.checkStageProgress();
      expect(advanced).toBe(false);
    });
  });

  describe('triggerStoryEvent', () => {
    it('should trigger a story event', () => {
      const system = StorySystem.getInstance();
      const result = system.triggerStoryEvent(StoryEventId.THE_GATHERING);
      expect(result).toBe(true);
    });

    it('should not trigger the same event twice', () => {
      const system = StorySystem.getInstance();
      system.triggerStoryEvent(StoryEventId.THE_GATHERING);
      const result = system.triggerStoryEvent(StoryEventId.THE_GATHERING);
      expect(result).toBe(false);
    });

    it('should emit storyEventTriggered event', () => {
      const system = StorySystem.getInstance();
      const callback = vi.fn();
      system.on('storyEventTriggered', callback);

      system.triggerStoryEvent(StoryEventId.THE_GATHERING);

      expect(callback).toHaveBeenCalled();
      const payload = callback.mock.calls[0][0];
      expect(payload.eventId).toBe(StoryEventId.THE_GATHERING);
    });

    it('should set pending event', () => {
      const system = StorySystem.getInstance();
      system.triggerStoryEvent(StoryEventId.THE_GATHERING);
      const pending = system.getPendingEvent();
      expect(pending).not.toBeNull();
      expect(pending!.id).toBe(StoryEventId.THE_GATHERING);
    });
  });

  describe('isEventTriggered', () => {
    it('should return false for untriggered events', () => {
      const system = StorySystem.getInstance();
      expect(system.isEventTriggered(StoryEventId.THE_GATHERING)).toBe(false);
    });

    it('should return true for triggered events', () => {
      const system = StorySystem.getInstance();
      system.triggerStoryEvent(StoryEventId.THE_GATHERING);
      expect(system.isEventTriggered(StoryEventId.THE_GATHERING)).toBe(true);
    });
  });

  describe('completeStoryEvent', () => {
    it('should mark event as completed', () => {
      const system = StorySystem.getInstance();
      system.triggerStoryEvent(StoryEventId.THE_GATHERING);
      system.completeStoryEvent(StoryEventId.THE_GATHERING);
      expect(system.isEventCompleted(StoryEventId.THE_GATHERING)).toBe(true);
    });

    it('should clear pending event', () => {
      const system = StorySystem.getInstance();
      system.triggerStoryEvent(StoryEventId.THE_GATHERING);
      system.completeStoryEvent(StoryEventId.THE_GATHERING);
      expect(system.getPendingEvent()).toBeNull();
    });

    it('should emit storyEventCompleted event', () => {
      const system = StorySystem.getInstance();
      const callback = vi.fn();
      system.on('storyEventCompleted', callback);

      system.triggerStoryEvent(StoryEventId.THE_GATHERING);
      system.completeStoryEvent(StoryEventId.THE_GATHERING);

      expect(callback).toHaveBeenCalled();
    });

    it('should set event flags', () => {
      const system = StorySystem.getInstance();
      const storyFlags = StoryFlags.getInstance();

      system.triggerStoryEvent(StoryEventId.THE_GATHERING);
      system.completeStoryEvent(StoryEventId.THE_GATHERING);

      expect(storyFlags.hasFlag('gathering_complete')).toBe(true);
    });
  });

  describe('isEventCompleted', () => {
    it('should return false for incomplete events', () => {
      const system = StorySystem.getInstance();
      expect(system.isEventCompleted(StoryEventId.THE_GATHERING)).toBe(false);
    });

    it('should return true for completed events', () => {
      const system = StorySystem.getInstance();
      system.triggerStoryEvent(StoryEventId.THE_GATHERING);
      system.completeStoryEvent(StoryEventId.THE_GATHERING);
      expect(system.isEventCompleted(StoryEventId.THE_GATHERING)).toBe(true);
    });
  });

  describe('getPendingEvent', () => {
    it('should return null when no event is pending', () => {
      const system = StorySystem.getInstance();
      expect(system.getPendingEvent()).toBeNull();
    });

    it('should return pending event after trigger', () => {
      const system = StorySystem.getInstance();
      system.triggerStoryEvent(StoryEventId.FIRST_DREAM);
      const pending = system.getPendingEvent();
      expect(pending).not.toBeNull();
      expect(pending!.id).toBe(StoryEventId.FIRST_DREAM);
    });
  });

  describe('getMascotsAtLevel', () => {
    it('should return empty array when no mascots at level', () => {
      const system = StorySystem.getInstance();
      const mascots = system.getMascotsAtLevel(5);
      expect(mascots).toEqual([]);
    });

    it('should return mascots at or above specified level', () => {
      const system = StorySystem.getInstance();
      const friendshipSystem = FriendshipSystem.getInstance();

      // Add enough points to level up Catbbi to level 5
      // Level 1->2: 100, 2->3: 150, 3->4: 200, 4->5: 250 = 700 total
      friendshipSystem.addPoints(MascotId.CATBBI, 700, 'other');

      const mascots = system.getMascotsAtLevel(5);
      expect(mascots).toContain(MascotId.CATBBI);
    });
  });

  describe('getStoryProgress', () => {
    it('should return 0 at STAGE_0', () => {
      const system = StorySystem.getInstance();
      expect(system.getStoryProgress()).toBe(0);
    });

    it('should return progress percentage based on stage', () => {
      const system = StorySystem.getInstance();
      system.setStage(StoryStage.STAGE_4);
      const progress = system.getStoryProgress();
      expect(progress).toBe(50); // 4/8 * 100
    });

    it('should return 100 at STAGE_END', () => {
      const system = StorySystem.getInstance();
      system.setStage(StoryStage.STAGE_END);
      expect(system.getStoryProgress()).toBe(100);
    });
  });

  describe('getProgressInfo', () => {
    it('should return complete progress info', () => {
      const system = StorySystem.getInstance();
      const info = system.getProgressInfo();

      expect(info.stage).toBe(StoryStage.STAGE_0);
      expect(info.stageName).toBe('New Arrival');
      expect(info.stageDescription).toBeDefined();
      expect(info.nextHint).toBeDefined();
      expect(info.progress).toBe(0);
      expect(info.fragmentsCollected).toBe(0);
      expect(info.fragmentsTotal).toBe(12);
      expect(info.eventsCompleted).toBe(0);
      expect(info.eventsTotal).toBe(4);
    });

    it('should update fragments collected count', () => {
      const system = StorySystem.getInstance();
      const memorySystem = MemorySystem.getInstance();

      memorySystem.collectFragment(1 as FragmentId);
      memorySystem.collectFragment(2 as FragmentId);

      const info = system.getProgressInfo();
      expect(info.fragmentsCollected).toBe(2);
    });

    it('should update events completed count', () => {
      const system = StorySystem.getInstance();

      system.triggerStoryEvent(StoryEventId.THE_GATHERING);
      system.completeStoryEvent(StoryEventId.THE_GATHERING);

      const info = system.getProgressInfo();
      expect(info.eventsCompleted).toBe(1);
    });
  });

  describe('serialization', () => {
    it('should serialize current state', () => {
      const system = StorySystem.getInstance();
      system.setStage(StoryStage.STAGE_3);
      system.triggerStoryEvent(StoryEventId.THE_GATHERING);
      system.completeStoryEvent(StoryEventId.THE_GATHERING);

      const data = system.serialize();

      expect(data.currentStage).toBe(StoryStage.STAGE_3);
      expect(data.triggeredEvents).toContain(StoryEventId.THE_GATHERING);
      expect(data.completedEvents).toContain(StoryEventId.THE_GATHERING);
    });

    it('should deserialize saved state', () => {
      const system = StorySystem.getInstance();

      const savedData = {
        currentStage: StoryStage.STAGE_5,
        triggeredEvents: [StoryEventId.THE_GATHERING, StoryEventId.FIRST_DREAM],
        completedEvents: [StoryEventId.THE_GATHERING],
      };

      system.deserialize(savedData);

      expect(system.getCurrentStage()).toBe(StoryStage.STAGE_5);
      expect(system.isEventTriggered(StoryEventId.THE_GATHERING)).toBe(true);
      expect(system.isEventTriggered(StoryEventId.FIRST_DREAM)).toBe(true);
      expect(system.isEventCompleted(StoryEventId.THE_GATHERING)).toBe(true);
      expect(system.isEventCompleted(StoryEventId.FIRST_DREAM)).toBe(false);
    });

    it('should handle empty deserialize data', () => {
      const system = StorySystem.getInstance();
      system.setStage(StoryStage.STAGE_3);

      system.deserialize({} as any);

      expect(system.getCurrentStage()).toBe(StoryStage.STAGE_0);
    });
  });

  describe('reset', () => {
    it('should reset to initial state', () => {
      const system = StorySystem.getInstance();
      system.setStage(StoryStage.STAGE_5);
      system.triggerStoryEvent(StoryEventId.THE_GATHERING);
      system.completeStoryEvent(StoryEventId.THE_GATHERING);

      system.reset();

      expect(system.getCurrentStage()).toBe(StoryStage.STAGE_0);
      expect(system.isEventTriggered(StoryEventId.THE_GATHERING)).toBe(false);
      expect(system.isEventCompleted(StoryEventId.THE_GATHERING)).toBe(false);
      expect(system.getPendingEvent()).toBeNull();
    });
  });

  describe('event listeners', () => {
    it('should listen for friendship level up events', () => {
      const system = StorySystem.getInstance();
      const friendshipSystem = FriendshipSystem.getInstance();

      // Set up stage 1 so checkStageProgress can be tested
      const dialogueSystem = DialogueSystem.getInstance();
      for (const mascotId of Object.values(MascotId)) {
        dialogueSystem.setMascotMet(mascotId);
      }

      // Spy on checkStageProgress
      const checkSpy = vi.spyOn(system, 'checkStageProgress');

      // Trigger level up
      friendshipSystem.addPoints(MascotId.CATBBI, 100, 'other');

      // checkStageProgress should have been called
      expect(checkSpy).toHaveBeenCalled();
    });

    it('should listen for fragment collected events', () => {
      const system = StorySystem.getInstance();
      const memorySystem = MemorySystem.getInstance();

      const checkSpy = vi.spyOn(system, 'checkStageProgress');

      memorySystem.collectFragment(1 as FragmentId);

      expect(checkSpy).toHaveBeenCalled();
    });

    it('should listen for story flag changes', () => {
      const system = StorySystem.getInstance();
      const storyFlags = StoryFlags.getInstance();

      const checkSpy = vi.spyOn(system, 'checkStageProgress');

      storyFlags.setFlag('some_flag', true);

      expect(checkSpy).toHaveBeenCalled();
    });
  });

  describe('stage advancement conditions', () => {
    it('should advance to STAGE_1 when all mascots are met', () => {
      const system = StorySystem.getInstance();
      const dialogueSystem = DialogueSystem.getInstance();

      // Meet all 6 mascots
      for (const mascotId of Object.values(MascotId)) {
        dialogueSystem.setMascotMet(mascotId);
      }

      system.checkStageProgress();

      expect(system.getCurrentStage()).toBe(StoryStage.STAGE_1);
    });

    it('should advance to STAGE_3 when first fragment is collected', () => {
      const system = StorySystem.getInstance();
      const memorySystem = MemorySystem.getInstance();
      const dialogueSystem = DialogueSystem.getInstance();
      const friendshipSystem = FriendshipSystem.getInstance();

      // Meet all mascots first (STAGE_0 -> STAGE_1)
      for (const mascotId of Object.values(MascotId)) {
        dialogueSystem.setMascotMet(mascotId);
      }
      system.checkStageProgress();
      expect(system.getCurrentStage()).toBe(StoryStage.STAGE_1);

      // Level up one mascot to level 5 (STAGE_1 -> STAGE_2)
      friendshipSystem.addPoints(MascotId.CATBBI, 700, 'other');
      system.checkStageProgress();
      expect(system.getCurrentStage()).toBe(StoryStage.STAGE_2);

      // Collect first fragment (STAGE_2 -> STAGE_3)
      memorySystem.collectFragment(1 as FragmentId);
      system.checkStageProgress();
      expect(system.getCurrentStage()).toBe(StoryStage.STAGE_3);
    });
  });
});
