import { describe, it, expect } from 'vitest';
import {
  SHOPS,
  ShopId,
  ShopData,
  ShopItemEntry,
  getShopData,
  getAllShops,
  getShopsByLocation,
  getShopByShopkeeper,
  isShopOpen,
  getShopItem,
  calculateSellPrice,
  getAllShopIds,
} from '../../data/shops';
import { MapId } from '../../data/maps';

describe('shops data', () => {
  describe('SHOPS constant', () => {
    it('should define all shop IDs', () => {
      const shopIds = Object.values(ShopId);
      expect(shopIds.length).toBe(5);
      expect(shopIds).toContain(ShopId.VILLAGE_GENERAL_STORE);
      expect(shopIds).toContain(ShopId.NEXDO_BAKERY);
      expect(shopIds).toContain(ShopId.NEXDO_AQUARIUM_SHOP);
      expect(shopIds).toContain(ShopId.NEXDO_ACCESSORIES);
      expect(shopIds).toContain(ShopId.SNOWMAN_GIFTS);
    });

    it('should have valid data for each shop', () => {
      for (const shopId of Object.values(ShopId)) {
        const shop = SHOPS[shopId];

        expect(shop).toBeDefined();
        expect(shop.id).toBe(shopId);
        expect(shop.name).toBeTruthy();
        expect(shop.description).toBeTruthy();
        expect(shop.location).toBeTruthy();
        expect(shop.buyMultiplier).toBeGreaterThan(0);
        expect(shop.openHour).toBeGreaterThanOrEqual(0);
        expect(shop.openHour).toBeLessThanOrEqual(23);
        expect(shop.closeHour).toBeGreaterThan(shop.openHour);
        expect(shop.closeHour).toBeLessThanOrEqual(24);
      }
    });

    it('should have dialogue for each shop', () => {
      for (const shopId of Object.values(ShopId)) {
        const shop = SHOPS[shopId];

        expect(shop.dialogue).toBeDefined();
        expect(shop.dialogue.greeting).toBeTruthy();
        expect(shop.dialogue.buying).toBeTruthy();
        expect(shop.dialogue.selling).toBeTruthy();
        expect(shop.dialogue.noMoney).toBeTruthy();
        expect(shop.dialogue.thanks).toBeTruthy();
      }
    });

    it('should have inventory for each shop', () => {
      for (const shopId of Object.values(ShopId)) {
        const shop = SHOPS[shopId];

        expect(shop.inventory).toBeDefined();
        expect(Array.isArray(shop.inventory)).toBe(true);
        expect(shop.inventory.length).toBeGreaterThan(0);
      }
    });
  });

  describe('VILLAGE_GENERAL_STORE', () => {
    const shop = SHOPS[ShopId.VILLAGE_GENERAL_STORE];

    it('should be located in Village', () => {
      expect(shop.location).toBe(MapId.VILLAGE);
    });

    it('should have buy multiplier of 1.0', () => {
      expect(shop.buyMultiplier).toBe(1.0);
    });

    it('should sell all seasonal seeds', () => {
      const seedItems = shop.inventory.filter(i => i.itemId.startsWith('seed_'));
      expect(seedItems.length).toBeGreaterThanOrEqual(8);
    });

    it('should sell tools with unlock condition', () => {
      const toolItems = shop.inventory.filter(i => i.itemId.startsWith('tool_'));
      expect(toolItems.length).toBeGreaterThanOrEqual(6);

      for (const tool of toolItems) {
        expect(tool.unlockCondition).toBe('tool_not_owned');
        expect(tool.stock).toBe(1);
      }
    });

    it('should sell farming supplies', () => {
      const fertilizers = shop.inventory.filter(i => i.itemId.startsWith('fertilizer_'));
      const sprinklers = shop.inventory.filter(i => i.itemId.startsWith('sprinkler_'));

      expect(fertilizers.length).toBeGreaterThanOrEqual(2);
      expect(sprinklers.length).toBeGreaterThanOrEqual(2);
    });

    it('should have normal business hours', () => {
      expect(shop.openHour).toBe(9);
      expect(shop.closeHour).toBe(17);
    });
  });

  describe('NEXDO_BAKERY', () => {
    const shop = SHOPS[ShopId.NEXDO_BAKERY];

    it('should be located in NexDo City', () => {
      expect(shop.location).toBe(MapId.NEXDO_CITY);
    });

    it('should have buy multiplier of 0.8', () => {
      expect(shop.buyMultiplier).toBe(0.8);
    });

    it('should sell food items', () => {
      const foodItems = shop.inventory.filter(i => i.itemId.startsWith('food_'));
      expect(foodItems.length).toBeGreaterThanOrEqual(5);
    });

    it('should sell recipes', () => {
      const recipes = shop.inventory.filter(i => i.itemId.startsWith('recipe_'));
      expect(recipes.length).toBeGreaterThanOrEqual(3);
    });

    it('should open early', () => {
      expect(shop.openHour).toBe(6);
    });
  });

  describe('NEXDO_AQUARIUM_SHOP', () => {
    const shop = SHOPS[ShopId.NEXDO_AQUARIUM_SHOP];

    it('should be located in NexDo City', () => {
      expect(shop.location).toBe(MapId.NEXDO_CITY);
    });

    it('should have high buy multiplier (1.2) for fish', () => {
      expect(shop.buyMultiplier).toBe(1.2);
    });

    it('should sell fish tanks', () => {
      const tanks = shop.inventory.filter(i => i.itemId.startsWith('tank_'));
      expect(tanks.length).toBeGreaterThanOrEqual(3);
    });

    it('should sell rare fish with limited stock', () => {
      const rareFish = shop.inventory.filter(i => i.itemId.startsWith('fish_rare_'));
      expect(rareFish.length).toBeGreaterThanOrEqual(2);

      for (const fish of rareFish) {
        expect(fish.stock).toBe(1);
      }
    });

    it('should be closed on Sunday', () => {
      expect(shop.closedDays).toContain('Sunday');
    });
  });

  describe('NEXDO_ACCESSORIES', () => {
    const shop = SHOPS[ShopId.NEXDO_ACCESSORIES];

    it('should be located in NexDo City', () => {
      expect(shop.location).toBe(MapId.NEXDO_CITY);
    });

    it('should have low buy multiplier (0.6)', () => {
      expect(shop.buyMultiplier).toBe(0.6);
    });

    it('should sell gift items', () => {
      const gifts = shop.inventory.filter(i => i.itemId.startsWith('gift_'));
      expect(gifts.length).toBeGreaterThanOrEqual(10);
    });

    it('should open late and close late', () => {
      expect(shop.openHour).toBe(11);
      expect(shop.closeHour).toBe(21);
    });
  });

  describe('SNOWMAN_GIFTS', () => {
    const shop = SHOPS[ShopId.SNOWMAN_GIFTS];

    it('should be located in Snowman Kingdom', () => {
      expect(shop.location).toBe(MapId.SNOWMAN_KINGDOM);
    });

    it('should have buy multiplier of 1.0', () => {
      expect(shop.buyMultiplier).toBe(1.0);
    });

    it('should sell winter wear', () => {
      const winterItems = shop.inventory.filter(
        i => i.itemId.includes('scarf') || i.itemId.includes('mittens') || i.itemId.includes('earmuffs')
      );
      expect(winterItems.length).toBeGreaterThanOrEqual(4);
    });

    it('should sell crafting supplies', () => {
      const supplies = shop.inventory.filter(i => i.itemId.startsWith('supply_'));
      expect(supplies.length).toBeGreaterThanOrEqual(3);
    });

    it('should have extended hours', () => {
      expect(shop.openHour).toBe(8);
      expect(shop.closeHour).toBe(22);
    });
  });

  describe('shop item entries', () => {
    it('should have valid item IDs', () => {
      for (const shopId of Object.values(ShopId)) {
        const shop = SHOPS[shopId];

        for (const item of shop.inventory) {
          expect(item.itemId).toBeTruthy();
          expect(typeof item.itemId).toBe('string');
        }
      }
    });

    it('should have valid prices', () => {
      for (const shopId of Object.values(ShopId)) {
        const shop = SHOPS[shopId];

        for (const item of shop.inventory) {
          expect(item.basePrice).toBeGreaterThan(0);
        }
      }
    });

    it('should have valid stock values', () => {
      for (const shopId of Object.values(ShopId)) {
        const shop = SHOPS[shopId];

        for (const item of shop.inventory) {
          // Stock should be -1 (infinite) or positive
          expect(item.stock === -1 || item.stock > 0).toBe(true);
        }
      }
    });
  });

  describe('getShopData', () => {
    it('should return shop data by ID', () => {
      const shop = getShopData(ShopId.VILLAGE_GENERAL_STORE);

      expect(shop).toBeDefined();
      expect(shop?.id).toBe(ShopId.VILLAGE_GENERAL_STORE);
      expect(shop?.name).toBe('Village General Store');
    });

    it('should return undefined for invalid ID', () => {
      const shop = getShopData('invalid_shop' as ShopId);

      expect(shop).toBeUndefined();
    });
  });

  describe('getAllShops', () => {
    it('should return all shops', () => {
      const shops = getAllShops();

      expect(shops.length).toBe(5);
      expect(shops.map(s => s.id)).toContain(ShopId.VILLAGE_GENERAL_STORE);
      expect(shops.map(s => s.id)).toContain(ShopId.NEXDO_BAKERY);
    });
  });

  describe('getShopsByLocation', () => {
    it('should return shops in NexDo City', () => {
      const shops = getShopsByLocation(MapId.NEXDO_CITY);

      expect(shops.length).toBe(3); // Bakery, Aquarium, Accessories
      expect(shops.map(s => s.id)).toContain(ShopId.NEXDO_BAKERY);
      expect(shops.map(s => s.id)).toContain(ShopId.NEXDO_AQUARIUM_SHOP);
      expect(shops.map(s => s.id)).toContain(ShopId.NEXDO_ACCESSORIES);
    });

    it('should return shops in Village', () => {
      const shops = getShopsByLocation(MapId.VILLAGE);

      expect(shops.length).toBe(1);
      expect(shops[0].id).toBe(ShopId.VILLAGE_GENERAL_STORE);
    });

    it('should return shops in Snowman Kingdom', () => {
      const shops = getShopsByLocation(MapId.SNOWMAN_KINGDOM);

      expect(shops.length).toBe(1);
      expect(shops[0].id).toBe(ShopId.SNOWMAN_GIFTS);
    });

    it('should return empty array for location with no shops', () => {
      const shops = getShopsByLocation(MapId.MINE);

      expect(shops.length).toBe(0);
    });
  });

  describe('getShopByShopkeeper', () => {
    it('should find shop by shopkeeper ID', () => {
      const shop = getShopByShopkeeper('samhani');

      expect(shop).toBeDefined();
      expect(shop?.id).toBe(ShopId.NEXDO_AQUARIUM_SHOP);
    });

    it('should return undefined for unknown shopkeeper', () => {
      const shop = getShopByShopkeeper('unknown_npc');

      expect(shop).toBeUndefined();
    });
  });

  describe('isShopOpen', () => {
    it('should return true during open hours', () => {
      // Village store is open 9-17
      expect(isShopOpen(ShopId.VILLAGE_GENERAL_STORE, 9)).toBe(true);
      expect(isShopOpen(ShopId.VILLAGE_GENERAL_STORE, 12)).toBe(true);
      expect(isShopOpen(ShopId.VILLAGE_GENERAL_STORE, 16)).toBe(true);
    });

    it('should return false before opening', () => {
      expect(isShopOpen(ShopId.VILLAGE_GENERAL_STORE, 8)).toBe(false);
    });

    it('should return false after closing', () => {
      expect(isShopOpen(ShopId.VILLAGE_GENERAL_STORE, 17)).toBe(false);
      expect(isShopOpen(ShopId.VILLAGE_GENERAL_STORE, 20)).toBe(false);
    });

    it('should check closed days', () => {
      // Aquarium shop is closed on Sunday
      expect(isShopOpen(ShopId.NEXDO_AQUARIUM_SHOP, 12, 'Sunday')).toBe(false);
      expect(isShopOpen(ShopId.NEXDO_AQUARIUM_SHOP, 12, 'Monday')).toBe(true);
    });

    it('should return false for invalid shop', () => {
      expect(isShopOpen('invalid' as ShopId, 12)).toBe(false);
    });
  });

  describe('getShopItem', () => {
    it('should find item in shop inventory', () => {
      const item = getShopItem(ShopId.VILLAGE_GENERAL_STORE, 'seed_parsnip');

      expect(item).toBeDefined();
      expect(item?.itemId).toBe('seed_parsnip');
      expect(item?.basePrice).toBe(20);
    });

    it('should return undefined for item not in shop', () => {
      const item = getShopItem(ShopId.VILLAGE_GENERAL_STORE, 'food_donut');

      expect(item).toBeUndefined();
    });
  });

  describe('calculateSellPrice', () => {
    it('should calculate correct sell price with 1.0 multiplier', () => {
      // Village store has 1.0 multiplier
      expect(calculateSellPrice(ShopId.VILLAGE_GENERAL_STORE, 100)).toBe(100);
    });

    it('should calculate correct sell price with 0.8 multiplier', () => {
      // Bakery has 0.8 multiplier
      expect(calculateSellPrice(ShopId.NEXDO_BAKERY, 100)).toBe(80);
    });

    it('should calculate correct sell price with 1.2 multiplier', () => {
      // Aquarium shop has 1.2 multiplier
      expect(calculateSellPrice(ShopId.NEXDO_AQUARIUM_SHOP, 100)).toBe(120);
    });

    it('should calculate correct sell price with 0.6 multiplier', () => {
      // Accessories shop has 0.6 multiplier
      expect(calculateSellPrice(ShopId.NEXDO_ACCESSORIES, 100)).toBe(60);
    });

    it('should return 0 for invalid shop', () => {
      expect(calculateSellPrice('invalid' as ShopId, 100)).toBe(0);
    });

    it('should floor the result', () => {
      // 35 * 0.8 = 28
      expect(calculateSellPrice(ShopId.NEXDO_BAKERY, 35)).toBe(28);
    });
  });

  describe('getAllShopIds', () => {
    it('should return all shop IDs', () => {
      const ids = getAllShopIds();

      expect(ids.length).toBe(5);
      expect(ids).toContain(ShopId.VILLAGE_GENERAL_STORE);
      expect(ids).toContain(ShopId.NEXDO_BAKERY);
      expect(ids).toContain(ShopId.NEXDO_AQUARIUM_SHOP);
      expect(ids).toContain(ShopId.NEXDO_ACCESSORIES);
      expect(ids).toContain(ShopId.SNOWMAN_GIFTS);
    });
  });
});
