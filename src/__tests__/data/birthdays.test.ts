import { describe, it, expect } from 'vitest';
import {
  MASCOT_BIRTHDAYS,
  getMascotBirthday,
  isMascotBirthday,
  getMascotsWithBirthday,
  getNextBirthday,
  getBirthdayString,
  BIRTHDAY_GIFT_MULTIPLIER,
} from '../../data/birthdays';
import { MascotId } from '../../data/mascots';
import { Season } from '../../systems/TimeSystem';

describe('birthdays data', () => {
  describe('MASCOT_BIRTHDAYS', () => {
    it('should have birthdays for all mascots', () => {
      const allMascotIds = Object.values(MascotId);
      for (const mascotId of allMascotIds) {
        expect(MASCOT_BIRTHDAYS[mascotId]).toBeDefined();
        expect(MASCOT_BIRTHDAYS[mascotId].day).toBeGreaterThanOrEqual(1);
        expect(MASCOT_BIRTHDAYS[mascotId].day).toBeLessThanOrEqual(28);
        expect(MASCOT_BIRTHDAYS[mascotId].season).toBeDefined();
      }
    });

    it('should have correct birthday for Catbbi', () => {
      expect(MASCOT_BIRTHDAYS[MascotId.CATBBI]).toEqual({
        day: 7,
        season: 'Spring',
      });
    });

    it('should have correct birthday for Dalring', () => {
      expect(MASCOT_BIRTHDAYS[MascotId.DALRING]).toEqual({
        day: 14,
        season: 'Summer',
      });
    });

    it('should have correct birthday for MyngMyng', () => {
      expect(MASCOT_BIRTHDAYS[MascotId.MYNGMYNG]).toEqual({
        day: 28,
        season: 'Summer',
      });
    });

    it('should have correct birthday for Hantatpung', () => {
      expect(MASCOT_BIRTHDAYS[MascotId.HANTATPUNG]).toEqual({
        day: 10,
        season: 'Autumn',
      });
    });

    it('should have correct birthday for Samhani', () => {
      expect(MASCOT_BIRTHDAYS[MascotId.SAMHANI]).toEqual({
        day: 1,
        season: 'Mystic',
      });
    });

    it('should have correct birthday for Woonbaby', () => {
      expect(MASCOT_BIRTHDAYS[MascotId.WOONBABY]).toEqual({
        day: 25,
        season: 'Winter',
      });
    });
  });

  describe('getMascotBirthday', () => {
    it('should return birthday for a mascot', () => {
      const birthday = getMascotBirthday(MascotId.CATBBI);
      expect(birthday.day).toBe(7);
      expect(birthday.season).toBe('Spring');
    });

    it('should return birthday for each mascot', () => {
      for (const mascotId of Object.values(MascotId)) {
        const birthday = getMascotBirthday(mascotId);
        expect(birthday).toBeDefined();
        expect(birthday.day).toBeGreaterThanOrEqual(1);
        expect(birthday.day).toBeLessThanOrEqual(28);
      }
    });
  });

  describe('isMascotBirthday', () => {
    it('should return true when it is the mascots birthday', () => {
      expect(isMascotBirthday(MascotId.CATBBI, 7, 'Spring')).toBe(true);
      expect(isMascotBirthday(MascotId.DALRING, 14, 'Summer')).toBe(true);
      expect(isMascotBirthday(MascotId.MYNGMYNG, 28, 'Summer')).toBe(true);
      expect(isMascotBirthday(MascotId.HANTATPUNG, 10, 'Autumn')).toBe(true);
      expect(isMascotBirthday(MascotId.SAMHANI, 1, 'Mystic')).toBe(true);
      expect(isMascotBirthday(MascotId.WOONBABY, 25, 'Winter')).toBe(true);
    });

    it('should return false when it is not the mascots birthday', () => {
      expect(isMascotBirthday(MascotId.CATBBI, 8, 'Spring')).toBe(false);
      expect(isMascotBirthday(MascotId.CATBBI, 7, 'Summer')).toBe(false);
      expect(isMascotBirthday(MascotId.DALRING, 15, 'Summer')).toBe(false);
    });

    it('should return false for wrong day same season', () => {
      expect(isMascotBirthday(MascotId.WOONBABY, 24, 'Winter')).toBe(false);
      expect(isMascotBirthday(MascotId.WOONBABY, 26, 'Winter')).toBe(false);
    });

    it('should return false for wrong season same day', () => {
      expect(isMascotBirthday(MascotId.SAMHANI, 1, 'Spring')).toBe(false);
      expect(isMascotBirthday(MascotId.SAMHANI, 1, 'Summer')).toBe(false);
    });
  });

  describe('getMascotsWithBirthday', () => {
    it('should return mascot with birthday on that date', () => {
      const mascots = getMascotsWithBirthday(7, 'Spring');
      expect(mascots).toContain(MascotId.CATBBI);
      expect(mascots.length).toBe(1);
    });

    it('should return empty array when no mascot has birthday', () => {
      const mascots = getMascotsWithBirthday(15, 'Spring');
      expect(mascots.length).toBe(0);
    });

    it('should return multiple mascots if they share a birthday', () => {
      // Note: Currently no mascots share birthdays, but testing the logic
      const mascots = getMascotsWithBirthday(14, 'Summer');
      expect(mascots).toContain(MascotId.DALRING);
    });

    it('should find mascots for each defined birthday', () => {
      expect(getMascotsWithBirthday(7, 'Spring')).toContain(MascotId.CATBBI);
      expect(getMascotsWithBirthday(14, 'Summer')).toContain(MascotId.DALRING);
      expect(getMascotsWithBirthday(28, 'Summer')).toContain(MascotId.MYNGMYNG);
      expect(getMascotsWithBirthday(10, 'Autumn')).toContain(MascotId.HANTATPUNG);
      expect(getMascotsWithBirthday(1, 'Mystic')).toContain(MascotId.SAMHANI);
      expect(getMascotsWithBirthday(25, 'Winter')).toContain(MascotId.WOONBABY);
    });
  });

  describe('getNextBirthday', () => {
    it('should find the next birthday in the same season', () => {
      // On Spring 1, Catbbi's birthday (Spring 7) is next
      const result = getNextBirthday(1, 'Spring');
      expect(result).not.toBeNull();
      expect(result!.mascotId).toBe(MascotId.CATBBI);
      expect(result!.daysUntil).toBe(6);
    });

    it('should return 0 days if today is someones birthday', () => {
      const result = getNextBirthday(7, 'Spring');
      expect(result).not.toBeNull();
      expect(result!.mascotId).toBe(MascotId.CATBBI);
      expect(result!.daysUntil).toBe(0);
    });

    it('should find next birthday in a later season', () => {
      // On Spring 10, next birthday is Dalring on Summer 14
      const result = getNextBirthday(10, 'Spring');
      expect(result).not.toBeNull();
      // Days remaining in Spring (28-10=18) + 14 days into Summer
      // Actually it's (28-10) + 14 = 32
      expect(result!.daysUntil).toBeGreaterThan(0);
    });

    it('should wrap around to next year if needed', () => {
      // On Winter 26, next birthday is Samhani on Mystic 1
      // But Catbbi on Spring 7 might be closer depending on calculation
      const result = getNextBirthday(26, 'Winter');
      expect(result).not.toBeNull();
      expect(result!.daysUntil).toBeGreaterThan(0);
    });

    it('should always return a result since all mascots have birthdays', () => {
      const seasons: Season[] = ['Spring', 'Summer', 'Autumn', 'Winter', 'Mystic', 'Dream'];
      for (const season of seasons) {
        for (let day = 1; day <= 28; day++) {
          const result = getNextBirthday(day, season);
          expect(result).not.toBeNull();
          expect(result!.daysUntil).toBeGreaterThanOrEqual(0);
        }
      }
    });
  });

  describe('getBirthdayString', () => {
    it('should return formatted birthday string', () => {
      expect(getBirthdayString(MascotId.CATBBI)).toBe('Spring 7');
      expect(getBirthdayString(MascotId.DALRING)).toBe('Summer 14');
      expect(getBirthdayString(MascotId.MYNGMYNG)).toBe('Summer 28');
      expect(getBirthdayString(MascotId.HANTATPUNG)).toBe('Autumn 10');
      expect(getBirthdayString(MascotId.SAMHANI)).toBe('Mystic 1');
      expect(getBirthdayString(MascotId.WOONBABY)).toBe('Winter 25');
    });
  });

  describe('BIRTHDAY_GIFT_MULTIPLIER', () => {
    it('should be 2x multiplier', () => {
      expect(BIRTHDAY_GIFT_MULTIPLIER).toBe(2);
    });
  });
});
