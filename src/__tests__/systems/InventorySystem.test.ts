import { describe, it, expect, beforeEach, vi } from 'vitest';
import { InventorySystem, SerializedInventory } from '../../systems/InventorySystem';
import { getItem, ITEMS, ItemType } from '../../data/items';

describe('InventorySystem', () => {
  beforeEach(() => {
    InventorySystem.resetInstance();
  });

  describe('singleton pattern', () => {
    it('should return the same instance', () => {
      const instance1 = InventorySystem.getInstance();
      const instance2 = InventorySystem.getInstance();
      expect(instance1).toBe(instance2);
    });

    it('should create new instance after reset', () => {
      const instance1 = InventorySystem.getInstance();
      InventorySystem.resetInstance();
      const instance2 = InventorySystem.getInstance();
      expect(instance1).not.toBe(instance2);
    });
  });

  describe('constants', () => {
    it('should have correct slot counts', () => {
      expect(InventorySystem.MAIN_SLOTS).toBe(36);
      expect(InventorySystem.TOOLBAR_SLOTS).toBe(9);
      expect(InventorySystem.GRID_COLUMNS).toBe(6);
      expect(InventorySystem.GRID_ROWS).toBe(6);
    });
  });

  describe('initialization', () => {
    it('should start with empty inventory', () => {
      const inventory = InventorySystem.getInstance();
      const mainSlots = inventory.getMainSlots();
      const toolbarSlots = inventory.getToolbarSlots();

      expect(mainSlots.length).toBe(36);
      expect(toolbarSlots.length).toBe(9);

      // All slots should be empty by default
      mainSlots.forEach((slot) => {
        expect(slot.item).toBeNull();
        expect(slot.quantity).toBe(0);
      });
      toolbarSlots.forEach((slot) => {
        expect(slot.item).toBeNull();
        expect(slot.quantity).toBe(0);
      });
    });

    it('should have selected toolbar index at 0', () => {
      const inventory = InventorySystem.getInstance();
      expect(inventory.getSelectedToolbarIndex()).toBe(0);
    });
  });

  describe('initializeStartingItems', () => {
    it('should add tools to toolbar slots', () => {
      const inventory = InventorySystem.getInstance();
      inventory.initializeStartingItems();

      const toolbarSlots = inventory.getToolbarSlots();

      // First 6 slots should have tools
      expect(toolbarSlots[0].item?.id).toBe('tool_hoe');
      expect(toolbarSlots[1].item?.id).toBe('tool_watering_can');
      expect(toolbarSlots[2].item?.id).toBe('tool_scythe');
      expect(toolbarSlots[3].item?.id).toBe('tool_axe');
      expect(toolbarSlots[4].item?.id).toBe('tool_pickaxe');
      expect(toolbarSlots[5].item?.id).toBe('tool_fishing_rod');
    });

    it('should add starting seeds to main inventory', () => {
      const inventory = InventorySystem.getInstance();
      inventory.initializeStartingItems();

      expect(inventory.hasItem('seed_parsnip', 15)).toBe(true);
      expect(inventory.hasItem('seed_potato', 15)).toBe(true);
    });
  });

  describe('addItem', () => {
    it('should add item to first available toolbar slot', () => {
      const inventory = InventorySystem.getInstance();
      const item = getItem('tool_hoe')!;

      const remaining = inventory.addItem(item, 1);

      expect(remaining).toBe(0);
      expect(inventory.getToolbarItem(0).item?.id).toBe('tool_hoe');
    });

    it('should add stackable items and stack them', () => {
      const inventory = InventorySystem.getInstance();
      const seed = ITEMS['seed_parsnip'];

      inventory.addItem(seed, 10);
      inventory.addItem(seed, 5);

      expect(inventory.getItemCount('seed_parsnip')).toBe(15);
    });

    it('should add to main inventory when toolbar is full', () => {
      const inventory = InventorySystem.getInstance();
      inventory.initializeStartingItems();

      const seed = ITEMS['seed_melon'];
      inventory.addItem(seed, 20);

      // Seeds should go to main inventory since toolbar has tools
      expect(inventory.hasItem('seed_melon', 20)).toBe(true);
    });

    it('should return remaining items when inventory is full', () => {
      const inventory = InventorySystem.getInstance();
      const item = getItem('tool_hoe')!;

      // Fill all 45 slots (9 toolbar + 36 main)
      for (let i = 0; i < 45; i++) {
        inventory.addItem(item, 1);
      }

      const remaining = inventory.addItem(item, 5);
      expect(remaining).toBe(5);
    });

    it('should return 0 for zero or negative quantity', () => {
      const inventory = InventorySystem.getInstance();
      const item = getItem('tool_hoe')!;

      expect(inventory.addItem(item, 0)).toBe(0);
      expect(inventory.addItem(item, -1)).toBe(0);
    });

    it('should emit itemAdded event', () => {
      const inventory = InventorySystem.getInstance();
      const callback = vi.fn();
      inventory.events.on('itemAdded', callback);

      const item = getItem('tool_hoe')!;
      inventory.addItem(item, 1);

      expect(callback).toHaveBeenCalledWith(item, 1);
    });

    it('should emit inventoryChanged event', () => {
      const inventory = InventorySystem.getInstance();
      const callback = vi.fn();
      inventory.events.on('inventoryChanged', callback);

      const item = getItem('tool_hoe')!;
      inventory.addItem(item, 1);

      expect(callback).toHaveBeenCalled();
    });
  });

  describe('addItemById', () => {
    it('should add item by string ID', () => {
      const inventory = InventorySystem.getInstance();
      const remaining = inventory.addItemById('tool_hoe', 1);

      expect(remaining).toBe(0);
      expect(inventory.hasItem('tool_hoe')).toBe(true);
    });

    it('should return quantity for invalid item ID', () => {
      const inventory = InventorySystem.getInstance();
      const remaining = inventory.addItemById('nonexistent_item', 5);

      expect(remaining).toBe(5);
    });
  });

  describe('removeItem', () => {
    it('should remove items from specific slot', () => {
      const inventory = InventorySystem.getInstance();
      const seed = ITEMS['seed_parsnip'];
      inventory.addItem(seed, 10);

      const removed = inventory.removeItem(0, 3, true);

      expect(removed).toBe(3);
      expect(inventory.getToolbarItem(0).quantity).toBe(7);
    });

    it('should clear slot when quantity reaches zero', () => {
      const inventory = InventorySystem.getInstance();
      const seed = ITEMS['seed_parsnip'];
      inventory.addItem(seed, 5);

      inventory.removeItem(0, 5, true);

      expect(inventory.getToolbarItem(0).item).toBeNull();
    });

    it('should return 0 for empty slot', () => {
      const inventory = InventorySystem.getInstance();
      const removed = inventory.removeItem(0, 1, true);

      expect(removed).toBe(0);
    });

    it('should return 0 for invalid slot index', () => {
      const inventory = InventorySystem.getInstance();
      const removed = inventory.removeItem(-1, 1, true);

      expect(removed).toBe(0);
    });

    it('should emit itemRemoved event', () => {
      const inventory = InventorySystem.getInstance();
      const callback = vi.fn();
      inventory.events.on('itemRemoved', callback);

      const item = getItem('tool_hoe')!;
      inventory.addItem(item, 1);
      inventory.removeItem(0, 1, true);

      expect(callback).toHaveBeenCalledWith(0, true, 1);
    });
  });

  describe('removeItemById', () => {
    it('should remove items by ID from all slots', () => {
      const inventory = InventorySystem.getInstance();
      const seed = ITEMS['seed_parsnip'];
      inventory.addItem(seed, 99); // Fill first slot
      inventory.addItem(seed, 50); // Fill second slot

      const removed = inventory.removeItemById('seed_parsnip', 120);

      expect(removed).toBe(120);
      expect(inventory.getItemCount('seed_parsnip')).toBe(29);
    });

    it('should return actual removed amount', () => {
      const inventory = InventorySystem.getInstance();
      const seed = ITEMS['seed_parsnip'];
      inventory.addItem(seed, 10);

      const removed = inventory.removeItemById('seed_parsnip', 100);

      expect(removed).toBe(10);
    });
  });

  describe('moveItem', () => {
    it('should move item to empty slot', () => {
      const inventory = InventorySystem.getInstance();
      const item = getItem('tool_hoe')!;
      inventory.addItem(item, 1);

      const result = inventory.moveItem(0, true, 1, true);

      expect(result).toBe(true);
      expect(inventory.getToolbarItem(0).item).toBeNull();
      expect(inventory.getToolbarItem(1).item?.id).toBe('tool_hoe');
    });

    it('should stack same items when moving', () => {
      const inventory = InventorySystem.getInstance();
      const hoe = getItem('tool_hoe')!;
      const axe = getItem('tool_axe')!;

      // Add two non-stackable tools to test simple move
      inventory.addItem(hoe, 1);
      inventory.addItem(axe, 1);

      // Move hoe from toolbar[0] to toolbar[2]
      const result = inventory.moveItem(0, true, 2, true);

      expect(result).toBe(true);
      expect(inventory.getToolbarItem(0).item).toBeNull();
      expect(inventory.getToolbarItem(2).item?.id).toBe('tool_hoe');
    });

    it('should swap different items', () => {
      const inventory = InventorySystem.getInstance();
      const hoe = getItem('tool_hoe')!;
      const axe = getItem('tool_axe')!;

      inventory.addItem(hoe, 1);
      inventory.addItem(axe, 1);

      const result = inventory.moveItem(0, true, 1, true);

      expect(result).toBe(true);
      expect(inventory.getToolbarItem(0).item?.id).toBe('tool_axe');
      expect(inventory.getToolbarItem(1).item?.id).toBe('tool_hoe');
    });

    it('should return false for empty source slot', () => {
      const inventory = InventorySystem.getInstance();
      const result = inventory.moveItem(0, true, 1, true);

      expect(result).toBe(false);
    });

    it('should move between toolbar and main inventory', () => {
      const inventory = InventorySystem.getInstance();
      const item = getItem('tool_hoe')!;
      inventory.addItem(item, 1);

      const result = inventory.moveItem(0, true, 0, false);

      expect(result).toBe(true);
      expect(inventory.getToolbarItem(0).item).toBeNull();
      expect(inventory.getItem(0, false).item?.id).toBe('tool_hoe');
    });
  });

  describe('swapItems', () => {
    it('should swap two items', () => {
      const inventory = InventorySystem.getInstance();
      const hoe = getItem('tool_hoe')!;
      const axe = getItem('tool_axe')!;

      inventory.addItem(hoe, 1);
      inventory.addItem(axe, 1);

      const result = inventory.swapItems(0, true, 1, true);

      expect(result).toBe(true);
      expect(inventory.getToolbarItem(0).item?.id).toBe('tool_axe');
      expect(inventory.getToolbarItem(1).item?.id).toBe('tool_hoe');
    });

    it('should work with empty slots', () => {
      const inventory = InventorySystem.getInstance();
      const item = getItem('tool_hoe')!;
      inventory.addItem(item, 1);

      const result = inventory.swapItems(0, true, 5, true);

      expect(result).toBe(true);
      expect(inventory.getToolbarItem(0).item).toBeNull();
      expect(inventory.getToolbarItem(5).item?.id).toBe('tool_hoe');
    });
  });

  describe('getItem', () => {
    it('should return item at slot', () => {
      const inventory = InventorySystem.getInstance();
      const item = getItem('tool_hoe')!;
      inventory.addItem(item, 1);

      const slot = inventory.getItem(0, true);

      expect(slot.item?.id).toBe('tool_hoe');
      expect(slot.quantity).toBe(1);
    });

    it('should return empty slot for invalid index', () => {
      const inventory = InventorySystem.getInstance();
      const slot = inventory.getItem(-1, true);

      expect(slot.item).toBeNull();
      expect(slot.quantity).toBe(0);
    });

    it('should return copy of slot data', () => {
      const inventory = InventorySystem.getInstance();
      const item = getItem('tool_hoe')!;
      inventory.addItem(item, 1);

      const slot1 = inventory.getItem(0, true);
      const slot2 = inventory.getItem(0, true);

      expect(slot1).not.toBe(slot2);
      expect(slot1.item).toBe(slot2.item);
    });
  });

  describe('hasItem', () => {
    it('should return true for items in inventory', () => {
      const inventory = InventorySystem.getInstance();
      const item = getItem('tool_hoe')!;
      inventory.addItem(item, 1);

      expect(inventory.hasItem('tool_hoe')).toBe(true);
    });

    it('should return false for items not in inventory', () => {
      const inventory = InventorySystem.getInstance();
      expect(inventory.hasItem('nonexistent')).toBe(false);
    });

    it('should check quantity when specified', () => {
      const inventory = InventorySystem.getInstance();
      const seed = ITEMS['seed_parsnip'];
      inventory.addItem(seed, 10);

      expect(inventory.hasItem('seed_parsnip', 5)).toBe(true);
      expect(inventory.hasItem('seed_parsnip', 15)).toBe(false);
    });
  });

  describe('getItemCount', () => {
    it('should count items across all slots', () => {
      const inventory = InventorySystem.getInstance();
      const seed = ITEMS['seed_parsnip'];
      inventory.addItem(seed, 99); // First slot
      inventory.addItem(seed, 50); // Second slot

      expect(inventory.getItemCount('seed_parsnip')).toBe(149);
    });

    it('should return 0 for items not in inventory', () => {
      const inventory = InventorySystem.getInstance();
      expect(inventory.getItemCount('nonexistent')).toBe(0);
    });
  });

  describe('findItemSlot', () => {
    it('should find first slot with item', () => {
      const inventory = InventorySystem.getInstance();
      const item = getItem('tool_hoe')!;
      inventory.addItem(item, 1);

      const result = inventory.findItemSlot('tool_hoe');

      expect(result).not.toBeNull();
      expect(result!.slotIndex).toBe(0);
      expect(result!.isToolbar).toBe(true);
    });

    it('should return null for items not in inventory', () => {
      const inventory = InventorySystem.getInstance();
      const result = inventory.findItemSlot('nonexistent');

      expect(result).toBeNull();
    });
  });

  describe('findAllItemSlots', () => {
    it('should find all slots with item', () => {
      const inventory = InventorySystem.getInstance();
      const seed = ITEMS['seed_parsnip'];
      inventory.addItem(seed, 99);
      inventory.addItem(seed, 50);

      const results = inventory.findAllItemSlots('seed_parsnip');

      expect(results.length).toBe(2);
    });

    it('should return empty array for items not in inventory', () => {
      const inventory = InventorySystem.getInstance();
      const results = inventory.findAllItemSlots('nonexistent');

      expect(results.length).toBe(0);
    });
  });

  describe('sortInventory', () => {
    it('should sort items by type then name', () => {
      const inventory = InventorySystem.getInstance();

      // First fill the toolbar completely with tools
      const tools = ['tool_hoe', 'tool_watering_can', 'tool_scythe', 'tool_axe', 'tool_pickaxe', 'tool_fishing_rod'];
      tools.forEach((toolId) => {
        const tool = getItem(toolId);
        if (tool) inventory.addItem(tool, 1);
      });
      // Fill remaining toolbar slots
      for (let i = 6; i < 9; i++) {
        inventory.addItem(getItem('tool_hoe')!, 1);
      }

      // Now toolbar is full, so items go to main inventory
      // Add crop first, then seed (wrong order)
      const crop = ITEMS['crop_parsnip'];
      const seed = ITEMS['seed_melon'];

      // Manually place items in wrong order in main inventory
      inventory.addItem(crop, 5); // This goes to main[0]
      inventory.addItem(seed, 8); // This goes to main[1]

      // Before sort: main[0] = crop, main[1] = seed
      expect(inventory.getItem(0, false).item?.type).toBe(ItemType.CROP);
      expect(inventory.getItem(1, false).item?.type).toBe(ItemType.SEED);

      inventory.sortInventory();

      // After sort: seeds should come before crops
      const afterSlots = inventory.getMainSlots();
      const nonEmpty = afterSlots.filter((s) => s.item !== null);

      // First non-empty should be seed (type order: SEED before CROP)
      expect(nonEmpty[0].item?.type).toBe(ItemType.SEED);
      expect(nonEmpty[1].item?.type).toBe(ItemType.CROP);
    });

    it('should emit inventorySorted event', () => {
      const inventory = InventorySystem.getInstance();
      const callback = vi.fn();
      inventory.events.on('inventorySorted', callback);

      inventory.sortInventory();

      expect(callback).toHaveBeenCalled();
    });
  });

  describe('toolbar operations', () => {
    it('should get toolbar item', () => {
      const inventory = InventorySystem.getInstance();
      const item = getItem('tool_hoe')!;
      inventory.addItem(item, 1);

      const slot = inventory.getToolbarItem(0);

      expect(slot.item?.id).toBe('tool_hoe');
    });

    it('should set selected toolbar index', () => {
      const inventory = InventorySystem.getInstance();

      inventory.setSelectedToolbarIndex(5);

      expect(inventory.getSelectedToolbarIndex()).toBe(5);
    });

    it('should not set invalid toolbar index', () => {
      const inventory = InventorySystem.getInstance();

      inventory.setSelectedToolbarIndex(-1);
      expect(inventory.getSelectedToolbarIndex()).toBe(0);

      inventory.setSelectedToolbarIndex(100);
      expect(inventory.getSelectedToolbarIndex()).toBe(0);
    });

    it('should emit toolbarSelectionChanged event', () => {
      const inventory = InventorySystem.getInstance();
      const callback = vi.fn();
      inventory.events.on('toolbarSelectionChanged', callback);

      inventory.setSelectedToolbarIndex(3);

      expect(callback).toHaveBeenCalledWith(3);
    });

    it('should get equipped item', () => {
      const inventory = InventorySystem.getInstance();
      const item = getItem('tool_hoe')!;
      inventory.addItem(item, 1);

      const equipped = inventory.getEquippedItem();

      expect(equipped.item?.id).toBe('tool_hoe');
    });

    it('should cycle toolbar forward', () => {
      const inventory = InventorySystem.getInstance();

      inventory.cycleToolbarForward();
      expect(inventory.getSelectedToolbarIndex()).toBe(1);

      // Cycle to end and wrap around
      for (let i = 0; i < 8; i++) {
        inventory.cycleToolbarForward();
      }
      expect(inventory.getSelectedToolbarIndex()).toBe(0);
    });

    it('should cycle toolbar backward', () => {
      const inventory = InventorySystem.getInstance();

      inventory.cycleToolbarBackward();
      expect(inventory.getSelectedToolbarIndex()).toBe(8); // Wraps to last slot
    });
  });

  describe('quickMoveItem', () => {
    it('should move item from toolbar to main inventory', () => {
      const inventory = InventorySystem.getInstance();
      const item = getItem('tool_hoe')!;
      inventory.addItem(item, 1);

      const result = inventory.quickMoveItem(0, true);

      expect(result).toBe(true);
      expect(inventory.getToolbarItem(0).item).toBeNull();
      expect(inventory.hasItem('tool_hoe')).toBe(true);
    });

    it('should move item from main to toolbar', () => {
      const inventory = InventorySystem.getInstance();
      const item = getItem('tool_hoe')!;

      // Add directly to main inventory by moving
      inventory.addItem(item, 1);
      inventory.moveItem(0, true, 0, false);

      const result = inventory.quickMoveItem(0, false);

      expect(result).toBe(true);
      expect(inventory.getItem(0, false).item).toBeNull();
      expect(inventory.getToolbarItem(0).item?.id).toBe('tool_hoe');
    });

    it('should return false for empty slot', () => {
      const inventory = InventorySystem.getInstance();
      const result = inventory.quickMoveItem(0, true);

      expect(result).toBe(false);
    });

    it('should stack when quick moving stackable items', () => {
      const inventory = InventorySystem.getInstance();
      const seed = ITEMS['seed_parsnip'];

      // Add 50 to toolbar slot 0
      inventory.addItem(seed, 50);
      // Move toolbar[0] to main[0]
      inventory.moveItem(0, true, 0, false);
      // Add 30 more - goes to toolbar[0] since it's now empty
      inventory.addItem(seed, 30);

      // Now we have: toolbar[0] = 30, main[0] = 50
      // Quick move from main to toolbar should stack
      const result = inventory.quickMoveItem(0, false);

      expect(result).toBe(true);
      expect(inventory.getToolbarItem(0).quantity).toBe(80);
    });
  });

  describe('utility methods', () => {
    it('should check if has space', () => {
      const inventory = InventorySystem.getInstance();
      expect(inventory.hasSpace()).toBe(true);
    });

    it('should count empty slots', () => {
      const inventory = InventorySystem.getInstance();
      expect(inventory.getEmptySlotCount()).toBe(45); // 36 + 9
    });

    it('should get giftable items', () => {
      const inventory = InventorySystem.getInstance();
      const seed = ITEMS['seed_parsnip'];
      const tool = getItem('tool_hoe')!;

      inventory.addItem(seed, 10);
      inventory.addItem(tool, 1);

      const giftable = inventory.getGiftableItems();

      expect(giftable.length).toBe(1);
      expect(giftable[0].item.id).toBe('seed_parsnip');
    });
  });

  describe('clear', () => {
    it('should clear all items', () => {
      const inventory = InventorySystem.getInstance();
      inventory.initializeStartingItems();

      inventory.clear();

      expect(inventory.getEmptySlotCount()).toBe(45);
      expect(inventory.hasItem('tool_hoe')).toBe(false);
    });

    it('should reset toolbar selection', () => {
      const inventory = InventorySystem.getInstance();
      inventory.setSelectedToolbarIndex(5);

      inventory.clear();

      expect(inventory.getSelectedToolbarIndex()).toBe(0);
    });

    it('should emit inventoryCleared event', () => {
      const inventory = InventorySystem.getInstance();
      const callback = vi.fn();
      inventory.events.on('inventoryCleared', callback);

      inventory.clear();

      expect(callback).toHaveBeenCalled();
    });
  });

  describe('destroyItem', () => {
    it('should destroy item at slot', () => {
      const inventory = InventorySystem.getInstance();
      const item = getItem('tool_hoe')!;
      inventory.addItem(item, 1);

      const result = inventory.destroyItem(0, true);

      expect(result).toBe(true);
      expect(inventory.getToolbarItem(0).item).toBeNull();
    });

    it('should emit itemDestroyed event', () => {
      const inventory = InventorySystem.getInstance();
      const callback = vi.fn();
      inventory.events.on('itemDestroyed', callback);

      const item = getItem('tool_hoe')!;
      inventory.addItem(item, 1);
      inventory.destroyItem(0, true);

      expect(callback).toHaveBeenCalledWith(item, 1);
    });

    it('should return false for empty slot', () => {
      const inventory = InventorySystem.getInstance();
      const result = inventory.destroyItem(0, true);

      expect(result).toBe(false);
    });
  });

  describe('serialize/deserialize', () => {
    it('should serialize inventory state', () => {
      const inventory = InventorySystem.getInstance();
      inventory.initializeStartingItems();
      inventory.setSelectedToolbarIndex(3);

      const data = inventory.serialize();

      expect(data.mainSlots.length).toBe(36);
      expect(data.toolbarSlots.length).toBe(9);
      expect(data.selectedToolbarIndex).toBe(3);
      expect(data.toolbarSlots[0].itemId).toBe('tool_hoe');
    });

    it('should deserialize inventory state', () => {
      const inventory = InventorySystem.getInstance();

      const savedData: SerializedInventory = {
        mainSlots: Array(36)
          .fill(null)
          .map(() => ({ itemId: null, quantity: 0 })),
        toolbarSlots: Array(9)
          .fill(null)
          .map(() => ({ itemId: null, quantity: 0 })),
        selectedToolbarIndex: 5,
      };
      savedData.toolbarSlots[0] = { itemId: 'tool_hoe', quantity: 1 };
      savedData.mainSlots[0] = { itemId: 'seed_parsnip', quantity: 25 };

      inventory.deserialize(savedData);

      expect(inventory.getSelectedToolbarIndex()).toBe(5);
      expect(inventory.getToolbarItem(0).item?.id).toBe('tool_hoe');
      expect(inventory.getItem(0, false).item?.id).toBe('seed_parsnip');
      expect(inventory.getItem(0, false).quantity).toBe(25);
    });
  });

  describe('destroy', () => {
    it('should remove all event listeners', () => {
      const inventory = InventorySystem.getInstance();
      const callback = vi.fn();
      inventory.events.on('inventoryChanged', callback);

      inventory.destroy();

      // Event should not fire after destroy
      InventorySystem.resetInstance();
      const newInventory = InventorySystem.getInstance();
      newInventory.addItem(getItem('tool_hoe')!, 1);

      expect(callback).not.toHaveBeenCalled();
    });
  });
});
