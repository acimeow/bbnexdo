import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ShippingBin } from '../../entities/ShippingBin';
import { CropQuality } from '../../data/crops';

// Mock scene
const createMockScene = () => ({
  add: {
    existing: vi.fn((obj: any) => obj),
  },
});

describe('ShippingBin', () => {
  let mockScene: any;

  beforeEach(() => {
    mockScene = createMockScene();
  });

  describe('constructor', () => {
    it('should initialize with empty shipped items', () => {
      const bin = new ShippingBin(mockScene, 100, 100, 5, 5);

      expect(bin.getShippedItems()).toHaveLength(0);
      expect(bin.hasItems()).toBe(false);
      expect(bin.calculateTotal()).toBe(0);
      expect(bin.getItemCount()).toBe(0);
    });

    it('should store tile coordinates', () => {
      const bin = new ShippingBin(mockScene, 100, 100, 7, 3);
      const coords = bin.getTileCoords();

      expect(coords).toEqual({ x: 7, y: 3 });
    });

    it('should add itself to the scene', () => {
      const bin = new ShippingBin(mockScene, 100, 100, 5, 5);
      expect(mockScene.add.existing).toHaveBeenCalledWith(bin);
    });
  });

  describe('addItem', () => {
    it('should add a new item to shipping bin', () => {
      const bin = new ShippingBin(mockScene, 100, 100, 5, 5);

      bin.addItem('crop_parsnip', 'Parsnip', 1, CropQuality.NORMAL, 35);

      const items = bin.getShippedItems();
      expect(items).toHaveLength(1);
      expect(items[0]).toEqual({
        itemId: 'crop_parsnip',
        itemName: 'Parsnip',
        quantity: 1,
        quality: CropQuality.NORMAL,
        pricePerItem: 35,
        totalPrice: 35,
      });
    });

    it('should stack items with same id and quality', () => {
      const bin = new ShippingBin(mockScene, 100, 100, 5, 5);

      bin.addItem('crop_parsnip', 'Parsnip', 1, CropQuality.NORMAL, 35);
      bin.addItem('crop_parsnip', 'Parsnip', 2, CropQuality.NORMAL, 35);

      const items = bin.getShippedItems();
      expect(items).toHaveLength(1);
      expect(items[0].quantity).toBe(3);
      expect(items[0].totalPrice).toBe(105); // 3 * 35
    });

    it('should not stack items with different qualities', () => {
      const bin = new ShippingBin(mockScene, 100, 100, 5, 5);

      bin.addItem('crop_parsnip', 'Parsnip', 1, CropQuality.NORMAL, 35);
      bin.addItem('crop_parsnip', 'Parsnip', 1, CropQuality.GOLD, 52);

      const items = bin.getShippedItems();
      expect(items).toHaveLength(2);
    });

    it('should emit itemAdded event', () => {
      const bin = new ShippingBin(mockScene, 100, 100, 5, 5);
      const eventSpy = vi.fn();
      bin.events.on('itemAdded', eventSpy);

      bin.addItem('crop_parsnip', 'Parsnip', 1, CropQuality.NORMAL, 35);

      expect(eventSpy).toHaveBeenCalledWith({
        itemId: 'crop_parsnip',
        itemName: 'Parsnip',
        quantity: 1,
        quality: CropQuality.NORMAL,
        pricePerItem: 35,
      });
    });

    it('should handle multiple different items', () => {
      const bin = new ShippingBin(mockScene, 100, 100, 5, 5);

      bin.addItem('crop_parsnip', 'Parsnip', 1, CropQuality.NORMAL, 35);
      bin.addItem('crop_potato', 'Potato', 2, CropQuality.SILVER, 100);
      bin.addItem('crop_cauliflower', 'Cauliflower', 1, CropQuality.IRIDIUM, 350);

      const items = bin.getShippedItems();
      expect(items).toHaveLength(3);
    });
  });

  describe('calculateTotal', () => {
    it('should return 0 for empty bin', () => {
      const bin = new ShippingBin(mockScene, 100, 100, 5, 5);
      expect(bin.calculateTotal()).toBe(0);
    });

    it('should calculate total for single item', () => {
      const bin = new ShippingBin(mockScene, 100, 100, 5, 5);

      bin.addItem('crop_parsnip', 'Parsnip', 3, CropQuality.NORMAL, 35);

      expect(bin.calculateTotal()).toBe(105); // 3 * 35
    });

    it('should calculate total for multiple items', () => {
      const bin = new ShippingBin(mockScene, 100, 100, 5, 5);

      bin.addItem('crop_parsnip', 'Parsnip', 2, CropQuality.NORMAL, 35);
      bin.addItem('crop_potato', 'Potato', 1, CropQuality.GOLD, 120);
      bin.addItem('crop_cauliflower', 'Cauliflower', 1, CropQuality.IRIDIUM, 350);

      expect(bin.calculateTotal()).toBe(540); // 70 + 120 + 350
    });

    it('should update total when items are added', () => {
      const bin = new ShippingBin(mockScene, 100, 100, 5, 5);

      bin.addItem('crop_parsnip', 'Parsnip', 1, CropQuality.NORMAL, 35);
      expect(bin.calculateTotal()).toBe(35);

      bin.addItem('crop_parsnip', 'Parsnip', 1, CropQuality.NORMAL, 35);
      expect(bin.calculateTotal()).toBe(70);
    });
  });

  describe('getItemCount', () => {
    it('should return 0 for empty bin', () => {
      const bin = new ShippingBin(mockScene, 100, 100, 5, 5);
      expect(bin.getItemCount()).toBe(0);
    });

    it('should count total quantity across all items', () => {
      const bin = new ShippingBin(mockScene, 100, 100, 5, 5);

      bin.addItem('crop_parsnip', 'Parsnip', 3, CropQuality.NORMAL, 35);
      bin.addItem('crop_potato', 'Potato', 2, CropQuality.SILVER, 100);

      expect(bin.getItemCount()).toBe(5);
    });
  });

  describe('hasItems', () => {
    it('should return false for empty bin', () => {
      const bin = new ShippingBin(mockScene, 100, 100, 5, 5);
      expect(bin.hasItems()).toBe(false);
    });

    it('should return true when items are present', () => {
      const bin = new ShippingBin(mockScene, 100, 100, 5, 5);

      bin.addItem('crop_parsnip', 'Parsnip', 1, CropQuality.NORMAL, 35);

      expect(bin.hasItems()).toBe(true);
    });

    it('should return false after clearing', () => {
      const bin = new ShippingBin(mockScene, 100, 100, 5, 5);

      bin.addItem('crop_parsnip', 'Parsnip', 1, CropQuality.NORMAL, 35);
      bin.clear();

      expect(bin.hasItems()).toBe(false);
    });
  });

  describe('clear', () => {
    it('should remove all items from bin', () => {
      const bin = new ShippingBin(mockScene, 100, 100, 5, 5);

      bin.addItem('crop_parsnip', 'Parsnip', 3, CropQuality.NORMAL, 35);
      bin.addItem('crop_potato', 'Potato', 2, CropQuality.SILVER, 100);

      bin.clear();

      expect(bin.getShippedItems()).toHaveLength(0);
      expect(bin.hasItems()).toBe(false);
      expect(bin.calculateTotal()).toBe(0);
    });

    it('should emit cleared event', () => {
      const bin = new ShippingBin(mockScene, 100, 100, 5, 5);
      const eventSpy = vi.fn();
      bin.events.on('cleared', eventSpy);

      bin.addItem('crop_parsnip', 'Parsnip', 1, CropQuality.NORMAL, 35);
      bin.clear();

      expect(eventSpy).toHaveBeenCalled();
    });
  });

  describe('isPlayerNear', () => {
    it('should return true when player is within default range', () => {
      const bin = new ShippingBin(mockScene, 100, 100, 5, 5);

      // Player at same position
      expect(bin.isPlayerNear(100, 100)).toBe(true);

      // Player 40 pixels away (within default 48)
      expect(bin.isPlayerNear(140, 100)).toBe(true);
    });

    it('should return false when player is outside default range', () => {
      const bin = new ShippingBin(mockScene, 100, 100, 5, 5);

      // Player 60 pixels away (outside default 48)
      expect(bin.isPlayerNear(160, 100)).toBe(false);
    });

    it('should accept custom range', () => {
      const bin = new ShippingBin(mockScene, 100, 100, 5, 5);

      // Player 60 pixels away
      expect(bin.isPlayerNear(160, 100, 64)).toBe(true);
      expect(bin.isPlayerNear(160, 100, 32)).toBe(false);
    });

    it('should calculate distance diagonally', () => {
      const bin = new ShippingBin(mockScene, 100, 100, 5, 5);

      // Player at (130, 130) is ~42 pixels away diagonally
      expect(bin.isPlayerNear(130, 130, 48)).toBe(true);
      expect(bin.isPlayerNear(130, 130, 40)).toBe(false);
    });
  });

  describe('getShippedItems', () => {
    it('should return a copy of items array', () => {
      const bin = new ShippingBin(mockScene, 100, 100, 5, 5);

      bin.addItem('crop_parsnip', 'Parsnip', 1, CropQuality.NORMAL, 35);

      const items1 = bin.getShippedItems();
      const items2 = bin.getShippedItems();

      expect(items1).toEqual(items2);
      expect(items1).not.toBe(items2); // Different references
    });
  });

  describe('quality variations', () => {
    it('should handle all quality levels', () => {
      const bin = new ShippingBin(mockScene, 100, 100, 5, 5);

      bin.addItem('crop_parsnip', 'Parsnip', 1, CropQuality.NORMAL, 35);
      bin.addItem('crop_parsnip', 'Parsnip', 1, CropQuality.SILVER, 43);
      bin.addItem('crop_parsnip', 'Parsnip', 1, CropQuality.GOLD, 52);
      bin.addItem('crop_parsnip', 'Parsnip', 1, CropQuality.IRIDIUM, 70);

      const items = bin.getShippedItems();
      expect(items).toHaveLength(4);
      expect(bin.calculateTotal()).toBe(200); // 35 + 43 + 52 + 70
    });
  });

  describe('integration test - typical shipping flow', () => {
    it('should handle a full day of farming', () => {
      const bin = new ShippingBin(mockScene, 100, 100, 5, 5);

      // Harvest 3 parsnips at different qualities
      bin.addItem('crop_parsnip', 'Parsnip', 1, CropQuality.GOLD, 52);
      bin.addItem('crop_parsnip', 'Parsnip', 1, CropQuality.IRIDIUM, 70);
      bin.addItem('crop_parsnip', 'Parsnip', 1, CropQuality.GOLD, 52);

      // Harvest 2 potatoes
      bin.addItem('crop_potato', 'Potato', 1, CropQuality.SILVER, 100);
      bin.addItem('crop_potato', 'Potato', 1, CropQuality.SILVER, 100);

      // Check state
      expect(bin.hasItems()).toBe(true);
      expect(bin.getItemCount()).toBe(5);

      const items = bin.getShippedItems();
      expect(items).toHaveLength(3); // 2 gold parsnips stacked, 1 iridium parsnip, 2 silver potatoes stacked

      // Calculate earnings
      const total = bin.calculateTotal();
      expect(total).toBe(374); // (52*2) + 70 + (100*2)

      // End of day - clear bin
      bin.clear();
      expect(bin.hasItems()).toBe(false);
      expect(bin.calculateTotal()).toBe(0);
    });
  });
});
