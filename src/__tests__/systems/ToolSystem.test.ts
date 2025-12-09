import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ToolSystem } from '../../systems/ToolSystem';
import { PlayerStats } from '../../systems/PlayerStats';
import { TOOL_IDS } from '../../data/items';
import Phaser from 'phaser';

describe('ToolSystem', () => {
  let toolSystem: ToolSystem;
  let playerStats: PlayerStats;
  let mockScene: any;

  beforeEach(() => {
    mockScene = new Phaser.Scene();
    playerStats = new PlayerStats(100, 500);
    toolSystem = new ToolSystem(mockScene, playerStats);
  });

  describe('tool equipment', () => {
    it('should equip a tool', () => {
      const result = toolSystem.equipTool(TOOL_IDS.HOE);
      expect(result).toBe(true);
      expect(toolSystem.getEquippedToolId()).toBe(TOOL_IDS.HOE);
    });

    it('should get equipped tool details', () => {
      toolSystem.equipTool(TOOL_IDS.HOE);
      const tool = toolSystem.getEquippedTool();
      expect(tool).toBeDefined();
      expect(tool?.name).toBe('Hoe');
    });

    it('should unequip tool', () => {
      toolSystem.equipTool(TOOL_IDS.HOE);
      toolSystem.equipTool(null);
      expect(toolSystem.getEquippedToolId()).toBeNull();
    });

    it('should return false for invalid tool', () => {
      const result = toolSystem.equipTool('invalid_tool');
      expect(result).toBe(false);
    });

    it('should emit toolEquipped event', () => {
      const callback = vi.fn();
      toolSystem.events.on('toolEquipped', callback);

      toolSystem.equipTool(TOOL_IDS.HOE);
      expect(callback).toHaveBeenCalledWith(TOOL_IDS.HOE);
    });

    it('should emit toolEquipped with null when unequipping', () => {
      const callback = vi.fn();
      toolSystem.events.on('toolEquipped', callback);

      toolSystem.equipTool(TOOL_IDS.HOE);
      toolSystem.equipTool(null);
      expect(callback).toHaveBeenLastCalledWith(null);
    });
  });

  describe('tool usage', () => {
    beforeEach(() => {
      toolSystem.equipTool(TOOL_IDS.HOE);
    });

    it('should use tool successfully', () => {
      const result = toolSystem.useTool(5, 5, 'down');
      expect(result.success).toBe(true);
      expect(result.energyUsed).toBe(2); // Hoe costs 2 energy
    });

    it('should consume energy when using tool', () => {
      const initialEnergy = playerStats.getEnergy();
      toolSystem.useTool(5, 5, 'down');
      expect(playerStats.getEnergy()).toBe(initialEnergy - 2);
    });

    it('should fail if no tool equipped', () => {
      toolSystem.equipTool(null);
      const result = toolSystem.useTool(5, 5, 'down');
      expect(result.success).toBe(false);
      expect(result.reason).toBe('No tool equipped');
    });

    it('should fail if not enough energy', () => {
      playerStats.setEnergy(1);
      const result = toolSystem.useTool(5, 5, 'down');
      expect(result.success).toBe(false);
      expect(result.reason).toBe('Not enough energy');
    });

    it('should fail if tool already in use', () => {
      toolSystem.useTool(5, 5, 'down');
      const result = toolSystem.useTool(5, 5, 'down');
      expect(result.success).toBe(false);
      expect(result.reason).toBe('Tool already in use');
    });

    it('should emit toolUsed event', () => {
      const callback = vi.fn();
      toolSystem.events.on('toolUsed', callback);

      toolSystem.useTool(5, 5, 'down');
      expect(callback).toHaveBeenCalledWith({
        toolId: TOOL_IDS.HOE,
        targetX: 5,
        targetY: 5,
        direction: 'down',
      });
    });

    it('should set tool in use state', () => {
      toolSystem.useTool(5, 5, 'down');
      expect(toolSystem.isToolInUse()).toBe(true);
    });
  });

  describe('tool-specific effects', () => {
    it('should emit tillSoil event for hoe', () => {
      const callback = vi.fn();
      toolSystem.events.on('tillSoil', callback);

      toolSystem.equipTool(TOOL_IDS.HOE);
      toolSystem.useTool(5, 5, 'down');

      expect(callback).toHaveBeenCalledWith({ x: 5, y: 5 });
    });

    it('should emit waterTile event for watering can', () => {
      const callback = vi.fn();
      toolSystem.events.on('waterTile', callback);

      toolSystem.equipTool(TOOL_IDS.WATERING_CAN);
      toolSystem.useTool(5, 5, 'down');

      expect(callback).toHaveBeenCalledWith({ x: 5, y: 5 });
    });

    it('should emit harvestCrop event for scythe', () => {
      const callback = vi.fn();
      toolSystem.events.on('harvestCrop', callback);

      toolSystem.equipTool(TOOL_IDS.SCYTHE);
      toolSystem.useTool(5, 5, 'down');

      expect(callback).toHaveBeenCalledWith({ x: 5, y: 5 });
    });

    it('should emit chopWood event for axe', () => {
      const callback = vi.fn();
      toolSystem.events.on('chopWood', callback);

      toolSystem.equipTool(TOOL_IDS.AXE);
      toolSystem.useTool(5, 5, 'down');

      expect(callback).toHaveBeenCalledWith({ x: 5, y: 5 });
    });

    it('should emit breakRock event for pickaxe', () => {
      const callback = vi.fn();
      toolSystem.events.on('breakRock', callback);

      toolSystem.equipTool(TOOL_IDS.PICKAXE);
      toolSystem.useTool(5, 5, 'down');

      expect(callback).toHaveBeenCalledWith({ x: 5, y: 5 });
    });

    it('should emit startFishing event for fishing rod', () => {
      const callback = vi.fn();
      toolSystem.events.on('startFishing', callback);

      toolSystem.equipTool(TOOL_IDS.FISHING_ROD);
      toolSystem.useTool(5, 5, 'down');

      expect(callback).toHaveBeenCalledWith({ x: 5, y: 5 });
    });
  });

  describe('watering can water level', () => {
    beforeEach(() => {
      toolSystem.equipTool(TOOL_IDS.WATERING_CAN);
    });

    it('should start with full water', () => {
      expect(toolSystem.getWaterLevel()).toBe(40);
      expect(toolSystem.getMaxWaterLevel()).toBe(40);
    });

    it('should decrease water level when used', () => {
      toolSystem.useTool(5, 5, 'down');
      expect(toolSystem.getWaterLevel()).toBe(39);
    });

    it('should fail if watering can is empty', () => {
      toolSystem.setWaterLevel(0);
      const result = toolSystem.useTool(5, 5, 'down');
      expect(result.success).toBe(false);
      expect(result.reason).toBe('Watering can is empty');
    });

    it('should refill watering can', () => {
      toolSystem.setWaterLevel(10);
      toolSystem.refillWateringCan();
      expect(toolSystem.getWaterLevel()).toBe(40);
    });

    it('should set water level manually', () => {
      toolSystem.setWaterLevel(25);
      expect(toolSystem.getWaterLevel()).toBe(25);
    });

    it('should clamp water level to valid range', () => {
      toolSystem.setWaterLevel(50);
      expect(toolSystem.getWaterLevel()).toBe(40);

      toolSystem.setWaterLevel(-10);
      expect(toolSystem.getWaterLevel()).toBe(0);
    });

    it('should emit waterLevelChanged event', () => {
      const callback = vi.fn();
      toolSystem.events.on('waterLevelChanged', callback);

      toolSystem.setWaterLevel(20);
      expect(callback).toHaveBeenCalledWith(20, 40);
    });
  });

  describe('getTargetTile', () => {
    it('should calculate target tile up', () => {
      const target = toolSystem.getTargetTile(100, 100, 'up', 32);
      expect(target.tileX).toBe(3);
      expect(target.tileY).toBe(2); // One tile up from 3,3
    });

    it('should calculate target tile down', () => {
      const target = toolSystem.getTargetTile(100, 100, 'down', 32);
      expect(target.tileX).toBe(3);
      expect(target.tileY).toBe(4); // One tile down from 3,3
    });

    it('should calculate target tile left', () => {
      const target = toolSystem.getTargetTile(100, 100, 'left', 32);
      expect(target.tileX).toBe(2); // One tile left from 3,3
      expect(target.tileY).toBe(3);
    });

    it('should calculate target tile right', () => {
      const target = toolSystem.getTargetTile(100, 100, 'right', 32);
      expect(target.tileX).toBe(4); // One tile right from 3,3
      expect(target.tileY).toBe(3);
    });

    it('should return pixel coordinates', () => {
      const target = toolSystem.getTargetTile(100, 100, 'up', 32);
      expect(target.x).toBe(3 * 32);
      expect(target.y).toBe(2 * 32);
    });
  });

  describe('destroy', () => {
    it('should remove all event listeners', () => {
      const callback = vi.fn();
      toolSystem.events.on('toolUsed', callback);

      toolSystem.destroy();
      toolSystem.equipTool(TOOL_IDS.HOE);

      expect(callback).not.toHaveBeenCalled();
    });
  });
});
