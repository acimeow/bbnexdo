import Phaser from 'phaser';
import { SaveSystem, SaveStatus } from '../systems/SaveSystem';

/**
 * SaveIndicatorUI - Small icon showing save status
 *
 * Displays in the corner of the screen showing:
 * - Saved: Checkmark icon
 * - Saving: Spinning icon animation
 * - Error: X icon
 *
 * Animates during save operations.
 */
export class SaveIndicatorUI {
  private scene: Phaser.Scene;
  private saveSystem: SaveSystem;

  // UI elements
  private container!: Phaser.GameObjects.Container;
  private background!: Phaser.GameObjects.Rectangle;
  private icon!: Phaser.GameObjects.Text;
  private statusText!: Phaser.GameObjects.Text;

  // Animation
  private spinTween?: Phaser.Tweens.Tween;
  private fadeTimer?: Phaser.Time.TimerEvent;

  // Position (top-right corner)
  private readonly MARGIN = 10;
  private readonly WIDTH = 100;
  private readonly HEIGHT = 32;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.saveSystem = SaveSystem.getInstance();

    this.createUI();
    this.setupEventListeners();

    // Start hidden
    this.hide();
  }

  /**
   * Create UI elements
   */
  private createUI(): void {
    const x = this.scene.cameras.main.width - this.MARGIN - this.WIDTH / 2;
    const y = this.MARGIN + this.HEIGHT / 2;

    // Container for all elements
    this.container = this.scene.add.container(x, y);
    this.container.setScrollFactor(0);
    this.container.setDepth(1500);

    // Background
    this.background = this.scene.add.rectangle(0, 0, this.WIDTH, this.HEIGHT, 0x2c3e50, 0.9);
    this.background.setStrokeStyle(2, 0x34495e);
    this.container.add(this.background);

    // Icon (emoji-based for simplicity)
    this.icon = this.scene.add.text(-30, 0, '', {
      fontSize: '18px',
    });
    this.icon.setOrigin(0.5);
    this.container.add(this.icon);

    // Status text
    this.statusText = this.scene.add.text(5, 0, '', {
      fontSize: '12px',
      color: '#ffffff',
    });
    this.statusText.setOrigin(0, 0.5);
    this.container.add(this.statusText);
  }

  /**
   * Set up event listeners
   */
  private setupEventListeners(): void {
    this.saveSystem.on('statusChanged', (status: SaveStatus) => {
      this.updateDisplay(status);
    });

    this.saveSystem.on('saveStarted', () => {
      this.show();
      this.updateDisplay(SaveStatus.SAVING);
    });

    this.saveSystem.on('saveCompleted', () => {
      this.updateDisplay(SaveStatus.SAVED);
      this.scheduleHide(3000);
    });

    this.saveSystem.on('saveFailed', () => {
      this.updateDisplay(SaveStatus.ERROR);
      this.scheduleHide(5000);
    });

    this.saveSystem.on('loadStarted', () => {
      this.show();
      this.updateDisplay(SaveStatus.LOADING);
    });

    this.saveSystem.on('loadCompleted', () => {
      this.updateDisplay(SaveStatus.SAVED);
      this.scheduleHide(3000);
    });

    this.saveSystem.on('loadFailed', () => {
      this.updateDisplay(SaveStatus.ERROR);
      this.scheduleHide(5000);
    });
  }

  /**
   * Update display based on status
   */
  private updateDisplay(status: SaveStatus): void {
    // Stop any existing spin animation
    if (this.spinTween) {
      this.spinTween.stop();
      this.spinTween = undefined;
    }

    // Reset icon rotation
    this.icon.setRotation(0);

    switch (status) {
      case SaveStatus.SAVING:
        this.icon.setText('\u{1F4BE}'); // Floppy disk
        this.statusText.setText('Saving...');
        this.statusText.setColor('#f39c12');
        this.background.setFillStyle(0x2c3e50, 0.9);
        this.startSpinAnimation();
        break;

      case SaveStatus.SAVED:
        this.icon.setText('\u2714'); // Checkmark
        this.statusText.setText('Saved');
        this.statusText.setColor('#2ecc71');
        this.background.setFillStyle(0x27ae60, 0.9);
        this.pulseAnimation();
        break;

      case SaveStatus.ERROR:
        this.icon.setText('\u2716'); // X mark
        this.statusText.setText('Error!');
        this.statusText.setColor('#e74c3c');
        this.background.setFillStyle(0xc0392b, 0.9);
        this.shakeAnimation();
        break;

      case SaveStatus.LOADING:
        this.icon.setText('\u{1F4C2}'); // Folder
        this.statusText.setText('Loading...');
        this.statusText.setColor('#3498db');
        this.background.setFillStyle(0x2980b9, 0.9);
        this.startSpinAnimation();
        break;

      case SaveStatus.IDLE:
      default:
        this.hide();
        break;
    }
  }

  /**
   * Start spinning animation for saving/loading
   */
  private startSpinAnimation(): void {
    this.spinTween = this.scene.tweens.add({
      targets: this.icon,
      rotation: Math.PI * 2,
      duration: 1000,
      repeat: -1,
      ease: 'Linear',
    });
  }

  /**
   * Pulse animation for saved state
   */
  private pulseAnimation(): void {
    this.scene.tweens.add({
      targets: this.container,
      scaleX: 1.1,
      scaleY: 1.1,
      duration: 100,
      yoyo: true,
      ease: 'Quad.easeOut',
    });
  }

  /**
   * Shake animation for error state
   */
  private shakeAnimation(): void {
    const originalX = this.container.x;

    this.scene.tweens.add({
      targets: this.container,
      x: originalX + 5,
      duration: 50,
      yoyo: true,
      repeat: 3,
      ease: 'Quad.easeInOut',
      onComplete: () => {
        this.container.x = originalX;
      },
    });
  }

  /**
   * Show the indicator
   */
  public show(): void {
    // Cancel any pending hide
    if (this.fadeTimer) {
      this.fadeTimer.remove();
      this.fadeTimer = undefined;
    }

    this.container.setVisible(true);
    this.container.setAlpha(0);

    this.scene.tweens.add({
      targets: this.container,
      alpha: 1,
      duration: 200,
      ease: 'Quad.easeOut',
    });
  }

  /**
   * Hide the indicator
   */
  public hide(): void {
    this.scene.tweens.add({
      targets: this.container,
      alpha: 0,
      duration: 200,
      ease: 'Quad.easeIn',
      onComplete: () => {
        this.container.setVisible(false);
      },
    });
  }

  /**
   * Schedule hide after delay
   */
  private scheduleHide(delay: number): void {
    // Cancel any existing timer
    if (this.fadeTimer) {
      this.fadeTimer.remove();
    }

    this.fadeTimer = this.scene.time.delayedCall(delay, () => {
      this.hide();
    });
  }

  /**
   * Check if indicator is visible
   */
  public isVisible(): boolean {
    return this.container.visible && this.container.alpha > 0;
  }

  /**
   * Update position (call on resize)
   */
  public updatePosition(): void {
    const x = this.scene.cameras.main.width - this.MARGIN - this.WIDTH / 2;
    const y = this.MARGIN + this.HEIGHT / 2;
    this.container.setPosition(x, y);
  }

  /**
   * Manually trigger save indicator
   */
  public showSaving(): void {
    this.show();
    this.updateDisplay(SaveStatus.SAVING);
  }

  /**
   * Manually show saved state
   */
  public showSaved(): void {
    this.show();
    this.updateDisplay(SaveStatus.SAVED);
    this.scheduleHide(3000);
  }

  /**
   * Manually show error state
   */
  public showError(): void {
    this.show();
    this.updateDisplay(SaveStatus.ERROR);
    this.scheduleHide(5000);
  }

  /**
   * Clean up
   */
  public destroy(): void {
    // Stop animations
    if (this.spinTween) {
      this.spinTween.stop();
    }
    if (this.fadeTimer) {
      this.fadeTimer.remove();
    }

    // Remove event listeners
    this.saveSystem.removeAllListeners();

    // Destroy container (destroys children too)
    this.container.destroy();
  }
}
