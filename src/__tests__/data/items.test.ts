import { describe, it, expect } from 'vitest';
import {
  ItemType,
  TOOL_IDS,
  ITEMS,
  getItem,
  isTool,
  getAllTools,
} from '../../data/items';

describe('Items Data', () => {
  describe('TOOL_IDS', () => {
    it('should have all tool IDs defined', () => {
      expect(TOOL_IDS.HOE).toBe('tool_hoe');
      expect(TOOL_IDS.WATERING_CAN).toBe('tool_watering_can');
      expect(TOOL_IDS.SCYTHE).toBe('tool_scythe');
      expect(TOOL_IDS.AXE).toBe('tool_axe');
      expect(TOOL_IDS.PICKAXE).toBe('tool_pickaxe');
      expect(TOOL_IDS.FISHING_ROD).toBe('tool_fishing_rod');
    });
  });

  describe('ITEMS', () => {
    it('should contain all tools', () => {
      expect(ITEMS[TOOL_IDS.HOE]).toBeDefined();
      expect(ITEMS[TOOL_IDS.WATERING_CAN]).toBeDefined();
      expect(ITEMS[TOOL_IDS.SCYTHE]).toBeDefined();
      expect(ITEMS[TOOL_IDS.AXE]).toBeDefined();
      expect(ITEMS[TOOL_IDS.PICKAXE]).toBeDefined();
      expect(ITEMS[TOOL_IDS.FISHING_ROD]).toBeDefined();
    });

    it('should have correct tool properties', () => {
      const hoe = ITEMS[TOOL_IDS.HOE];
      expect(hoe.type).toBe(ItemType.TOOL);
      expect(hoe.name).toBe('Hoe');
      expect(hoe.energyCost).toBe(2);
      expect(hoe.stackable).toBe(false);
      expect(hoe.maxStack).toBe(1);
    });

    it('should have watering can with water capacity', () => {
      const wateringCan = ITEMS[TOOL_IDS.WATERING_CAN];
      expect(wateringCan.waterCapacity).toBe(40);
      expect(wateringCan.energyCost).toBe(1);
    });

    it('should have correct energy costs', () => {
      expect(ITEMS[TOOL_IDS.HOE].energyCost).toBe(2);
      expect(ITEMS[TOOL_IDS.WATERING_CAN].energyCost).toBe(1);
      expect(ITEMS[TOOL_IDS.SCYTHE].energyCost).toBe(1);
      expect(ITEMS[TOOL_IDS.AXE].energyCost).toBe(4);
      expect(ITEMS[TOOL_IDS.PICKAXE].energyCost).toBe(3);
      expect(ITEMS[TOOL_IDS.FISHING_ROD].energyCost).toBe(0);
    });
  });

  describe('getItem', () => {
    it('should return item by ID', () => {
      const hoe = getItem(TOOL_IDS.HOE);
      expect(hoe).toBeDefined();
      expect(hoe?.name).toBe('Hoe');
    });

    it('should return undefined for invalid ID', () => {
      const item = getItem('invalid_id');
      expect(item).toBeUndefined();
    });
  });

  describe('isTool', () => {
    it('should return true for tool IDs', () => {
      expect(isTool(TOOL_IDS.HOE)).toBe(true);
      expect(isTool(TOOL_IDS.AXE)).toBe(true);
    });

    it('should return false for invalid IDs', () => {
      expect(isTool('invalid_id')).toBe(false);
    });
  });

  describe('getAllTools', () => {
    it('should return all tools', () => {
      const tools = getAllTools();
      expect(tools).toHaveLength(6);
      expect(tools.every((tool) => tool.type === ItemType.TOOL)).toBe(true);
    });

    it('should return tools with correct properties', () => {
      const tools = getAllTools();
      const toolNames = tools.map((t) => t.name);
      expect(toolNames).toContain('Hoe');
      expect(toolNames).toContain('Watering Can');
      expect(toolNames).toContain('Scythe');
      expect(toolNames).toContain('Axe');
      expect(toolNames).toContain('Pickaxe');
      expect(toolNames).toContain('Fishing Rod');
    });
  });
});
