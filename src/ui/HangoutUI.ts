import Phaser from 'phaser';
import { MascotId, getMascotData } from '../data/mascots';
import { HangoutSystem, MascotMood, HangoutActivity } from '../systems/HangoutSystem';
import { HangoutAI, HangoutBonusType, ActiveBonus } from '../systems/HangoutAI';

/**
 * Mood display configuration
 */
const MOOD_CONFIG: Record<MascotMood, { emoji: string; color: string; label: string }> = {
  [MascotMood.HAPPY]: { emoji: '😊', color: '#4ade80', label: 'Happy' },
  [MascotMood.CONTENT]: { emoji: '🙂', color: '#60a5fa', label: 'Content' },
  [MascotMood.NEUTRAL]: { emoji: '😐', color: '#fbbf24', label: 'Neutral' },
  [MascotMood.TIRED]: { emoji: '😫', color: '#f87171', label: 'Tired' },
};

/**
 * Bonus display names
 */
const BONUS_NAMES: Record<HangoutBonusType, string> = {
  [HangoutBonusType.CROP_QUALITY]: 'Better Crops',
  [HangoutBonusType.CROP_SPEED]: 'Faster Growth',
  [HangoutBonusType.MINING_DROPS]: 'More Ores',
  [HangoutBonusType.HIDDEN_ITEMS]: 'Hidden Items',
  [HangoutBonusType.RARE_FISH]: 'Rare Fish',
  [HangoutBonusType.ALL_BONUS]: 'All Boost',
};

/**
 * HangoutUI - Status bar showing hangout in progress
 * Displays mascot info, mood, activities, bonuses, and end button
 */
export class HangoutUI extends Phaser.GameObjects.Container {
  private hangoutSystem: HangoutSystem;
  private hangoutAI: HangoutAI | null = null;

  // UI Elements
  private statusBar!: Phaser.GameObjects.Rectangle;
  private statusBarBorder!: Phaser.GameObjects.Graphics;
  private mascotIcon!: Phaser.GameObjects.Graphics;
  private mascotNameText!: Phaser.GameObjects.Text;
  private moodEmoji!: Phaser.GameObjects.Text;
  private moodText!: Phaser.GameObjects.Text;
  private activitiesText!: Phaser.GameObjects.Text;
  private bonusIndicator!: Phaser.GameObjects.Container;
  private bonusText!: Phaser.GameObjects.Text;
  private endButton!: Phaser.GameObjects.Container;

  // Speech bubble for comments
  private speechBubble!: Phaser.GameObjects.Container;
  private speechText!: Phaser.GameObjects.Text;
  private speechTimeout: Phaser.Time.TimerEvent | null = null;

  // Bonus popup
  private bonusPopup!: Phaser.GameObjects.Container;
  private bonusPopupText!: Phaser.GameObjects.Text;

  // Layout
  private readonly BAR_WIDTH = 320;
  private readonly BAR_HEIGHT = 60;

  // State
  private isVisible: boolean = false;
  private currentMascotId: MascotId | null = null;

  constructor(scene: Phaser.Scene) {
    super(scene, 0, 0);
    scene.add.existing(this);

    this.hangoutSystem = HangoutSystem.getInstance();

    this.createUI();
    this.setupEventListeners();
    this.setVisible(false);
    this.setActive(false);
  }

  /**
   * Set HangoutAI reference for bonus tracking
   */
  public setHangoutAI(ai: HangoutAI): void {
    this.hangoutAI = ai;
    this.setupAIEventListeners();
  }

  /**
   * Create all UI elements
   */
  private createUI(): void {
    // Position at top-center of screen
    const screenWidth = this.scene.scale.width;
    const centerX = screenWidth / 2;
    const barY = 70; // Below the time display

    this.setPosition(centerX, barY);

    // Status bar background
    this.statusBar = this.scene.add.rectangle(
      0,
      0,
      this.BAR_WIDTH,
      this.BAR_HEIGHT,
      0x1a1a2e,
      0.95
    );
    this.add(this.statusBar);

    // Border with glow
    this.statusBarBorder = this.scene.add.graphics();
    this.statusBarBorder.lineStyle(2, 0xe74c3c, 1);
    this.statusBarBorder.strokeRoundedRect(
      -this.BAR_WIDTH / 2,
      -this.BAR_HEIGHT / 2,
      this.BAR_WIDTH,
      this.BAR_HEIGHT,
      8
    );
    this.add(this.statusBarBorder);

    // Mascot icon (colored circle)
    this.mascotIcon = this.scene.add.graphics();
    this.mascotIcon.setPosition(-this.BAR_WIDTH / 2 + 30, 0);
    this.add(this.mascotIcon);

    // Mascot name
    this.mascotNameText = this.scene.add.text(-this.BAR_WIDTH / 2 + 55, -18, '', {
      fontSize: '14px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    this.mascotNameText.setOrigin(0, 0.5);
    this.add(this.mascotNameText);

    // Mood display
    this.moodEmoji = this.scene.add.text(-this.BAR_WIDTH / 2 + 55, 5, '', {
      fontSize: '16px',
    });
    this.moodEmoji.setOrigin(0, 0.5);
    this.add(this.moodEmoji);

    this.moodText = this.scene.add.text(-this.BAR_WIDTH / 2 + 75, 5, '', {
      fontSize: '12px',
      color: '#888888',
    });
    this.moodText.setOrigin(0, 0.5);
    this.add(this.moodText);

    // Activities count
    this.activitiesText = this.scene.add.text(0, -18, 'Activities: 0', {
      fontSize: '12px',
      color: '#60a5fa',
    });
    this.activitiesText.setOrigin(0.5, 0.5);
    this.add(this.activitiesText);

    // Bonus indicator
    this.bonusIndicator = this.scene.add.container(0, 8);
    const bonusIcon = this.scene.add.text(-30, 0, '✨', { fontSize: '14px' });
    bonusIcon.setOrigin(0.5, 0.5);
    this.bonusText = this.scene.add.text(0, 0, '', {
      fontSize: '11px',
      color: '#fbbf24',
    });
    this.bonusText.setOrigin(0, 0.5);
    this.bonusIndicator.add([bonusIcon, this.bonusText]);
    this.add(this.bonusIndicator);

    // End hangout button
    this.endButton = this.createEndButton(this.BAR_WIDTH / 2 - 40, 0);
    this.add(this.endButton);

    // Speech bubble (hidden by default)
    this.createSpeechBubble();

    // Bonus popup (hidden by default)
    this.createBonusPopup();

    // Set depth and scroll factor
    this.setDepth(1200);
    this.setScrollFactor(0);
  }

  /**
   * Create end hangout button
   */
  private createEndButton(x: number, y: number): Phaser.GameObjects.Container {
    const container = this.scene.add.container(x, y);

    const bg = this.scene.add.rectangle(0, 0, 60, 30, 0xe74c3c, 0.9);
    bg.setStrokeStyle(1, 0xffffff, 0.5);
    bg.setInteractive({ useHandCursor: true });

    const text = this.scene.add.text(0, 0, 'End', {
      fontSize: '12px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    text.setOrigin(0.5, 0.5);

    bg.on('pointerover', () => {
      bg.setFillStyle(0xff6b6b, 1);
      this.scene.tweens.add({
        targets: container,
        scaleX: 1.05,
        scaleY: 1.05,
        duration: 100,
      });
    });

    bg.on('pointerout', () => {
      bg.setFillStyle(0xe74c3c, 0.9);
      this.scene.tweens.add({
        targets: container,
        scaleX: 1,
        scaleY: 1,
        duration: 100,
      });
    });

    bg.on('pointerdown', () => {
      this.onEndHangout();
    });

    container.add([bg, text]);
    return container;
  }

  /**
   * Create speech bubble for mascot comments
   */
  private createSpeechBubble(): void {
    this.speechBubble = this.scene.add.container(0, this.BAR_HEIGHT / 2 + 40);

    // Bubble background
    const bubbleBg = this.scene.add.graphics();
    bubbleBg.fillStyle(0xffffff, 0.95);
    bubbleBg.fillRoundedRect(-120, -25, 240, 50, 8);
    // Triangle pointer
    bubbleBg.fillTriangle(-10, -25, 10, -25, 0, -35);
    bubbleBg.setName('bubbleBg');

    // Speech text
    this.speechText = this.scene.add.text(0, 0, '', {
      fontSize: '11px',
      color: '#333333',
      wordWrap: { width: 220 },
      align: 'center',
    });
    this.speechText.setOrigin(0.5, 0.5);

    this.speechBubble.add([bubbleBg, this.speechText]);
    this.speechBubble.setVisible(false);
    this.add(this.speechBubble);
  }

  /**
   * Create bonus popup notification
   */
  private createBonusPopup(): void {
    this.bonusPopup = this.scene.add.container(0, -this.BAR_HEIGHT / 2 - 25);

    const bg = this.scene.add.rectangle(0, 0, 150, 28, 0x22c55e, 0.95);
    bg.setStrokeStyle(1, 0xffffff, 0.5);

    const icon = this.scene.add.text(-60, 0, '✨', { fontSize: '14px' });
    icon.setOrigin(0.5, 0.5);

    this.bonusPopupText = this.scene.add.text(0, 0, 'Bonus Applied!', {
      fontSize: '12px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    this.bonusPopupText.setOrigin(0.5, 0.5);

    this.bonusPopup.add([bg, icon, this.bonusPopupText]);
    this.bonusPopup.setVisible(false);
    this.bonusPopup.setAlpha(0);
    this.add(this.bonusPopup);
  }

  /**
   * Setup event listeners
   */
  private setupEventListeners(): void {
    this.hangoutSystem.on('hangoutStarted', this.onHangoutStarted, this);
    this.hangoutSystem.on('hangoutEnded', this.onHangoutEnded, this);
    this.hangoutSystem.on('activityCompleted', this.onActivityCompleted, this);
    this.hangoutSystem.on('moodChanged', this.onMoodChanged, this);
  }

  /**
   * Setup AI event listeners
   */
  private setupAIEventListeners(): void {
    if (!this.hangoutAI) return;

    this.hangoutAI.on('mascotComment', this.onMascotComment, this);
    this.hangoutAI.on('bonusApplied', this.onBonusApplied, this);
    this.hangoutAI.on('bonusActivated', this.onBonusActivated, this);
  }

  /**
   * Handle hangout started
   */
  private onHangoutStarted(data: { mascotId: MascotId; mascotName: string }): void {
    this.currentMascotId = data.mascotId;
    this.show();
    this.updateDisplay();
  }

  /**
   * Handle hangout ended
   */
  private onHangoutEnded(_data: {
    mascotId: MascotId;
    friendshipPointsAwarded: number;
    activitiesCompleted: number;
    finalMood: MascotMood;
  }): void {
    this.hide();
    this.currentMascotId = null;
  }

  /**
   * Handle activity completed
   */
  private onActivityCompleted(_data: {
    mascotId: MascotId;
    activityType: HangoutActivity;
    points: number;
    bonusApplied: boolean;
    totalActivities: number;
  }): void {
    this.updateDisplay();
  }

  /**
   * Handle mood changed
   */
  private onMoodChanged(_data: { mascotId: MascotId; mood: MascotMood }): void {
    this.updateDisplay();
  }

  /**
   * Handle mascot comment from AI
   */
  private onMascotComment(data: {
    mascotId: MascotId;
    mascotName: string;
    comment: string;
    x: number;
    y: number;
  }): void {
    this.showSpeechBubble(data.comment);
  }

  /**
   * Handle bonus applied notification
   */
  private onBonusApplied(data: {
    mascotId: MascotId;
    activityType: HangoutActivity;
    bonusPoints: number;
  }): void {
    this.showBonusPopup(`+${data.bonusPoints} bonus!`);
  }

  /**
   * Handle bonus activated
   */
  private onBonusActivated(_bonus: ActiveBonus): void {
    this.updateDisplay();
  }

  /**
   * Update all display elements
   */
  private updateDisplay(): void {
    if (!this.currentMascotId) return;

    const session = this.hangoutSystem.getCurrentSession();
    if (!session) return;

    const mascotData = getMascotData(this.currentMascotId);

    // Update mascot icon
    this.mascotIcon.clear();
    this.mascotIcon.fillStyle(mascotData.color, 1);
    this.mascotIcon.fillCircle(0, 0, 16);
    this.mascotIcon.lineStyle(2, mascotData.accentColor, 1);
    this.mascotIcon.strokeCircle(0, 0, 16);

    // Update name
    this.mascotNameText.setText(mascotData.name);

    // Update mood
    const moodConfig = MOOD_CONFIG[session.mood];
    this.moodEmoji.setText(moodConfig.emoji);
    this.moodText.setText(moodConfig.label);
    this.moodText.setColor(moodConfig.color);

    // Update activities count
    const activityCount = session.activitiesCompleted.length;
    this.activitiesText.setText(`Activities: ${activityCount}`);

    // Update bonus indicator
    if (this.hangoutAI) {
      const bonuses = this.hangoutAI.getActiveBonuses();
      if (bonuses.length > 0) {
        const bonusName = BONUS_NAMES[bonuses[0].type];
        this.bonusText.setText(bonusName);
        this.bonusIndicator.setVisible(true);
      } else {
        this.bonusIndicator.setVisible(false);
      }
    }
  }

  /**
   * Show speech bubble with comment
   */
  public showSpeechBubble(text: string): void {
    if (this.speechTimeout) {
      this.speechTimeout.destroy();
    }

    this.speechText.setText(text);
    this.speechBubble.setVisible(true);
    this.speechBubble.setAlpha(0);

    this.scene.tweens.add({
      targets: this.speechBubble,
      alpha: 1,
      duration: 200,
    });

    // Hide after 4 seconds
    this.speechTimeout = this.scene.time.delayedCall(4000, () => {
      this.scene.tweens.add({
        targets: this.speechBubble,
        alpha: 0,
        duration: 300,
        onComplete: () => {
          this.speechBubble.setVisible(false);
        },
      });
    });
  }

  /**
   * Show bonus popup
   */
  public showBonusPopup(text: string): void {
    this.bonusPopupText.setText(text);
    this.bonusPopup.setVisible(true);
    this.bonusPopup.setAlpha(0);
    this.bonusPopup.y = -this.BAR_HEIGHT / 2 - 15;

    this.scene.tweens.add({
      targets: this.bonusPopup,
      alpha: 1,
      y: -this.BAR_HEIGHT / 2 - 35,
      duration: 300,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.scene.time.delayedCall(1500, () => {
          this.scene.tweens.add({
            targets: this.bonusPopup,
            alpha: 0,
            y: -this.BAR_HEIGHT / 2 - 45,
            duration: 300,
            onComplete: () => {
              this.bonusPopup.setVisible(false);
            },
          });
        });
      },
    });
  }

  /**
   * Handle end hangout button click
   */
  private onEndHangout(): void {
    const result = this.hangoutSystem.endHangout();
    if (result) {
      this.scene.events.emit('hangoutEndedByUI', result);
    }
  }

  /**
   * Show the UI
   */
  public show(): void {
    this.isVisible = true;
    this.setVisible(true);
    this.setActive(true);
    this.setAlpha(0);

    this.scene.tweens.add({
      targets: this,
      alpha: 1,
      y: 70,
      duration: 300,
      ease: 'Back.easeOut',
    });
  }

  /**
   * Hide the UI
   */
  public hide(): void {
    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      y: 40,
      duration: 200,
      ease: 'Quad.easeIn',
      onComplete: () => {
        this.isVisible = false;
        this.setVisible(false);
        this.setActive(false);
      },
    });
  }

  /**
   * Check if UI is showing
   */
  public isShowing(): boolean {
    return this.isVisible;
  }

  /**
   * Cleanup
   */
  public destroy(fromScene?: boolean): void {
    // Remove event listeners
    this.hangoutSystem.off('hangoutStarted', this.onHangoutStarted, this);
    this.hangoutSystem.off('hangoutEnded', this.onHangoutEnded, this);
    this.hangoutSystem.off('activityCompleted', this.onActivityCompleted, this);
    this.hangoutSystem.off('moodChanged', this.onMoodChanged, this);

    if (this.hangoutAI) {
      this.hangoutAI.off('mascotComment', this.onMascotComment, this);
      this.hangoutAI.off('bonusApplied', this.onBonusApplied, this);
      this.hangoutAI.off('bonusActivated', this.onBonusActivated, this);
    }

    if (this.speechTimeout) {
      this.speechTimeout.destroy();
    }

    super.destroy(fromScene);
  }
}
