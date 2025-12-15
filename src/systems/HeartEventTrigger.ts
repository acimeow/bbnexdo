import Phaser from 'phaser';
import { MapManager } from './MapManager';
import { StoryFlags, FlagValue } from './StoryFlags';
import { CutsceneSystem, Cutscene } from './CutsceneSystem';
import { TimeSystem, TimeData } from './TimeSystem';
import { MascotId } from '../data/mascots';
import { MapId } from '../data/maps';
import { Season, TimeOfDay, DayOfWeek, getTimeOfDay } from '../data/seasons';

/**
 * Time conditions for event triggers
 */
export interface TimeConditions {
  timeOfDay?: TimeOfDay[];
  hours?: { min: number; max: number };
  dayOfWeek?: DayOfWeek[];
  day?: number | { min: number; max: number };
  season?: Season[];
  year?: number | { min: number; max: number };
}

/**
 * Location conditions for event triggers
 */
export interface LocationConditions {
  mapId?: MapId | MapId[];
  tileArea?: { x: number; y: number; width: number; height: number };
  nearMascot?: MascotId;
}

/**
 * Complete trigger conditions for a heart event
 */
export interface HeartEventConditions {
  mascotId: MascotId;
  friendshipLevel: number;
  location?: LocationConditions;
  time?: TimeConditions;
  requiredFlags?: Record<string, FlagValue>;
  requiredEvents?: string[];
  notEvents?: string[]; // Events that must NOT be completed
  requiredMascots?: MascotId[]; // Other mascots that must be present
  weather?: string[];
  probability?: number; // 0-1, default 1 (always trigger if conditions met)
}

/**
 * Complete heart event definition
 */
export interface HeartEvent {
  id: string;
  conditions: HeartEventConditions;
  cutscene: Cutscene;
  priority?: number; // Higher priority events trigger first
  repeatable?: boolean;
}

/**
 * HeartEventTrigger - Manages condition checking and triggering of heart events
 *
 * Heart events are special cutscenes that trigger when:
 * - Mascot friendship reaches a certain level
 * - Player is at the right location
 * - Time/day/season matches
 * - Required story flags are set
 */
export class HeartEventTrigger {
  private static instance: HeartEventTrigger | null = null;

  private mapManager: MapManager;
  private storyFlags: StoryFlags;
  private cutsceneSystem: CutsceneSystem;
  private timeSystem: TimeSystem | null = null;

  // Registered heart events
  private heartEvents: Map<string, HeartEvent>;

  // Currently triggered events (to prevent double-triggering)
  private recentlyTriggered: Set<string>;

  // Player position tracking
  private playerX: number = 0;
  private playerY: number = 0;

  // Present mascots (updated by GameScene)
  private presentMascots: Set<MascotId>;

  // Current weather
  private currentWeather: string = 'sunny';

  // Event emitter
  public events: Phaser.Events.EventEmitter;

  private constructor() {
    this.mapManager = MapManager.getInstance();
    this.storyFlags = StoryFlags.getInstance();
    this.cutsceneSystem = CutsceneSystem.getInstance();
    this.heartEvents = new Map();
    this.recentlyTriggered = new Set();
    this.presentMascots = new Set();
    this.events = new Phaser.Events.EventEmitter();
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): HeartEventTrigger {
    if (!HeartEventTrigger.instance) {
      HeartEventTrigger.instance = new HeartEventTrigger();
    }
    return HeartEventTrigger.instance;
  }

  /**
   * Initialize with time system reference
   */
  public initialize(timeSystem: TimeSystem): void {
    this.timeSystem = timeSystem;
  }

  // =============================================================
  // EVENT REGISTRATION
  // =============================================================

  /**
   * Register a heart event
   */
  public registerHeartEvent(event: HeartEvent): void {
    this.heartEvents.set(event.id, event);

    // Also register the cutscene
    this.cutsceneSystem.registerCutscene(event.cutscene);
  }

  /**
   * Register multiple heart events
   */
  public registerHeartEvents(events: HeartEvent[]): void {
    events.forEach(e => this.registerHeartEvent(e));
  }

  /**
   * Get heart event by ID
   */
  public getHeartEvent(eventId: string): HeartEvent | undefined {
    return this.heartEvents.get(eventId);
  }

  /**
   * Check if event exists
   */
  public hasHeartEvent(eventId: string): boolean {
    return this.heartEvents.has(eventId);
  }

  // =============================================================
  // STATE UPDATES
  // =============================================================

  /**
   * Update player position
   */
  public updatePlayerPosition(x: number, y: number): void {
    this.playerX = x;
    this.playerY = y;
  }

  /**
   * Update present mascots in current area
   */
  public updatePresentMascots(mascots: MascotId[]): void {
    this.presentMascots.clear();
    mascots.forEach(m => this.presentMascots.add(m));
  }

  /**
   * Add a mascot to present set
   */
  public addPresentMascot(mascotId: MascotId): void {
    this.presentMascots.add(mascotId);
  }

  /**
   * Remove a mascot from present set
   */
  public removePresentMascot(mascotId: MascotId): void {
    this.presentMascots.delete(mascotId);
  }

  /**
   * Update current weather
   */
  public updateWeather(weather: string): void {
    this.currentWeather = weather;
  }

  // =============================================================
  // TRIGGER CHECKING
  // =============================================================

  /**
   * Check all registered events and trigger if conditions met
   * Returns the ID of the triggered event, or null if none
   */
  public checkAllTriggers(): string | null {
    // Don't check if a cutscene is already playing
    if (this.cutsceneSystem.isPlaying()) {
      return null;
    }

    // Get time data
    const timeData = this.timeSystem?.getTimeData();

    // Get current map
    const currentMapId = this.mapManager.getCurrentMapId();
    if (!currentMapId) return null;

    // Sort events by priority (higher first)
    const sortedEvents = Array.from(this.heartEvents.values()).sort(
      (a, b) => (b.priority ?? 0) - (a.priority ?? 0)
    );

    // Check each event
    for (const event of sortedEvents) {
      if (this.canTriggerEvent(event.id, timeData, currentMapId)) {
        if (this.triggerEvent(event.id)) {
          return event.id;
        }
      }
    }

    return null;
  }

  /**
   * Check if a specific event can trigger
   */
  public canTriggerEvent(
    eventId: string,
    timeData?: TimeData | null,
    currentMapId?: MapId | null
  ): boolean {
    const event = this.heartEvents.get(eventId);
    if (!event) return false;

    const conditions = event.conditions;

    // Check if already completed (and not repeatable)
    if (!event.repeatable && this.storyFlags.isEventCompleted(eventId)) {
      return false;
    }

    // Check if recently triggered (prevent double-triggering)
    if (this.recentlyTriggered.has(eventId)) {
      return false;
    }

    // Check friendship level
    const friendshipLevel = this.mapManager.getFriendshipLevel(conditions.mascotId);
    if (friendshipLevel < conditions.friendshipLevel) {
      return false;
    }

    // Check location conditions
    if (conditions.location) {
      if (!this.checkLocationConditions(conditions.location, currentMapId ?? null)) {
        return false;
      }
    }

    // Check time conditions
    if (conditions.time && timeData) {
      if (!this.checkTimeConditions(conditions.time, timeData)) {
        return false;
      }
    }

    // Check required flags
    if (conditions.requiredFlags) {
      for (const [flag, value] of Object.entries(conditions.requiredFlags)) {
        if (!this.storyFlags.isFlagValue(flag, value)) {
          return false;
        }
      }
    }

    // Check required events
    if (conditions.requiredEvents) {
      for (const requiredEventId of conditions.requiredEvents) {
        if (!this.storyFlags.isEventCompleted(requiredEventId)) {
          return false;
        }
      }
    }

    // Check events that must NOT be completed
    if (conditions.notEvents) {
      for (const notEventId of conditions.notEvents) {
        if (this.storyFlags.isEventCompleted(notEventId)) {
          return false;
        }
      }
    }

    // Check required mascots present
    if (conditions.requiredMascots) {
      for (const mascotId of conditions.requiredMascots) {
        if (!this.presentMascots.has(mascotId)) {
          return false;
        }
      }
    }

    // Check weather
    if (conditions.weather && conditions.weather.length > 0) {
      if (!conditions.weather.includes(this.currentWeather)) {
        return false;
      }
    }

    // Check probability
    if (conditions.probability !== undefined && conditions.probability < 1) {
      if (Math.random() > conditions.probability) {
        return false;
      }
    }

    return true;
  }

  /**
   * Check location conditions
   */
  private checkLocationConditions(
    location: LocationConditions,
    currentMapId: MapId | null
  ): boolean {
    // Check map ID
    if (location.mapId) {
      if (Array.isArray(location.mapId)) {
        if (!currentMapId || !location.mapId.includes(currentMapId)) {
          return false;
        }
      } else {
        if (currentMapId !== location.mapId) {
          return false;
        }
      }
    }

    // Check tile area
    if (location.tileArea) {
      const { x, y, width, height } = location.tileArea;
      const playerTileX = Math.floor(this.playerX / 32);
      const playerTileY = Math.floor(this.playerY / 32);

      if (
        playerTileX < x ||
        playerTileX >= x + width ||
        playerTileY < y ||
        playerTileY >= y + height
      ) {
        return false;
      }
    }

    // Check near mascot
    if (location.nearMascot) {
      if (!this.presentMascots.has(location.nearMascot)) {
        return false;
      }
    }

    return true;
  }

  /**
   * Check time conditions
   */
  private checkTimeConditions(time: TimeConditions, timeData: TimeData): boolean {
    // Check time of day
    if (time.timeOfDay && time.timeOfDay.length > 0) {
      const currentTimeOfDay = getTimeOfDay(timeData.hour);
      if (!time.timeOfDay.includes(currentTimeOfDay)) {
        return false;
      }
    }

    // Check hours range
    if (time.hours) {
      if (timeData.hour < time.hours.min || timeData.hour > time.hours.max) {
        return false;
      }
    }

    // Check day of week
    if (time.dayOfWeek && time.dayOfWeek.length > 0) {
      if (!time.dayOfWeek.includes(timeData.dayOfWeekName)) {
        return false;
      }
    }

    // Check day
    if (time.day !== undefined) {
      if (typeof time.day === 'number') {
        if (timeData.day !== time.day) {
          return false;
        }
      } else {
        if (timeData.day < time.day.min || timeData.day > time.day.max) {
          return false;
        }
      }
    }

    // Check season
    if (time.season && time.season.length > 0) {
      if (!time.season.includes(timeData.season)) {
        return false;
      }
    }

    // Check year
    if (time.year !== undefined) {
      if (typeof time.year === 'number') {
        if (timeData.year !== time.year) {
          return false;
        }
      } else {
        if (timeData.year < time.year.min || timeData.year > time.year.max) {
          return false;
        }
      }
    }

    return true;
  }

  /**
   * Trigger a specific heart event
   */
  public triggerEvent(eventId: string): boolean {
    const event = this.heartEvents.get(eventId);
    if (!event) return false;

    // Mark as recently triggered
    this.recentlyTriggered.add(eventId);

    // Clear from recently triggered after a delay
    setTimeout(() => {
      this.recentlyTriggered.delete(eventId);
    }, 5000);

    // Emit event before playing
    this.events.emit('heartEventTriggered', {
      eventId,
      mascotId: event.conditions.mascotId,
      friendshipLevel: event.conditions.friendshipLevel,
    });

    // Play the cutscene
    const success = this.cutsceneSystem.playCutscene(event.cutscene.id);

    if (success) {
      this.events.emit('heartEventStarted', { eventId });
    }

    return success;
  }

  // =============================================================
  // QUERIES
  // =============================================================

  /**
   * Get all heart events for a mascot
   */
  public getEventsForMascot(mascotId: MascotId): HeartEvent[] {
    return Array.from(this.heartEvents.values()).filter(
      e => e.conditions.mascotId === mascotId
    );
  }

  /**
   * Get available (triggerable) events for a mascot at current state
   */
  public getAvailableEventsForMascot(mascotId: MascotId): HeartEvent[] {
    const timeData = this.timeSystem?.getTimeData();
    const currentMapId = this.mapManager.getCurrentMapId();

    return this.getEventsForMascot(mascotId).filter(event =>
      this.canTriggerEvent(event.id, timeData, currentMapId)
    );
  }

  /**
   * Get next friendship level that unlocks a heart event for mascot
   */
  public getNextHeartEventLevel(mascotId: MascotId): number | null {
    const currentLevel = this.mapManager.getFriendshipLevel(mascotId);
    const events = this.getEventsForMascot(mascotId);

    // Find events with higher friendship requirements
    const futureEvents = events
      .filter(e => {
        // Not completed (or repeatable)
        if (!e.repeatable && this.storyFlags.isEventCompleted(e.id)) {
          return false;
        }
        // Higher level required
        return e.conditions.friendshipLevel > currentLevel;
      })
      .sort((a, b) => a.conditions.friendshipLevel - b.conditions.friendshipLevel);

    if (futureEvents.length === 0) return null;

    return futureEvents[0].conditions.friendshipLevel;
  }

  /**
   * Get all completed heart events
   */
  public getCompletedEvents(): string[] {
    return Array.from(this.heartEvents.keys()).filter(id =>
      this.storyFlags.isEventCompleted(id)
    );
  }

  /**
   * Get progress info for a mascot's heart events
   */
  public getMascotEventProgress(mascotId: MascotId): {
    total: number;
    completed: number;
    nextLevel: number | null;
  } {
    const events = this.getEventsForMascot(mascotId);
    const completed = events.filter(e => this.storyFlags.isEventCompleted(e.id)).length;
    const nextLevel = this.getNextHeartEventLevel(mascotId);

    return {
      total: events.length,
      completed,
      nextLevel,
    };
  }

  // =============================================================
  // CLEANUP
  // =============================================================

  /**
   * Clean up
   */
  public destroy(): void {
    this.heartEvents.clear();
    this.recentlyTriggered.clear();
    this.presentMascots.clear();
    this.timeSystem = null;
    this.events.removeAllListeners();
  }

  /**
   * Reset singleton (for testing)
   */
  public static reset(): void {
    if (HeartEventTrigger.instance) {
      HeartEventTrigger.instance.destroy();
      HeartEventTrigger.instance = null;
    }
  }
}
