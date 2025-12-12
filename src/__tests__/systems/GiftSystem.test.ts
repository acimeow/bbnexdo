import { describe, it, expect, beforeEach, vi } from 'vitest';
import { GiftSystem } from '../../systems/GiftSystem';
import { FriendshipSystem } from '../../systems/FriendshipSystem';
import { InventorySystem } from '../../systems/InventorySystem';
import { EventBus } from '../../systems/EventBus';
import { MapManager } from '../../systems/MapManager';
import { MascotId, GiftPreference } from '../../data/mascots';

describe('GiftSystem', () => {
  beforeEach(() => {
    // Reset all singletons
    GiftSystem.reset();
    FriendshipSystem.reset();
    InventorySystem.reset();
    EventBus.reset();
    MapManager.reset();
  });

  describe('singleton pattern', () => {
    it('should return the same instance', () => {
      const instance1 = GiftSystem.getInstance();
      const instance2 = GiftSystem.getInstance();
      expect(instance1).toBe(instance2);
    });

    it('should create new instance after reset', () => {
      const instance1 = GiftSystem.getInstance();
      GiftSystem.reset();
      const instance2 = GiftSystem.getInstance();
      expect(instance1).not.toBe(instance2);
    });
  });

  describe('giveGift', () => {
    it('should give a loved gift successfully', () => {
      const giftSystem = GiftSystem.getInstance();
      const inventory = InventorySystem.getInstance();

      // Add a loved item for Catbbi (cleaning_tools)
      inventory.addItem('cleaning_tools', 1);

      const result = giftSystem.giveGift(MascotId.CATBBI, 'cleaning_tools');

      expect(result.success).toBe(true);
      expect(result.preference).toBe(GiftPreference.LOVED);
      expect(result.pointsAwarded).toBe(80);
      expect(result.alreadyGifted).toBe(false);
      expect(result.itemNotFound).toBe(false);
    });

    it('should give a liked gift successfully', () => {
      const giftSystem = GiftSystem.getInstance();
      const inventory = InventorySystem.getInstance();

      // Add a liked item for Catbbi (tidy_decoration)
      inventory.addItem('tidy_decoration', 1);

      const result = giftSystem.giveGift(MascotId.CATBBI, 'tidy_decoration');

      expect(result.success).toBe(true);
      expect(result.preference).toBe(GiftPreference.LIKED);
      expect(result.pointsAwarded).toBe(40);
    });

    it('should give a neutral gift successfully', () => {
      const giftSystem = GiftSystem.getInstance();
      const inventory = InventorySystem.getInstance();

      // Add a random item (neutral)
      inventory.addItem('random_item', 1);

      const result = giftSystem.giveGift(MascotId.CATBBI, 'random_item');

      expect(result.success).toBe(true);
      expect(result.preference).toBe(GiftPreference.NEUTRAL);
      expect(result.pointsAwarded).toBe(20);
    });

    it('should give a hated gift with negative points', () => {
      const giftSystem = GiftSystem.getInstance();
      const inventory = InventorySystem.getInstance();
      const friendshipSystem = FriendshipSystem.getInstance();

      // Add points first so we can lose some
      friendshipSystem.addPoints(MascotId.CATBBI, 50, 'other');

      // Add a hated item for Catbbi (trash)
      inventory.addItem('trash', 1);

      const result = giftSystem.giveGift(MascotId.CATBBI, 'trash');

      expect(result.success).toBe(true);
      expect(result.preference).toBe(GiftPreference.HATED);
      expect(result.pointsAwarded).toBe(-40);
    });

    it('should fail if item not in inventory', () => {
      const giftSystem = GiftSystem.getInstance();

      const result = giftSystem.giveGift(MascotId.CATBBI, 'nonexistent_item');

      expect(result.success).toBe(false);
      expect(result.itemNotFound).toBe(true);
      expect(result.response.text).toContain("don't have");
    });

    it('should fail if already gave gift today', () => {
      const giftSystem = GiftSystem.getInstance();
      const inventory = InventorySystem.getInstance();

      inventory.addItem('item1', 2);

      // First gift should succeed
      const result1 = giftSystem.giveGift(MascotId.CATBBI, 'item1');
      expect(result1.success).toBe(true);

      // Second gift should fail
      const result2 = giftSystem.giveGift(MascotId.CATBBI, 'item1');
      expect(result2.success).toBe(false);
      expect(result2.alreadyGifted).toBe(true);
    });

    it('should consume item from inventory', () => {
      const giftSystem = GiftSystem.getInstance();
      const inventory = InventorySystem.getInstance();

      inventory.addItem('test_item', 3);

      giftSystem.giveGift(MascotId.CATBBI, 'test_item');

      expect(inventory.getItemQuantity('test_item')).toBe(2);
    });

    it('should emit giftGiven event', () => {
      const giftSystem = GiftSystem.getInstance();
      const inventory = InventorySystem.getInstance();
      const callback = vi.fn();

      giftSystem.on('giftGiven', callback);
      inventory.addItem('gift_item', 1);

      giftSystem.giveGift(MascotId.DALRING, 'gift_item');

      expect(callback).toHaveBeenCalled();
      expect(callback.mock.calls[0][0].mascotId).toBe(MascotId.DALRING);
      expect(callback.mock.calls[0][0].itemId).toBe('gift_item');
    });

    it('should return appropriate response text', () => {
      const giftSystem = GiftSystem.getInstance();
      const inventory = InventorySystem.getInstance();

      inventory.addItem('cleaning_tools', 1);

      const result = giftSystem.giveGift(MascotId.CATBBI, 'cleaning_tools');

      expect(result.response.text).toContain('exactly what I needed');
      expect(result.response.emote).toBe('love');
    });
  });

  describe('canGiveGift', () => {
    it('should return true if not given gift today', () => {
      const giftSystem = GiftSystem.getInstance();
      expect(giftSystem.canGiveGift(MascotId.CATBBI)).toBe(true);
    });

    it('should return false after giving gift', () => {
      const giftSystem = GiftSystem.getInstance();
      const inventory = InventorySystem.getInstance();

      inventory.addItem('item', 1);
      giftSystem.giveGift(MascotId.CATBBI, 'item');

      expect(giftSystem.canGiveGift(MascotId.CATBBI)).toBe(false);
    });

    it('should return true for different mascot after giving to another', () => {
      const giftSystem = GiftSystem.getInstance();
      const inventory = InventorySystem.getInstance();

      inventory.addItem('item', 1);
      giftSystem.giveGift(MascotId.CATBBI, 'item');

      expect(giftSystem.canGiveGift(MascotId.DALRING)).toBe(true);
    });
  });

  describe('previewGiftPreference', () => {
    it('should preview loved gift preference', () => {
      const giftSystem = GiftSystem.getInstance();

      const preference = giftSystem.previewGiftPreference(
        MascotId.DALRING,
        'donut'
      );

      expect(preference).toBe(GiftPreference.LOVED);
    });

    it('should preview hated gift preference', () => {
      const giftSystem = GiftSystem.getInstance();

      const preference = giftSystem.previewGiftPreference(
        MascotId.CATBBI,
        'trash'
      );

      expect(preference).toBe(GiftPreference.HATED);
    });

    it('should preview neutral gift preference for unknown items', () => {
      const giftSystem = GiftSystem.getInstance();

      const preference = giftSystem.previewGiftPreference(
        MascotId.CATBBI,
        'random_unknown_item'
      );

      expect(preference).toBe(GiftPreference.NEUTRAL);
    });
  });

  describe('getGiftableItems', () => {
    it('should return list of giftable items', () => {
      const giftSystem = GiftSystem.getInstance();
      const inventory = InventorySystem.getInstance();

      // Add some giftable items first
      inventory.addItem('test_gift', 3);
      inventory.addItem('another_gift', 1);

      const items = giftSystem.getGiftableItems();

      expect(items.length).toBeGreaterThan(0);
      expect(items[0]).toHaveProperty('itemId');
      expect(items[0]).toHaveProperty('quantity');
      expect(items[0]).toHaveProperty('name');
    });
  });

  describe('hasGiftableItems', () => {
    it('should return true when inventory has giftable items', () => {
      const giftSystem = GiftSystem.getInstance();
      const inventory = InventorySystem.getInstance();

      // Add a giftable item first
      inventory.addItem('test_gift', 1);

      expect(giftSystem.hasGiftableItems()).toBe(true);
    });

    it('should return false when inventory is empty', () => {
      const giftSystem = GiftSystem.getInstance();
      const inventory = InventorySystem.getInstance();

      inventory.clear();

      expect(giftSystem.hasGiftableItems()).toBe(false);
    });
  });

  describe('gift preference integration', () => {
    it('should correctly identify Dalring loved gift (donut)', () => {
      const giftSystem = GiftSystem.getInstance();
      const inventory = InventorySystem.getInstance();

      // Add donut to inventory first - Dalring loves donuts
      inventory.addItem('donut', 1);

      const result = giftSystem.giveGift(MascotId.DALRING, 'donut');

      expect(result.success).toBe(true);
      expect(result.preference).toBe(GiftPreference.LOVED);
      expect(result.response.text).toContain('hugs donut');
    });

    it('should correctly identify Samhani loved gift (weird_item)', () => {
      const giftSystem = GiftSystem.getInstance();
      const inventory = InventorySystem.getInstance();

      // Add weird_item to inventory first - Samhani loves weird items
      inventory.addItem('weird_item', 1);

      const result = giftSystem.giveGift(MascotId.SAMHANI, 'weird_item');

      expect(result.success).toBe(true);
      expect(result.preference).toBe(GiftPreference.LOVED);
      expect(result.response.text).toContain('SPARKLE');
    });
  });

  describe('friendship integration', () => {
    it('should add friendship points to FriendshipSystem', () => {
      const giftSystem = GiftSystem.getInstance();
      const friendshipSystem = FriendshipSystem.getInstance();
      const inventory = InventorySystem.getInstance();

      const initialPoints = friendshipSystem.getPoints(MascotId.CATBBI);
      inventory.addItem('item', 1);

      giftSystem.giveGift(MascotId.CATBBI, 'item');

      expect(friendshipSystem.getPoints(MascotId.CATBBI)).toBeGreaterThan(
        initialPoints
      );
    });

    it('should mark daily gift as given in FriendshipSystem', () => {
      const giftSystem = GiftSystem.getInstance();
      const friendshipSystem = FriendshipSystem.getInstance();
      const inventory = InventorySystem.getInstance();

      inventory.addItem('item', 1);

      giftSystem.giveGift(MascotId.CATBBI, 'item');

      expect(friendshipSystem.hasGivenGiftToday(MascotId.CATBBI)).toBe(true);
    });
  });
});
