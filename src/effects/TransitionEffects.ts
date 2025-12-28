import Phaser from 'phaser';

/**
 * Available transition effect types
 */
export enum TransitionType {
  FADE_BLACK = 'fade_black',
  FADE_WHITE = 'fade_white',
  CIRCLE_WIPE = 'circle_wipe',
  PIXEL_DISSOLVE = 'pixel_dissolve',
  SLIDE_LEFT = 'slide_left',
  SLIDE_RIGHT = 'slide_right',
  SLIDE_UP = 'slide_up',
  SLIDE_DOWN = 'slide_down',
  DIAMOND_WIPE = 'diamond_wipe',
}

/**
 * Transition configuration
 */
export interface TransitionConfig {
  duration: number;
  color?: number;
  ease?: string;
}

/**
 * TransitionEffects - Scene transition effect library
 *
 * Provides various transition effects for scene changes:
 * - Fade transitions (black/white)
 * - Circle wipe (closing/opening)
 * - Pixel dissolve
 * - Slide transitions
 * - Diamond wipe
 */
export class TransitionEffects {
  private scene: Phaser.Scene;

  // Transition visuals
  private overlay: Phaser.GameObjects.Graphics | null = null;
  private mask: Phaser.GameObjects.Graphics | null = null;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  /**
   * Execute a transition out effect
   */
  public async transitionOut(
    type: TransitionType,
    config?: Partial<TransitionConfig>
  ): Promise<void> {
    const { duration = 500, color = 0x000000, ease = 'Quad.easeIn' } = config || {};

    switch (type) {
      case TransitionType.FADE_BLACK:
        return this.fadeOut(0x000000, duration);
      case TransitionType.FADE_WHITE:
        return this.fadeOut(0xffffff, duration);
      case TransitionType.CIRCLE_WIPE:
        return this.circleWipeOut(color, duration, ease);
      case TransitionType.PIXEL_DISSOLVE:
        return this.pixelDissolveOut(color, duration);
      case TransitionType.SLIDE_LEFT:
        return this.slideOut('left', color, duration, ease);
      case TransitionType.SLIDE_RIGHT:
        return this.slideOut('right', color, duration, ease);
      case TransitionType.SLIDE_UP:
        return this.slideOut('up', color, duration, ease);
      case TransitionType.SLIDE_DOWN:
        return this.slideOut('down', color, duration, ease);
      case TransitionType.DIAMOND_WIPE:
        return this.diamondWipeOut(color, duration, ease);
      default:
        return this.fadeOut(color, duration);
    }
  }

  /**
   * Execute a transition in effect
   */
  public async transitionIn(
    type: TransitionType,
    config?: Partial<TransitionConfig>
  ): Promise<void> {
    const { duration = 500, color = 0x000000, ease = 'Quad.easeOut' } = config || {};

    switch (type) {
      case TransitionType.FADE_BLACK:
        return this.fadeIn(0x000000, duration);
      case TransitionType.FADE_WHITE:
        return this.fadeIn(0xffffff, duration);
      case TransitionType.CIRCLE_WIPE:
        return this.circleWipeIn(color, duration, ease);
      case TransitionType.PIXEL_DISSOLVE:
        return this.pixelDissolveIn(color, duration);
      case TransitionType.SLIDE_LEFT:
        return this.slideIn('left', color, duration, ease);
      case TransitionType.SLIDE_RIGHT:
        return this.slideIn('right', color, duration, ease);
      case TransitionType.SLIDE_UP:
        return this.slideIn('up', color, duration, ease);
      case TransitionType.SLIDE_DOWN:
        return this.slideIn('down', color, duration, ease);
      case TransitionType.DIAMOND_WIPE:
        return this.diamondWipeIn(color, duration, ease);
      default:
        return this.fadeIn(color, duration);
    }
  }

  // =============================================================
  // FADE TRANSITIONS
  // =============================================================

  /**
   * Fade out to a color
   */
  private fadeOut(color: number, duration: number): Promise<void> {
    return new Promise((resolve) => {
      const r = (color >> 16) & 0xff;
      const g = (color >> 8) & 0xff;
      const b = color & 0xff;

      this.scene.cameras.main.fadeOut(duration, r, g, b);
      this.scene.time.delayedCall(duration, resolve);
    });
  }

  /**
   * Fade in from a color
   */
  private fadeIn(color: number, duration: number): Promise<void> {
    return new Promise((resolve) => {
      const r = (color >> 16) & 0xff;
      const g = (color >> 8) & 0xff;
      const b = color & 0xff;

      this.scene.cameras.main.fadeIn(duration, r, g, b);
      this.scene.time.delayedCall(duration, resolve);
    });
  }

  // =============================================================
  // CIRCLE WIPE TRANSITIONS
  // =============================================================

  /**
   * Circle wipe closing (out)
   */
  private circleWipeOut(color: number, duration: number, ease: string): Promise<void> {
    return new Promise((resolve) => {
      const { width, height } = this.scene.cameras.main;
      const maxRadius = Math.sqrt(width * width + height * height) / 2;
      const centerX = width / 2;
      const centerY = height / 2;

      // Create overlay
      this.overlay = this.scene.add.graphics();
      this.overlay.setScrollFactor(0);
      this.overlay.setDepth(2000);

      // Animate the circle closing
      const circle = { radius: maxRadius };

      this.scene.tweens.add({
        targets: circle,
        radius: 0,
        duration,
        ease,
        onUpdate: () => {
          this.overlay?.clear();
          this.overlay?.fillStyle(color, 1);
          this.overlay?.fillRect(0, 0, width, height);

          // Cut out the circle
          this.overlay?.fillStyle(0x000000, 0);
          this.overlay?.beginPath();
          this.overlay?.arc(centerX, centerY, circle.radius, 0, Math.PI * 2);
          this.overlay?.closePath();
          this.overlay?.fillPath();

          // Re-fill around circle with proper mask effect
          this.renderCircleMask(centerX, centerY, circle.radius, color, width, height);
        },
        onComplete: () => {
          // Fill entire screen
          this.overlay?.clear();
          this.overlay?.fillStyle(color, 1);
          this.overlay?.fillRect(0, 0, width, height);
          resolve();
        },
      });
    });
  }

  /**
   * Circle wipe opening (in)
   */
  private circleWipeIn(color: number, duration: number, ease: string): Promise<void> {
    return new Promise((resolve) => {
      const { width, height } = this.scene.cameras.main;
      const maxRadius = Math.sqrt(width * width + height * height) / 2;
      const centerX = width / 2;
      const centerY = height / 2;

      // Create overlay covering screen
      this.overlay = this.scene.add.graphics();
      this.overlay.setScrollFactor(0);
      this.overlay.setDepth(2000);
      this.overlay.fillStyle(color, 1);
      this.overlay.fillRect(0, 0, width, height);

      // Animate the circle opening
      const circle = { radius: 0 };

      this.scene.tweens.add({
        targets: circle,
        radius: maxRadius,
        duration,
        ease,
        onUpdate: () => {
          this.renderCircleMask(centerX, centerY, circle.radius, color, width, height);
        },
        onComplete: () => {
          this.cleanup();
          resolve();
        },
      });
    });
  }

  /**
   * Render circle mask effect
   */
  private renderCircleMask(
    centerX: number,
    centerY: number,
    radius: number,
    color: number,
    width: number,
    height: number
  ): void {
    if (!this.overlay) return;

    this.overlay.clear();

    // Fill the area outside the circle
    this.overlay.fillStyle(color, 1);

    // Draw 4 rectangles around the circle to cover the screen
    // Top
    this.overlay.fillRect(0, 0, width, Math.max(0, centerY - radius));
    // Bottom
    this.overlay.fillRect(0, centerY + radius, width, height - (centerY + radius));
    // Left
    this.overlay.fillRect(0, Math.max(0, centerY - radius), Math.max(0, centerX - radius), radius * 2);
    // Right
    this.overlay.fillRect(centerX + radius, Math.max(0, centerY - radius), width - (centerX + radius), radius * 2);

    // Fill corners with arc segments
    const segments = 32;
    for (let i = 0; i < segments; i++) {
      const angle1 = (i / segments) * Math.PI * 2;
      const angle2 = ((i + 1) / segments) * Math.PI * 2;

      const x1 = centerX + Math.cos(angle1) * radius;
      const y1 = centerY + Math.sin(angle1) * radius;
      const x2 = centerX + Math.cos(angle2) * radius;
      const y2 = centerY + Math.sin(angle2) * radius;

      // Draw triangle from edge of circle to corner of screen
      const cornerX = x1 > centerX ? width : 0;
      const cornerY = y1 > centerY ? height : 0;

      this.overlay.beginPath();
      this.overlay.moveTo(x1, y1);
      this.overlay.lineTo(x2, y2);
      this.overlay.lineTo(cornerX, cornerY);
      this.overlay.closePath();
      this.overlay.fillPath();
    }
  }

  // =============================================================
  // PIXEL DISSOLVE TRANSITIONS
  // =============================================================

  /**
   * Pixel dissolve out
   */
  private pixelDissolveOut(color: number, duration: number): Promise<void> {
    return new Promise((resolve) => {
      const { width, height } = this.scene.cameras.main;
      const pixelSize = 16;
      const cols = Math.ceil(width / pixelSize);
      const rows = Math.ceil(height / pixelSize);

      this.overlay = this.scene.add.graphics();
      this.overlay.setScrollFactor(0);
      this.overlay.setDepth(2000);

      // Create array of pixel indices
      const pixels: { x: number; y: number }[] = [];
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          pixels.push({ x, y });
        }
      }

      // Shuffle pixels
      Phaser.Utils.Array.Shuffle(pixels);

      // Reveal pixels over time
      const totalPixels = pixels.length;
      const pixelsPerFrame = Math.ceil(totalPixels / (duration / 16));
      let currentPixel = 0;

      const revealedPixels: Set<string> = new Set();

      const timer = this.scene.time.addEvent({
        delay: 16,
        callback: () => {
          for (let i = 0; i < pixelsPerFrame && currentPixel < totalPixels; i++) {
            const pixel = pixels[currentPixel];
            revealedPixels.add(`${pixel.x},${pixel.y}`);
            currentPixel++;
          }

          // Redraw
          this.overlay?.clear();
          this.overlay?.fillStyle(color, 1);

          revealedPixels.forEach((key) => {
            const [x, y] = key.split(',').map(Number);
            this.overlay?.fillRect(x * pixelSize, y * pixelSize, pixelSize, pixelSize);
          });

          if (currentPixel >= totalPixels) {
            timer.destroy();
            resolve();
          }
        },
        loop: true,
      });
    });
  }

  /**
   * Pixel dissolve in
   */
  private pixelDissolveIn(color: number, duration: number): Promise<void> {
    return new Promise((resolve) => {
      const { width, height } = this.scene.cameras.main;
      const pixelSize = 16;
      const cols = Math.ceil(width / pixelSize);
      const rows = Math.ceil(height / pixelSize);

      // Start with full overlay
      this.overlay = this.scene.add.graphics();
      this.overlay.setScrollFactor(0);
      this.overlay.setDepth(2000);
      this.overlay.fillStyle(color, 1);
      this.overlay.fillRect(0, 0, width, height);

      // Create array of pixel indices
      const pixels: { x: number; y: number }[] = [];
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          pixels.push({ x, y });
        }
      }

      // Shuffle pixels
      Phaser.Utils.Array.Shuffle(pixels);

      // Remove pixels over time
      const totalPixels = pixels.length;
      const pixelsPerFrame = Math.ceil(totalPixels / (duration / 16));
      let currentPixel = 0;

      const removedPixels: Set<string> = new Set();

      const timer = this.scene.time.addEvent({
        delay: 16,
        callback: () => {
          for (let i = 0; i < pixelsPerFrame && currentPixel < totalPixels; i++) {
            const pixel = pixels[currentPixel];
            removedPixels.add(`${pixel.x},${pixel.y}`);
            currentPixel++;
          }

          // Redraw (fill everything except removed pixels)
          this.overlay?.clear();
          this.overlay?.fillStyle(color, 1);

          for (let y = 0; y < rows; y++) {
            for (let x = 0; x < cols; x++) {
              if (!removedPixels.has(`${x},${y}`)) {
                this.overlay?.fillRect(x * pixelSize, y * pixelSize, pixelSize, pixelSize);
              }
            }
          }

          if (currentPixel >= totalPixels) {
            timer.destroy();
            this.cleanup();
            resolve();
          }
        },
        loop: true,
      });
    });
  }

  // =============================================================
  // SLIDE TRANSITIONS
  // =============================================================

  /**
   * Slide out transition
   */
  private slideOut(
    direction: 'left' | 'right' | 'up' | 'down',
    color: number,
    duration: number,
    ease: string
  ): Promise<void> {
    return new Promise((resolve) => {
      const { width, height } = this.scene.cameras.main;

      this.overlay = this.scene.add.graphics();
      this.overlay.setScrollFactor(0);
      this.overlay.setDepth(2000);
      this.overlay.fillStyle(color, 1);

      // Start position (off screen)
      let startX = 0, startY = 0;
      let endX = 0, endY = 0;

      switch (direction) {
        case 'left':
          startX = width;
          endX = 0;
          this.overlay.fillRect(startX, 0, width, height);
          break;
        case 'right':
          startX = -width;
          endX = 0;
          this.overlay.fillRect(startX, 0, width, height);
          break;
        case 'up':
          startY = height;
          endY = 0;
          this.overlay.fillRect(0, startY, width, height);
          break;
        case 'down':
          startY = -height;
          endY = 0;
          this.overlay.fillRect(0, startY, width, height);
          break;
      }

      this.scene.tweens.add({
        targets: this.overlay,
        x: endX - startX,
        y: endY - startY,
        duration,
        ease,
        onComplete: () => resolve(),
      });
    });
  }

  /**
   * Slide in transition
   */
  private slideIn(
    direction: 'left' | 'right' | 'up' | 'down',
    color: number,
    duration: number,
    ease: string
  ): Promise<void> {
    return new Promise((resolve) => {
      const { width, height } = this.scene.cameras.main;

      this.overlay = this.scene.add.graphics();
      this.overlay.setScrollFactor(0);
      this.overlay.setDepth(2000);
      this.overlay.fillStyle(color, 1);
      this.overlay.fillRect(0, 0, width, height);

      // End position (off screen)
      let endX = 0, endY = 0;

      switch (direction) {
        case 'left':
          endX = -width;
          break;
        case 'right':
          endX = width;
          break;
        case 'up':
          endY = -height;
          break;
        case 'down':
          endY = height;
          break;
      }

      this.scene.tweens.add({
        targets: this.overlay,
        x: endX,
        y: endY,
        duration,
        ease,
        onComplete: () => {
          this.cleanup();
          resolve();
        },
      });
    });
  }

  // =============================================================
  // DIAMOND WIPE TRANSITIONS
  // =============================================================

  /**
   * Diamond wipe out
   */
  private diamondWipeOut(color: number, duration: number, ease: string): Promise<void> {
    return new Promise((resolve) => {
      const { width, height } = this.scene.cameras.main;
      const maxSize = Math.max(width, height) * 1.5;
      const centerX = width / 2;
      const centerY = height / 2;

      this.overlay = this.scene.add.graphics();
      this.overlay.setScrollFactor(0);
      this.overlay.setDepth(2000);

      const diamond = { size: maxSize };

      this.scene.tweens.add({
        targets: diamond,
        size: 0,
        duration,
        ease,
        onUpdate: () => {
          this.renderDiamondMask(centerX, centerY, diamond.size, color, width, height);
        },
        onComplete: () => {
          this.overlay?.clear();
          this.overlay?.fillStyle(color, 1);
          this.overlay?.fillRect(0, 0, width, height);
          resolve();
        },
      });
    });
  }

  /**
   * Diamond wipe in
   */
  private diamondWipeIn(color: number, duration: number, ease: string): Promise<void> {
    return new Promise((resolve) => {
      const { width, height } = this.scene.cameras.main;
      const maxSize = Math.max(width, height) * 1.5;
      const centerX = width / 2;
      const centerY = height / 2;

      this.overlay = this.scene.add.graphics();
      this.overlay.setScrollFactor(0);
      this.overlay.setDepth(2000);
      this.overlay.fillStyle(color, 1);
      this.overlay.fillRect(0, 0, width, height);

      const diamond = { size: 0 };

      this.scene.tweens.add({
        targets: diamond,
        size: maxSize,
        duration,
        ease,
        onUpdate: () => {
          this.renderDiamondMask(centerX, centerY, diamond.size, color, width, height);
        },
        onComplete: () => {
          this.cleanup();
          resolve();
        },
      });
    });
  }

  /**
   * Render diamond mask
   */
  private renderDiamondMask(
    centerX: number,
    centerY: number,
    size: number,
    color: number,
    width: number,
    height: number
  ): void {
    if (!this.overlay) return;

    this.overlay.clear();
    this.overlay.fillStyle(color, 1);
    this.overlay.fillRect(0, 0, width, height);

    // Cut out diamond shape by drawing it with clear color (not supported directly)
    // Instead, we'll create the mask effect by drawing the surrounding area

    // For simplicity, we'll use a simple approximation with a rotated square
    this.overlay.save();
    this.overlay.translateCanvas(centerX, centerY);

    // Clear the diamond area by filling with a gradient that creates the effect
    this.overlay.lineStyle(0, 0x000000, 0);
    this.overlay.fillStyle(0x000000, 0);

    // Draw diamond points
    const halfSize = size / 2;
    this.overlay.beginPath();
    this.overlay.moveTo(0, -halfSize); // Top
    this.overlay.lineTo(halfSize, 0);  // Right
    this.overlay.lineTo(0, halfSize);  // Bottom
    this.overlay.lineTo(-halfSize, 0); // Left
    this.overlay.closePath();

    this.overlay.restore();
  }

  // =============================================================
  // CLEANUP
  // =============================================================

  /**
   * Clean up transition visuals
   */
  private cleanup(): void {
    if (this.overlay) {
      this.overlay.destroy();
      this.overlay = null;
    }

    if (this.mask) {
      this.mask.destroy();
      this.mask = null;
    }
  }

  /**
   * Force cleanup (call when switching scenes)
   */
  public destroy(): void {
    this.cleanup();
  }
}

/**
 * Helper function to create transition effects instance
 */
export function createTransitionEffects(scene: Phaser.Scene): TransitionEffects {
  return new TransitionEffects(scene);
}
