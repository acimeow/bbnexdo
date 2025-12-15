import Phaser from 'phaser';
import { GAME_SETTINGS } from '../config';

/**
 * FlashbackUI - Renders dialogue and choices during flashback sequences
 *
 * Features:
 * - Dialogue box with speaker name and text
 * - Emotion indicators for speakers
 * - Choice selection UI
 * - Typewriter text effect
 * - Smooth transitions
 */
export class FlashbackUI {
  private scene: Phaser.Scene;

  // Dialogue elements
  private dialogueContainer!: Phaser.GameObjects.Container;
  private dialogueBox!: Phaser.GameObjects.Rectangle;
  private dialogueBorder!: Phaser.GameObjects.Rectangle;
  private speakerText!: Phaser.GameObjects.Text;
  private dialogueText!: Phaser.GameObjects.Text;
  private continuePrompt!: Phaser.GameObjects.Text;

  // Choice elements
  private choiceContainer!: Phaser.GameObjects.Container;
  private choicePrompt!: Phaser.GameObjects.Text;
  private choiceButtons: Phaser.GameObjects.Container[] = [];

  // State
  private isDialogueVisible: boolean = false;
  private isChoicesVisible: boolean = false;
  private currentChoiceCallback: ((index: number) => void) | null = null;

  // Layout constants
  private readonly BOX_WIDTH = 700;
  private readonly BOX_HEIGHT = 140;
  private readonly BOX_PADDING = 20;
  private readonly DEPTH = 500;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.createDialogueElements();
    this.createChoiceElements();
  }

  // =============================================================
  // DIALOGUE CREATION
  // =============================================================

  /**
   * Create dialogue UI elements
   */
  private createDialogueElements(): void {
    const centerX = GAME_SETTINGS.CANVAS_WIDTH / 2;
    const boxY = GAME_SETTINGS.CANVAS_HEIGHT - this.BOX_HEIGHT / 2 - 30;

    // Container
    this.dialogueContainer = this.scene.add.container(0, 0);
    this.dialogueContainer.setDepth(this.DEPTH);
    this.dialogueContainer.setAlpha(0);
    this.dialogueContainer.setVisible(false);

    // Box background
    this.dialogueBox = this.scene.add.rectangle(
      centerX,
      boxY,
      this.BOX_WIDTH,
      this.BOX_HEIGHT,
      0x1a1a2e,
      0.95
    );

    // Box border
    this.dialogueBorder = this.scene.add.rectangle(
      centerX,
      boxY,
      this.BOX_WIDTH + 4,
      this.BOX_HEIGHT + 4,
      0x4a4a6a,
      1
    );
    this.dialogueBorder.setStrokeStyle(2, 0x6a6a8a);

    // Speaker name
    this.speakerText = this.scene.add.text(
      centerX - this.BOX_WIDTH / 2 + this.BOX_PADDING,
      boxY - this.BOX_HEIGHT / 2 + 15,
      '',
      {
        fontFamily: 'Arial',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#ffd700',
      }
    );

    // Dialogue text
    this.dialogueText = this.scene.add.text(
      centerX - this.BOX_WIDTH / 2 + this.BOX_PADDING,
      boxY - this.BOX_HEIGHT / 2 + 45,
      '',
      {
        fontFamily: 'Arial',
        fontSize: '16px',
        color: '#ffffff',
        wordWrap: { width: this.BOX_WIDTH - this.BOX_PADDING * 2 },
        lineSpacing: 6,
      }
    );

    // Continue prompt
    this.continuePrompt = this.scene.add.text(
      centerX + this.BOX_WIDTH / 2 - this.BOX_PADDING,
      boxY + this.BOX_HEIGHT / 2 - 25,
      'Click or press SPACE to continue',
      {
        fontFamily: 'Arial',
        fontSize: '12px',
        color: '#888888',
      }
    );
    this.continuePrompt.setOrigin(1, 0.5);

    // Pulsing animation for continue prompt
    this.scene.tweens.add({
      targets: this.continuePrompt,
      alpha: 0.5,
      duration: 800,
      yoyo: true,
      repeat: -1,
    });

    // Add all to container (order matters for depth)
    this.dialogueContainer.add([
      this.dialogueBorder,
      this.dialogueBox,
      this.speakerText,
      this.dialogueText,
      this.continuePrompt,
    ]);
  }

  /**
   * Create choice UI elements
   */
  private createChoiceElements(): void {
    const centerX = GAME_SETTINGS.CANVAS_WIDTH / 2;
    const centerY = GAME_SETTINGS.CANVAS_HEIGHT / 2;

    // Container
    this.choiceContainer = this.scene.add.container(0, 0);
    this.choiceContainer.setDepth(this.DEPTH + 10);
    this.choiceContainer.setAlpha(0);
    this.choiceContainer.setVisible(false);

    // Darken overlay
    const overlay = this.scene.add.rectangle(
      GAME_SETTINGS.CANVAS_WIDTH / 2,
      GAME_SETTINGS.CANVAS_HEIGHT / 2,
      GAME_SETTINGS.CANVAS_WIDTH,
      GAME_SETTINGS.CANVAS_HEIGHT,
      0x000000,
      0.5
    );
    this.choiceContainer.add(overlay);

    // Prompt text
    this.choicePrompt = this.scene.add.text(centerX, centerY - 100, '', {
      fontFamily: 'Arial',
      fontSize: '24px',
      fontStyle: 'bold',
      color: '#ffffff',
      align: 'center',
    });
    this.choicePrompt.setOrigin(0.5);
    this.choiceContainer.add(this.choicePrompt);
  }

  // =============================================================
  // DIALOGUE DISPLAY
  // =============================================================

  /**
   * Show dialogue
   */
  public showDialogue(speaker: string, text: string, emotion?: string): void {
    // Update speaker
    if (speaker) {
      this.speakerText.setText(speaker);
      this.speakerText.setVisible(true);

      // Color based on emotion
      const emotionColors: Record<string, string> = {
        happy: '#ffdd44',
        sad: '#6699cc',
        angry: '#ff6666',
        worried: '#cc99ff',
        peaceful: '#88ddaa',
        thoughtful: '#aaddff',
        emotional: '#ffaacc',
        determined: '#ff9944',
        scared: '#bb88ff',
        grateful: '#ffcc66',
        default: '#ffd700',
      };
      this.speakerText.setColor(emotionColors[emotion || 'default'] || emotionColors.default);
    } else {
      this.speakerText.setVisible(false);
    }

    // Update dialogue text
    this.dialogueText.setText(text);

    // Adjust text position if no speaker
    if (!speaker) {
      this.dialogueText.setY(
        GAME_SETTINGS.CANVAS_HEIGHT - this.BOX_HEIGHT - 30 + this.BOX_HEIGHT / 2 - 30
      );
    } else {
      this.dialogueText.setY(
        GAME_SETTINGS.CANVAS_HEIGHT - this.BOX_HEIGHT / 2 - 30 - this.BOX_HEIGHT / 2 + 45
      );
    }

    // Show container with fade
    if (!this.isDialogueVisible) {
      this.dialogueContainer.setVisible(true);
      this.scene.tweens.add({
        targets: this.dialogueContainer,
        alpha: 1,
        duration: 200,
        ease: 'Power2',
      });
      this.isDialogueVisible = true;
    }
  }

  /**
   * Hide dialogue
   */
  public hideDialogue(): void {
    if (this.isDialogueVisible) {
      this.scene.tweens.add({
        targets: this.dialogueContainer,
        alpha: 0,
        duration: 150,
        ease: 'Power2',
        onComplete: () => {
          this.dialogueContainer.setVisible(false);
        },
      });
      this.isDialogueVisible = false;
    }
  }

  // =============================================================
  // CHOICES DISPLAY
  // =============================================================

  /**
   * Show choices
   */
  public showChoices(
    prompt: string,
    choices: Array<{ index: number; id: string; text: string }>,
    callback: (index: number) => void
  ): void {
    // Hide dialogue first
    this.hideDialogue();

    // Store callback
    this.currentChoiceCallback = callback;

    // Update prompt
    this.choicePrompt.setText(prompt);

    // Clear existing choice buttons
    this.choiceButtons.forEach((btn) => btn.destroy());
    this.choiceButtons = [];

    const centerX = GAME_SETTINGS.CANVAS_WIDTH / 2;
    const startY = GAME_SETTINGS.CANVAS_HEIGHT / 2 - 20;
    const buttonHeight = 60;
    const buttonWidth = 500;
    const spacing = 15;

    // Create choice buttons
    choices.forEach((choice, index) => {
      const buttonY = startY + index * (buttonHeight + spacing);

      // Button container
      const buttonContainer = this.scene.add.container(centerX, buttonY);

      // Button background
      const bg = this.scene.add.rectangle(0, 0, buttonWidth, buttonHeight, 0x2a2a4e, 0.95);
      bg.setStrokeStyle(2, 0x5a5a8a);

      // Button text
      const text = this.scene.add.text(0, 0, choice.text, {
        fontFamily: 'Arial',
        fontSize: '18px',
        color: '#ffffff',
        align: 'center',
        wordWrap: { width: buttonWidth - 40 },
      });
      text.setOrigin(0.5);

      buttonContainer.add([bg, text]);

      // Make interactive
      bg.setInteractive({ useHandCursor: true });

      // Hover effects
      bg.on('pointerover', () => {
        bg.setFillStyle(0x4a4a7e);
        this.scene.tweens.add({
          targets: buttonContainer,
          scaleX: 1.02,
          scaleY: 1.02,
          duration: 100,
        });
      });

      bg.on('pointerout', () => {
        bg.setFillStyle(0x2a2a4e);
        this.scene.tweens.add({
          targets: buttonContainer,
          scaleX: 1,
          scaleY: 1,
          duration: 100,
        });
      });

      bg.on('pointerdown', () => {
        this.selectChoice(choice.index);
      });

      this.choiceContainer.add(buttonContainer);
      this.choiceButtons.push(buttonContainer);
    });

    // Show container with fade
    this.choiceContainer.setVisible(true);
    this.scene.tweens.add({
      targets: this.choiceContainer,
      alpha: 1,
      duration: 300,
      ease: 'Power2',
    });
    this.isChoicesVisible = true;
  }

  /**
   * Select a choice
   */
  private selectChoice(index: number): void {
    if (!this.currentChoiceCallback) return;

    // Hide choices
    this.hideChoices();

    // Trigger callback
    const callback = this.currentChoiceCallback;
    this.currentChoiceCallback = null;
    callback(index);
  }

  /**
   * Hide choices
   */
  public hideChoices(): void {
    if (this.isChoicesVisible) {
      this.scene.tweens.add({
        targets: this.choiceContainer,
        alpha: 0,
        duration: 200,
        ease: 'Power2',
        onComplete: () => {
          this.choiceContainer.setVisible(false);
          // Clear choice buttons
          this.choiceButtons.forEach((btn) => {
            this.choiceContainer.remove(btn);
            btn.destroy();
          });
          this.choiceButtons = [];
        },
      });
      this.isChoicesVisible = false;
    }
  }

  // =============================================================
  // UTILITY
  // =============================================================

  /**
   * Hide all UI elements
   */
  public hideAll(): void {
    this.hideDialogue();
    this.hideChoices();
  }

  /**
   * Check if dialogue is visible
   */
  public isShowingDialogue(): boolean {
    return this.isDialogueVisible;
  }

  /**
   * Check if choices are visible
   */
  public isShowingChoices(): boolean {
    return this.isChoicesVisible;
  }

  /**
   * Destroy the UI
   */
  public destroy(): void {
    this.dialogueContainer.destroy();
    this.choiceContainer.destroy();
  }
}
