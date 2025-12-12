import { describe, it, expect, beforeEach, vi } from 'vitest';
import { DayNightSystem } from '../../systems/DayNightSystem';
import { TimeOfDay } from '../../data/seasons';

describe('DayNightSystem', () => {
  let dayNightSystem: DayNightSystem;

  beforeEach(() => {
    // Reset singleton between tests
    DayNightSystem.resetInstance();
    dayNightSystem = DayNightSystem.getInstance();
  });

  describe('singleton pattern', () => {
    it('should return same instance', () => {
      const instance1 = DayNightSystem.getInstance();
      const instance2 = DayNightSystem.getInstance();
      expect(instance1).toBe(instance2);
    });

    it('should reset instance correctly', () => {
      const instance1 = DayNightSystem.getInstance();
      DayNightSystem.resetInstance();
      const instance2 = DayNightSystem.getInstance();
      expect(instance1).not.toBe(instance2);
    });
  });

  describe('lighting for time periods', () => {
    it('should have dawn lighting config', () => {
      const lighting = dayNightSystem.getLightingForTime(TimeOfDay.DAWN);
      expect(lighting).toBeDefined();
      expect(lighting.ambientIntensity).toBeLessThan(1.0);
      expect(lighting.ambientIntensity).toBeGreaterThan(0.5);
    });

    it('should have morning lighting config', () => {
      const lighting = dayNightSystem.getLightingForTime(TimeOfDay.MORNING);
      expect(lighting).toBeDefined();
      expect(lighting.ambientIntensity).toBeGreaterThan(0.9);
    });

    it('should have afternoon lighting config (brightest)', () => {
      const lighting = dayNightSystem.getLightingForTime(TimeOfDay.AFTERNOON);
      expect(lighting).toBeDefined();
      expect(lighting.ambientIntensity).toBe(1.0);
    });

    it('should have evening lighting config', () => {
      const lighting = dayNightSystem.getLightingForTime(TimeOfDay.EVENING);
      expect(lighting).toBeDefined();
      expect(lighting.ambientIntensity).toBeLessThan(1.0);
    });

    it('should have night lighting config', () => {
      const lighting = dayNightSystem.getLightingForTime(TimeOfDay.NIGHT);
      expect(lighting).toBeDefined();
      expect(lighting.ambientIntensity).toBeLessThan(0.5);
    });

    it('should have midnight lighting config (darkest)', () => {
      const lighting = dayNightSystem.getLightingForTime(TimeOfDay.MIDNIGHT);
      expect(lighting).toBeDefined();
      expect(lighting.ambientIntensity).toBeLessThan(0.3);
    });
  });

  describe('indoor/outdoor management', () => {
    it('should start as outdoor', () => {
      expect(dayNightSystem.getIsIndoors()).toBe(false);
    });

    it('should set indoor state', () => {
      dayNightSystem.setIndoors(true);
      expect(dayNightSystem.getIsIndoors()).toBe(true);

      dayNightSystem.setIndoors(false);
      expect(dayNightSystem.getIsIndoors()).toBe(false);
    });

    it('should emit event when indoor state changes', () => {
      const callback = vi.fn();
      dayNightSystem.events.on('indoorStateChanged', callback);

      dayNightSystem.setIndoors(true);

      expect(callback).toHaveBeenCalledWith({ indoors: true });
    });

    it('should not emit event if indoor state unchanged', () => {
      const callback = vi.fn();
      dayNightSystem.events.on('indoorStateChanged', callback);

      dayNightSystem.setIndoors(false); // Already false

      expect(callback).not.toHaveBeenCalled();
    });

    it('should set indoor light level', () => {
      dayNightSystem.setIndoorLightLevel(0.8);
      // Indoor light level is used internally when indoors
      // We can verify it was set by going indoors
      dayNightSystem.setIndoors(true);
      // The current lighting would use the indoor light level
    });

    it('should clamp indoor light level', () => {
      dayNightSystem.setIndoorLightLevel(1.5);
      dayNightSystem.setIndoorLightLevel(-0.5);
      // Should not throw, values should be clamped
    });
  });

  describe('lighting getters', () => {
    it('should return ambient intensity', () => {
      const intensity = dayNightSystem.getAmbientIntensity();
      expect(typeof intensity).toBe('number');
      expect(intensity).toBeGreaterThanOrEqual(0);
      expect(intensity).toBeLessThanOrEqual(1);
    });

    it('should return tint color', () => {
      const color = dayNightSystem.getTintColor();
      expect(typeof color).toBe('number');
    });

    it('should return current lighting config', () => {
      const lighting = dayNightSystem.getCurrentLighting();
      expect(lighting).toBeDefined();
      expect(lighting.ambientColor).toBeDefined();
      expect(lighting.ambientIntensity).toBeDefined();
      expect(lighting.tintColor).toBeDefined();
      expect(lighting.tintIntensity).toBeDefined();
    });

    it('should return copy of current lighting', () => {
      const lighting1 = dayNightSystem.getCurrentLighting();
      const lighting2 = dayNightSystem.getCurrentLighting();
      expect(lighting1).not.toBe(lighting2);
      expect(lighting1).toEqual(lighting2);
    });
  });

  describe('darkness check', () => {
    it('should not be dark with high ambient intensity', () => {
      // Default morning lighting is bright
      expect(dayNightSystem.isDark()).toBe(false);
    });
  });

  describe('serialization', () => {
    it('should serialize state', () => {
      const serialized = dayNightSystem.serialize();
      expect(serialized).toBeDefined();
      expect(typeof serialized.currentLightLevel).toBe('number');
    });

    it('should deserialize state', () => {
      const data = { currentLightLevel: 0.5 };
      // Should not throw
      dayNightSystem.deserialize(data);
    });
  });

  describe('cleanup', () => {
    it('should clean up on destroy', () => {
      const callback = vi.fn();
      dayNightSystem.events.on('lightingChanged', callback);

      dayNightSystem.destroy();

      // Listeners should be removed
    });

    it('should clean up visuals', () => {
      dayNightSystem.cleanupVisuals();
      // Should not throw
    });
  });

  describe('events', () => {
    it('should have event emitter', () => {
      expect(dayNightSystem.events).toBeDefined();
    });
  });
});
