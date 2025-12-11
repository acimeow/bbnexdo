import Phaser from 'phaser';
import { DialogueSystem } from '../systems/DialogueSystem';
import { MascotId, getMascotName } from '../data/mascots';
import { GiftSystem } from '../systems/GiftSystem';

/**
 * DialogueUI - Modal dialogue box for NPC conversations
 * Displays at bottom of screen with typewriter effect
 */
export class DialogueUI extends Phaser.GameObjects.Container {
  private dialogueSystem: DialogueSystem;

  // UI Elements
  private background!: Phaser.GameObjects.Rectangle;
  private portrait!: Phaser.GameObjects.Image;
  private speakerNameText!: Phaser.GameObjects.Text;
  private dialogueText!: Phaser.GameObjects.Text;
  private continueIndicator!: Phaser.GameObjects.Text;
  private choiceButtons: Phaser.GameObjects.Container[] = [];

  // Typewriter effect
  private fullText: string = '';
  private displayedText: string = '';
  private typewriterIndex: number = 0;
  private typewriterSpeed: number = 30; // ms per character
  private typewriterTimer: number = 0;
  private isTyping: boolean = false;

  // State
  private isVisible: boolean = false;
  private currentChoices: any[] = [];
  private showingInteractionMenu: boolean = false;
  private currentMascotId: MascotId | null = null;
  private interactionMenuButtons: Phaser.GameObjects.Container[] = [];

  constructor(scene: Phaser.Scene) {
    super(scene, 0, 0);
    scene.add.existing(this);

    this.dialogueSystem = DialogueSystem.getInstance();

    this.createUI();
    this.setupEventListeners();

    // Start hidden
    this.setVisible(false);
    this.setActive(false);
  }

  /**
   * Create UI elements
   */
  private createUI(): void {
    const width = 800;
    const height = 200;
    const x = (this.scene.scale.width - width) / 2;
    const y = this.scene.scale.height - height - 20;

    // Semi-transparent dark background
    this.background = this.scene.add.rectangle(0, 0, width, height, 0x1a1a2e, 0.95);
    this.background.setStrokeStyle(3, 0x4a4a6a);
    this.background.setOrigin(0, 0);
    this.add(this.background);

    // Portrait (left side)
    this.portrait = this.scene.add.image(20, 20, '');
    this.portrait.setOrigin(0, 0);
    this.portrait.setDisplaySize(64, 64);
    this.portrait.setVisible(false);
    this.add(this.portrait);

    // Speaker name label
    this.speakerNameText = this.scene.add.text(100, 15, '', {
      fontSize: '20px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    this.add(this.speakerNameText);

    // Dialogue text area
    this.dialogueText = this.scene.add.text(100, 50, '', {
      fontSize: '16px',
      color: '#ffffff',
      wordWrap: { width: width - 120 },
      lineSpacing: 8,
    });
    this.add(this.dialogueText);

    // Continue indicator (bottom-right)
    this.continueIndicator = this.scene.add.text(width - 20, height - 20, '▼ Click to continue', {
      fontSize: '14px',
      color: '#aaaaaa',
    });
    this.continueIndicator.setOrigin(1, 1);
    this.add(this.continueIndicator);

    // Position container
    this.setPosition(x, y);
    this.setDepth(1000);
    this.setScrollFactor(0);

    // Make background interactive for click to continue
    this.background.setInteractive();
    this.background.on('pointerdown', () => this.handleClick());
  }

  /**
   * Setup event listeners from DialogueSystem
   */
  private setupEventListeners(): void {
    this.dialogueSystem.on('showLine', this.showLine, this);
    this.dialogueSystem.on('showChoices', this.showChoices, this);
    this.dialogueSystem.on('dialogueEnd', this.hide, this);
  }

  /**
   * Show a dialogue line
   */
  private showLine(data: {
    speaker: string;
    text: string;
    portrait: string;
    isLastLine: boolean;
    hasChoices: boolean;
  }): void {
    // Show UI if hidden
    if (!this.isVisible) {
      this.show();
    }

    // Update speaker name
    this.speakerNameText.setText(data.speaker);

    // Update portrait
    if (this.scene.textures.exists(data.portrait)) {
      this.portrait.setTexture(data.portrait);
      this.portrait.setVisible(true);
    } else {
      this.portrait.setVisible(false);
    }

    // Start typewriter effect
    this.fullText = data.text;
    this.displayedText = '';
    this.typewriterIndex = 0;
    this.isTyping = true;

    // Hide/show continue indicator
    this.continueIndicator.setVisible(!data.hasChoices);

    // Clear any existing choices
    this.clearChoices();
  }

  /**
   * Show dialogue choices
   */
  private showChoices(choices: any[]): void {
    this.currentChoices = choices;
    this.clearChoices();

    // Hide continue indicator
    this.continueIndicator.setVisible(false);

    // Create choice buttons
    const startY = 120;
    const buttonHeight = 40;
    const buttonSpacing = 10;

    choices.forEach((choice, index) => {
      const y = startY + (index * (buttonHeight + buttonSpacing));

      // Choice button container
      const choiceContainer = this.scene.add.container(110, y);

      // Button background
      const buttonBg = this.scene.add.rectangle(0, 0, 660, buttonHeight, 0x3a3a5a, 0.8);
      buttonBg.setStrokeStyle(2, 0x6a6a8a);
      buttonBg.setOrigin(0, 0);
      buttonBg.setInteractive();

      // Button text
      const buttonText = this.scene.add.text(10, buttonHeight / 2, choice.text, {
        fontSize: '16px',
        color: '#ffffff',
      });
      buttonText.setOrigin(0, 0.5);

      // Hover effects
      buttonBg.on('pointerover', () => {
        buttonBg.setFillStyle(0x4a4a6a, 0.9);
      });

      buttonBg.on('pointerout', () => {
        buttonBg.setFillStyle(0x3a3a5a, 0.8);
      });

      // Click handler
      buttonBg.on('pointerdown', () => {
        this.handleChoiceClick(index);
      });

      choiceContainer.add([buttonBg, buttonText]);
      this.add(choiceContainer);
      this.choiceButtons.push(choiceContainer);
    });
  }

  /**
   * Clear choice buttons
   */
  private clearChoices(): void {
    this.choiceButtons.forEach(button => button.destroy());
    this.choiceButtons = [];
  }

  /**
   * Handle click on dialogue box
   */
  private handleClick(): void {
    if (this.isTyping) {
      // Skip typewriter effect
      this.displayedText = this.fullText;
      this.dialogueText.setText(this.displayedText);
      this.isTyping = false;
    } else if (!this.dialogueSystem.hasChoices()) {
      // Advance dialogue
      this.dialogueSystem.advanceDialogue();
    }
  }

  /**
   * Handle choice selection
   */
  private handleChoiceClick(index: number): void {
    this.dialogueSystem.handleChoice(index);
  }

  /**
   * Show dialogue UI
   */
  public show(): void {
    this.isVisible = true;
    this.setVisible(true);
    this.setActive(true);

    // Emit event to pause game
    this.scene.events.emit('dialogueStart');
  }

  /**
   * Hide dialogue UI
   */
  public hide(): void {
    this.isVisible = false;
    this.setVisible(false);
    this.setActive(false);

    // Clear choices and interaction menu
    this.clearChoices();
    this.clearInteractionMenu();

    // Reset state
    this.fullText = '';
    this.displayedText = '';
    this.typewriterIndex = 0;
    this.isTyping = false;
    this.showingInteractionMenu = false;
    this.currentMascotId = null;

    // Emit event to resume game
    this.scene.events.emit('dialogueEnd');
  }

  /**
   * Show interaction menu (Chat / Give Gift) for a mascot
   */
  public showInteractionMenu(mascotId: MascotId): void {
    this.currentMascotId = mascotId;
    this.showingInteractionMenu = true;

    // Show UI if hidden
    if (!this.isVisible) {
      this.show();
    }

    // Clear any existing content
    this.clearChoices();
    this.clearInteractionMenu();

    // Set speaker name
    const mascotName = getMascotName(mascotId);
    this.speakerNameText.setText(mascotName);
    this.dialogueText.setText('What would you like to do?');
    this.portrait.setVisible(false);
    this.continueIndicator.setVisible(false);

    // Create interaction menu buttons
    const buttonY = 120;
    const buttonSpacing = 50;

    // Chat button
    const chatButton = this.createInteractionButton(
      110,
      buttonY,
      'Chat',
      'Have a conversation',
      () => this.handleChatSelection()
    );
    this.interactionMenuButtons.push(chatButton);
    this.add(chatButton);

    // Give Gift button
    const giftSystem = GiftSystem.getInstance();
    const canGift = giftSystem.canGiveGift(mascotId) && giftSystem.hasGiftableItems();
    const giftLabel = giftSystem.canGiveGift(mascotId) ? 'Give Gift' : 'Gift Given Today';

    const giftButton = this.createInteractionButton(
      110,
      buttonY + buttonSpacing,
      giftLabel,
      canGift ? 'Give an item as a gift' : 'Already gave a gift today',
      () => this.handleGiftSelection(),
      !canGift
    );
    this.interactionMenuButtons.push(giftButton);
    this.add(giftButton);
  }

  /**
   * Create an interaction menu button
   */
  private createInteractionButton(
    x: number,
    y: number,
    label: string,
    description: string,
    onClick: () => void,
    disabled: boolean = false
  ): Phaser.GameObjects.Container {
    const container = this.scene.add.container(x, y);

    // Button background
    const bgColor = disabled ? 0x2a2a3a : 0x3a3a5a;
    const buttonBg = this.scene.add.rectangle(0, 0, 660, 40, bgColor, 0.8);
    buttonBg.setStrokeStyle(2, disabled ? 0x4a4a5a : 0x6a6a8a);
    buttonBg.setOrigin(0, 0);

    if (!disabled) {
      buttonBg.setInteractive({ useHandCursor: true });

      buttonBg.on('pointerover', () => {
        buttonBg.setFillStyle(0x4a4a6a, 0.9);
      });

      buttonBg.on('pointerout', () => {
        buttonBg.setFillStyle(0x3a3a5a, 0.8);
      });

      buttonBg.on('pointerdown', onClick);
    }

    // Button label
    const textColor = disabled ? '#666666' : '#ffffff';
    const buttonText = this.scene.add.text(15, 10, label, {
      fontSize: '16px',
      color: textColor,
      fontStyle: 'bold',
    });

    // Description
    const descText = this.scene.add.text(15, 26, description, {
      fontSize: '12px',
      color: disabled ? '#555555' : '#aaaaaa',
    });

    container.add([buttonBg, buttonText, descText]);
    return container;
  }

  /**
   * Handle chat selection
   */
  private handleChatSelection(): void {
    if (!this.currentMascotId) return;

    this.clearInteractionMenu();
    this.showingInteractionMenu = false;

    // Emit event to start dialogue
    this.scene.events.emit('startMascotChat', this.currentMascotId);
  }

  /**
   * Handle gift selection
   */
  private handleGiftSelection(): void {
    if (!this.currentMascotId) return;

    this.clearInteractionMenu();
    this.showingInteractionMenu = false;

    // Hide dialogue UI and open gift UI
    this.hide();
    this.scene.events.emit('openGiftUI', this.currentMascotId);
  }

  /**
   * Clear interaction menu buttons
   */
  private clearInteractionMenu(): void {
    this.interactionMenuButtons.forEach(button => button.destroy());
    this.interactionMenuButtons = [];
  }

  /**
   * Check if showing interaction menu
   */
  public isShowingInteractionMenu(): boolean {
    return this.showingInteractionMenu;
  }

  /**
   * Get current mascot ID
   */
  public getCurrentMascotId(): MascotId | null {
    return this.currentMascotId;
  }

  /**
   * Update - handles typewriter effect
   */
  public update(delta: number): void {
    if (!this.isTyping) return;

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

  /**
   * Check if dialogue UI is currently showing
   */
  public isShowing(): boolean {
    return this.isVisible;
  }

  /**
   * Show gift response dialogue
   */
  public showGiftResponse(
    mascotId: MascotId,
    responseText: string,
    emote?: string
  ): void {
    // Show UI if hidden
    if (!this.isVisible) {
      this.show();
    }

    // Clear any existing content
    this.clearChoices();
    this.clearInteractionMenu();
    this.showingInteractionMenu = false;

    // Set speaker name
    const mascotName = getMascotName(mascotId);
    this.speakerNameText.setText(mascotName);

    // Start typewriter effect
    this.fullText = responseText;
    this.displayedText = '';
    this.typewriterIndex = 0;
    this.isTyping = true;

    // Show continue indicator
    this.continueIndicator.setVisible(true);
    this.portrait.setVisible(false);

    // Auto-close after delay (or wait for click)
    this.scene.time.delayedCall(3000, () => {
      if (this.isVisible && !this.showingInteractionMenu) {
        // Keep showing until player clicks
      }
    });
  }

  /**
   * Cleanup
   */
  public destroy(fromScene?: boolean): void {
    this.dialogueSystem.off('showLine', this.showLine, this);
    this.dialogueSystem.off('showChoices', this.showChoices, this);
    this.dialogueSystem.off('dialogueEnd', this.hide, this);

    this.clearChoices();
    this.clearInteractionMenu();
    super.destroy(fromScene);
  }
}
