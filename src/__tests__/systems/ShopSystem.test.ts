import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ShopSystem } from '../../systems/ShopSystem';
import { InventorySystem } from '../../systems/InventorySystem';
import { PlayerStats } from '../../systems/PlayerStats';
import { EventBus } from '../../systems/EventBus';
import { ShopId } from '../../data/shops';
import Phaser from 'phaser';

describe('ShopSystem', () => {
  let playerStats: PlayerStats;

  beforeEach(() => {
    // Reset all singletons
    ShopSystem.reset();
    InventorySystem.reset();
    EventBus.reset();

    // Create fresh PlayerStats for each test
    playerStats = new PlayerStats(100, 1000);
  });

  describe('singleton pattern', () => {
    it('should return the same instance', () => {
      const instance1 = ShopSystem.getInstance();
      const instance2 = ShopSystem.getInstance();
      expect(instance1).toBe(instance2);
    });

    it('should create new instance after reset', () => {
      const instance1 = ShopSystem.getInstance();
      ShopSystem.reset();
      const instance2 = ShopSystem.getInstance();
      expect(instance1).not.toBe(instance2);
    });
  });

  describe('openShop', () => {
    it('should open a valid shop', () => {
      const shopSystem = ShopSystem.getInstance();
      shopSystem.setPlayerStats(playerStats);

      const result = shopSystem.openShop(ShopId.VILLAGE_GENERAL_STORE);

      expect(result.success).toBe(true);
      expect(result.shopData).toBeDefined();
      expect(result.shopData?.id).toBe(ShopId.VILLAGE_GENERAL_STORE);
    });

    it('should return greeting message when opening shop', () => {
      const shopSystem = ShopSystem.getInstance();
      shopSystem.setPlayerStats(playerStats);

      const result = shopSystem.openShop(ShopId.VILLAGE_GENERAL_STORE);

      expect(result.message).toContain('Welcome');
    });

    it('should set current shop ID when opened', () => {
      const shopSystem = ShopSystem.getInstance();
      shopSystem.setPlayerStats(playerStats);

      shopSystem.openShop(ShopId.NEXDO_BAKERY);

      expect(shopSystem.getCurrentShopId()).toBe(ShopId.NEXDO_BAKERY);
    });

    it('should emit shopOpened event', () => {
      const shopSystem = ShopSystem.getInstance();
      shopSystem.setPlayerStats(playerStats);
      const callback = vi.fn();

      shopSystem.on('shopOpened', callback);
      shopSystem.openShop(ShopId.VILLAGE_GENERAL_STORE);

      expect(callback).toHaveBeenCalled();
      expect(callback.mock.calls[0][0].shopId).toBe(ShopId.VILLAGE_GENERAL_STORE);
    });
  });

  describe('closeShop', () => {
    it('should clear current shop ID', () => {
      const shopSystem = ShopSystem.getInstance();
      shopSystem.setPlayerStats(playerStats);

      shopSystem.openShop(ShopId.VILLAGE_GENERAL_STORE);
      shopSystem.closeShop();

      expect(shopSystem.getCurrentShopId()).toBeNull();
    });

    it('should emit shopClosed event', () => {
      const shopSystem = ShopSystem.getInstance();
      shopSystem.setPlayerStats(playerStats);
      const callback = vi.fn();

      shopSystem.on('shopClosed', callback);
      shopSystem.openShop(ShopId.VILLAGE_GENERAL_STORE);
      shopSystem.closeShop();

      expect(callback).toHaveBeenCalled();
    });
  });

  describe('getShopInventory', () => {
    it('should return shop inventory items', () => {
      const shopSystem = ShopSystem.getInstance();

      const inventory = shopSystem.getShopInventory(ShopId.VILLAGE_GENERAL_STORE);

      expect(inventory.length).toBeGreaterThan(0);
      expect(inventory[0]).toHaveProperty('itemId');
      expect(inventory[0]).toHaveProperty('basePrice');
      expect(inventory[0]).toHaveProperty('currentStock');
    });

    it('should include item data for each entry', () => {
      const shopSystem = ShopSystem.getInstance();

      const inventory = shopSystem.getShopInventory(ShopId.VILLAGE_GENERAL_STORE);

      // Seeds should have item data
      const seedItem = inventory.find(i => i.itemId.startsWith('seed_'));
      expect(seedItem).toBeDefined();
      expect(seedItem?.itemData).toBeDefined();
    });

    it('should filter out tools player already owns', () => {
      const shopSystem = ShopSystem.getInstance();
      const inventorySystem = InventorySystem.getInstance();

      // Add a tool to player inventory
      inventorySystem.addItemById('tool_hoe', 1);

      const inventory = shopSystem.getShopInventory(ShopId.VILLAGE_GENERAL_STORE);

      // Should not include the hoe since player owns it
      const hoe = inventory.find(i => i.itemId === 'tool_hoe');
      expect(hoe).toBeUndefined();
    });
  });

  describe('buyItem', () => {
    it('should successfully buy an item', () => {
      const shopSystem = ShopSystem.getInstance();
      shopSystem.setPlayerStats(playerStats);

      shopSystem.openShop(ShopId.VILLAGE_GENERAL_STORE);

      const result = shopSystem.buyItem('seed_parsnip', 1);

      expect(result.success).toBe(true);
      expect(result.quantity).toBe(1);
      expect(result.totalCost).toBe(20);
    });

    it('should deduct money from player', () => {
      const shopSystem = ShopSystem.getInstance();
      shopSystem.setPlayerStats(playerStats);

      const initialMoney = playerStats.getMoney();
      shopSystem.openShop(ShopId.VILLAGE_GENERAL_STORE);
      shopSystem.buyItem('seed_parsnip', 5);

      expect(playerStats.getMoney()).toBe(initialMoney - 100);
    });

    it('should add item to player inventory', () => {
      const shopSystem = ShopSystem.getInstance();
      const inventorySystem = InventorySystem.getInstance();
      shopSystem.setPlayerStats(playerStats);

      shopSystem.openShop(ShopId.VILLAGE_GENERAL_STORE);
      shopSystem.buyItem('seed_parsnip', 3);

      expect(inventorySystem.getItemCount('seed_parsnip')).toBe(3);
    });

    it('should fail if no shop is open', () => {
      const shopSystem = ShopSystem.getInstance();
      shopSystem.setPlayerStats(playerStats);

      const result = shopSystem.buyItem('seed_parsnip', 1);

      expect(result.success).toBe(false);
      expect(result.message).toContain('No shop');
    });

    it('should fail if player has no money', () => {
      const shopSystem = ShopSystem.getInstance();
      const poorPlayer = new PlayerStats(100, 0);
      shopSystem.setPlayerStats(poorPlayer);

      shopSystem.openShop(ShopId.VILLAGE_GENERAL_STORE);
      const result = shopSystem.buyItem('seed_parsnip', 1);

      expect(result.success).toBe(false);
    });

    it('should fail if item not in shop inventory', () => {
      const shopSystem = ShopSystem.getInstance();
      shopSystem.setPlayerStats(playerStats);

      shopSystem.openShop(ShopId.VILLAGE_GENERAL_STORE);
      const result = shopSystem.buyItem('nonexistent_item', 1);

      expect(result.success).toBe(false);
      expect(result.message).toContain('not available');
    });

    it('should fail if item is out of stock', () => {
      const shopSystem = ShopSystem.getInstance();
      shopSystem.setPlayerStats(playerStats);

      // Set stock to 0
      shopSystem.setItemStock(ShopId.VILLAGE_GENERAL_STORE, 'fertilizer_basic', 0);

      shopSystem.openShop(ShopId.VILLAGE_GENERAL_STORE);
      const result = shopSystem.buyItem('fertilizer_basic', 1);

      expect(result.success).toBe(false);
      expect(result.message).toContain('out of stock');
    });

    it('should fail if requesting more than available stock', () => {
      const shopSystem = ShopSystem.getInstance();
      shopSystem.setPlayerStats(playerStats);

      // Set limited stock
      shopSystem.setItemStock(ShopId.VILLAGE_GENERAL_STORE, 'fertilizer_basic', 2);

      shopSystem.openShop(ShopId.VILLAGE_GENERAL_STORE);
      const result = shopSystem.buyItem('fertilizer_basic', 5);

      expect(result.success).toBe(false);
      expect(result.message).toContain('2 available');
    });

    it('should reduce shop stock after purchase', () => {
      const shopSystem = ShopSystem.getInstance();
      shopSystem.setPlayerStats(playerStats);

      // Set initial stock for tools (which have limited stock)
      shopSystem.setItemStock(ShopId.VILLAGE_GENERAL_STORE, 'tool_hoe', 10);

      shopSystem.openShop(ShopId.VILLAGE_GENERAL_STORE);
      shopSystem.buyItem('tool_hoe', 3);

      expect(shopSystem.getItemStock(ShopId.VILLAGE_GENERAL_STORE, 'tool_hoe')).toBe(7);
    });

    it('should emit itemPurchased event', () => {
      const shopSystem = ShopSystem.getInstance();
      shopSystem.setPlayerStats(playerStats);
      const callback = vi.fn();

      shopSystem.on('itemPurchased', callback);
      shopSystem.openShop(ShopId.VILLAGE_GENERAL_STORE);
      shopSystem.buyItem('seed_parsnip', 2);

      expect(callback).toHaveBeenCalled();
      expect(callback.mock.calls[0][0].itemId).toBe('seed_parsnip');
      expect(callback.mock.calls[0][0].quantity).toBe(2);
    });
  });

  describe('sellItem', () => {
    it('should successfully sell an item', () => {
      const shopSystem = ShopSystem.getInstance();
      const inventorySystem = InventorySystem.getInstance();
      shopSystem.setPlayerStats(playerStats);

      // Add item to sell
      inventorySystem.addItemById('crop_parsnip', 5);
      const slot = inventorySystem.findItemSlot('crop_parsnip');

      shopSystem.openShop(ShopId.VILLAGE_GENERAL_STORE);
      const result = shopSystem.sellItem(slot!.slotIndex, 2, slot!.isToolbar);

      expect(result.success).toBe(true);
      expect(result.quantity).toBe(2);
      expect(result.totalEarned).toBeGreaterThan(0);
    });

    it('should add money to player', () => {
      const shopSystem = ShopSystem.getInstance();
      const inventorySystem = InventorySystem.getInstance();
      shopSystem.setPlayerStats(playerStats);

      const initialMoney = playerStats.getMoney();
      inventorySystem.addItemById('crop_parsnip', 1);
      const slot = inventorySystem.findItemSlot('crop_parsnip');

      shopSystem.openShop(ShopId.VILLAGE_GENERAL_STORE);
      const result = shopSystem.sellItem(slot!.slotIndex, 1, slot!.isToolbar);

      expect(playerStats.getMoney()).toBe(initialMoney + result.totalEarned);
    });

    it('should remove item from inventory', () => {
      const shopSystem = ShopSystem.getInstance();
      const inventorySystem = InventorySystem.getInstance();
      shopSystem.setPlayerStats(playerStats);

      inventorySystem.addItemById('crop_parsnip', 5);
      const slot = inventorySystem.findItemSlot('crop_parsnip');

      shopSystem.openShop(ShopId.VILLAGE_GENERAL_STORE);
      shopSystem.sellItem(slot!.slotIndex, 3, slot!.isToolbar);

      expect(inventorySystem.getItemCount('crop_parsnip')).toBe(2);
    });

    it('should fail if no shop is open', () => {
      const shopSystem = ShopSystem.getInstance();
      const inventorySystem = InventorySystem.getInstance();
      shopSystem.setPlayerStats(playerStats);

      inventorySystem.addItemById('crop_parsnip', 1);
      const result = shopSystem.sellItem(0, 1, false);

      expect(result.success).toBe(false);
      expect(result.message).toContain('No shop');
    });

    it('should fail if slot is empty', () => {
      const shopSystem = ShopSystem.getInstance();
      shopSystem.setPlayerStats(playerStats);

      shopSystem.openShop(ShopId.VILLAGE_GENERAL_STORE);
      const result = shopSystem.sellItem(30, 1, false);

      expect(result.success).toBe(false);
      expect(result.message).toContain('No item');
    });

    it('should not allow selling tools', () => {
      const shopSystem = ShopSystem.getInstance();
      const inventorySystem = InventorySystem.getInstance();
      shopSystem.setPlayerStats(playerStats);

      inventorySystem.addItemById('tool_hoe', 1);
      const slot = inventorySystem.findItemSlot('tool_hoe');

      shopSystem.openShop(ShopId.VILLAGE_GENERAL_STORE);
      const result = shopSystem.sellItem(slot!.slotIndex, 1, slot!.isToolbar);

      expect(result.success).toBe(false);
      expect(result.message).toContain("doesn't buy tools");
    });

    it('should emit itemSold event', () => {
      const shopSystem = ShopSystem.getInstance();
      const inventorySystem = InventorySystem.getInstance();
      shopSystem.setPlayerStats(playerStats);
      const callback = vi.fn();

      inventorySystem.addItemById('crop_parsnip', 1);
      const slot = inventorySystem.findItemSlot('crop_parsnip');

      shopSystem.on('itemSold', callback);
      shopSystem.openShop(ShopId.VILLAGE_GENERAL_STORE);
      shopSystem.sellItem(slot!.slotIndex, 1, slot!.isToolbar);

      expect(callback).toHaveBeenCalled();
      expect(callback.mock.calls[0][0].itemId).toBe('crop_parsnip');
    });
  });

  describe('sellItemById', () => {
    it('should sell item by ID', () => {
      const shopSystem = ShopSystem.getInstance();
      const inventorySystem = InventorySystem.getInstance();
      shopSystem.setPlayerStats(playerStats);

      inventorySystem.addItemById('crop_parsnip', 3);

      shopSystem.openShop(ShopId.VILLAGE_GENERAL_STORE);
      const result = shopSystem.sellItemById('crop_parsnip', 2);

      expect(result.success).toBe(true);
      expect(result.quantity).toBe(2);
    });

    it('should fail if player does not have the item', () => {
      const shopSystem = ShopSystem.getInstance();
      shopSystem.setPlayerStats(playerStats);

      shopSystem.openShop(ShopId.VILLAGE_GENERAL_STORE);
      const result = shopSystem.sellItemById('nonexistent_item', 1);

      expect(result.success).toBe(false);
      expect(result.message).toContain("don't have");
    });
  });

  describe('getSellPrice', () => {
    it('should return sell price for item in open shop', () => {
      const shopSystem = ShopSystem.getInstance();
      shopSystem.setPlayerStats(playerStats);

      shopSystem.openShop(ShopId.VILLAGE_GENERAL_STORE);
      const price = shopSystem.getSellPrice('crop_parsnip');

      expect(price).toBe(35); // Parsnip base price is 35, multiplier is 1.0
    });

    it('should apply shop buy multiplier', () => {
      const shopSystem = ShopSystem.getInstance();
      shopSystem.setPlayerStats(playerStats);

      // Bakery has 0.8 multiplier
      shopSystem.openShop(ShopId.NEXDO_BAKERY);
      const price = shopSystem.getSellPrice('crop_parsnip');

      expect(price).toBe(28); // 35 * 0.8 = 28
    });

    it('should return 0 if no shop is open', () => {
      const shopSystem = ShopSystem.getInstance();

      const price = shopSystem.getSellPrice('crop_parsnip');

      expect(price).toBe(0);
    });
  });

  describe('restockDaily', () => {
    it('should restore limited stock items to full', () => {
      const shopSystem = ShopSystem.getInstance();

      // Deplete stock
      shopSystem.setItemStock(ShopId.VILLAGE_GENERAL_STORE, 'fertilizer_basic', 0);

      shopSystem.restockDaily();

      // Should be restored to default (20)
      expect(shopSystem.getItemStock(ShopId.VILLAGE_GENERAL_STORE, 'fertilizer_basic')).toBe(20);
    });

    it('should emit shopsRestocked event', () => {
      const shopSystem = ShopSystem.getInstance();
      const callback = vi.fn();

      shopSystem.on('shopsRestocked', callback);
      shopSystem.restockDaily();

      expect(callback).toHaveBeenCalled();
    });
  });

  describe('regular customer tracking', () => {
    it('should not be regular customer initially', () => {
      const shopSystem = ShopSystem.getInstance();

      expect(shopSystem.isRegularCustomer(ShopId.VILLAGE_GENERAL_STORE)).toBe(false);
    });

    it('should become regular customer after multiple purchases', () => {
      const shopSystem = ShopSystem.getInstance();
      const richPlayer = new PlayerStats(100, 10000);
      shopSystem.setPlayerStats(richPlayer);

      shopSystem.openShop(ShopId.VILLAGE_GENERAL_STORE);

      // Make 5 purchases (threshold)
      for (let i = 0; i < 5; i++) {
        shopSystem.buyItem('seed_parsnip', 1);
      }

      expect(shopSystem.isRegularCustomer(ShopId.VILLAGE_GENERAL_STORE)).toBe(true);
    });

    it('should track purchase count per shop', () => {
      const shopSystem = ShopSystem.getInstance();
      shopSystem.setPlayerStats(playerStats);

      shopSystem.openShop(ShopId.VILLAGE_GENERAL_STORE);
      shopSystem.buyItem('seed_parsnip', 1);
      shopSystem.buyItem('seed_parsnip', 1);
      shopSystem.closeShop();

      expect(shopSystem.getPurchaseCount(ShopId.VILLAGE_GENERAL_STORE)).toBe(2);
      expect(shopSystem.getPurchaseCount(ShopId.NEXDO_BAKERY)).toBe(0);
    });

    it('should track total spent per shop', () => {
      const shopSystem = ShopSystem.getInstance();
      shopSystem.setPlayerStats(playerStats);

      shopSystem.openShop(ShopId.VILLAGE_GENERAL_STORE);
      shopSystem.buyItem('seed_parsnip', 5); // 5 * 20 = 100
      shopSystem.closeShop();

      expect(shopSystem.getTotalSpent(ShopId.VILLAGE_GENERAL_STORE)).toBe(100);
    });
  });

  describe('serialization', () => {
    it('should serialize shop state', () => {
      const shopSystem = ShopSystem.getInstance();
      shopSystem.setPlayerStats(playerStats);

      // Make some purchases
      shopSystem.openShop(ShopId.VILLAGE_GENERAL_STORE);
      shopSystem.buyItem('seed_parsnip', 1);
      shopSystem.closeShop();

      const serialized = shopSystem.serialize();

      expect(serialized).toHaveProperty('stocks');
      expect(serialized).toHaveProperty('purchaseHistory');
      expect(serialized.purchaseHistory.length).toBe(1);
    });

    it('should deserialize shop state', () => {
      const shopSystem = ShopSystem.getInstance();

      const testData = {
        stocks: {
          [ShopId.VILLAGE_GENERAL_STORE]: { fertilizer_basic: 5 },
        },
        purchaseHistory: [
          { shopId: ShopId.VILLAGE_GENERAL_STORE, timestamp: Date.now(), totalSpent: 100 },
        ],
        lastRestockDay: 3,
      };

      shopSystem.deserialize(testData);

      expect(shopSystem.getItemStock(ShopId.VILLAGE_GENERAL_STORE, 'fertilizer_basic')).toBe(5);
      expect(shopSystem.getPurchaseCount(ShopId.VILLAGE_GENERAL_STORE)).toBe(1);
    });
  });

  describe('getItemStock', () => {
    it('should return current stock for item', () => {
      const shopSystem = ShopSystem.getInstance();

      // Set specific stock
      shopSystem.setItemStock(ShopId.VILLAGE_GENERAL_STORE, 'fertilizer_basic', 15);

      expect(shopSystem.getItemStock(ShopId.VILLAGE_GENERAL_STORE, 'fertilizer_basic')).toBe(15);
    });
  });
});
