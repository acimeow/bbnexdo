import Phaser from 'phaser';
import { WeatherSystem } from './WeatherSystem';
import { WeatherType } from '../data/seasons';

/**
 * WeatherEffects - Enhanced visual effects for weather
 *
 * Adds additional visual polish to the WeatherSystem:
 * - Rain puddles and splash effects
 * - Lightning flashes during storms
 * - Wind particles (leaves, debris)
 * - Snow accumulation
 * - Fog density pulsing
 */
export class WeatherEffects {
  private static instance: WeatherEffects | null = null;

  private scene: Phaser.Scene | null = null;
  private weatherSystem: WeatherSystem | null = null;

  // Visual elements
  private puddles: Phaser.GameObjects.Arc[] = [];
  private windParticles: Phaser.GameObjects.Shape[] = [];
  private snowAccumulation: Phaser.GameObjects.Rectangle | null = null;

  // Lightning effect
  private lightningTimer: Phaser.Time.TimerEvent | null = null;
  private lastLightningTime: number = 0;
  private lightningCooldown: number = 5000; // Minimum ms between lightning

  // Wind effect
  private windDirection: number = 1; // 1 = right, -1 = left
  private windIntensity: number = 0;
  private windParticleTimer: Phaser.Time.TimerEvent | null = null;

  // Fog pulsing
  private fogPulseTimer: Phaser.Time.TimerEvent | null = null;
  private fogOverlay: Phaser.GameObjects.Rectangle | null = null;

  // Configuration
  private maxPuddles: number = 15;
  private puddleLifetime: number = 30000; // 30 seconds

  public events: Phaser.Events.EventEmitter;

  private constructor() {
    this.events = new Phaser.Events.EventEmitter();
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): WeatherEffects {
    if (!WeatherEffects.instance) {
      WeatherEffects.instance = new WeatherEffects();
    }
    return WeatherEffects.instance;
  }

  /**
   * Reset singleton (for testing)
   */
  public static resetInstance(): void {
    if (WeatherEffects.instance) {
      WeatherEffects.instance.destroy();
      WeatherEffects.instance = null;
    }
  }

  /**
   * Initialize with scene and systems
   */
  public initialize(
    scene: Phaser.Scene,
    weatherSystem: WeatherSystem
  ): void {
    this.scene = scene;
    this.weatherSystem = weatherSystem;

    this.createVisualElements();
    this.setupEventListeners();
    this.updateForWeather(weatherSystem.getCurrentWeather());
  }

  /**
   * Create visual elements
   */
  private createVisualElements(): void {
    if (!this.scene) return;

    const { width, height } = this.scene.cameras.main;

    // Snow accumulation overlay (bottom of screen)
    this.snowAccumulation = this.scene.add.rectangle(
      width / 2,
      height - 10,
      width,
      20,
      0xffffff,
      0
    );
    this.snowAccumulation.setScrollFactor(0);
    this.snowAccumulation.setDepth(85);

    // Additional fog overlay for pulsing effect
    this.fogOverlay = this.scene.add.rectangle(
      width / 2,
      height / 2,
      width,
      height,
      0xcccccc,
      0
    );
    this.fogOverlay.setScrollFactor(0);
    this.fogOverlay.setDepth(84);
  }

  /**
   * Setup event listeners
   */
  private setupEventListeners(): void {
    if (this.weatherSystem) {
      this.weatherSystem.events.on('weatherChanged', this.onWeatherChanged, this);
    }
  }

  /**
   * Handle weather change
   */
  private onWeatherChanged(data: { weather: WeatherType }): void {
    this.updateForWeather(data.weather);
  }

  /**
   * Update effects for current weather
   */
  private updateForWeather(weather: WeatherType): void {
    // Clear existing effects
    this.clearEffects();

    switch (weather) {
      case WeatherType.RAINY:
        this.startRainEffects(false);
        break;
      case WeatherType.STORMY:
        this.startRainEffects(true);
        this.startLightningEffect();
        this.startWindEffect(0.8);
        break;
      case WeatherType.SNOWY:
        this.startSnowEffects();
        break;
      case WeatherType.FOGGY:
        this.startFogEffects();
        break;
      case WeatherType.CLOUDY:
        this.startWindEffect(0.3);
        break;
      default:
        // Clear skies
        break;
    }
  }

  // =============================================================
  // RAIN EFFECTS
  // =============================================================

  /**
   * Start rain effects (puddles, splashes)
   */
  private startRainEffects(isStormy: boolean): void {
    if (!this.scene) return;

    const { width, height } = this.scene.cameras.main;
    const puddleInterval = isStormy ? 800 : 1500;

    // Create puddles periodically
    this.scene.time.addEvent({
      delay: puddleInterval,
      callback: () => this.createPuddle(width, height),
      loop: true,
    });

    // Create rain splashes
    this.scene.time.addEvent({
      delay: 100,
      callback: () => this.createRainSplash(width, height),
      loop: true,
    });
  }

  /**
   * Create a puddle on the ground
   */
  private createPuddle(screenWidth: number, screenHeight: number): void {
    if (!this.scene || this.puddles.length >= this.maxPuddles) return;

    const x = Phaser.Math.Between(50, screenWidth - 50);
    const y = Phaser.Math.Between(screenHeight * 0.6, screenHeight - 50);
    const size = Phaser.Math.Between(8, 20);

    const puddle = this.scene.add.circle(x, y, size, 0x4169e1, 0.3);
    puddle.setDepth(40);
    puddle.setScale(1, 0.4); // Flat oval shape

    this.puddles.push(puddle);

    // Fade in
    this.scene.tweens.add({
      targets: puddle,
      alpha: 0.4,
      duration: 1000,
    });

    // Remove after lifetime
    this.scene.time.delayedCall(this.puddleLifetime, () => {
      this.scene?.tweens.add({
        targets: puddle,
        alpha: 0,
        duration: 2000,
        onComplete: () => {
          const index = this.puddles.indexOf(puddle);
          if (index > -1) {
            this.puddles.splice(index, 1);
          }
          puddle.destroy();
        },
      });
    });
  }

  /**
   * Create a rain splash effect
   */
  private createRainSplash(screenWidth: number, screenHeight: number): void {
    if (!this.scene) return;

    const x = Phaser.Math.Between(0, screenWidth);
    const y = Phaser.Math.Between(screenHeight * 0.4, screenHeight);

    // Small splash circle
    const splash = this.scene.add.circle(x, y, 3, 0x6699cc, 0.5);
    splash.setDepth(41);

    this.scene.tweens.add({
      targets: splash,
      scale: 2,
      alpha: 0,
      duration: 200,
      onComplete: () => splash.destroy(),
    });
  }

  // =============================================================
  // LIGHTNING EFFECTS
  // =============================================================

  /**
   * Start lightning effect for storms
   */
  private startLightningEffect(): void {
    if (!this.scene) return;

    this.lightningTimer = this.scene.time.addEvent({
      delay: Phaser.Math.Between(3000, 8000),
      callback: () => this.triggerLightning(),
      loop: true,
    });
  }

  /**
   * Trigger a lightning strike
   */
  private triggerLightning(): void {
    if (!this.scene) return;

    const now = Date.now();
    if (now - this.lastLightningTime < this.lightningCooldown) return;
    this.lastLightningTime = now;

    // Flash effect
    this.scene.cameras.main.flash(100, 255, 255, 255, true);

    // Screen shake after flash (thunder)
    this.scene.time.delayedCall(Phaser.Math.Between(200, 800), () => {
      const intensity = Phaser.Math.FloatBetween(0.005, 0.015);
      this.scene?.cameras.main.shake(300, intensity);
    });

    this.events.emit('lightning');

    // Timer will reschedule itself with random delay via its configuration
  }

  // =============================================================
  // WIND EFFECTS
  // =============================================================

  /**
   * Start wind particle effects
   */
  private startWindEffect(intensity: number): void {
    if (!this.scene) return;

    this.windIntensity = intensity;
    this.windDirection = Math.random() > 0.5 ? 1 : -1;

    const { width, height } = this.scene.cameras.main;

    this.windParticleTimer = this.scene.time.addEvent({
      delay: 500 / intensity,
      callback: () => this.createWindParticle(width, height),
      loop: true,
    });
  }

  /**
   * Create a wind-blown particle (leaf, debris)
   */
  private createWindParticle(screenWidth: number, screenHeight: number): void {
    if (!this.scene || this.windParticles.length >= 20) return;

    // Determine particle type
    const isLeaf = Math.random() > 0.5;
    const color = isLeaf ? 0x228b22 : 0x8b4513;
    const size = isLeaf ? Phaser.Math.Between(4, 8) : Phaser.Math.Between(2, 4);

    // Start position (from side of screen)
    const startX = this.windDirection > 0 ? -20 : screenWidth + 20;
    const startY = Phaser.Math.Between(0, screenHeight);

    const particle = this.scene.add.rectangle(startX, startY, size, size / 2, color, 0.7);
    particle.setDepth(42);
    this.windParticles.push(particle);

    // Create wind movement with wave pattern
    const endX = this.windDirection > 0 ? screenWidth + 50 : -50;
    const duration = Phaser.Math.Between(3000, 6000) / this.windIntensity;

    this.scene.tweens.add({
      targets: particle,
      x: endX,
      y: startY + Phaser.Math.Between(-100, 200),
      rotation: Phaser.Math.FloatBetween(0, Math.PI * 4),
      duration,
      ease: 'Sine.easeInOut',
      onUpdate: () => {
        // Add wave motion
        particle.y += Math.sin(particle.x * 0.02) * 0.5;
      },
      onComplete: () => {
        const index = this.windParticles.indexOf(particle);
        if (index > -1) {
          this.windParticles.splice(index, 1);
        }
        particle.destroy();
      },
    });
  }

  // =============================================================
  // SNOW EFFECTS
  // =============================================================

  /**
   * Start snow accumulation effect
   */
  private startSnowEffects(): void {
    if (!this.scene || !this.snowAccumulation) return;

    // Gradually increase snow accumulation
    this.scene.tweens.add({
      targets: this.snowAccumulation,
      alpha: 0.4,
      scaleY: 2,
      duration: 30000,
      ease: 'Quad.easeOut',
    });
  }

  // =============================================================
  // FOG EFFECTS
  // =============================================================

  /**
   * Start fog pulsing effect
   */
  private startFogEffects(): void {
    if (!this.scene || !this.fogOverlay) return;

    // Initial fog
    this.fogOverlay.setAlpha(0.3);

    // Pulsing fog density
    this.scene.tweens.add({
      targets: this.fogOverlay,
      alpha: { from: 0.25, to: 0.45 },
      duration: 5000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  // =============================================================
  // UPDATE
  // =============================================================

  /**
   * Update method - call from scene update loop
   */
  public update(_delta: number): void {
    // Additional per-frame updates can go here
    // Most effects are handled by tweens and timers
  }

  // =============================================================
  // CLEANUP
  // =============================================================

  /**
   * Clear all effects
   */
  private clearEffects(): void {
    // Stop timers
    if (this.lightningTimer) {
      this.lightningTimer.destroy();
      this.lightningTimer = null;
    }

    if (this.windParticleTimer) {
      this.windParticleTimer.destroy();
      this.windParticleTimer = null;
    }

    if (this.fogPulseTimer) {
      this.fogPulseTimer.destroy();
      this.fogPulseTimer = null;
    }

    // Clear puddles
    this.puddles.forEach((puddle) => puddle.destroy());
    this.puddles = [];

    // Clear wind particles
    this.windParticles.forEach((particle) => particle.destroy());
    this.windParticles = [];

    // Reset snow accumulation
    if (this.snowAccumulation) {
      this.scene?.tweens.killTweensOf(this.snowAccumulation);
      this.snowAccumulation.setAlpha(0);
      this.snowAccumulation.setScale(1, 1);
    }

    // Reset fog overlay
    if (this.fogOverlay) {
      this.scene?.tweens.killTweensOf(this.fogOverlay);
      this.fogOverlay.setAlpha(0);
    }
  }

  /**
   * Clean up visuals when changing scenes
   */
  public cleanupVisuals(): void {
    this.clearEffects();

    if (this.snowAccumulation) {
      this.snowAccumulation.destroy();
      this.snowAccumulation = null;
    }

    if (this.fogOverlay) {
      this.fogOverlay.destroy();
      this.fogOverlay = null;
    }

    if (this.weatherSystem) {
      this.weatherSystem.events.off('weatherChanged', this.onWeatherChanged, this);
    }

    this.scene = null;
    this.weatherSystem = null;
  }

  /**
   * Full cleanup
   */
  public destroy(): void {
    this.cleanupVisuals();
    this.events.removeAllListeners();
  }
}
