import Phaser from 'phaser';

export type Season = 'Spring' | 'Summer' | 'Autumn' | 'Winter' | 'Mystic' | 'Dream';

export interface TimeData {
  hour: number;
  minute: number;
  day: number;
  season: Season;
  totalDays: number;
}

export class TimeSystem {
  private scene: Phaser.Scene;

  // Time settings
  private readonly MINUTES_PER_HOUR = 60;
  private readonly HOURS_PER_DAY = 24;
  private readonly DAYS_PER_SEASON = 28;
  private readonly REAL_SECONDS_PER_GAME_MINUTE = 1; // 10 real seconds = 10 game minutes

  // Current time state
  private minute: number = 0;
  private hour: number = 6; // Start at 6:00 AM
  private day: number = 1;
  private season: Season = 'Spring';
  private totalDays: number = 1;

  // Seasons cycle
  private readonly seasons: Season[] = ['Spring', 'Summer', 'Autumn', 'Winter', 'Mystic', 'Dream'];

  // Timer
  private timerEvent?: Phaser.Time.TimerEvent;

  // Event emitter
  public events: Phaser.Events.EventEmitter;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.events = new Phaser.Events.EventEmitter();
  }

  /**
   * Start the time system
   */
  public start(): void {
    // Advance time every real second (which equals 1 game minute)
    this.timerEvent = this.scene.time.addEvent({
      delay: this.REAL_SECONDS_PER_GAME_MINUTE * 1000,
      callback: this.advanceTime,
      callbackScope: this,
      loop: true,
    });
  }

  /**
   * Stop the time system
   */
  public stop(): void {
    if (this.timerEvent) {
      this.timerEvent.remove();
      this.timerEvent = undefined;
    }
  }

  /**
   * Advance time by one minute
   */
  private advanceTime(): void {
    this.minute++;

    if (this.minute >= this.MINUTES_PER_HOUR) {
      this.minute = 0;
      this.hour++;
      this.events.emit('hourChange', this.hour);

      // Emit day end event at 2 AM (triggers shipping, summary, etc.)
      if (this.hour === 2) {
        this.events.emit('dayEnd');
      }

      if (this.hour >= this.HOURS_PER_DAY) {
        this.hour = 0;
        this.day++;
        this.totalDays++;
        this.events.emit('dayChange', this.day, this.totalDays);

        if (this.day > this.DAYS_PER_SEASON) {
          this.day = 1;
          this.advanceSeason();
          this.events.emit('seasonChange', this.season);
        }
      }
    }

    this.events.emit('timeChange', this.getTimeData());
  }

  /**
   * Advance to the next season
   */
  private advanceSeason(): void {
    const currentIndex = this.seasons.indexOf(this.season);
    const nextIndex = (currentIndex + 1) % this.seasons.length;
    this.season = this.seasons[nextIndex];
  }

  /**
   * Get current time data
   */
  public getTimeData(): TimeData {
    return {
      hour: this.hour,
      minute: this.minute,
      day: this.day,
      season: this.season,
      totalDays: this.totalDays,
    };
  }

  /**
   * Get formatted time string (e.g., "6:00 AM")
   */
  public getTimeString(): string {
    const displayHour = this.hour === 0 ? 12 : this.hour > 12 ? this.hour - 12 : this.hour;
    const period = this.hour < 12 ? 'AM' : 'PM';
    const minuteStr = this.minute.toString().padStart(2, '0');
    return `${displayHour}:${minuteStr} ${period}`;
  }

  /**
   * Check if it's daytime (6 AM - 6 PM)
   */
  public isDaytime(): boolean {
    return this.hour >= 6 && this.hour < 18;
  }

  /**
   * Check if it's nighttime (6 PM - 6 AM)
   */
  public isNighttime(): boolean {
    return !this.isDaytime();
  }

  /**
   * Set time manually (useful for testing or game mechanics)
   */
  public setTime(hour: number, minute: number = 0): void {
    this.hour = Math.max(0, Math.min(23, hour));
    this.minute = Math.max(0, Math.min(59, minute));
    this.events.emit('timeChange', this.getTimeData());
  }

  /**
   * Set day manually
   */
  public setDay(day: number): void {
    this.day = Math.max(1, Math.min(this.DAYS_PER_SEASON, day));
    this.events.emit('dayChange', this.day, this.totalDays);
  }

  /**
   * Set season manually
   */
  public setSeason(season: Season): void {
    if (this.seasons.includes(season)) {
      this.season = season;
      this.events.emit('seasonChange', this.season);
    }
  }

  /**
   * Clean up
   */
  public destroy(): void {
    this.stop();
    this.events.removeAllListeners();
  }
}
