/**
 * Simple Analytics System for bbnexdo Chronicles
 *
 * Tracks:
 * - Game starts
 * - Endings reached
 * - Play time
 * - Key milestones
 *
 * Uses localStorage for offline tracking and optionally
 * sends to a remote endpoint if configured.
 */

export enum AnalyticsEvent {
  // Game lifecycle
  GAME_START = 'game_start',
  GAME_END = 'game_end',
  SESSION_START = 'session_start',
  SESSION_END = 'session_end',

  // Progression
  DAY_COMPLETE = 'day_complete',
  SEASON_COMPLETE = 'season_complete',
  YEAR_COMPLETE = 'year_complete',

  // Story
  MASCOT_MET = 'mascot_met',
  HEART_EVENT = 'heart_event',
  FRAGMENT_COLLECTED = 'fragment_collected',
  ENDING_REACHED = 'ending_reached',

  // Activities
  CROP_HARVESTED = 'crop_harvested',
  FISH_CAUGHT = 'fish_caught',
  MONSTER_DEFEATED = 'monster_defeated',
  MINE_FLOOR_REACHED = 'mine_floor_reached',

  // System
  SAVE_CREATED = 'save_created',
  SAVE_LOADED = 'save_loaded',
  AUTH_LOGIN = 'auth_login',
  AUTH_SIGNUP = 'auth_signup'
}

export interface AnalyticsData {
  event: AnalyticsEvent;
  timestamp: string;
  sessionId: string;
  properties?: Record<string, unknown>;
}

export interface SessionStats {
  sessionId: string;
  startTime: string;
  endTime?: string;
  playTime: number; // seconds
  events: AnalyticsData[];
}

export interface AggregateStats {
  totalSessions: number;
  totalPlayTime: number; // seconds
  gamesStarted: number;
  endingsReached: Record<string, number>;
  mascotsMaxLevel: Record<string, number>;
  fragmentsCollected: number;
  cropsHarvested: number;
  fishCaught: number;
  monstersDefeated: number;
  maxMineFloor: number;
  firstPlayDate: string;
  lastPlayDate: string;
}

const STORAGE_KEY = 'bbnexdo_analytics';
const STATS_KEY = 'bbnexdo_stats';

export class Analytics {
  private static instance: Analytics | null = null;

  private sessionId: string = '';
  private sessionStartTime: Date = new Date();
  private events: AnalyticsData[] = [];
  private remoteEndpoint: string | null = null;
  private enabled: boolean = true;
  private updateInterval: number | null = null;

  private constructor() {
    this.sessionId = this.generateSessionId();
    this.sessionStartTime = new Date();
    this.loadEvents();
    this.startPlaytimeTracking();
  }

  public static getInstance(): Analytics {
    if (!Analytics.instance) {
      Analytics.instance = new Analytics();
    }
    return Analytics.instance;
  }

  public static resetInstance(): void {
    if (Analytics.instance) {
      Analytics.instance.destroy();
      Analytics.instance = null;
    }
  }

  private generateSessionId(): string {
    return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
  }

  /**
   * Configure remote analytics endpoint
   */
  public configure(options: { endpoint?: string; enabled?: boolean }): void {
    if (options.endpoint) {
      this.remoteEndpoint = options.endpoint;
    }
    if (options.enabled !== undefined) {
      this.enabled = options.enabled;
    }
  }

  /**
   * Track an event
   */
  public track(event: AnalyticsEvent, properties?: Record<string, unknown>): void {
    if (!this.enabled) return;

    const data: AnalyticsData = {
      event,
      timestamp: new Date().toISOString(),
      sessionId: this.sessionId,
      properties
    };

    this.events.push(data);
    this.saveEvents();
    this.updateAggregateStats(data);

    // Send to remote if configured
    if (this.remoteEndpoint) {
      this.sendToRemote(data);
    }
  }

  /**
   * Track game start
   */
  public trackGameStart(isNewGame: boolean): void {
    this.track(AnalyticsEvent.GAME_START, { isNewGame });
  }

  /**
   * Track session start
   */
  public trackSessionStart(): void {
    this.track(AnalyticsEvent.SESSION_START);
  }

  /**
   * Track session end
   */
  public trackSessionEnd(): void {
    const playTime = this.getSessionPlayTime();
    this.track(AnalyticsEvent.SESSION_END, { playTimeSeconds: playTime });
  }

  /**
   * Track ending reached
   */
  public trackEnding(endingId: string): void {
    this.track(AnalyticsEvent.ENDING_REACHED, { endingId });
  }

  /**
   * Track mascot met
   */
  public trackMascotMet(mascotId: string): void {
    this.track(AnalyticsEvent.MASCOT_MET, { mascotId });
  }

  /**
   * Track heart event
   */
  public trackHeartEvent(mascotId: string, level: number): void {
    this.track(AnalyticsEvent.HEART_EVENT, { mascotId, level });
  }

  /**
   * Track fragment collected
   */
  public trackFragmentCollected(fragmentId: string): void {
    this.track(AnalyticsEvent.FRAGMENT_COLLECTED, { fragmentId });
  }

  /**
   * Track day complete
   */
  public trackDayComplete(day: number, season: string, year: number): void {
    this.track(AnalyticsEvent.DAY_COMPLETE, { day, season, year });
  }

  /**
   * Track activity
   */
  public trackActivity(type: 'crop' | 'fish' | 'monster' | 'mine', details?: Record<string, unknown>): void {
    const eventMap = {
      crop: AnalyticsEvent.CROP_HARVESTED,
      fish: AnalyticsEvent.FISH_CAUGHT,
      monster: AnalyticsEvent.MONSTER_DEFEATED,
      mine: AnalyticsEvent.MINE_FLOOR_REACHED
    };
    this.track(eventMap[type], details);
  }

  /**
   * Get current session play time in seconds
   */
  public getSessionPlayTime(): number {
    return Math.floor((Date.now() - this.sessionStartTime.getTime()) / 1000);
  }

  /**
   * Get aggregate statistics
   */
  public getStats(): AggregateStats {
    const stored = localStorage.getItem(STATS_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
    return this.getDefaultStats();
  }

  private getDefaultStats(): AggregateStats {
    return {
      totalSessions: 0,
      totalPlayTime: 0,
      gamesStarted: 0,
      endingsReached: {},
      mascotsMaxLevel: {},
      fragmentsCollected: 0,
      cropsHarvested: 0,
      fishCaught: 0,
      monstersDefeated: 0,
      maxMineFloor: 0,
      firstPlayDate: new Date().toISOString(),
      lastPlayDate: new Date().toISOString()
    };
  }

  private updateAggregateStats(data: AnalyticsData): void {
    const stats = this.getStats();

    switch (data.event) {
      case AnalyticsEvent.SESSION_START:
        stats.totalSessions++;
        break;

      case AnalyticsEvent.SESSION_END:
        if (data.properties?.playTimeSeconds) {
          stats.totalPlayTime += data.properties.playTimeSeconds as number;
        }
        break;

      case AnalyticsEvent.GAME_START:
        stats.gamesStarted++;
        break;

      case AnalyticsEvent.ENDING_REACHED:
        if (data.properties?.endingId) {
          const endingId = data.properties.endingId as string;
          stats.endingsReached[endingId] = (stats.endingsReached[endingId] || 0) + 1;
        }
        break;

      case AnalyticsEvent.FRAGMENT_COLLECTED:
        stats.fragmentsCollected++;
        break;

      case AnalyticsEvent.CROP_HARVESTED:
        stats.cropsHarvested++;
        break;

      case AnalyticsEvent.FISH_CAUGHT:
        stats.fishCaught++;
        break;

      case AnalyticsEvent.MONSTER_DEFEATED:
        stats.monstersDefeated++;
        break;

      case AnalyticsEvent.MINE_FLOOR_REACHED:
        if (data.properties?.floor) {
          const floor = data.properties.floor as number;
          if (floor > stats.maxMineFloor) {
            stats.maxMineFloor = floor;
          }
        }
        break;

      case AnalyticsEvent.HEART_EVENT:
        if (data.properties?.mascotId && data.properties?.level) {
          const mascotId = data.properties.mascotId as string;
          const level = data.properties.level as number;
          if (!stats.mascotsMaxLevel[mascotId] || level > stats.mascotsMaxLevel[mascotId]) {
            stats.mascotsMaxLevel[mascotId] = level;
          }
        }
        break;
    }

    stats.lastPlayDate = new Date().toISOString();
    this.saveStats(stats);
  }

  private saveStats(stats: AggregateStats): void {
    try {
      localStorage.setItem(STATS_KEY, JSON.stringify(stats));
    } catch {
      // localStorage might be full or disabled
    }
  }

  private loadEvents(): void {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const data = JSON.parse(stored);
        // Only keep last 100 events to prevent storage bloat
        this.events = (data.events || []).slice(-100);
      }
    } catch {
      this.events = [];
    }
  }

  private saveEvents(): void {
    try {
      // Only keep last 100 events
      const eventsToSave = this.events.slice(-100);
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ events: eventsToSave }));
    } catch {
      // localStorage might be full or disabled
    }
  }

  private async sendToRemote(data: AnalyticsData): Promise<void> {
    if (!this.remoteEndpoint) return;

    try {
      await fetch(this.remoteEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
        // Don't wait for response
        keepalive: true
      });
    } catch {
      // Silently fail - analytics shouldn't break the game
    }
  }

  private startPlaytimeTracking(): void {
    // Update playtime every minute
    this.updateInterval = window.setInterval(() => {
      const stats = this.getStats();
      stats.totalPlayTime++;
      this.saveStats(stats);
    }, 60000);

    // Track session end on page unload
    window.addEventListener('beforeunload', () => {
      this.trackSessionEnd();
    });

    // Track session start
    this.trackSessionStart();
  }

  /**
   * Get recent events
   */
  public getRecentEvents(count: number = 20): AnalyticsData[] {
    return this.events.slice(-count);
  }

  /**
   * Clear all analytics data
   */
  public clearData(): void {
    this.events = [];
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(STATS_KEY);
  }

  /**
   * Export analytics data
   */
  public exportData(): { events: AnalyticsData[]; stats: AggregateStats } {
    return {
      events: this.events,
      stats: this.getStats()
    };
  }

  public destroy(): void {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
    this.trackSessionEnd();
  }
}

// Convenience function
export function trackEvent(event: AnalyticsEvent, properties?: Record<string, unknown>): void {
  Analytics.getInstance().track(event, properties);
}

export default Analytics;
