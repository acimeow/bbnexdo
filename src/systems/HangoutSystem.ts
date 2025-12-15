import Phaser from 'phaser';
import { MascotId, getMascotName } from '../data/mascots';
import { FriendshipSystem, FRIENDSHIP_POINTS } from './FriendshipSystem';
import { EventBus, GameEvent, HangoutCompletedPayload } from './EventBus';

/**
 * Hangout activity types
 */
export enum HangoutActivity {
  FARMING = 'FARMING',
  MINING = 'MINING',
  FISHING = 'FISHING',
  EXPLORING = 'EXPLORING',
  EATING = 'EATING',
  TALKING = 'TALKING',
}

/**
 * Mascot mood levels affect dialogue and rewards
 */
export enum MascotMood {
  HAPPY = 'HAPPY', // Great hangout, lots of activities
  CONTENT = 'CONTENT', // Good hangout
  NEUTRAL = 'NEUTRAL', // Default/starting mood
  TIRED = 'TIRED', // Been out too long
}

/**
 * Points awarded for each activity type
 */
export const ACTIVITY_POINTS: Record<HangoutActivity, number> = {
  [HangoutActivity.FARMING]: 15,
  [HangoutActivity.MINING]: 20,
  [HangoutActivity.FISHING]: 15,
  [HangoutActivity.EXPLORING]: 10,
  [HangoutActivity.EATING]: 25,
  [HangoutActivity.TALKING]: 10,
};

/**
 * Minimum friendship level required for hangouts
 */
export const HANGOUT_MIN_FRIENDSHIP_LEVEL = 3;

/**
 * Maximum hangout duration in game minutes (4 hours = 240 minutes)
 */
export const MAX_HANGOUT_DURATION = 240;

/**
 * Hangout decline reasons
 */
export enum DeclineReason {
  BUSY = 'BUSY',
  LOW_FRIENDSHIP = 'LOW_FRIENDSHIP',
  ALREADY_HUNG_OUT = 'ALREADY_HUNG_OUT',
  WRONG_TIME = 'WRONG_TIME',
  BAD_WEATHER = 'BAD_WEATHER',
}

/**
 * Hangout session data
 */
export interface HangoutSession {
  mascotId: MascotId;
  startTime: number; // Game time when started
  activitiesCompleted: HangoutActivity[];
  totalPoints: number;
  mood: MascotMood;
}

/**
 * HangoutSystem - Singleton managing hangout sessions with mascots
 * Handles requesting, starting, activities, and ending hangouts
 */
export class HangoutSystem extends Phaser.Events.EventEmitter {
  private static instance: HangoutSystem | null = null;

  // Current hangout state
  private currentSession: HangoutSession | null = null;
  private hangoutHistory: Map<MascotId, number[]> = new Map(); // Days when hung out

  // References
  private friendshipSystem: FriendshipSystem;
  private eventBus: EventBus;

  // Daily tracking
  private currentGameDay: number = 1;
  private dailyHangouts: Set<MascotId> = new Set();

  private constructor() {
    super();
    this.friendshipSystem = FriendshipSystem.getInstance();
    this.eventBus = EventBus.getInstance();
    this.initializeHistory();
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): HangoutSystem {
    if (!HangoutSystem.instance) {
      HangoutSystem.instance = new HangoutSystem();
    }
    return HangoutSystem.instance;
  }

  /**
   * Initialize hangout history for all mascots
   */
  private initializeHistory(): void {
    for (const mascotId of Object.values(MascotId)) {
      this.hangoutHistory.set(mascotId, []);
    }
  }

  /**
   * Check if player can hangout with a mascot
   * @param mascotId - The mascot to check
   * @returns Object with canHangout boolean and optional decline reason
   */
  public canHangout(mascotId: MascotId): { canHangout: boolean; reason?: DeclineReason } {
    // Check if already in a hangout
    if (this.currentSession) {
      return { canHangout: false, reason: DeclineReason.BUSY };
    }

    // Check friendship level
    const friendshipLevel = this.friendshipSystem.getLevel(mascotId);
    if (friendshipLevel < HANGOUT_MIN_FRIENDSHIP_LEVEL) {
      return { canHangout: false, reason: DeclineReason.LOW_FRIENDSHIP };
    }

    // Check if already hung out today
    if (this.dailyHangouts.has(mascotId)) {
      return { canHangout: false, reason: DeclineReason.ALREADY_HUNG_OUT };
    }

    return { canHangout: true };
  }

  /**
   * Request a hangout with a mascot
   * @param mascotId - The mascot to ask
   * @returns Object with accepted boolean and decline reason if declined
   */
  public requestHangout(mascotId: MascotId): { accepted: boolean; reason?: DeclineReason } {
    const { canHangout, reason } = this.canHangout(mascotId);

    if (!canHangout) {
      this.emit('hangoutDeclined', { mascotId, reason });
      return { accepted: false, reason };
    }

    // Random chance mascot is busy (10% chance)
    if (Math.random() < 0.1) {
      this.emit('hangoutDeclined', { mascotId, reason: DeclineReason.BUSY });
      return { accepted: false, reason: DeclineReason.BUSY };
    }

    this.emit('hangoutAccepted', { mascotId });
    return { accepted: true };
  }

  /**
   * Accept a hangout invitation (mascot agrees)
   * Called after requestHangout returns accepted: true
   */
  public acceptHangout(mascotId: MascotId): void {
    this.startHangout(mascotId, 0);
  }

  /**
   * Decline a hangout invitation (mascot is busy)
   */
  public declineHangout(mascotId: MascotId, reason: DeclineReason = DeclineReason.BUSY): void {
    this.emit('hangoutDeclined', { mascotId, reason });
  }

  /**
   * Start a hangout session with a mascot
   * @param mascotId - The mascot to hang out with
   * @param currentGameTime - Current game time in minutes from midnight
   */
  public startHangout(mascotId: MascotId, currentGameTime: number): boolean {
    const { canHangout, reason } = this.canHangout(mascotId);
    if (!canHangout) {
      this.emit('hangoutStartFailed', { mascotId, reason });
      return false;
    }

    // Create new session
    this.currentSession = {
      mascotId,
      startTime: currentGameTime,
      activitiesCompleted: [],
      totalPoints: 0,
      mood: MascotMood.NEUTRAL,
    };

    // Mark as having hung out today
    this.dailyHangouts.add(mascotId);

    // Add to history
    const history = this.hangoutHistory.get(mascotId) || [];
    history.push(this.currentGameDay);
    this.hangoutHistory.set(mascotId, history);

    // Emit events
    this.emit('hangoutStarted', {
      mascotId,
      mascotName: getMascotName(mascotId),
    });

    this.eventBus.publish(GameEvent.HANGOUT_STARTED, {
      mascotId,
    });

    return true;
  }

  /**
   * Complete an activity during a hangout
   * @param activityType - The type of activity completed
   */
  public completeActivity(activityType: HangoutActivity): {
    success: boolean;
    points: number;
    bonusApplied: boolean;
  } {
    if (!this.currentSession) {
      return { success: false, points: 0, bonusApplied: false };
    }

    const basePoints = ACTIVITY_POINTS[activityType];
    let bonusApplied = false;
    let totalActivityPoints = basePoints;

    // Apply mascot-specific bonuses
    const mascotBonus = this.getMascotActivityBonus(this.currentSession.mascotId, activityType);
    if (mascotBonus > 0) {
      totalActivityPoints = Math.floor(basePoints * (1 + mascotBonus));
      bonusApplied = true;
    }

    // Track activity
    this.currentSession.activitiesCompleted.push(activityType);
    this.currentSession.totalPoints += totalActivityPoints;

    // Update mood based on activities
    this.updateMood();

    // Emit activity completed event
    this.emit('activityCompleted', {
      mascotId: this.currentSession.mascotId,
      activityType,
      points: totalActivityPoints,
      bonusApplied,
      totalActivities: this.currentSession.activitiesCompleted.length,
    });

    return { success: true, points: totalActivityPoints, bonusApplied };
  }

  /**
   * Get mascot-specific activity bonus multiplier
   */
  private getMascotActivityBonus(mascotId: MascotId, activity: HangoutActivity): number {
    // Each mascot has preferred activities
    const mascotBonuses: Record<MascotId, Partial<Record<HangoutActivity, number>>> = {
      [MascotId.CATBBI]: {
        [HangoutActivity.FARMING]: 0.5, // Crops organized, better quality
      },
      [MascotId.DALRING]: {
        [HangoutActivity.FARMING]: 0.25, // Crops grow faster
        [HangoutActivity.FISHING]: 0.25,
      },
      [MascotId.MYNGMYNG]: {
        [HangoutActivity.MINING]: 0.5, // More mining drops
      },
      [MascotId.HANTATPUNG]: {
        [HangoutActivity.EXPLORING]: 0.5, // Find hidden items
      },
      [MascotId.SAMHANI]: {
        [HangoutActivity.FISHING]: 0.5, // Rare fish appear
      },
      [MascotId.WOONBABY]: {
        // All activities get slight bonus
        [HangoutActivity.FARMING]: 0.15,
        [HangoutActivity.MINING]: 0.15,
        [HangoutActivity.FISHING]: 0.15,
        [HangoutActivity.EXPLORING]: 0.15,
        [HangoutActivity.EATING]: 0.15,
        [HangoutActivity.TALKING]: 0.15,
      },
    };

    return mascotBonuses[mascotId]?.[activity] || 0;
  }

  /**
   * Update mascot mood based on activities completed
   */
  private updateMood(): void {
    if (!this.currentSession) return;

    const activityCount = this.currentSession.activitiesCompleted.length;

    if (activityCount >= 6) {
      this.currentSession.mood = MascotMood.HAPPY;
    } else if (activityCount >= 3) {
      this.currentSession.mood = MascotMood.CONTENT;
    } else {
      this.currentSession.mood = MascotMood.NEUTRAL;
    }

    this.emit('moodChanged', {
      mascotId: this.currentSession.mascotId,
      mood: this.currentSession.mood,
    });
  }

  /**
   * End the current hangout session and give rewards
   */
  public endHangout(): {
    success: boolean;
    friendshipPointsAwarded: number;
    activitiesCompleted: number;
    finalMood: MascotMood;
  } | null {
    if (!this.currentSession) {
      return null;
    }

    const session = this.currentSession;
    const { mascotId, activitiesCompleted, totalPoints, mood } = session;

    // Calculate final friendship points
    // Base hangout points + activity points
    const baseHangoutPoints = Math.floor(
      FRIENDSHIP_POINTS.HANGOUT_MIN +
        Math.random() * (FRIENDSHIP_POINTS.HANGOUT_MAX - FRIENDSHIP_POINTS.HANGOUT_MIN)
    );

    // Mood bonus
    const moodMultiplier =
      mood === MascotMood.HAPPY ? 1.5 : mood === MascotMood.CONTENT ? 1.25 : 1.0;

    const finalPoints = Math.floor((baseHangoutPoints + totalPoints) * moodMultiplier);

    // Award friendship points
    this.friendshipSystem.completeHangout(mascotId, activitiesCompleted.join(','));

    // Emit events
    this.emit('hangoutEnded', {
      mascotId,
      friendshipPointsAwarded: finalPoints,
      activitiesCompleted: activitiesCompleted.length,
      finalMood: mood,
    });

    const hangoutPayload: HangoutCompletedPayload = {
      mascotId,
      activityType: activitiesCompleted.length > 0 ? activitiesCompleted.join(',') : 'none',
      pointsAwarded: finalPoints,
    };
    this.eventBus.publish(GameEvent.HANGOUT_COMPLETED, hangoutPayload);

    // Clear session
    const result = {
      success: true,
      friendshipPointsAwarded: finalPoints,
      activitiesCompleted: activitiesCompleted.length,
      finalMood: mood,
    };

    this.currentSession = null;

    return result;
  }

  /**
   * Get current mascot mood
   */
  public getMascotMood(): MascotMood {
    return this.currentSession?.mood || MascotMood.NEUTRAL;
  }

  /**
   * Check if currently in a hangout
   */
  public isInHangout(): boolean {
    return this.currentSession !== null;
  }

  /**
   * Get current hangout mascot ID
   */
  public getCurrentHangoutMascot(): MascotId | null {
    return this.currentSession?.mascotId || null;
  }

  /**
   * Get current session data (read-only)
   */
  public getCurrentSession(): Readonly<HangoutSession> | null {
    return this.currentSession ? { ...this.currentSession } : null;
  }

  /**
   * Get hangout history for a mascot
   */
  public getHangoutHistory(mascotId: MascotId): number[] {
    return [...(this.hangoutHistory.get(mascotId) || [])];
  }

  /**
   * Get count of activities completed in current hangout
   */
  public getActivitiesCompletedCount(): number {
    return this.currentSession?.activitiesCompleted.length || 0;
  }

  /**
   * Get current hangout points
   */
  public getHangoutPoints(): number {
    return this.currentSession?.totalPoints || 0;
  }

  /**
   * Check hangout duration and update mood if too long
   */
  public checkHangoutDuration(currentGameTime: number): void {
    if (!this.currentSession) return;

    const duration = currentGameTime - this.currentSession.startTime;
    if (duration > MAX_HANGOUT_DURATION) {
      // Mascot gets tired
      this.currentSession.mood = MascotMood.TIRED;
      this.emit('mascotTired', {
        mascotId: this.currentSession.mascotId,
      });
    }
  }

  /**
   * Reset daily hangouts (called at start of new day)
   */
  public resetDailyHangouts(): void {
    this.dailyHangouts.clear();
    this.emit('dailyReset');
  }

  /**
   * Set current game day (for tracking)
   */
  public setGameDay(day: number): void {
    if (day !== this.currentGameDay) {
      this.currentGameDay = day;
      this.resetDailyHangouts();
    }
  }

  /**
   * Serialize hangout system state for saving
   */
  public serialize(): {
    currentSession: HangoutSession | null;
    hangoutHistory: Record<string, number[]>;
    currentGameDay: number;
    dailyHangouts: string[];
  } {
    const historyObj: Record<string, number[]> = {};
    for (const [mascotId, days] of this.hangoutHistory) {
      historyObj[mascotId] = [...days];
    }

    return {
      currentSession: this.currentSession ? { ...this.currentSession } : null,
      hangoutHistory: historyObj,
      currentGameDay: this.currentGameDay,
      dailyHangouts: Array.from(this.dailyHangouts),
    };
  }

  /**
   * Deserialize hangout system state from save
   */
  public deserialize(data: {
    currentSession?: HangoutSession | null;
    hangoutHistory?: Record<string, number[]>;
    currentGameDay?: number;
    dailyHangouts?: string[];
  }): void {
    if (data.currentSession) {
      this.currentSession = { ...data.currentSession };
    }

    if (data.hangoutHistory) {
      for (const [mascotId, days] of Object.entries(data.hangoutHistory)) {
        if (Object.values(MascotId).includes(mascotId as MascotId)) {
          this.hangoutHistory.set(mascotId as MascotId, [...days]);
        }
      }
    }

    if (data.currentGameDay !== undefined) {
      this.currentGameDay = data.currentGameDay;
    }

    if (data.dailyHangouts) {
      this.dailyHangouts = new Set(data.dailyHangouts as MascotId[]);
    }
  }

  /**
   * Reset hangout system (for new game)
   */
  public reset(): void {
    this.currentSession = null;
    this.dailyHangouts.clear();
    this.currentGameDay = 1;
    this.initializeHistory();
  }

  /**
   * Reset singleton (for testing)
   */
  public static reset(): void {
    if (HangoutSystem.instance) {
      HangoutSystem.instance.removeAllListeners();
      HangoutSystem.instance = null;
    }
  }

  /**
   * Destroy the hangout system
   */
  public destroy(): void {
    this.removeAllListeners();
    this.currentSession = null;
    this.hangoutHistory.clear();
    this.dailyHangouts.clear();
    HangoutSystem.instance = null;
  }
}
