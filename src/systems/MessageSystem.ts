import Phaser from 'phaser';
import { MascotId, getMascotName, getAllMascotIds } from '../data/mascots';
import { FriendshipSystem } from './FriendshipSystem';
import { HANGOUT_MIN_FRIENDSHIP_LEVEL } from './HangoutSystem';
import { EventBus, GameEvent } from './EventBus';
import { getRandomHangoutRequest, getRandomBirthdayReminder, getRandomEventAnnouncement } from '../data/hangoutRequests';
import { isMascotBirthday, getMascotBirthday } from '../data/birthdays';
import { Season } from './TimeSystem';

/**
 * Message types
 */
export enum MessageType {
  HANGOUT_REQUEST = 'HANGOUT_REQUEST',
  INFO = 'INFO',
  BIRTHDAY = 'BIRTHDAY',
  EVENT = 'EVENT',
}

/**
 * Message structure
 */
export interface Message {
  id: string;
  from: MascotId;
  type: MessageType;
  text: string;
  responses: string[];
  expires: number; // Game time when message expires (day number)
  timestamp: number; // When message was sent (day number)
  read: boolean;
  responded: boolean;
  responseIndex?: number;
}

/**
 * Message generation settings
 */
export const MESSAGE_SETTINGS = {
  MIN_HANGOUT_REQUESTS: 1,
  MAX_HANGOUT_REQUESTS: 3,
  BASE_REQUEST_CHANCE: 0.3, // 30% base chance per mascot
  FRIENDSHIP_BONUS_PER_LEVEL: 0.05, // +5% per friendship level
  MESSAGE_EXPIRY_DAYS: 1, // Messages expire after 1 day
  GENERATION_HOUR: 7, // Messages generate at 7 AM
};

/**
 * MessageSystem - Singleton managing daily messages from mascots
 * Handles hangout requests, birthday reminders, and event announcements
 */
export class MessageSystem extends Phaser.Events.EventEmitter {
  private static instance: MessageSystem | null = null;

  // Message storage
  private messages: Map<string, Message> = new Map();
  private messageHistory: Message[] = [];
  private nextMessageId: number = 1;

  // References
  private friendshipSystem: FriendshipSystem;
  private eventBus: EventBus;

  // State
  private currentDay: number = 0;
  private currentSeason: Season = Season.SPRING;
  private messagesGeneratedToday: boolean = false;

  private constructor() {
    super();
    this.friendshipSystem = FriendshipSystem.getInstance();
    this.eventBus = EventBus.getInstance();
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): MessageSystem {
    if (!MessageSystem.instance) {
      MessageSystem.instance = new MessageSystem();
    }
    return MessageSystem.instance;
  }

  /**
   * Generate daily messages for the morning
   * @param day - Current game day
   * @param season - Current season
   */
  public generateDailyMessages(day: number, season: Season): void {
    // Don't generate twice on same day
    if (this.messagesGeneratedToday && this.currentDay === day) {
      return;
    }

    this.currentDay = day;
    this.currentSeason = season;
    this.messagesGeneratedToday = true;

    // Expire old messages
    this.expireOldMessages();

    // Generate hangout requests
    this.generateHangoutRequests();

    // Check for birthday messages
    this.generateBirthdayMessages(day, season);

    // Emit event
    this.emit('messagesGenerated', { count: this.getUnreadCount() });
    this.eventBus.publish(GameEvent.MESSAGE_RECEIVED, { count: this.getUnreadCount() });
  }

  /**
   * Generate hangout request messages from mascots
   */
  private generateHangoutRequests(): void {
    const eligibleMascots = this.getEligibleMascotsForHangout();
    if (eligibleMascots.length === 0) return;

    // Determine how many requests to generate (1-3)
    const requestCount = Math.min(
      eligibleMascots.length,
      MESSAGE_SETTINGS.MIN_HANGOUT_REQUESTS +
        Math.floor(Math.random() * (MESSAGE_SETTINGS.MAX_HANGOUT_REQUESTS - MESSAGE_SETTINGS.MIN_HANGOUT_REQUESTS + 1))
    );

    // Shuffle and pick mascots
    const shuffled = [...eligibleMascots].sort(() => Math.random() - 0.5);
    const selectedMascots = shuffled.slice(0, requestCount);

    // Generate messages
    for (const mascotId of selectedMascots) {
      const request = getRandomHangoutRequest(mascotId);
      if (request) {
        this.addMessage({
          from: mascotId,
          type: MessageType.HANGOUT_REQUEST,
          text: request.text,
          responses: request.responses,
          expiresInDays: MESSAGE_SETTINGS.MESSAGE_EXPIRY_DAYS,
        });
      }
    }
  }

  /**
   * Get mascots eligible to send hangout requests
   */
  private getEligibleMascotsForHangout(): MascotId[] {
    const eligible: MascotId[] = [];

    for (const mascotId of getAllMascotIds()) {
      const level = this.friendshipSystem.getLevel(mascotId);

      // Must have minimum friendship level
      if (level < HANGOUT_MIN_FRIENDSHIP_LEVEL) continue;

      // Calculate chance based on friendship
      const baseChance = MESSAGE_SETTINGS.BASE_REQUEST_CHANCE;
      const friendshipBonus = (level - HANGOUT_MIN_FRIENDSHIP_LEVEL) * MESSAGE_SETTINGS.FRIENDSHIP_BONUS_PER_LEVEL;
      const totalChance = Math.min(0.8, baseChance + friendshipBonus); // Cap at 80%

      if (Math.random() < totalChance) {
        eligible.push(mascotId);
      }
    }

    return eligible;
  }

  /**
   * Generate birthday reminder messages
   */
  private generateBirthdayMessages(day: number, season: Season): void {
    // Check for birthdays today
    for (const mascotId of getAllMascotIds()) {
      if (isMascotBirthday(mascotId, day, season)) {
        const reminder = getRandomBirthdayReminder(mascotId);
        if (reminder) {
          this.addMessage({
            from: mascotId,
            type: MessageType.BIRTHDAY,
            text: reminder.text,
            responses: reminder.responses,
            expiresInDays: 1,
          });
        }
      }
    }

    // Check for upcoming birthdays (tomorrow)
    const tomorrow = day + 1 > 28 ? 1 : day + 1;
    for (const mascotId of getAllMascotIds()) {
      const birthday = getMascotBirthday(mascotId);
      if (birthday && birthday.day === tomorrow && birthday.season === season) {
        // Send a reminder about tomorrow's birthday
        const mascotName = getMascotName(mascotId);
        this.addMessage({
          from: mascotId,
          type: MessageType.INFO,
          text: `Tomorrow is ${mascotName}'s birthday! Don't forget to visit them!`,
          responses: ['Got it!', 'Thanks for the reminder!'],
          expiresInDays: 1,
        });
      }
    }
  }

  /**
   * Add a new message
   */
  public addMessage(params: {
    from: MascotId;
    type: MessageType;
    text: string;
    responses: string[];
    expiresInDays?: number;
  }): Message {
    const message: Message = {
      id: `msg_${this.nextMessageId++}`,
      from: params.from,
      type: params.type,
      text: params.text,
      responses: params.responses,
      expires: this.currentDay + (params.expiresInDays || MESSAGE_SETTINGS.MESSAGE_EXPIRY_DAYS),
      timestamp: this.currentDay,
      read: false,
      responded: false,
    };

    this.messages.set(message.id, message);

    this.emit('messageAdded', { message });

    return message;
  }

  /**
   * Get all unread messages
   */
  public getUnreadMessages(): Message[] {
    const unread: Message[] = [];
    for (const message of this.messages.values()) {
      if (!message.read && !this.isExpired(message)) {
        unread.push(message);
      }
    }
    return unread.sort((a, b) => b.timestamp - a.timestamp);
  }

  /**
   * Get all active messages (not expired)
   */
  public getActiveMessages(): Message[] {
    const active: Message[] = [];
    for (const message of this.messages.values()) {
      if (!this.isExpired(message)) {
        active.push(message);
      }
    }
    return active.sort((a, b) => b.timestamp - a.timestamp);
  }

  /**
   * Get unread message count
   */
  public getUnreadCount(): number {
    return this.getUnreadMessages().length;
  }

  /**
   * Mark a message as read
   */
  public markAsRead(messageId: string): boolean {
    const message = this.messages.get(messageId);
    if (message && !message.read) {
      message.read = true;
      this.emit('messageRead', { messageId });
      return true;
    }
    return false;
  }

  /**
   * Mark all messages as read
   */
  public markAllAsRead(): void {
    for (const message of this.messages.values()) {
      if (!message.read) {
        message.read = true;
      }
    }
    this.emit('allMessagesRead');
  }

  /**
   * Respond to a message
   * @param messageId - The message ID
   * @param responseIndex - Index of the chosen response
   * @returns Object with success status and any triggered actions
   */
  public respondToMessage(
    messageId: string,
    responseIndex: number
  ): { success: boolean; action?: string; mascotId?: MascotId } {
    const message = this.messages.get(messageId);
    if (!message) {
      return { success: false };
    }

    if (message.responded) {
      return { success: false };
    }

    if (responseIndex < 0 || responseIndex >= message.responses.length) {
      return { success: false };
    }

    message.responded = true;
    message.responseIndex = responseIndex;
    message.read = true;

    // Move to history
    this.messageHistory.push({ ...message });

    // Determine action based on message type and response
    let action: string | undefined;

    if (message.type === MessageType.HANGOUT_REQUEST) {
      // First response is typically "accept"
      if (responseIndex === 0) {
        action = 'accept_hangout';
        this.emit('hangoutAccepted', { mascotId: message.from });
      } else {
        action = 'decline_hangout';
        this.emit('hangoutDeclined', { mascotId: message.from });
      }
    }

    this.emit('messageResponded', {
      messageId,
      responseIndex,
      response: message.responses[responseIndex],
      action,
    });

    return { success: true, action, mascotId: message.from };
  }

  /**
   * Get a specific message by ID
   */
  public getMessage(messageId: string): Message | undefined {
    return this.messages.get(messageId);
  }

  /**
   * Get message history
   */
  public getMessageHistory(): Message[] {
    return [...this.messageHistory].sort((a, b) => b.timestamp - a.timestamp);
  }

  /**
   * Check if a message is expired
   */
  private isExpired(message: Message): boolean {
    return message.expires <= this.currentDay;
  }

  /**
   * Expire old messages
   */
  private expireOldMessages(): void {
    const expired: string[] = [];

    for (const [id, message] of this.messages) {
      if (this.isExpired(message)) {
        expired.push(id);
        // Archive to history if not responded
        if (!message.responded) {
          this.messageHistory.push({ ...message });
        }
      }
    }

    for (const id of expired) {
      this.messages.delete(id);
    }

    if (expired.length > 0) {
      this.emit('messagesExpired', { count: expired.length });
    }
  }

  /**
   * Update current day (called when day changes)
   */
  public setCurrentDay(day: number, season: Season): void {
    if (day !== this.currentDay) {
      this.currentDay = day;
      this.currentSeason = season;
      this.messagesGeneratedToday = false;
    }
  }

  /**
   * Reset messages generated flag (for testing or new day)
   */
  public resetDailyGeneration(): void {
    this.messagesGeneratedToday = false;
  }

  /**
   * Check if messages have been generated today
   */
  public hasGeneratedToday(): boolean {
    return this.messagesGeneratedToday;
  }

  /**
   * Serialize message system state for saving
   */
  public serialize(): {
    messages: Message[];
    messageHistory: Message[];
    nextMessageId: number;
    currentDay: number;
    currentSeason: Season;
    messagesGeneratedToday: boolean;
  } {
    return {
      messages: Array.from(this.messages.values()),
      messageHistory: [...this.messageHistory],
      nextMessageId: this.nextMessageId,
      currentDay: this.currentDay,
      currentSeason: this.currentSeason,
      messagesGeneratedToday: this.messagesGeneratedToday,
    };
  }

  /**
   * Deserialize message system state from save
   */
  public deserialize(data: {
    messages?: Message[];
    messageHistory?: Message[];
    nextMessageId?: number;
    currentDay?: number;
    currentSeason?: Season;
    messagesGeneratedToday?: boolean;
  }): void {
    if (data.messages) {
      this.messages.clear();
      for (const message of data.messages) {
        this.messages.set(message.id, message);
      }
    }

    if (data.messageHistory) {
      this.messageHistory = [...data.messageHistory];
    }

    if (data.nextMessageId !== undefined) {
      this.nextMessageId = data.nextMessageId;
    }

    if (data.currentDay !== undefined) {
      this.currentDay = data.currentDay;
    }

    if (data.currentSeason !== undefined) {
      this.currentSeason = data.currentSeason;
    }

    if (data.messagesGeneratedToday !== undefined) {
      this.messagesGeneratedToday = data.messagesGeneratedToday;
    }
  }

  /**
   * Reset message system (for new game)
   */
  public reset(): void {
    this.messages.clear();
    this.messageHistory = [];
    this.nextMessageId = 1;
    this.currentDay = 0;
    this.messagesGeneratedToday = false;
  }

  /**
   * Reset singleton (for testing)
   */
  public static reset(): void {
    if (MessageSystem.instance) {
      MessageSystem.instance.removeAllListeners();
      MessageSystem.instance = null;
    }
  }

  /**
   * Destroy the message system
   */
  public destroy(): void {
    this.removeAllListeners();
    this.messages.clear();
    this.messageHistory = [];
    MessageSystem.instance = null;
  }
}
