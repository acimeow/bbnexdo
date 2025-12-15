import Phaser from 'phaser';
import { StoryFlags, FlagValue } from './StoryFlags';
import { MascotId } from '../data/mascots';
import { MapManager } from './MapManager';

/**
 * Types of cutscene steps
 */
export enum CutsceneStepType {
  DIALOGUE = 'DIALOGUE',
  MOVE = 'MOVE',
  ANIMATION = 'ANIMATION',
  FADE = 'FADE',
  WAIT = 'WAIT',
  CHOICE = 'CHOICE',
  SET_FLAG = 'SET_FLAG',
  GIVE_ITEM = 'GIVE_ITEM',
  CHANGE_FRIENDSHIP = 'CHANGE_FRIENDSHIP',
  PLAY_SOUND = 'PLAY_SOUND',
  SHAKE_CAMERA = 'SHAKE_CAMERA',
  EMOTE = 'EMOTE',
}

/**
 * Dialogue step - show a line of dialogue
 */
export interface DialogueStep {
  type: CutsceneStepType.DIALOGUE;
  speaker: string;
  speakerId?: MascotId | 'player';
  text: string;
  portrait?: string;
  emotion?: string;
  side?: 'left' | 'right';
  autoAdvance?: number; // ms to auto-advance (0 = wait for input)
}

/**
 * Move step - move a character to position
 */
export interface MoveStep {
  type: CutsceneStepType.MOVE;
  target: MascotId | 'player';
  x: number;
  y: number;
  duration: number;
  ease?: string;
  waitForComplete?: boolean;
}

/**
 * Animation step - play an animation
 */
export interface AnimationStep {
  type: CutsceneStepType.ANIMATION;
  target: MascotId | 'player';
  animation: string;
  loop?: boolean;
  waitForComplete?: boolean;
}

/**
 * Fade step - fade in/out
 */
export interface FadeStep {
  type: CutsceneStepType.FADE;
  direction: 'in' | 'out';
  duration: number;
  color?: { r: number; g: number; b: number };
}

/**
 * Wait step - pause for duration
 */
export interface WaitStep {
  type: CutsceneStepType.WAIT;
  duration: number;
}

/**
 * Choice step - player decision
 */
export interface ChoiceStep {
  type: CutsceneStepType.CHOICE;
  prompt?: string;
  choices: {
    id: string;
    text: string;
    nextStepId?: string; // Jump to specific step
    consequence?: {
      flags?: Record<string, FlagValue>;
      friendship?: Record<MascotId, number>;
    };
  }[];
}

/**
 * Set flag step - set a story flag
 */
export interface SetFlagStep {
  type: CutsceneStepType.SET_FLAG;
  flag: string;
  value: FlagValue;
}

/**
 * Give item step - add item to inventory
 */
export interface GiveItemStep {
  type: CutsceneStepType.GIVE_ITEM;
  itemId: string;
  quantity?: number;
  showNotification?: boolean;
}

/**
 * Change friendship step - modify mascot friendship
 */
export interface ChangeFriendshipStep {
  type: CutsceneStepType.CHANGE_FRIENDSHIP;
  mascotId: MascotId;
  amount: number;
  showNotification?: boolean;
}

/**
 * Play sound step
 */
export interface PlaySoundStep {
  type: CutsceneStepType.PLAY_SOUND;
  soundKey: string;
  volume?: number;
}

/**
 * Shake camera step
 */
export interface ShakeCameraStep {
  type: CutsceneStepType.SHAKE_CAMERA;
  duration: number;
  intensity?: number;
}

/**
 * Show emote step
 */
export interface EmoteStep {
  type: CutsceneStepType.EMOTE;
  target: MascotId | 'player';
  emote: string;
  duration?: number;
}

/**
 * Union type for all step types
 */
export type CutsceneStep =
  | DialogueStep
  | MoveStep
  | AnimationStep
  | FadeStep
  | WaitStep
  | ChoiceStep
  | SetFlagStep
  | GiveItemStep
  | ChangeFriendshipStep
  | PlaySoundStep
  | ShakeCameraStep
  | EmoteStep;

/**
 * Requirements for triggering a cutscene
 */
export interface CutsceneRequirements {
  friendship?: Record<MascotId, number>;
  flags?: Record<string, FlagValue>;
  items?: string[];
  events?: string[];
  notEvents?: string[]; // Events that must NOT be completed
}

/**
 * Rewards given after completing a cutscene
 */
export interface CutsceneRewards {
  friendship?: Record<MascotId, number>;
  items?: { itemId: string; quantity: number }[];
  flags?: Record<string, FlagValue>;
  unlockEvent?: string;
}

/**
 * Complete cutscene definition
 */
export interface Cutscene {
  id: string;
  title?: string;
  steps: CutsceneStep[];
  requirements?: CutsceneRequirements;
  rewards?: CutsceneRewards;
  skippable?: boolean;
  canReplay?: boolean;
}

/**
 * Cutscene playback state
 */
export interface CutsceneState {
  cutsceneId: string;
  currentStepIndex: number;
  isPlaying: boolean;
  isPaused: boolean;
  isWaitingForInput: boolean;
  isWaitingForChoice: boolean;
  selectedBranch?: string;
}

/**
 * CutsceneSystem - Manages playback of scripted story sequences
 *
 * Features:
 * - Multiple step types (dialogue, movement, animation, etc.)
 * - Branching via player choices
 * - Requirement checking for triggering
 * - Reward distribution on completion
 * - Skip functionality
 */
export class CutsceneSystem {
  private static instance: CutsceneSystem | null = null;

  private scene: Phaser.Scene | null = null;
  private storyFlags: StoryFlags;
  private mapManager: MapManager;

  // Cutscene storage
  private cutscenes: Map<string, Cutscene>;

  // Playback state
  private state: CutsceneState | null = null;
  private currentCutscene: Cutscene | null = null;

  // Step labeled for branching
  private stepLabels: Map<string, number>; // label -> step index

  // Event emitter
  public events: Phaser.Events.EventEmitter;

  private constructor() {
    this.cutscenes = new Map();
    this.stepLabels = new Map();
    this.storyFlags = StoryFlags.getInstance();
    this.mapManager = MapManager.getInstance();
    this.events = new Phaser.Events.EventEmitter();
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): CutsceneSystem {
    if (!CutsceneSystem.instance) {
      CutsceneSystem.instance = new CutsceneSystem();
    }
    return CutsceneSystem.instance;
  }

  /**
   * Initialize with scene reference
   */
  public initialize(scene: Phaser.Scene): void {
    this.scene = scene;
  }

  // =============================================================
  // CUTSCENE REGISTRATION
  // =============================================================

  /**
   * Register a cutscene
   */
  public registerCutscene(cutscene: Cutscene): void {
    this.cutscenes.set(cutscene.id, cutscene);
  }

  /**
   * Register multiple cutscenes
   */
  public registerCutscenes(cutscenes: Cutscene[]): void {
    cutscenes.forEach(c => this.registerCutscene(c));
  }

  /**
   * Get cutscene by ID
   */
  public getCutscene(cutsceneId: string): Cutscene | undefined {
    return this.cutscenes.get(cutsceneId);
  }

  /**
   * Check if cutscene exists
   */
  public hasCutscene(cutsceneId: string): boolean {
    return this.cutscenes.has(cutsceneId);
  }

  // =============================================================
  // REQUIREMENT CHECKING
  // =============================================================

  /**
   * Check if cutscene requirements are met
   */
  public canPlayCutscene(cutsceneId: string): boolean {
    const cutscene = this.cutscenes.get(cutsceneId);
    if (!cutscene) return false;

    // Check if already completed (and not replayable)
    if (!cutscene.canReplay && this.storyFlags.isEventCompleted(cutsceneId)) {
      return false;
    }

    return this.checkRequirements(cutscene.requirements);
  }

  /**
   * Check requirements object
   */
  public checkRequirements(requirements?: CutsceneRequirements): boolean {
    if (!requirements) return true;

    // Check friendship levels
    if (requirements.friendship) {
      for (const [mascotId, level] of Object.entries(requirements.friendship)) {
        const currentLevel = this.mapManager.getFriendshipLevel(mascotId);
        if (currentLevel < level) return false;
      }
    }

    // Check story flags
    if (requirements.flags) {
      for (const [flag, value] of Object.entries(requirements.flags)) {
        if (!this.storyFlags.isFlagValue(flag, value)) return false;
      }
    }

    // Check items
    if (requirements.items) {
      for (const itemId of requirements.items) {
        if (!this.mapManager.hasItem(itemId)) return false;
      }
    }

    // Check completed events
    if (requirements.events) {
      for (const eventId of requirements.events) {
        if (!this.storyFlags.isEventCompleted(eventId)) return false;
      }
    }

    // Check events that must NOT be completed
    if (requirements.notEvents) {
      for (const eventId of requirements.notEvents) {
        if (this.storyFlags.isEventCompleted(eventId)) return false;
      }
    }

    return true;
  }

  // =============================================================
  // PLAYBACK CONTROL
  // =============================================================

  /**
   * Start playing a cutscene
   */
  public playCutscene(cutsceneId: string): boolean {
    const cutscene = this.cutscenes.get(cutsceneId);
    if (!cutscene) {
      console.warn(`Cutscene not found: ${cutsceneId}`);
      return false;
    }

    if (!this.canPlayCutscene(cutsceneId)) {
      console.warn(`Cannot play cutscene: ${cutsceneId} - requirements not met`);
      return false;
    }

    // Initialize state
    this.currentCutscene = cutscene;
    this.state = {
      cutsceneId,
      currentStepIndex: 0,
      isPlaying: true,
      isPaused: false,
      isWaitingForInput: false,
      isWaitingForChoice: false,
    };

    // Build step labels for branching
    this.buildStepLabels(cutscene);

    // Emit start event
    this.events.emit('cutsceneStart', { cutsceneId, cutscene });

    // Execute first step
    this.executeCurrentStep();

    return true;
  }

  /**
   * Build step labels map for branching
   */
  private buildStepLabels(cutscene: Cutscene): void {
    this.stepLabels.clear();
    // Steps can have an `id` field for labeled jumps
    cutscene.steps.forEach((step, index) => {
      if ((step as any).id) {
        this.stepLabels.set((step as any).id, index);
      }
    });
  }

  /**
   * Advance to next step
   */
  public advanceStep(): void {
    if (!this.state || !this.currentCutscene || !this.state.isPlaying) return;

    // If waiting for choice, ignore advance
    if (this.state.isWaitingForChoice) return;

    this.state.isWaitingForInput = false;
    this.state.currentStepIndex++;

    // Check if cutscene is complete
    if (this.state.currentStepIndex >= this.currentCutscene.steps.length) {
      this.completeCutscene();
      return;
    }

    this.executeCurrentStep();
  }

  /**
   * Handle player choice selection
   */
  public handleChoice(choiceIndex: number): void {
    if (!this.state || !this.currentCutscene || !this.state.isWaitingForChoice) return;

    const currentStep = this.currentCutscene.steps[this.state.currentStepIndex] as ChoiceStep;
    if (currentStep.type !== CutsceneStepType.CHOICE) return;

    const choice = currentStep.choices[choiceIndex];
    if (!choice) return;

    // Record the choice
    this.storyFlags.recordChoice(this.state.cutsceneId, choice.id);

    // Apply consequences
    if (choice.consequence) {
      if (choice.consequence.flags) {
        for (const [flag, value] of Object.entries(choice.consequence.flags)) {
          this.storyFlags.setFlag(flag, value);
        }
      }
      if (choice.consequence.friendship) {
        for (const [mascotId, amount] of Object.entries(choice.consequence.friendship)) {
          this.changeFriendship(mascotId as MascotId, amount);
        }
      }
    }

    // Emit choice event
    this.events.emit('choiceMade', {
      cutsceneId: this.state.cutsceneId,
      choiceId: choice.id,
      choiceIndex,
    });

    this.state.isWaitingForChoice = false;

    // Jump to specific step if specified
    if (choice.nextStepId && this.stepLabels.has(choice.nextStepId)) {
      this.state.currentStepIndex = this.stepLabels.get(choice.nextStepId)!;
      this.executeCurrentStep();
    } else {
      // Otherwise advance normally
      this.advanceStep();
    }
  }

  /**
   * Skip the current cutscene (if skippable)
   */
  public skipCutscene(): boolean {
    if (!this.state || !this.currentCutscene) return false;

    if (!this.currentCutscene.skippable) {
      return false;
    }

    // Jump directly to completion
    this.completeCutscene();
    return true;
  }

  /**
   * Pause cutscene playback
   */
  public pauseCutscene(): void {
    if (this.state) {
      this.state.isPaused = true;
      this.events.emit('cutscenePaused');
    }
  }

  /**
   * Resume cutscene playback
   */
  public resumeCutscene(): void {
    if (this.state) {
      this.state.isPaused = false;
      this.events.emit('cutsceneResumed');
    }
  }

  // =============================================================
  // STEP EXECUTION
  // =============================================================

  /**
   * Execute the current step
   */
  private executeCurrentStep(): void {
    if (!this.state || !this.currentCutscene) return;

    const step = this.currentCutscene.steps[this.state.currentStepIndex];
    if (!step) {
      this.completeCutscene();
      return;
    }

    // Emit step event
    this.events.emit('stepStart', {
      step,
      stepIndex: this.state.currentStepIndex,
      cutsceneId: this.state.cutsceneId,
    });

    // Execute based on step type
    switch (step.type) {
      case CutsceneStepType.DIALOGUE:
        this.executeDialogueStep(step);
        break;
      case CutsceneStepType.MOVE:
        this.executeMoveStep(step);
        break;
      case CutsceneStepType.ANIMATION:
        this.executeAnimationStep(step);
        break;
      case CutsceneStepType.FADE:
        this.executeFadeStep(step);
        break;
      case CutsceneStepType.WAIT:
        this.executeWaitStep(step);
        break;
      case CutsceneStepType.CHOICE:
        this.executeChoiceStep(step);
        break;
      case CutsceneStepType.SET_FLAG:
        this.executeSetFlagStep(step);
        break;
      case CutsceneStepType.GIVE_ITEM:
        this.executeGiveItemStep(step);
        break;
      case CutsceneStepType.CHANGE_FRIENDSHIP:
        this.executeChangeFriendshipStep(step);
        break;
      case CutsceneStepType.PLAY_SOUND:
        this.executePlaySoundStep(step);
        break;
      case CutsceneStepType.SHAKE_CAMERA:
        this.executeShakeCameraStep(step);
        break;
      case CutsceneStepType.EMOTE:
        this.executeEmoteStep(step);
        break;
    }
  }

  /**
   * Execute dialogue step
   */
  private executeDialogueStep(step: DialogueStep): void {
    this.state!.isWaitingForInput = true;

    this.events.emit('showDialogue', {
      speaker: step.speaker,
      speakerId: step.speakerId,
      text: step.text,
      portrait: step.portrait,
      emotion: step.emotion,
      side: step.side || 'left',
    });

    // Auto-advance if specified
    if (step.autoAdvance && step.autoAdvance > 0 && this.scene) {
      this.scene.time.delayedCall(step.autoAdvance, () => {
        if (this.state?.isWaitingForInput) {
          this.advanceStep();
        }
      });
    }
  }

  /**
   * Execute move step
   */
  private executeMoveStep(step: MoveStep): void {
    this.events.emit('moveCharacter', {
      target: step.target,
      x: step.x,
      y: step.y,
      duration: step.duration,
      ease: step.ease || 'Linear',
    });

    if (step.waitForComplete !== false) {
      // Wait for move to complete
      if (this.scene) {
        this.scene.time.delayedCall(step.duration, () => {
          this.advanceStep();
        });
      }
    } else {
      // Don't wait, advance immediately
      this.advanceStep();
    }
  }

  /**
   * Execute animation step
   */
  private executeAnimationStep(step: AnimationStep): void {
    this.events.emit('playAnimation', {
      target: step.target,
      animation: step.animation,
      loop: step.loop || false,
    });

    // For animations, usually advance immediately unless waitForComplete
    if (!step.waitForComplete) {
      this.advanceStep();
    }
    // If waitForComplete, UI must call advanceStep when animation ends
  }

  /**
   * Execute fade step
   */
  private executeFadeStep(step: FadeStep): void {
    const color = step.color || { r: 0, g: 0, b: 0 };

    this.events.emit('fade', {
      direction: step.direction,
      duration: step.duration,
      color,
    });

    // Wait for fade to complete
    if (this.scene) {
      this.scene.time.delayedCall(step.duration, () => {
        this.advanceStep();
      });
    }
  }

  /**
   * Execute wait step
   */
  private executeWaitStep(step: WaitStep): void {
    if (this.scene) {
      this.scene.time.delayedCall(step.duration, () => {
        this.advanceStep();
      });
    }
  }

  /**
   * Execute choice step
   */
  private executeChoiceStep(step: ChoiceStep): void {
    this.state!.isWaitingForChoice = true;

    this.events.emit('showChoices', {
      prompt: step.prompt,
      choices: step.choices.map((c, i) => ({
        index: i,
        id: c.id,
        text: c.text,
      })),
    });
  }

  /**
   * Execute set flag step
   */
  private executeSetFlagStep(step: SetFlagStep): void {
    this.storyFlags.setFlag(step.flag, step.value);

    this.events.emit('flagSet', {
      flag: step.flag,
      value: step.value,
    });

    this.advanceStep();
  }

  /**
   * Execute give item step
   */
  private executeGiveItemStep(step: GiveItemStep): void {
    this.events.emit('giveItem', {
      itemId: step.itemId,
      quantity: step.quantity || 1,
      showNotification: step.showNotification !== false,
    });

    // Mark item as obtained in MapManager
    this.mapManager.unlockItem(step.itemId);

    this.advanceStep();
  }

  /**
   * Execute change friendship step
   */
  private executeChangeFriendshipStep(step: ChangeFriendshipStep): void {
    this.changeFriendship(step.mascotId, step.amount);

    this.events.emit('friendshipChanged', {
      mascotId: step.mascotId,
      amount: step.amount,
      showNotification: step.showNotification !== false,
    });

    this.advanceStep();
  }

  /**
   * Execute play sound step
   */
  private executePlaySoundStep(step: PlaySoundStep): void {
    this.events.emit('playSound', {
      soundKey: step.soundKey,
      volume: step.volume ?? 1,
    });

    this.advanceStep();
  }

  /**
   * Execute shake camera step
   */
  private executeShakeCameraStep(step: ShakeCameraStep): void {
    this.events.emit('shakeCamera', {
      duration: step.duration,
      intensity: step.intensity ?? 0.01,
    });

    // Wait for shake to complete
    if (this.scene) {
      this.scene.time.delayedCall(step.duration, () => {
        this.advanceStep();
      });
    }
  }

  /**
   * Execute emote step
   */
  private executeEmoteStep(step: EmoteStep): void {
    this.events.emit('showEmote', {
      target: step.target,
      emote: step.emote,
      duration: step.duration || 1000,
    });

    // Wait for emote to finish
    if (this.scene) {
      this.scene.time.delayedCall(step.duration || 1000, () => {
        this.advanceStep();
      });
    }
  }

  // =============================================================
  // COMPLETION
  // =============================================================

  /**
   * Complete the current cutscene
   */
  private completeCutscene(): void {
    if (!this.state || !this.currentCutscene) return;

    const cutsceneId = this.state.cutsceneId;
    const rewards = this.currentCutscene.rewards;

    // Mark as completed
    this.storyFlags.completeEvent(cutsceneId);

    // Apply rewards
    if (rewards) {
      // Friendship rewards
      if (rewards.friendship) {
        for (const [mascotId, amount] of Object.entries(rewards.friendship)) {
          this.changeFriendship(mascotId as MascotId, amount);
        }
      }

      // Item rewards
      if (rewards.items) {
        for (const item of rewards.items) {
          this.mapManager.unlockItem(item.itemId);
          this.events.emit('giveItem', {
            itemId: item.itemId,
            quantity: item.quantity,
            showNotification: true,
          });
        }
      }

      // Flag rewards
      if (rewards.flags) {
        for (const [flag, value] of Object.entries(rewards.flags)) {
          this.storyFlags.setFlag(flag, value);
        }
      }

      // Unlock event
      if (rewards.unlockEvent) {
        this.mapManager.completeEvent(rewards.unlockEvent);
      }
    }

    // Emit completion event
    this.events.emit('cutsceneComplete', {
      cutsceneId,
      rewards,
    });

    // Clear state
    this.state = null;
    this.currentCutscene = null;
    this.stepLabels.clear();
  }

  // =============================================================
  // HELPERS
  // =============================================================

  /**
   * Change friendship level (helper)
   */
  private changeFriendship(mascotId: MascotId, amount: number): void {
    const current = this.mapManager.getFriendshipLevel(mascotId);
    const newLevel = Math.max(0, Math.min(10, current + amount));
    this.mapManager.setFriendshipLevel(mascotId, newLevel);
  }

  // =============================================================
  // STATE GETTERS
  // =============================================================

  /**
   * Check if a cutscene is currently playing
   */
  public isPlaying(): boolean {
    return this.state?.isPlaying ?? false;
  }

  /**
   * Check if waiting for player input
   */
  public isWaitingForInput(): boolean {
    return this.state?.isWaitingForInput ?? false;
  }

  /**
   * Check if waiting for choice
   */
  public isWaitingForChoice(): boolean {
    return this.state?.isWaitingForChoice ?? false;
  }

  /**
   * Get current state
   */
  public getState(): CutsceneState | null {
    return this.state ? { ...this.state } : null;
  }

  /**
   * Get current cutscene ID
   */
  public getCurrentCutsceneId(): string | null {
    return this.state?.cutsceneId ?? null;
  }

  /**
   * Get current step index
   */
  public getCurrentStepIndex(): number {
    return this.state?.currentStepIndex ?? -1;
  }

  /**
   * Get total step count for current cutscene
   */
  public getTotalSteps(): number {
    return this.currentCutscene?.steps.length ?? 0;
  }

  // =============================================================
  // CLEANUP
  // =============================================================

  /**
   * Clean up
   */
  public destroy(): void {
    this.state = null;
    this.currentCutscene = null;
    this.cutscenes.clear();
    this.stepLabels.clear();
    this.scene = null;
    this.events.removeAllListeners();
  }

  /**
   * Reset singleton (for testing)
   */
  public static reset(): void {
    if (CutsceneSystem.instance) {
      CutsceneSystem.instance.destroy();
      CutsceneSystem.instance = null;
    }
  }
}
