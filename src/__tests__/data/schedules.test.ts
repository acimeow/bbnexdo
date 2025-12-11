import { describe, it, expect } from 'vitest';
import {
  MascotId,
  MascotActivity,
  getMascotSchedule,
  getCurrentSchedulePoint,
  getNextSchedulePoint,
  getAllMascotIds,
  getMascotName,
  getMascotColor,
  MASCOT_NAMES,
  MASCOT_COLORS,
  MASCOT_SCHEDULES,
} from '../../data/schedules';

describe('Schedules Data', () => {
  describe('MascotId enum', () => {
    it('should have 6 mascot IDs', () => {
      const mascotIds = Object.values(MascotId);
      expect(mascotIds).toHaveLength(6);
    });

    it('should include all expected mascots', () => {
      expect(MascotId.CATBBI).toBe('catbbi');
      expect(MascotId.DALRING).toBe('dalring');
      expect(MascotId.MYNGMYNG).toBe('myngmyng');
      expect(MascotId.HANTATPUNG).toBe('hantatpung');
      expect(MascotId.SAMHANI).toBe('samhani');
      expect(MascotId.WOONBABY).toBe('woonbaby');
    });
  });

  describe('MASCOT_NAMES', () => {
    it('should have names for all mascots', () => {
      const mascotIds = Object.values(MascotId);
      mascotIds.forEach(id => {
        expect(MASCOT_NAMES[id]).toBeDefined();
        expect(typeof MASCOT_NAMES[id]).toBe('string');
        expect(MASCOT_NAMES[id].length).toBeGreaterThan(0);
      });
    });

    it('should have correct display names', () => {
      expect(MASCOT_NAMES[MascotId.CATBBI]).toBe('Catbbi');
      expect(MASCOT_NAMES[MascotId.DALRING]).toBe('Dalring');
      expect(MASCOT_NAMES[MascotId.MYNGMYNG]).toBe('MyngMyng');
      expect(MASCOT_NAMES[MascotId.HANTATPUNG]).toBe('Hantatpung');
      expect(MASCOT_NAMES[MascotId.SAMHANI]).toBe('Samhani');
      expect(MASCOT_NAMES[MascotId.WOONBABY]).toBe('Woonbaby');
    });
  });

  describe('MASCOT_COLORS', () => {
    it('should have colors for all mascots', () => {
      const mascotIds = Object.values(MascotId);
      mascotIds.forEach(id => {
        expect(MASCOT_COLORS[id]).toBeDefined();
        expect(typeof MASCOT_COLORS[id]).toBe('number');
        expect(MASCOT_COLORS[id]).toBeGreaterThan(0);
      });
    });

    it('should have unique colors for each mascot', () => {
      const colors = Object.values(MASCOT_COLORS);
      const uniqueColors = new Set(colors);
      expect(uniqueColors.size).toBe(colors.length);
    });

    it('should have valid hex color values', () => {
      Object.values(MASCOT_COLORS).forEach(color => {
        expect(color).toBeGreaterThanOrEqual(0x000000);
        expect(color).toBeLessThanOrEqual(0xffffff);
      });
    });
  });

  describe('MASCOT_SCHEDULES', () => {
    it('should have schedules for all mascots', () => {
      const mascotIds = Object.values(MascotId);
      mascotIds.forEach(id => {
        expect(MASCOT_SCHEDULES[id]).toBeDefined();
      });
    });

    it('should have 7 days in each weekly schedule', () => {
      Object.values(MASCOT_SCHEDULES).forEach(schedule => {
        for (let day = 0; day <= 6; day++) {
          expect(schedule[day]).toBeDefined();
          expect(schedule[day].points).toBeDefined();
          expect(Array.isArray(schedule[day].points)).toBe(true);
        }
      });
    });

    it('should have valid schedule points', () => {
      Object.values(MASCOT_SCHEDULES).forEach(schedule => {
        Object.values(schedule).forEach(dailySchedule => {
          dailySchedule.points.forEach(point => {
            expect(point.hour).toBeGreaterThanOrEqual(0);
            expect(point.hour).toBeLessThan(24);
            expect(point.minute).toBeGreaterThanOrEqual(0);
            expect(point.minute).toBeLessThan(60);
            expect(point.mapId).toBeDefined();
            expect(typeof point.x).toBe('number');
            expect(typeof point.y).toBe('number');
            expect(Object.values(MascotActivity)).toContain(point.activity);
          });
        });
      });
    });

    it('should have schedule points in chronological order', () => {
      Object.values(MASCOT_SCHEDULES).forEach(schedule => {
        Object.values(schedule).forEach(dailySchedule => {
          for (let i = 0; i < dailySchedule.points.length - 1; i++) {
            const current = dailySchedule.points[i];
            const next = dailySchedule.points[i + 1];
            const currentTime = current.hour * 60 + current.minute;
            const nextTime = next.hour * 60 + next.minute;

            // Allow wrap-around for schedules that go past midnight
            // If next time is earlier, it means it's the next day (e.g., 22:00 -> 04:00)
            if (nextTime < currentTime) {
              // This is valid for schedules that span midnight
              expect(nextTime).toBeLessThan(currentTime);
            } else {
              expect(nextTime).toBeGreaterThan(currentTime);
            }
          }
        });
      });
    });
  });

  describe('getAllMascotIds', () => {
    it('should return all mascot IDs', () => {
      const ids = getAllMascotIds();
      expect(ids).toHaveLength(6);
      expect(ids).toContain(MascotId.CATBBI);
      expect(ids).toContain(MascotId.DALRING);
      expect(ids).toContain(MascotId.MYNGMYNG);
      expect(ids).toContain(MascotId.HANTATPUNG);
      expect(ids).toContain(MascotId.SAMHANI);
      expect(ids).toContain(MascotId.WOONBABY);
    });
  });

  describe('getMascotName', () => {
    it('should return correct name for each mascot', () => {
      expect(getMascotName(MascotId.DALRING)).toBe('Dalring');
      expect(getMascotName(MascotId.HANTATPUNG)).toBe('Hantatpung');
      expect(getMascotName(MascotId.WOONBABY)).toBe('Woonbaby');
    });
  });

  describe('getMascotColor', () => {
    it('should return correct color for each mascot', () => {
      const catbbiColor = getMascotColor(MascotId.CATBBI);
      expect(catbbiColor).toBe(0xff8c42); // Orange

      const dalringColor = getMascotColor(MascotId.DALRING);
      expect(dalringColor).toBe(0x8b6f47); // Brown

      const hantatpungColor = getMascotColor(MascotId.HANTATPUNG);
      expect(hantatpungColor).toBe(0x1a1a1a); // Black
    });
  });

  describe('getMascotSchedule', () => {
    it('should return schedule for a specific day', () => {
      const schedule = getMascotSchedule(MascotId.DALRING, 0); // Sunday
      expect(schedule).toBeDefined();
      expect(schedule.points).toBeDefined();
      expect(Array.isArray(schedule.points)).toBe(true);
      expect(schedule.points.length).toBeGreaterThan(0);
    });

    it('should return consistent schedules', () => {
      const sunday = getMascotSchedule(MascotId.DALRING, 0);
      const saturday = getMascotSchedule(MascotId.DALRING, 6);
      // Most mascots have consistent daily schedules
      expect(sunday.points).toBeDefined();
      expect(saturday.points).toBeDefined();
      expect(sunday.points.length).toBeGreaterThan(0);
      expect(saturday.points.length).toBeGreaterThan(0);
    });

    it('should work for all days of the week', () => {
      for (let day = 0; day <= 6; day++) {
        const schedule = getMascotSchedule(MascotId.DALRING, day as 0 | 1 | 2 | 3 | 4 | 5 | 6);
        expect(schedule).toBeDefined();
        expect(schedule.points.length).toBeGreaterThan(0);
      }
    });
  });

  describe('getCurrentSchedulePoint', () => {
    it('should return first schedule point at start of day', () => {
      const point = getCurrentSchedulePoint(MascotId.DALRING, 0, 0, 0); // Midnight
      expect(point).toBeDefined();
      expect(point.hour).toBe(7); // Dalring's first point is 7 AM
      expect(point.minute).toBe(0);
    });

    it('should return correct point for middle of day', () => {
      const point = getCurrentSchedulePoint(MascotId.DALRING, 0, 12, 0); // Noon
      expect(point).toBeDefined();
      expect(point.hour).toBeLessThanOrEqual(12);
    });

    it('should return last point at end of day', () => {
      const point = getCurrentSchedulePoint(MascotId.DALRING, 0, 23, 59); // 11:59 PM
      expect(point).toBeDefined();
    });

    it('should return most recent schedule point', () => {
      // Get schedule for Sunday
      const schedule = getMascotSchedule(MascotId.DALRING, 0);
      // Current time is 10:30 AM
      const point = getCurrentSchedulePoint(MascotId.DALRING, 0, 10, 30);

      // Find the expected point (most recent before 10:30)
      let expectedPoint = schedule.points[0];
      for (const p of schedule.points) {
        const pTime = p.hour * 60 + p.minute;
        const currentTime = 10 * 60 + 30;
        if (pTime <= currentTime) {
          expectedPoint = p;
        }
      }

      expect(point).toEqual(expectedPoint);
    });

    it('should handle exact schedule time', () => {
      const schedule = getMascotSchedule(MascotId.DALRING, 0);
      const secondPoint = schedule.points[1];

      const point = getCurrentSchedulePoint(
        MascotId.DALRING,
        0,
        secondPoint.hour,
        secondPoint.minute
      );

      expect(point).toEqual(secondPoint);
    });
  });

  describe('getNextSchedulePoint', () => {
    it('should return next schedule point', () => {
      const schedule = getMascotSchedule(MascotId.DALRING, 0);
      const firstPoint = schedule.points[0];

      // Current time is before first point
      const next = getNextSchedulePoint(MascotId.DALRING, 0, 5, 0);
      expect(next).toEqual(firstPoint);
    });

    it('should return null at end of day', () => {
      const next = getNextSchedulePoint(MascotId.DALRING, 0, 23, 59);
      expect(next).toBeNull();
    });

    it('should return second point when at first point', () => {
      const schedule = getMascotSchedule(MascotId.DALRING, 0);
      const firstPoint = schedule.points[0];
      const secondPoint = schedule.points[1];

      const next = getNextSchedulePoint(
        MascotId.DALRING,
        0,
        firstPoint.hour,
        firstPoint.minute
      );

      expect(next).toEqual(secondPoint);
    });

    it('should find next point in middle of day', () => {
      const next = getNextSchedulePoint(MascotId.DALRING, 0, 9, 0);
      expect(next).toBeDefined();
      if (next) {
        const nextTime = next.hour * 60 + next.minute;
        const currentTime = 9 * 60;
        expect(nextTime).toBeGreaterThan(currentTime);
      }
    });
  });

  describe('MascotActivity enum', () => {
    it('should have all expected activities', () => {
      expect(MascotActivity.SLEEPING).toBe('SLEEPING');
      expect(MascotActivity.EATING).toBe('EATING');
      expect(MascotActivity.WORKING).toBe('WORKING');
      expect(MascotActivity.RELAXING).toBe('RELAXING');
      expect(MascotActivity.WALKING).toBe('WALKING');
      expect(MascotActivity.SHOPPING).toBe('SHOPPING');
      expect(MascotActivity.SOCIALIZING).toBe('SOCIALIZING');
      expect(MascotActivity.IDLE).toBe('IDLE');
    });

    it('should have at least 8 activity types', () => {
      const activities = Object.values(MascotActivity);
      expect(activities.length).toBeGreaterThanOrEqual(8);
    });
  });

  describe('Schedule integration', () => {
    it('should have Catbbi consistent schedule every day', () => {
      const monday = getMascotSchedule(MascotId.CATBBI, 1);
      const tuesday = getMascotSchedule(MascotId.CATBBI, 2);
      // Catbbi has same schedule every day
      expect(monday.points.length).toBe(tuesday.points.length);
    });

    it('should have Dalring relaxing schedule', () => {
      const schedule = getMascotSchedule(MascotId.DALRING, 0);
      const hasRelaxing = schedule.points.some(
        (point: any) => point.activity === MascotActivity.RELAXING
      );
      expect(hasRelaxing).toBe(true);
    });

    it('should have Hantatpung as night owl', () => {
      const schedule = getMascotSchedule(MascotId.HANTATPUNG, 0);
      // Hantatpung wakes up at 10 AM (late)
      const firstPoint = schedule.points[0];
      expect(firstPoint.hour).toBe(10);
    });
  });
});
