import Phaser from 'phaser';
import { MascotId } from '../data/mascots';
import { MapId } from '../data/maps';

/**
 * Global event types for the game
 */
export enum GameEvent {
  // Friendship events
  FRIENDSHIP_LEVEL_UP = 'friendshipLevelUp',
  FRIENDSHIP_POINTS_CHANGED = 'friendshipPointsChanged',
  DAILY_GIFT_GIVEN = 'dailyGiftGiven',

  // Heart event triggers
  HEART_EVENT_TRIGGER = 'heartEventTrigger',
  HEART_EVENT_COMPLETED = 'heartEventCompleted',

  // Region/Map events
  REGION_UNLOCK = 'regionUnlock',
  MAP_CHANGED = 'mapChanged',

  // Time events (forwarded from TimeSystem)
  DAY_CHANGED = 'dayChanged',
  SEASON_CHANGED = 'seasonChanged',
  HOUR_CHANGED = 'hourChanged',

  // Dialogue events
  DIALOGUE_STARTED = 'dialogueStarted',
  DIALOGUE_ENDED = 'dialogueEnded',
  TALKED_TO_MASCOT = 'talkedToMascot',

  // Gift events
  GIFT_GIVEN = 'giftGiven',

  // Hangout events
  HANGOUT_STARTED = 'hangoutStarted',
  HANGOUT_COMPLETED = 'hangoutCompleted',
  HANGOUT_ACTIVITY_COMPLETED = 'hangoutActivityCompleted',
}

/**
 * Event payload types
 */
export interface FriendshipLevelUpPayload {
  mascotId: MascotId;
  oldLevel: number;
  newLevel: number;
}

export interface FriendshipPointsChangedPayload {
  mascotId: MascotId;
  oldPoints: number;
  newPoints: number;
  level: number;
  source: 'talk' | 'gift' | 'hangout' | 'event' | 'other';
}

export interface HeartEventTriggerPayload {
  mascotId: MascotId;
  eventIndex: number; // 2, 4, 6, 8, or 10 heart events
}

export interface HeartEventCompletedPayload {
  mascotId: MascotId;
  eventIndex: number;
}

export interface RegionUnlockPayload {
  mapId: MapId;
  unlockedBy: 'friendship' | 'item' | 'story';
  mascotId?: MascotId;
}

export interface GiftGivenPayload {
  mascotId: MascotId;
  itemId: string;
  preference: 'loved' | 'liked' | 'neutral' | 'disliked' | 'hated';
  pointsAwarded: number;
  isBirthday: boolean;
}

export interface TalkedToMascotPayload {
  mascotId: MascotId;
  isFirstTimeToday: boolean;
  pointsAwarded: number;
}

export interface HangoutCompletedPayload {
  mascotId: MascotId;
  activityType: string;
  pointsAwarded: number;
}

export interface HangoutStartedPayload {
  mascotId: MascotId;
}

export interface HangoutActivityCompletedPayload {
  mascotId: MascotId;
  activityType: string;
  points: number;
  bonusApplied: boolean;
}

/**
 * EventBus - Global singleton event system for cross-system communication
 * Provides a centralized way for game systems to communicate without direct coupling
 */
export class EventBus extends Phaser.Events.EventEmitter {
  private static instance: EventBus | null = null;

  private constructor() {
    super();
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): EventBus {
    if (!EventBus.instance) {
      EventBus.instance = new EventBus();
    }
    return EventBus.instance;
  }

  /**
   * Subscribe to an event
   * @param event - The event type to listen for
   * @param callback - The callback function
   * @param context - Optional context for the callback
   */
  public subscribe<T>(
    event: GameEvent,
    callback: (payload: T) => void,
    context?: object
  ): this {
    return this.on(event, callback, context);
  }

  /**
   * Subscribe to an event once
   * @param event - The event type to listen for
   * @param callback - The callback function
   * @param context - Optional context for the callback
   */
  public subscribeOnce<T>(
    event: GameEvent,
    callback: (payload: T) => void,
    context?: object
  ): this {
    return this.once(event, callback, context);
  }

  /**
   * Unsubscribe from an event
   * @param event - The event type to stop listening for
   * @param callback - The callback function to remove
   * @param context - Optional context for the callback
   */
  public unsubscribe<T>(
    event: GameEvent,
    callback: (payload: T) => void,
    context?: object
  ): this {
    return this.off(event, callback, context);
  }

  /**
   * Publish an event
   * @param event - The event type to emit
   * @param payload - The event payload
   */
  public publish<T>(event: GameEvent, payload: T): boolean {
    return this.emit(event, payload);
  }

  /**
   * Emit a friendship level up event
   */
  public emitFriendshipLevelUp(payload: FriendshipLevelUpPayload): void {
    this.publish(GameEvent.FRIENDSHIP_LEVEL_UP, payload);
  }

  /**
   * Emit a friendship points changed event
   */
  public emitFriendshipPointsChanged(payload: FriendshipPointsChangedPayload): void {
    this.publish(GameEvent.FRIENDSHIP_POINTS_CHANGED, payload);
  }

  /**
   * Emit a heart event trigger
   */
  public emitHeartEventTrigger(payload: HeartEventTriggerPayload): void {
    this.publish(GameEvent.HEART_EVENT_TRIGGER, payload);
  }

  /**
   * Emit a region unlock event
   */
  public emitRegionUnlock(payload: RegionUnlockPayload): void {
    this.publish(GameEvent.REGION_UNLOCK, payload);
  }

  /**
   * Emit a gift given event
   */
  public emitGiftGiven(payload: GiftGivenPayload): void {
    this.publish(GameEvent.GIFT_GIVEN, payload);
  }

  /**
   * Emit a talked to mascot event
   */
  public emitTalkedToMascot(payload: TalkedToMascotPayload): void {
    this.publish(GameEvent.TALKED_TO_MASCOT, payload);
  }

  /**
   * Emit a hangout completed event
   */
  public emitHangoutCompleted(payload: HangoutCompletedPayload): void {
    this.publish(GameEvent.HANGOUT_COMPLETED, payload);
  }

  /**
   * Emit a hangout started event
   */
  public emitHangoutStarted(payload: HangoutStartedPayload): void {
    this.publish(GameEvent.HANGOUT_STARTED, payload);
  }

  /**
   * Emit a hangout activity completed event
   */
  public emitHangoutActivityCompleted(payload: HangoutActivityCompletedPayload): void {
    this.publish(GameEvent.HANGOUT_ACTIVITY_COMPLETED, payload);
  }

  /**
   * Clear all listeners for a specific event
   */
  public clearEvent(event: GameEvent): void {
    this.removeAllListeners(event);
  }

  /**
   * Clear all listeners
   */
  public clearAll(): void {
    this.removeAllListeners();
  }

  /**
   * Reset singleton (for testing or new game)
   */
  public static reset(): void {
    if (EventBus.instance) {
      EventBus.instance.clearAll();
      EventBus.instance = null;
    }
  }

  /**
   * Destroy the event bus
   */
  public destroy(): void {
    this.clearAll();
    EventBus.instance = null;
  }
}
