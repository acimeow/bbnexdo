import Phaser from 'phaser';

/**
 * HeartDisplay - Reusable component for displaying friendship hearts
 * Shows filled, empty, and partial hearts with animation support
 */
export class HeartDisplay extends Phaser.GameObjects.Container {
  private hearts: Phaser.GameObjects.Image[] = [];
  private readonly maxHearts: number;
  private readonly heartSize: number;
  private readonly heartSpacing: number;
  private currentLevel: number = 0;
  private currentProgress: number = 0;
  private isAnimating: boolean = false;

  // Animation tweens
  private levelUpTween?: Phaser.Tweens.Tween;
  private sparkles: Phaser.GameObjects.Image[] = [];

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    options: {
      maxHearts?: number;
      heartSize?: number;
      heartSpacing?: number;
      initialLevel?: number;
      initialProgress?: number;
    } = {}
  ) {
    super(scene, x, y);
    scene.add.existing(this);

    this.maxHearts = options.maxHearts ?? 10;
    this.heartSize = options.heartSize ?? 24;
    this.heartSpacing = options.heartSpacing ?? 4;
    this.currentLevel = options.initialLevel ?? 0;
    this.currentProgress = options.initialProgress ?? 0;

    this.createHearts();
    this.updateDisplay();
  }

  /**
   * Create heart images
   */
  private createHearts(): void {
    for (let i = 0; i < this.maxHearts; i++) {
      const heartX = i * (this.heartSize + this.heartSpacing);

      // Create heart image (will be updated to correct texture)
      const heart = this.scene.add.image(heartX, 0, 'heart_empty');
      heart.setDisplaySize(this.heartSize, this.heartSize);
      heart.setOrigin(0, 0.5);

      this.hearts.push(heart);
      this.add(heart);
    }
  }

  /**
   * Update the heart display based on current level and progress
   */
  private updateDisplay(): void {
    for (let i = 0; i < this.maxHearts; i++) {
      const heart = this.hearts[i];

      if (i < this.currentLevel) {
        // Full heart
        heart.setTexture('heart_full');
        heart.setTint(0xffffff);
        heart.setAlpha(1);
      } else if (i === this.currentLevel && this.currentProgress > 0) {
        // Partial heart (showing progress to next level)
        // Use half heart if progress > 50%, otherwise empty with tint
        if (this.currentProgress >= 50) {
          heart.setTexture('heart_half');
        } else {
          heart.setTexture('heart_empty');
        }
        heart.setTint(0xffffff);
        heart.setAlpha(1);
      } else {
        // Empty heart
        heart.setTexture('heart_empty');
        heart.setTint(0xffffff);
        heart.setAlpha(0.5);
      }
    }
  }

  /**
   * Set the friendship level (0-10)
   */
  public setLevel(level: number, animate: boolean = false): void {
    const oldLevel = this.currentLevel;
    this.currentLevel = Math.max(0, Math.min(this.maxHearts, level));

    if (animate && this.currentLevel > oldLevel) {
      this.animateLevelUp(oldLevel, this.currentLevel);
    } else {
      this.updateDisplay();
    }
  }

  /**
   * Set progress towards next level (0-100)
   */
  public setProgress(progress: number): void {
    this.currentProgress = Math.max(0, Math.min(100, progress));
    this.updateDisplay();
  }

  /**
   * Set both level and progress at once
   */
  public setValue(level: number, progress: number, animate: boolean = false): void {
    const oldLevel = this.currentLevel;
    this.currentLevel = Math.max(0, Math.min(this.maxHearts, level));
    this.currentProgress = Math.max(0, Math.min(100, progress));

    if (animate && this.currentLevel > oldLevel) {
      this.animateLevelUp(oldLevel, this.currentLevel);
    } else {
      this.updateDisplay();
    }
  }

  /**
   * Animate level up effect
   */
  private animateLevelUp(fromLevel: number, toLevel: number): void {
    if (this.isAnimating) return;
    this.isAnimating = true;

    // Animate each new heart sequentially
    const animateHeart = (index: number) => {
      if (index >= toLevel) {
        this.isAnimating = false;
        this.updateDisplay();
        return;
      }

      const heart = this.hearts[index];
      if (!heart) {
        this.isAnimating = false;
        return;
      }

      // Set to full heart
      heart.setTexture('heart_full');
      heart.setAlpha(1);

      // Scale up and down animation
      this.scene.tweens.add({
        targets: heart,
        scaleX: 1.5,
        scaleY: 1.5,
        duration: 150,
        ease: 'Back.easeOut',
        yoyo: true,
        onComplete: () => {
          // Add sparkle effect
          this.addSparkle(heart.x + this.heartSize / 2, 0);

          // Animate next heart
          this.scene.time.delayedCall(100, () => {
            animateHeart(index + 1);
          });
        },
      });
    };

    // Start animating from the first new heart
    animateHeart(fromLevel);
  }

  /**
   * Add sparkle effect at position
   */
  private addSparkle(x: number, y: number): void {
    const sparkle = this.scene.add.image(x, y, 'heart_sparkle');
    sparkle.setDisplaySize(this.heartSize * 1.5, this.heartSize * 1.5);
    sparkle.setOrigin(0.5, 0.5);
    sparkle.setAlpha(1);
    this.add(sparkle);
    this.sparkles.push(sparkle);

    // Animate sparkle
    this.scene.tweens.add({
      targets: sparkle,
      alpha: 0,
      scaleX: 2,
      scaleY: 2,
      duration: 400,
      ease: 'Quad.easeOut',
      onComplete: () => {
        sparkle.destroy();
        const index = this.sparkles.indexOf(sparkle);
        if (index > -1) {
          this.sparkles.splice(index, 1);
        }
      },
    });
  }

  /**
   * Play a pulse animation on all filled hearts
   */
  public pulse(): void {
    this.hearts.forEach((heart, index) => {
      if (index < this.currentLevel) {
        this.scene.tweens.add({
          targets: heart,
          scaleX: 1.2,
          scaleY: 1.2,
          duration: 200,
          delay: index * 50,
          ease: 'Sine.easeInOut',
          yoyo: true,
        });
      }
    });
  }

  /**
   * Get current level
   */
  public getLevel(): number {
    return this.currentLevel;
  }

  /**
   * Get current progress
   */
  public getProgress(): number {
    return this.currentProgress;
  }

  /**
   * Get total width of the heart display
   */
  public getTotalWidth(): number {
    return this.maxHearts * (this.heartSize + this.heartSpacing) - this.heartSpacing;
  }

  /**
   * Get heart size
   */
  public getHeartSize(): number {
    return this.heartSize;
  }

  /**
   * Cleanup
   */
  public destroy(fromScene?: boolean): void {
    if (this.levelUpTween) {
      this.levelUpTween.stop();
    }
    this.sparkles.forEach(s => s.destroy());
    this.sparkles = [];
    this.hearts = [];
    super.destroy(fromScene);
  }
}
