import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  MessageSystem,
  MessageType,
  Message,
  MESSAGE_SETTINGS,
} from '../../systems/MessageSystem';
import { FriendshipSystem } from '../../systems/FriendshipSystem';
import { EventBus } from '../../systems/EventBus';
import { MascotId } from '../../data/mascots';
import { Season } from '../../systems/TimeSystem';

describe('MessageSystem', () => {
  beforeEach(() => {
    // Reset singletons before each test
    MessageSystem.reset();
    FriendshipSystem.reset();
    EventBus.reset();
  });

  describe('singleton pattern', () => {
    it('should return the same instance', () => {
      const instance1 = MessageSystem.getInstance();
      const instance2 = MessageSystem.getInstance();
      expect(instance1).toBe(instance2);
    });

    it('should create a new instance after reset', () => {
      const instance1 = MessageSystem.getInstance();
      MessageSystem.reset();
      const instance2 = MessageSystem.getInstance();
      expect(instance1).not.toBe(instance2);
    });
  });

  describe('addMessage', () => {
    it('should add a message to the system', () => {
      const messageSystem = MessageSystem.getInstance();

      const message = messageSystem.addMessage({
        from: MascotId.CATBBI,
        type: MessageType.INFO,
        text: 'Hello!',
        responses: ['Hi!', 'Bye!'],
      });

      expect(message).toBeDefined();
      expect(message.id).toMatch(/^msg_/);
      expect(message.from).toBe(MascotId.CATBBI);
      expect(message.type).toBe(MessageType.INFO);
      expect(message.text).toBe('Hello!');
      expect(message.responses).toEqual(['Hi!', 'Bye!']);
      expect(message.read).toBe(false);
      expect(message.responded).toBe(false);
    });

    it('should emit messageAdded event', () => {
      const messageSystem = MessageSystem.getInstance();
      const callback = vi.fn();
      messageSystem.on('messageAdded', callback);

      messageSystem.addMessage({
        from: MascotId.CATBBI,
        type: MessageType.INFO,
        text: 'Hello!',
        responses: ['Hi!'],
      });

      expect(callback).toHaveBeenCalled();
    });

    it('should set expiration based on expiresInDays parameter', () => {
      const messageSystem = MessageSystem.getInstance();
      messageSystem.setCurrentDay(5, Season.SPRING);

      const message = messageSystem.addMessage({
        from: MascotId.CATBBI,
        type: MessageType.INFO,
        text: 'Test',
        responses: ['OK'],
        expiresInDays: 3,
      });

      expect(message.expires).toBe(8); // 5 + 3
    });
  });

  describe('getMessage', () => {
    it('should return a message by ID', () => {
      const messageSystem = MessageSystem.getInstance();

      const addedMessage = messageSystem.addMessage({
        from: MascotId.DALRING,
        type: MessageType.HANGOUT_REQUEST,
        text: 'Hang out?',
        responses: ['Yes!', 'No'],
      });

      const retrieved = messageSystem.getMessage(addedMessage.id);
      expect(retrieved).toEqual(addedMessage);
    });

    it('should return undefined for non-existent ID', () => {
      const messageSystem = MessageSystem.getInstance();
      const result = messageSystem.getMessage('non_existent');
      expect(result).toBeUndefined();
    });
  });

  describe('getUnreadMessages', () => {
    it('should return only unread messages', () => {
      const messageSystem = MessageSystem.getInstance();

      const msg1 = messageSystem.addMessage({
        from: MascotId.CATBBI,
        type: MessageType.INFO,
        text: 'Message 1',
        responses: ['OK'],
      });

      messageSystem.addMessage({
        from: MascotId.DALRING,
        type: MessageType.INFO,
        text: 'Message 2',
        responses: ['OK'],
      });

      // Mark first message as read
      messageSystem.markAsRead(msg1.id);

      const unread = messageSystem.getUnreadMessages();
      expect(unread.length).toBe(1);
      expect(unread[0].from).toBe(MascotId.DALRING);
    });

    it('should return empty array when all messages read', () => {
      const messageSystem = MessageSystem.getInstance();

      const msg = messageSystem.addMessage({
        from: MascotId.CATBBI,
        type: MessageType.INFO,
        text: 'Message',
        responses: ['OK'],
      });

      messageSystem.markAsRead(msg.id);

      expect(messageSystem.getUnreadMessages()).toEqual([]);
    });
  });

  describe('getActiveMessages', () => {
    it('should return non-expired messages', () => {
      const messageSystem = MessageSystem.getInstance();
      messageSystem.setCurrentDay(1, Season.SPRING);

      messageSystem.addMessage({
        from: MascotId.CATBBI,
        type: MessageType.INFO,
        text: 'Active message',
        responses: ['OK'],
        expiresInDays: 5,
      });

      const active = messageSystem.getActiveMessages();
      expect(active.length).toBe(1);
    });
  });

  describe('getUnreadCount', () => {
    it('should return correct count of unread messages', () => {
      const messageSystem = MessageSystem.getInstance();

      messageSystem.addMessage({
        from: MascotId.CATBBI,
        type: MessageType.INFO,
        text: 'Msg 1',
        responses: ['OK'],
      });

      messageSystem.addMessage({
        from: MascotId.DALRING,
        type: MessageType.INFO,
        text: 'Msg 2',
        responses: ['OK'],
      });

      expect(messageSystem.getUnreadCount()).toBe(2);
    });

    it('should return 0 when no unread messages', () => {
      const messageSystem = MessageSystem.getInstance();
      expect(messageSystem.getUnreadCount()).toBe(0);
    });
  });

  describe('markAsRead', () => {
    it('should mark a message as read', () => {
      const messageSystem = MessageSystem.getInstance();

      const msg = messageSystem.addMessage({
        from: MascotId.CATBBI,
        type: MessageType.INFO,
        text: 'Test',
        responses: ['OK'],
      });

      expect(msg.read).toBe(false);

      const result = messageSystem.markAsRead(msg.id);
      expect(result).toBe(true);

      const updated = messageSystem.getMessage(msg.id);
      expect(updated?.read).toBe(true);
    });

    it('should emit messageRead event', () => {
      const messageSystem = MessageSystem.getInstance();
      const callback = vi.fn();
      messageSystem.on('messageRead', callback);

      const msg = messageSystem.addMessage({
        from: MascotId.CATBBI,
        type: MessageType.INFO,
        text: 'Test',
        responses: ['OK'],
      });

      messageSystem.markAsRead(msg.id);
      expect(callback).toHaveBeenCalledWith({ messageId: msg.id });
    });

    it('should return false for non-existent message', () => {
      const messageSystem = MessageSystem.getInstance();
      const result = messageSystem.markAsRead('non_existent');
      expect(result).toBe(false);
    });

    it('should return false if already read', () => {
      const messageSystem = MessageSystem.getInstance();

      const msg = messageSystem.addMessage({
        from: MascotId.CATBBI,
        type: MessageType.INFO,
        text: 'Test',
        responses: ['OK'],
      });

      messageSystem.markAsRead(msg.id);
      const result = messageSystem.markAsRead(msg.id);
      expect(result).toBe(false);
    });
  });

  describe('markAllAsRead', () => {
    it('should mark all messages as read', () => {
      const messageSystem = MessageSystem.getInstance();

      messageSystem.addMessage({
        from: MascotId.CATBBI,
        type: MessageType.INFO,
        text: 'Msg 1',
        responses: ['OK'],
      });

      messageSystem.addMessage({
        from: MascotId.DALRING,
        type: MessageType.INFO,
        text: 'Msg 2',
        responses: ['OK'],
      });

      expect(messageSystem.getUnreadCount()).toBe(2);

      messageSystem.markAllAsRead();

      expect(messageSystem.getUnreadCount()).toBe(0);
    });

    it('should emit allMessagesRead event', () => {
      const messageSystem = MessageSystem.getInstance();
      const callback = vi.fn();
      messageSystem.on('allMessagesRead', callback);

      messageSystem.addMessage({
        from: MascotId.CATBBI,
        type: MessageType.INFO,
        text: 'Test',
        responses: ['OK'],
      });

      messageSystem.markAllAsRead();
      expect(callback).toHaveBeenCalled();
    });
  });

  describe('respondToMessage', () => {
    it('should respond to a message successfully', () => {
      const messageSystem = MessageSystem.getInstance();

      const msg = messageSystem.addMessage({
        from: MascotId.CATBBI,
        type: MessageType.INFO,
        text: 'Question?',
        responses: ['Yes', 'No'],
      });

      const result = messageSystem.respondToMessage(msg.id, 0);

      expect(result.success).toBe(true);
      expect(result.mascotId).toBe(MascotId.CATBBI);
    });

    it('should set responded flag and response index', () => {
      const messageSystem = MessageSystem.getInstance();

      const msg = messageSystem.addMessage({
        from: MascotId.CATBBI,
        type: MessageType.INFO,
        text: 'Question?',
        responses: ['Yes', 'No'],
      });

      messageSystem.respondToMessage(msg.id, 1);

      const updated = messageSystem.getMessage(msg.id);
      expect(updated?.responded).toBe(true);
      expect(updated?.responseIndex).toBe(1);
    });

    it('should mark message as read when responding', () => {
      const messageSystem = MessageSystem.getInstance();

      const msg = messageSystem.addMessage({
        from: MascotId.CATBBI,
        type: MessageType.INFO,
        text: 'Question?',
        responses: ['Yes', 'No'],
      });

      messageSystem.respondToMessage(msg.id, 0);

      const updated = messageSystem.getMessage(msg.id);
      expect(updated?.read).toBe(true);
    });

    it('should return accept_hangout action for hangout request acceptance', () => {
      const messageSystem = MessageSystem.getInstance();

      const msg = messageSystem.addMessage({
        from: MascotId.CATBBI,
        type: MessageType.HANGOUT_REQUEST,
        text: 'Hang out?',
        responses: ['Sure!', 'Not now'],
      });

      const result = messageSystem.respondToMessage(msg.id, 0);

      expect(result.action).toBe('accept_hangout');
    });

    it('should return decline_hangout action for hangout request decline', () => {
      const messageSystem = MessageSystem.getInstance();

      const msg = messageSystem.addMessage({
        from: MascotId.CATBBI,
        type: MessageType.HANGOUT_REQUEST,
        text: 'Hang out?',
        responses: ['Sure!', 'Not now'],
      });

      const result = messageSystem.respondToMessage(msg.id, 1);

      expect(result.action).toBe('decline_hangout');
    });

    it('should emit hangoutAccepted event when accepting', () => {
      const messageSystem = MessageSystem.getInstance();
      const callback = vi.fn();
      messageSystem.on('hangoutAccepted', callback);

      const msg = messageSystem.addMessage({
        from: MascotId.CATBBI,
        type: MessageType.HANGOUT_REQUEST,
        text: 'Hang out?',
        responses: ['Sure!', 'Not now'],
      });

      messageSystem.respondToMessage(msg.id, 0);

      expect(callback).toHaveBeenCalledWith({ mascotId: MascotId.CATBBI });
    });

    it('should return failure for non-existent message', () => {
      const messageSystem = MessageSystem.getInstance();
      const result = messageSystem.respondToMessage('non_existent', 0);
      expect(result.success).toBe(false);
    });

    it('should return failure if already responded', () => {
      const messageSystem = MessageSystem.getInstance();

      const msg = messageSystem.addMessage({
        from: MascotId.CATBBI,
        type: MessageType.INFO,
        text: 'Test',
        responses: ['OK'],
      });

      messageSystem.respondToMessage(msg.id, 0);
      const result = messageSystem.respondToMessage(msg.id, 0);

      expect(result.success).toBe(false);
    });

    it('should return failure for invalid response index', () => {
      const messageSystem = MessageSystem.getInstance();

      const msg = messageSystem.addMessage({
        from: MascotId.CATBBI,
        type: MessageType.INFO,
        text: 'Test',
        responses: ['OK'],
      });

      const result = messageSystem.respondToMessage(msg.id, 5);
      expect(result.success).toBe(false);
    });
  });

  describe('getMessageHistory', () => {
    it('should include responded messages in history', () => {
      const messageSystem = MessageSystem.getInstance();

      const msg = messageSystem.addMessage({
        from: MascotId.CATBBI,
        type: MessageType.INFO,
        text: 'Test',
        responses: ['OK'],
      });

      messageSystem.respondToMessage(msg.id, 0);

      const history = messageSystem.getMessageHistory();
      expect(history.length).toBe(1);
      expect(history[0].text).toBe('Test');
    });
  });

  describe('setCurrentDay', () => {
    it('should update current day and season', () => {
      const messageSystem = MessageSystem.getInstance();
      messageSystem.setCurrentDay(15, Season.SUMMER);

      // The internal state is updated - verify through message expiration behavior
      const msg = messageSystem.addMessage({
        from: MascotId.CATBBI,
        type: MessageType.INFO,
        text: 'Test',
        responses: ['OK'],
        expiresInDays: 1,
      });

      expect(msg.timestamp).toBe(15);
      expect(msg.expires).toBe(16);
    });

    it('should reset daily generation flag on new day', () => {
      const messageSystem = MessageSystem.getInstance();
      messageSystem.setCurrentDay(1, Season.SPRING);

      // Simulate generation
      messageSystem.generateDailyMessages(1, Season.SPRING);
      expect(messageSystem.hasGeneratedToday()).toBe(true);

      // New day
      messageSystem.setCurrentDay(2, Season.SPRING);
      expect(messageSystem.hasGeneratedToday()).toBe(false);
    });
  });

  describe('resetDailyGeneration', () => {
    it('should reset the daily generation flag', () => {
      const messageSystem = MessageSystem.getInstance();
      messageSystem.setCurrentDay(1, Season.SPRING);
      messageSystem.generateDailyMessages(1, Season.SPRING);

      expect(messageSystem.hasGeneratedToday()).toBe(true);

      messageSystem.resetDailyGeneration();

      expect(messageSystem.hasGeneratedToday()).toBe(false);
    });
  });

  describe('generateDailyMessages', () => {
    it('should not generate twice on same day', () => {
      const messageSystem = MessageSystem.getInstance();
      const friendshipSystem = FriendshipSystem.getInstance();

      // Add friendship to make mascots eligible
      friendshipSystem.addPoints(MascotId.CATBBI, 500, 'other');

      messageSystem.generateDailyMessages(1, Season.SPRING);
      const firstCount = messageSystem.getActiveMessages().length;

      // Try to generate again
      messageSystem.generateDailyMessages(1, Season.SPRING);
      const secondCount = messageSystem.getActiveMessages().length;

      expect(secondCount).toBe(firstCount);
    });

    it('should emit messagesGenerated event', () => {
      const messageSystem = MessageSystem.getInstance();
      const callback = vi.fn();
      messageSystem.on('messagesGenerated', callback);

      messageSystem.generateDailyMessages(1, Season.SPRING);

      expect(callback).toHaveBeenCalled();
    });
  });

  describe('serialization', () => {
    it('should serialize message system state', () => {
      const messageSystem = MessageSystem.getInstance();
      messageSystem.setCurrentDay(5, Season.SUMMER);

      messageSystem.addMessage({
        from: MascotId.CATBBI,
        type: MessageType.INFO,
        text: 'Test',
        responses: ['OK'],
      });

      const serialized = messageSystem.serialize();

      expect(serialized.messages.length).toBe(1);
      expect(serialized.currentDay).toBe(5);
      expect(serialized.currentSeason).toBe(Season.SUMMER);
    });

    it('should deserialize message system state', () => {
      const messageSystem = MessageSystem.getInstance();

      const data = {
        messages: [
          {
            id: 'msg_100',
            from: MascotId.DALRING,
            type: MessageType.HANGOUT_REQUEST,
            text: 'Saved message',
            responses: ['Yes', 'No'],
            expires: 10,
            timestamp: 5,
            read: false,
            responded: false,
          } as Message,
        ],
        messageHistory: [],
        nextMessageId: 101,
        currentDay: 5,
        currentSeason: Season.AUTUMN,
        messagesGeneratedToday: true,
      };

      messageSystem.deserialize(data);

      const msg = messageSystem.getMessage('msg_100');
      expect(msg).toBeDefined();
      expect(msg?.from).toBe(MascotId.DALRING);
      expect(messageSystem.hasGeneratedToday()).toBe(true);
    });
  });

  describe('reset', () => {
    it('should reset all message system state', () => {
      const messageSystem = MessageSystem.getInstance();

      messageSystem.addMessage({
        from: MascotId.CATBBI,
        type: MessageType.INFO,
        text: 'Test',
        responses: ['OK'],
      });

      messageSystem.reset();

      expect(messageSystem.getActiveMessages()).toEqual([]);
      expect(messageSystem.getUnreadCount()).toBe(0);
    });
  });

  describe('MESSAGE_SETTINGS', () => {
    it('should have correct default values', () => {
      expect(MESSAGE_SETTINGS.MIN_HANGOUT_REQUESTS).toBe(1);
      expect(MESSAGE_SETTINGS.MAX_HANGOUT_REQUESTS).toBe(3);
      expect(MESSAGE_SETTINGS.BASE_REQUEST_CHANCE).toBe(0.3);
      expect(MESSAGE_SETTINGS.MESSAGE_EXPIRY_DAYS).toBe(1);
      expect(MESSAGE_SETTINGS.GENERATION_HOUR).toBe(7);
    });
  });

  describe('MessageType enum', () => {
    it('should have all required message types', () => {
      expect(MessageType.HANGOUT_REQUEST).toBe('HANGOUT_REQUEST');
      expect(MessageType.INFO).toBe('INFO');
      expect(MessageType.BIRTHDAY).toBe('BIRTHDAY');
      expect(MessageType.EVENT).toBe('EVENT');
    });
  });
});
