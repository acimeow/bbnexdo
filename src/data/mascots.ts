import { MapId } from './maps';

/**
 * Mascot identifiers - The 6 Guardian mascots
 */
export enum MascotId {
  CATBBI = 'catbbi',
  DALRING = 'dalring',
  MYNGMYNG = 'myngmyng',
  HANTATPUNG = 'hantatpung',
  SAMHANI = 'samhani',
  WOONBABY = 'woonbaby',
}

/**
 * Mascot personality types
 */
export enum PersonalityType {
  ORGANIZED = 'ORGANIZED',
  SHY = 'SHY',
  OUTGOING = 'OUTGOING',
  MYSTERIOUS = 'MYSTERIOUS',
  UNPREDICTABLE = 'UNPREDICTABLE',
  EMOTIONAL = 'EMOTIONAL',
}

/**
 * Gift preference levels
 */
export enum GiftPreference {
  LOVED = 'LOVED', // +80 friendship points
  LIKED = 'LIKED', // +45 friendship points
  NEUTRAL = 'NEUTRAL', // +20 friendship points
  DISLIKED = 'DISLIKED', // -20 friendship points
  HATED = 'HATED', // -40 friendship points
}

/**
 * Complete mascot data definition
 */
export interface MascotData {
  id: MascotId;
  name: string;
  title: string; // Guardian of...
  color: number;
  accentColor: number;
  homeMapId: MapId;
  homeX: number; // Tile coordinates
  homeY: number;
  personality: PersonalityType;
  description: string;
  lovedGifts: string[]; // Item IDs
  likedGifts: string[];
  hatedGifts: string[];
  favoriteItems: string[]; // Special items they mention in dialogue
}

/**
 * All mascot data
 */
export const MASCOTS: Record<MascotId, MascotData> = {
  [MascotId.CATBBI]: {
    id: MascotId.CATBBI,
    name: 'Catbbi',
    title: 'Guardian of Order',
    color: 0xff8c42, // Orange
    accentColor: 0xffd6a5, // Cream
    homeMapId: MapId.NEXDO_CITY,
    homeX: 15,
    homeY: 20,
    personality: PersonalityType.ORGANIZED,
    description: 'Mature and organized cat who cares deeply underneath their tough exterior. Always keeps things tidy.',
    lovedGifts: ['cleaning_tools', 'organizer', 'planner', 'schedule_book'],
    likedGifts: ['tidy_decoration', 'friendship_bracelet', 'neat_gift', 'organized_box'],
    hatedGifts: ['trash', 'messy_item', 'chaotic_object', 'dirty_cloth'],
    favoriteItems: ['coffee', 'organized_workspace', 'cleaning_supplies'],
  },

  [MascotId.DALRING]: {
    id: MascotId.DALRING,
    name: 'Dalring',
    title: 'Guardian of Growth',
    color: 0x8b6f47, // Brown
    accentColor: 0xf5deb3, // Cream belly
    homeMapId: MapId.SHELLY_ISLAND,
    homeX: 20,
    homeY: 15,
    personality: PersonalityType.SHY,
    description: 'Shy and reserved otter who loves donuts. Secretly has a fun side once you get to know them.',
    lovedGifts: ['donut', 'sweet_pastry', 'glazed_donut', 'chocolate_donut'],
    likedGifts: ['fish', 'gardening_tools', 'flowers', 'seeds'],
    hatedGifts: ['bitter_food', 'spicy_item', 'hot_sauce', 'coffee'],
    favoriteItems: ['donut', 'fishing_rod', 'garden'],
  },

  [MascotId.MYNGMYNG]: {
    id: MascotId.MYNGMYNG,
    name: 'MyngMyng',
    title: 'Guardian of Spirit',
    color: 0x808080, // Gray
    accentColor: 0xd3d3d3, // Light gray
    homeMapId: MapId.NEXDO_CITY,
    homeX: 25,
    homeY: 25,
    personality: PersonalityType.OUTGOING,
    description: 'Outgoing and fun-loving wolf who jokes constantly. Always in the middle of social activities.',
    lovedGifts: ['handmade_gift', 'photo', 'sentimental_item', 'friendship_necklace'],
    likedGifts: ['sports_equipment', 'party_item', 'ball', 'game'],
    hatedGifts: ['expensive_impersonal', 'gold_bar', 'diamond', 'money'],
    favoriteItems: ['basketball', 'photos_of_friends', 'party_supplies'],
  },

  [MascotId.HANTATPUNG]: {
    id: MascotId.HANTATPUNG,
    name: 'Hantatpung',
    title: 'Guardian of Wisdom',
    color: 0x1a1a1a, // Black
    accentColor: 0x4169e1, // Blue (sunglasses)
    homeMapId: MapId.MISTY_JUNGLE,
    homeX: 30,
    homeY: 20,
    personality: PersonalityType.MYSTERIOUS,
    description: 'Reserved and mysterious cat with blue sunglasses. Loves pranks once comfortable with you.',
    lovedGifts: ['accessories', 'camera', 'photo_equipment', 'film'],
    likedGifts: ['sunglasses', 'art_supplies', 'cool_accessory', 'stylish_item'],
    hatedGifts: ['bright_flashy', 'loud_object', 'neon_item', 'noisy_toy'],
    favoriteItems: ['camera', 'sunglasses', 'photography_gear'],
  },

  [MascotId.SAMHANI]: {
    id: MascotId.SAMHANI,
    name: 'Samhani',
    title: 'Guardian of Wonder',
    color: 0x32cd32, // Lime green
    accentColor: 0xff69b4, // Pink (hands/feet)
    homeMapId: MapId.NEXDO_CITY,
    homeX: 35,
    homeY: 30,
    personality: PersonalityType.UNPREDICTABLE,
    description: 'Quiet but unpredictable alien who loves fish. Apartment is full of aquariums.',
    lovedGifts: ['weird_item', 'fish', 'aquarium_supplies', 'strange_object'],
    likedGifts: ['glowing_item', 'unusual_thing', 'mysterious_artifact', 'rare_fish'],
    hatedGifts: ['common_item', 'boring_object', 'plain_gift', 'normal_food'],
    favoriteItems: ['fish', 'aquarium', 'weird_collectibles'],
  },

  [MascotId.WOONBABY]: {
    id: MascotId.WOONBABY,
    name: 'Woonbaby',
    title: 'Guardian of Connection',
    color: 0xffffff, // White
    accentColor: 0xff0000, // Red (heart)
    homeMapId: MapId.SNOWMAN_KINGDOM,
    homeX: 25,
    homeY: 20,
    personality: PersonalityType.EMOTIONAL,
    description: 'Outgoing and loud snowman, the youngest guardian. Very emotional and checks on everyone.',
    lovedGifts: ['handmade_item', 'friendship_item', 'letter', 'sentimental_gift'],
    likedGifts: ['scarf', 'blanket', 'warm_item', 'cozy_thing'],
    hatedGifts: ['cold_impersonal', 'generic_gift', 'money', 'expensive_item'],
    favoriteItems: ['friendship_bracelet', 'warm_scarf', 'letters_from_friends'],
  },
};

/**
 * Get mascot data by ID
 */
export function getMascotData(mascotId: MascotId): MascotData {
  return MASCOTS[mascotId];
}

/**
 * Get all mascot IDs
 */
export function getAllMascotIds(): MascotId[] {
  return Object.values(MascotId);
}

/**
 * Get all mascot data
 */
export function getAllMascots(): MascotData[] {
  return Object.values(MASCOTS);
}

/**
 * Get mascot display name
 */
export function getMascotName(mascotId: MascotId): string {
  return MASCOTS[mascotId].name;
}

/**
 * Get mascot sprite color
 */
export function getMascotColor(mascotId: MascotId): number {
  return MASCOTS[mascotId].color;
}

/**
 * Get mascot accent color (for clothing/details)
 */
export function getMascotAccentColor(mascotId: MascotId): number {
  return MASCOTS[mascotId].accentColor;
}

/**
 * Check gift preference for a mascot
 */
export function getGiftPreference(mascotId: MascotId, itemId: string): GiftPreference {
  const mascot = MASCOTS[mascotId];

  if (mascot.lovedGifts.includes(itemId)) {
    return GiftPreference.LOVED;
  }
  if (mascot.likedGifts.includes(itemId)) {
    return GiftPreference.LIKED;
  }
  if (mascot.hatedGifts.includes(itemId)) {
    return GiftPreference.HATED;
  }

  return GiftPreference.NEUTRAL;
}

/**
 * Get friendship points for gift preference
 */
export function getGiftPoints(preference: GiftPreference): number {
  switch (preference) {
    case GiftPreference.LOVED:
      return 80;
    case GiftPreference.LIKED:
      return 45;
    case GiftPreference.NEUTRAL:
      return 20;
    case GiftPreference.DISLIKED:
      return -20;
    case GiftPreference.HATED:
      return -40;
  }
}

/**
 * Calculate friendship points for giving a gift
 */
export function calculateGiftPoints(mascotId: MascotId, itemId: string): number {
  const preference = getGiftPreference(mascotId, itemId);
  return getGiftPoints(preference);
}

/**
 * Get mascot's favorite dialogue topics
 */
export function getFavoriteTopics(mascotId: MascotId): string[] {
  return MASCOTS[mascotId].favoriteItems;
}

/**
 * Get mascots by personality type
 */
export function getMascotsByPersonality(personality: PersonalityType): MascotId[] {
  return Object.values(MascotId).filter(
    id => MASCOTS[id].personality === personality
  );
}

/**
 * Get mascots in a specific region
 */
export function getMascotsInRegion(mapId: MapId): MascotId[] {
  return Object.values(MascotId).filter(
    id => MASCOTS[id].homeMapId === mapId
  );
}
