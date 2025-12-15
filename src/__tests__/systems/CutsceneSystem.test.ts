import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import '../setup';
import Phaser from 'phaser';
import {
  CutsceneSystem,
  CutsceneStepType,
  Cutscene,
  DialogueStep,
  SetFlagStep,
  ChoiceStep,
  WaitStep,
  ChangeFriendshipStep,
} from '../../systems/CutsceneSystem';
import { StoryFlags } from '../../systems/StoryFlags';
import { MapManager } from '../../systems/MapManager';
import { MascotId } from '../../data/mascots';

describe('CutsceneSystem', () => {
  let cutsceneSystem: CutsceneSystem;
  let storyFlags: StoryFlags;
  let mapManager: MapManager;
  let mockScene: Phaser.Scene;

  beforeEach(() => {
    // Reset all singletons
    CutsceneSystem.reset();
    StoryFlags.reset();
    MapManager.reset();

    cutsceneSystem = CutsceneSystem.getInstance();
    storyFlags = StoryFlags.getInstance();
    mapManager = MapManager.getInstance();

    // Create mock scene
    mockScene = new Phaser.Scene({});
    cutsceneSystem.initialize(mockScene);
  });

  afterEach(() => {
    CutsceneSystem.reset();
    StoryFlags.reset();
    MapManager.reset();
  });

  // Helper to create a simple cutscene
  function createSimpleCutscene(id: string, steps: any[] = []): Cutscene {
    return {
      id,
      steps: steps.length > 0 ? steps : [
        {
          type: CutsceneStepType.DIALOGUE,
          speaker: 'Test Speaker',
          text: 'Hello world!',
        } as DialogueStep,
      ],
    };
  }

  describe('singleton pattern', () => {
    it('should return the same instance', () => {
      const instance1 = CutsceneSystem.getInstance();
      const instance2 = CutsceneSystem.getInstance();
      expect(instance1).toBe(instance2);
    });

    it('should create new instance after reset', () => {
      const instance1 = CutsceneSystem.getInstance();
      CutsceneSystem.reset();
      const instance2 = CutsceneSystem.getInstance();
      expect(instance1).not.toBe(instance2);
    });
  });

  describe('cutscene registration', () => {
    it('should register a cutscene', () => {
      const cutscene = createSimpleCutscene('test_cutscene');
      cutsceneSystem.registerCutscene(cutscene);

      expect(cutsceneSystem.hasCutscene('test_cutscene')).toBe(true);
    });

    it('should get registered cutscene', () => {
      const cutscene = createSimpleCutscene('test_cutscene');
      cutsceneSystem.registerCutscene(cutscene);

      const retrieved = cutsceneSystem.getCutscene('test_cutscene');
      expect(retrieved?.id).toBe('test_cutscene');
    });

    it('should register multiple cutscenes', () => {
      const cutscenes = [
        createSimpleCutscene('cutscene1'),
        createSimpleCutscene('cutscene2'),
      ];
      cutsceneSystem.registerCutscenes(cutscenes);

      expect(cutsceneSystem.hasCutscene('cutscene1')).toBe(true);
      expect(cutsceneSystem.hasCutscene('cutscene2')).toBe(true);
    });

    it('should return undefined for non-existent cutscene', () => {
      expect(cutsceneSystem.getCutscene('nonexistent')).toBeUndefined();
    });
  });

  describe('requirement checking', () => {
    it('should allow cutscene with no requirements', () => {
      const cutscene = createSimpleCutscene('test_cutscene');
      cutsceneSystem.registerCutscene(cutscene);

      expect(cutsceneSystem.canPlayCutscene('test_cutscene')).toBe(true);
    });

    it('should block cutscene if friendship requirement not met', () => {
      const cutscene: Cutscene = {
        id: 'friendship_test',
        steps: [
          { type: CutsceneStepType.DIALOGUE, speaker: 'Test', text: 'Hi' } as DialogueStep,
        ],
        requirements: {
          friendship: { [MascotId.CATBBI]: 5 },
        },
      };
      cutsceneSystem.registerCutscene(cutscene);

      // Default friendship is 0
      expect(cutsceneSystem.canPlayCutscene('friendship_test')).toBe(false);

      // Set friendship to meet requirement
      mapManager.setFriendshipLevel(MascotId.CATBBI, 5);
      expect(cutsceneSystem.canPlayCutscene('friendship_test')).toBe(true);
    });

    it('should block cutscene if flag requirement not met', () => {
      const cutscene: Cutscene = {
        id: 'flag_test',
        steps: [
          { type: CutsceneStepType.DIALOGUE, speaker: 'Test', text: 'Hi' } as DialogueStep,
        ],
        requirements: {
          flags: { 'test_flag': true },
        },
      };
      cutsceneSystem.registerCutscene(cutscene);

      expect(cutsceneSystem.canPlayCutscene('flag_test')).toBe(false);

      storyFlags.setFlag('test_flag', true);
      expect(cutsceneSystem.canPlayCutscene('flag_test')).toBe(true);
    });

    it('should block cutscene if item requirement not met', () => {
      const cutscene: Cutscene = {
        id: 'item_test',
        steps: [
          { type: CutsceneStepType.DIALOGUE, speaker: 'Test', text: 'Hi' } as DialogueStep,
        ],
        requirements: {
          items: ['special_item'],
        },
      };
      cutsceneSystem.registerCutscene(cutscene);

      expect(cutsceneSystem.canPlayCutscene('item_test')).toBe(false);

      mapManager.unlockItem('special_item');
      expect(cutsceneSystem.canPlayCutscene('item_test')).toBe(true);
    });

    it('should block cutscene if event requirement not met', () => {
      const cutscene: Cutscene = {
        id: 'event_test',
        steps: [
          { type: CutsceneStepType.DIALOGUE, speaker: 'Test', text: 'Hi' } as DialogueStep,
        ],
        requirements: {
          events: ['prerequisite_event'],
        },
      };
      cutsceneSystem.registerCutscene(cutscene);

      expect(cutsceneSystem.canPlayCutscene('event_test')).toBe(false);

      storyFlags.completeEvent('prerequisite_event');
      expect(cutsceneSystem.canPlayCutscene('event_test')).toBe(true);
    });

    it('should block cutscene if notEvents requirement not met', () => {
      const cutscene: Cutscene = {
        id: 'not_event_test',
        steps: [
          { type: CutsceneStepType.DIALOGUE, speaker: 'Test', text: 'Hi' } as DialogueStep,
        ],
        requirements: {
          notEvents: ['blocking_event'],
        },
      };
      cutsceneSystem.registerCutscene(cutscene);

      expect(cutsceneSystem.canPlayCutscene('not_event_test')).toBe(true);

      storyFlags.completeEvent('blocking_event');
      expect(cutsceneSystem.canPlayCutscene('not_event_test')).toBe(false);
    });

    it('should block already completed cutscene', () => {
      const cutscene = createSimpleCutscene('completed_test');
      cutsceneSystem.registerCutscene(cutscene);

      storyFlags.completeEvent('completed_test');
      expect(cutsceneSystem.canPlayCutscene('completed_test')).toBe(false);
    });

    it('should allow replayable cutscene even if completed', () => {
      const cutscene: Cutscene = {
        id: 'replayable_test',
        steps: [
          { type: CutsceneStepType.DIALOGUE, speaker: 'Test', text: 'Hi' } as DialogueStep,
        ],
        canReplay: true,
      };
      cutsceneSystem.registerCutscene(cutscene);

      storyFlags.completeEvent('replayable_test');
      expect(cutsceneSystem.canPlayCutscene('replayable_test')).toBe(true);
    });
  });

  describe('playback control', () => {
    it('should start cutscene playback', () => {
      const cutscene = createSimpleCutscene('test_cutscene');
      cutsceneSystem.registerCutscene(cutscene);

      const result = cutsceneSystem.playCutscene('test_cutscene');
      expect(result).toBe(true);
      expect(cutsceneSystem.isPlaying()).toBe(true);
    });

    it('should fail to play non-existent cutscene', () => {
      const result = cutsceneSystem.playCutscene('nonexistent');
      expect(result).toBe(false);
      expect(cutsceneSystem.isPlaying()).toBe(false);
    });

    it('should emit cutsceneStart event', () => {
      const cutscene = createSimpleCutscene('test_cutscene');
      cutsceneSystem.registerCutscene(cutscene);

      let emitted = false;
      cutsceneSystem.events.on('cutsceneStart', (data: any) => {
        expect(data.cutsceneId).toBe('test_cutscene');
        emitted = true;
      });

      cutsceneSystem.playCutscene('test_cutscene');
      expect(emitted).toBe(true);
    });

    it('should track current cutscene ID', () => {
      const cutscene = createSimpleCutscene('test_cutscene');
      cutsceneSystem.registerCutscene(cutscene);

      expect(cutsceneSystem.getCurrentCutsceneId()).toBeNull();

      cutsceneSystem.playCutscene('test_cutscene');
      expect(cutsceneSystem.getCurrentCutsceneId()).toBe('test_cutscene');
    });

    it('should track current step index', () => {
      const cutscene: Cutscene = {
        id: 'multi_step',
        steps: [
          { type: CutsceneStepType.DIALOGUE, speaker: 'A', text: '1' } as DialogueStep,
          { type: CutsceneStepType.DIALOGUE, speaker: 'A', text: '2' } as DialogueStep,
        ],
      };
      cutsceneSystem.registerCutscene(cutscene);

      cutsceneSystem.playCutscene('multi_step');
      expect(cutsceneSystem.getCurrentStepIndex()).toBe(0);
    });

    it('should get total step count', () => {
      const cutscene: Cutscene = {
        id: 'multi_step',
        steps: [
          { type: CutsceneStepType.DIALOGUE, speaker: 'A', text: '1' } as DialogueStep,
          { type: CutsceneStepType.DIALOGUE, speaker: 'A', text: '2' } as DialogueStep,
          { type: CutsceneStepType.DIALOGUE, speaker: 'A', text: '3' } as DialogueStep,
        ],
      };
      cutsceneSystem.registerCutscene(cutscene);

      cutsceneSystem.playCutscene('multi_step');
      expect(cutsceneSystem.getTotalSteps()).toBe(3);
    });
  });

  describe('step advancement', () => {
    it('should advance to next step', () => {
      const cutscene: Cutscene = {
        id: 'multi_step',
        steps: [
          { type: CutsceneStepType.DIALOGUE, speaker: 'A', text: '1' } as DialogueStep,
          { type: CutsceneStepType.DIALOGUE, speaker: 'A', text: '2' } as DialogueStep,
        ],
      };
      cutsceneSystem.registerCutscene(cutscene);

      cutsceneSystem.playCutscene('multi_step');
      expect(cutsceneSystem.getCurrentStepIndex()).toBe(0);

      cutsceneSystem.advanceStep();
      expect(cutsceneSystem.getCurrentStepIndex()).toBe(1);
    });

    it('should complete cutscene after last step', () => {
      const cutscene: Cutscene = {
        id: 'single_step',
        steps: [
          { type: CutsceneStepType.DIALOGUE, speaker: 'A', text: '1' } as DialogueStep,
        ],
      };
      cutsceneSystem.registerCutscene(cutscene);

      let completed = false;
      cutsceneSystem.events.on('cutsceneComplete', () => {
        completed = true;
      });

      cutsceneSystem.playCutscene('single_step');
      cutsceneSystem.advanceStep();

      expect(completed).toBe(true);
      expect(cutsceneSystem.isPlaying()).toBe(false);
    });

    it('should mark cutscene as completed', () => {
      const cutscene: Cutscene = {
        id: 'test_complete',
        steps: [
          { type: CutsceneStepType.DIALOGUE, speaker: 'A', text: '1' } as DialogueStep,
        ],
      };
      cutsceneSystem.registerCutscene(cutscene);

      cutsceneSystem.playCutscene('test_complete');
      cutsceneSystem.advanceStep();

      expect(storyFlags.isEventCompleted('test_complete')).toBe(true);
    });
  });

  describe('step execution', () => {
    it('should emit showDialogue for dialogue step', () => {
      const cutscene: Cutscene = {
        id: 'dialogue_test',
        steps: [
          {
            type: CutsceneStepType.DIALOGUE,
            speaker: 'Test Speaker',
            text: 'Hello world!',
            side: 'left',
          } as DialogueStep,
        ],
      };
      cutsceneSystem.registerCutscene(cutscene);

      let dialogueData: any = null;
      cutsceneSystem.events.on('showDialogue', (data: any) => {
        dialogueData = data;
      });

      cutsceneSystem.playCutscene('dialogue_test');

      expect(dialogueData).not.toBeNull();
      expect(dialogueData.speaker).toBe('Test Speaker');
      expect(dialogueData.text).toBe('Hello world!');
      expect(dialogueData.side).toBe('left');
    });

    it('should set waiting for input on dialogue step', () => {
      const cutscene = createSimpleCutscene('dialogue_test');
      cutsceneSystem.registerCutscene(cutscene);

      cutsceneSystem.playCutscene('dialogue_test');
      expect(cutsceneSystem.isWaitingForInput()).toBe(true);
    });

    it('should execute SET_FLAG step', () => {
      const cutscene: Cutscene = {
        id: 'flag_set_test',
        steps: [
          {
            type: CutsceneStepType.SET_FLAG,
            flag: 'test_flag',
            value: true,
          } as SetFlagStep,
        ],
      };
      cutsceneSystem.registerCutscene(cutscene);

      cutsceneSystem.playCutscene('flag_set_test');

      expect(storyFlags.getFlag('test_flag')).toBe(true);
    });

    it('should execute CHANGE_FRIENDSHIP step', () => {
      const cutscene: Cutscene = {
        id: 'friendship_test',
        steps: [
          {
            type: CutsceneStepType.CHANGE_FRIENDSHIP,
            mascotId: MascotId.CATBBI,
            amount: 2,
          } as ChangeFriendshipStep,
        ],
      };
      cutsceneSystem.registerCutscene(cutscene);

      const initialLevel = mapManager.getFriendshipLevel(MascotId.CATBBI);
      cutsceneSystem.playCutscene('friendship_test');

      expect(mapManager.getFriendshipLevel(MascotId.CATBBI)).toBe(initialLevel + 2);
    });
  });

  describe('choices', () => {
    it('should emit showChoices for choice step', () => {
      const cutscene: Cutscene = {
        id: 'choice_test',
        steps: [
          {
            type: CutsceneStepType.CHOICE,
            prompt: 'Choose wisely',
            choices: [
              { id: 'option_a', text: 'Option A' },
              { id: 'option_b', text: 'Option B' },
            ],
          } as ChoiceStep,
        ],
      };
      cutsceneSystem.registerCutscene(cutscene);

      let choiceData: any = null;
      cutsceneSystem.events.on('showChoices', (data: any) => {
        choiceData = data;
      });

      cutsceneSystem.playCutscene('choice_test');

      expect(choiceData).not.toBeNull();
      expect(choiceData.prompt).toBe('Choose wisely');
      expect(choiceData.choices.length).toBe(2);
    });

    it('should set waiting for choice', () => {
      const cutscene: Cutscene = {
        id: 'choice_test',
        steps: [
          {
            type: CutsceneStepType.CHOICE,
            choices: [{ id: 'option_a', text: 'Option A' }],
          } as ChoiceStep,
        ],
      };
      cutsceneSystem.registerCutscene(cutscene);

      cutsceneSystem.playCutscene('choice_test');
      expect(cutsceneSystem.isWaitingForChoice()).toBe(true);
    });

    it('should handle choice selection', () => {
      const cutscene: Cutscene = {
        id: 'choice_test',
        steps: [
          {
            type: CutsceneStepType.CHOICE,
            choices: [
              { id: 'option_a', text: 'Option A' },
              { id: 'option_b', text: 'Option B' },
            ],
          } as ChoiceStep,
        ],
      };
      cutsceneSystem.registerCutscene(cutscene);

      cutsceneSystem.playCutscene('choice_test');
      cutsceneSystem.handleChoice(0);

      expect(storyFlags.getChoice('choice_test')).toBe('option_a');
    });

    it('should apply choice consequences', () => {
      const cutscene: Cutscene = {
        id: 'choice_consequence',
        steps: [
          {
            type: CutsceneStepType.CHOICE,
            choices: [
              {
                id: 'good_choice',
                text: 'Be nice',
                consequence: {
                  flags: { 'was_nice': true },
                  friendship: { [MascotId.CATBBI]: 1 },
                },
              },
            ],
          } as ChoiceStep,
        ],
      };
      cutsceneSystem.registerCutscene(cutscene);

      const initialFriendship = mapManager.getFriendshipLevel(MascotId.CATBBI);
      cutsceneSystem.playCutscene('choice_consequence');
      cutsceneSystem.handleChoice(0);

      expect(storyFlags.getFlag('was_nice')).toBe(true);
      expect(mapManager.getFriendshipLevel(MascotId.CATBBI)).toBe(initialFriendship + 1);
    });

    it('should not advance if waiting for choice', () => {
      const cutscene: Cutscene = {
        id: 'choice_block_test',
        steps: [
          {
            type: CutsceneStepType.CHOICE,
            choices: [{ id: 'option_a', text: 'Option A' }],
          } as ChoiceStep,
          {
            type: CutsceneStepType.DIALOGUE,
            speaker: 'Test',
            text: 'After choice',
          } as DialogueStep,
        ],
      };
      cutsceneSystem.registerCutscene(cutscene);

      cutsceneSystem.playCutscene('choice_block_test');
      expect(cutsceneSystem.getCurrentStepIndex()).toBe(0);

      // Try to advance without making choice
      cutsceneSystem.advanceStep();
      expect(cutsceneSystem.getCurrentStepIndex()).toBe(0); // Should still be at 0
    });
  });

  describe('skip functionality', () => {
    it('should skip skippable cutscene', () => {
      const cutscene: Cutscene = {
        id: 'skippable',
        steps: [
          { type: CutsceneStepType.DIALOGUE, speaker: 'A', text: '1' } as DialogueStep,
          { type: CutsceneStepType.DIALOGUE, speaker: 'A', text: '2' } as DialogueStep,
        ],
        skippable: true,
      };
      cutsceneSystem.registerCutscene(cutscene);

      cutsceneSystem.playCutscene('skippable');
      const result = cutsceneSystem.skipCutscene();

      expect(result).toBe(true);
      expect(cutsceneSystem.isPlaying()).toBe(false);
      expect(storyFlags.isEventCompleted('skippable')).toBe(true);
    });

    it('should not skip non-skippable cutscene', () => {
      const cutscene: Cutscene = {
        id: 'unskippable',
        steps: [
          { type: CutsceneStepType.DIALOGUE, speaker: 'A', text: '1' } as DialogueStep,
        ],
        skippable: false,
      };
      cutsceneSystem.registerCutscene(cutscene);

      cutsceneSystem.playCutscene('unskippable');
      const result = cutsceneSystem.skipCutscene();

      expect(result).toBe(false);
      expect(cutsceneSystem.isPlaying()).toBe(true);
    });
  });

  describe('rewards', () => {
    it('should apply friendship rewards on completion', () => {
      const cutscene: Cutscene = {
        id: 'reward_test',
        steps: [
          { type: CutsceneStepType.DIALOGUE, speaker: 'A', text: '1' } as DialogueStep,
        ],
        rewards: {
          friendship: { [MascotId.DALRING]: 2 },
        },
      };
      cutsceneSystem.registerCutscene(cutscene);

      const initialLevel = mapManager.getFriendshipLevel(MascotId.DALRING);
      cutsceneSystem.playCutscene('reward_test');
      cutsceneSystem.advanceStep();

      expect(mapManager.getFriendshipLevel(MascotId.DALRING)).toBe(initialLevel + 2);
    });

    it('should apply flag rewards on completion', () => {
      const cutscene: Cutscene = {
        id: 'flag_reward_test',
        steps: [
          { type: CutsceneStepType.DIALOGUE, speaker: 'A', text: '1' } as DialogueStep,
        ],
        rewards: {
          flags: { 'reward_flag': true },
        },
      };
      cutsceneSystem.registerCutscene(cutscene);

      cutsceneSystem.playCutscene('flag_reward_test');
      cutsceneSystem.advanceStep();

      expect(storyFlags.getFlag('reward_flag')).toBe(true);
    });

    it('should unlock event on completion', () => {
      const cutscene: Cutscene = {
        id: 'unlock_test',
        steps: [
          { type: CutsceneStepType.DIALOGUE, speaker: 'A', text: '1' } as DialogueStep,
        ],
        rewards: {
          unlockEvent: 'unlocked_event',
        },
      };
      cutsceneSystem.registerCutscene(cutscene);

      cutsceneSystem.playCutscene('unlock_test');
      cutsceneSystem.advanceStep();

      expect(mapManager.isEventCompleted('unlocked_event')).toBe(true);
    });

    it('should emit giveItem for item rewards', () => {
      const cutscene: Cutscene = {
        id: 'item_reward_test',
        steps: [
          { type: CutsceneStepType.DIALOGUE, speaker: 'A', text: '1' } as DialogueStep,
        ],
        rewards: {
          items: [{ itemId: 'reward_item', quantity: 5 }],
        },
      };
      cutsceneSystem.registerCutscene(cutscene);

      let itemData: any = null;
      cutsceneSystem.events.on('giveItem', (data: any) => {
        itemData = data;
      });

      cutsceneSystem.playCutscene('item_reward_test');
      cutsceneSystem.advanceStep();

      expect(itemData).not.toBeNull();
      expect(itemData.itemId).toBe('reward_item');
      expect(itemData.quantity).toBe(5);
    });
  });

  describe('state getters', () => {
    it('should return state correctly', () => {
      const cutscene = createSimpleCutscene('state_test');
      cutsceneSystem.registerCutscene(cutscene);

      expect(cutsceneSystem.getState()).toBeNull();

      cutsceneSystem.playCutscene('state_test');

      const state = cutsceneSystem.getState();
      expect(state).not.toBeNull();
      expect(state?.cutsceneId).toBe('state_test');
      expect(state?.currentStepIndex).toBe(0);
      expect(state?.isPlaying).toBe(true);
    });
  });
});
