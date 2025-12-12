import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Bed } from '../../entities/Bed';
import { TimeSystem } from '../../systems/TimeSystem';
import { PlayerStats } from '../../systems/PlayerStats';
import { WeatherSystem } from '../../systems/WeatherSystem';
import Phaser from 'phaser';

describe('Bed', () => {
  let bed: Bed;
  let mockScene: any;
  let timeSystem: TimeSystem;
  let playerStats: PlayerStats;

  beforeEach(() => {
    // Reset singletons
    WeatherSystem.resetInstance();

    mockScene = new Phaser.Scene();
    bed = new Bed(mockScene, 100, 100, 3, 3);

    // Create systems
    timeSystem = new TimeSystem(mockScene);
    playerStats = new PlayerStats();

    // Set up bed with systems
    bed.setSystems(timeSystem, playerStats);
  });

  describe('initialization', () => {
    it('should create bed at correct position', () => {
      expect(bed.x).toBe(100);
      expect(bed.y).toBe(100);
    });

    it('should store tile coordinates', () => {
      const coords = bed.getTileCoords();
      expect(coords.x).toBe(3);
      expect(coords.y).toBe(3);
    });

    it('should have default configuration', () => {
      const config = bed.getConfig();
      expect(config.energyRestorePercent).toBe(1.0);
      expect(config.wakeHour).toBe(6);
      expect(config.canSleepAnytime).toBe(false);
      expect(config.minimumEnergyToSleep).toBe(0);
    });

    it('should accept custom configuration', () => {
      const customBed = new Bed(mockScene, 0, 0, 0, 0, {
        energyRestorePercent: 0.5,
        wakeHour: 8,
        canSleepAnytime: true,
      });

      const config = customBed.getConfig();
      expect(config.energyRestorePercent).toBe(0.5);
      expect(config.wakeHour).toBe(8);
      expect(config.canSleepAnytime).toBe(true);
    });

    it('should have event emitter', () => {
      expect(bed.events).toBeDefined();
    });
  });

  describe('proximity detection', () => {
    it('should detect player nearby', () => {
      bed.updateProximity(110, 110); // Close to bed
      expect(bed.isPlayerNear()).toBe(true);
    });

    it('should detect player far away', () => {
      bed.updateProximity(500, 500); // Far from bed
      expect(bed.isPlayerNear()).toBe(false);
    });

    it('should emit playerNearby event when player approaches', () => {
      const callback = vi.fn();
      bed.events.on('playerNearby', callback);

      bed.updateProximity(500, 500); // Start far
      bed.updateProximity(110, 110); // Move close

      expect(callback).toHaveBeenCalled();
    });

    it('should emit playerLeft event when player leaves', () => {
      const callback = vi.fn();
      bed.events.on('playerLeft', callback);

      bed.updateProximity(110, 110); // Start close
      bed.updateProximity(500, 500); // Move far

      expect(callback).toHaveBeenCalled();
    });
  });

  describe('canSleep', () => {
    it('should allow sleep at night', () => {
      timeSystem.setTime(22, 0); // 10 PM
      const result = bed.canSleep();
      expect(result.allowed).toBe(true);
    });

    it('should not allow sleep during day by default', () => {
      timeSystem.setTime(12, 0); // Noon
      const result = bed.canSleep();
      expect(result.allowed).toBe(false);
      expect(result.reason).toContain('night');
    });

    it('should allow sleep anytime if configured', () => {
      bed.setConfig({ canSleepAnytime: true });
      timeSystem.setTime(12, 0); // Noon
      const result = bed.canSleep();
      expect(result.allowed).toBe(true);
    });

    it('should not allow sleep without systems', () => {
      const bedWithoutSystems = new Bed(mockScene, 0, 0, 0, 0);
      const result = bedWithoutSystems.canSleep();
      expect(result.allowed).toBe(false);
      expect(result.reason).toContain('not initialized');
    });
  });

  describe('sleep', () => {
    beforeEach(() => {
      timeSystem.setTime(22, 0); // Night time
      playerStats.setEnergy(50); // Partial energy
    });

    it('should advance day when sleeping', () => {
      const beforeDay = timeSystem.getTimeData().day;
      bed.sleep();
      const afterDay = timeSystem.getTimeData().day;
      expect(afterDay).toBe(beforeDay + 1);
    });

    it('should set wake hour', () => {
      bed.sleep();
      expect(timeSystem.getTimeData().hour).toBe(6);
    });

    it('should restore energy', () => {
      bed.sleep();
      expect(playerStats.getEnergy()).toBe(playerStats.getMaxEnergy());
    });

    it('should restore partial energy if configured', () => {
      bed.setConfig({ energyRestorePercent: 0.5 });
      const maxEnergy = playerStats.getMaxEnergy();
      const startEnergy = 50;
      playerStats.setEnergy(startEnergy);

      bed.sleep();

      const expectedEnergy = Math.min(startEnergy + Math.floor(maxEnergy * 0.5), maxEnergy);
      expect(playerStats.getEnergy()).toBe(expectedEnergy);
    });

    it('should return sleep result', () => {
      const result = bed.sleep();
      expect(result).not.toBeNull();
      expect(result?.previousDay).toBeDefined();
      expect(result?.newDay).toBeDefined();
      expect(result?.energyRestored).toBeDefined();
      expect(result?.newEnergy).toBeDefined();
    });

    it('should emit beforeSleep event', () => {
      const callback = vi.fn();
      bed.events.on('beforeSleep', callback);

      bed.sleep();

      expect(callback).toHaveBeenCalled();
    });

    it('should emit afterSleep event', () => {
      const callback = vi.fn();
      bed.events.on('afterSleep', callback);

      bed.sleep();

      expect(callback).toHaveBeenCalledWith(expect.objectContaining({
        previousDay: expect.any(Number),
        newDay: expect.any(Number),
        energyRestored: expect.any(Number),
      }));
    });

    it('should not sleep if cannot sleep', () => {
      timeSystem.setTime(12, 0); // Daytime
      const result = bed.sleep();
      expect(result).toBeNull();
    });

    it('should emit sleepFailed when cannot sleep', () => {
      const callback = vi.fn();
      bed.events.on('sleepFailed', callback);

      timeSystem.setTime(12, 0); // Daytime
      bed.sleep();

      expect(callback).toHaveBeenCalledWith(expect.objectContaining({
        reason: expect.any(String),
      }));
    });
  });

  describe('interact', () => {
    beforeEach(() => {
      timeSystem.setTime(22, 0); // Night time
      bed.updateProximity(110, 110); // Player nearby
    });

    it('should succeed when player is nearby and can sleep', () => {
      const result = bed.interact();
      expect(result.success).toBe(true);
      expect(result.result).toBeDefined();
      expect(result.message).toContain('Energy restored');
    });

    it('should fail when player is not nearby', () => {
      bed.updateProximity(500, 500); // Player far
      const result = bed.interact();
      expect(result.success).toBe(false);
      expect(result.message).toContain('far');
    });

    it('should fail when cannot sleep', () => {
      timeSystem.setTime(12, 0); // Daytime
      const result = bed.interact();
      expect(result.success).toBe(false);
      expect(result.message).toContain('night');
    });
  });

  describe('with weather system', () => {
    it('should advance weather when sleeping', () => {
      const weatherSystem = WeatherSystem.getInstance();
      bed.setSystems(timeSystem, playerStats, weatherSystem);

      timeSystem.setTime(22, 0);
      const tomorrowWeather = weatherSystem.getTomorrowWeather();

      bed.sleep();

      expect(weatherSystem.getCurrentWeather()).toBe(tomorrowWeather);
    });
  });

  describe('configuration', () => {
    it('should update configuration', () => {
      bed.setConfig({ wakeHour: 8 });
      expect(bed.getConfig().wakeHour).toBe(8);
    });

    it('should merge configuration', () => {
      const originalConfig = bed.getConfig();
      bed.setConfig({ wakeHour: 8 });

      const newConfig = bed.getConfig();
      expect(newConfig.wakeHour).toBe(8);
      expect(newConfig.energyRestorePercent).toBe(originalConfig.energyRestorePercent);
    });

    it('should wake at configured hour', () => {
      bed.setConfig({ wakeHour: 9 });
      timeSystem.setTime(22, 0);

      bed.sleep();

      expect(timeSystem.getTimeData().hour).toBe(9);
    });
  });

  describe('cleanup', () => {
    it('should clean up on destroy', () => {
      const callback = vi.fn();
      bed.events.on('afterSleep', callback);

      bed.destroy();

      // Events should be removed (though we can't easily test this)
    });
  });
});
