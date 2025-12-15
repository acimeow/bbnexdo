import Phaser from 'phaser';
import {
  Season,
  TimeOfDay,
  DayOfWeek,
  getSeasonData,
  getSeasonsInOrder,
  getNextSeason,
  getDayOfWeek,
  getDayOfWeekIndex,
  getTimeOfDay,
} from '../data/seasons';

// Re-export Season type for backwards compatibility
export { Season };

/**
 * Time data structure containing all current time information
 */
export interface TimeData {
  minute: number;        // 0-59
  hour: number;          // 0-23
  day: number;           // 1-28
  season: Season;
  year: number;
  dayOfWeek: number;     // 0-6 (Monday-Sunday)
  dayOfWeekName: DayOfWeek;
  totalDays: number;     // Total days since game start
  timeOfDay: TimeOfDay;
  isPaused: boolean;
}

/**
 * Time speed multiplier settings
 */
export enum TimeSpeed {
  PAUSED = 0,
  SLOW = 0.5,
  NORMAL = 1,
  FAST = 2,
  VERY_FAST = 5,
}

/**
 * Serialized time state for saving
 */
export interface SerializedTimeData {
  minute: number;
  hour: number;
  day: number;
  season: Season;
  year: number;
  totalDays: number;
}

/**
 * TimeSystem - Complete time management for the game
 *
 * Features:
 * - Minute/hour/day/season/year tracking
 * - Configurable time speed
 * - Pause/resume functionality
 * - Event emission for time changes
 * - Day of week calculation
 * - Time of day detection
 */
export class TimeSystem {
  private scene: Phaser.Scene;

  // Time constants
  public static readonly MINUTES_PER_HOUR = 60;
  public static readonly HOURS_PER_DAY = 24;
  public static readonly DAYS_PER_SEASON = 28;
  public static readonly SEASONS_PER_YEAR = 6;
  public static readonly DAYS_PER_WEEK = 7;

  // Default timing (1 real second = 1 game minute)
  private readonly DEFAULT_MS_PER_GAME_MINUTE = 1000;

  // Current time state
  private minute: number = 0;
  private hour: number = 6;  // Start at 6:00 AM
  private day: number = 1;
  private season: Season = Season.SPRING;
  private year: number = 1;
  private totalDays: number = 1;

  // Time control
  private timeSpeed: TimeSpeed = TimeSpeed.NORMAL;
  private isPaused: boolean = false;
  private pauseStack: number = 0;  // Track nested pauses

  // Timer management
  private timerEvent?: Phaser.Time.TimerEvent;
  private accumulatedTime: number = 0;

  // Event emitter
  public events: Phaser.Events.EventEmitter;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.events = new Phaser.Events.EventEmitter();
  }

  // =============================================================
  // LIFECYCLE
  // =============================================================

  /**
   * Start the time system
   */
  public start(): void {
    this.stop();  // Ensure clean start

    // Create the timer event
    this.timerEvent = this.scene.time.addEvent({
      delay: 100,  // Check every 100ms for smoother control
      callback: this.tick,
      callbackScope: this,
      loop: true,
    });

    this.events.emit('timeStarted');
  }

  /**
   * Stop the time system
   */
  public stop(): void {
    if (this.timerEvent) {
      this.timerEvent.remove();
      this.timerEvent = undefined;
    }
    this.accumulatedTime = 0;
    this.events.emit('timeStopped');
  }

  /**
   * Internal tick function - called frequently for smooth time control
   */
  private tick(): void {
    if (this.isPaused || this.timeSpeed === TimeSpeed.PAUSED) {
      return;
    }

    // Accumulate time based on speed
    this.accumulatedTime += 100 * this.timeSpeed;

    // Check if enough time has passed for a game minute
    while (this.accumulatedTime >= this.DEFAULT_MS_PER_GAME_MINUTE) {
      this.accumulatedTime -= this.DEFAULT_MS_PER_GAME_MINUTE;
      this.advanceMinute();
    }
  }

  // =============================================================
  // TIME ADVANCEMENT
  // =============================================================

  /**
   * Advance time by one minute
   */
  private advanceMinute(): void {
    const oldMinute = this.minute;
    const oldHour = this.hour;
    const oldDay = this.day;
    const oldSeason = this.season;
    const oldYear = this.year;

    this.minute++;

    // Check for hour change
    if (this.minute >= TimeSystem.MINUTES_PER_HOUR) {
      this.minute = 0;
      this.hour++;

      // Emit hour change
      this.events.emit('hourChange', {
        hour: this.hour,
        previousHour: oldHour,
        timeData: this.getTimeData(),
      });

      // Check for special hour events
      if (this.hour === 2) {
        // Day end event (for shipping bin, etc.)
        this.events.emit('dayEnd', { day: oldDay, season: oldSeason });
      }

      if (this.hour === 7) {
        // Morning message generation (for mascot messages)
        this.events.emit('morningMessages', {
          day: this.day,
          season: this.season,
          year: this.year,
        });
      }

      // Check for day change
      if (this.hour >= TimeSystem.HOURS_PER_DAY) {
        this.hour = 0;
        this.day++;
        this.totalDays++;

        // Emit day change
        this.events.emit('dayChange', {
          day: this.day,
          previousDay: oldDay,
          totalDays: this.totalDays,
          dayOfWeek: getDayOfWeekIndex(this.day),
          dayOfWeekName: getDayOfWeek(this.day),
          season: this.season,
        });

        // Check for season change
        if (this.day > TimeSystem.DAYS_PER_SEASON) {
          this.day = 1;
          this.season = getNextSeason(this.season);

          // Emit season change
          this.events.emit('seasonChange', {
            season: this.season,
            previousSeason: oldSeason,
            year: this.year,
            seasonData: getSeasonData(this.season),
          });

          // Check for year change
          if (this.season === Season.SPRING && oldSeason === Season.DREAM) {
            this.year++;
            this.events.emit('yearChange', {
              year: this.year,
              previousYear: oldYear,
            });
          }
        }
      }
    }

    // Always emit minute change
    this.events.emit('minuteChange', {
      minute: this.minute,
      previousMinute: oldMinute,
      hour: this.hour,
    });

    // Emit general time change
    this.events.emit('timeChange', this.getTimeData());
  }

  /**
   * Advance time by a specified number of minutes
   */
  public advanceTime(minutes: number): void {
    for (let i = 0; i < minutes; i++) {
      this.advanceMinute();
    }
  }

  /**
   * Advance to next day at a specific hour (default 6 AM)
   * Used for sleeping
   */
  public advanceDay(wakeHour: number = 6): void {
    const previousDay = this.day;
    const previousSeason = this.season;
    const previousYear = this.year;

    // Move to next day
    this.day++;
    this.totalDays++;
    this.hour = wakeHour;
    this.minute = 0;

    // Check for season change
    if (this.day > TimeSystem.DAYS_PER_SEASON) {
      this.day = 1;
      this.season = getNextSeason(this.season);

      this.events.emit('seasonChange', {
        season: this.season,
        previousSeason,
        year: this.year,
        seasonData: getSeasonData(this.season),
      });

      // Check for year change
      if (this.season === Season.SPRING) {
        this.year++;
        this.events.emit('yearChange', {
          year: this.year,
          previousYear,
        });
      }
    }

    // Emit day change
    this.events.emit('dayChange', {
      day: this.day,
      previousDay,
      totalDays: this.totalDays,
      dayOfWeek: getDayOfWeekIndex(this.day),
      dayOfWeekName: getDayOfWeek(this.day),
      season: this.season,
    });

    // Emit new day start event
    this.events.emit('newDayStart', {
      day: this.day,
      season: this.season,
      year: this.year,
      dayOfWeek: getDayOfWeekIndex(this.day),
      dayOfWeekName: getDayOfWeek(this.day),
    });

    // Emit time change
    this.events.emit('timeChange', this.getTimeData());
  }

  // =============================================================
  // PAUSE/RESUME
  // =============================================================

  /**
   * Pause the time system
   * Uses a stack to handle nested pauses (menus, dialogue, etc.)
   */
  public pause(): void {
    this.pauseStack++;
    if (!this.isPaused) {
      this.isPaused = true;
      this.events.emit('timePaused');
    }
  }

  /**
   * Resume the time system
   * Only actually resumes when all pause requests are cleared
   */
  public resume(): void {
    if (this.pauseStack > 0) {
      this.pauseStack--;
    }

    if (this.pauseStack === 0 && this.isPaused) {
      this.isPaused = false;
      this.events.emit('timeResumed');
    }
  }

  /**
   * Force resume (clears pause stack)
   */
  public forceResume(): void {
    this.pauseStack = 0;
    if (this.isPaused) {
      this.isPaused = false;
      this.events.emit('timeResumed');
    }
  }

  /**
   * Toggle pause state
   */
  public togglePause(): void {
    if (this.isPaused) {
      this.forceResume();
    } else {
      this.pause();
    }
  }

  // =============================================================
  // TIME SPEED
  // =============================================================

  /**
   * Set time speed
   */
  public setTimeSpeed(speed: TimeSpeed): void {
    this.timeSpeed = speed;
    this.events.emit('timeSpeedChanged', speed);
  }

  /**
   * Get current time speed
   */
  public getTimeSpeed(): TimeSpeed {
    return this.timeSpeed;
  }

  /**
   * Speed up time
   */
  public speedUp(): void {
    const speeds = [TimeSpeed.PAUSED, TimeSpeed.SLOW, TimeSpeed.NORMAL, TimeSpeed.FAST, TimeSpeed.VERY_FAST];
    const currentIndex = speeds.indexOf(this.timeSpeed);
    if (currentIndex < speeds.length - 1) {
      this.setTimeSpeed(speeds[currentIndex + 1]);
    }
  }

  /**
   * Slow down time
   */
  public slowDown(): void {
    const speeds = [TimeSpeed.PAUSED, TimeSpeed.SLOW, TimeSpeed.NORMAL, TimeSpeed.FAST, TimeSpeed.VERY_FAST];
    const currentIndex = speeds.indexOf(this.timeSpeed);
    if (currentIndex > 0) {
      this.setTimeSpeed(speeds[currentIndex - 1]);
    }
  }

  // =============================================================
  // GETTERS
  // =============================================================

  /**
   * Get complete time data
   */
  public getTimeData(): TimeData {
    return {
      minute: this.minute,
      hour: this.hour,
      day: this.day,
      season: this.season,
      year: this.year,
      dayOfWeek: getDayOfWeekIndex(this.day),
      dayOfWeekName: getDayOfWeek(this.day),
      totalDays: this.totalDays,
      timeOfDay: getTimeOfDay(this.hour),
      isPaused: this.isPaused,
    };
  }

  /**
   * Get formatted time string (e.g., "9:30 AM")
   */
  public getCurrentTimeString(): string {
    return this.getTimeString();
  }

  /**
   * Get formatted time string (e.g., "9:30 AM")
   */
  public getTimeString(): string {
    let displayHour = this.hour % 12;
    if (displayHour === 0) displayHour = 12;
    const period = this.hour < 12 ? 'AM' : 'PM';
    const minuteStr = this.minute.toString().padStart(2, '0');
    return `${displayHour}:${minuteStr} ${period}`;
  }

  /**
   * Get formatted date string (e.g., "Spring 15, Year 1")
   */
  public getCurrentDateString(): string {
    return `${this.season} ${this.day}, Year ${this.year}`;
  }

  /**
   * Get time of day period
   */
  public getTimeOfDay(): TimeOfDay {
    return getTimeOfDay(this.hour);
  }

  /**
   * Get day of week name
   */
  public getDayOfWeekName(): DayOfWeek {
    return getDayOfWeek(this.day);
  }

  /**
   * Get day of week index (0-6)
   */
  public getDayOfWeekIndex(): number {
    return getDayOfWeekIndex(this.day);
  }

  // =============================================================
  // TIME CHECKS
  // =============================================================

  /**
   * Check if current hour is between two hours (inclusive start, exclusive end)
   * Useful for NPC schedules
   */
  public isBetween(startHour: number, endHour: number): boolean {
    if (startHour <= endHour) {
      return this.hour >= startHour && this.hour < endHour;
    } else {
      // Handle wraparound (e.g., 22:00 - 6:00)
      return this.hour >= startHour || this.hour < endHour;
    }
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
   * Check if it's morning (6 AM - 12 PM)
   */
  public isMorning(): boolean {
    return this.hour >= 6 && this.hour < 12;
  }

  /**
   * Check if it's afternoon (12 PM - 6 PM)
   */
  public isAfternoon(): boolean {
    return this.hour >= 12 && this.hour < 18;
  }

  /**
   * Check if it's evening (6 PM - 10 PM)
   */
  public isEvening(): boolean {
    return this.hour >= 18 && this.hour < 22;
  }

  /**
   * Check if it's late night (10 PM - 6 AM)
   */
  public isLateNight(): boolean {
    return this.hour >= 22 || this.hour < 6;
  }

  /**
   * Check if time is paused
   */
  public getIsPaused(): boolean {
    return this.isPaused;
  }

  // =============================================================
  // SETTERS (for testing/debugging)
  // =============================================================

  /**
   * Set time manually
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
    this.day = Math.max(1, Math.min(TimeSystem.DAYS_PER_SEASON, day));
    this.events.emit('dayChange', {
      day: this.day,
      previousDay: this.day,
      totalDays: this.totalDays,
      dayOfWeek: getDayOfWeekIndex(this.day),
      dayOfWeekName: getDayOfWeek(this.day),
      season: this.season,
    });
    this.events.emit('timeChange', this.getTimeData());
  }

  /**
   * Set season manually
   */
  public setSeason(season: Season): void {
    const seasons = getSeasonsInOrder();
    if (seasons.includes(season)) {
      const previousSeason = this.season;
      this.season = season;
      this.events.emit('seasonChange', {
        season: this.season,
        previousSeason,
        year: this.year,
        seasonData: getSeasonData(this.season),
      });
      this.events.emit('timeChange', this.getTimeData());
    }
  }

  /**
   * Set year manually
   */
  public setYear(year: number): void {
    const previousYear = this.year;
    this.year = Math.max(1, year);
    if (this.year !== previousYear) {
      this.events.emit('yearChange', {
        year: this.year,
        previousYear,
      });
      this.events.emit('timeChange', this.getTimeData());
    }
  }

  // =============================================================
  // SERIALIZATION
  // =============================================================

  /**
   * Serialize time state for saving
   */
  public serialize(): SerializedTimeData {
    return {
      minute: this.minute,
      hour: this.hour,
      day: this.day,
      season: this.season,
      year: this.year,
      totalDays: this.totalDays,
    };
  }

  /**
   * Deserialize and restore time state
   */
  public deserialize(data: SerializedTimeData): void {
    this.minute = data.minute;
    this.hour = data.hour;
    this.day = data.day;
    this.season = data.season;
    this.year = data.year;
    this.totalDays = data.totalDays;
    this.events.emit('timeChange', this.getTimeData());
  }

  // =============================================================
  // CLEANUP
  // =============================================================

  /**
   * Clean up
   */
  public destroy(): void {
    this.stop();
    this.events.removeAllListeners();
  }
}
