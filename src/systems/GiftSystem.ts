import Phaser from 'phaser';
import { MascotId, GiftPreference, getGiftPreference } from '../data/mascots';
import { getItem } from '../data/items';
import { FriendshipSystem } from './FriendshipSystem';
import { InventorySystem } from './InventorySystem';
import { TimeSystem, Season } from './TimeSystem';
import { EventBus, GameEvent } from './EventBus';
import {
  GiftResponse,
  getGiftResponse,
  getBirthdayGiftResponse,
  getAlreadyGiftedResponse,
} from '../data/giftResponses';
import { isMascotBirthday, BIRTHDAY_GIFT_MULTIPLIER } from '../data/birthdays';

/**
 * Result of a gift giving action
 */
export interface GiftResult {
  success: boolean;
  preference: GiftPreference;
  pointsAwarded: number;
  isBirthday: boolean;
  response: GiftResponse;
  alreadyGifted: boolean;
  itemNotFound: boolean;
}

/**
 * GiftSystem - Singleton managing gift giving mechanics
 * Handles gift preference checking, point awarding, and response dialogue
 */
export class GiftSystem extends Phaser.Events.EventEmitter {
  private static instance: GiftSystem | null = null;

  private friendshipSystem: FriendshipSystem;
  private inventorySystem: InventorySystem;
  private eventBus: EventBus;

  // Reference to TimeSystem (set externally since it requires scene)
  private timeSystem: TimeSystem | null = null;

  private constructor() {
    super();
    this.friendshipSystem = FriendshipSystem.getInstance();
    this.inventorySystem = InventorySystem.getInstance();
    this.eventBus = EventBus.getInstance();
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): GiftSystem {
    if (!GiftSystem.instance) {
      GiftSystem.instance = new GiftSystem();
    }
    return GiftSystem.instance;
  }

  /**
   * Set TimeSystem reference (called from GameScene)
   */
  public setTimeSystem(timeSystem: TimeSystem): void {
    this.timeSystem = timeSystem;
  }

  /**
   * Give a gift to a mascot
   * @param mascotId - The mascot receiving the gift
   * @param itemId - The item being given
   * @returns GiftResult with all details about the gift giving
   */
  public giveGift(mascotId: MascotId, itemId: string): GiftResult {
    // Check if already gave gift today
    if (this.friendshipSystem.hasGivenGiftToday(mascotId)) {
      return {
        success: false,
        preference: GiftPreference.NEUTRAL,
        pointsAwarded: 0,
        isBirthday: false,
        response: {
          text: getAlreadyGiftedResponse(mascotId),
          emote: 'neutral',
        },
        alreadyGifted: true,
        itemNotFound: false,
      };
    }

    // Check if player has the item
    if (!this.inventorySystem.hasItem(itemId)) {
      return {
        success: false,
        preference: GiftPreference.NEUTRAL,
        pointsAwarded: 0,
        isBirthday: false,
        response: {
          text: "You don't have that item.",
          emote: 'neutral',
        },
        alreadyGifted: false,
        itemNotFound: true,
      };
    }

    // Get current date for birthday check
    const timeData = this.timeSystem?.getTimeData();
    const currentDay = timeData?.day ?? 1;
    const currentSeason: Season = timeData?.season ?? 'Spring';

    // Check if it's the mascot's birthday
    const isBirthday = isMascotBirthday(mascotId, currentDay, currentSeason);

    // Get gift preference
    const preference = getGiftPreference(mascotId, itemId);

    // Give the gift through FriendshipSystem (handles point calculation)
    const giftResult = this.friendshipSystem.giveGift(
      mascotId,
      itemId,
      currentDay,
      currentSeason
    );

    // Consume item from inventory
    this.inventorySystem.removeItem(itemId, 1);

    // Get appropriate response
    let response: GiftResponse;
    if (isBirthday && preference !== GiftPreference.HATED) {
      // Special birthday response (unless they hate the gift)
      response = getBirthdayGiftResponse(mascotId);
    } else {
      response = getGiftResponse(mascotId, preference);
    }

    // Emit events
    this.emit('giftGiven', {
      mascotId,
      itemId,
      preference,
      pointsAwarded: giftResult.points,
      isBirthday,
    });

    this.eventBus.emitGiftGiven({
      mascotId,
      itemId,
      preference: preference.toLowerCase() as 'loved' | 'liked' | 'neutral' | 'disliked' | 'hated',
      pointsAwarded: giftResult.points,
      isBirthday,
    });

    return {
      success: true,
      preference,
      pointsAwarded: giftResult.points,
      isBirthday,
      response,
      alreadyGifted: false,
      itemNotFound: false,
    };
  }

  /**
   * Check if player can give a gift to a mascot today
   */
  public canGiveGift(mascotId: MascotId): boolean {
    return !this.friendshipSystem.hasGivenGiftToday(mascotId);
  }

  /**
   * Preview what preference a gift would have (without giving it)
   */
  public previewGiftPreference(mascotId: MascotId, itemId: string): GiftPreference {
    return getGiftPreference(mascotId, itemId);
  }

  /**
   * Get list of items player can gift
   */
  public getGiftableItems(): { itemId: string; quantity: number; name: string }[] {
    const slots = this.inventorySystem.getGiftableItems();
    return slots.map(slot => {
      const item = getItem(slot.itemId);
      return {
        itemId: slot.itemId,
        quantity: slot.quantity,
        name: item?.name ?? slot.itemId,
      };
    });
  }

  /**
   * Check if player has any giftable items
   */
  public hasGiftableItems(): boolean {
    return this.inventorySystem.getGiftableItems().length > 0;
  }

  /**
   * Reset singleton (for testing)
   */
  public static reset(): void {
    if (GiftSystem.instance) {
      GiftSystem.instance.removeAllListeners();
      GiftSystem.instance = null;
    }
  }

  /**
   * Destroy
   */
  public destroy(): void {
    this.removeAllListeners();
    this.timeSystem = null;
    GiftSystem.instance = null;
  }
}
