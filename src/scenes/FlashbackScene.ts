import Phaser from 'phaser';
import { GAME_SETTINGS } from '../config';
import { CutsceneSystem, CutsceneStepType, DialogueStep, ChoiceStep } from '../systems/CutsceneSystem';
import { Flashback, getFlashback } from '../data/flashbacks';
import { FragmentId, getFragmentData } from '../data/memoryFragments';
import { FlashbackUI } from '../ui/FlashbackUI';

/**
 * FlashbackScene - Plays memory fragment flashback sequences
 *
 * Features:
 * - Full-screen cinematic presentation
 * - Dialogue with speaker names
 * - Screen effects (fade, shake)
 * - Player choices for branching narratives
 * - Skip functionality for skippable flashbacks
 */
export class FlashbackScene extends Phaser.Scene {
  // Systems
  private cutsceneSystem!: CutsceneSystem;

  // UI
  private flashbackUI!: FlashbackUI;

  // Current flashback data
  private currentFlashback: Flashback | null = null;
  private fragmentId: FragmentId | null = null;

  // Visual elements
  private background!: Phaser.GameObjects.Rectangle;
  private skipText!: Phaser.GameObjects.Text;

  // State
  private isComplete: boolean = false;
  private returnSceneKey: string = GAME_SETTINGS.SCENE_KEYS.GAME;

  constructor() {
    super({ key: GAME_SETTINGS.SCENE_KEYS.FLASHBACK });
  }

  /**
   * Initialize with flashback data
   */
  init(data: { fragmentId: FragmentId; returnScene?: string }): void {
    this.fragmentId = data.fragmentId;
    this.returnSceneKey = data.returnScene || GAME_SETTINGS.SCENE_KEYS.GAME;
    this.isComplete = false;
    this.currentFlashback = null;
  }

  /**
   * Create the flashback scene
   */
  create(): void {
    // Get flashback data
    if (this.fragmentId) {
      this.currentFlashback = getFlashback(this.fragmentId) || null;
    }

    if (!this.currentFlashback) {
      console.error('No flashback found for fragment:', this.fragmentId);
      this.returnToGame();
      return;
    }

    // Initialize systems
    this.cutsceneSystem = CutsceneSystem.getInstance();
    this.cutsceneSystem.initialize(this);

    // Create visual elements
    this.createBackground();
    this.createSkipPrompt();

    // Create UI
    this.flashbackUI = new FlashbackUI(this);

    // Setup cutscene events
    this.setupCutsceneEvents();

    // Setup input
    this.setupInput();

    // Register and play flashback
    this.registerFlashback();
    this.playFlashback();
  }

  /**
   * Create the background
   */
  private createBackground(): void {
    this.background = this.add.rectangle(
      GAME_SETTINGS.CANVAS_WIDTH / 2,
      GAME_SETTINGS.CANVAS_HEIGHT / 2,
      GAME_SETTINGS.CANVAS_WIDTH,
      GAME_SETTINGS.CANVAS_HEIGHT,
      0x000000
    );
    this.background.setDepth(0);
  }

  /**
   * Create skip prompt
   */
  private createSkipPrompt(): void {
    const canSkip = this.currentFlashback?.skippable ?? true;

    this.skipText = this.add.text(
      GAME_SETTINGS.CANVAS_WIDTH - 20,
      20,
      canSkip ? 'Press ESC to skip' : '',
      {
        fontFamily: 'Arial',
        fontSize: '14px',
        color: '#888888',
      }
    );
    this.skipText.setOrigin(1, 0);
    this.skipText.setDepth(1000);
    this.skipText.setAlpha(0.7);
  }

  /**
   * Setup cutscene event listeners
   */
  private setupCutsceneEvents(): void {
    // Dialogue events
    this.cutsceneSystem.events.on('showDialogue', this.handleDialogue, this);

    // Choice events
    this.cutsceneSystem.events.on('showChoices', this.handleChoices, this);

    // Fade events
    this.cutsceneSystem.events.on('fade', this.handleFade, this);

    // Shake events
    this.cutsceneSystem.events.on('shakeCamera', this.handleShake, this);

    // Completion event
    this.cutsceneSystem.events.on('cutsceneComplete', this.handleComplete, this);
  }

  /**
   * Setup input handling
   */
  private setupInput(): void {
    // Space/Enter to advance dialogue
    this.input.keyboard?.on('keydown-SPACE', this.advanceDialogue, this);
    this.input.keyboard?.on('keydown-ENTER', this.advanceDialogue, this);

    // Mouse click to advance
    this.input.on('pointerdown', this.advanceDialogue, this);

    // ESC to skip
    this.input.keyboard?.on('keydown-ESC', this.trySkip, this);
  }

  /**
   * Register flashback as cutscene
   */
  private registerFlashback(): void {
    if (!this.currentFlashback) return;

    this.cutsceneSystem.registerCutscene({
      id: this.currentFlashback.id,
      title: this.currentFlashback.title,
      steps: this.currentFlashback.steps,
      skippable: this.currentFlashback.skippable ?? true,
      canReplay: true,
    });
  }

  /**
   * Start playing the flashback
   */
  private playFlashback(): void {
    if (!this.currentFlashback) return;

    // Fade in
    this.cameras.main.fadeIn(500);

    // Show title
    this.showTitle();
  }

  /**
   * Show flashback title before starting
   */
  private showTitle(): void {
    if (!this.currentFlashback || !this.fragmentId) return;

    const fragmentData = getFragmentData(this.fragmentId);

    // Title text
    const title = this.add.text(
      GAME_SETTINGS.CANVAS_WIDTH / 2,
      GAME_SETTINGS.CANVAS_HEIGHT / 2 - 30,
      this.currentFlashback.title,
      {
        fontFamily: 'Arial',
        fontSize: '36px',
        color: '#ffffff',
        fontStyle: 'bold',
      }
    );
    title.setOrigin(0.5);
    title.setDepth(100);
    title.setAlpha(0);

    // Subtitle
    const subtitle = this.add.text(
      GAME_SETTINGS.CANVAS_WIDTH / 2,
      GAME_SETTINGS.CANVAS_HEIGHT / 2 + 20,
      `Memory Fragment ${this.fragmentId}`,
      {
        fontFamily: 'Arial',
        fontSize: '18px',
        color: '#aaaaaa',
      }
    );
    subtitle.setOrigin(0.5);
    subtitle.setDepth(100);
    subtitle.setAlpha(0);

    // Fade in title
    this.tweens.add({
      targets: [title, subtitle],
      alpha: 1,
      duration: 500,
      ease: 'Power2',
    });

    // After delay, fade out and start cutscene
    this.time.delayedCall(2500, () => {
      this.tweens.add({
        targets: [title, subtitle],
        alpha: 0,
        duration: 500,
        ease: 'Power2',
        onComplete: () => {
          title.destroy();
          subtitle.destroy();
          this.cutsceneSystem.playCutscene(this.currentFlashback!.id);
        },
      });
    });
  }

  /**
   * Handle dialogue step
   */
  private handleDialogue(data: {
    speaker: string;
    speakerId?: string;
    text: string;
    portrait?: string;
    emotion?: string;
    side?: 'left' | 'right';
  }): void {
    // Skip section headers (empty speaker with marker text)
    if (data.text.startsWith('*') && data.text.endsWith('*') && data.speaker === '') {
      this.advanceDialogue();
      return;
    }

    // Skip empty text
    if (!data.text) {
      this.advanceDialogue();
      return;
    }

    this.flashbackUI.showDialogue(data.speaker, data.text, data.emotion);
  }

  /**
   * Handle choices step
   */
  private handleChoices(data: {
    prompt?: string;
    choices: Array<{ index: number; id: string; text: string }>;
  }): void {
    this.flashbackUI.showChoices(
      data.prompt || 'What will you do?',
      data.choices,
      (choiceIndex: number) => {
        this.cutsceneSystem.handleChoice(choiceIndex);
      }
    );
  }

  /**
   * Handle fade step
   */
  private handleFade(data: {
    direction: 'in' | 'out';
    duration: number;
    color: { r: number; g: number; b: number };
  }): void {
    const { direction, duration, color } = data;

    if (direction === 'out') {
      this.cameras.main.fadeOut(duration, color.r, color.g, color.b);
    } else {
      this.cameras.main.fadeIn(duration, color.r, color.g, color.b);
    }
  }

  /**
   * Handle camera shake step
   */
  private handleShake(data: { duration: number; intensity: number }): void {
    this.cameras.main.shake(data.duration, data.intensity);
  }

  /**
   * Handle cutscene completion
   */
  private handleComplete(data: { cutsceneId: string }): void {
    this.isComplete = true;

    // Show completion message
    this.flashbackUI.hideAll();

    const completeText = this.add.text(
      GAME_SETTINGS.CANVAS_WIDTH / 2,
      GAME_SETTINGS.CANVAS_HEIGHT / 2,
      'Press any key to continue...',
      {
        fontFamily: 'Arial',
        fontSize: '20px',
        color: '#ffffff',
      }
    );
    completeText.setOrigin(0.5);
    completeText.setDepth(100);
    completeText.setAlpha(0);

    // Fade in
    this.tweens.add({
      targets: completeText,
      alpha: 1,
      duration: 500,
      ease: 'Power2',
    });

    // Wait for any key to return
    this.input.keyboard?.once('keydown', () => {
      this.returnToGame();
    });
    this.input.once('pointerdown', () => {
      this.returnToGame();
    });
  }

  /**
   * Advance to next dialogue/step
   */
  private advanceDialogue(): void {
    if (this.isComplete) return;

    // Don't advance if choices are showing
    if (this.cutsceneSystem.isWaitingForChoice()) return;

    // Hide current dialogue and advance
    if (this.cutsceneSystem.isWaitingForInput()) {
      this.flashbackUI.hideDialogue();
      this.cutsceneSystem.advanceStep();
    }
  }

  /**
   * Try to skip the flashback
   */
  private trySkip(): void {
    if (this.isComplete) return;

    if (this.cutsceneSystem.skipCutscene()) {
      // Skipped successfully
      this.returnToGame();
    }
  }

  /**
   * Return to the game scene
   */
  private returnToGame(): void {
    // Cleanup
    this.cleanup();

    // Fade out and switch scenes
    this.cameras.main.fadeOut(500, 0, 0, 0);
    this.time.delayedCall(500, () => {
      this.scene.stop();
      this.scene.resume(this.returnSceneKey);
    });
  }

  /**
   * Cleanup event listeners
   */
  private cleanup(): void {
    // Remove cutscene event listeners
    this.cutsceneSystem.events.off('showDialogue', this.handleDialogue, this);
    this.cutsceneSystem.events.off('showChoices', this.handleChoices, this);
    this.cutsceneSystem.events.off('fade', this.handleFade, this);
    this.cutsceneSystem.events.off('shakeCamera', this.handleShake, this);
    this.cutsceneSystem.events.off('cutsceneComplete', this.handleComplete, this);

    // Remove input listeners
    this.input.keyboard?.off('keydown-SPACE', this.advanceDialogue, this);
    this.input.keyboard?.off('keydown-ENTER', this.advanceDialogue, this);
    this.input.keyboard?.off('keydown-ESC', this.trySkip, this);
    this.input.off('pointerdown', this.advanceDialogue, this);

    // Destroy UI
    if (this.flashbackUI) {
      this.flashbackUI.destroy();
    }
  }
}
