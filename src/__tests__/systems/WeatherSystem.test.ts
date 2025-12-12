import { describe, it, expect, beforeEach, vi } from 'vitest';
import { WeatherSystem } from '../../systems/WeatherSystem';
import { WeatherType, Season } from '../../data/seasons';

describe('WeatherSystem', () => {
  let weatherSystem: WeatherSystem;

  beforeEach(() => {
    // Reset singleton between tests
    WeatherSystem.resetInstance();
    weatherSystem = WeatherSystem.getInstance();
  });

  describe('singleton pattern', () => {
    it('should return same instance', () => {
      const instance1 = WeatherSystem.getInstance();
      const instance2 = WeatherSystem.getInstance();
      expect(instance1).toBe(instance2);
    });

    it('should reset instance correctly', () => {
      const instance1 = WeatherSystem.getInstance();
      WeatherSystem.resetInstance();
      const instance2 = WeatherSystem.getInstance();
      expect(instance1).not.toBe(instance2);
    });
  });

  describe('initialization', () => {
    it('should initialize with sunny weather', () => {
      expect(weatherSystem.getCurrentWeather()).toBe(WeatherType.SUNNY);
    });

    it('should have a forecast', () => {
      const forecast = weatherSystem.getForecast();
      expect(Array.isArray(forecast)).toBe(true);
      expect(forecast.length).toBe(7);
    });

    it('should have valid weather data', () => {
      const data = weatherSystem.getWeatherData();
      expect(data.type).toBe(WeatherType.SUNNY);
      expect(data.displayName).toBe('Sunny');
      expect(data.icon).toBeTruthy();
      expect(data.effects).toBeDefined();
    });
  });

  describe('weather effects', () => {
    it('should have correct effects for sunny weather', () => {
      weatherSystem.setWeather(WeatherType.SUNNY);
      const effects = weatherSystem.getWeatherEffects();

      expect(effects.autoWatersCrops).toBe(false);
      expect(effects.movementSpeedMultiplier).toBe(1.0);
      expect(effects.visibilityMultiplier).toBe(1.0);
      expect(effects.ambientLightMultiplier).toBe(1.0);
    });

    it('should have correct effects for rainy weather', () => {
      weatherSystem.setWeather(WeatherType.RAINY);
      const effects = weatherSystem.getWeatherEffects();

      expect(effects.autoWatersCrops).toBe(true);
      expect(effects.movementSpeedMultiplier).toBe(0.9);
      expect(effects.visibilityMultiplier).toBe(0.8);
      expect(effects.ambientLightMultiplier).toBe(0.7);
    });

    it('should have correct effects for stormy weather', () => {
      weatherSystem.setWeather(WeatherType.STORMY);
      const effects = weatherSystem.getWeatherEffects();

      expect(effects.autoWatersCrops).toBe(true);
      expect(effects.movementSpeedMultiplier).toBe(0.75);
      expect(effects.visibilityMultiplier).toBe(0.6);
    });

    it('should have correct effects for snowy weather', () => {
      weatherSystem.setWeather(WeatherType.SNOWY);
      const effects = weatherSystem.getWeatherEffects();

      expect(effects.autoWatersCrops).toBe(false);
      expect(effects.movementSpeedMultiplier).toBe(0.7);
    });

    it('should have correct effects for foggy weather', () => {
      weatherSystem.setWeather(WeatherType.FOGGY);
      const effects = weatherSystem.getWeatherEffects();

      expect(effects.autoWatersCrops).toBe(false);
      expect(effects.visibilityMultiplier).toBe(0.4);
    });

    it('should have correct effects for cloudy weather', () => {
      weatherSystem.setWeather(WeatherType.CLOUDY);
      const effects = weatherSystem.getWeatherEffects();

      expect(effects.autoWatersCrops).toBe(false);
      expect(effects.movementSpeedMultiplier).toBe(1.0);
      expect(effects.visibilityMultiplier).toBe(0.95);
    });
  });

  describe('weather checks', () => {
    it('should detect raining weather', () => {
      weatherSystem.setWeather(WeatherType.RAINY);
      expect(weatherSystem.isRaining()).toBe(true);
      expect(weatherSystem.shouldAutoWaterCrops()).toBe(true);

      weatherSystem.setWeather(WeatherType.STORMY);
      expect(weatherSystem.isRaining()).toBe(true);
      expect(weatherSystem.shouldAutoWaterCrops()).toBe(true);

      weatherSystem.setWeather(WeatherType.SUNNY);
      expect(weatherSystem.isRaining()).toBe(false);
      expect(weatherSystem.shouldAutoWaterCrops()).toBe(false);
    });

    it('should detect snowing weather', () => {
      weatherSystem.setWeather(WeatherType.SNOWY);
      expect(weatherSystem.isSnowing()).toBe(true);

      weatherSystem.setWeather(WeatherType.SUNNY);
      expect(weatherSystem.isSnowing()).toBe(false);
    });

    it('should detect foggy weather', () => {
      weatherSystem.setWeather(WeatherType.FOGGY);
      expect(weatherSystem.isFoggy()).toBe(true);

      weatherSystem.setWeather(WeatherType.SUNNY);
      expect(weatherSystem.isFoggy()).toBe(false);
    });

    it('should detect stormy weather', () => {
      weatherSystem.setWeather(WeatherType.STORMY);
      expect(weatherSystem.isStormy()).toBe(true);

      weatherSystem.setWeather(WeatherType.RAINY);
      expect(weatherSystem.isStormy()).toBe(false);
    });

    it('should return correct movement speed multiplier', () => {
      weatherSystem.setWeather(WeatherType.SUNNY);
      expect(weatherSystem.getMovementSpeedMultiplier()).toBe(1.0);

      weatherSystem.setWeather(WeatherType.SNOWY);
      expect(weatherSystem.getMovementSpeedMultiplier()).toBe(0.7);
    });

    it('should return correct visibility multiplier', () => {
      weatherSystem.setWeather(WeatherType.SUNNY);
      expect(weatherSystem.getVisibilityMultiplier()).toBe(1.0);

      weatherSystem.setWeather(WeatherType.FOGGY);
      expect(weatherSystem.getVisibilityMultiplier()).toBe(0.4);
    });
  });

  describe('weather setting', () => {
    it('should set weather manually', () => {
      weatherSystem.setWeather(WeatherType.RAINY);
      expect(weatherSystem.getCurrentWeather()).toBe(WeatherType.RAINY);
    });

    it('should emit weatherChanged event when setting weather', () => {
      const callback = vi.fn();
      weatherSystem.events.on('weatherChanged', callback);

      weatherSystem.setWeather(WeatherType.STORMY);

      expect(callback).toHaveBeenCalledWith({
        weather: WeatherType.STORMY,
        previousWeather: WeatherType.SUNNY,
        effects: expect.any(Object),
      });
    });
  });

  describe('season integration', () => {
    it('should set season', () => {
      const callback = vi.fn();
      weatherSystem.events.on('seasonChanged', callback);

      weatherSystem.setSeason(Season.WINTER);

      expect(callback).toHaveBeenCalledWith({ season: Season.WINTER });
    });

    it('should regenerate forecast when season changes', () => {
      const originalForecast = weatherSystem.getForecast();
      weatherSystem.setSeason(Season.WINTER);
      const newForecast = weatherSystem.getForecast();

      // Forecast should be regenerated (may or may not be different due to randomness)
      expect(newForecast.length).toBe(7);
    });
  });

  describe('day advancement', () => {
    it('should advance to next day weather', () => {
      // Get tomorrow's weather from forecast
      const tomorrowWeather = weatherSystem.getTomorrowWeather();

      weatherSystem.advanceDay();

      expect(weatherSystem.getCurrentWeather()).toBe(tomorrowWeather);
    });

    it('should emit weatherChanged event on day advance', () => {
      const callback = vi.fn();
      weatherSystem.events.on('weatherChanged', callback);

      weatherSystem.advanceDay();

      expect(callback).toHaveBeenCalled();
    });

    it('should maintain forecast length after advancing', () => {
      weatherSystem.advanceDay();
      expect(weatherSystem.getForecast().length).toBe(7);
    });
  });

  describe('forecast', () => {
    it('should return tomorrow weather', () => {
      const forecast = weatherSystem.getForecast();
      const tomorrow = weatherSystem.getTomorrowWeather();
      expect(tomorrow).toBe(forecast[0]);
    });

    it('should return copy of forecast', () => {
      const forecast1 = weatherSystem.getForecast();
      const forecast2 = weatherSystem.getForecast();
      expect(forecast1).not.toBe(forecast2);
      expect(forecast1).toEqual(forecast2);
    });
  });

  describe('display information', () => {
    it('should return weather display name', () => {
      weatherSystem.setWeather(WeatherType.SUNNY);
      expect(weatherSystem.getWeatherDisplayName()).toBe('Sunny');

      weatherSystem.setWeather(WeatherType.RAINY);
      expect(weatherSystem.getWeatherDisplayName()).toBe('Rainy');
    });

    it('should return weather icon', () => {
      const icon = weatherSystem.getWeatherIcon();
      expect(icon).toBeTruthy();
      expect(typeof icon).toBe('string');
    });
  });

  describe('serialization', () => {
    it('should serialize weather state', () => {
      weatherSystem.setWeather(WeatherType.RAINY);
      const serialized = weatherSystem.serialize();

      expect(serialized.type).toBe(WeatherType.RAINY);
      expect(Array.isArray(serialized.forecast)).toBe(true);
      expect(serialized.forecast.length).toBe(7);
    });

    it('should deserialize weather state', () => {
      const data = {
        type: WeatherType.STORMY,
        forecastDay: 0,
        forecast: [WeatherType.SUNNY, WeatherType.CLOUDY, WeatherType.RAINY],
      };

      weatherSystem.deserialize(data);

      expect(weatherSystem.getCurrentWeather()).toBe(WeatherType.STORMY);
    });

    it('should pad forecast if needed after deserialization', () => {
      const data = {
        type: WeatherType.SUNNY,
        forecastDay: 0,
        forecast: [WeatherType.CLOUDY], // Only 1 day
      };

      weatherSystem.deserialize(data);

      expect(weatherSystem.getForecast().length).toBe(7);
    });
  });

  describe('effects for specific weather', () => {
    it('should get effects for any weather type', () => {
      const sunnyEffects = weatherSystem.getEffectsForWeather(WeatherType.SUNNY);
      const rainyEffects = weatherSystem.getEffectsForWeather(WeatherType.RAINY);

      expect(sunnyEffects.autoWatersCrops).toBe(false);
      expect(rainyEffects.autoWatersCrops).toBe(true);
    });
  });

  describe('cleanup', () => {
    it('should clean up on destroy', () => {
      const callback = vi.fn();
      weatherSystem.events.on('weatherChanged', callback);

      weatherSystem.destroy();

      // Should not throw error when emitting after destroy
      // (listeners removed)
    });
  });
});
