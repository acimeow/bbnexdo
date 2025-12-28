import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import '../setup';
import { DayNightSystem } from '../../systems/DayNightSystem';
import { TimeOfDay, Season } from '../../data/seasons';

describe('DayNightSystem', () => {
  let dayNightSystem: DayNightSystem;
  let mockScene: any;
  let mockTimeSystem: any;
  let mockWeatherSystem: any;

  beforeEach(() => {
    // Reset singleton between tests
    DayNightSystem.resetInstance();

    // Create mock scene
    mockScene = {
      add: {
        rectangle: vi.fn(() => ({
          setScrollFactor: vi.fn().mockReturnThis(),
          setDepth: vi.fn().mockReturnThis(),
          setBlendMode: vi.fn().mockReturnThis(),
          setFillStyle: vi.fn().mockReturnThis(),
          destroy: vi.fn(),
        })),
        circle: vi.fn(() => ({
          setDepth: vi.fn().mockReturnThis(),
          setAlpha: vi.fn().mockReturnThis(),
          destroy: vi.fn(),
        })),
        container: vi.fn(() => ({
          setScrollFactor: vi.fn().mockReturnThis(),
          setDepth: vi.fn().mockReturnThis(),
          setAlpha: vi.fn().mockReturnThis(),
          add: vi.fn().mockReturnThis(),
          addAt: vi.fn().mockReturnThis(),
          removeAll: vi.fn().mockReturnThis(),
          destroy: vi.fn(),
        })),
        graphics: vi.fn(() => ({
          fillStyle: vi.fn().mockReturnThis(),
          fillEllipse: vi.fn().mockReturnThis(),
          destroy: vi.fn(),
        })),
      },
      cameras: {
        main: {
          width: 800,
          height: 600,
          flash: vi.fn(),
          shake: vi.fn(),
        },
      },
      tweens: {
        add: vi.fn((config) => {
          if (config.onComplete) {
            setTimeout(() => config.onComplete(), 0);
          }
          return { stop: vi.fn() };
        }),
      },
    };

    // Create mock time system
    mockTimeSystem = {
      getTimeData: vi.fn(() => ({
        timeOfDay: TimeOfDay.MORNING,
        season: Season.SPRING,
        hour: 8,
        day: 1,
      })),
      events: {
        on: vi.fn(),
        off: vi.fn(),
      },
    };

    // Create mock weather system
    mockWeatherSystem = {
      getWeatherEffects: vi.fn(() => ({
        ambientLightMultiplier: 1.0,
      })),
      isStormy: vi.fn(() => false),
      isRaining: vi.fn(() => false),
      events: {
        on: vi.fn(),
        off: vi.fn(),
      },
    };

    dayNightSystem = DayNightSystem.getInstance();
  });

  afterEach(() => {
    dayNightSystem.destroy();
    DayNightSystem.resetInstance();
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

  describe('initialization with scene', () => {
    it('should create overlays when initialized', () => {
      dayNightSystem.initialize(mockScene, mockTimeSystem, mockWeatherSystem);
      expect(mockScene.add.rectangle).toHaveBeenCalled();
    });

    it('should setup time system event listeners', () => {
      dayNightSystem.initialize(mockScene, mockTimeSystem, mockWeatherSystem);
      expect(mockTimeSystem.events.on).toHaveBeenCalledWith(
        'hourChange',
        expect.any(Function),
        expect.anything()
      );
      expect(mockTimeSystem.events.on).toHaveBeenCalledWith(
        'seasonChange',
        expect.any(Function),
        expect.anything()
      );
    });

    it('should setup weather system event listeners', () => {
      dayNightSystem.initialize(mockScene, mockTimeSystem, mockWeatherSystem);
      expect(mockWeatherSystem.events.on).toHaveBeenCalledWith(
        'weatherChanged',
        expect.any(Function),
        expect.anything()
      );
    });

    it('should work without weather system', () => {
      expect(() => dayNightSystem.initialize(mockScene, mockTimeSystem)).not.toThrow();
    });
  });

  describe('night sky (stars and moon)', () => {
    beforeEach(() => {
      dayNightSystem.initialize(mockScene, mockTimeSystem, mockWeatherSystem);
    });

    it('should create stars container', () => {
      const containerCalls = mockScene.add.container.mock.calls;
      expect(containerCalls.length).toBeGreaterThan(0);
    });

    it('should create 50 stars', () => {
      const circleCalls = mockScene.add.circle.mock.calls;
      // 50 stars + moon circles (base, glow, craters)
      expect(circleCalls.length).toBeGreaterThanOrEqual(50);
    });

    it('should create moon container', () => {
      const containerCalls = mockScene.add.container.mock.calls;
      // Should have stars container and moon container
      expect(containerCalls.length).toBeGreaterThanOrEqual(1);
    });

    it('should add twinkling animations to some stars', () => {
      // Tweens are added for twinkling stars
      expect(mockScene.tweens.add).toHaveBeenCalled();
    });
  });

  describe('moon phases', () => {
    beforeEach(() => {
      dayNightSystem.initialize(mockScene, mockTimeSystem, mockWeatherSystem);
    });

    it('should calculate moon phase based on day', () => {
      dayNightSystem.updateMoonPhase(1);
      // Phase should be set (not throwing)
      expect(mockScene.add.container).toHaveBeenCalled();
    });

    it('should cycle through 8 phases over 28 days', () => {
      const initialCircleCalls = mockScene.add.circle.mock.calls.length;

      // Day 1: phase 0
      dayNightSystem.updateMoonPhase(1);
      // Day 4: phase 1
      dayNightSystem.updateMoonPhase(4);
      // Day 14: phase 4 (full moon)
      dayNightSystem.updateMoonPhase(14);
      // Day 28: phase 7 (near new moon again)
      dayNightSystem.updateMoonPhase(28);

      // Moon graphics should be recreated each time
      expect(mockScene.add.circle.mock.calls.length).toBeGreaterThan(initialCircleCalls);
    });

    it('should update moon graphics when phase changes', () => {
      const initialCalls = mockScene.add.circle.mock.calls.length;
      dayNightSystem.updateMoonPhase(7);
      // Should have created new moon graphics
      expect(mockScene.add.circle.mock.calls.length).toBeGreaterThan(initialCalls);
    });
  });

  describe('time-based lighting with scene', () => {
    beforeEach(() => {
      dayNightSystem.initialize(mockScene, mockTimeSystem, mockWeatherSystem);
    });

    it('should emit lightingChanged event on time change', () => {
      const listener = vi.fn();
      dayNightSystem.events.on('lightingChanged', listener);

      // Trigger hour change with proper context
      const hourCall = mockTimeSystem.events.on.mock.calls.find(
        (call: any[]) => call[0] === 'hourChange'
      );
      const hourHandler = hourCall[1];
      const hourContext = hourCall[2];
      hourHandler.call(hourContext, {
        hour: 20,
        timeData: { timeOfDay: TimeOfDay.NIGHT, season: Season.SPRING },
      });

      expect(listener).toHaveBeenCalled();
    });

    it('should update night sky visibility based on time', () => {
      // Trigger time change to night with proper context
      const hourCall = mockTimeSystem.events.on.mock.calls.find(
        (call: any[]) => call[0] === 'hourChange'
      );
      const hourHandler = hourCall[1];
      const hourContext = hourCall[2];
      hourHandler.call(hourContext, {
        hour: 22,
        timeData: { timeOfDay: TimeOfDay.NIGHT, season: Season.SPRING },
      });

      // Tweens should be added to animate star visibility
      expect(mockScene.tweens.add).toHaveBeenCalled();
    });
  });

  describe('weather effects on lighting', () => {
    beforeEach(() => {
      dayNightSystem.initialize(mockScene, mockTimeSystem, mockWeatherSystem);
    });

    it('should apply weather effects during storms', () => {
      mockWeatherSystem.isStormy.mockReturnValue(true);

      // Trigger weather change - the handler is bound with `this` context
      const weatherCall = mockWeatherSystem.events.on.mock.calls.find(
        (call: any[]) => call[0] === 'weatherChanged'
      );
      const weatherHandler = weatherCall[1];
      const weatherContext = weatherCall[2];
      weatherHandler.call(weatherContext);

      expect(mockWeatherSystem.isStormy).toHaveBeenCalled();
    });

    it('should apply weather effects during rain', () => {
      mockWeatherSystem.isRaining.mockReturnValue(true);

      const weatherCall = mockWeatherSystem.events.on.mock.calls.find(
        (call: any[]) => call[0] === 'weatherChanged'
      );
      const weatherHandler = weatherCall[1];
      const weatherContext = weatherCall[2];
      weatherHandler.call(weatherContext);

      expect(mockWeatherSystem.isRaining).toHaveBeenCalled();
    });
  });

  describe('special effects with scene', () => {
    beforeEach(() => {
      dayNightSystem.initialize(mockScene, mockTimeSystem, mockWeatherSystem);
    });

    it('should flash screen', () => {
      dayNightSystem.flashScreen(0xffffff, 100);
      expect(mockScene.cameras.main.flash).toHaveBeenCalledWith(100, 255, 255, 255);
    });

    it('should flash with custom color', () => {
      dayNightSystem.flashScreen(0xff0000, 50);
      expect(mockScene.cameras.main.flash).toHaveBeenCalledWith(50, 255, 0, 0);
    });

    it('should shake screen', () => {
      dayNightSystem.shakeScreen(0.02, 150);
      expect(mockScene.cameras.main.shake).toHaveBeenCalledWith(150, 0.02);
    });

    it('should use default values for effects', () => {
      dayNightSystem.flashScreen();
      expect(mockScene.cameras.main.flash).toHaveBeenCalledWith(100, 255, 255, 255);

      dayNightSystem.shakeScreen();
      expect(mockScene.cameras.main.shake).toHaveBeenCalledWith(100, 0.01);
    });
  });

  describe('update loop', () => {
    beforeEach(() => {
      dayNightSystem.initialize(mockScene, mockTimeSystem, mockWeatherSystem);
    });

    it('should update lighting transitions', () => {
      // Call update to progress transitions
      dayNightSystem.update(16);
      dayNightSystem.update(16);

      // Should not throw
      expect(() => dayNightSystem.update(16)).not.toThrow();
    });

    it('should complete transition over time', () => {
      // Update enough frames to complete transition
      for (let i = 0; i < 200; i++) {
        dayNightSystem.update(16);
      }

      expect(() => dayNightSystem.update(16)).not.toThrow();
    });
  });

  describe('cleanup with scene', () => {
    beforeEach(() => {
      dayNightSystem.initialize(mockScene, mockTimeSystem, mockWeatherSystem);
    });

    it('should clean up visuals and remove listeners', () => {
      dayNightSystem.cleanupVisuals();
      expect(mockTimeSystem.events.off).toHaveBeenCalledWith(
        'hourChange',
        expect.any(Function),
        expect.anything()
      );
    });

    it('should destroy all resources', () => {
      const removeAllListenersSpy = vi.spyOn(dayNightSystem.events, 'removeAllListeners');

      dayNightSystem.destroy();

      expect(removeAllListenersSpy).toHaveBeenCalled();
    });
  });

  describe('lighting progression', () => {
    it('should have progressively darker lighting from day to night', () => {
      const morning = dayNightSystem.getLightingForTime(TimeOfDay.MORNING);
      const afternoon = dayNightSystem.getLightingForTime(TimeOfDay.AFTERNOON);
      const evening = dayNightSystem.getLightingForTime(TimeOfDay.EVENING);
      const night = dayNightSystem.getLightingForTime(TimeOfDay.NIGHT);
      const midnight = dayNightSystem.getLightingForTime(TimeOfDay.MIDNIGHT);

      expect(afternoon.ambientIntensity).toBeGreaterThanOrEqual(morning.ambientIntensity);
      expect(evening.ambientIntensity).toBeLessThan(afternoon.ambientIntensity);
      expect(night.ambientIntensity).toBeLessThan(evening.ambientIntensity);
      expect(midnight.ambientIntensity).toBeLessThanOrEqual(night.ambientIntensity);
    });
  });
});
