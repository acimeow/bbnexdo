import { describe, it, expect, beforeEach, vi } from 'vitest';
import { PlayerStats } from '../../systems/PlayerStats';

describe('PlayerStats', () => {
  let stats: PlayerStats;

  beforeEach(() => {
    stats = new PlayerStats(100, 500);
  });

  describe('initialization', () => {
    it('should initialize with correct energy', () => {
      expect(stats.getEnergy()).toBe(100);
      expect(stats.getMaxEnergy()).toBe(100);
    });

    it('should initialize with correct money', () => {
      expect(stats.getMoney()).toBe(500);
    });

    it('should initialize with default values if not provided', () => {
      const defaultStats = new PlayerStats();
      expect(defaultStats.getEnergy()).toBe(100);
      expect(defaultStats.getMoney()).toBe(500);
    });
  });

  describe('energy management', () => {
    it('should add energy correctly', () => {
      stats.setEnergy(50);
      stats.addEnergy(25);
      expect(stats.getEnergy()).toBe(75);
    });

    it('should not exceed max energy when adding', () => {
      stats.addEnergy(50);
      expect(stats.getEnergy()).toBe(100);
    });

    it('should remove energy correctly', () => {
      const result = stats.removeEnergy(30);
      expect(result).toBe(true);
      expect(stats.getEnergy()).toBe(70);
    });

    it('should return false when removing more energy than available', () => {
      const result = stats.removeEnergy(150);
      expect(result).toBe(false);
      expect(stats.getEnergy()).toBe(100);
    });

    it('should check if player has enough energy', () => {
      expect(stats.hasEnergy(50)).toBe(true);
      expect(stats.hasEnergy(150)).toBe(false);
    });

    it('should restore energy to max', () => {
      stats.setEnergy(30);
      stats.restoreEnergy();
      expect(stats.getEnergy()).toBe(100);
    });

    it('should get energy percentage correctly', () => {
      stats.setEnergy(50);
      expect(stats.getEnergyPercent()).toBe(0.5);
    });

    it('should set max energy correctly', () => {
      stats.setMaxEnergy(150);
      expect(stats.getMaxEnergy()).toBe(150);
    });

    it('should cap current energy when max energy is reduced', () => {
      stats.setEnergy(100);
      stats.setMaxEnergy(50);
      expect(stats.getEnergy()).toBe(50);
    });
  });

  describe('money management', () => {
    it('should add money correctly', () => {
      stats.addMoney(100);
      expect(stats.getMoney()).toBe(600);
    });

    it('should remove money correctly', () => {
      const result = stats.removeMoney(200);
      expect(result).toBe(true);
      expect(stats.getMoney()).toBe(300);
    });

    it('should return false when removing more money than available', () => {
      const result = stats.removeMoney(600);
      expect(result).toBe(false);
      expect(stats.getMoney()).toBe(500);
    });

    it('should check if player has enough money', () => {
      expect(stats.hasMoney(400)).toBe(true);
      expect(stats.hasMoney(600)).toBe(false);
    });

    it('should set money correctly', () => {
      stats.setMoney(1000);
      expect(stats.getMoney()).toBe(1000);
    });

    it('should not allow negative money', () => {
      stats.setMoney(-100);
      expect(stats.getMoney()).toBe(0);
    });
  });

  describe('events', () => {
    it('should emit energyChange event when energy changes', () => {
      const callback = vi.fn();
      stats.events.on('energyChange', callback);

      stats.setEnergy(50);
      stats.addEnergy(10);
      expect(callback).toHaveBeenCalledWith(60, 100);
    });

    it('should emit moneyChange event when money changes', () => {
      const callback = vi.fn();
      stats.events.on('moneyChange', callback);

      stats.addMoney(100);
      expect(callback).toHaveBeenCalledWith(600);
    });

    it('should emit statsChange event when energy changes', () => {
      const callback = vi.fn();
      stats.events.on('statsChange', callback);

      stats.removeEnergy(20);
      expect(callback).toHaveBeenCalledWith({
        energy: 80,
        maxEnergy: 100,
        money: 500,
      });
    });

    it('should emit statsChange event when money changes', () => {
      const callback = vi.fn();
      stats.events.on('statsChange', callback);

      stats.addMoney(50);
      expect(callback).toHaveBeenCalledWith({
        energy: 100,
        maxEnergy: 100,
        money: 550,
      });
    });

    it('should not emit events when energy does not change', () => {
      const callback = vi.fn();
      stats.events.on('energyChange', callback);

      stats.addEnergy(0);
      expect(callback).not.toHaveBeenCalled();
    });
  });

  describe('getStatsData', () => {
    it('should return complete stats data', () => {
      const data = stats.getStatsData();
      expect(data).toEqual({
        energy: 100,
        maxEnergy: 100,
        money: 500,
      });
    });
  });

  describe('destroy', () => {
    it('should remove all event listeners', () => {
      const callback = vi.fn();
      stats.events.on('energyChange', callback);

      stats.destroy();
      stats.addEnergy(10);

      expect(callback).not.toHaveBeenCalled();
    });
  });
});
