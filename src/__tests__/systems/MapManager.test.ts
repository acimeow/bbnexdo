import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { MapManager } from '../../systems/MapManager';
import { MapId, SpawnPointId } from '../../data/maps';

describe('MapManager', () => {
  let mapManager: MapManager;

  beforeEach(() => {
    mapManager = MapManager.getInstance();
  });

  afterEach(() => {
    MapManager.reset();
  });

  describe('Singleton Pattern', () => {
    it('should return the same instance on multiple calls', () => {
      const instance1 = MapManager.getInstance();
      const instance2 = MapManager.getInstance();
      expect(instance1).toBe(instance2);
    });

    it('should create a new instance after reset', () => {
      const instance1 = MapManager.getInstance();
      MapManager.reset();
      const instance2 = MapManager.getInstance();
      expect(instance1).not.toBe(instance2);
    });
  });

  describe('Map Data Management', () => {
    it('should preload all map data on initialization', () => {
      const villageData = mapManager.getMapData(MapId.VILLAGE);
      expect(villageData).toBeDefined();
      expect(villageData?.id).toBe(MapId.VILLAGE);
      expect(villageData?.displayName).toBe('Nexdo Village');
    });

    it('should return undefined for non-existent map', () => {
      const invalidMap = mapManager.getMapData('invalid_map' as MapId);
      expect(invalidMap).toBeUndefined();
    });

    it('should cache all 12 maps (7 main + 5 interiors)', () => {
      const maps = [
        // Main regions
        MapId.VILLAGE,
        MapId.NEXDO_CITY,
        MapId.SHELLY_ISLAND,
        MapId.MISTY_JUNGLE,
        MapId.SNOWMAN_KINGDOM,
        MapId.UNDERWATER_KINGDOM,
        MapId.MINE,
        // Interior maps
        MapId.NEXDO_CITY_GENERAL_STORE,
        MapId.SHELLY_ISLAND_DALRING_HUT,
        MapId.MISTY_JUNGLE_TREEHOUSE,
        MapId.SNOWMAN_KINGDOM_ICE_PALACE,
        MapId.UNDERWATER_KINGDOM_CORAL_PALACE,
      ];

      maps.forEach(mapId => {
        const mapData = mapManager.getMapData(mapId);
        expect(mapData).toBeDefined();
        expect(mapData?.id).toBe(mapId);
      });
    });
  });

  describe('Current Map Tracking', () => {
    it('should start with no current map', () => {
      expect(mapManager.getCurrentMapId()).toBeNull();
    });

    it('should update current map when set', () => {
      mapManager.setCurrentMap(MapId.VILLAGE);
      expect(mapManager.getCurrentMapId()).toBe(MapId.VILLAGE);
    });

    it('should emit mapChanged event when map changes', () => {
      let eventData: any = null;
      mapManager.events.on('mapChanged', (data: any) => {
        eventData = data;
      });

      mapManager.setCurrentMap(MapId.VILLAGE);
      expect(eventData).toEqual({ from: null, to: MapId.VILLAGE });

      mapManager.setCurrentMap(MapId.NEXDO_CITY);
      expect(eventData).toEqual({ from: MapId.VILLAGE, to: MapId.NEXDO_CITY });
    });
  });

  describe('Spawn Point Resolution', () => {
    it('should get spawn point by ID', () => {
      const spawnPoint = mapManager.getSpawnPoint(MapId.VILLAGE, SpawnPointId.DEFAULT);
      expect(spawnPoint).toBeDefined();
      expect(spawnPoint?.id).toBe(SpawnPointId.DEFAULT);
      expect(spawnPoint?.x).toBe(15);
      expect(spawnPoint?.y).toBe(20);
    });

    it('should return default spawn if no ID provided', () => {
      const spawnPoint = mapManager.getSpawnPoint(MapId.VILLAGE);
      expect(spawnPoint).toBeDefined();
      expect(spawnPoint?.id).toBe(SpawnPointId.DEFAULT);
    });

    it('should return undefined for non-existent spawn point', () => {
      const spawnPoint = mapManager.getSpawnPoint(MapId.VILLAGE, 'invalid' as SpawnPointId);
      expect(spawnPoint).toBeUndefined();
    });

    it('should return contextual spawn point based on fromMapId', () => {
      // When coming from CITY to VILLAGE, should spawn at FROM_CITY point
      const spawnPoint = mapManager.getSpawnPoint(MapId.VILLAGE, undefined, MapId.NEXDO_CITY);
      expect(spawnPoint).toBeDefined();
      expect(spawnPoint?.id).toBe(SpawnPointId.FROM_CITY);
    });

    it('should prioritize explicit spawnId over contextual spawn', () => {
      const spawnPoint = mapManager.getSpawnPoint(
        MapId.VILLAGE,
        SpawnPointId.MINE_ENTRANCE,
        MapId.NEXDO_CITY
      );
      expect(spawnPoint?.id).toBe(SpawnPointId.MINE_ENTRANCE);
    });
  });

  describe('Map Unlocking', () => {
    it('should check if map is unlocked', () => {
      expect(mapManager.isMapUnlocked(MapId.VILLAGE)).toBe(true);
      expect(mapManager.isMapUnlocked(MapId.NEXDO_CITY)).toBe(true);
    });

    it('should unlock a map', () => {
      // Get map data and manually lock it for testing
      const mapData = mapManager.getMapData(MapId.VILLAGE);
      if (mapData) mapData.unlocked = false;

      expect(mapManager.isMapUnlocked(MapId.VILLAGE)).toBe(false);

      mapManager.unlockMap(MapId.VILLAGE);
      expect(mapManager.isMapUnlocked(MapId.VILLAGE)).toBe(true);
    });

    it('should emit mapUnlocked event when unlocking', () => {
      let unlockedMapId: MapId | null = null;
      mapManager.events.on('mapUnlocked', (mapId: MapId) => {
        unlockedMapId = mapId;
      });

      const mapData = mapManager.getMapData(MapId.VILLAGE);
      if (mapData) mapData.unlocked = false;

      mapManager.unlockMap(MapId.VILLAGE);
      expect(unlockedMapId).toBe(MapId.VILLAGE);
    });

    it('should get all unlocked maps', () => {
      const unlockedMaps = mapManager.getUnlockedMaps();
      expect(unlockedMaps.length).toBe(9); // 9 maps unlocked (4 main + 5 interiors, 3 locked: Misty Jungle, Snowman Kingdom, Underwater Kingdom)
      expect(unlockedMaps.every(map => map.unlocked)).toBe(true);
    });
  });

  describe('Transition Validation', () => {
    it('should allow transition between connected maps', () => {
      expect(mapManager.canTransition(MapId.VILLAGE, MapId.NEXDO_CITY)).toBe(true);
      expect(mapManager.canTransition(MapId.VILLAGE, MapId.MINE)).toBe(true);
    });

    it('should not allow transition to non-connected maps', () => {
      expect(mapManager.canTransition(MapId.VILLAGE, MapId.SHELLY_ISLAND)).toBe(false);
    });

    it('should not allow transition to locked maps', () => {
      // Misty Jungle requires Hantatpung friendship 5
      // Default test setup doesn't have this friendship level
      expect(mapManager.canTransition(MapId.NEXDO_CITY, MapId.MISTY_JUNGLE)).toBe(false);

      // Set friendship level to unlock
      mapManager.setFriendshipLevel('hantatpung', 5);
      expect(mapManager.canTransition(MapId.NEXDO_CITY, MapId.MISTY_JUNGLE)).toBe(true);
    });
  });

  describe('Farm State Persistence', () => {
    it('should save farm state for a map', () => {
      const farmState = { tiles: [{ x: 1, y: 2, state: 'TILLED' }] };
      mapManager.saveFarmState(MapId.VILLAGE, farmState);

      const loaded = mapManager.loadFarmState(MapId.VILLAGE);
      expect(loaded).toEqual(farmState);
    });

    it('should return undefined for non-existent farm state', () => {
      const loaded = mapManager.loadFarmState(MapId.NEXDO_CITY);
      expect(loaded).toBeUndefined();
    });

    it('should overwrite existing farm state', () => {
      const state1 = { tiles: [{ x: 1, y: 1 }] };
      const state2 = { tiles: [{ x: 2, y: 2 }] };

      mapManager.saveFarmState(MapId.VILLAGE, state1);
      mapManager.saveFarmState(MapId.VILLAGE, state2);

      const loaded = mapManager.loadFarmState(MapId.VILLAGE);
      expect(loaded).toEqual(state2);
    });

    it('should clear farm state for a map', () => {
      const farmState = { tiles: [] };
      mapManager.saveFarmState(MapId.VILLAGE, farmState);
      mapManager.clearFarmState(MapId.VILLAGE);

      const loaded = mapManager.loadFarmState(MapId.VILLAGE);
      expect(loaded).toBeUndefined();
    });

    it('should clear all farm states', () => {
      mapManager.saveFarmState(MapId.VILLAGE, { tiles: [] });
      mapManager.saveFarmState(MapId.NEXDO_CITY, { tiles: [] });

      mapManager.clearAllFarmStates();

      expect(mapManager.loadFarmState(MapId.VILLAGE)).toBeUndefined();
      expect(mapManager.loadFarmState(MapId.NEXDO_CITY)).toBeUndefined();
    });

    it('should get all farm states', () => {
      const state1 = { tiles: [{ x: 1 }] };
      const state2 = { tiles: [{ x: 2 }] };

      mapManager.saveFarmState(MapId.VILLAGE, state1);
      mapManager.saveFarmState(MapId.NEXDO_CITY, state2);

      const allStates = mapManager.getAllFarmStates();
      expect(allStates.get(MapId.VILLAGE)).toEqual(state1);
      expect(allStates.get(MapId.NEXDO_CITY)).toEqual(state2);
    });

    it('should restore all farm states', () => {
      const statesToRestore = new Map();
      statesToRestore.set(MapId.VILLAGE, { tiles: [{ x: 1 }] });
      statesToRestore.set(MapId.MINE, { tiles: [{ x: 2 }] });

      mapManager.restoreAllFarmStates(statesToRestore);

      expect(mapManager.loadFarmState(MapId.VILLAGE)).toEqual({ tiles: [{ x: 1 }] });
      expect(mapManager.loadFarmState(MapId.MINE)).toEqual({ tiles: [{ x: 2 }] });
    });
  });

  describe('Cleanup', () => {
    it('should remove all event listeners on destroy', () => {
      let eventFired = false;
      mapManager.events.on('mapChanged', () => {
        eventFired = true;
      });

      mapManager.destroy();
      mapManager.setCurrentMap(MapId.VILLAGE);

      expect(eventFired).toBe(false);
    });

    it('should clear all data on destroy', () => {
      mapManager.setCurrentMap(MapId.VILLAGE);
      mapManager.saveFarmState(MapId.VILLAGE, { tiles: [] });

      mapManager.destroy();

      expect(mapManager.getCurrentMapId()).toBeNull();
    });
  });

  describe('Friendship System', () => {
    it('should start with default friendship levels', () => {
      // Dalring is set to 3 by default for testing
      expect(mapManager.getFriendshipLevel('dalring')).toBe(3);
      expect(mapManager.getFriendshipLevel('hantatpung')).toBe(0);
      expect(mapManager.getFriendshipLevel('woonbaby')).toBe(0);
    });

    it('should set friendship level for a mascot', () => {
      mapManager.setFriendshipLevel('hantatpung', 5);
      expect(mapManager.getFriendshipLevel('hantatpung')).toBe(5);
    });

    it('should emit friendshipLevelUp event when level increases', () => {
      let eventData: any = null;
      mapManager.events.on('friendshipLevelUp', (data: any) => {
        eventData = data;
      });

      mapManager.setFriendshipLevel('woonbaby', 7);
      expect(eventData).toEqual({ mascotId: 'woonbaby', level: 7 });
    });

    it('should not emit event when level decreases', () => {
      mapManager.setFriendshipLevel('dalring', 10);

      let eventFired = false;
      mapManager.events.on('friendshipLevelUp', () => {
        eventFired = true;
      });

      mapManager.setFriendshipLevel('dalring', 5);
      expect(eventFired).toBe(false);
    });

    it('should return 0 for unknown mascot', () => {
      expect(mapManager.getFriendshipLevel('unknown_mascot')).toBe(0);
    });
  });

  describe('Item System', () => {
    it('should start with no items unlocked', () => {
      expect(mapManager.hasItem('diving_gear')).toBe(false);
      expect(mapManager.hasItem('any_item')).toBe(false);
    });

    it('should unlock an item', () => {
      mapManager.unlockItem('diving_gear');
      expect(mapManager.hasItem('diving_gear')).toBe(true);
    });

    it('should emit itemUnlocked event', () => {
      let unlockedItem: string | null = null;
      mapManager.events.on('itemUnlocked', (itemId: string) => {
        unlockedItem = itemId;
      });

      mapManager.unlockItem('special_key');
      expect(unlockedItem).toBe('special_key');
    });

    it('should not emit event if item already unlocked', () => {
      mapManager.unlockItem('diving_gear');

      let eventCount = 0;
      mapManager.events.on('itemUnlocked', () => {
        eventCount++;
      });

      mapManager.unlockItem('diving_gear'); // Try again
      expect(eventCount).toBe(0);
    });
  });

  describe('Story Event System', () => {
    it('should start with no events completed', () => {
      expect(mapManager.isEventCompleted('mountain_path_opened')).toBe(false);
    });

    it('should complete a story event', () => {
      mapManager.completeEvent('mountain_path_opened');
      expect(mapManager.isEventCompleted('mountain_path_opened')).toBe(true);
    });

    it('should emit eventCompleted event', () => {
      let completedEvent: string | null = null;
      mapManager.events.on('eventCompleted', (eventId: string) => {
        completedEvent = eventId;
      });

      mapManager.completeEvent('story_quest_1');
      expect(completedEvent).toBe('story_quest_1');
    });

    it('should not emit event if already completed', () => {
      mapManager.completeEvent('story_quest_1');

      let eventCount = 0;
      mapManager.events.on('eventCompleted', () => {
        eventCount++;
      });

      mapManager.completeEvent('story_quest_1'); // Try again
      expect(eventCount).toBe(0);
    });
  });

  describe('Unlock Requirements', () => {
    it('should check always unlocked connections', () => {
      // Village to City is always unlocked
      expect(mapManager.canTransition(MapId.VILLAGE, MapId.NEXDO_CITY)).toBe(true);
    });

    it('should check friendship requirements', () => {
      // Misty Jungle requires Hantatpung friendship 5
      expect(mapManager.canTransition(MapId.NEXDO_CITY, MapId.MISTY_JUNGLE)).toBe(false);

      mapManager.setFriendshipLevel('hantatpung', 5);
      expect(mapManager.canTransition(MapId.NEXDO_CITY, MapId.MISTY_JUNGLE)).toBe(true);
    });

    it('should check item requirements', () => {
      // Underwater requires diving gear
      expect(mapManager.canTransition(MapId.SHELLY_ISLAND, MapId.UNDERWATER_KINGDOM)).toBe(false);

      mapManager.unlockItem('diving_gear');
      expect(mapManager.canTransition(MapId.SHELLY_ISLAND, MapId.UNDERWATER_KINGDOM)).toBe(true);
    });

    it('should check story event requirements', () => {
      // Mountain path requires story event
      mapManager.setFriendshipLevel('hantatpung', 5); // Unlock Misty Jungle first
      expect(mapManager.canTransition(MapId.MISTY_JUNGLE, MapId.SNOWMAN_KINGDOM)).toBe(false);

      mapManager.completeEvent('mountain_path_opened');
      expect(mapManager.canTransition(MapId.MISTY_JUNGLE, MapId.SNOWMAN_KINGDOM)).toBe(true);
    });

    it('should return unlock requirement for locked transition', () => {
      const requirement = mapManager.getUnlockRequirement(MapId.NEXDO_CITY, MapId.MISTY_JUNGLE);
      expect(requirement).toBeDefined();
      expect(requirement?.type).toBe('friendship');
      expect(requirement?.mascotId).toBe('hantatpung');
      expect(requirement?.friendshipLevel).toBe(5);
    });

    it('should return null for unlocked transition', () => {
      // Village to City is always unlocked
      const requirement = mapManager.getUnlockRequirement(MapId.VILLAGE, MapId.NEXDO_CITY);
      expect(requirement).toBeNull();
    });

    it('should return null for non-existent connection', () => {
      const requirement = mapManager.getUnlockRequirement(MapId.VILLAGE, MapId.UNDERWATER_KINGDOM);
      expect(requirement).toBeNull();
    });
  });

  describe('Transition Effects', () => {
    it('should return TRAIN effect for Village to City', () => {
      const effect = mapManager.getTransitionEffect(MapId.VILLAGE, MapId.NEXDO_CITY);
      expect(effect).toBe('train');
    });

    it('should return WALK effect for Village to Shelly Island', () => {
      const effect = mapManager.getTransitionEffect(MapId.VILLAGE, MapId.SHELLY_ISLAND);
      expect(effect).toBe('walk');
    });

    it('should return DIVE effect for Shelly Island to Underwater', () => {
      const effect = mapManager.getTransitionEffect(MapId.SHELLY_ISLAND, MapId.UNDERWATER_KINGDOM);
      expect(effect).toBe('dive');
    });

    it('should return null for non-existent connection', () => {
      const effect = mapManager.getTransitionEffect(MapId.VILLAGE, MapId.UNDERWATER_KINGDOM);
      expect(effect).toBeNull();
    });
  });

  describe('Map Accessibility (Fast Travel)', () => {
    describe('isMapAccessible', () => {
      it('should return true for statically unlocked maps', () => {
        expect(mapManager.isMapAccessible(MapId.VILLAGE)).toBe(true);
        expect(mapManager.isMapAccessible(MapId.NEXDO_CITY)).toBe(true);
        expect(mapManager.isMapAccessible(MapId.MINE)).toBe(true);
      });

      it('should return true for Shelly Island (Dalring friendship 3 set by default)', () => {
        // Default test setup has Dalring at level 3
        expect(mapManager.getFriendshipLevel('dalring')).toBe(3);
        expect(mapManager.isMapAccessible(MapId.SHELLY_ISLAND)).toBe(true);
      });

      it('should return false for Misty Jungle without Hantatpung friendship', () => {
        expect(mapManager.getFriendshipLevel('hantatpung')).toBe(0);
        expect(mapManager.isMapAccessible(MapId.MISTY_JUNGLE)).toBe(false);
      });

      it('should return true for Misty Jungle after meeting friendship requirement', () => {
        mapManager.setFriendshipLevel('hantatpung', 5);
        expect(mapManager.isMapAccessible(MapId.MISTY_JUNGLE)).toBe(true);
      });

      it('should return false for Snowman Kingdom without Woonbaby friendship', () => {
        expect(mapManager.getFriendshipLevel('woonbaby')).toBe(0);
        expect(mapManager.isMapAccessible(MapId.SNOWMAN_KINGDOM)).toBe(false);
      });

      it('should return true for Snowman Kingdom after meeting friendship requirement', () => {
        mapManager.setFriendshipLevel('woonbaby', 7);
        expect(mapManager.isMapAccessible(MapId.SNOWMAN_KINGDOM)).toBe(true);
      });

      it('should return true for Snowman Kingdom via mountain path story event', () => {
        // Snowman Kingdom can also be accessed via Misty Jungle with mountain_path_opened event
        mapManager.completeEvent('mountain_path_opened');
        expect(mapManager.isMapAccessible(MapId.SNOWMAN_KINGDOM)).toBe(true);
      });

      it('should return false for Underwater Kingdom without diving gear', () => {
        expect(mapManager.hasItem('diving_gear')).toBe(false);
        expect(mapManager.isMapAccessible(MapId.UNDERWATER_KINGDOM)).toBe(false);
      });

      it('should return true for Underwater Kingdom after getting diving gear', () => {
        mapManager.unlockItem('diving_gear');
        expect(mapManager.isMapAccessible(MapId.UNDERWATER_KINGDOM)).toBe(true);
      });

      it('should check all possible connections to a map', () => {
        // Snowman Kingdom has two connections:
        // 1. From Nexdo City (requires Woonbaby friendship 7)
        // 2. From Misty Jungle (requires mountain_path_opened event)

        // Neither requirement met
        expect(mapManager.isMapAccessible(MapId.SNOWMAN_KINGDOM)).toBe(false);

        // Only story event met (should unlock via Misty Jungle connection)
        mapManager.completeEvent('mountain_path_opened');
        expect(mapManager.isMapAccessible(MapId.SNOWMAN_KINGDOM)).toBe(true);

        // Reset and test friendship path
        MapManager.reset();
        mapManager = MapManager.getInstance();

        // Only friendship met (should unlock via Nexdo City connection)
        mapManager.setFriendshipLevel('woonbaby', 7);
        expect(mapManager.isMapAccessible(MapId.SNOWMAN_KINGDOM)).toBe(true);
      });
    });

    describe('getBestUnlockRequirement', () => {
      it('should return null for statically unlocked maps', () => {
        expect(mapManager.getBestUnlockRequirement(MapId.VILLAGE)).toBeNull();
        expect(mapManager.getBestUnlockRequirement(MapId.NEXDO_CITY)).toBeNull();
      });

      it('should return null for maps that are already accessible', () => {
        // Shelly Island is accessible (Dalring level 3 by default)
        expect(mapManager.getBestUnlockRequirement(MapId.SHELLY_ISLAND)).toBeNull();
      });

      it('should return friendship requirement for Misty Jungle', () => {
        const requirement = mapManager.getBestUnlockRequirement(MapId.MISTY_JUNGLE);
        expect(requirement).not.toBeNull();
        expect(requirement?.type).toBe('friendship');
        expect(requirement?.mascotId).toBe('hantatpung');
        expect(requirement?.friendshipLevel).toBe(5);
      });

      it('should return friendship requirement for Snowman Kingdom', () => {
        const requirement = mapManager.getBestUnlockRequirement(MapId.SNOWMAN_KINGDOM);
        expect(requirement).not.toBeNull();
        // First connection found is from Nexdo City (friendship)
        expect(requirement?.type).toBe('friendship');
        expect(requirement?.mascotId).toBe('woonbaby');
        expect(requirement?.friendshipLevel).toBe(7);
      });

      it('should return item requirement for Underwater Kingdom', () => {
        const requirement = mapManager.getBestUnlockRequirement(MapId.UNDERWATER_KINGDOM);
        expect(requirement).not.toBeNull();
        expect(requirement?.type).toBe('item');
        expect(requirement?.itemId).toBe('diving_gear');
      });

      it('should return null after requirement is met', () => {
        // Before meeting requirement
        expect(mapManager.getBestUnlockRequirement(MapId.MISTY_JUNGLE)).not.toBeNull();

        // After meeting requirement
        mapManager.setFriendshipLevel('hantatpung', 5);
        expect(mapManager.getBestUnlockRequirement(MapId.MISTY_JUNGLE)).toBeNull();
      });
    });

    describe('Integration: Progression Flow', () => {
      it('should unlock Misty Jungle when Hantatpung friendship reaches 5', () => {
        // Initial state
        expect(mapManager.isMapAccessible(MapId.MISTY_JUNGLE)).toBe(false);

        // Progress friendship
        mapManager.setFriendshipLevel('hantatpung', 3);
        expect(mapManager.isMapAccessible(MapId.MISTY_JUNGLE)).toBe(false);

        mapManager.setFriendshipLevel('hantatpung', 5);
        expect(mapManager.isMapAccessible(MapId.MISTY_JUNGLE)).toBe(true);
      });

      it('should unlock Snowman Kingdom when Woonbaby friendship reaches 7', () => {
        // Initial state
        expect(mapManager.isMapAccessible(MapId.SNOWMAN_KINGDOM)).toBe(false);

        // Progress friendship
        mapManager.setFriendshipLevel('woonbaby', 5);
        expect(mapManager.isMapAccessible(MapId.SNOWMAN_KINGDOM)).toBe(false);

        mapManager.setFriendshipLevel('woonbaby', 7);
        expect(mapManager.isMapAccessible(MapId.SNOWMAN_KINGDOM)).toBe(true);
      });

      it('should unlock Underwater Kingdom when diving gear is obtained', () => {
        // Initial state
        expect(mapManager.isMapAccessible(MapId.UNDERWATER_KINGDOM)).toBe(false);

        // Get diving gear
        mapManager.unlockItem('diving_gear');
        expect(mapManager.isMapAccessible(MapId.UNDERWATER_KINGDOM)).toBe(true);
      });

      it('should properly track full kingdom progression', () => {
        // Start: Only Village, Nexdo City, Mine, and Shelly Island accessible
        expect(mapManager.isMapAccessible(MapId.VILLAGE)).toBe(true);
        expect(mapManager.isMapAccessible(MapId.NEXDO_CITY)).toBe(true);
        expect(mapManager.isMapAccessible(MapId.MINE)).toBe(true);
        expect(mapManager.isMapAccessible(MapId.SHELLY_ISLAND)).toBe(true); // Dalring 3 by default
        expect(mapManager.isMapAccessible(MapId.MISTY_JUNGLE)).toBe(false);
        expect(mapManager.isMapAccessible(MapId.SNOWMAN_KINGDOM)).toBe(false);
        expect(mapManager.isMapAccessible(MapId.UNDERWATER_KINGDOM)).toBe(false);

        // Unlock Misty Jungle via Hantatpung friendship
        mapManager.setFriendshipLevel('hantatpung', 5);
        expect(mapManager.isMapAccessible(MapId.MISTY_JUNGLE)).toBe(true);
        expect(mapManager.isMapAccessible(MapId.SNOWMAN_KINGDOM)).toBe(false); // Still locked

        // Unlock Snowman Kingdom via Woonbaby friendship
        mapManager.setFriendshipLevel('woonbaby', 7);
        expect(mapManager.isMapAccessible(MapId.SNOWMAN_KINGDOM)).toBe(true);

        // Unlock Underwater Kingdom via diving gear
        mapManager.unlockItem('diving_gear');
        expect(mapManager.isMapAccessible(MapId.UNDERWATER_KINGDOM)).toBe(true);

        // All kingdoms now accessible
        expect(mapManager.isMapAccessible(MapId.MISTY_JUNGLE)).toBe(true);
        expect(mapManager.isMapAccessible(MapId.SNOWMAN_KINGDOM)).toBe(true);
        expect(mapManager.isMapAccessible(MapId.UNDERWATER_KINGDOM)).toBe(true);
      });

      it('should distinguish between isMapAccessible and canTransition', () => {
        // isMapAccessible checks if ANY connection has requirements met (for fast travel)
        // canTransition checks if a SPECIFIC physical transition is possible

        // Snowman Kingdom via Woonbaby
        mapManager.setFriendshipLevel('woonbaby', 7);

        // Fast travel should work
        expect(mapManager.isMapAccessible(MapId.SNOWMAN_KINGDOM)).toBe(true);

        // Physical transition from City should work
        expect(mapManager.canTransition(MapId.NEXDO_CITY, MapId.SNOWMAN_KINGDOM)).toBe(true);

        // Physical transition from Misty Jungle should NOT work (story event not complete)
        expect(mapManager.canTransition(MapId.MISTY_JUNGLE, MapId.SNOWMAN_KINGDOM)).toBe(false);
      });
    });
  });
});
