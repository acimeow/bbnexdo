import { MapId } from './maps';

/**
 * Types of region transitions
 */
export enum TransitionEffect {
  WALK = 'walk',
  TRAIN = 'train',
  DIVE = 'dive',
  MOUNTAIN = 'mountain',
}

/**
 * Unlock requirement types
 */
export enum UnlockType {
  ALWAYS_UNLOCKED = 'always_unlocked',
  FRIENDSHIP = 'friendship',
  ITEM = 'item',
  STORY_EVENT = 'story_event',
}

/**
 * Unlock requirement data
 */
export interface UnlockRequirement {
  type: UnlockType;
  mascotId?: string; // For friendship requirements
  friendshipLevel?: number; // For friendship requirements
  itemId?: string; // For item requirements
  eventId?: string; // For story event requirements
  description: string; // User-facing description
}

/**
 * Region connection definition
 */
export interface RegionConnection {
  from: MapId;
  to: MapId;
  transitionEffect: TransitionEffect;
  unlockRequirement: UnlockRequirement;
  bidirectional: boolean; // If true, can travel both ways with same requirements
}

/**
 * All region connections in the game
 */
export const REGION_CONNECTIONS: RegionConnection[] = [
  // Village ↔ NexDo City (Train, always available)
  {
    from: MapId.VILLAGE,
    to: MapId.NEXDO_CITY,
    transitionEffect: TransitionEffect.TRAIN,
    unlockRequirement: {
      type: UnlockType.ALWAYS_UNLOCKED,
      description: 'Always accessible via train',
    },
    bidirectional: true,
  },

  // Village ↔ Mine (Walk, always available)
  {
    from: MapId.VILLAGE,
    to: MapId.MINE,
    transitionEffect: TransitionEffect.WALK,
    unlockRequirement: {
      type: UnlockType.ALWAYS_UNLOCKED,
      description: 'Always accessible',
    },
    bidirectional: true,
  },

  // Village ↔ Shelly Island (Path, requires Dalring friendship 3)
  {
    from: MapId.VILLAGE,
    to: MapId.SHELLY_ISLAND,
    transitionEffect: TransitionEffect.WALK,
    unlockRequirement: {
      type: UnlockType.FRIENDSHIP,
      mascotId: 'dalring',
      friendshipLevel: 3,
      description: 'Become better friends with Dalring (Level 3)',
    },
    bidirectional: true,
  },

  // NexDo City ↔ Misty Jungle (Secret path, requires Hantatpung friendship 5)
  {
    from: MapId.NEXDO_CITY,
    to: MapId.MISTY_JUNGLE,
    transitionEffect: TransitionEffect.WALK,
    unlockRequirement: {
      type: UnlockType.FRIENDSHIP,
      mascotId: 'hantatpung',
      friendshipLevel: 5,
      description: 'Become better friends with Hantatpung (Level 5)',
    },
    bidirectional: true,
  },

  // NexDo City ↔ Snowman Kingdom (Train, requires Woonbaby friendship 7)
  {
    from: MapId.NEXDO_CITY,
    to: MapId.SNOWMAN_KINGDOM,
    transitionEffect: TransitionEffect.TRAIN,
    unlockRequirement: {
      type: UnlockType.FRIENDSHIP,
      mascotId: 'woonbaby',
      friendshipLevel: 7,
      description: 'Become better friends with Woonbaby (Level 7)',
    },
    bidirectional: true,
  },

  // Shelly Island ↔ Underwater Kingdom (Diving, requires special item)
  {
    from: MapId.SHELLY_ISLAND,
    to: MapId.UNDERWATER_KINGDOM,
    transitionEffect: TransitionEffect.DIVE,
    unlockRequirement: {
      type: UnlockType.ITEM,
      itemId: 'diving_gear',
      description: 'Find the Diving Gear to explore underwater',
    },
    bidirectional: true,
  },

  // Misty Jungle ↔ Snowman Kingdom (Mountain path, late game)
  {
    from: MapId.MISTY_JUNGLE,
    to: MapId.SNOWMAN_KINGDOM,
    transitionEffect: TransitionEffect.MOUNTAIN,
    unlockRequirement: {
      type: UnlockType.STORY_EVENT,
      eventId: 'mountain_path_opened',
      description: 'Complete the Mountain Path story quest',
    },
    bidirectional: true,
  },

  // Village ↔ Mine (Always accessible)
  {
    from: MapId.VILLAGE,
    to: MapId.MINE,
    transitionEffect: TransitionEffect.WALK,
    unlockRequirement: {
      type: UnlockType.ALWAYS_UNLOCKED,
      description: 'Always accessible',
    },
    bidirectional: true,
  },
];

/**
 * Helper functions
 */

/**
 * Get connection between two regions (if it exists)
 */
export function getConnection(fromMap: MapId, toMap: MapId): RegionConnection | undefined {
  return REGION_CONNECTIONS.find(
    conn =>
      (conn.from === fromMap && conn.to === toMap) ||
      (conn.bidirectional && conn.from === toMap && conn.to === fromMap)
  );
}

/**
 * Get all connections from a specific region
 */
export function getConnectionsFrom(mapId: MapId): RegionConnection[] {
  return REGION_CONNECTIONS.filter(
    conn => conn.from === mapId || (conn.bidirectional && conn.to === mapId)
  );
}

/**
 * Check if two regions are connected
 */
export function areRegionsConnected(fromMap: MapId, toMap: MapId): boolean {
  return getConnection(fromMap, toMap) !== undefined;
}
