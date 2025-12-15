import Phaser from 'phaser';
import { GAME_SETTINGS } from '../config';
import { CutsceneSystem } from '../systems/CutsceneSystem';
import { FlashbackUI } from '../ui/FlashbackUI';
import { FriendshipSystem } from '../systems/FriendshipSystem';
import { MemorySystem } from '../systems/MemorySystem';
import {
  EndingId,
  FinalChoiceId,
  FINAL_CHOICE_START,
  getEndingData,
  getFinalChoices,
  canUnlockTrueHarmony,
} from '../data/endings';
import { getAllMascotIds } from '../data/mascots';

/**
 * EndingScene - Plays the final choice and ending sequences
 *
 * Features:
 * - Common start sequence for all endings
 * - Player choice to determine ending
 * - Full ending cutscene playback
 * - Transition to credits scene
 */
export class EndingScene extends Phaser.Scene {
  // Systems
  private cutsceneSystem!: CutsceneSystem;
  private friendshipSystem!: FriendshipSystem;
  private memorySystem!: MemorySystem;

  // UI
  private endingUI!: FlashbackUI;

  // Visual elements
  private background!: Phaser.GameObjects.Rectangle;
  private skipText!: Phaser.GameObjects.Text;

  // State
  private isComplete: boolean = false;
  private currentPhase: 'intro' | 'choice' | 'ending' = 'intro';
  private selectedEndingId: EndingId | null = null;
  private returnSceneKey: string = GAME_SETTINGS.SCENE_KEYS.MENU;

  // Cutscene IDs
  private readonly INTRO_CUTSCENE_ID = 'final_choice_intro';
  private readonly ENDING_CUTSCENE_ID = 'selected_ending';

  constructor() {
    super({ key: GAME_SETTINGS.SCENE_KEYS.ENDING });
  }

  /**
   * Initialize with optional return scene
   */
  init(data: { returnScene?: string }): void {
    this.returnSceneKey = data.returnScene || GAME_SETTINGS.SCENE_KEYS.MENU;
    this.isComplete = false;
    this.currentPhase = 'intro';
    this.selectedEndingId = null;
  }

  /**
   * Create the ending scene
   */
  create(): void {
    // Initialize systems
    this.cutsceneSystem = CutsceneSystem.getInstance();
    this.cutsceneSystem.initialize(this);
    this.friendshipSystem = FriendshipSystem.getInstance();
    this.memorySystem = MemorySystem.getInstance();

    // Create visual elements
    this.createBackground();
    this.createSkipPrompt();

    // Create UI
    this.endingUI = new FlashbackUI(this);

    // Setup cutscene events
    this.setupCutsceneEvents();

    // Setup input
    this.setupInput();

    // Start with fade in
    this.cameras.main.fadeIn(1000);

    // Show opening title
    this.showOpeningTitle();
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
      0x0a0a1a
    );
    this.background.setDepth(0);

    // Add some ambient particles for atmosphere
    this.createAmbientParticles();
  }

  /**
   * Create ambient particle effect
   */
  private createAmbientParticles(): void {
    // Create floating light particles
    for (let i = 0; i < 20; i++) {
      const particle = this.add.circle(
        Phaser.Math.Between(0, GAME_SETTINGS.CANVAS_WIDTH),
        Phaser.Math.Between(0, GAME_SETTINGS.CANVAS_HEIGHT),
        Phaser.Math.Between(1, 3),
        0xffffff,
        Phaser.Math.FloatBetween(0.1, 0.3)
      );
      particle.setDepth(1);

      // Float animation
      this.tweens.add({
        targets: particle,
        y: particle.y - Phaser.Math.Between(50, 150),
        alpha: 0,
        duration: Phaser.Math.Between(3000, 6000),
        repeat: -1,
        delay: Phaser.Math.Between(0, 3000),
        onRepeat: () => {
          particle.setPosition(
            Phaser.Math.Between(0, GAME_SETTINGS.CANVAS_WIDTH),
            GAME_SETTINGS.CANVAS_HEIGHT + 20
          );
          particle.setAlpha(Phaser.Math.FloatBetween(0.1, 0.3));
        },
      });
    }
  }

  /**
   * Create skip prompt
   */
  private createSkipPrompt(): void {
    this.skipText = this.add.text(
      GAME_SETTINGS.CANVAS_WIDTH - 20,
      20,
      '',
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
    this.cutsceneSystem.events.on('showDialogue', this.handleDialogue, this);
    this.cutsceneSystem.events.on('showChoices', this.handleCutsceneChoices, this);
    this.cutsceneSystem.events.on('fade', this.handleFade, this);
    this.cutsceneSystem.events.on('shakeCamera', this.handleShake, this);
    this.cutsceneSystem.events.on('cutsceneComplete', this.handleCutsceneComplete, this);
  }

  /**
   * Setup input handling
   */
  private setupInput(): void {
    this.input.keyboard?.on('keydown-SPACE', this.advanceDialogue, this);
    this.input.keyboard?.on('keydown-ENTER', this.advanceDialogue, this);
    this.input.on('pointerdown', this.advanceDialogue, this);
  }

  /**
   * Show opening title
   */
  private showOpeningTitle(): void {
    const title = this.add.text(
      GAME_SETTINGS.CANVAS_WIDTH / 2,
      GAME_SETTINGS.CANVAS_HEIGHT / 2 - 30,
      'THE FINAL CHOICE',
      {
        fontFamily: 'Arial',
        fontSize: '48px',
        fontStyle: 'bold',
        color: '#ffd700',
      }
    );
    title.setOrigin(0.5);
    title.setDepth(100);
    title.setAlpha(0);

    const subtitle = this.add.text(
      GAME_SETTINGS.CANVAS_WIDTH / 2,
      GAME_SETTINGS.CANVAS_HEIGHT / 2 + 30,
      'The moment of truth has arrived...',
      {
        fontFamily: 'Arial',
        fontSize: '20px',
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
      duration: 1000,
      ease: 'Power2',
    });

    // After delay, fade out and start intro cutscene
    this.time.delayedCall(3000, () => {
      this.tweens.add({
        targets: [title, subtitle],
        alpha: 0,
        duration: 500,
        ease: 'Power2',
        onComplete: () => {
          title.destroy();
          subtitle.destroy();
          this.startIntroCutscene();
        },
      });
    });
  }

  /**
   * Start the intro cutscene (common for all endings)
   */
  private startIntroCutscene(): void {
    this.currentPhase = 'intro';

    // Register intro cutscene
    this.cutsceneSystem.registerCutscene({
      id: this.INTRO_CUTSCENE_ID,
      title: 'The Final Choice',
      steps: FINAL_CHOICE_START,
      skippable: false,
      canReplay: true,
    });

    // Play intro
    this.cutsceneSystem.playCutscene(this.INTRO_CUTSCENE_ID);
  }

  /**
   * Show the final choice to the player
   */
  private showFinalChoice(): void {
    this.currentPhase = 'choice';

    // Check if player qualifies for True Harmony ending
    const allMascotsLevel = this.getMinMascotLevel();
    const fragmentsCollected = this.memorySystem.getCollectedCount();
    const canAccessTrueHarmony = canUnlockTrueHarmony(allMascotsLevel, fragmentsCollected);

    // Get available choices
    const choices = getFinalChoices(canAccessTrueHarmony);

    // Show choice UI
    this.endingUI.showChoices(
      'What will you tell them?',
      choices.map((c, index) => ({
        index,
        id: c.id,
        text: c.text,
      })),
      (choiceIndex) => {
        this.handleFinalChoice(choices[choiceIndex]);
      }
    );

    // If True Harmony is available, show a subtle hint
    if (canAccessTrueHarmony) {
      this.showTrueHarmonyHint();
    }
  }

  /**
   * Show hint that True Harmony is available
   */
  private showTrueHarmonyHint(): void {
    const hint = this.add.text(
      GAME_SETTINGS.CANVAS_WIDTH / 2,
      GAME_SETTINGS.CANVAS_HEIGHT - 50,
      'A new possibility has emerged...',
      {
        fontFamily: 'Arial',
        fontSize: '14px',
        color: '#ffd700',
        fontStyle: 'italic',
      }
    );
    hint.setOrigin(0.5);
    hint.setDepth(600);
    hint.setAlpha(0);

    // Fade in
    this.tweens.add({
      targets: hint,
      alpha: 1,
      duration: 1000,
      ease: 'Power2',
    });

    // Pulsing effect
    this.tweens.add({
      targets: hint,
      alpha: 0.5,
      duration: 1500,
      yoyo: true,
      repeat: -1,
      delay: 1000,
    });
  }

  /**
   * Handle the final choice selection
   */
  private handleFinalChoice(choice: { id: FinalChoiceId; text: string; endingId: EndingId }): void {
    this.selectedEndingId = choice.endingId;

    // Hide any hints
    this.children.list
      .filter((child) => child instanceof Phaser.GameObjects.Text && (child as Phaser.GameObjects.Text).text.includes('possibility'))
      .forEach((child) => child.destroy());

    // Start the selected ending
    this.startEndingCutscene(choice.endingId);
  }

  /**
   * Start the ending cutscene
   */
  private startEndingCutscene(endingId: EndingId): void {
    this.currentPhase = 'ending';

    const endingData = getEndingData(endingId);

    // Show ending title
    this.showEndingTitle(endingData.title, endingData.subtitle, () => {
      // Register and play ending cutscene
      this.cutsceneSystem.registerCutscene({
        id: this.ENDING_CUTSCENE_ID,
        title: endingData.title,
        steps: endingData.steps,
        skippable: false,
        canReplay: false,
      });

      this.cutsceneSystem.playCutscene(this.ENDING_CUTSCENE_ID);
    });
  }

  /**
   * Show ending title card
   */
  private showEndingTitle(title: string, subtitle: string, callback: () => void): void {
    // Fade to black first
    this.cameras.main.fadeOut(500);

    this.time.delayedCall(500, () => {
      const titleText = this.add.text(
        GAME_SETTINGS.CANVAS_WIDTH / 2,
        GAME_SETTINGS.CANVAS_HEIGHT / 2 - 20,
        title,
        {
          fontFamily: 'Arial',
          fontSize: '42px',
          fontStyle: 'bold',
          color: '#ffffff',
        }
      );
      titleText.setOrigin(0.5);
      titleText.setDepth(100);
      titleText.setAlpha(0);

      const subtitleText = this.add.text(
        GAME_SETTINGS.CANVAS_WIDTH / 2,
        GAME_SETTINGS.CANVAS_HEIGHT / 2 + 25,
        subtitle,
        {
          fontFamily: 'Arial',
          fontSize: '20px',
          color: '#cccccc',
          fontStyle: 'italic',
        }
      );
      subtitleText.setOrigin(0.5);
      subtitleText.setDepth(100);
      subtitleText.setAlpha(0);

      // Fade in
      this.cameras.main.fadeIn(500);

      this.tweens.add({
        targets: [titleText, subtitleText],
        alpha: 1,
        duration: 1000,
        ease: 'Power2',
      });

      // After delay, fade out and continue
      this.time.delayedCall(3000, () => {
        this.tweens.add({
          targets: [titleText, subtitleText],
          alpha: 0,
          duration: 500,
          ease: 'Power2',
          onComplete: () => {
            titleText.destroy();
            subtitleText.destroy();
            callback();
          },
        });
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
  }): void {
    // Skip section headers
    if (data.text.startsWith('*') && data.text.endsWith('*') && data.speaker === '') {
      // Show as narration
      this.endingUI.showDialogue('', data.text.replace(/\*/g, ''), 'default');
      return;
    }

    if (!data.text) {
      this.advanceDialogue();
      return;
    }

    this.endingUI.showDialogue(data.speaker, data.text, data.emotion);
  }

  /**
   * Handle cutscene choice step (different from final choice)
   */
  private handleCutsceneChoices(data: {
    prompt?: string;
    choices: Array<{ index: number; id: string; text: string }>;
  }): void {
    this.endingUI.showChoices(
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
  private handleCutsceneComplete(data: { cutsceneId: string }): void {
    if (data.cutsceneId === this.INTRO_CUTSCENE_ID) {
      // Intro complete, show final choice
      this.showFinalChoice();
    } else if (data.cutsceneId === this.ENDING_CUTSCENE_ID) {
      // Ending complete, show epilogue then go to credits
      this.showEpilogue();
    }
  }

  /**
   * Show epilogue text before credits
   */
  private showEpilogue(): void {
    if (!this.selectedEndingId) {
      this.goToCredits();
      return;
    }

    this.endingUI.hideAll();

    const endingData = getEndingData(this.selectedEndingId);
    const epilogueLines = endingData.epilogueText;

    // Fade to black
    this.cameras.main.fadeOut(1000);

    this.time.delayedCall(1000, () => {
      // Create epilogue container
      const container = this.add.container(0, 0);
      container.setDepth(200);

      // Background
      const bg = this.add.rectangle(
        GAME_SETTINGS.CANVAS_WIDTH / 2,
        GAME_SETTINGS.CANVAS_HEIGHT / 2,
        GAME_SETTINGS.CANVAS_WIDTH,
        GAME_SETTINGS.CANVAS_HEIGHT,
        0x000000
      );
      container.add(bg);

      // Show each line with delay
      let yOffset = GAME_SETTINGS.CANVAS_HEIGHT / 2 - (epilogueLines.length * 15);
      const textObjects: Phaser.GameObjects.Text[] = [];

      epilogueLines.forEach((line, index) => {
        const text = this.add.text(
          GAME_SETTINGS.CANVAS_WIDTH / 2,
          yOffset + index * 35,
          line,
          {
            fontFamily: 'Arial',
            fontSize: '18px',
            color: '#ffffff',
            align: 'center',
          }
        );
        text.setOrigin(0.5);
        text.setAlpha(0);
        container.add(text);
        textObjects.push(text);
      });

      // Fade in camera
      this.cameras.main.fadeIn(500);

      // Fade in each line sequentially
      textObjects.forEach((text, index) => {
        this.time.delayedCall(index * 800, () => {
          this.tweens.add({
            targets: text,
            alpha: 1,
            duration: 500,
            ease: 'Power2',
          });
        });
      });

      // After all text shown, wait then go to credits
      const totalDelay = epilogueLines.length * 800 + 3000;
      this.time.delayedCall(totalDelay, () => {
        this.tweens.add({
          targets: container,
          alpha: 0,
          duration: 1000,
          onComplete: () => {
            container.destroy();
            this.goToCredits();
          },
        });
      });
    });
  }

  /**
   * Go to credits scene
   */
  private goToCredits(): void {
    this.isComplete = true;
    this.cleanup();

    // Fade out and switch to credits
    this.cameras.main.fadeOut(1000, 0, 0, 0);
    this.time.delayedCall(1000, () => {
      this.scene.start(GAME_SETTINGS.SCENE_KEYS.CREDITS, {
        endingId: this.selectedEndingId,
        returnScene: this.returnSceneKey,
      });
    });
  }

  /**
   * Advance to next dialogue/step
   */
  private advanceDialogue(): void {
    if (this.isComplete) return;
    if (this.currentPhase === 'choice') return;

    if (this.cutsceneSystem.isWaitingForChoice()) return;

    if (this.cutsceneSystem.isWaitingForInput()) {
      this.endingUI.hideDialogue();
      this.cutsceneSystem.advanceStep();
    }
  }

  /**
   * Get minimum mascot friendship level
   */
  private getMinMascotLevel(): number {
    const mascotIds = getAllMascotIds();
    const levels = mascotIds.map(id => this.friendshipSystem.getLevel(id));
    return Math.min(...levels);
  }

  /**
   * Cleanup event listeners
   */
  private cleanup(): void {
    this.cutsceneSystem.events.off('showDialogue', this.handleDialogue, this);
    this.cutsceneSystem.events.off('showChoices', this.handleCutsceneChoices, this);
    this.cutsceneSystem.events.off('fade', this.handleFade, this);
    this.cutsceneSystem.events.off('shakeCamera', this.handleShake, this);
    this.cutsceneSystem.events.off('cutsceneComplete', this.handleCutsceneComplete, this);

    this.input.keyboard?.off('keydown-SPACE', this.advanceDialogue, this);
    this.input.keyboard?.off('keydown-ENTER', this.advanceDialogue, this);
    this.input.off('pointerdown', this.advanceDialogue, this);

    if (this.endingUI) {
      this.endingUI.destroy();
    }
  }
}
