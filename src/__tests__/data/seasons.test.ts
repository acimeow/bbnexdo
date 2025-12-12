import { describe, it, expect } from 'vitest';
import {
  Season,
  WeatherType,
  TimeOfDay,
  SEASONS,
  DAYS_OF_WEEK,
  TIME_PERIODS,
  getSeasonData,
  getAllSeasons,
  getSeasonsInOrder,
  getNextSeason,
  getPreviousSeason,
  canPlantCrop,
  getSeasonCrops,
  getDayOfWeek,
  getDayOfWeekIndex,
  getTimeOfDay,
  isTimeInPeriod,
  getRandomWeather,
  getWeatherDisplayName,
  getWeatherIcon,
} from '../../data/seasons';

describe('seasons data', () => {
  describe('Season enum', () => {
    it('should have all six seasons', () => {
      expect(Season.SPRING).toBe('Spring');
      expect(Season.SUMMER).toBe('Summer');
      expect(Season.AUTUMN).toBe('Autumn');
      expect(Season.WINTER).toBe('Winter');
      expect(Season.MYSTIC).toBe('Mystic');
      expect(Season.DREAM).toBe('Dream');
    });
  });

  describe('WeatherType enum', () => {
    it('should have all weather types', () => {
      expect(WeatherType.SUNNY).toBe('sunny');
      expect(WeatherType.CLOUDY).toBe('cloudy');
      expect(WeatherType.RAINY).toBe('rainy');
      expect(WeatherType.STORMY).toBe('stormy');
      expect(WeatherType.SNOWY).toBe('snowy');
      expect(WeatherType.FOGGY).toBe('foggy');
    });
  });

  describe('TimeOfDay enum', () => {
    it('should have all time periods', () => {
      expect(TimeOfDay.DAWN).toBe('Dawn');
      expect(TimeOfDay.MORNING).toBe('Morning');
      expect(TimeOfDay.AFTERNOON).toBe('Afternoon');
      expect(TimeOfDay.EVENING).toBe('Evening');
      expect(TimeOfDay.NIGHT).toBe('Night');
      expect(TimeOfDay.MIDNIGHT).toBe('Midnight');
    });
  });

  describe('SEASONS constant', () => {
    it('should define all seasons', () => {
      expect(Object.keys(SEASONS).length).toBe(6);
    });

    it('should have valid data for each season', () => {
      for (const season of Object.values(Season)) {
        const data = SEASONS[season];
        expect(data.id).toBe(season);
        expect(data.name).toBeTruthy();
        expect(data.displayName).toBeTruthy();
        expect(data.description).toBeTruthy();
        expect(Array.isArray(data.crops)).toBe(true);
        expect(data.weatherWeights).toBeDefined();
        expect(typeof data.ambientColor).toBe('number');
        expect(data.music).toBeTruthy();
        expect(data.icon).toBeTruthy();
        expect(data.color).toBeTruthy();
      }
    });

    it('should have weather weights that sum to 100', () => {
      for (const season of Object.values(Season)) {
        const weights = SEASONS[season].weatherWeights;
        const total = Object.values(weights).reduce((sum, w) => sum + w, 0);
        expect(total).toBe(100);
      }
    });
  });

  describe('DAYS_OF_WEEK constant', () => {
    it('should have 7 days', () => {
      expect(DAYS_OF_WEEK.length).toBe(7);
    });

    it('should start with Monday', () => {
      expect(DAYS_OF_WEEK[0]).toBe('Monday');
    });

    it('should end with Sunday', () => {
      expect(DAYS_OF_WEEK[6]).toBe('Sunday');
    });
  });

  describe('TIME_PERIODS constant', () => {
    it('should define all time periods', () => {
      expect(Object.keys(TIME_PERIODS).length).toBe(6);
    });

    it('should have valid hour ranges', () => {
      for (const period of Object.values(TIME_PERIODS)) {
        expect(period.start).toBeGreaterThanOrEqual(0);
        expect(period.end).toBeLessThanOrEqual(24);
      }
    });
  });

  describe('getSeasonData', () => {
    it('should return season data', () => {
      const data = getSeasonData(Season.SPRING);
      expect(data.id).toBe(Season.SPRING);
      expect(data.displayName).toBe('Spring');
    });
  });

  describe('getAllSeasons', () => {
    it('should return all seasons', () => {
      const seasons = getAllSeasons();
      expect(seasons.length).toBe(6);
    });
  });

  describe('getSeasonsInOrder', () => {
    it('should return seasons in correct order', () => {
      const order = getSeasonsInOrder();
      expect(order).toEqual([
        Season.SPRING,
        Season.SUMMER,
        Season.AUTUMN,
        Season.WINTER,
        Season.MYSTIC,
        Season.DREAM,
      ]);
    });
  });

  describe('getNextSeason', () => {
    it('should return next season', () => {
      expect(getNextSeason(Season.SPRING)).toBe(Season.SUMMER);
      expect(getNextSeason(Season.SUMMER)).toBe(Season.AUTUMN);
      expect(getNextSeason(Season.AUTUMN)).toBe(Season.WINTER);
      expect(getNextSeason(Season.WINTER)).toBe(Season.MYSTIC);
      expect(getNextSeason(Season.MYSTIC)).toBe(Season.DREAM);
    });

    it('should wrap from Dream to Spring', () => {
      expect(getNextSeason(Season.DREAM)).toBe(Season.SPRING);
    });
  });

  describe('getPreviousSeason', () => {
    it('should return previous season', () => {
      expect(getPreviousSeason(Season.SUMMER)).toBe(Season.SPRING);
      expect(getPreviousSeason(Season.AUTUMN)).toBe(Season.SUMMER);
    });

    it('should wrap from Spring to Dream', () => {
      expect(getPreviousSeason(Season.SPRING)).toBe(Season.DREAM);
    });
  });

  describe('canPlantCrop', () => {
    it('should return true for valid season crop', () => {
      // Spring has seed_parsnip
      expect(canPlantCrop('seed_parsnip', Season.SPRING)).toBe(true);
    });

    it('should return false for invalid season crop', () => {
      expect(canPlantCrop('seed_parsnip', Season.WINTER)).toBe(false);
    });
  });

  describe('getSeasonCrops', () => {
    it('should return crops for season', () => {
      const springCrops = getSeasonCrops(Season.SPRING);
      expect(Array.isArray(springCrops)).toBe(true);
      expect(springCrops.length).toBeGreaterThan(0);
    });

    it('should return empty array for winter', () => {
      const winterCrops = getSeasonCrops(Season.WINTER);
      expect(winterCrops.length).toBe(0);
    });
  });

  describe('getDayOfWeek', () => {
    it('should return Monday for day 1', () => {
      expect(getDayOfWeek(1)).toBe('Monday');
    });

    it('should return Sunday for day 7', () => {
      expect(getDayOfWeek(7)).toBe('Sunday');
    });

    it('should wrap correctly for day 8', () => {
      expect(getDayOfWeek(8)).toBe('Monday');
    });

    it('should wrap correctly for day 28', () => {
      expect(getDayOfWeek(28)).toBe('Sunday');
    });
  });

  describe('getDayOfWeekIndex', () => {
    it('should return 0 for day 1 (Monday)', () => {
      expect(getDayOfWeekIndex(1)).toBe(0);
    });

    it('should return 6 for day 7 (Sunday)', () => {
      expect(getDayOfWeekIndex(7)).toBe(6);
    });

    it('should wrap correctly', () => {
      expect(getDayOfWeekIndex(8)).toBe(0);
      expect(getDayOfWeekIndex(14)).toBe(6);
    });
  });

  describe('getTimeOfDay', () => {
    it('should return Dawn for early morning', () => {
      expect(getTimeOfDay(5)).toBe(TimeOfDay.DAWN);
      expect(getTimeOfDay(7)).toBe(TimeOfDay.DAWN);
    });

    it('should return Morning for late morning', () => {
      expect(getTimeOfDay(8)).toBe(TimeOfDay.MORNING);
      expect(getTimeOfDay(11)).toBe(TimeOfDay.MORNING);
    });

    it('should return Afternoon for midday', () => {
      expect(getTimeOfDay(12)).toBe(TimeOfDay.AFTERNOON);
      expect(getTimeOfDay(16)).toBe(TimeOfDay.AFTERNOON);
    });

    it('should return Evening for late afternoon', () => {
      expect(getTimeOfDay(17)).toBe(TimeOfDay.EVENING);
      expect(getTimeOfDay(19)).toBe(TimeOfDay.EVENING);
    });

    it('should return Night for late evening', () => {
      expect(getTimeOfDay(20)).toBe(TimeOfDay.NIGHT);
      expect(getTimeOfDay(23)).toBe(TimeOfDay.NIGHT);
    });

    it('should return Midnight for early morning', () => {
      expect(getTimeOfDay(0)).toBe(TimeOfDay.MIDNIGHT);
      expect(getTimeOfDay(4)).toBe(TimeOfDay.MIDNIGHT);
    });

    it('should handle hour wraparound', () => {
      expect(getTimeOfDay(24)).toBe(TimeOfDay.MIDNIGHT);
      expect(getTimeOfDay(30)).toBe(TimeOfDay.DAWN); // 30 % 24 = 6
    });
  });

  describe('isTimeInPeriod', () => {
    it('should return true for correct period', () => {
      expect(isTimeInPeriod(10, TimeOfDay.MORNING)).toBe(true);
      expect(isTimeInPeriod(14, TimeOfDay.AFTERNOON)).toBe(true);
    });

    it('should return false for wrong period', () => {
      expect(isTimeInPeriod(10, TimeOfDay.NIGHT)).toBe(false);
    });

    it('should handle midnight period correctly', () => {
      expect(isTimeInPeriod(2, TimeOfDay.MIDNIGHT)).toBe(true);
      expect(isTimeInPeriod(6, TimeOfDay.MIDNIGHT)).toBe(false);
    });
  });

  describe('getRandomWeather', () => {
    it('should return valid weather type', () => {
      const weather = getRandomWeather(Season.SPRING);
      expect(Object.values(WeatherType)).toContain(weather);
    });

    it('should never return snowy in summer', () => {
      // Run multiple times to increase confidence
      for (let i = 0; i < 100; i++) {
        const weather = getRandomWeather(Season.SUMMER);
        expect(weather).not.toBe(WeatherType.SNOWY);
      }
    });

    it('should return snowy sometimes in winter', () => {
      // Winter has high snow chance, so at least one in 100 should be snowy
      let hasSnowy = false;
      for (let i = 0; i < 100; i++) {
        if (getRandomWeather(Season.WINTER) === WeatherType.SNOWY) {
          hasSnowy = true;
          break;
        }
      }
      expect(hasSnowy).toBe(true);
    });
  });

  describe('getWeatherDisplayName', () => {
    it('should return display names', () => {
      expect(getWeatherDisplayName(WeatherType.SUNNY)).toBe('Sunny');
      expect(getWeatherDisplayName(WeatherType.RAINY)).toBe('Rainy');
      expect(getWeatherDisplayName(WeatherType.STORMY)).toBe('Stormy');
      expect(getWeatherDisplayName(WeatherType.SNOWY)).toBe('Snowy');
      expect(getWeatherDisplayName(WeatherType.FOGGY)).toBe('Foggy');
      expect(getWeatherDisplayName(WeatherType.CLOUDY)).toBe('Cloudy');
    });
  });

  describe('getWeatherIcon', () => {
    it('should return icons for all weather types', () => {
      for (const weather of Object.values(WeatherType)) {
        const icon = getWeatherIcon(weather);
        expect(icon).toBeTruthy();
        expect(typeof icon).toBe('string');
      }
    });
  });
});
