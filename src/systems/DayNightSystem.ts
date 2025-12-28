import Phaser from 'phaser';
import { TimeOfDay, Season, getSeasonData } from '../data/seasons';
import { TimeSystem, TimeData } from './TimeSystem';
import { WeatherSystem } from './WeatherSystem';

/**
 * Lighting configuration for different times of day
 */
export interface LightingConfig {
  ambientColor: number;     // RGB color for ambient light
  ambientIntensity: number; // 0-1 brightness
  tintColor: number;        // Screen tint color
  tintIntensity: number;    // 0-1 tint strength
}

/**
 * Serialized day/night state
 */
export interface SerializedDayNightData {
  currentLightLevel: number;
}

/**
 * Lighting presets for each time of day
 */
const TIME_LIGHTING: { [key in TimeOfDay]: LightingConfig } = {
  [TimeOfDay.DAWN]: {
    ambientColor: 0xffcc99,    // Warm orange/pink
    ambientIntensity: 0.7,
    tintColor: 0xff9966,
    tintIntensity: 0.15,
  },
  [TimeOfDay.MORNING]: {
    ambientColor: 0xfffff0,    // Bright warm white
    ambientIntensity: 0.95,
    tintColor: 0xffff99,
    tintIntensity: 0.05,
  },
  [TimeOfDay.AFTERNOON]: {
    ambientColor: 0xffffff,    // Full brightness
    ambientIntensity: 1.0,
    tintColor: 0xffffff,
    tintIntensity: 0,
  },
  [TimeOfDay.EVENING]: {
    ambientColor: 0xff9966,    // Orange/red sunset
    ambientIntensity: 0.75,
    tintColor: 0xff6633,
    tintIntensity: 0.2,
  },
  [TimeOfDay.NIGHT]: {
    ambientColor: 0x334466,    // Dark blue
    ambientIntensity: 0.4,
    tintColor: 0x223355,
    tintIntensity: 0.35,
  },
  [TimeOfDay.MIDNIGHT]: {
    ambientColor: 0x222244,    // Very dark blue
    ambientIntensity: 0.25,
    tintColor: 0x111133,
    tintIntensity: 0.5,
  },
};

/**
 * DayNightSystem - Manages lighting and visual atmosphere based on time
 *
 * Features:
 * - Time-based ambient lighting
 * - Smooth transitions between time periods
 * - Season-specific color adjustments
 * - Weather integration for combined effects
 * - Light sources (windows, lamps, etc.)
 */
export class DayNightSystem {
  private static instance: DayNightSystem | null = null;

  private scene: Phaser.Scene | null = null;
  private timeSystem: TimeSystem | null = null;
  private weatherSystem: WeatherSystem | null = null;

  // Visual elements
  private ambientOverlay: Phaser.GameObjects.Rectangle | null = null;
  private tintOverlay: Phaser.GameObjects.Rectangle | null = null;

  // Night sky elements
  private stars: Phaser.GameObjects.Arc[] = [];
  private moon: Phaser.GameObjects.Container | null = null;
  private moonPhase: number = 0; // 0-7 for 8 phases
  private starsContainer: Phaser.GameObjects.Container | null = null;

  // Current lighting state
  private currentLighting: LightingConfig;
  private targetLighting: LightingConfig;
  private transitionProgress: number = 1.0;
  private transitionDuration: number = 2000; // ms for smooth transitions

  // Indoor tracking
  private isIndoors: boolean = false;
  private indoorLightLevel: number = 0.9;

  // Event emitter
  public events: Phaser.Events.EventEmitter;

  private constructor() {
    this.events = new Phaser.Events.EventEmitter();
    this.currentLighting = { ...TIME_LIGHTING[TimeOfDay.MORNING] };
    this.targetLighting = { ...TIME_LIGHTING[TimeOfDay.MORNING] };
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): DayNightSystem {
    if (!DayNightSystem.instance) {
      DayNightSystem.instance = new DayNightSystem();
    }
    return DayNightSystem.instance;
  }

  /**
   * Reset singleton (for testing)
   */
  public static resetInstance(): void {
    if (DayNightSystem.instance) {
      DayNightSystem.instance.destroy();
      DayNightSystem.instance = null;
    }
  }

  /**
   * Initialize with scene and systems
   */
  public initialize(
    scene: Phaser.Scene,
    timeSystem: TimeSystem,
    weatherSystem?: WeatherSystem
  ): void {
    this.scene = scene;
    this.timeSystem = timeSystem;
    this.weatherSystem = weatherSystem || null;

    this.createOverlays();
    this.setupEventListeners();

    // Initialize to current time
    const timeData = timeSystem.getTimeData();
    this.updateLightingForTime(timeData.timeOfDay, timeData.season);
  }

  /**
   * Create overlay graphics
   */
  private createOverlays(): void {
    if (!this.scene) return;

    const { width, height } = this.scene.cameras.main;

    // Create night sky elements first (below overlays)
    this.createNightSky(width, height);

    // Ambient overlay (for overall darkness/brightness)
    this.ambientOverlay = this.scene.add.rectangle(
      width / 2,
      height / 2,
      width,
      height,
      0x000000,
      0
    );
    this.ambientOverlay.setScrollFactor(0);
    this.ambientOverlay.setDepth(80);
    this.ambientOverlay.setBlendMode(Phaser.BlendModes.MULTIPLY);

    // Tint overlay (for color effects)
    this.tintOverlay = this.scene.add.rectangle(
      width / 2,
      height / 2,
      width,
      height,
      0x000000,
      0
    );
    this.tintOverlay.setScrollFactor(0);
    this.tintOverlay.setDepth(81);
    this.tintOverlay.setBlendMode(Phaser.BlendModes.ADD);
  }

  /**
   * Create night sky with stars and moon
   */
  private createNightSky(width: number, height: number): void {
    if (!this.scene) return;

    // Create stars container
    this.starsContainer = this.scene.add.container(0, 0);
    this.starsContainer.setScrollFactor(0);
    this.starsContainer.setDepth(75);
    this.starsContainer.setAlpha(0);

    // Create stars
    const starCount = 50;
    for (let i = 0; i < starCount; i++) {
      const x = Phaser.Math.Between(10, width - 10);
      const y = Phaser.Math.Between(10, height * 0.6);
      const size = Phaser.Math.FloatBetween(0.5, 2);
      const brightness = Phaser.Math.FloatBetween(0.3, 1);

      const star = this.scene.add.circle(x, y, size, 0xffffff, brightness);
      this.stars.push(star);
      this.starsContainer.add(star);

      // Add twinkling animation to some stars
      if (Math.random() > 0.6) {
        this.scene.tweens.add({
          targets: star,
          alpha: { from: brightness, to: brightness * 0.3 },
          duration: Phaser.Math.Between(1000, 3000),
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
          delay: Phaser.Math.Between(0, 2000),
        });
      }
    }

    // Create moon container
    this.moon = this.scene.add.container(width - 80, 60);
    this.moon.setScrollFactor(0);
    this.moon.setDepth(76);
    this.moon.setAlpha(0);

    this.createMoonGraphics();
  }

  /**
   * Create moon graphics based on current phase
   */
  private createMoonGraphics(): void {
    if (!this.scene || !this.moon) return;

    // Clear existing moon graphics
    this.moon.removeAll(true);

    const moonRadius = 20;
    const moonColor = 0xfffacd;

    // Base moon circle
    const moonBase = this.scene.add.circle(0, 0, moonRadius, moonColor, 1);
    this.moon.add(moonBase);

    // Add phase shadow based on moon phase (0-7)
    // 0 = new moon, 4 = full moon
    if (this.moonPhase !== 4) {
      const shadowGraphics = this.scene.add.graphics();

      if (this.moonPhase < 4) {
        // Waxing moon (shadow on left, shrinking)
        const shadowWidth = moonRadius * 2 * (1 - this.moonPhase / 4);
        shadowGraphics.fillStyle(0x222244, 0.95);
        shadowGraphics.fillEllipse(-moonRadius + shadowWidth / 2, 0, shadowWidth, moonRadius * 2);
      } else {
        // Waning moon (shadow on right, growing)
        const shadowWidth = moonRadius * 2 * ((this.moonPhase - 4) / 4);
        shadowGraphics.fillStyle(0x222244, 0.95);
        shadowGraphics.fillEllipse(moonRadius - shadowWidth / 2, 0, shadowWidth, moonRadius * 2);
      }

      this.moon.add(shadowGraphics);
    }

    // Add subtle glow
    const glow = this.scene.add.circle(0, 0, moonRadius + 5, moonColor, 0.15);
    this.moon.addAt(glow, 0);

    // Add moon craters (subtle details)
    const crater1 = this.scene.add.circle(-5, -3, 4, 0xe8e4c9, 0.3);
    const crater2 = this.scene.add.circle(6, 5, 3, 0xe8e4c9, 0.25);
    const crater3 = this.scene.add.circle(-2, 8, 2, 0xe8e4c9, 0.2);
    this.moon.add([crater1, crater2, crater3]);
  }

  /**
   * Update moon phase (called on day change)
   */
  public updateMoonPhase(day: number): void {
    // 8 phases over 28 days (lunar cycle)
    this.moonPhase = Math.floor((day % 28) / 3.5);
    this.createMoonGraphics();
  }

  /**
   * Show/hide night sky elements based on time
   */
  private updateNightSky(timeOfDay: TimeOfDay): void {
    if (!this.scene) return;

    const isNightTime = timeOfDay === TimeOfDay.NIGHT || timeOfDay === TimeOfDay.MIDNIGHT;
    const isEvening = timeOfDay === TimeOfDay.EVENING;
    const isDawn = timeOfDay === TimeOfDay.DAWN;

    // Determine target alpha for stars and moon
    let targetAlpha = 0;
    if (isNightTime) {
      targetAlpha = 1;
    } else if (isEvening) {
      targetAlpha = 0.5;
    } else if (isDawn) {
      targetAlpha = 0.3;
    }

    // Animate stars visibility
    if (this.starsContainer) {
      this.scene.tweens.add({
        targets: this.starsContainer,
        alpha: targetAlpha,
        duration: 2000,
        ease: 'Sine.easeInOut',
      });
    }

    // Animate moon visibility
    if (this.moon) {
      this.scene.tweens.add({
        targets: this.moon,
        alpha: targetAlpha,
        duration: 2000,
        ease: 'Sine.easeInOut',
      });
    }
  }

  /**
   * Setup event listeners for time changes
   */
  private setupEventListeners(): void {
    if (this.timeSystem) {
      this.timeSystem.events.on('hourChange', this.onHourChange, this);
      this.timeSystem.events.on('seasonChange', this.onSeasonChange, this);
    }

    if (this.weatherSystem) {
      this.weatherSystem.events.on('weatherChanged', this.onWeatherChange, this);
    }
  }

  /**
   * Handle hour change
   */
  private onHourChange(data: { hour: number; timeData: TimeData }): void {
    this.updateLightingForTime(data.timeData.timeOfDay, data.timeData.season);
  }

  /**
   * Handle season change
   */
  private onSeasonChange(data: { season: Season }): void {
    if (this.timeSystem) {
      const timeData = this.timeSystem.getTimeData();
      this.updateLightingForTime(timeData.timeOfDay, data.season);
    }
  }

  /**
   * Handle weather change
   */
  private onWeatherChange(): void {
    if (this.timeSystem) {
      const timeData = this.timeSystem.getTimeData();
      this.updateLightingForTime(timeData.timeOfDay, timeData.season);
    }
  }

  /**
   * Update lighting for a specific time of day
   */
  private updateLightingForTime(timeOfDay: TimeOfDay, season: Season): void {
    // Get base lighting for time of day
    const baseLighting = { ...TIME_LIGHTING[timeOfDay] };

    // Apply season color modifier
    const seasonData = getSeasonData(season);
    baseLighting.tintColor = this.blendColors(baseLighting.tintColor, seasonData.ambientColor, 0.3);

    // Apply weather modifier if available
    if (this.weatherSystem) {
      const weatherEffects = this.weatherSystem.getWeatherEffects();
      baseLighting.ambientIntensity *= weatherEffects.ambientLightMultiplier;

      // Stormy/rainy weather darkens things
      if (this.weatherSystem.isStormy()) {
        baseLighting.ambientIntensity *= 0.7;
      } else if (this.weatherSystem.isRaining()) {
        baseLighting.ambientIntensity *= 0.85;
      }
    }

    // Apply indoor modifier
    if (this.isIndoors) {
      baseLighting.ambientIntensity = Math.max(baseLighting.ambientIntensity, this.indoorLightLevel);
      baseLighting.tintIntensity *= 0.3; // Less color tinting indoors
    }

    // Set target lighting for smooth transition
    this.targetLighting = baseLighting;
    this.transitionProgress = 0;

    // Update night sky visibility
    this.updateNightSky(timeOfDay);

    // Emit lighting change event
    this.events.emit('lightingChanged', {
      timeOfDay,
      season,
      lighting: baseLighting,
    });
  }

  /**
   * Update method - call from scene update loop
   */
  public update(delta: number): void {
    if (this.transitionProgress < 1.0) {
      // Smooth transition to target lighting
      this.transitionProgress = Math.min(1.0, this.transitionProgress + delta / this.transitionDuration);

      this.currentLighting = this.lerpLighting(
        this.currentLighting,
        this.targetLighting,
        this.transitionProgress
      );

      this.applyLighting();
    }
  }

  /**
   * Apply current lighting to overlays
   */
  private applyLighting(): void {
    if (!this.ambientOverlay || !this.tintOverlay) return;

    // Ambient overlay - darker = less intensity
    const darkness = 1 - this.currentLighting.ambientIntensity;
    this.ambientOverlay.setFillStyle(0x000000, darkness * 0.8);

    // Tint overlay
    this.tintOverlay.setFillStyle(
      this.currentLighting.tintColor,
      this.currentLighting.tintIntensity
    );
  }

  /**
   * Linearly interpolate between two lighting configs
   */
  private lerpLighting(from: LightingConfig, to: LightingConfig, t: number): LightingConfig {
    return {
      ambientColor: this.lerpColor(from.ambientColor, to.ambientColor, t),
      ambientIntensity: this.lerp(from.ambientIntensity, to.ambientIntensity, t),
      tintColor: this.lerpColor(from.tintColor, to.tintColor, t),
      tintIntensity: this.lerp(from.tintIntensity, to.tintIntensity, t),
    };
  }

  /**
   * Linear interpolation
   */
  private lerp(a: number, b: number, t: number): number {
    return a + (b - a) * t;
  }

  /**
   * Interpolate between two colors
   */
  private lerpColor(colorA: number, colorB: number, t: number): number {
    const rA = (colorA >> 16) & 0xff;
    const gA = (colorA >> 8) & 0xff;
    const bA = colorA & 0xff;

    const rB = (colorB >> 16) & 0xff;
    const gB = (colorB >> 8) & 0xff;
    const bB = colorB & 0xff;

    const r = Math.round(this.lerp(rA, rB, t));
    const g = Math.round(this.lerp(gA, gB, t));
    const b = Math.round(this.lerp(bA, bB, t));

    return (r << 16) | (g << 8) | b;
  }

  /**
   * Blend two colors with a ratio
   */
  private blendColors(colorA: number, colorB: number, ratio: number): number {
    return this.lerpColor(colorA, colorB, ratio);
  }

  // =============================================================
  // INDOOR/OUTDOOR MANAGEMENT
  // =============================================================

  /**
   * Set indoor state (buildings have consistent lighting)
   */
  public setIndoors(indoors: boolean): void {
    if (this.isIndoors !== indoors) {
      this.isIndoors = indoors;

      if (this.timeSystem) {
        const timeData = this.timeSystem.getTimeData();
        this.updateLightingForTime(timeData.timeOfDay, timeData.season);
      }

      this.events.emit('indoorStateChanged', { indoors });
    }
  }

  /**
   * Check if currently indoors
   */
  public getIsIndoors(): boolean {
    return this.isIndoors;
  }

  /**
   * Set indoor light level (0-1)
   */
  public setIndoorLightLevel(level: number): void {
    this.indoorLightLevel = Math.max(0, Math.min(1, level));
  }

  // =============================================================
  // GETTERS
  // =============================================================

  /**
   * Get current ambient intensity (0-1)
   */
  public getAmbientIntensity(): number {
    return this.currentLighting.ambientIntensity;
  }

  /**
   * Get current tint color
   */
  public getTintColor(): number {
    return this.currentLighting.tintColor;
  }

  /**
   * Get current lighting config
   */
  public getCurrentLighting(): LightingConfig {
    return { ...this.currentLighting };
  }

  /**
   * Check if it's dark (night/midnight)
   */
  public isDark(): boolean {
    return this.currentLighting.ambientIntensity < 0.5;
  }

  /**
   * Get lighting for a specific time (without applying)
   */
  public getLightingForTime(timeOfDay: TimeOfDay): LightingConfig {
    return { ...TIME_LIGHTING[timeOfDay] };
  }

  // =============================================================
  // SPECIAL EFFECTS
  // =============================================================

  /**
   * Flash the screen (for lightning, etc.)
   */
  public flashScreen(color: number = 0xffffff, duration: number = 100): void {
    if (!this.scene) return;

    this.scene.cameras.main.flash(duration, (color >> 16) & 0xff, (color >> 8) & 0xff, color & 0xff);
  }

  /**
   * Shake the screen (for thunder, etc.)
   */
  public shakeScreen(intensity: number = 0.01, duration: number = 100): void {
    if (!this.scene) return;

    this.scene.cameras.main.shake(duration, intensity);
  }

  // =============================================================
  // SERIALIZATION
  // =============================================================

  /**
   * Serialize state
   */
  public serialize(): SerializedDayNightData {
    return {
      currentLightLevel: this.currentLighting.ambientIntensity,
    };
  }

  /**
   * Deserialize state
   */
  public deserialize(_data: SerializedDayNightData): void {
    // Lighting will be recalculated based on time
    // This is mainly for preserving indoor state
  }

  // =============================================================
  // CLEANUP
  // =============================================================

  /**
   * Clean up visuals when changing scenes
   */
  public cleanupVisuals(): void {
    if (this.ambientOverlay) {
      this.ambientOverlay.destroy();
      this.ambientOverlay = null;
    }

    if (this.tintOverlay) {
      this.tintOverlay.destroy();
      this.tintOverlay = null;
    }

    // Clean up night sky elements
    if (this.starsContainer) {
      this.starsContainer.destroy();
      this.starsContainer = null;
    }

    if (this.moon) {
      this.moon.destroy();
      this.moon = null;
    }

    this.stars = [];

    // Remove event listeners
    if (this.timeSystem) {
      this.timeSystem.events.off('hourChange', this.onHourChange, this);
      this.timeSystem.events.off('seasonChange', this.onSeasonChange, this);
    }

    if (this.weatherSystem) {
      this.weatherSystem.events.off('weatherChanged', this.onWeatherChange, this);
    }

    this.scene = null;
    this.timeSystem = null;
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
