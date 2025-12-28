import Phaser from 'phaser';
import {
  ParticleType,
  ParticleConfig,
  getParticleConfig,
} from '../effects/Particles';

/**
 * Configuration for floating text
 */
export interface FloatingTextConfig {
  color?: string;
  fontSize?: number;
  duration?: number;
  floatDistance?: number;
  fadeOut?: boolean;
}

/**
 * EffectsSystem - Centralized visual effects manager
 *
 * Features:
 * - Particle spawning with various configurations
 * - Screen effects (flash, shake, fade)
 * - Floating text (damage numbers, XP gains)
 * - Object pooling for performance
 */
export class EffectsSystem {
  private static instance: EffectsSystem | null = null;

  private scene: Phaser.Scene | null = null;
  private activeParticles: Phaser.GameObjects.GameObject[] = [];
  private maxParticles: number = 100;

  public events: Phaser.Events.EventEmitter;

  private constructor() {
    this.events = new Phaser.Events.EventEmitter();
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): EffectsSystem {
    if (!EffectsSystem.instance) {
      EffectsSystem.instance = new EffectsSystem();
    }
    return EffectsSystem.instance;
  }

  /**
   * Reset singleton (for testing)
   */
  public static resetInstance(): void {
    if (EffectsSystem.instance) {
      EffectsSystem.instance.destroy();
      EffectsSystem.instance = null;
    }
  }

  /**
   * Initialize with scene
   */
  public initialize(scene: Phaser.Scene): void {
    this.scene = scene;
    this.activeParticles = [];
  }

  // =============================================================
  // PARTICLE EFFECTS
  // =============================================================

  /**
   * Spawn particles at a location
   */
  public spawnParticles(
    type: ParticleType,
    x: number,
    y: number,
    overrides?: Partial<ParticleConfig>
  ): void {
    if (!this.scene) return;

    const config = { ...getParticleConfig(type), ...overrides };

    // Limit total particles
    if (this.activeParticles.length >= this.maxParticles) {
      this.cleanupOldParticles();
    }

    for (let i = 0; i < config.count; i++) {
      this.createParticle(x, y, config);
    }

    this.events.emit('particlesSpawned', { type, x, y, count: config.count });
  }

  /**
   * Create a single particle
   */
  private createParticle(x: number, y: number, config: ParticleConfig): void {
    if (!this.scene) return;

    const color = config.colors[Math.floor(Math.random() * config.colors.length)];
    const size = Phaser.Math.FloatBetween(config.minSize, config.maxSize);
    const speed = Phaser.Math.FloatBetween(config.minSpeed, config.maxSpeed);

    // Calculate velocity based on spread
    const angle = Math.random() * config.spread - config.spread / 2 - Math.PI / 2; // Default upward
    const velocityX = Math.cos(angle) * speed;
    const velocityY = Math.sin(angle) * speed;

    // Create the particle shape
    let particle: Phaser.GameObjects.Shape;

    switch (config.shape) {
      case 'rectangle':
        particle = this.scene.add.rectangle(x, y, size, size * 1.5, color);
        break;
      case 'triangle':
        particle = this.scene.add.triangle(x, y, 0, size, size / 2, 0, size, size, color);
        break;
      case 'circle':
      default:
        particle = this.scene.add.circle(x, y, size / 2, color);
        break;
    }

    particle.setDepth(config.depth);
    this.activeParticles.push(particle);

    // Animate the particle
    const targetX = x + velocityX * (config.duration / 1000);
    const targetY = y + velocityY * (config.duration / 1000) + config.gravity * 0.5;

    const tweenConfig: Phaser.Types.Tweens.TweenBuilderConfig = {
      targets: particle,
      x: targetX,
      y: targetY,
      duration: config.duration,
      ease: 'Quad.easeOut',
      onComplete: () => {
        this.removeParticle(particle);
      },
    };

    if (config.fadeOut) {
      tweenConfig.alpha = 0;
    }

    if (config.scaleDown) {
      tweenConfig.scale = 0;
    }

    if (config.rotation) {
      tweenConfig.rotation = Phaser.Math.FloatBetween(-Math.PI, Math.PI);
    }

    this.scene.tweens.add(tweenConfig);
  }

  /**
   * Remove a particle from tracking
   */
  private removeParticle(particle: Phaser.GameObjects.GameObject): void {
    const index = this.activeParticles.indexOf(particle);
    if (index > -1) {
      this.activeParticles.splice(index, 1);
    }
    particle.destroy();
  }

  /**
   * Clean up oldest particles when limit reached
   */
  private cleanupOldParticles(): void {
    const toRemove = Math.floor(this.maxParticles * 0.2);
    for (let i = 0; i < toRemove && this.activeParticles.length > 0; i++) {
      const particle = this.activeParticles.shift();
      if (particle) {
        particle.destroy();
      }
    }
  }

  // =============================================================
  // SCREEN EFFECTS
  // =============================================================

  /**
   * Flash the screen with a color
   */
  public screenFlash(color: number = 0xffffff, duration: number = 100): void {
    if (!this.scene) return;

    const r = (color >> 16) & 0xff;
    const g = (color >> 8) & 0xff;
    const b = color & 0xff;

    this.scene.cameras.main.flash(duration, r, g, b);
    this.events.emit('screenFlash', { color, duration });
  }

  /**
   * Shake the screen
   */
  public screenShake(intensity: number = 0.01, duration: number = 100): void {
    if (!this.scene) return;

    this.scene.cameras.main.shake(duration, intensity);
    this.events.emit('screenShake', { intensity, duration });
  }

  /**
   * Fade in from a color
   */
  public fadeIn(duration: number = 500, color: number = 0x000000): Promise<void> {
    return new Promise((resolve) => {
      if (!this.scene) {
        resolve();
        return;
      }

      const r = (color >> 16) & 0xff;
      const g = (color >> 8) & 0xff;
      const b = color & 0xff;

      this.scene.cameras.main.fadeIn(duration, r, g, b);
      this.scene.time.delayedCall(duration, () => {
        this.events.emit('fadeInComplete');
        resolve();
      });
    });
  }

  /**
   * Fade out to a color
   */
  public fadeOut(duration: number = 500, color: number = 0x000000): Promise<void> {
    return new Promise((resolve) => {
      if (!this.scene) {
        resolve();
        return;
      }

      const r = (color >> 16) & 0xff;
      const g = (color >> 8) & 0xff;
      const b = color & 0xff;

      this.scene.cameras.main.fadeOut(duration, r, g, b);
      this.scene.time.delayedCall(duration, () => {
        this.events.emit('fadeOutComplete');
        resolve();
      });
    });
  }

  // =============================================================
  // FLOATING TEXT
  // =============================================================

  /**
   * Create floating text (damage numbers, XP gains, etc.)
   */
  public createFloatingText(
    x: number,
    y: number,
    text: string,
    config?: FloatingTextConfig
  ): void {
    if (!this.scene) return;

    const {
      color = '#ffffff',
      fontSize = 16,
      duration = 1000,
      floatDistance = 40,
      fadeOut = true,
    } = config || {};

    const textObject = this.scene.add.text(x, y, text, {
      fontSize: `${fontSize}px`,
      color,
      fontStyle: 'bold',
      stroke: '#000000',
      strokeThickness: 2,
    });
    textObject.setOrigin(0.5);
    textObject.setDepth(100);

    const tweenConfig: Phaser.Types.Tweens.TweenBuilderConfig = {
      targets: textObject,
      y: y - floatDistance,
      duration,
      ease: 'Quad.easeOut',
      onComplete: () => {
        textObject.destroy();
      },
    };

    if (fadeOut) {
      tweenConfig.alpha = 0;
    }

    this.scene.tweens.add(tweenConfig);
    this.events.emit('floatingTextCreated', { x, y, text });
  }

  /**
   * Create damage number with color based on damage type
   */
  public createDamageNumber(
    x: number,
    y: number,
    damage: number,
    isCritical: boolean = false
  ): void {
    const color = isCritical ? '#ff0000' : '#ffffff';
    const fontSize = isCritical ? 24 : 18;
    const text = isCritical ? `${damage}!` : `${damage}`;

    this.createFloatingText(x, y, text, {
      color,
      fontSize,
      duration: 800,
      floatDistance: isCritical ? 50 : 30,
    });

    if (isCritical) {
      this.screenShake(0.005, 100);
    }
  }

  /**
   * Create XP gain text
   */
  public createXPText(x: number, y: number, amount: number): void {
    this.createFloatingText(x, y, `+${amount} XP`, {
      color: '#00ff00',
      fontSize: 14,
      duration: 1200,
      floatDistance: 50,
    });
  }

  /**
   * Create money gain text
   */
  public createMoneyText(x: number, y: number, amount: number): void {
    const sign = amount >= 0 ? '+' : '';
    const color = amount >= 0 ? '#ffd700' : '#ff6b6b';

    this.createFloatingText(x, y, `${sign}${amount}G`, {
      color,
      fontSize: 16,
      duration: 1000,
      floatDistance: 35,
    });
  }

  // =============================================================
  // SPECIAL EFFECTS
  // =============================================================

  /**
   * Create a ripple effect (for water, etc.)
   */
  public createRipple(x: number, y: number, color: number = 0x4169e1): void {
    if (!this.scene) return;

    const ripple = this.scene.add.circle(x, y, 5, color, 0.6);
    ripple.setDepth(45);

    this.scene.tweens.add({
      targets: ripple,
      scale: 3,
      alpha: 0,
      duration: 800,
      ease: 'Quad.easeOut',
      onComplete: () => {
        ripple.destroy();
      },
    });
  }

  /**
   * Create a burst effect (for collection, etc.)
   */
  public createBurst(x: number, y: number, color: number = 0xffd700): void {
    if (!this.scene) return;

    // Create multiple expanding rings
    for (let i = 0; i < 3; i++) {
      const ring = this.scene.add.circle(x, y, 10, color, 0);
      ring.setStrokeStyle(2, color, 0.8);
      ring.setDepth(55);

      this.scene.tweens.add({
        targets: ring,
        scale: 3 + i,
        alpha: 0,
        duration: 600,
        delay: i * 100,
        ease: 'Quad.easeOut',
        onUpdate: (tween) => {
          const progress = tween.progress;
          ring.setStrokeStyle(2 - progress * 2, color, 0.8 - progress * 0.8);
        },
        onComplete: () => {
          ring.destroy();
        },
      });
    }
  }

  /**
   * Create a pulse effect around an object
   */
  public createPulse(x: number, y: number, size: number = 20, color: number = 0xffffff): void {
    if (!this.scene) return;

    const pulse = this.scene.add.circle(x, y, size, color, 0);
    pulse.setStrokeStyle(3, color, 0.8);
    pulse.setDepth(40);

    this.scene.tweens.add({
      targets: pulse,
      scale: 1.5,
      alpha: 0,
      duration: 500,
      ease: 'Quad.easeOut',
      onUpdate: (tween) => {
        const progress = tween.progress;
        pulse.setStrokeStyle(3 - progress * 3, color, 0.8 - progress * 0.8);
      },
      onComplete: () => {
        pulse.destroy();
      },
    });
  }

  // =============================================================
  // TRAIL EFFECTS
  // =============================================================

  /**
   * Create dust trail (for walking)
   */
  public createDustTrail(x: number, y: number): void {
    this.spawnParticles(ParticleType.DUST, x, y + 16, { count: 2 });
  }

  // =============================================================
  // CLEANUP
  // =============================================================

  /**
   * Clean up all visuals
   */
  public cleanupVisuals(): void {
    // Destroy all active particles
    this.activeParticles.forEach((particle) => {
      if (particle && particle.active) {
        particle.destroy();
      }
    });
    this.activeParticles = [];

    this.scene = null;
  }

  /**
   * Full cleanup
   */
  public destroy(): void {
    this.cleanupVisuals();
    this.events.removeAllListeners();
  }

  /**
   * Get current scene
   */
  public getScene(): Phaser.Scene | null {
    return this.scene;
  }

  /**
   * Check if initialized
   */
  public isInitialized(): boolean {
    return this.scene !== null;
  }
}
