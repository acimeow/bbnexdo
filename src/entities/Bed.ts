import Phaser from 'phaser';
import { TimeSystem } from '../systems/TimeSystem';
import { PlayerStats } from '../systems/PlayerStats';
import { WeatherSystem } from '../systems/WeatherSystem';

/**
 * Sleep result data
 */
export interface SleepResult {
  previousDay: number;
  newDay: number;
  energyRestored: number;
  newEnergy: number;
}

/**
 * Bed configuration
 */
export interface BedConfig {
  energyRestorePercent: number;  // 0-1, how much energy to restore
  wakeHour: number;              // Hour to wake up (default 6)
  canSleepAnytime: boolean;      // Allow sleeping during day
  minimumEnergyToSleep: number;  // Minimum energy required to sleep
}

const DEFAULT_BED_CONFIG: BedConfig = {
  energyRestorePercent: 1.0,     // Fully restore energy
  wakeHour: 6,                   // Wake at 6 AM
  canSleepAnytime: false,        // Only sleep at night by default
  minimumEnergyToSleep: 0,       // Can always sleep
};

/**
 * Bed entity - allows player to sleep and advance the day
 *
 * Features:
 * - Interaction to sleep and advance time
 * - Energy restoration
 * - Triggers daily events (crop growth, weather change, etc.)
 * - Optional time restriction (night only)
 */
export class Bed extends Phaser.GameObjects.Sprite {
  // TypeScript compatibility for Phaser physics body
  declare body: Phaser.Physics.Arcade.Body;

  private tileX: number;
  private tileY: number;
  private config: BedConfig;

  // References to systems
  private timeSystem: TimeSystem | null = null;
  private playerStats: PlayerStats | null = null;
  private weatherSystem: WeatherSystem | null = null;

  // Interaction state
  private _playerNearby: boolean = false;
  private interactionRange: number = 48;

  // Visual elements
  private promptText: Phaser.GameObjects.Text | null = null;

  // Event emitter
  public events: Phaser.Events.EventEmitter;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    tileX: number,
    tileY: number,
    config?: Partial<BedConfig>
  ) {
    super(scene, x, y, 'bed');

    this.tileX = tileX;
    this.tileY = tileY;
    this.config = { ...DEFAULT_BED_CONFIG, ...config };
    this.events = new Phaser.Events.EventEmitter();

    // Add to scene
    scene.add.existing(this);
    scene.physics.add.existing(this);

    // Configure sprite
    this.setDepth(2);
    this.setVisible(true);
    this.setAlpha(1);

    // Configure physics body (immovable)
    if (this.body) {
      this.body.setImmovable(true);
    }

    // Make interactive
    this.setInteractive();

    // Create prompt
    this.createPrompt();
  }

  /**
   * Set system references
   */
  public setSystems(
    timeSystem: TimeSystem,
    playerStats: PlayerStats,
    weatherSystem?: WeatherSystem
  ): void {
    this.timeSystem = timeSystem;
    this.playerStats = playerStats;
    this.weatherSystem = weatherSystem || null;
  }

  /**
   * Create interaction prompt
   */
  private createPrompt(): void {
    this.promptText = this.scene.add.text(
      this.x,
      this.y - 40,
      'Press E to sleep',
      {
        fontSize: '12px',
        color: '#ffffff',
        backgroundColor: '#000000',
        padding: { x: 4, y: 2 },
      }
    );
    this.promptText.setOrigin(0.5, 0.5);
    this.promptText.setDepth(10);
    this.promptText.setVisible(false);
  }

  /**
   * Get tile coordinates
   */
  public getTileCoords(): { x: number; y: number } {
    return { x: this.tileX, y: this.tileY };
  }

  /**
   * Update proximity to player
   */
  public updateProximity(playerX: number, playerY: number): void {
    const distance = Phaser.Math.Distance.Between(this.x, this.y, playerX, playerY);
    const wasNearby = this._playerNearby;
    this._playerNearby = distance <= this.interactionRange;

    // Show/hide prompt
    if (this.promptText) {
      const canSleep = this.canSleep();
      this.promptText.setVisible(this._playerNearby);

      // Update prompt text based on ability to sleep
      if (this._playerNearby) {
        if (!canSleep.allowed) {
          this.promptText.setText(canSleep.reason || 'Cannot sleep now');
          this.promptText.setColor('#ff6666');
        } else {
          this.promptText.setText('Press E to sleep');
          this.promptText.setColor('#ffffff');
        }
      }
    }

    // Emit events on state change
    if (this._playerNearby && !wasNearby) {
      this.events.emit('playerNearby');
    } else if (!this._playerNearby && wasNearby) {
      this.events.emit('playerLeft');
    }
  }

  /**
   * Check if player is nearby
   */
  public isPlayerNear(): boolean {
    return this._playerNearby;
  }

  /**
   * Check if player can sleep
   */
  public canSleep(): { allowed: boolean; reason?: string } {
    if (!this.timeSystem || !this.playerStats) {
      return { allowed: false, reason: 'Systems not initialized' };
    }

    const timeData = this.timeSystem.getTimeData();
    const stats = this.playerStats.getStatsData();

    // Check if it's nighttime (unless canSleepAnytime is true)
    if (!this.config.canSleepAnytime) {
      const hour = timeData.hour;
      // Can sleep between 6 PM (18) and 6 AM (6)
      if (hour >= 6 && hour < 18) {
        return { allowed: false, reason: "Can only sleep at night" };
      }
    }

    // Check minimum energy
    if (stats.energy < this.config.minimumEnergyToSleep) {
      return { allowed: false, reason: 'Too tired to sleep properly' };
    }

    return { allowed: true };
  }

  /**
   * Attempt to sleep
   * Returns sleep result or null if cannot sleep
   */
  public sleep(): SleepResult | null {
    const canSleepResult = this.canSleep();
    if (!canSleepResult.allowed) {
      this.events.emit('sleepFailed', { reason: canSleepResult.reason });
      return null;
    }

    if (!this.timeSystem || !this.playerStats) {
      return null;
    }

    // Get current state
    const timeData = this.timeSystem.getTimeData();
    const previousDay = timeData.day;
    const previousEnergy = this.playerStats.getEnergy();

    // Emit pre-sleep event (for game to process end-of-day events)
    this.events.emit('beforeSleep', {
      day: previousDay,
      season: timeData.season,
      year: timeData.year,
    });

    // Advance to next day
    this.timeSystem.advanceDay(this.config.wakeHour);

    // Advance weather
    if (this.weatherSystem) {
      this.weatherSystem.advanceDay();
    }

    // Restore energy
    const maxEnergy = this.playerStats.getMaxEnergy();
    const energyToRestore = Math.floor(maxEnergy * this.config.energyRestorePercent);
    const newEnergy = Math.min(previousEnergy + energyToRestore, maxEnergy);
    this.playerStats.setEnergy(newEnergy);

    // Get new time data
    const newTimeData = this.timeSystem.getTimeData();

    // Create result
    const result: SleepResult = {
      previousDay,
      newDay: newTimeData.day,
      energyRestored: newEnergy - previousEnergy,
      newEnergy,
    };

    // Emit post-sleep event
    this.events.emit('afterSleep', {
      ...result,
      season: newTimeData.season,
      year: newTimeData.year,
      weather: this.weatherSystem?.getCurrentWeather(),
    });

    return result;
  }

  /**
   * Interact with bed (called when player presses E)
   */
  public interact(): { success: boolean; result?: SleepResult; message?: string } {
    if (!this._playerNearby) {
      return { success: false, message: 'Too far from bed' };
    }

    const canSleepResult = this.canSleep();
    if (!canSleepResult.allowed) {
      return { success: false, message: canSleepResult.reason };
    }

    const result = this.sleep();
    if (result) {
      return {
        success: true,
        result,
        message: `You slept well! Energy restored: +${result.energyRestored}`,
      };
    }

    return { success: false, message: 'Failed to sleep' };
  }

  /**
   * Update bed configuration
   */
  public setConfig(config: Partial<BedConfig>): void {
    this.config = { ...this.config, ...config };
  }

  /**
   * Get current configuration
   */
  public getConfig(): BedConfig {
    return { ...this.config };
  }

  /**
   * Clean up
   */
  public destroy(fromScene?: boolean): void {
    if (this.promptText) {
      this.promptText.destroy();
      this.promptText = null;
    }
    this.events.removeAllListeners();
    super.destroy(fromScene);
  }
}
