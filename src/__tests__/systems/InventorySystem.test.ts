import { describe, it, expect, beforeEach, vi } from 'vitest';
import { InventorySystem } from '../../systems/InventorySystem';

describe('InventorySystem', () => {
  beforeEach(() => {
    InventorySystem.reset();
  });

  describe('singleton pattern', () => {
    it('should return the same instance', () => {
      const instance1 = InventorySystem.getInstance();
      const instance2 = InventorySystem.getInstance();
      expect(instance1).toBe(instance2);
    });

    it('should create new instance after reset', () => {
      const instance1 = InventorySystem.getInstance();
      InventorySystem.reset();
      const instance2 = InventorySystem.getInstance();
      expect(instance1).not.toBe(instance2);
    });
  });

  describe('initialization', () => {
    it('should have starting items', () => {
      const inventory = InventorySystem.getInstance();
      expect(inventory.hasItem('donut')).toBe(true);
      expect(inventory.hasItem('fish')).toBe(true);
      expect(inventory.hasItem('cleaning_tools')).toBe(true);
    });

    it('should have correct starting quantities', () => {
      const inventory = InventorySystem.getInstance();
      expect(inventory.getItemQuantity('donut')).toBe(5);
      expect(inventory.getItemQuantity('fish')).toBe(3);
    });
  });

  describe('addItem', () => {
    it('should add new item to inventory', () => {
      const inventory = InventorySystem.getInstance();
      const result = inventory.addItem('new_item', 3);
      expect(result).toBe(true);
      expect(inventory.hasItem('new_item')).toBe(true);
      expect(inventory.getItemQuantity('new_item')).toBe(3);
    });

    it('should stack with existing items (unknown items default to stackable)', () => {
      const inventory = InventorySystem.getInstance();
      // Items without definitions in ITEMS default to stackable
      const initialQty = inventory.getItemQuantity('donut');
      expect(initialQty).toBe(5); // Starting items

      inventory.addItem('donut', 2);

      // Unknown items default to stackable with max 999
      expect(inventory.getItemQuantity('donut')).toBe(initialQty + 2);
    });

    it('should return false for zero or negative quantity', () => {
      const inventory = InventorySystem.getInstance();
      expect(inventory.addItem('item', 0)).toBe(false);
      expect(inventory.addItem('item', -1)).toBe(false);
    });

    it('should emit itemAdded event', () => {
      const inventory = InventorySystem.getInstance();
      const callback = vi.fn();
      inventory.on('itemAdded', callback);

      inventory.addItem('new_item', 5);

      expect(callback).toHaveBeenCalledWith({ itemId: 'new_item', quantity: 5 });
    });

    it('should emit inventoryChanged event', () => {
      const inventory = InventorySystem.getInstance();
      const callback = vi.fn();
      inventory.on('inventoryChanged', callback);

      inventory.addItem('new_item', 1);

      expect(callback).toHaveBeenCalled();
    });
  });

  describe('removeItem', () => {
    it('should remove items from inventory', () => {
      const inventory = InventorySystem.getInstance();
      const initialQty = inventory.getItemQuantity('donut');
      const result = inventory.removeItem('donut', 2);
      expect(result).toBe(true);
      expect(inventory.getItemQuantity('donut')).toBe(initialQty - 2);
    });

    it('should remove slot when quantity reaches zero', () => {
      const inventory = InventorySystem.getInstance();
      inventory.addItem('test_item', 1);
      inventory.removeItem('test_item', 1);
      expect(inventory.hasItem('test_item')).toBe(false);
    });

    it('should return false when item not in inventory', () => {
      const inventory = InventorySystem.getInstance();
      const result = inventory.removeItem('nonexistent_item', 1);
      expect(result).toBe(false);
    });

    it('should return false when removing more than available', () => {
      const inventory = InventorySystem.getInstance();
      inventory.addItem('limited_item', 2);
      const result = inventory.removeItem('limited_item', 5);
      expect(result).toBe(false);
      expect(inventory.getItemQuantity('limited_item')).toBe(2);
    });

    it('should return false for zero or negative quantity', () => {
      const inventory = InventorySystem.getInstance();
      expect(inventory.removeItem('donut', 0)).toBe(false);
      expect(inventory.removeItem('donut', -1)).toBe(false);
    });

    it('should emit itemRemoved event', () => {
      const inventory = InventorySystem.getInstance();
      const callback = vi.fn();
      inventory.on('itemRemoved', callback);

      inventory.removeItem('donut', 1);

      expect(callback).toHaveBeenCalledWith({ itemId: 'donut', quantity: 1 });
    });
  });

  describe('hasItem', () => {
    it('should return true for items in inventory', () => {
      const inventory = InventorySystem.getInstance();
      expect(inventory.hasItem('donut')).toBe(true);
    });

    it('should return false for items not in inventory', () => {
      const inventory = InventorySystem.getInstance();
      expect(inventory.hasItem('nonexistent')).toBe(false);
    });

    it('should check quantity when specified', () => {
      const inventory = InventorySystem.getInstance();
      expect(inventory.hasItem('donut', 3)).toBe(true);
      expect(inventory.hasItem('donut', 100)).toBe(false);
    });
  });

  describe('getItemQuantity', () => {
    it('should return correct quantity', () => {
      const inventory = InventorySystem.getInstance();
      expect(inventory.getItemQuantity('donut')).toBe(5);
    });

    it('should return 0 for items not in inventory', () => {
      const inventory = InventorySystem.getInstance();
      expect(inventory.getItemQuantity('nonexistent')).toBe(0);
    });
  });

  describe('getAllSlots', () => {
    it('should return all inventory slots', () => {
      const inventory = InventorySystem.getInstance();
      const slots = inventory.getAllSlots();
      expect(slots.length).toBeGreaterThan(0);
      expect(slots.some(s => s.itemId === 'donut')).toBe(true);
    });
  });

  describe('getGiftableItems', () => {
    it('should return items that can be gifted', () => {
      const inventory = InventorySystem.getInstance();
      const giftable = inventory.getGiftableItems();
      expect(giftable.length).toBeGreaterThan(0);
    });

    it('should exclude tools from giftable items', () => {
      const inventory = InventorySystem.getInstance();
      inventory.addItem('tool_hoe', 1);
      const giftable = inventory.getGiftableItems();
      expect(giftable.some(s => s.itemId === 'tool_hoe')).toBe(false);
    });
  });

  describe('getUsedSlots and getMaxSlots', () => {
    it('should track used slots correctly', () => {
      const inventory = InventorySystem.getInstance();
      const usedSlots = inventory.getUsedSlots();
      expect(usedSlots).toBeGreaterThan(0);
    });

    it('should return max slots', () => {
      const inventory = InventorySystem.getInstance();
      expect(inventory.getMaxSlots()).toBe(36);
    });
  });

  describe('isFull', () => {
    it('should return false when not full', () => {
      const inventory = InventorySystem.getInstance();
      expect(inventory.isFull()).toBe(false);
    });
  });

  describe('clear', () => {
    it('should clear all items', () => {
      const inventory = InventorySystem.getInstance();
      inventory.clear();
      expect(inventory.getUsedSlots()).toBe(0);
      expect(inventory.hasItem('donut')).toBe(false);
    });

    it('should emit inventoryCleared event', () => {
      const inventory = InventorySystem.getInstance();
      const callback = vi.fn();
      inventory.on('inventoryCleared', callback);

      inventory.clear();

      expect(callback).toHaveBeenCalled();
    });
  });

  describe('serialize/deserialize', () => {
    it('should serialize inventory data', () => {
      const inventory = InventorySystem.getInstance();
      const data = inventory.serialize();
      expect(data.length).toBeGreaterThan(0);
      expect(data.some(s => s.itemId === 'donut')).toBe(true);
    });

    it('should deserialize inventory data', () => {
      const inventory = InventorySystem.getInstance();
      inventory.clear();

      const savedData = [
        { itemId: 'test_item', quantity: 10 },
        { itemId: 'another_item', quantity: 5 },
      ];

      inventory.deserialize(savedData);

      expect(inventory.hasItem('test_item')).toBe(true);
      expect(inventory.getItemQuantity('test_item')).toBe(10);
      expect(inventory.hasItem('another_item')).toBe(true);
    });
  });

  describe('reset', () => {
    it('should reset to starting items', () => {
      const inventory = InventorySystem.getInstance();
      inventory.clear();
      inventory.addItem('custom_item', 50);

      inventory.reset();

      expect(inventory.hasItem('custom_item')).toBe(false);
      expect(inventory.hasItem('donut')).toBe(true);
      expect(inventory.getItemQuantity('donut')).toBe(5);
    });
  });
});
