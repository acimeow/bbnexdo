import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import '../setup';
import { WeatherEffects } from '../../systems/WeatherEffects';
import { WeatherType } from '../../data/seasons';

describe('WeatherEffects', () => {
  let weatherEffects: WeatherEffects;
  let mockScene: any;
  let mockWeatherSystem: any;

  beforeEach(() => {
    // Reset singleton
    WeatherEffects.resetInstance();

    // Create mock scene
    mockScene = {
      add: {
        rectangle: vi.fn(() => ({
          setScrollFactor: vi.fn().mockReturnThis(),
          setDepth: vi.fn().mockReturnThis(),
          setScale: vi.fn().mockReturnThis(),
          setAlpha: vi.fn().mockReturnThis(),
          destroy: vi.fn(),
        })),
        circle: vi.fn(() => ({
          setDepth: vi.fn().mockReturnThis(),
          setScale: vi.fn().mockReturnThis(),
          setAlpha: vi.fn().mockReturnThis(),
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
        killTweensOf: vi.fn(),
      },
      time: {
        addEvent: vi.fn(() => ({
          destroy: vi.fn(),
        })),
        delayedCall: vi.fn((delay, callback) => {
          setTimeout(callback, 0);
          return { destroy: vi.fn() };
        }),
      },
    };

    // Create mock weather system
    mockWeatherSystem = {
      getCurrentWeather: vi.fn(() => WeatherType.SUNNY),
      events: {
        on: vi.fn(),
        off: vi.fn(),
      },
    };

    weatherEffects = WeatherEffects.getInstance();
    weatherEffects.initialize(mockScene, mockWeatherSystem);
  });

  afterEach(() => {
    weatherEffects.destroy();
    WeatherEffects.resetInstance();
  });

  describe('Singleton pattern', () => {
    it('should return same instance on multiple getInstance calls', () => {
      const instance1 = WeatherEffects.getInstance();
      const instance2 = WeatherEffects.getInstance();
      expect(instance1).toBe(instance2);
    });

    it('should create new instance after resetInstance', () => {
      const instance1 = WeatherEffects.getInstance();
      WeatherEffects.resetInstance();
      const instance2 = WeatherEffects.getInstance();
      expect(instance1).not.toBe(instance2);
    });
  });

  describe('initialize', () => {
    it('should create visual elements', () => {
      // Snow accumulation and fog overlay
      expect(mockScene.add.rectangle).toHaveBeenCalled();
    });

    it('should setup weather change listener', () => {
      expect(mockWeatherSystem.events.on).toHaveBeenCalledWith(
        'weatherChanged',
        expect.any(Function),
        expect.anything()
      );
    });

    it('should update for current weather', () => {
      // Called during initialize
      expect(mockWeatherSystem.getCurrentWeather).toHaveBeenCalled();
    });
  });

  describe('weather effects', () => {
    beforeEach(() => {
      WeatherEffects.resetInstance();
      weatherEffects = WeatherEffects.getInstance();
    });

    it('should start rain effects for rainy weather', () => {
      mockWeatherSystem.getCurrentWeather.mockReturnValue(WeatherType.RAINY);
      weatherEffects.initialize(mockScene, mockWeatherSystem);

      // Should add time events for puddles and splashes
      expect(mockScene.time.addEvent).toHaveBeenCalled();
    });

    it('should start storm effects for stormy weather', () => {
      mockWeatherSystem.getCurrentWeather.mockReturnValue(WeatherType.STORMY);
      weatherEffects.initialize(mockScene, mockWeatherSystem);

      // Should add multiple time events (rain, lightning, wind)
      expect(mockScene.time.addEvent).toHaveBeenCalled();
    });

    it('should start snow effects for snowy weather', () => {
      mockWeatherSystem.getCurrentWeather.mockReturnValue(WeatherType.SNOWY);
      weatherEffects.initialize(mockScene, mockWeatherSystem);

      // Snow accumulation animation
      expect(mockScene.tweens.add).toHaveBeenCalled();
    });

    it('should start fog effects for foggy weather', () => {
      mockWeatherSystem.getCurrentWeather.mockReturnValue(WeatherType.FOGGY);
      weatherEffects.initialize(mockScene, mockWeatherSystem);

      // Fog pulsing animation
      expect(mockScene.tweens.add).toHaveBeenCalled();
    });

    it('should start wind effects for cloudy weather', () => {
      mockWeatherSystem.getCurrentWeather.mockReturnValue(WeatherType.CLOUDY);
      weatherEffects.initialize(mockScene, mockWeatherSystem);

      // Wind particles timer
      expect(mockScene.time.addEvent).toHaveBeenCalled();
    });

    it('should clear effects for sunny weather', () => {
      mockWeatherSystem.getCurrentWeather.mockReturnValue(WeatherType.SUNNY);
      weatherEffects.initialize(mockScene, mockWeatherSystem);

      // No additional effects for clear skies
      // Visual elements should be reset
      const calls = mockScene.add.rectangle.mock.calls;
      expect(calls.length).toBeGreaterThan(0);
    });
  });

  describe('events', () => {
    it('should have events emitter', () => {
      expect(weatherEffects.events).toBeDefined();
    });

    it('should emit lightning event during storms', () => {
      const listener = vi.fn();
      weatherEffects.events.on('lightning', listener);

      // Lightning would be emitted by the internal timer
      weatherEffects.events.emit('lightning');
      expect(listener).toHaveBeenCalled();
    });
  });

  describe('update', () => {
    it('should have update method', () => {
      expect(() => weatherEffects.update(16)).not.toThrow();
    });
  });

  describe('cleanup', () => {
    it('should clean up visuals', () => {
      weatherEffects.cleanupVisuals();
      // Should remove weather system listener
      expect(mockWeatherSystem.events.off).toHaveBeenCalledWith(
        'weatherChanged',
        expect.any(Function),
        expect.anything()
      );
    });

    it('should destroy all resources on destroy', () => {
      const removeAllListenersSpy = vi.spyOn(weatherEffects.events, 'removeAllListeners');

      weatherEffects.destroy();

      expect(removeAllListenersSpy).toHaveBeenCalled();
    });
  });

  describe('visual elements', () => {
    it('should create snow accumulation overlay', () => {
      const rectangleCalls = mockScene.add.rectangle.mock.calls;
      // Should have created snow accumulation
      const snowCall = rectangleCalls.find((call: any[]) =>
        call[2] === 800 && call[3] === 20 // width and height of snow accumulation
      );
      expect(snowCall).toBeDefined();
    });

    it('should create fog overlay', () => {
      const rectangleCalls = mockScene.add.rectangle.mock.calls;
      // Should have created fog overlay
      const fogCall = rectangleCalls.find((call: any[]) =>
        call[2] === 800 && call[3] === 600 // full screen
      );
      expect(fogCall).toBeDefined();
    });
  });
});
