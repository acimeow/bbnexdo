import Phaser from 'phaser';
import { StorySystem, StageChangedPayload } from '../systems/StorySystem';
import { StoryStage, getStageConfig, getNextStageHint } from '../data/storyEvents';

/**
 * Story Progress UI Configuration
 */
interface StoryProgressUIConfig {
  showHints?: boolean;
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  compact?: boolean;
}

/**
 * StoryProgressUI - Optional hint system showing current story goal
 * Can be toggled on/off in settings
 */
export class StoryProgressUI {
  private scene: Phaser.Scene;
  private storySystem: StorySystem;
  private isVisible: boolean;
  private config: StoryProgressUIConfig;

  // UI Elements
  private container: Phaser.GameObjects.Container | null = null;
  private background: Phaser.GameObjects.Rectangle | null = null;
  private stageText: Phaser.GameObjects.Text | null = null;
  private hintText: Phaser.GameObjects.Text | null = null;
  private progressBar: Phaser.GameObjects.Rectangle | null = null;
  private progressBarBg: Phaser.GameObjects.Rectangle | null = null;
  private fragmentCounter: Phaser.GameObjects.Text | null = null;

  // Animation tweens
  private pulseTween: Phaser.Tweens.Tween | null = null;

  constructor(scene: Phaser.Scene, config: StoryProgressUIConfig = {}) {
    this.scene = scene;
    this.storySystem = StorySystem.getInstance();
    this.isVisible = config.showHints ?? true;
    this.config = {
      showHints: true,
      position: 'top-right',
      compact: false,
      ...config,
    };

    if (this.isVisible) {
      this.create();
    }

    // Listen for stage changes
    this.storySystem.on('stageChanged', this.onStageChanged, this);
  }

  /**
   * Create UI elements
   */
  private create(): void {
    const { width } = this.scene.cameras.main;
    const panelWidth = this.config.compact ? 200 : 280;
    const panelHeight = this.config.compact ? 60 : 100;

    // Calculate position
    let x = 0;
    let y = 0;

    switch (this.config.position) {
      case 'top-left':
        x = 10;
        y = 10;
        break;
      case 'top-right':
        x = width - panelWidth - 10;
        y = 10;
        break;
      case 'bottom-left':
        x = 10;
        y = this.scene.cameras.main.height - panelHeight - 10;
        break;
      case 'bottom-right':
        x = width - panelWidth - 10;
        y = this.scene.cameras.main.height - panelHeight - 10;
        break;
    }

    // Create container
    this.container = this.scene.add.container(x, y);
    this.container.setScrollFactor(0);
    this.container.setDepth(900);

    // Background panel
    this.background = this.scene.add.rectangle(
      panelWidth / 2,
      panelHeight / 2,
      panelWidth,
      panelHeight,
      0x1a1a2e,
      0.9
    );
    this.background.setStrokeStyle(2, 0x9370db);
    this.container.add(this.background);

    // Stage name
    const stageConfig = getStageConfig(this.storySystem.getCurrentStage());
    this.stageText = this.scene.add.text(10, 8, stageConfig.name, {
      fontSize: '14px',
      color: '#9370db',
      fontStyle: 'bold',
    });
    this.container.add(this.stageText);

    // Progress bar background
    this.progressBarBg = this.scene.add.rectangle(
      panelWidth / 2,
      35,
      panelWidth - 20,
      8,
      0x333333
    );
    this.container.add(this.progressBarBg);

    // Progress bar fill
    const progress = this.storySystem.getStoryProgress();
    const barWidth = (panelWidth - 20) * (progress / 100);
    this.progressBar = this.scene.add.rectangle(
      10 + barWidth / 2,
      35,
      barWidth,
      8,
      0x9370db
    );
    this.container.add(this.progressBar);

    // Fragment counter
    const progressInfo = this.storySystem.getProgressInfo();
    this.fragmentCounter = this.scene.add.text(
      panelWidth - 10,
      8,
      `${progressInfo.fragmentsCollected}/${progressInfo.fragmentsTotal}`,
      {
        fontSize: '12px',
        color: '#ffd700',
      }
    );
    this.fragmentCounter.setOrigin(1, 0);
    this.container.add(this.fragmentCounter);

    // Hint text (only if not compact)
    if (!this.config.compact) {
      const hint = getNextStageHint(this.storySystem.getCurrentStage());
      this.hintText = this.scene.add.text(10, 50, hint, {
        fontSize: '11px',
        color: '#b8b8b8',
        wordWrap: { width: panelWidth - 20 },
        lineSpacing: 2,
      });
      this.container.add(this.hintText);
    }

    // Initial animation
    this.container.setAlpha(0);
    this.scene.tweens.add({
      targets: this.container,
      alpha: 0.95,
      duration: 500,
      ease: 'Quad.easeOut',
    });
  }

  /**
   * Handle stage change
   */
  private onStageChanged(payload: StageChangedPayload): void {
    this.updateDisplay();
    this.showStageNotification(payload.stageName);
  }

  /**
   * Update the display with current values
   */
  public updateDisplay(): void {
    if (!this.container || !this.isVisible) return;

    const stageConfig = getStageConfig(this.storySystem.getCurrentStage());
    const progressInfo = this.storySystem.getProgressInfo();

    // Update stage text
    if (this.stageText) {
      this.stageText.setText(stageConfig.name);
    }

    // Update progress bar
    if (this.progressBar && this.progressBarBg) {
      const panelWidth = this.config.compact ? 200 : 280;
      const barWidth = Math.max(1, (panelWidth - 20) * (progressInfo.progress / 100));
      this.progressBar.setSize(barWidth, 8);
      this.progressBar.setX(10 + barWidth / 2);
    }

    // Update fragment counter
    if (this.fragmentCounter) {
      this.fragmentCounter.setText(
        `${progressInfo.fragmentsCollected}/${progressInfo.fragmentsTotal}`
      );
    }

    // Update hint
    if (this.hintText && !this.config.compact) {
      this.hintText.setText(progressInfo.nextHint);
    }
  }

  /**
   * Show a notification when stage changes
   */
  private showStageNotification(stageName: string): void {
    const centerX = this.scene.cameras.main.width / 2;
    const centerY = this.scene.cameras.main.height / 3;

    // Create notification container
    const notifContainer = this.scene.add.container(centerX, centerY);
    notifContainer.setScrollFactor(0);
    notifContainer.setDepth(1500);
    notifContainer.setAlpha(0);

    // Background
    const notifBg = this.scene.add.rectangle(0, 0, 400, 80, 0x1a1a2e, 0.95);
    notifBg.setStrokeStyle(3, 0x9370db);
    notifContainer.add(notifBg);

    // "Story Progress" label
    const labelText = this.scene.add.text(0, -20, 'Story Progress', {
      fontSize: '14px',
      color: '#b8b8b8',
    });
    labelText.setOrigin(0.5);
    notifContainer.add(labelText);

    // Stage name
    const nameText = this.scene.add.text(0, 10, stageName, {
      fontSize: '24px',
      color: '#9370db',
      fontStyle: 'bold',
    });
    nameText.setOrigin(0.5);
    notifContainer.add(nameText);

    // Animation: fade in, wait, fade out
    this.scene.tweens.add({
      targets: notifContainer,
      alpha: 1,
      y: centerY - 20,
      duration: 500,
      ease: 'Quad.easeOut',
      onComplete: () => {
        this.scene.time.delayedCall(2000, () => {
          this.scene.tweens.add({
            targets: notifContainer,
            alpha: 0,
            y: centerY - 40,
            duration: 500,
            ease: 'Quad.easeIn',
            onComplete: () => {
              notifContainer.destroy();
            },
          });
        });
      },
    });
  }

  /**
   * Show the UI
   */
  public show(): void {
    if (this.isVisible && this.container) return;

    this.isVisible = true;

    if (!this.container) {
      this.create();
    } else {
      this.scene.tweens.add({
        targets: this.container,
        alpha: 0.95,
        duration: 300,
        ease: 'Quad.easeOut',
      });
    }
  }

  /**
   * Hide the UI
   */
  public hide(): void {
    if (!this.isVisible || !this.container) return;

    this.scene.tweens.add({
      targets: this.container,
      alpha: 0,
      duration: 300,
      ease: 'Quad.easeIn',
      onComplete: () => {
        this.isVisible = false;
      },
    });
  }

  /**
   * Toggle visibility
   */
  public toggle(): void {
    if (this.isVisible) {
      this.hide();
    } else {
      this.show();
    }
  }

  /**
   * Check if UI is visible
   */
  public isShowing(): boolean {
    return this.isVisible;
  }

  /**
   * Set compact mode
   */
  public setCompact(compact: boolean): void {
    if (this.config.compact === compact) return;

    this.config.compact = compact;

    // Recreate UI with new settings
    if (this.container) {
      this.container.destroy();
      this.container = null;
    }

    if (this.isVisible) {
      this.create();
    }
  }

  /**
   * Set position
   */
  public setPosition(position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'): void {
    if (this.config.position === position) return;

    this.config.position = position;

    // Recreate UI with new position
    if (this.container) {
      this.container.destroy();
      this.container = null;
    }

    if (this.isVisible) {
      this.create();
    }
  }

  /**
   * Get current progress info for external use
   */
  public getProgressInfo(): {
    stage: StoryStage;
    stageName: string;
    hint: string;
    progress: number;
    fragments: string;
  } {
    const info = this.storySystem.getProgressInfo();
    return {
      stage: info.stage,
      stageName: info.stageName,
      hint: info.nextHint,
      progress: info.progress,
      fragments: `${info.fragmentsCollected}/${info.fragmentsTotal}`,
    };
  }

  /**
   * Clean up
   */
  public destroy(): void {
    // Remove event listeners
    this.storySystem.off('stageChanged', this.onStageChanged, this);

    // Stop any tweens
    if (this.pulseTween) {
      this.pulseTween.stop();
      this.pulseTween = null;
    }

    // Destroy container and all children
    if (this.container) {
      this.container.destroy();
      this.container = null;
    }

    // Clear references
    this.background = null;
    this.stageText = null;
    this.hintText = null;
    this.progressBar = null;
    this.progressBarBg = null;
    this.fragmentCounter = null;
  }
}
