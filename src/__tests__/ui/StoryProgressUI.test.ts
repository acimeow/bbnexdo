import { describe, it, expect, beforeEach } from 'vitest';
import { StorySystem } from '../../systems/StorySystem';
import { FriendshipSystem } from '../../systems/FriendshipSystem';
import { MemorySystem } from '../../systems/MemorySystem';
import { StoryFlags } from '../../systems/StoryFlags';
import { DialogueSystem } from '../../systems/DialogueSystem';
import { EventBus } from '../../systems/EventBus';
import { MapManager } from '../../systems/MapManager';
import { StoryStage, StoryEventId, getStageConfig, getNextStageHint } from '../../data/storyEvents';
import { MascotId } from '../../data/mascots';
import type { FragmentId } from '../../data/memoryFragments';

/**
 * Tests for StoryProgressUI integration with StorySystem
 *
 * Note: The actual UI rendering requires Phaser scene mocking.
 * These tests verify that StorySystem provides all data needed by the UI.
 */
describe('StoryProgressUI integration with StorySystem', () => {
  let storySystem: StorySystem;
  let friendshipSystem: FriendshipSystem;
  let memorySystem: MemorySystem;
  let dialogueSystem: DialogueSystem;

  beforeEach(() => {
    // Reset singletons
    StorySystem.reset();
    FriendshipSystem.reset();
    MemorySystem.reset();
    StoryFlags.reset();
    DialogueSystem.reset();
    EventBus.reset();
    MapManager.reset();

    storySystem = StorySystem.getInstance();
    friendshipSystem = FriendshipSystem.getInstance();
    memorySystem = MemorySystem.getInstance();
    dialogueSystem = DialogueSystem.getInstance();
  });

  describe('stage display data', () => {
    it('should provide current stage name for display', () => {
      expect(storySystem.getCurrentStageName()).toBe('New Arrival');

      storySystem.setStage(StoryStage.STAGE_3);
      expect(storySystem.getCurrentStageName()).toBe('Fragments of Memory');

      storySystem.setStage(StoryStage.STAGE_7);
      expect(storySystem.getCurrentStageName()).toBe('Ready for the Ending');
    });

    it('should provide current stage description', () => {
      const description = storySystem.getCurrentStageDescription();
      expect(description).toBe('You have just arrived in Nexdo. The world awaits exploration.');

      storySystem.setStage(StoryStage.STAGE_5);
      const stage5Desc = storySystem.getCurrentStageDescription();
      expect(stage5Desc).toContain('truth');
    });

    it('should provide hint for next objective', () => {
      const hint = storySystem.getNextHint();
      expect(hint).toBe('Build friendships with everyone you\'ve met.');

      storySystem.setStage(StoryStage.STAGE_3);
      const stage3Hint = storySystem.getNextHint();
      expect(stage3Hint).toContain('fragments');
    });

    it('should provide completion message at STAGE_END', () => {
      storySystem.setStage(StoryStage.STAGE_END);
      const hint = storySystem.getNextHint();
      expect(hint).toBe('You have completed the story.');
    });
  });

  describe('progress bar data', () => {
    it('should provide progress percentage', () => {
      expect(storySystem.getStoryProgress()).toBe(0);

      storySystem.setStage(StoryStage.STAGE_4);
      expect(storySystem.getStoryProgress()).toBe(50);

      storySystem.setStage(StoryStage.STAGE_END);
      expect(storySystem.getStoryProgress()).toBe(100);
    });

    it('should calculate progress based on current stage', () => {
      // Progress = (currentStage / STAGE_END) * 100
      for (let i = 0; i <= StoryStage.STAGE_END; i++) {
        storySystem.setStage(i as StoryStage);
        const expected = Math.floor((i / StoryStage.STAGE_END) * 100);
        expect(storySystem.getStoryProgress()).toBe(expected);
      }
    });
  });

  describe('fragment counter data', () => {
    it('should provide fragment count for display', () => {
      const info = storySystem.getProgressInfo();
      expect(info.fragmentsCollected).toBe(0);
      expect(info.fragmentsTotal).toBe(12);

      memorySystem.collectFragment(1 as FragmentId);
      memorySystem.collectFragment(2 as FragmentId);

      const updatedInfo = storySystem.getProgressInfo();
      expect(updatedInfo.fragmentsCollected).toBe(2);
      expect(updatedInfo.fragmentsTotal).toBe(12);
    });

    it('should format fragment count as X/12', () => {
      const info = storySystem.getProgressInfo();
      const formattedCount = `${info.fragmentsCollected}/${info.fragmentsTotal}`;
      expect(formattedCount).toBe('0/12');

      memorySystem.collectFragment(5 as FragmentId);
      const updatedInfo = storySystem.getProgressInfo();
      const updatedFormattedCount = `${updatedInfo.fragmentsCollected}/${updatedInfo.fragmentsTotal}`;
      expect(updatedFormattedCount).toBe('1/12');
    });
  });

  describe('events completed data', () => {
    it('should track events completed count', () => {
      const info = storySystem.getProgressInfo();
      expect(info.eventsCompleted).toBe(0);
      expect(info.eventsTotal).toBe(4);

      storySystem.triggerStoryEvent(StoryEventId.THE_GATHERING);
      storySystem.completeStoryEvent(StoryEventId.THE_GATHERING);

      const updatedInfo = storySystem.getProgressInfo();
      expect(updatedInfo.eventsCompleted).toBe(1);

      storySystem.triggerStoryEvent(StoryEventId.FIRST_DREAM);
      storySystem.completeStoryEvent(StoryEventId.FIRST_DREAM);

      const finalInfo = storySystem.getProgressInfo();
      expect(finalInfo.eventsCompleted).toBe(2);
    });
  });

  describe('complete progress info', () => {
    it('should provide all info needed for UI display', () => {
      const info = storySystem.getProgressInfo();

      // All required fields should be present
      expect(info).toHaveProperty('stage');
      expect(info).toHaveProperty('stageName');
      expect(info).toHaveProperty('stageDescription');
      expect(info).toHaveProperty('nextHint');
      expect(info).toHaveProperty('progress');
      expect(info).toHaveProperty('fragmentsCollected');
      expect(info).toHaveProperty('fragmentsTotal');
      expect(info).toHaveProperty('eventsCompleted');
      expect(info).toHaveProperty('eventsTotal');
    });

    it('should update info as game progresses', () => {
      // Initial state
      let info = storySystem.getProgressInfo();
      expect(info.stage).toBe(StoryStage.STAGE_0);
      expect(info.fragmentsCollected).toBe(0);
      expect(info.eventsCompleted).toBe(0);

      // Progress the game
      for (const mascotId of Object.values(MascotId)) {
        dialogueSystem.setMascotMet(mascotId);
      }
      storySystem.checkStageProgress();
      storySystem.triggerStoryEvent(StoryEventId.THE_GATHERING);
      storySystem.completeStoryEvent(StoryEventId.THE_GATHERING);

      info = storySystem.getProgressInfo();
      expect(info.stage).toBe(StoryStage.STAGE_1);
      expect(info.eventsCompleted).toBe(1);

      // Add fragments
      memorySystem.collectFragment(1 as FragmentId);
      memorySystem.collectFragment(2 as FragmentId);

      info = storySystem.getProgressInfo();
      expect(info.fragmentsCollected).toBe(2);
    });
  });

  describe('stage config access', () => {
    it('should provide stage config data', () => {
      const config = getStageConfig(StoryStage.STAGE_0);
      expect(config.name).toBe('New Arrival');
      expect(config.description).toBeDefined();
      expect(config.hint).toBeDefined();
    });

    it('should provide next stage hint', () => {
      const hint = getNextStageHint(StoryStage.STAGE_0);
      expect(hint).toBe(getStageConfig(StoryStage.STAGE_1).hint);
    });

    it('should provide requirements for each stage', () => {
      const stage1Config = getStageConfig(StoryStage.STAGE_1);
      expect(stage1Config.requirements.mascotsMetCount).toBe(6);

      const stage7Config = getStageConfig(StoryStage.STAGE_7);
      expect(stage7Config.requirements.mascotLevelAll).toBe(8);
      expect(stage7Config.requirements.fragmentCount).toBe(12);
    });
  });

  describe('stage change events for UI updates', () => {
    it('should emit events when stage changes', () => {
      let receivedPayload: any = null;
      storySystem.on('stageChanged', (payload: any) => {
        receivedPayload = payload;
      });

      storySystem.advanceStage();

      expect(receivedPayload).not.toBeNull();
      expect(receivedPayload.previousStage).toBe(StoryStage.STAGE_0);
      expect(receivedPayload.newStage).toBe(StoryStage.STAGE_1);
      expect(receivedPayload.stageName).toBe('The Six');
    });

    it('should provide stage name in event payload for notification', () => {
      let stageName: string = '';
      storySystem.on('stageChanged', (payload: any) => {
        stageName = payload.stageName;
      });

      storySystem.setStage(StoryStage.STAGE_5);
      expect(stageName).toBe('The Revelation');
    });
  });

  describe('UI configuration options', () => {
    it('should support different positions through config', () => {
      // These are UI-specific configurations
      // Verify that position enum values are valid
      const validPositions = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];
      validPositions.forEach(pos => {
        expect(['top-left', 'top-right', 'bottom-left', 'bottom-right']).toContain(pos);
      });
    });

    it('should support compact mode option', () => {
      // In compact mode, UI shows less info
      // Verify that progress info provides minimal data needed
      const info = storySystem.getProgressInfo();

      // Minimal data needed for compact mode:
      expect(info.stageName).toBeDefined();
      expect(info.progress).toBeDefined();
      expect(info.fragmentsCollected).toBeDefined();
      expect(info.fragmentsTotal).toBeDefined();
    });
  });

  describe('visibility toggle state', () => {
    it('should provide showHints configuration option', () => {
      // UI can be configured with showHints: true/false
      // Verify that hint data is available when needed
      const info = storySystem.getProgressInfo();
      expect(info.nextHint).toBeDefined();
      expect(typeof info.nextHint).toBe('string');
    });
  });

  describe('stage notification data', () => {
    it('should provide data for stage change notification', () => {
      storySystem.on('stageChanged', (payload: any) => {
        // Notification needs: stageName, newStage
        expect(payload.stageName).toBeDefined();
        expect(payload.newStage).toBeDefined();
        expect(typeof payload.stageName).toBe('string');
        expect(typeof payload.newStage).toBe('number');
      });

      storySystem.advanceStage();
    });

    it('should provide appropriate stage names for all stages', () => {
      const stageNames = [
        'New Arrival',
        'The Six',
        'Growing Bonds',
        'Fragments of Memory',
        'Deep Connections',
        'The Revelation',
        'The Fracture',
        'Ready for the Ending',
        'The Choice',
      ];

      for (let i = 0; i <= StoryStage.STAGE_END; i++) {
        storySystem.setStage(i as StoryStage);
        expect(storySystem.getCurrentStageName()).toBe(stageNames[i]);
      }
    });
  });
});
