import Phaser from 'phaser';
import { CutsceneSystem } from '../systems/CutsceneSystem';
import { MascotId, getMascotName, getMascotColor } from '../data/mascots';

/**
 * Portrait display configuration
 */
interface PortraitConfig {
  speakerId?: MascotId | 'player';
  portrait?: string;
  emotion?: string;
  side: 'left' | 'right';
}

/**
 * CutsceneUI - Renders cutscene visuals and handles input
 *
 * Features:
 * - Fullscreen or overlay mode
 * - Character portraits (multiple positions)
 * - Dialogue with speaker name and typewriter effect
 * - Choice buttons
 * - Skip button (hold to skip)
 * - Cinematic black bars
 */
export class CutsceneUI extends Phaser.GameObjects.Container {
  private cutsceneSystem: CutsceneSystem;

  // Display mode
  private fullscreenMode: boolean = false;

  // Cinematic bars
  private topBar!: Phaser.GameObjects.Rectangle;
  private bottomBar!: Phaser.GameObjects.Rectangle;
  private barHeight: number = 60;

  // Dialogue box
  private dialogueBox!: Phaser.GameObjects.Rectangle;
  private dialogueBorder!: Phaser.GameObjects.Rectangle;
  private speakerNameBg!: Phaser.GameObjects.Rectangle;
  private speakerNameText!: Phaser.GameObjects.Text;
  private dialogueText!: Phaser.GameObjects.Text;
  private continueIndicator!: Phaser.GameObjects.Text;

  // Portraits
  private leftPortrait!: Phaser.GameObjects.Rectangle;
  private rightPortrait!: Phaser.GameObjects.Rectangle;
  private leftPortraitName!: Phaser.GameObjects.Text;
  private rightPortraitName!: Phaser.GameObjects.Text;

  // Choice UI
  private choiceContainer!: Phaser.GameObjects.Container;
  private choiceButtons: Phaser.GameObjects.Container[] = [];

  // Skip button
  private skipButton!: Phaser.GameObjects.Container;
  private skipProgress!: Phaser.GameObjects.Rectangle;
  private skipHoldTime: number = 0;
  private skipHoldRequired: number = 1500; // Hold for 1.5s to skip
  private isHoldingSkip: boolean = false;

  // Typewriter effect
  private fullText: string = '';
  private displayedText: string = '';
  private typewriterIndex: number = 0;
  private typewriterSpeed: number = 30;
  private typewriterTimer: number = 0;
  private isTyping: boolean = false;

  // State
  private isVisible: boolean = false;
  private currentSide: 'left' | 'right' = 'left';

  constructor(scene: Phaser.Scene) {
    super(scene, 0, 0);
    scene.add.existing(this);

    this.cutsceneSystem = CutsceneSystem.getInstance();

    this.createCinematicBars();
    this.createDialogueBox();
    this.createPortraits();
    this.createChoiceContainer();
    this.createSkipButton();
    this.setupEventListeners();

    // Start hidden
    this.setVisible(false);
    this.setActive(false);
    this.setDepth(1500);
    this.setScrollFactor(0);
  }

  /**
   * Create cinematic black bars
   */
  private createCinematicBars(): void {
    const width = this.scene.scale.width;
    const height = this.scene.scale.height;

    // Top bar
    this.topBar = this.scene.add.rectangle(
      width / 2,
      -this.barHeight / 2,
      width,
      this.barHeight,
      0x000000
    );
    this.topBar.setOrigin(0.5);
    this.add(this.topBar);

    // Bottom bar
    this.bottomBar = this.scene.add.rectangle(
      width / 2,
      height + this.barHeight / 2,
      width,
      this.barHeight,
      0x000000
    );
    this.bottomBar.setOrigin(0.5);
    this.add(this.bottomBar);
  }

  /**
   * Create the dialogue box
   */
  private createDialogueBox(): void {
    const width = this.scene.scale.width;
    const height = this.scene.scale.height;
    const boxWidth = Math.min(900, width - 80);
    const boxHeight = 180;
    const boxX = (width - boxWidth) / 2;
    const boxY = height - boxHeight - 80;

    // Main background
    this.dialogueBox = this.scene.add.rectangle(
      boxX,
      boxY,
      boxWidth,
      boxHeight,
      0x1a1a2e,
      0.95
    );
    this.dialogueBox.setOrigin(0, 0);
    this.add(this.dialogueBox);

    // Border
    this.dialogueBorder = this.scene.add.rectangle(
      boxX,
      boxY,
      boxWidth,
      boxHeight,
      0x000000,
      0
    );
    this.dialogueBorder.setOrigin(0, 0);
    this.dialogueBorder.setStrokeStyle(3, 0x4a4a8a);
    this.add(this.dialogueBorder);

    // Speaker name background
    this.speakerNameBg = this.scene.add.rectangle(
      boxX + 20,
      boxY - 15,
      200,
      35,
      0x2a2a4e
    );
    this.speakerNameBg.setOrigin(0, 0.5);
    this.speakerNameBg.setStrokeStyle(2, 0x4a4a8a);
    this.add(this.speakerNameBg);

    // Speaker name text
    this.speakerNameText = this.scene.add.text(boxX + 30, boxY - 15, '', {
      fontSize: '20px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    this.speakerNameText.setOrigin(0, 0.5);
    this.add(this.speakerNameText);

    // Dialogue text
    this.dialogueText = this.scene.add.text(boxX + 30, boxY + 25, '', {
      fontSize: '18px',
      color: '#ffffff',
      wordWrap: { width: boxWidth - 60 },
      lineSpacing: 10,
    });
    this.add(this.dialogueText);

    // Continue indicator
    this.continueIndicator = this.scene.add.text(
      boxX + boxWidth - 30,
      boxY + boxHeight - 25,
      '[ Click to continue ]',
      {
        fontSize: '14px',
        color: '#888888',
      }
    );
    this.continueIndicator.setOrigin(1, 1);
    this.add(this.continueIndicator);

    // Make dialogue box interactive
    this.dialogueBox.setInteractive();
    this.dialogueBox.on('pointerdown', () => this.handleClick());
  }

  /**
   * Create portrait areas
   */
  private createPortraits(): void {
    const height = this.scene.scale.height;
    const portraitSize = 150;
    const margin = 40;

    // Left portrait (colored rectangle placeholder)
    this.leftPortrait = this.scene.add.rectangle(
      margin + portraitSize / 2,
      height - 280,
      portraitSize,
      portraitSize,
      0x333355
    );
    this.leftPortrait.setStrokeStyle(3, 0x4a4a8a);
    this.leftPortrait.setVisible(false);
    this.add(this.leftPortrait);

    // Left portrait name
    this.leftPortraitName = this.scene.add.text(
      margin + portraitSize / 2,
      height - 200,
      '',
      {
        fontSize: '14px',
        color: '#aaaaaa',
        align: 'center',
      }
    );
    this.leftPortraitName.setOrigin(0.5);
    this.leftPortraitName.setVisible(false);
    this.add(this.leftPortraitName);

    // Right portrait
    this.rightPortrait = this.scene.add.rectangle(
      this.scene.scale.width - margin - portraitSize / 2,
      height - 280,
      portraitSize,
      portraitSize,
      0x333355
    );
    this.rightPortrait.setStrokeStyle(3, 0x4a4a8a);
    this.rightPortrait.setVisible(false);
    this.add(this.rightPortrait);

    // Right portrait name
    this.rightPortraitName = this.scene.add.text(
      this.scene.scale.width - margin - portraitSize / 2,
      height - 200,
      '',
      {
        fontSize: '14px',
        color: '#aaaaaa',
        align: 'center',
      }
    );
    this.rightPortraitName.setOrigin(0.5);
    this.rightPortraitName.setVisible(false);
    this.add(this.rightPortraitName);
  }

  /**
   * Create choice container
   */
  private createChoiceContainer(): void {
    this.choiceContainer = this.scene.add.container(0, 0);
    this.add(this.choiceContainer);
  }

  /**
   * Create skip button
   */
  private createSkipButton(): void {
    const width = this.scene.scale.width;

    this.skipButton = this.scene.add.container(width - 100, 30);

    // Background
    const bg = this.scene.add.rectangle(0, 0, 80, 30, 0x333333, 0.8);
    bg.setStrokeStyle(2, 0x555555);
    this.skipButton.add(bg);

    // Progress bar background
    const progressBg = this.scene.add.rectangle(0, 0, 74, 24, 0x222222);
    this.skipButton.add(progressBg);

    // Progress bar fill
    this.skipProgress = this.scene.add.rectangle(-37, 0, 0, 22, 0x4a90d9);
    this.skipProgress.setOrigin(0, 0.5);
    this.skipButton.add(this.skipProgress);

    // Text
    const text = this.scene.add.text(0, 0, 'HOLD', {
      fontSize: '12px',
      color: '#ffffff',
    });
    text.setOrigin(0.5);
    this.skipButton.add(text);

    // Make interactive
    bg.setInteractive();
    bg.on('pointerdown', () => {
      this.isHoldingSkip = true;
    });
    bg.on('pointerup', () => {
      this.isHoldingSkip = false;
      this.skipHoldTime = 0;
      this.skipProgress.setSize(0, 22);
    });
    bg.on('pointerout', () => {
      this.isHoldingSkip = false;
      this.skipHoldTime = 0;
      this.skipProgress.setSize(0, 22);
    });

    this.skipButton.setVisible(false);
    this.add(this.skipButton);
  }

  /**
   * Setup event listeners from CutsceneSystem
   */
  private setupEventListeners(): void {
    this.cutsceneSystem.events.on('cutsceneStart', this.onCutsceneStart, this);
    this.cutsceneSystem.events.on('showDialogue', this.onShowDialogue, this);
    this.cutsceneSystem.events.on('showChoices', this.onShowChoices, this);
    this.cutsceneSystem.events.on('cutsceneComplete', this.onCutsceneComplete, this);
    this.cutsceneSystem.events.on('fade', this.onFade, this);
  }

  /**
   * Handle cutscene start
   */
  private onCutsceneStart(data: { cutsceneId: string }): void {
    this.show();

    // Animate cinematic bars in
    this.animateBarsIn();

    // Show skip button if cutscene is skippable
    const cutscene = this.cutsceneSystem.getCutscene(data.cutsceneId);
    if (cutscene?.skippable) {
      this.skipButton.setVisible(true);
    }
  }

  /**
   * Handle showing dialogue
   */
  private onShowDialogue(data: {
    speaker: string;
    speakerId?: MascotId | 'player';
    text: string;
    portrait?: string;
    emotion?: string;
    side: 'left' | 'right';
  }): void {
    // Update speaker name
    this.speakerNameText.setText(data.speaker);

    // Adjust speaker name background width
    const nameWidth = this.speakerNameText.width + 40;
    this.speakerNameBg.setSize(Math.max(nameWidth, 100), 35);

    // Update portrait
    this.updatePortrait({
      speakerId: data.speakerId,
      portrait: data.portrait,
      emotion: data.emotion,
      side: data.side,
    });

    // Start typewriter effect
    this.fullText = data.text;
    this.displayedText = '';
    this.typewriterIndex = 0;
    this.isTyping = true;
    this.dialogueText.setText('');

    // Show continue indicator
    this.continueIndicator.setVisible(true);

    // Hide choices
    this.clearChoices();
  }

  /**
   * Handle showing choices
   */
  private onShowChoices(data: {
    prompt?: string;
    choices: { index: number; id: string; text: string }[];
  }): void {
    // Hide continue indicator
    this.continueIndicator.setVisible(false);

    // Clear existing choices
    this.clearChoices();

    const centerX = this.scene.scale.width / 2;
    const startY = this.scene.scale.height / 2 - (data.choices.length * 30);
    const buttonWidth = 500;
    const buttonHeight = 50;
    const buttonSpacing = 15;

    // Show prompt if provided
    if (data.prompt) {
      const prompt = this.scene.add.text(centerX, startY - 50, data.prompt, {
        fontSize: '22px',
        color: '#ffffff',
        fontStyle: 'bold',
        align: 'center',
      });
      prompt.setOrigin(0.5);
      this.choiceContainer.add(prompt);
    }

    // Create choice buttons
    data.choices.forEach((choice, index) => {
      const y = startY + index * (buttonHeight + buttonSpacing);

      const button = this.scene.add.container(centerX, y);

      // Background
      const bg = this.scene.add.rectangle(0, 0, buttonWidth, buttonHeight, 0x2a2a4e, 0.95);
      bg.setStrokeStyle(2, 0x4a4a8a);
      bg.setInteractive({ useHandCursor: true });

      // Text
      const text = this.scene.add.text(0, 0, choice.text, {
        fontSize: '18px',
        color: '#ffffff',
      });
      text.setOrigin(0.5);

      // Number indicator
      const numIndicator = this.scene.add.text(-buttonWidth / 2 + 25, 0, `${index + 1}`, {
        fontSize: '16px',
        color: '#888888',
      });
      numIndicator.setOrigin(0.5);

      button.add([bg, text, numIndicator]);

      // Hover effects
      bg.on('pointerover', () => {
        bg.setFillStyle(0x3a3a6e, 0.95);
        bg.setStrokeStyle(3, 0x6a6aaa);
        text.setColor('#ffffff');
      });

      bg.on('pointerout', () => {
        bg.setFillStyle(0x2a2a4e, 0.95);
        bg.setStrokeStyle(2, 0x4a4a8a);
        text.setColor('#ffffff');
      });

      // Click handler
      bg.on('pointerdown', () => {
        this.handleChoiceClick(choice.index);
      });

      this.choiceContainer.add(button);
      this.choiceButtons.push(button);
    });
  }

  /**
   * Handle cutscene completion
   */
  private onCutsceneComplete(_data: { cutsceneId: string }): void {
    this.animateBarsOut();

    // Hide after animation
    this.scene.time.delayedCall(500, () => {
      this.hide();
    });
  }

  /**
   * Handle fade event
   */
  private onFade(data: {
    direction: 'in' | 'out';
    duration: number;
    color: { r: number; g: number; b: number };
  }): void {
    if (data.direction === 'out') {
      this.scene.cameras.main.fadeOut(data.duration, data.color.r, data.color.g, data.color.b);
    } else {
      this.scene.cameras.main.fadeIn(data.duration, data.color.r, data.color.g, data.color.b);
    }
  }

  /**
   * Update portrait display
   */
  private updatePortrait(config: PortraitConfig): void {
    const isLeft = config.side === 'left';
    const portrait = isLeft ? this.leftPortrait : this.rightPortrait;
    const portraitName = isLeft ? this.leftPortraitName : this.rightPortraitName;
    const otherPortrait = isLeft ? this.rightPortrait : this.leftPortrait;
    const otherName = isLeft ? this.rightPortraitName : this.leftPortraitName;

    // Get color for mascot
    let color = 0x333355;
    let name = '';

    if (config.speakerId === 'player') {
      color = 0x4a7a4a; // Green for player
      name = 'Player';
    } else if (config.speakerId) {
      color = getMascotColor(config.speakerId);
      name = getMascotName(config.speakerId);
    }

    // Update active portrait
    portrait.setFillStyle(color);
    portrait.setVisible(true);
    portrait.setAlpha(1);
    portraitName.setText(name);
    portraitName.setVisible(true);

    // Dim inactive portrait
    otherPortrait.setAlpha(0.3);
    otherName.setAlpha(0.3);

    this.currentSide = config.side;
  }

  /**
   * Animate cinematic bars in
   */
  private animateBarsIn(): void {
    const height = this.scene.scale.height;

    this.scene.tweens.add({
      targets: this.topBar,
      y: this.barHeight / 2,
      duration: 500,
      ease: 'Quad.easeOut',
    });

    this.scene.tweens.add({
      targets: this.bottomBar,
      y: height - this.barHeight / 2,
      duration: 500,
      ease: 'Quad.easeOut',
    });
  }

  /**
   * Animate cinematic bars out
   */
  private animateBarsOut(): void {
    const height = this.scene.scale.height;

    this.scene.tweens.add({
      targets: this.topBar,
      y: -this.barHeight / 2,
      duration: 500,
      ease: 'Quad.easeIn',
    });

    this.scene.tweens.add({
      targets: this.bottomBar,
      y: height + this.barHeight / 2,
      duration: 500,
      ease: 'Quad.easeIn',
    });
  }

  /**
   * Clear choice buttons
   */
  private clearChoices(): void {
    this.choiceContainer.removeAll(true);
    this.choiceButtons = [];
  }

  /**
   * Handle click on dialogue
   */
  private handleClick(): void {
    if (this.cutsceneSystem.isWaitingForChoice()) {
      return; // Don't advance if waiting for choice
    }

    if (this.isTyping) {
      // Complete typewriter immediately
      this.displayedText = this.fullText;
      this.dialogueText.setText(this.displayedText);
      this.isTyping = false;
    } else {
      // Advance to next step
      this.cutsceneSystem.advanceStep();
    }
  }

  /**
   * Handle choice selection
   */
  private handleChoiceClick(index: number): void {
    this.cutsceneSystem.handleChoice(index);
    this.clearChoices();
  }

  /**
   * Show the cutscene UI
   */
  public show(): void {
    this.isVisible = true;
    this.setVisible(true);
    this.setActive(true);

    // Emit event to pause game
    this.scene.events.emit('cutsceneStart');
  }

  /**
   * Hide the cutscene UI
   */
  public hide(): void {
    this.isVisible = false;
    this.setVisible(false);
    this.setActive(false);

    // Reset state
    this.clearChoices();
    this.leftPortrait.setVisible(false);
    this.rightPortrait.setVisible(false);
    this.leftPortraitName.setVisible(false);
    this.rightPortraitName.setVisible(false);
    this.skipButton.setVisible(false);
    this.isTyping = false;
    this.skipHoldTime = 0;
    this.isHoldingSkip = false;

    // Emit event to resume game
    this.scene.events.emit('cutsceneEnd');
  }

  /**
   * Update - handles typewriter effect and skip button
   */
  public update(delta: number): void {
    // Typewriter effect
    if (this.isTyping) {
      this.typewriterTimer += delta;

      if (this.typewriterTimer >= this.typewriterSpeed) {
        this.typewriterTimer = 0;

        if (this.typewriterIndex < this.fullText.length) {
          this.displayedText += this.fullText[this.typewriterIndex];
          this.dialogueText.setText(this.displayedText);
          this.typewriterIndex++;
        } else {
          this.isTyping = false;
        }
      }
    }

    // Skip button hold
    if (this.isHoldingSkip && this.skipButton.visible) {
      this.skipHoldTime += delta;
      const progress = Math.min(this.skipHoldTime / this.skipHoldRequired, 1);
      this.skipProgress.setSize(74 * progress, 22);

      if (this.skipHoldTime >= this.skipHoldRequired) {
        this.cutsceneSystem.skipCutscene();
        this.isHoldingSkip = false;
        this.skipHoldTime = 0;
        this.skipProgress.setSize(0, 22);
      }
    }
  }

  /**
   * Handle keyboard input for choices
   */
  public handleKeyboardChoice(key: string): void {
    if (!this.cutsceneSystem.isWaitingForChoice()) return;

    const index = parseInt(key) - 1;
    if (index >= 0 && index < this.choiceButtons.length) {
      this.handleChoiceClick(index);
    }
  }

  /**
   * Check if UI is visible
   */
  public isShowing(): boolean {
    return this.isVisible;
  }

  /**
   * Clean up
   */
  public destroy(fromScene?: boolean): void {
    this.cutsceneSystem.events.off('cutsceneStart', this.onCutsceneStart, this);
    this.cutsceneSystem.events.off('showDialogue', this.onShowDialogue, this);
    this.cutsceneSystem.events.off('showChoices', this.onShowChoices, this);
    this.cutsceneSystem.events.off('cutsceneComplete', this.onCutsceneComplete, this);
    this.cutsceneSystem.events.off('fade', this.onFade, this);

    this.clearChoices();
    super.destroy(fromScene);
  }
}
