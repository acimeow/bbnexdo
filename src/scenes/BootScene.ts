import Phaser from 'phaser';
import { GAME_SETTINGS } from '../config';

/**
 * Loading tips shown during the loading screen
 */
const LOADING_TIPS = [
  'Tip: Press M to open the fast travel map!',
  'Tip: Water your crops daily for better quality!',
  'Tip: Talk to mascots to increase friendship!',
  'Tip: Different fish appear at different times!',
  'Tip: Mining deeper floors yields rarer gems!',
  'Tip: Check the weather forecast at the calendar!',
  'Tip: Each mascot has a unique birthday - remember them!',
  'Tip: Collect all memory fragments to unlock the true ending!',
];

export class BootScene extends Phaser.Scene {
  private loadingBar!: Phaser.GameObjects.Graphics;
  private progressBar!: Phaser.GameObjects.Graphics;
  private glowEffect!: Phaser.GameObjects.Graphics;
  private loadingText!: Phaser.GameObjects.Text;
  private percentText!: Phaser.GameObjects.Text;
  private tipText!: Phaser.GameObjects.Text;
  private sparkles: Phaser.GameObjects.Arc[] = [];
  private dotsTimer: number = 0;
  private dotCount: number = 0;

  constructor() {
    super({ key: GAME_SETTINGS.SCENE_KEYS.BOOT });
  }

  preload(): void {
    this.createBackground();
    this.createLoadingBar();
    this.createSparkles();
    this.setupLoadingEvents();
  }

  create(): void {
    // Transition to PreloadScene after a short delay
    this.time.delayedCall(500, () => {
      this.scene.start(GAME_SETTINGS.SCENE_KEYS.PRELOAD);
    });
  }

  update(_time: number, delta: number): void {
    // Animate loading dots
    this.dotsTimer += delta;
    if (this.dotsTimer >= 500) {
      this.dotCount = (this.dotCount + 1) % 4;
      this.loadingText.setText('Loading' + '.'.repeat(this.dotCount));
      this.dotsTimer = 0;
    }
  }

  /**
   * Create background with gradient effect
   */
  private createBackground(): void {
    const { width, height } = this.cameras.main;

    // Create dark gradient background
    const background = this.add.graphics();

    // Draw gradient from dark blue to black
    const steps = 20;
    for (let i = 0; i < steps; i++) {
      const ratio = i / steps;
      const y = height * ratio;
      const h = height / steps + 1;

      // Interpolate color from dark blue (top) to black (bottom)
      const r = Math.floor(10 * (1 - ratio));
      const g = Math.floor(15 * (1 - ratio));
      const b = Math.floor(30 * (1 - ratio));
      const color = (r << 16) | (g << 8) | b;

      background.fillStyle(color, 1);
      background.fillRect(0, y, width, h);
    }
  }

  /**
   * Create animated sparkle particles
   */
  private createSparkles(): void {
    const { width, height } = this.cameras.main;
    const sparkleCount = 20;

    for (let i = 0; i < sparkleCount; i++) {
      const x = Phaser.Math.Between(50, width - 50);
      const y = Phaser.Math.Between(50, height - 50);
      const size = Phaser.Math.FloatBetween(1, 3);
      const alpha = Phaser.Math.FloatBetween(0.2, 0.6);

      const sparkle = this.add.circle(x, y, size, 0xffffff, alpha);
      this.sparkles.push(sparkle);

      // Floating animation
      this.tweens.add({
        targets: sparkle,
        y: y - Phaser.Math.Between(20, 50),
        alpha: 0,
        duration: Phaser.Math.Between(2000, 4000),
        ease: 'Sine.easeIn',
        repeat: -1,
        delay: Phaser.Math.Between(0, 2000),
        onRepeat: () => {
          sparkle.setPosition(
            Phaser.Math.Between(50, width - 50),
            height + 10
          );
          sparkle.setAlpha(Phaser.Math.FloatBetween(0.2, 0.6));
        },
      });
    }
  }

  private createLoadingBar(): void {
    const { width, height } = this.cameras.main;
    const barWidth = 400;
    const barHeight = 30;
    const barX = width / 2 - barWidth / 2;
    const barY = height / 2 + 20;

    // Create title text with shadow
    const titleShadow = this.add.text(width / 2 + 3, height / 2 - 77, 'bbnexdo Chronicles', {
      fontSize: '48px',
      color: '#000000',
      fontStyle: 'bold',
    });
    titleShadow.setOrigin(0.5);
    titleShadow.setAlpha(0.5);

    const titleText = this.add.text(width / 2, height / 2 - 80, 'bbnexdo Chronicles', {
      fontSize: '48px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    titleText.setOrigin(0.5);

    // Add subtle glow animation to title
    this.tweens.add({
      targets: titleText,
      alpha: { from: 1, to: 0.8 },
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Create subtitle
    const subtitleText = this.add.text(width / 2, height / 2 - 35, 'A Farming Adventure', {
      fontSize: '16px',
      color: '#aaaacc',
    });
    subtitleText.setOrigin(0.5);

    // Create loading text with dots animation
    this.loadingText = this.add.text(width / 2, barY - 25, 'Loading', {
      fontSize: '18px',
      color: '#ffffff',
    });
    this.loadingText.setOrigin(0.5);

    // Create glow effect behind progress bar
    this.glowEffect = this.add.graphics();
    this.glowEffect.fillStyle(0x4488ff, 0.2);
    this.glowEffect.fillRoundedRect(barX - 10, barY - 10, barWidth + 20, barHeight + 20, 10);

    // Create progress bar background
    this.loadingBar = this.add.graphics();
    this.loadingBar.fillStyle(0x1a1a2e, 0.9);
    this.loadingBar.fillRoundedRect(barX, barY, barWidth, barHeight, 5);

    // Create progress bar border with gradient look
    this.loadingBar.lineStyle(2, 0x4488ff, 0.8);
    this.loadingBar.strokeRoundedRect(barX, barY, barWidth, barHeight, 5);

    // Create progress bar fill
    this.progressBar = this.add.graphics();

    // Create percentage text
    this.percentText = this.add.text(width / 2, barY + barHeight + 20, '0%', {
      fontSize: '14px',
      color: '#88aaff',
    });
    this.percentText.setOrigin(0.5);

    // Create tip text
    const randomTip = LOADING_TIPS[Math.floor(Math.random() * LOADING_TIPS.length)];
    this.tipText = this.add.text(width / 2, height - 60, randomTip, {
      fontSize: '14px',
      color: '#666688',
    });
    this.tipText.setOrigin(0.5);

    // Fade in tip with delay
    this.tipText.setAlpha(0);
    this.tweens.add({
      targets: this.tipText,
      alpha: 0.8,
      duration: 1000,
      delay: 500,
    });
  }

  private setupLoadingEvents(): void {
    this.load.on('progress', (value: number) => {
      const { width, height } = this.cameras.main;
      const barWidth = 400;
      const barHeight = 30;
      const barX = width / 2 - barWidth / 2;
      const barY = height / 2 + 20;

      // Clear and redraw progress bar
      this.progressBar.clear();

      // Draw gradient fill
      const fillWidth = (barWidth - 10) * value;
      if (fillWidth > 0) {
        // Create gradient effect with multiple rectangles
        const segments = 10;
        const segmentWidth = fillWidth / segments;

        for (let i = 0; i < segments; i++) {
          const ratio = i / segments;
          // Gradient from blue to cyan
          const r = Math.floor(68 + ratio * 50);
          const g = Math.floor(136 + ratio * 100);
          const b = Math.floor(255);
          const color = (r << 16) | (g << 8) | b;

          this.progressBar.fillStyle(color, 1);
          this.progressBar.fillRect(
            barX + 5 + i * segmentWidth,
            barY + 5,
            segmentWidth + 1,
            barHeight - 10
          );
        }

        // Add shine effect
        this.progressBar.fillStyle(0xffffff, 0.2);
        this.progressBar.fillRect(barX + 5, barY + 5, fillWidth, (barHeight - 10) / 3);
      }

      // Update percentage text
      this.percentText.setText(`${Math.floor(value * 100)}%`);

      // Update glow intensity based on progress
      this.glowEffect.clear();
      this.glowEffect.fillStyle(0x4488ff, 0.1 + value * 0.2);
      this.glowEffect.fillRoundedRect(barX - 10, barY - 10, barWidth + 20, barHeight + 20, 10);
    });

    this.load.on('complete', () => {
      // Fade out effect
      this.tweens.add({
        targets: [this.progressBar, this.loadingBar, this.glowEffect, this.loadingText, this.percentText, this.tipText],
        alpha: 0,
        duration: 300,
        onComplete: () => {
          this.progressBar.destroy();
          this.loadingBar.destroy();
          this.glowEffect.destroy();
        },
      });
    });
  }
}
