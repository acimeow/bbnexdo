import { MapId } from './maps';
import { MascotId } from './mascots';

/**
 * Fragment IDs (1-12)
 */
export type FragmentId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

/**
 * Types of requirements to collect a fragment
 */
export enum FragmentRequirementType {
  NONE = 'NONE',
  MASCOT_LEVEL = 'MASCOT_LEVEL',
  ALL_MASCOTS_LEVEL = 'ALL_MASCOTS_LEVEL',
  FRAGMENTS_COLLECTED = 'FRAGMENTS_COLLECTED',
  STORY_FLAG = 'STORY_FLAG',
}

/**
 * Requirement to collect a fragment
 */
export interface FragmentRequirement {
  type: FragmentRequirementType;
  // For MASCOT_LEVEL: which mascot and level
  mascotId?: MascotId;
  mascotLevel?: number;
  // For ALL_MASCOTS_LEVEL: minimum level for all mascots
  allMascotsMinLevel?: number;
  // For FRAGMENTS_COLLECTED: number of fragments needed
  fragmentCount?: number;
  // For STORY_FLAG: flag name
  storyFlag?: string;
}

/**
 * Fragment color for visuals
 */
export enum FragmentColor {
  WHITE = 'WHITE',       // Fragment 1 - The Beginning
  ORANGE = 'ORANGE',     // Fragment 2 - Order's Purpose (Catbbi)
  BROWN = 'BROWN',       // Fragment 3 - Growth's Garden (Dalring)
  GRAY = 'GRAY',         // Fragment 4 - Spirit's Fire (MyngMyng)
  BLACK = 'BLACK',       // Fragment 5 - Wisdom's Eye (Hantatpung)
  GREEN = 'GREEN',       // Fragment 6 - Wonder's Bridge (Samhani)
  LIGHT_BLUE = 'LIGHT_BLUE', // Fragment 7 - Connection's Heart (Woonbaby)
  GOLD = 'GOLD',         // Fragment 8 - The Perfect Harmony
  PURPLE = 'PURPLE',     // Fragment 9 - The Question
  CYAN = 'CYAN',         // Fragment 10 - The Answer
  RED = 'RED',           // Fragment 11 - The Fracture
  RAINBOW = 'RAINBOW',   // Fragment 12 - The Choice
}

/**
 * Memory Fragment data
 */
export interface MemoryFragmentData {
  id: FragmentId;
  name: string;
  location: string;
  mapId: MapId;
  tileX: number;
  tileY: number;
  requirement: FragmentRequirement;
  content: string;
  contentType: 'text' | 'vision' | 'flashback';
  color: FragmentColor;
  hint: string; // Shown in collection UI when not collected
}

/**
 * All 12 Memory Fragments
 */
export const MEMORY_FRAGMENTS: Record<FragmentId, MemoryFragmentData> = {
  // FRAGMENT 1 - "The Beginning"
  1: {
    id: 1,
    name: 'The Beginning',
    location: 'Village Shrine (center pedestal)',
    mapId: MapId.VILLAGE,
    tileX: 15,
    tileY: 15,
    requirement: {
      type: FragmentRequirementType.NONE,
    },
    content: 'Six lights... circling... together...',
    contentType: 'text',
    color: FragmentColor.WHITE,
    hint: 'Found at the village shrine. No requirements.',
  },

  // FRAGMENT 2 - "Order's Purpose"
  2: {
    id: 2,
    name: "Order's Purpose",
    location: "Catbbi's apartment (hidden drawer)",
    mapId: MapId.NEXDO_CITY,
    tileX: 30,
    tileY: 18,
    requirement: {
      type: FragmentRequirementType.MASCOT_LEVEL,
      mascotId: MascotId.CATBBI,
      mascotLevel: 5,
    },
    content: 'A vision unfolds: Catbbi, adorned in celestial robes, carefully arranging stars in perfect patterns. Each constellation tells a story of balance and order. "Without structure, chaos consumes all," the ancient Catbbi whispers.',
    contentType: 'vision',
    color: FragmentColor.ORANGE,
    hint: 'Hidden in Catbbi\'s home. Requires friendship level 5 with Catbbi.',
  },

  // FRAGMENT 3 - "Growth's Garden"
  3: {
    id: 3,
    name: "Growth's Garden",
    location: "Dalring's Secret Garden",
    mapId: MapId.SHELLY_ISLAND,
    tileX: 20,
    tileY: 6,
    requirement: {
      type: FragmentRequirementType.MASCOT_LEVEL,
      mascotId: MascotId.DALRING,
      mascotLevel: 5,
    },
    content: 'A vision unfolds: Dalring standing in an endless garden that spans the cosmos. With each gentle touch, flowers bloom into galaxies. "All things grow in their own time," the ancient Dalring murmurs, planting a seed that becomes a sun.',
    contentType: 'vision',
    color: FragmentColor.BROWN,
    hint: 'Hidden in Dalring\'s secret garden. Requires friendship level 5 with Dalring.',
  },

  // FRAGMENT 4 - "Spirit's Fire"
  4: {
    id: 4,
    name: "Spirit's Fire",
    location: 'NexDo City rooftop (where MyngMyng sat)',
    mapId: MapId.NEXDO_CITY,
    tileX: 18,
    tileY: 22,
    requirement: {
      type: FragmentRequirementType.MASCOT_LEVEL,
      mascotId: MascotId.MYNGMYNG,
      mascotLevel: 5,
    },
    content: 'A vision unfolds: MyngMyng howling at an eternal night sky, and with each howl, stars ignite with renewed brilliance. Dying suns flare back to life. "Hope is the spark that defies the darkness," the ancient MyngMyng declares.',
    contentType: 'vision',
    color: FragmentColor.GRAY,
    hint: 'Found on a city rooftop. Requires friendship level 5 with MyngMyng.',
  },

  // FRAGMENT 5 - "Wisdom's Eye"
  5: {
    id: 5,
    name: "Wisdom's Eye",
    location: 'Misty Jungle Wisdom Tree',
    mapId: MapId.MISTY_JUNGLE,
    tileX: 38,
    tileY: 17,
    requirement: {
      type: FragmentRequirementType.MASCOT_LEVEL,
      mascotId: MascotId.HANTATPUNG,
      mascotLevel: 5,
    },
    content: 'A vision unfolds: Hantatpung peering through countless eyes across infinite dimensions, each lens showing a different timeline. "To see all possibilities is to understand the weight of choice," the ancient Hantatpung observes.',
    contentType: 'vision',
    color: FragmentColor.BLACK,
    hint: 'Found at the Wisdom Tree. Requires friendship level 5 with Hantatpung.',
  },

  // FRAGMENT 6 - "Wonder's Bridge"
  6: {
    id: 6,
    name: "Wonder's Bridge",
    location: 'Dream Realm (after Samhani event)',
    mapId: MapId.NEXDO_CITY, // Samhani's apartment area
    tileX: 34,
    tileY: 40,
    requirement: {
      type: FragmentRequirementType.MASCOT_LEVEL,
      mascotId: MascotId.SAMHANI,
      mascotLevel: 5,
    },
    content: 'A vision unfolds: Samhani standing at the intersection of dreams and reality, weaving threads of imagination into bridges between worlds. "What is dreamed can become real, if you believe," the ancient Samhani explains.',
    contentType: 'vision',
    color: FragmentColor.GREEN,
    hint: 'Appears after deepening bond with Samhani. Requires friendship level 5 with Samhani.',
  },

  // FRAGMENT 7 - "Connection's Heart"
  7: {
    id: 7,
    name: "Connection's Heart",
    location: 'Heart Shrine',
    mapId: MapId.SNOWMAN_KINGDOM_ICE_PALACE,
    tileX: 2,
    tileY: 5,
    requirement: {
      type: FragmentRequirementType.MASCOT_LEVEL,
      mascotId: MascotId.WOONBABY,
      mascotLevel: 5,
    },
    content: 'A vision unfolds: Woonbaby at the center of an infinite web of golden threads, each connecting every living being in existence. Tears of joy freeze into diamonds. "Love is what binds all things together," the ancient Woonbaby sings.',
    contentType: 'vision',
    color: FragmentColor.LIGHT_BLUE,
    hint: 'Found at the Heart Shrine in Ice Palace. Requires friendship level 5 with Woonbaby.',
  },

  // FRAGMENT 8 - "The Perfect Harmony"
  8: {
    id: 8,
    name: 'The Perfect Harmony',
    location: 'Underwater Kingdom temple',
    mapId: MapId.UNDERWATER_KINGDOM_CORAL_PALACE,
    tileX: 5,
    tileY: 5,
    requirement: {
      type: FragmentRequirementType.ALL_MASCOTS_LEVEL,
      allMascotsMinLevel: 3,
    },
    content: 'A vision unfolds: Six Guardians standing in a perfect circle, their powers combining into a brilliant aurora that shields the entire universe. In this moment, they are one. The harmony is absolute. The protection, eternal.',
    contentType: 'vision',
    color: FragmentColor.GOLD,
    hint: 'Found in the Coral Palace temple. Requires all mascots at friendship level 3+.',
  },

  // FRAGMENT 9 - "The Question"
  9: {
    id: 9,
    name: 'The Question',
    location: 'Village library basement',
    mapId: MapId.VILLAGE,
    tileX: 12,
    tileY: 8,
    requirement: {
      type: FragmentRequirementType.FRAGMENTS_COLLECTED,
      fragmentCount: 5,
    },
    content: 'Why did they choose to forget?',
    contentType: 'text',
    color: FragmentColor.PURPLE,
    hint: 'Hidden in the village. Requires 5 fragments collected.',
  },

  // FRAGMENT 10 - "The Answer"
  10: {
    id: 10,
    name: 'The Answer',
    location: 'NexDo City hidden area',
    mapId: MapId.NEXDO_CITY,
    tileX: 40,
    tileY: 18,
    requirement: {
      type: FragmentRequirementType.FRAGMENTS_COLLECTED,
      fragmentCount: 7,
    },
    content: 'To learn to CHOOSE each other. Not by duty. Not by design. But by heart.',
    contentType: 'text',
    color: FragmentColor.CYAN,
    hint: 'Hidden in Nexdo City. Requires 7 fragments collected.',
  },

  // FRAGMENT 11 - "The Fracture"
  11: {
    id: 11,
    name: 'The Fracture',
    location: 'Snowman Kingdom Crystal Caves',
    mapId: MapId.SNOWMAN_KINGDOM,
    tileX: 6,
    tileY: 14,
    requirement: {
      type: FragmentRequirementType.FRAGMENTS_COLLECTED,
      fragmentCount: 9,
    },
    content: 'You witness The Fracture firsthand...\n\nThe Perfect Harmony shattered.\nSix voices crying out as one.\n"We cannot protect what we do not understand!"\nThe decision was made.\nTo forget their powers.\nTo become mortal.\nTo learn what it means to truly connect.\n\nThey scattered across the world, their memories sealed in fragments like this one.',
    contentType: 'flashback',
    color: FragmentColor.RED,
    hint: 'Found in crystal caves. Requires 9 fragments collected.',
  },

  // FRAGMENT 12 - "The Choice"
  12: {
    id: 12,
    name: 'The Choice',
    location: 'Village Shrine (all pedestals active)',
    mapId: MapId.VILLAGE,
    tileX: 15,
    tileY: 14,
    requirement: {
      type: FragmentRequirementType.ALL_MASCOTS_LEVEL,
      allMascotsMinLevel: 8,
    },
    content: 'The final fragment glows with all colors at once.\n\nThe six Guardians remember everything.\n\nThey look at you - the one who helped them reconnect.\n\n"We chose to forget so we could learn to choose," they say in unison.\n\n"And now... we choose YOU."\n\n"Will you help us protect this world? Not as servants of duty, but as friends who chose each other?"\n\n[THE TRUE ENDING UNLOCKED]',
    contentType: 'flashback',
    color: FragmentColor.RAINBOW,
    hint: 'The final fragment. Requires all mascots at friendship level 8+ and 11 other fragments.',
  },
};

/**
 * Get fragment data by ID
 */
export function getFragmentData(fragmentId: FragmentId): MemoryFragmentData {
  return MEMORY_FRAGMENTS[fragmentId];
}

/**
 * Get all fragment IDs
 */
export function getAllFragmentIds(): FragmentId[] {
  return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
}

/**
 * Get all fragments in a specific map
 */
export function getFragmentsInMap(mapId: MapId): MemoryFragmentData[] {
  return Object.values(MEMORY_FRAGMENTS).filter(f => f.mapId === mapId);
}

/**
 * Get fragment by map and tile position
 */
export function getFragmentAtPosition(mapId: MapId, tileX: number, tileY: number): MemoryFragmentData | undefined {
  return Object.values(MEMORY_FRAGMENTS).find(
    f => f.mapId === mapId && f.tileX === tileX && f.tileY === tileY
  );
}

/**
 * Get total fragment count
 */
export function getTotalFragmentCount(): number {
  return 12;
}

/**
 * Get hex color for fragment color enum
 */
export function getFragmentHexColor(color: FragmentColor): number {
  switch (color) {
    case FragmentColor.WHITE:
      return 0xffffff;
    case FragmentColor.ORANGE:
      return 0xff8c42;
    case FragmentColor.BROWN:
      return 0x8b6f47;
    case FragmentColor.GRAY:
      return 0x808080;
    case FragmentColor.BLACK:
      return 0x1a1a1a;
    case FragmentColor.GREEN:
      return 0x32cd32;
    case FragmentColor.LIGHT_BLUE:
      return 0xadd8e6;
    case FragmentColor.GOLD:
      return 0xffd700;
    case FragmentColor.PURPLE:
      return 0x9370db;
    case FragmentColor.CYAN:
      return 0x00ced1;
    case FragmentColor.RED:
      return 0xe74c3c;
    case FragmentColor.RAINBOW:
      return 0xff69b4; // Primary color for rainbow (will animate)
    default:
      return 0xffffff;
  }
}

/**
 * Get requirement description for UI display
 */
export function getRequirementDescription(requirement: FragmentRequirement): string {
  switch (requirement.type) {
    case FragmentRequirementType.NONE:
      return 'No requirements';
    case FragmentRequirementType.MASCOT_LEVEL:
      return `Reach friendship level ${requirement.mascotLevel} with ${getMascotDisplayName(requirement.mascotId!)}`;
    case FragmentRequirementType.ALL_MASCOTS_LEVEL:
      return `Reach friendship level ${requirement.allMascotsMinLevel} with all mascots`;
    case FragmentRequirementType.FRAGMENTS_COLLECTED:
      return `Collect ${requirement.fragmentCount} memory fragments`;
    case FragmentRequirementType.STORY_FLAG:
      return `Complete: ${requirement.storyFlag}`;
    default:
      return 'Unknown requirement';
  }
}

/**
 * Helper to get mascot display name
 */
function getMascotDisplayName(mascotId: MascotId): string {
  const names: Record<MascotId, string> = {
    [MascotId.CATBBI]: 'Catbbi',
    [MascotId.DALRING]: 'Dalring',
    [MascotId.MYNGMYNG]: 'MyngMyng',
    [MascotId.HANTATPUNG]: 'Hantatpung',
    [MascotId.SAMHANI]: 'Samhani',
    [MascotId.WOONBABY]: 'Woonbaby',
  };
  return names[mascotId] || mascotId;
}
