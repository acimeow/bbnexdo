import { MapId } from './maps';

/**
 * Activity types that mascots can perform
 */
export enum MascotActivity {
  SLEEPING = 'SLEEPING',
  EATING = 'EATING',
  WORKING = 'WORKING',
  RELAXING = 'RELAXING',
  WALKING = 'WALKING',
  SHOPPING = 'SHOPPING',
  SOCIALIZING = 'SOCIALIZING',
  IDLE = 'IDLE',
}

/**
 * Day of the week (0 = Sunday, 6 = Saturday)
 */
export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/**
 * A single point in a mascot's daily schedule
 */
export interface SchedulePoint {
  /** Time in 24-hour format (0-23) */
  hour: number;
  /** Minute (0-59) */
  minute: number;
  /** Map where mascot should be */
  mapId: MapId;
  /** X coordinate in tiles */
  x: number;
  /** Y coordinate in tiles */
  y: number;
  /** What the mascot is doing */
  activity: MascotActivity;
  /** Optional facing direction (0-3 for down, left, right, up) */
  facing?: number;
}

/**
 * A complete daily schedule for a mascot
 */
export interface DailySchedule {
  /** Schedule points sorted by time */
  points: SchedulePoint[];
}

/**
 * Weekly schedule with different schedules per day
 */
export interface WeeklySchedule {
  /** Schedules indexed by day of week (0-6) */
  [day: number]: DailySchedule;
}

/**
 * Mascot identifiers (re-exported from mascots.ts for compatibility)
 */
export { MascotId, getMascotData } from './mascots';

import { MascotId, getMascotName as getMascotNameFromData, getMascotColor as getMascotColorFromData } from './mascots';

/**
 * Mascot display names (for compatibility)
 */
export const MASCOT_NAMES: Record<MascotId, string> = {
  [MascotId.CATBBI]: getMascotNameFromData(MascotId.CATBBI),
  [MascotId.DALRING]: getMascotNameFromData(MascotId.DALRING),
  [MascotId.MYNGMYNG]: getMascotNameFromData(MascotId.MYNGMYNG),
  [MascotId.HANTATPUNG]: getMascotNameFromData(MascotId.HANTATPUNG),
  [MascotId.SAMHANI]: getMascotNameFromData(MascotId.SAMHANI),
  [MascotId.WOONBABY]: getMascotNameFromData(MascotId.WOONBABY),
};

/**
 * Mascot sprite colors (for compatibility)
 */
export const MASCOT_COLORS: Record<MascotId, number> = {
  [MascotId.CATBBI]: getMascotColorFromData(MascotId.CATBBI),
  [MascotId.DALRING]: getMascotColorFromData(MascotId.DALRING),
  [MascotId.MYNGMYNG]: getMascotColorFromData(MascotId.MYNGMYNG),
  [MascotId.HANTATPUNG]: getMascotColorFromData(MascotId.HANTATPUNG),
  [MascotId.SAMHANI]: getMascotColorFromData(MascotId.SAMHANI),
  [MascotId.WOONBABY]: getMascotColorFromData(MascotId.WOONBABY),
};

/**
 * Default schedule used on all days if no specific day schedule exists
 */
const createDefaultSchedule = (homeMapId: MapId, homeX: number, homeY: number): DailySchedule => ({
  points: [
    { hour: 6, minute: 0, mapId: homeMapId, x: homeX, y: homeY, activity: MascotActivity.SLEEPING, facing: 0 },
    { hour: 8, minute: 0, mapId: MapId.VILLAGE, x: 15, y: 20, activity: MascotActivity.WALKING },
    { hour: 10, minute: 0, mapId: MapId.VILLAGE, x: 25, y: 15, activity: MascotActivity.SOCIALIZING, facing: 2 },
    { hour: 12, minute: 0, mapId: MapId.VILLAGE, x: 20, y: 25, activity: MascotActivity.EATING, facing: 0 },
    { hour: 14, minute: 0, mapId: MapId.VILLAGE, x: 30, y: 20, activity: MascotActivity.RELAXING, facing: 1 },
    { hour: 18, minute: 0, mapId: homeMapId, x: homeX, y: homeY, activity: MascotActivity.IDLE, facing: 0 },
    { hour: 22, minute: 0, mapId: homeMapId, x: homeX, y: homeY, activity: MascotActivity.SLEEPING, facing: 0 },
  ],
});

/**
 * Catbbi's schedule - Very consistent, same time every day
 */
const catbbiDaily = (): DailySchedule => ({
  points: [
    { hour: 6, minute: 0, mapId: MapId.NEXDO_CITY, x: 15, y: 20, activity: MascotActivity.WORKING, facing: 0 }, // Morning cleaning
    { hour: 8, minute: 0, mapId: MapId.NEXDO_CITY, x: 20, y: 15, activity: MascotActivity.EATING, facing: 1 }, // Cafe (same seat)
    { hour: 12, minute: 0, mapId: MapId.VILLAGE, x: 25, y: 20, activity: MascotActivity.SOCIALIZING, facing: 2 }, // Community center
    { hour: 17, minute: 0, mapId: MapId.VILLAGE, x: 20, y: 25, activity: MascotActivity.SOCIALIZING, facing: 0 }, // Check on friends
    { hour: 22, minute: 0, mapId: MapId.NEXDO_CITY, x: 15, y: 20, activity: MascotActivity.SLEEPING, facing: 0 }, // Sleep
  ],
});

const CATBBI_SCHEDULE: WeeklySchedule = {
  0: catbbiDaily(),
  1: catbbiDaily(),
  2: catbbiDaily(),
  3: catbbiDaily(),
  4: catbbiDaily(),
  5: catbbiDaily(),
  6: catbbiDaily(),
};

/**
 * Dalring's schedule - Shy otter, loves donuts
 */
const dalringDaily = (): DailySchedule => ({
  points: [
    { hour: 7, minute: 0, mapId: MapId.SHELLY_ISLAND, x: 20, y: 15, activity: MascotActivity.WORKING, facing: 0 }, // Tend garden
    { hour: 8, minute: 30, mapId: MapId.NEXDO_CITY, x: 25, y: 20, activity: MascotActivity.SHOPPING, facing: 1 }, // Bakery
    { hour: 12, minute: 0, mapId: MapId.SHELLY_ISLAND, x: 25, y: 10, activity: MascotActivity.RELAXING, facing: 2 }, // Fishing pier
    { hour: 14, minute: 0, mapId: MapId.SHELLY_ISLAND, x: 20, y: 15, activity: MascotActivity.RELAXING, facing: 0 }, // Nap
    { hour: 19, minute: 0, mapId: MapId.SHELLY_ISLAND, x: 20, y: 15, activity: MascotActivity.EATING, facing: 0 }, // Cook dinner
    { hour: 22, minute: 0, mapId: MapId.SHELLY_ISLAND, x: 20, y: 15, activity: MascotActivity.SLEEPING, facing: 0 },
  ],
});

const DALRING_SCHEDULE: WeeklySchedule = {
  0: dalringDaily(),
  1: dalringDaily(),
  2: dalringDaily(),
  3: dalringDaily(),
  4: dalringDaily(),
  5: dalringDaily(),
  6: dalringDaily(),
};

/**
 * MyngMyng's schedule - Outgoing wolf, always social
 */
const myngmyngDaily = (): DailySchedule => ({
  points: [
    { hour: 8, minute: 0, mapId: MapId.VILLAGE, x: 15, y: 20, activity: MascotActivity.WALKING, facing: 0 }, // Morning jog
    { hour: 10, minute: 0, mapId: MapId.VILLAGE, x: 30, y: 25, activity: MascotActivity.RELAXING, facing: 1 }, // Sports area
    { hour: 13, minute: 0, mapId: MapId.NEXDO_CITY, x: 30, y: 25, activity: MascotActivity.EATING, facing: 2 }, // Lunch with friends
    { hour: 18, minute: 0, mapId: MapId.VILLAGE, x: 25, y: 20, activity: MascotActivity.SOCIALIZING, facing: 0 }, // Social gathering
    { hour: 0, minute: 0, mapId: MapId.NEXDO_CITY, x: 25, y: 25, activity: MascotActivity.SLEEPING, facing: 0 }, // Finally sleeps
  ],
});

const MYNGMYNG_SCHEDULE: WeeklySchedule = {
  0: myngmyngDaily(),
  1: myngmyngDaily(),
  2: myngmyngDaily(),
  3: myngmyngDaily(),
  4: myngmyngDaily(),
  5: myngmyngDaily(),
  6: myngmyngDaily(),
};

/**
 * Hantatpung's schedule - Night owl cat with sunglasses
 */
const hantatpungDaily = (): DailySchedule => ({
  points: [
    { hour: 10, minute: 0, mapId: MapId.MISTY_JUNGLE, x: 30, y: 20, activity: MascotActivity.IDLE, facing: 0 }, // Wakes up
    { hour: 12, minute: 0, mapId: MapId.MISTY_JUNGLE, x: 25, y: 25, activity: MascotActivity.WORKING, facing: 1 }, // Photography
    { hour: 18, minute: 0, mapId: MapId.VILLAGE, x: 20, y: 20, activity: MascotActivity.SOCIALIZING, facing: 2 }, // Emerges to socialize
    { hour: 22, minute: 0, mapId: MapId.VILLAGE, x: 25, y: 25, activity: MascotActivity.SOCIALIZING, facing: 0 }, // Most active
    { hour: 4, minute: 0, mapId: MapId.MISTY_JUNGLE, x: 30, y: 20, activity: MascotActivity.SLEEPING, facing: 0 }, // Sleep
  ],
});

const HANTATPUNG_SCHEDULE: WeeklySchedule = {
  0: hantatpungDaily(),
  1: hantatpungDaily(),
  2: hantatpungDaily(),
  3: hantatpungDaily(),
  4: hantatpungDaily(),
  5: hantatpungDaily(),
  6: hantatpungDaily(),
};

/**
 * Samhani's schedule - Unpredictable alien, loves fish
 */
const samhaniRandom = (): DailySchedule => {
  // Completely random schedule each day
  const wakeTime = Math.floor(Math.random() * 12) + 6; // 6-17
  return {
    points: [
      { hour: wakeTime, minute: 0, mapId: MapId.NEXDO_CITY, x: 35, y: 30, activity: MascotActivity.IDLE, facing: 0 }, // Random wake
      { hour: (wakeTime + 2) % 24, minute: 0, mapId: MapId.NEXDO_CITY, x: 35, y: 30, activity: MascotActivity.WORKING, facing: 0 }, // Feed fish
      { hour: (wakeTime + 6) % 24, minute: 0, mapId: MapId.VILLAGE, x: Math.floor(Math.random() * 40) + 10, y: Math.floor(Math.random() * 40) + 10, activity: MascotActivity.WALKING, facing: 0 }, // Random location
      { hour: (wakeTime + 12) % 24, minute: 0, mapId: MapId.NEXDO_CITY, x: 35, y: 30, activity: MascotActivity.IDLE, facing: 0 }, // May not sleep
    ],
  };
};

const SAMHANI_SCHEDULE: WeeklySchedule = {
  0: samhaniRandom(),
  1: samhaniRandom(),
  2: samhaniRandom(),
  3: samhaniRandom(),
  4: samhaniRandom(),
  5: samhaniRandom(),
  6: samhaniRandom(),
};

/**
 * Woonbaby's schedule - Early bird, checks on everyone
 */
const woonbabyDaily = (): DailySchedule => ({
  points: [
    { hour: 7, minute: 0, mapId: MapId.SNOWMAN_KINGDOM, x: 25, y: 20, activity: MascotActivity.IDLE, facing: 0 }, // Energetic wake
    { hour: 9, minute: 0, mapId: MapId.VILLAGE, x: 15, y: 15, activity: MascotActivity.SOCIALIZING, facing: 1 }, // Visit Catbbi
    { hour: 10, minute: 0, mapId: MapId.SHELLY_ISLAND, x: 20, y: 15, activity: MascotActivity.SOCIALIZING, facing: 2 }, // Visit Dalring
    { hour: 12, minute: 0, mapId: MapId.VILLAGE, x: 25, y: 20, activity: MascotActivity.EATING, facing: 0 }, // Lunch (gather everyone)
    { hour: 17, minute: 0, mapId: MapId.VILLAGE, x: 20, y: 25, activity: MascotActivity.SOCIALIZING, facing: 0 }, // Check on sad friends
    { hour: 21, minute: 30, mapId: MapId.SNOWMAN_KINGDOM, x: 25, y: 20, activity: MascotActivity.SLEEPING, facing: 0 }, // Early sleep
  ],
});

const WOONBABY_SCHEDULE: WeeklySchedule = {
  0: woonbabyDaily(),
  1: woonbabyDaily(),
  2: woonbabyDaily(),
  3: woonbabyDaily(),
  4: woonbabyDaily(),
  5: woonbabyDaily(),
  6: woonbabyDaily(),
};

/**
 * Central registry of all mascot schedules
 */
export const MASCOT_SCHEDULES: Record<MascotId, WeeklySchedule> = {
  [MascotId.CATBBI]: CATBBI_SCHEDULE,
  [MascotId.DALRING]: DALRING_SCHEDULE,
  [MascotId.MYNGMYNG]: MYNGMYNG_SCHEDULE,
  [MascotId.HANTATPUNG]: HANTATPUNG_SCHEDULE,
  [MascotId.SAMHANI]: SAMHANI_SCHEDULE,
  [MascotId.WOONBABY]: WOONBABY_SCHEDULE,
};

/**
 * Get the schedule for a mascot on a specific day
 */
export function getMascotSchedule(mascotId: MascotId, dayOfWeek: DayOfWeek): DailySchedule {
  const weeklySchedule = MASCOT_SCHEDULES[mascotId];
  return weeklySchedule[dayOfWeek];
}

/**
 * Get the current schedule point for a mascot based on game time
 */
export function getCurrentSchedulePoint(
  mascotId: MascotId,
  dayOfWeek: DayOfWeek,
  hour: number,
  minute: number
): SchedulePoint {
  const schedule = getMascotSchedule(mascotId, dayOfWeek);
  const timeInMinutes = hour * 60 + minute;

  // Find the most recent schedule point that has passed
  let currentPoint = schedule.points[0];
  for (const point of schedule.points) {
    const pointTimeInMinutes = point.hour * 60 + point.minute;
    if (pointTimeInMinutes <= timeInMinutes) {
      currentPoint = point;
    } else {
      break;
    }
  }

  return currentPoint;
}

/**
 * Get the next schedule point for a mascot
 */
export function getNextSchedulePoint(
  mascotId: MascotId,
  dayOfWeek: DayOfWeek,
  hour: number,
  minute: number
): SchedulePoint | null {
  const schedule = getMascotSchedule(mascotId, dayOfWeek);
  const timeInMinutes = hour * 60 + minute;

  for (const point of schedule.points) {
    const pointTimeInMinutes = point.hour * 60 + point.minute;
    if (pointTimeInMinutes > timeInMinutes) {
      return point;
    }
  }

  // If no next point today, return first point of tomorrow (or null)
  return null;
}

/**
 * Get all mascot IDs
 */
export function getAllMascotIds(): MascotId[] {
  return Object.values(MascotId);
}

/**
 * Get mascot display name (re-export from mascots.ts)
 */
export { getMascotName, getMascotColor } from './mascots';
