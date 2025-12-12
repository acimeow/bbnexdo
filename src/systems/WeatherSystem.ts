import Phaser from 'phaser';
import { Season, WeatherType, getRandomWeather, getWeatherDisplayName, getWeatherIcon } from '../data/seasons';

/**
 * Weather effects that can be applied to the game
 */
export interface WeatherEffects {
  autoWatersCrops: boolean;      // Rainy/Stormy
  movementSpeedMultiplier: number; // 1.0 normal, < 1.0 slower
  visibilityMultiplier: number;   // 1.0 normal, < 1.0 reduced
  ambientLightMultiplier: number; // 1.0 normal, affects lighting
}

/**
 * Weather data for current conditions
 */
export interface WeatherData {
  type: WeatherType;
  displayName: string;
  icon: string;
  effects: WeatherEffects;
  startedAt: number; // Game time when weather started
}

/**
 * Serialized weather state for saving
 */
export interface SerializedWeatherData {
  type: WeatherType;
  forecastDay: number;
  forecast: WeatherType[];
}

/**
 * Weather effect presets for each weather type
 */
const WEATHER_EFFECTS: { [key in WeatherType]: WeatherEffects } = {
  [WeatherType.SUNNY]: {
    autoWatersCrops: false,
    movementSpeedMultiplier: 1.0,
    visibilityMultiplier: 1.0,
    ambientLightMultiplier: 1.0,
  },
  [WeatherType.CLOUDY]: {
    autoWatersCrops: false,
    movementSpeedMultiplier: 1.0,
    visibilityMultiplier: 0.95,
    ambientLightMultiplier: 0.85,
  },
  [WeatherType.RAINY]: {
    autoWatersCrops: true,
    movementSpeedMultiplier: 0.9,
    visibilityMultiplier: 0.8,
    ambientLightMultiplier: 0.7,
  },
  [WeatherType.STORMY]: {
    autoWatersCrops: true,
    movementSpeedMultiplier: 0.75,
    visibilityMultiplier: 0.6,
    ambientLightMultiplier: 0.5,
  },
  [WeatherType.SNOWY]: {
    autoWatersCrops: false,
    movementSpeedMultiplier: 0.7,
    visibilityMultiplier: 0.75,
    ambientLightMultiplier: 0.9,
  },
  [WeatherType.FOGGY]: {
    autoWatersCrops: false,
    movementSpeedMultiplier: 0.85,
    visibilityMultiplier: 0.4,
    ambientLightMultiplier: 0.8,
  },
};

/**
 * WeatherSystem - Manages weather conditions and effects
 *
 * Features:
 * - Daily weather generation based on season weights
 * - Weather forecast (next 7 days)
 * - Weather effects (auto-watering, movement speed, visibility)
 * - Visual overlay rendering
 * - Event emission for weather changes
 */
export class WeatherSystem {
  private static instance: WeatherSystem | null = null;

  private scene: Phaser.Scene | null = null;
  private currentWeather: WeatherType = WeatherType.SUNNY;
  private currentSeason: Season = Season.SPRING;
  private forecast: WeatherType[] = [];
  private forecastDays: number = 7;

  // Visual effects
  private weatherOverlay: Phaser.GameObjects.Graphics | null = null;
  private rainParticles: Phaser.GameObjects.Particles.ParticleEmitter | null = null;
  private snowParticles: Phaser.GameObjects.Particles.ParticleEmitter | null = null;
  private fogOverlay: Phaser.GameObjects.Rectangle | null = null;

  // Event emitter
  public events: Phaser.Events.EventEmitter;

  private constructor() {
    this.events = new Phaser.Events.EventEmitter();
    this.generateForecast();
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): WeatherSystem {
    if (!WeatherSystem.instance) {
      WeatherSystem.instance = new WeatherSystem();
    }
    return WeatherSystem.instance;
  }

  /**
   * Reset singleton (for testing)
   */
  public static resetInstance(): void {
    if (WeatherSystem.instance) {
      WeatherSystem.instance.destroy();
      WeatherSystem.instance = null;
    }
  }

  /**
   * Initialize with scene for visual effects
   */
  public initialize(scene: Phaser.Scene): void {
    this.scene = scene;
    this.createVisualEffects();
    this.updateVisualEffects();
  }

  // =============================================================
  // WEATHER GENERATION
  // =============================================================

  /**
   * Set the current season (affects weather probability)
   */
  public setSeason(season: Season): void {
    if (this.currentSeason !== season) {
      this.currentSeason = season;
      this.generateForecast();
      this.events.emit('seasonChanged', { season });
    }
  }

  /**
   * Generate weather forecast for upcoming days
   */
  public generateForecast(): void {
    this.forecast = [];
    for (let i = 0; i < this.forecastDays; i++) {
      this.forecast.push(getRandomWeather(this.currentSeason));
    }
  }

  /**
   * Advance to next day's weather
   * Called by TimeSystem on day change
   */
  public advanceDay(): void {
    const previousWeather = this.currentWeather;

    // Use forecast if available, otherwise generate new
    if (this.forecast.length > 0) {
      this.currentWeather = this.forecast.shift()!;
      // Add new forecast day at the end
      this.forecast.push(getRandomWeather(this.currentSeason));
    } else {
      this.currentWeather = getRandomWeather(this.currentSeason);
    }

    // Update visual effects
    this.updateVisualEffects();

    // Emit weather change event
    this.events.emit('weatherChanged', {
      weather: this.currentWeather,
      previousWeather,
      effects: this.getWeatherEffects(),
    });
  }

  /**
   * Set weather manually (for testing/events)
   */
  public setWeather(weather: WeatherType): void {
    const previousWeather = this.currentWeather;
    this.currentWeather = weather;

    this.updateVisualEffects();

    this.events.emit('weatherChanged', {
      weather: this.currentWeather,
      previousWeather,
      effects: this.getWeatherEffects(),
    });
  }

  // =============================================================
  // GETTERS
  // =============================================================

  /**
   * Get current weather type
   */
  public getCurrentWeather(): WeatherType {
    return this.currentWeather;
  }

  /**
   * Get current weather data with all information
   */
  public getWeatherData(): WeatherData {
    return {
      type: this.currentWeather,
      displayName: getWeatherDisplayName(this.currentWeather),
      icon: getWeatherIcon(this.currentWeather),
      effects: this.getWeatherEffects(),
      startedAt: Date.now(),
    };
  }

  /**
   * Get weather effects for current weather
   */
  public getWeatherEffects(): WeatherEffects {
    return { ...WEATHER_EFFECTS[this.currentWeather] };
  }

  /**
   * Get effects for a specific weather type
   */
  public getEffectsForWeather(weather: WeatherType): WeatherEffects {
    return { ...WEATHER_EFFECTS[weather] };
  }

  /**
   * Get weather forecast
   */
  public getForecast(): WeatherType[] {
    return [...this.forecast];
  }

  /**
   * Get tomorrow's weather
   */
  public getTomorrowWeather(): WeatherType | null {
    return this.forecast.length > 0 ? this.forecast[0] : null;
  }

  /**
   * Get weather display name
   */
  public getWeatherDisplayName(): string {
    return getWeatherDisplayName(this.currentWeather);
  }

  /**
   * Get weather icon
   */
  public getWeatherIcon(): string {
    return getWeatherIcon(this.currentWeather);
  }

  // =============================================================
  // WEATHER CHECKS
  // =============================================================

  /**
   * Check if it's raining (auto-waters crops)
   */
  public isRaining(): boolean {
    return this.currentWeather === WeatherType.RAINY || this.currentWeather === WeatherType.STORMY;
  }

  /**
   * Check if it's snowing
   */
  public isSnowing(): boolean {
    return this.currentWeather === WeatherType.SNOWY;
  }

  /**
   * Check if it's foggy
   */
  public isFoggy(): boolean {
    return this.currentWeather === WeatherType.FOGGY;
  }

  /**
   * Check if it's stormy
   */
  public isStormy(): boolean {
    return this.currentWeather === WeatherType.STORMY;
  }

  /**
   * Check if crops should be auto-watered
   */
  public shouldAutoWaterCrops(): boolean {
    return WEATHER_EFFECTS[this.currentWeather].autoWatersCrops;
  }

  /**
   * Get movement speed multiplier
   */
  public getMovementSpeedMultiplier(): number {
    return WEATHER_EFFECTS[this.currentWeather].movementSpeedMultiplier;
  }

  /**
   * Get visibility multiplier
   */
  public getVisibilityMultiplier(): number {
    return WEATHER_EFFECTS[this.currentWeather].visibilityMultiplier;
  }

  // =============================================================
  // VISUAL EFFECTS
  // =============================================================

  /**
   * Create visual effect objects
   */
  private createVisualEffects(): void {
    if (!this.scene) return;

    const { width, height } = this.scene.cameras.main;

    // Weather overlay for general effects
    this.weatherOverlay = this.scene.add.graphics();
    this.weatherOverlay.setScrollFactor(0);
    this.weatherOverlay.setDepth(90);

    // Fog overlay
    this.fogOverlay = this.scene.add.rectangle(
      width / 2,
      height / 2,
      width,
      height,
      0xcccccc,
      0
    );
    this.fogOverlay.setScrollFactor(0);
    this.fogOverlay.setDepth(85);

    // Create particle textures if they don't exist
    this.createParticleTextures();
  }

  /**
   * Create particle textures for rain and snow
   */
  private createParticleTextures(): void {
    if (!this.scene) return;

    // Rain drop texture
    if (!this.scene.textures.exists('rain_drop')) {
      const rainGraphics = this.scene.add.graphics();
      rainGraphics.fillStyle(0x6699cc, 1);
      rainGraphics.fillRect(0, 0, 2, 8);
      rainGraphics.generateTexture('rain_drop', 2, 8);
      rainGraphics.destroy();
    }

    // Snow flake texture
    if (!this.scene.textures.exists('snow_flake')) {
      const snowGraphics = this.scene.add.graphics();
      snowGraphics.fillStyle(0xffffff, 1);
      snowGraphics.fillCircle(2, 2, 2);
      snowGraphics.generateTexture('snow_flake', 4, 4);
      snowGraphics.destroy();
    }
  }

  /**
   * Update visual effects based on current weather
   */
  private updateVisualEffects(): void {
    if (!this.scene) return;

    // Clear existing effects
    this.clearVisualEffects();

    const { width, height } = this.scene.cameras.main;

    switch (this.currentWeather) {
      case WeatherType.RAINY:
        this.createRainEffect(150, width, height);
        this.setOverlayTint(0x334455, 0.2);
        break;

      case WeatherType.STORMY:
        this.createRainEffect(300, width, height);
        this.setOverlayTint(0x223344, 0.35);
        break;

      case WeatherType.SNOWY:
        this.createSnowEffect(100, width, height);
        this.setOverlayTint(0xeeeeff, 0.1);
        break;

      case WeatherType.FOGGY:
        this.setFogEffect(0.5);
        break;

      case WeatherType.CLOUDY:
        this.setOverlayTint(0x666677, 0.15);
        break;

      case WeatherType.SUNNY:
      default:
        // No overlay for sunny weather
        break;
    }
  }

  /**
   * Clear all visual effects
   */
  private clearVisualEffects(): void {
    // Stop and destroy rain particles
    if (this.rainParticles) {
      this.rainParticles.stop();
      this.rainParticles.destroy();
      this.rainParticles = null;
    }

    // Stop and destroy snow particles
    if (this.snowParticles) {
      this.snowParticles.stop();
      this.snowParticles.destroy();
      this.snowParticles = null;
    }

    // Clear weather overlay
    if (this.weatherOverlay) {
      this.weatherOverlay.clear();
    }

    // Hide fog
    if (this.fogOverlay) {
      this.fogOverlay.setAlpha(0);
    }
  }

  /**
   * Create rain particle effect
   */
  private createRainEffect(intensity: number, width: number, height: number): void {
    if (!this.scene) return;

    // Create particle emitter for rain
    this.rainParticles = this.scene.add.particles(0, 0, 'rain_drop', {
      x: { min: 0, max: width },
      y: -10,
      lifespan: 1000,
      speedY: { min: 300, max: 500 },
      speedX: { min: -50, max: -100 }, // Slight wind
      scale: { start: 1, end: 0.5 },
      alpha: { start: 0.7, end: 0.3 },
      frequency: 1000 / intensity,
      quantity: 2,
    });

    this.rainParticles.setScrollFactor(0);
    this.rainParticles.setDepth(95);
  }

  /**
   * Create snow particle effect
   */
  private createSnowEffect(intensity: number, width: number, height: number): void {
    if (!this.scene) return;

    // Create particle emitter for snow
    this.snowParticles = this.scene.add.particles(0, 0, 'snow_flake', {
      x: { min: 0, max: width },
      y: -10,
      lifespan: 3000,
      speedY: { min: 30, max: 80 },
      speedX: { min: -20, max: 20 },
      scale: { start: 1, end: 0.3 },
      alpha: { start: 1, end: 0.5 },
      frequency: 1000 / intensity,
      quantity: 1,
      rotate: { min: 0, max: 360 },
    });

    this.snowParticles.setScrollFactor(0);
    this.snowParticles.setDepth(95);
  }

  /**
   * Set weather overlay tint
   */
  private setOverlayTint(color: number, alpha: number): void {
    if (!this.weatherOverlay || !this.scene) return;

    const { width, height } = this.scene.cameras.main;

    this.weatherOverlay.clear();
    this.weatherOverlay.fillStyle(color, alpha);
    this.weatherOverlay.fillRect(0, 0, width, height);
  }

  /**
   * Set fog overlay effect
   */
  private setFogEffect(intensity: number): void {
    if (!this.fogOverlay) return;

    this.fogOverlay.setAlpha(intensity);
  }

  // =============================================================
  // SERIALIZATION
  // =============================================================

  /**
   * Serialize weather state for saving
   */
  public serialize(): SerializedWeatherData {
    return {
      type: this.currentWeather,
      forecastDay: 0,
      forecast: [...this.forecast],
    };
  }

  /**
   * Deserialize and restore weather state
   */
  public deserialize(data: SerializedWeatherData): void {
    this.currentWeather = data.type;
    this.forecast = data.forecast || [];

    // Ensure forecast has enough days
    while (this.forecast.length < this.forecastDays) {
      this.forecast.push(getRandomWeather(this.currentSeason));
    }

    this.updateVisualEffects();

    this.events.emit('weatherChanged', {
      weather: this.currentWeather,
      previousWeather: this.currentWeather,
      effects: this.getWeatherEffects(),
    });
  }

  // =============================================================
  // CLEANUP
  // =============================================================

  /**
   * Clean up visual effects when changing scenes
   */
  public cleanupVisuals(): void {
    this.clearVisualEffects();

    if (this.weatherOverlay) {
      this.weatherOverlay.destroy();
      this.weatherOverlay = null;
    }

    if (this.fogOverlay) {
      this.fogOverlay.destroy();
      this.fogOverlay = null;
    }

    this.scene = null;
  }

  /**
   * Full cleanup
   */
  public destroy(): void {
    this.cleanupVisuals();
    this.events.removeAllListeners();
  }
}
