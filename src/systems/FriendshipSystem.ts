import Phaser from 'phaser';
import { MascotId, getAllMascotIds, getGiftPreference, GiftPreference } from '../data/mascots';
import { isMascotBirthday, BIRTHDAY_GIFT_MULTIPLIER } from '../data/birthdays';
import { Season } from './TimeSystem';
import {
  EventBus,
  GameEvent,
  FriendshipLevelUpPayload,
  FriendshipPointsChangedPayload,
  HeartEventTriggerPayload,
} from './EventBus';
import { MapManager } from './MapManager';

/**
 * Points required to advance to each level
 * Index corresponds to level transition (e.g., index 0 = level 1→2)
 */
export const POINTS_PER_LEVEL: number[] = [
  100, // Level 1→2
  150, // Level 2→3
  200, // Level 3→4
  250, // Level 4→5
  300, // Level 5→6
  400, // Level 6→7
  500, // Level 7→8
  600, // Level 8→9
  750, // Level 9→10
];

/**
 * Point values for different friendship interactions
 */
export const FRIENDSHIP_POINTS = {
  TALK_DAILY: 10,
  GIFT_LOVED: 80,
  GIFT_LIKED: 40,
  GIFT_NEUTRAL: 20,
  GIFT_DISLIKED: -20,
  GIFT_HATED: -40,
  HANGOUT_MIN: 100,
  HANGOUT_MAX: 200,
} as const;

/**
 * Heart event levels (every 2 levels)
 */
export const HEART_EVENT_LEVELS = [2, 4, 6, 8, 10] as const;

/**
 * Friendship data for a single mascot
 */
export interface MascotFriendship {
  mascotId: MascotId;
  level: number; // 1-10
  points: number; // Points within current level (0 to threshold for next level)
  totalPoints: number; // Total lifetime points earned
  dailyGiftGiven: boolean;
  talkedToday: boolean;
  heartEventsCompleted: number[]; // Indices of completed heart events (2, 4, 6, 8, 10)
  firstMeetingComplete: boolean;
}

/**
 * Point source types for tracking
 */
export type PointSource = 'talk' | 'gift' | 'hangout' | 'event' | 'other';

/**
 * FriendshipSystem - Singleton managing all mascot friendship data
 * Handles friendship progression, gift giving, and heart events
 */
export class FriendshipSystem extends Phaser.Events.EventEmitter {
  private static instance: FriendshipSystem | null = null;

  private friendships: Map<MascotId, MascotFriendship>;
  private eventBus: EventBus;

  private constructor() {
    super();
    this.friendships = new Map();
    this.eventBus = EventBus.getInstance();
    this.initializeAllMascots();
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): FriendshipSystem {
    if (!FriendshipSystem.instance) {
      FriendshipSystem.instance = new FriendshipSystem();
    }
    return FriendshipSystem.instance;
  }

  /**
   * Initialize friendship data for all mascots
   */
  private initializeAllMascots(): void {
    for (const mascotId of getAllMascotIds()) {
      this.friendships.set(mascotId, this.createDefaultFriendship(mascotId));
    }
  }

  /**
   * Create default friendship data for a mascot
   */
  private createDefaultFriendship(mascotId: MascotId): MascotFriendship {
    return {
      mascotId,
      level: 1,
      points: 0,
      totalPoints: 0,
      dailyGiftGiven: false,
      talkedToday: false,
      heartEventsCompleted: [],
      firstMeetingComplete: false,
    };
  }

  /**
   * Get friendship data for a mascot
   */
  public getFriendship(mascotId: MascotId): MascotFriendship | undefined {
    return this.friendships.get(mascotId);
  }

  /**
   * Get current friendship level for a mascot
   */
  public getLevel(mascotId: MascotId): number {
    const friendship = this.friendships.get(mascotId);
    return friendship?.level ?? 1;
  }

  /**
   * Get current points for a mascot (within current level)
   */
  public getPoints(mascotId: MascotId): number {
    const friendship = this.friendships.get(mascotId);
    return friendship?.points ?? 0;
  }

  /**
   * Get total lifetime points for a mascot
   */
  public getTotalPoints(mascotId: MascotId): number {
    const friendship = this.friendships.get(mascotId);
    return friendship?.totalPoints ?? 0;
  }

  /**
   * Get points required for next level
   */
  public getPointsForNextLevel(mascotId: MascotId): number {
    const level = this.getLevel(mascotId);
    if (level >= 10) return 0; // Max level
    return POINTS_PER_LEVEL[level - 1];
  }

  /**
   * Get percentage progress to next level (0-100)
   */
  public getLevelProgress(mascotId: MascotId): number {
    const friendship = this.friendships.get(mascotId);
    if (!friendship) return 0;

    if (friendship.level >= 10) return 100; // Max level

    const pointsNeeded = POINTS_PER_LEVEL[friendship.level - 1];
    if (pointsNeeded === 0) return 100;

    return Math.min(100, Math.floor((friendship.points / pointsNeeded) * 100));
  }

  /**
   * Add friendship points to a mascot
   * @param mascotId - The mascot to add points to
   * @param points - Number of points to add
   * @param source - What caused the point gain
   * @returns The actual number of points added (may be modified by multipliers)
   */
  public addPoints(mascotId: MascotId, points: number, source: PointSource = 'other'): number {
    const friendship = this.friendships.get(mascotId);
    if (!friendship) return 0;

    const oldPoints = friendship.points;
    const oldLevel = friendship.level;

    // Add points
    friendship.points += points;
    friendship.totalPoints += points;

    // Emit points changed event
    const pointsPayload: FriendshipPointsChangedPayload = {
      mascotId,
      oldPoints,
      newPoints: friendship.points,
      level: friendship.level,
      source,
    };
    this.eventBus.emitFriendshipPointsChanged(pointsPayload);
    this.emit('pointsChanged', pointsPayload);

    // Check for level up
    this.checkLevelUp(mascotId, oldLevel);

    return points;
  }

  /**
   * Remove friendship points from a mascot
   * @param mascotId - The mascot to remove points from
   * @param points - Number of points to remove (positive number)
   * @returns The actual number of points removed
   */
  public removePoints(mascotId: MascotId, points: number): number {
    const friendship = this.friendships.get(mascotId);
    if (!friendship) return 0;

    const oldPoints = friendship.points;

    // Remove points but don't go below 0
    const actualRemoved = Math.min(friendship.points, points);
    friendship.points = Math.max(0, friendship.points - points);

    // Emit points changed event
    const pointsPayload: FriendshipPointsChangedPayload = {
      mascotId,
      oldPoints,
      newPoints: friendship.points,
      level: friendship.level,
      source: 'other',
    };
    this.eventBus.emitFriendshipPointsChanged(pointsPayload);
    this.emit('pointsChanged', pointsPayload);

    return actualRemoved;
  }

  /**
   * Check if mascot should level up and handle level up logic
   */
  private checkLevelUp(mascotId: MascotId, _previousLevel: number): void {
    const friendship = this.friendships.get(mascotId);
    if (!friendship || friendship.level >= 10) return;

    let pointsNeeded = POINTS_PER_LEVEL[friendship.level - 1];

    while (friendship.points >= pointsNeeded && friendship.level < 10) {
      // Level up!
      friendship.points -= pointsNeeded;
      friendship.level++;

      // Emit level up event
      const levelUpPayload: FriendshipLevelUpPayload = {
        mascotId,
        oldLevel: friendship.level - 1,
        newLevel: friendship.level,
      };
      this.eventBus.emitFriendshipLevelUp(levelUpPayload);
      this.emit('levelUp', levelUpPayload);

      // Update MapManager friendship level for region unlocks
      const mapManager = MapManager.getInstance();
      mapManager.setFriendshipLevel(mascotId, friendship.level);

      // Check for heart event trigger (every 2 levels)
      if (HEART_EVENT_LEVELS.includes(friendship.level as 2 | 4 | 6 | 8 | 10)) {
        if (!friendship.heartEventsCompleted.includes(friendship.level)) {
          const heartEventPayload: HeartEventTriggerPayload = {
            mascotId,
            eventIndex: friendship.level,
          };
          this.eventBus.emitHeartEventTrigger(heartEventPayload);
          this.emit('heartEventTrigger', heartEventPayload);
        }
      }

      // Recalculate points needed for next level
      if (friendship.level < 10) {
        pointsNeeded = POINTS_PER_LEVEL[friendship.level - 1];
      }
    }
  }

  /**
   * Record that player talked to mascot today
   * @returns Points awarded (10 if first time today, 0 otherwise)
   */
  public recordTalk(mascotId: MascotId): number {
    const friendship = this.friendships.get(mascotId);
    if (!friendship) return 0;

    // First meeting check
    if (!friendship.firstMeetingComplete) {
      friendship.firstMeetingComplete = true;
      this.emit('firstMeeting', mascotId);
    }

    // Check if already talked today
    if (friendship.talkedToday) {
      return 0;
    }

    // Mark as talked and award points
    friendship.talkedToday = true;
    return this.addPoints(mascotId, FRIENDSHIP_POINTS.TALK_DAILY, 'talk');
  }

  /**
   * Give a gift to a mascot
   * @param mascotId - The mascot receiving the gift
   * @param itemId - The item being given
   * @param currentDay - Current game day (for birthday check)
   * @param currentSeason - Current game season (for birthday check)
   * @returns Object with points awarded and gift preference
   */
  public giveGift(
    mascotId: MascotId,
    itemId: string,
    currentDay: number,
    currentSeason: Season
  ): { points: number; preference: GiftPreference; isBirthday: boolean } {
    const friendship = this.friendships.get(mascotId);
    if (!friendship) {
      return { points: 0, preference: GiftPreference.NEUTRAL, isBirthday: false };
    }

    // Check if already gave gift today
    if (friendship.dailyGiftGiven) {
      return { points: 0, preference: GiftPreference.NEUTRAL, isBirthday: false };
    }

    // Get gift preference
    const preference = getGiftPreference(mascotId, itemId);

    // Calculate base points
    let basePoints: number;
    switch (preference) {
      case GiftPreference.LOVED:
        basePoints = FRIENDSHIP_POINTS.GIFT_LOVED;
        break;
      case GiftPreference.LIKED:
        basePoints = FRIENDSHIP_POINTS.GIFT_LIKED;
        break;
      case GiftPreference.NEUTRAL:
        basePoints = FRIENDSHIP_POINTS.GIFT_NEUTRAL;
        break;
      case GiftPreference.DISLIKED:
        basePoints = FRIENDSHIP_POINTS.GIFT_DISLIKED;
        break;
      case GiftPreference.HATED:
        basePoints = FRIENDSHIP_POINTS.GIFT_HATED;
        break;
      default:
        basePoints = FRIENDSHIP_POINTS.GIFT_NEUTRAL;
    }

    // Check for birthday bonus
    const isBirthday = isMascotBirthday(mascotId, currentDay, currentSeason);
    const finalPoints = isBirthday ? basePoints * BIRTHDAY_GIFT_MULTIPLIER : basePoints;

    // Mark gift as given
    friendship.dailyGiftGiven = true;

    // Add points (positive or negative)
    if (finalPoints >= 0) {
      this.addPoints(mascotId, finalPoints, 'gift');
    } else {
      this.removePoints(mascotId, Math.abs(finalPoints));
    }

    // Emit gift given event
    this.eventBus.emitGiftGiven({
      mascotId,
      itemId,
      preference: preference.toLowerCase() as 'loved' | 'liked' | 'neutral' | 'disliked' | 'hated',
      pointsAwarded: finalPoints,
      isBirthday,
    });
    this.emit('giftGiven', { mascotId, itemId, preference, points: finalPoints, isBirthday });

    return { points: finalPoints, preference, isBirthday };
  }

  /**
   * Complete a hangout with a mascot
   * @param mascotId - The mascot
   * @param activityType - Type of hangout activity
   * @returns Points awarded
   */
  public completeHangout(mascotId: MascotId, activityType: string): number {
    // Random points between min and max hangout values
    const points =
      FRIENDSHIP_POINTS.HANGOUT_MIN +
      Math.floor(Math.random() * (FRIENDSHIP_POINTS.HANGOUT_MAX - FRIENDSHIP_POINTS.HANGOUT_MIN + 1));

    this.addPoints(mascotId, points, 'hangout');

    // Emit hangout completed event
    this.eventBus.emitHangoutCompleted({
      mascotId,
      activityType,
      pointsAwarded: points,
    });
    this.emit('hangoutCompleted', { mascotId, activityType, points });

    return points;
  }

  /**
   * Mark a heart event as completed
   */
  public completeHeartEvent(mascotId: MascotId, eventLevel: number): void {
    const friendship = this.friendships.get(mascotId);
    if (!friendship) return;

    if (!friendship.heartEventsCompleted.includes(eventLevel)) {
      friendship.heartEventsCompleted.push(eventLevel);
      friendship.heartEventsCompleted.sort((a, b) => a - b);

      this.eventBus.publish(GameEvent.HEART_EVENT_COMPLETED, {
        mascotId,
        eventIndex: eventLevel,
      });
      this.emit('heartEventCompleted', { mascotId, eventLevel });
    }
  }

  /**
   * Check if a heart event is available (reached level but not completed)
   */
  public isHeartEventAvailable(mascotId: MascotId, eventLevel: number): boolean {
    const friendship = this.friendships.get(mascotId);
    if (!friendship) return false;

    return (
      friendship.level >= eventLevel && !friendship.heartEventsCompleted.includes(eventLevel)
    );
  }

  /**
   * Get all available heart events for a mascot
   */
  public getAvailableHeartEvents(mascotId: MascotId): number[] {
    const friendship = this.friendships.get(mascotId);
    if (!friendship) return [];

    return HEART_EVENT_LEVELS.filter(
      level => friendship.level >= level && !friendship.heartEventsCompleted.includes(level)
    );
  }

  /**
   * Check if player has met a mascot
   */
  public hasMetMascot(mascotId: MascotId): boolean {
    const friendship = this.friendships.get(mascotId);
    return friendship?.firstMeetingComplete ?? false;
  }

  /**
   * Check if already gave gift today
   */
  public hasGivenGiftToday(mascotId: MascotId): boolean {
    const friendship = this.friendships.get(mascotId);
    return friendship?.dailyGiftGiven ?? false;
  }

  /**
   * Check if already talked today
   */
  public hasTalkedToday(mascotId: MascotId): boolean {
    const friendship = this.friendships.get(mascotId);
    return friendship?.talkedToday ?? false;
  }

  /**
   * Reset daily flags for all mascots (called at start of new day)
   */
  public resetDailyGifts(): void {
    for (const friendship of this.friendships.values()) {
      friendship.dailyGiftGiven = false;
      friendship.talkedToday = false;
    }
    this.emit('dailyReset');
  }

  /**
   * Get all mascot IDs sorted by friendship level (highest first)
   */
  public getMascotsByFriendship(): MascotId[] {
    return Array.from(this.friendships.values())
      .sort((a, b) => {
        if (b.level !== a.level) return b.level - a.level;
        return b.points - a.points;
      })
      .map(f => f.mascotId);
  }

  /**
   * Serialize friendship data for saving
   */
  public serialize(): Record<string, MascotFriendship> {
    const data: Record<string, MascotFriendship> = {};
    for (const [mascotId, friendship] of this.friendships) {
      data[mascotId] = { ...friendship };
    }
    return data;
  }

  /**
   * Deserialize friendship data from save
   */
  public deserialize(data: Record<string, MascotFriendship>): void {
    for (const [mascotId, friendship] of Object.entries(data)) {
      if (Object.values(MascotId).includes(mascotId as MascotId)) {
        this.friendships.set(mascotId as MascotId, { ...friendship });

        // Update MapManager with loaded friendship levels
        const mapManager = MapManager.getInstance();
        mapManager.setFriendshipLevel(mascotId, friendship.level);
      }
    }
  }

  /**
   * Reset all friendship data (for new game)
   */
  public reset(): void {
    this.friendships.clear();
    this.initializeAllMascots();
  }

  /**
   * Reset singleton (for testing)
   */
  public static reset(): void {
    if (FriendshipSystem.instance) {
      FriendshipSystem.instance.removeAllListeners();
      FriendshipSystem.instance = null;
    }
  }

  /**
   * Destroy the friendship system
   */
  public destroy(): void {
    this.removeAllListeners();
    this.friendships.clear();
    FriendshipSystem.instance = null;
  }
}
