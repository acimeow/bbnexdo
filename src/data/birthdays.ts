import { MascotId } from './mascots';
import { Season } from '../systems/TimeSystem';

/**
 * Birthday data for a mascot
 */
export interface Birthday {
  day: number; // 1-28 (days per season)
  season: Season;
}

/**
 * All mascot birthdays
 */
export const MASCOT_BIRTHDAYS: Record<MascotId, Birthday> = {
  [MascotId.CATBBI]: {
    day: 7,
    season: Season.SPRING,
  },
  [MascotId.DALRING]: {
    day: 14,
    season: Season.SUMMER,
  },
  [MascotId.MYNGMYNG]: {
    day: 28,
    season: Season.SUMMER,
  },
  [MascotId.HANTATPUNG]: {
    day: 10,
    season: Season.AUTUMN,
  },
  [MascotId.SAMHANI]: {
    day: 1,
    season: Season.MYSTIC,
  },
  [MascotId.WOONBABY]: {
    day: 25,
    season: Season.WINTER,
  },
};

/**
 * Get birthday for a mascot
 */
export function getMascotBirthday(mascotId: MascotId): Birthday {
  return MASCOT_BIRTHDAYS[mascotId];
}

/**
 * Check if today is a mascot's birthday
 * @param mascotId - The mascot to check
 * @param day - Current day (1-28)
 * @param season - Current season
 */
export function isMascotBirthday(mascotId: MascotId, day: number, season: Season): boolean {
  const birthday = MASCOT_BIRTHDAYS[mascotId];
  return birthday.day === day && birthday.season === season;
}

/**
 * Get all mascots whose birthday is on a specific date
 * @param day - Day to check (1-28)
 * @param season - Season to check
 */
export function getMascotsWithBirthday(day: number, season: Season): MascotId[] {
  return Object.values(MascotId).filter(mascotId =>
    isMascotBirthday(mascotId, day, season)
  );
}

/**
 * Get the next upcoming birthday from a given date
 * @param currentDay - Current day (1-28)
 * @param currentSeason - Current season
 * @returns Object with mascotId and days until birthday, or null if none found
 */
export function getNextBirthday(
  currentDay: number,
  currentSeason: Season
): { mascotId: MascotId; daysUntil: number } | null {
  const seasons: Season[] = [Season.SPRING, Season.SUMMER, Season.AUTUMN, Season.WINTER, Season.MYSTIC, Season.DREAM];
  const currentSeasonIndex = seasons.indexOf(currentSeason);

  let minDays = Infinity;
  let nextBirthdayMascot: MascotId | null = null;

  for (const mascotId of Object.values(MascotId)) {
    const birthday = MASCOT_BIRTHDAYS[mascotId];
    const birthdaySeasonIndex = seasons.indexOf(birthday.season);

    let daysUntil: number;

    if (birthdaySeasonIndex > currentSeasonIndex) {
      // Birthday is in a later season this year
      const seasonsAway = birthdaySeasonIndex - currentSeasonIndex;
      daysUntil = (seasonsAway - 1) * 28 + (28 - currentDay) + birthday.day;
    } else if (birthdaySeasonIndex < currentSeasonIndex) {
      // Birthday is next year
      const seasonsAway = 6 - currentSeasonIndex + birthdaySeasonIndex;
      daysUntil = (seasonsAway - 1) * 28 + (28 - currentDay) + birthday.day;
    } else {
      // Same season
      if (birthday.day > currentDay) {
        daysUntil = birthday.day - currentDay;
      } else if (birthday.day === currentDay) {
        daysUntil = 0;
      } else {
        // Birthday already passed this season, next year
        daysUntil = 6 * 28 - (currentDay - birthday.day);
      }
    }

    if (daysUntil < minDays) {
      minDays = daysUntil;
      nextBirthdayMascot = mascotId;
    }
  }

  if (nextBirthdayMascot === null) return null;

  return {
    mascotId: nextBirthdayMascot,
    daysUntil: minDays,
  };
}

/**
 * Get formatted birthday string
 * @param mascotId - The mascot
 */
export function getBirthdayString(mascotId: MascotId): string {
  const birthday = MASCOT_BIRTHDAYS[mascotId];
  return `${birthday.season} ${birthday.day}`;
}

/**
 * Birthday gift multiplier (2x points on birthday)
 */
export const BIRTHDAY_GIFT_MULTIPLIER = 2;
