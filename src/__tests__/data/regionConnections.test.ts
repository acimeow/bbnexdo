import { describe, it, expect } from 'vitest';
import {
  REGION_CONNECTIONS,
  TransitionEffect,
  UnlockType,
  getConnection,
  getConnectionsFrom,
  areRegionsConnected,
} from '../../data/regionConnections';
import { MapId } from '../../data/maps';

describe('regionConnections', () => {
  describe('REGION_CONNECTIONS data', () => {
    it('should have all region connections defined', () => {
      expect(REGION_CONNECTIONS.length).toBeGreaterThan(0);
    });

    it('should have valid connection data', () => {
      REGION_CONNECTIONS.forEach(conn => {
        expect(conn.from).toBeDefined();
        expect(conn.to).toBeDefined();
        expect(conn.transitionEffect).toBeDefined();
        expect(conn.unlockRequirement).toBeDefined();
        expect(conn.unlockRequirement.type).toBeDefined();
        expect(conn.unlockRequirement.description).toBeDefined();
      });
    });

    it('should have Village to City connection (always unlocked)', () => {
      const conn = getConnection(MapId.VILLAGE, MapId.NEXDO_CITY);
      expect(conn).toBeDefined();
      expect(conn?.transitionEffect).toBe(TransitionEffect.TRAIN);
      expect(conn?.unlockRequirement.type).toBe(UnlockType.ALWAYS_UNLOCKED);
      expect(conn?.bidirectional).toBe(true);
    });

    it('should have Village to Shelly Island connection (friendship requirement)', () => {
      const conn = getConnection(MapId.VILLAGE, MapId.SHELLY_ISLAND);
      expect(conn).toBeDefined();
      expect(conn?.transitionEffect).toBe(TransitionEffect.WALK);
      expect(conn?.unlockRequirement.type).toBe(UnlockType.FRIENDSHIP);
      expect(conn?.unlockRequirement.mascotId).toBe('dalring');
      expect(conn?.unlockRequirement.friendshipLevel).toBe(3);
    });

    it('should have City to Misty Jungle connection (friendship requirement)', () => {
      const conn = getConnection(MapId.NEXDO_CITY, MapId.MISTY_JUNGLE);
      expect(conn).toBeDefined();
      expect(conn?.unlockRequirement.type).toBe(UnlockType.FRIENDSHIP);
      expect(conn?.unlockRequirement.mascotId).toBe('hantatpung');
      expect(conn?.unlockRequirement.friendshipLevel).toBe(5);
    });

    it('should have City to Snowman Kingdom connection (friendship requirement)', () => {
      const conn = getConnection(MapId.NEXDO_CITY, MapId.SNOWMAN_KINGDOM);
      expect(conn).toBeDefined();
      expect(conn?.transitionEffect).toBe(TransitionEffect.TRAIN);
      expect(conn?.unlockRequirement.mascotId).toBe('woonbaby');
      expect(conn?.unlockRequirement.friendshipLevel).toBe(7);
    });

    it('should have Shelly Island to Underwater Kingdom connection (item requirement)', () => {
      const conn = getConnection(MapId.SHELLY_ISLAND, MapId.UNDERWATER_KINGDOM);
      expect(conn).toBeDefined();
      expect(conn?.transitionEffect).toBe(TransitionEffect.DIVE);
      expect(conn?.unlockRequirement.type).toBe(UnlockType.ITEM);
      expect(conn?.unlockRequirement.itemId).toBe('diving_gear');
    });

    it('should have Misty Jungle to Snowman Kingdom connection (story event requirement)', () => {
      const conn = getConnection(MapId.MISTY_JUNGLE, MapId.SNOWMAN_KINGDOM);
      expect(conn).toBeDefined();
      expect(conn?.transitionEffect).toBe(TransitionEffect.MOUNTAIN);
      expect(conn?.unlockRequirement.type).toBe(UnlockType.STORY_EVENT);
      expect(conn?.unlockRequirement.eventId).toBe('mountain_path_opened');
    });

    it('should have Village to Mine connection', () => {
      const conn = getConnection(MapId.VILLAGE, MapId.MINE);
      expect(conn).toBeDefined();
      expect(conn?.transitionEffect).toBe(TransitionEffect.WALK);
      expect(conn?.unlockRequirement.type).toBe(UnlockType.ALWAYS_UNLOCKED);
    });
  });

  describe('getConnection', () => {
    it('should return connection from Village to City', () => {
      const conn = getConnection(MapId.VILLAGE, MapId.NEXDO_CITY);
      expect(conn).toBeDefined();
      expect(conn?.from).toBe(MapId.VILLAGE);
      expect(conn?.to).toBe(MapId.NEXDO_CITY);
    });

    it('should return connection from City to Village (bidirectional)', () => {
      const conn = getConnection(MapId.NEXDO_CITY, MapId.VILLAGE);
      expect(conn).toBeDefined();
      expect(conn?.bidirectional).toBe(true);
    });

    it('should return undefined for non-existent connection', () => {
      const conn = getConnection(MapId.VILLAGE, MapId.UNDERWATER_KINGDOM);
      expect(conn).toBeUndefined();
    });

    it('should handle bidirectional connections both ways', () => {
      const conn1 = getConnection(MapId.VILLAGE, MapId.SHELLY_ISLAND);
      const conn2 = getConnection(MapId.SHELLY_ISLAND, MapId.VILLAGE);
      expect(conn1).toBeDefined();
      expect(conn2).toBeDefined();
      expect(conn1).toBe(conn2); // Should be same object
    });
  });

  describe('getConnectionsFrom', () => {
    it('should return all connections from Village', () => {
      const connections = getConnectionsFrom(MapId.VILLAGE);
      expect(connections.length).toBeGreaterThan(0);

      // Village connects to: City, Shelly Island, Mine
      const destinations = connections.map(c =>
        c.from === MapId.VILLAGE ? c.to : c.from
      );
      expect(destinations).toContain(MapId.NEXDO_CITY);
      expect(destinations).toContain(MapId.SHELLY_ISLAND);
      expect(destinations).toContain(MapId.MINE);
    });

    it('should return all connections from Nexdo City', () => {
      const connections = getConnectionsFrom(MapId.NEXDO_CITY);
      expect(connections.length).toBeGreaterThan(0);

      // City connects to: Village, Misty Jungle, Snowman Kingdom
      const destinations = connections.map(c =>
        c.from === MapId.NEXDO_CITY ? c.to : c.from
      );
      expect(destinations).toContain(MapId.VILLAGE);
      expect(destinations).toContain(MapId.MISTY_JUNGLE);
      expect(destinations).toContain(MapId.SNOWMAN_KINGDOM);
    });

    it('should return empty array for map with no connections', () => {
      // Interior maps have no region connections
      const connections = getConnectionsFrom(MapId.NEXDO_CITY_GENERAL_STORE);
      expect(connections).toEqual([]);
    });

    it('should include bidirectional connections', () => {
      const connections = getConnectionsFrom(MapId.SHELLY_ISLAND);
      const destinations = connections.map(c =>
        c.from === MapId.SHELLY_ISLAND ? c.to : c.from
      );
      expect(destinations).toContain(MapId.VILLAGE);
      expect(destinations).toContain(MapId.UNDERWATER_KINGDOM);
    });
  });

  describe('areRegionsConnected', () => {
    it('should return true for connected regions', () => {
      expect(areRegionsConnected(MapId.VILLAGE, MapId.NEXDO_CITY)).toBe(true);
      expect(areRegionsConnected(MapId.VILLAGE, MapId.SHELLY_ISLAND)).toBe(true);
      expect(areRegionsConnected(MapId.VILLAGE, MapId.MINE)).toBe(true);
    });

    it('should return true for bidirectional connections', () => {
      expect(areRegionsConnected(MapId.NEXDO_CITY, MapId.VILLAGE)).toBe(true);
      expect(areRegionsConnected(MapId.SHELLY_ISLAND, MapId.VILLAGE)).toBe(true);
    });

    it('should return false for non-connected regions', () => {
      expect(areRegionsConnected(MapId.VILLAGE, MapId.UNDERWATER_KINGDOM)).toBe(false);
      expect(areRegionsConnected(MapId.MINE, MapId.SHELLY_ISLAND)).toBe(false);
    });

    it('should return false for interior maps', () => {
      expect(areRegionsConnected(MapId.VILLAGE, MapId.NEXDO_CITY_GENERAL_STORE)).toBe(false);
    });
  });

  describe('Transition Effects', () => {
    it('should use TRAIN effect for Village <-> City', () => {
      const conn = getConnection(MapId.VILLAGE, MapId.NEXDO_CITY);
      expect(conn?.transitionEffect).toBe(TransitionEffect.TRAIN);
    });

    it('should use WALK effect for Village <-> Shelly Island', () => {
      const conn = getConnection(MapId.VILLAGE, MapId.SHELLY_ISLAND);
      expect(conn?.transitionEffect).toBe(TransitionEffect.WALK);
    });

    it('should use DIVE effect for Shelly Island <-> Underwater', () => {
      const conn = getConnection(MapId.SHELLY_ISLAND, MapId.UNDERWATER_KINGDOM);
      expect(conn?.transitionEffect).toBe(TransitionEffect.DIVE);
    });

    it('should use MOUNTAIN effect for Jungle <-> Snowman', () => {
      const conn = getConnection(MapId.MISTY_JUNGLE, MapId.SNOWMAN_KINGDOM);
      expect(conn?.transitionEffect).toBe(TransitionEffect.MOUNTAIN);
    });
  });
});
