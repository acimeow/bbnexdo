import { describe, it, expect } from 'vitest';
import {
  MapId,
  SpawnPointId,
  TransitionType,
  MAPS,
  getMapData,
  getMapSpawnPoint,
  isMapUnlocked,
  getAllUnlockedMaps,
  getAllMapIds,
} from '../../data/maps';

describe('Maps Data', () => {
  describe('Map Definitions', () => {
    it('should have all 12 maps defined (7 main + 5 interiors)', () => {
      expect(Object.keys(MAPS).length).toBe(12);

      // Main regions
      expect(MAPS[MapId.VILLAGE]).toBeDefined();
      expect(MAPS[MapId.NEXDO_CITY]).toBeDefined();
      expect(MAPS[MapId.SHELLY_ISLAND]).toBeDefined();
      expect(MAPS[MapId.MISTY_JUNGLE]).toBeDefined();
      expect(MAPS[MapId.SNOWMAN_KINGDOM]).toBeDefined();
      expect(MAPS[MapId.UNDERWATER_KINGDOM]).toBeDefined();
      expect(MAPS[MapId.MINE]).toBeDefined();

      // Interior maps
      expect(MAPS[MapId.NEXDO_CITY_GENERAL_STORE]).toBeDefined();
      expect(MAPS[MapId.SHELLY_ISLAND_DALRING_HUT]).toBeDefined();
      expect(MAPS[MapId.MISTY_JUNGLE_TREEHOUSE]).toBeDefined();
      expect(MAPS[MapId.SNOWMAN_KINGDOM_ICE_PALACE]).toBeDefined();
      expect(MAPS[MapId.UNDERWATER_KINGDOM_CORAL_PALACE]).toBeDefined();
    });

    it('should have required properties for each map', () => {
      Object.values(MAPS).forEach(map => {
        expect(map.id).toBeDefined();
        expect(map.name).toBeDefined();
        expect(map.displayName).toBeDefined();
        expect(map.width).toBeGreaterThan(0);
        expect(map.height).toBeGreaterThan(0);
        expect(map.tileSize).toBe(32);
        expect(map.groundTileIndex).toBeDefined();
        expect(map.obstacles).toBeInstanceOf(Array);
        expect(map.spawnPoints).toBeInstanceOf(Array);
        expect(map.transitionZones).toBeInstanceOf(Array);
        expect(typeof map.unlocked).toBe('boolean');
      });
    });

    it('should have at least one spawn point per map', () => {
      Object.values(MAPS).forEach(map => {
        expect(map.spawnPoints.length).toBeGreaterThan(0);
      });
    });

    it('should have a DEFAULT spawn point on each map', () => {
      Object.values(MAPS).forEach(map => {
        const defaultSpawn = map.spawnPoints.find(sp => sp.id === SpawnPointId.DEFAULT);
        expect(defaultSpawn).toBeDefined();
      });
    });
  });

  describe('VILLAGE Map', () => {
    const village = MAPS[MapId.VILLAGE];

    it('should be 30x30 tiles', () => {
      expect(village.width).toBe(30);
      expect(village.height).toBe(30);
    });

    it('should be unlocked by default', () => {
      expect(village.unlocked).toBe(true);
    });

    it('should have farmable area', () => {
      expect(village.farmableAreas).toBeDefined();
      expect(village.farmableAreas!.length).toBeGreaterThan(0);
    });

    it('should have shipping bin', () => {
      expect(village.specialObjects).toBeDefined();
      const shippingBin = village.specialObjects!.find(obj => obj.type === 'shipping_bin');
      expect(shippingBin).toBeDefined();
    });

    it('should have transitions to NEXDO_CITY and MINE', () => {
      const cityTransition = village.transitionZones.find(tz => tz.targetMapId === MapId.NEXDO_CITY);
      const mineTransition = village.transitionZones.find(tz => tz.targetMapId === MapId.MINE);

      expect(cityTransition).toBeDefined();
      expect(mineTransition).toBeDefined();
    });

    it('should have WALK transition to city and DOOR transition to mine', () => {
      const cityTransition = village.transitionZones.find(tz => tz.targetMapId === MapId.NEXDO_CITY);
      const mineTransition = village.transitionZones.find(tz => tz.targetMapId === MapId.MINE);

      expect(cityTransition?.type).toBe(TransitionType.WALK);
      expect(mineTransition?.type).toBe(TransitionType.DOOR);
      expect(mineTransition?.label).toBeDefined();
    });

    it('should have border obstacles', () => {
      const borderObstacle = village.obstacles.find(obs => obs.type === 'border');
      expect(borderObstacle).toBeDefined();
    });
  });

  describe('NEXDO_CITY Map', () => {
    const city = MAPS[MapId.NEXDO_CITY];

    it('should be 50x50 tiles (large city)', () => {
      expect(city.width).toBe(50);
      expect(city.height).toBe(50);
    });

    it('should use city pavement ground tile (tile 2)', () => {
      expect(city.groundTileIndex).toBe(2);
    });

    it('should have music defined', () => {
      expect(city.music).toBe('city_theme');
    });

    it('should connect to VILLAGE and SHELLY_ISLAND', () => {
      const villageTransition = city.transitionZones.find(tz => tz.targetMapId === MapId.VILLAGE);
      const islandTransition = city.transitionZones.find(tz => tz.targetMapId === MapId.SHELLY_ISLAND);

      expect(villageTransition).toBeDefined();
      expect(islandTransition).toBeDefined();
    });

    it('should have spawn point for players coming from village', () => {
      const fromVillageSpawn = city.spawnPoints.find(sp => sp.id === SpawnPointId.FROM_VILLAGE);
      expect(fromVillageSpawn).toBeDefined();
    });

    it('should have multiple spawn points for different areas', () => {
      expect(city.spawnPoints.length).toBeGreaterThanOrEqual(3);
      expect(city.spawnPoints.find(sp => sp.id === SpawnPointId.NORTH)).toBeDefined();
      expect(city.spawnPoints.find(sp => sp.id === SpawnPointId.SOUTH)).toBeDefined();
    });

    it('should have NPC special objects', () => {
      const npcs = city.specialObjects?.filter(obj => obj.type === 'npc') || [];
      expect(npcs.length).toBeGreaterThanOrEqual(3); // Catbbi, MyngMyng, Samhani
    });

    it('should connect to General Store interior', () => {
      const storeTransition = city.transitionZones.find(
        tz => tz.targetMapId === MapId.NEXDO_CITY_GENERAL_STORE
      );
      expect(storeTransition).toBeDefined();
      expect(storeTransition?.type).toBe(TransitionType.DOOR);
    });
  });

  describe('Map Transitions', () => {
    it('should have bidirectional transitions between connected maps', () => {
      // VILLAGE <-> NEXDO_CITY
      const villageToCity = MAPS[MapId.VILLAGE].transitionZones.find(
        tz => tz.targetMapId === MapId.NEXDO_CITY
      );
      const cityToVillage = MAPS[MapId.NEXDO_CITY].transitionZones.find(
        tz => tz.targetMapId === MapId.VILLAGE
      );

      expect(villageToCity).toBeDefined();
      expect(cityToVillage).toBeDefined();
    });

    it('should have valid target spawn points in transitions', () => {
      Object.values(MAPS).forEach(map => {
        map.transitionZones.forEach(tz => {
          const targetMap = MAPS[tz.targetMapId];
          expect(targetMap).toBeDefined();

          const targetSpawn = targetMap.spawnPoints.find(sp => sp.id === tz.targetSpawnId);
          expect(targetSpawn).toBeDefined();
        });
      });
    });

    it('should have transition zones with valid dimensions', () => {
      Object.values(MAPS).forEach(map => {
        map.transitionZones.forEach(tz => {
          expect(tz.width).toBeGreaterThan(0);
          expect(tz.height).toBeGreaterThan(0);
          expect(tz.x).toBeGreaterThanOrEqual(0);
          expect(tz.y).toBeGreaterThanOrEqual(0);
        });
      });
    });
  });

  describe('Helper Functions', () => {
    describe('getMapData', () => {
      it('should return map data for valid ID', () => {
        const village = getMapData(MapId.VILLAGE);
        expect(village).toBeDefined();
        expect(village?.id).toBe(MapId.VILLAGE);
      });

      it('should return undefined for invalid ID', () => {
        const invalid = getMapData('invalid' as MapId);
        expect(invalid).toBeUndefined();
      });
    });

    describe('getMapSpawnPoint', () => {
      it('should return spawn point for valid map and spawn ID', () => {
        const spawn = getMapSpawnPoint(MapId.VILLAGE, SpawnPointId.DEFAULT);
        expect(spawn).toBeDefined();
        expect(spawn?.id).toBe(SpawnPointId.DEFAULT);
      });

      it('should return undefined for non-existent spawn point', () => {
        const spawn = getMapSpawnPoint(MapId.VILLAGE, 'invalid' as SpawnPointId);
        expect(spawn).toBeUndefined();
      });

      it('should return undefined for invalid map', () => {
        const spawn = getMapSpawnPoint('invalid' as MapId, SpawnPointId.DEFAULT);
        expect(spawn).toBeUndefined();
      });
    });

    describe('isMapUnlocked', () => {
      it('should return true for unlocked maps', () => {
        expect(isMapUnlocked(MapId.VILLAGE)).toBe(true);
        expect(isMapUnlocked(MapId.NEXDO_CITY)).toBe(true);
      });

      it('should return false for invalid map', () => {
        expect(isMapUnlocked('invalid' as MapId)).toBe(false);
      });
    });

    describe('getAllUnlockedMaps', () => {
      it('should return all unlocked maps', () => {
        const unlocked = getAllUnlockedMaps();
        expect(unlocked.length).toBe(9); // 9 maps unlocked by default (4 main + 5 interiors, 3 locked: Misty Jungle, Snowman Kingdom, Underwater Kingdom)
        expect(unlocked.every(map => map.unlocked)).toBe(true);
      });

      it('should return only unlocked maps when some are locked', () => {
        // Temporarily lock a map
        const originalUnlocked = MAPS[MapId.MINE].unlocked;
        MAPS[MapId.MINE].unlocked = false;

        const unlocked = getAllUnlockedMaps();
        expect(unlocked.length).toBe(8);
        expect(unlocked.find(map => map.id === MapId.MINE)).toBeUndefined();

        // Restore original state
        MAPS[MapId.MINE].unlocked = originalUnlocked;
      });
    });

    describe('getAllMapIds', () => {
      it('should return all map IDs', () => {
        const mapIds = getAllMapIds();
        expect(mapIds.length).toBe(12);
        expect(mapIds).toContain(MapId.VILLAGE);
        expect(mapIds).toContain(MapId.NEXDO_CITY);
        expect(mapIds).toContain(MapId.MINE);
        expect(mapIds).toContain(MapId.NEXDO_CITY_GENERAL_STORE);
        expect(mapIds).toContain(MapId.SHELLY_ISLAND_DALRING_HUT);
      });
    });
  });

  describe('Farmable Areas', () => {
    it('should have farmable areas in VILLAGE', () => {
      const village = MAPS[MapId.VILLAGE];
      expect(village.farmableAreas).toBeDefined();
      expect(village.farmableAreas!.length).toBeGreaterThan(0);

      const area = village.farmableAreas![0];
      expect(area.startX).toBeDefined();
      expect(area.startY).toBeDefined();
      expect(area.width).toBeGreaterThan(0);
      expect(area.height).toBeGreaterThan(0);
    });

    it('should have farmable areas in SHELLY_ISLAND', () => {
      const island = MAPS[MapId.SHELLY_ISLAND];
      expect(island.farmableAreas).toBeDefined();
      expect(island.farmableAreas!.length).toBeGreaterThan(0);
    });

    it('should have farmable areas in SNOWMAN_KINGDOM', () => {
      const snowman = MAPS[MapId.SNOWMAN_KINGDOM];
      expect(snowman.farmableAreas).toBeDefined();
      expect(snowman.farmableAreas!.length).toBeGreaterThan(0);
    });

    it('should not have farmable areas in NEXDO_CITY', () => {
      const city = MAPS[MapId.NEXDO_CITY];
      expect(city.farmableAreas).toBeUndefined();
    });
  });

  describe('Special Objects', () => {
    it('should have shipping bins in maps with farmable areas', () => {
      const mapsWithFarms = [MapId.VILLAGE, MapId.SHELLY_ISLAND, MapId.SNOWMAN_KINGDOM];

      mapsWithFarms.forEach(mapId => {
        const map = MAPS[mapId];
        expect(map.specialObjects).toBeDefined();

        const shippingBin = map.specialObjects!.find(obj => obj.type === 'shipping_bin');
        expect(shippingBin).toBeDefined();
      });
    });

    it('should have valid coordinates for special objects', () => {
      Object.values(MAPS).forEach(map => {
        map.specialObjects?.forEach(obj => {
          expect(obj.x).toBeGreaterThanOrEqual(0);
          expect(obj.y).toBeGreaterThanOrEqual(0);
          expect(obj.x).toBeLessThan(map.width);
          expect(obj.y).toBeLessThan(map.height);
        });
      });
    });
  });

  describe('Spawn Point Directions', () => {
    it('should have optional direction property on spawn points', () => {
      const village = MAPS[MapId.VILLAGE];
      const defaultSpawn = village.spawnPoints.find(sp => sp.id === SpawnPointId.DEFAULT);

      expect(defaultSpawn?.direction).toBe('down');
    });

    it('should have valid directions when specified', () => {
      const validDirections = ['up', 'down', 'left', 'right'];

      Object.values(MAPS).forEach(map => {
        map.spawnPoints.forEach(spawn => {
          if (spawn.direction) {
            expect(validDirections).toContain(spawn.direction);
          }
        });
      });
    });
  });

  describe('Enhanced Region Maps', () => {
    describe('SHELLY_ISLAND', () => {
      const island = MAPS[MapId.SHELLY_ISLAND];

      it('should be 40x35 tiles', () => {
        expect(island.width).toBe(40);
        expect(island.height).toBe(35);
      });

      it('should use sand ground tile (tile 4)', () => {
        expect(island.groundTileIndex).toBe(4);
      });

      it('should have ocean ambience', () => {
        expect(island.ambience).toBe('ocean_waves');
      });

      it('should connect to Dalring\'s Hut interior', () => {
        const hutTransition = island.transitionZones.find(
          tz => tz.targetMapId === MapId.SHELLY_ISLAND_DALRING_HUT
        );
        expect(hutTransition).toBeDefined();
        expect(hutTransition?.type).toBe(TransitionType.DOOR);
      });

      it('should have Dalring NPC', () => {
        const dalring = island.specialObjects?.find(obj => obj.id === 'dalring');
        expect(dalring).toBeDefined();
      });
    });

    describe('MISTY_JUNGLE', () => {
      const jungle = MAPS[MapId.MISTY_JUNGLE];

      it('should be 45x45 tiles', () => {
        expect(jungle.width).toBe(45);
        expect(jungle.height).toBe(45);
      });

      it('should have jungle ambience', () => {
        expect(jungle.ambience).toBe('jungle_ambient');
      });

      it('should connect to treehouse interior', () => {
        const treehouseTransition = jungle.transitionZones.find(
          tz => tz.targetMapId === MapId.MISTY_JUNGLE_TREEHOUSE
        );
        expect(treehouseTransition).toBeDefined();
      });

      it('should have Hantatpung NPC', () => {
        const hantatpung = jungle.specialObjects?.find(obj => obj.id === 'hantatpung');
        expect(hantatpung).toBeDefined();
      });
    });

    describe('SNOWMAN_KINGDOM', () => {
      const snowman = MAPS[MapId.SNOWMAN_KINGDOM];

      it('should be 45x40 tiles', () => {
        expect(snowman.width).toBe(45);
        expect(snowman.height).toBe(40);
      });

      it('should use snow ground tile (tile 9)', () => {
        expect(snowman.groundTileIndex).toBe(9);
      });

      it('should have winter ambience', () => {
        expect(snowman.ambience).toBe('winter_wind');
      });

      it('should connect to Ice Palace interior', () => {
        const palaceTransition = snowman.transitionZones.find(
          tz => tz.targetMapId === MapId.SNOWMAN_KINGDOM_ICE_PALACE
        );
        expect(palaceTransition).toBeDefined();
      });

      it('should have Woonbaby NPC', () => {
        const woonbaby = snowman.specialObjects?.find(obj => obj.id === 'woonbaby');
        expect(woonbaby).toBeDefined();
      });
    });

    describe('UNDERWATER_KINGDOM', () => {
      const underwater = MAPS[MapId.UNDERWATER_KINGDOM];

      it('should be 40x40 tiles', () => {
        expect(underwater.width).toBe(40);
        expect(underwater.height).toBe(40);
      });

      it('should use underwater sand ground tile (tile 14)', () => {
        expect(underwater.groundTileIndex).toBe(14);
      });

      it('should connect to Coral Palace interior', () => {
        const palaceTransition = underwater.transitionZones.find(
          tz => tz.targetMapId === MapId.UNDERWATER_KINGDOM_CORAL_PALACE
        );
        expect(palaceTransition).toBeDefined();
      });

      it('should have Mer-King and Mer-Queen NPCs', () => {
        const merking = underwater.specialObjects?.find(obj => obj.id === 'merking');
        const merqueen = underwater.specialObjects?.find(obj => obj.id === 'merqueen');
        expect(merking).toBeDefined();
        expect(merqueen).toBeDefined();
      });
    });
  });

  describe('Interior Maps', () => {
    const interiorMaps = [
      MapId.NEXDO_CITY_GENERAL_STORE,
      MapId.SHELLY_ISLAND_DALRING_HUT,
      MapId.MISTY_JUNGLE_TREEHOUSE,
      MapId.SNOWMAN_KINGDOM_ICE_PALACE,
      MapId.UNDERWATER_KINGDOM_CORAL_PALACE,
    ];

    it('should all be 10x10 tiles', () => {
      interiorMaps.forEach(mapId => {
        const map = MAPS[mapId];
        expect(map.width).toBe(10);
        expect(map.height).toBe(10);
      });
    });

    it('should all have a DEFAULT spawn point', () => {
      interiorMaps.forEach(mapId => {
        const map = MAPS[mapId];
        const defaultSpawn = map.spawnPoints.find(sp => sp.id === SpawnPointId.DEFAULT);
        expect(defaultSpawn).toBeDefined();
      });
    });

    it('should all have an exit door transition', () => {
      interiorMaps.forEach(mapId => {
        const map = MAPS[mapId];
        expect(map.transitionZones.length).toBeGreaterThan(0);

        // Should have at least one exit
        const exitTransition = map.transitionZones.find(tz =>
          tz.label?.toLowerCase().includes('exit')
        );
        expect(exitTransition).toBeDefined();
      });
    });

    describe('General Store', () => {
      const store = MAPS[MapId.NEXDO_CITY_GENERAL_STORE];

      it('should use wood floor (tile 15)', () => {
        expect(store.groundTileIndex).toBe(15);
      });

      it('should exit to Nexdo City', () => {
        const exit = store.transitionZones.find(tz => tz.targetMapId === MapId.NEXDO_CITY);
        expect(exit).toBeDefined();
      });

      it('should have shopkeeper NPC', () => {
        const shopkeeper = store.specialObjects?.find(obj => obj.id === 'shopkeeper');
        expect(shopkeeper).toBeDefined();
      });
    });

    describe('Dalring\'s Hut', () => {
      const hut = MAPS[MapId.SHELLY_ISLAND_DALRING_HUT];

      it('should use sand floor (tile 4)', () => {
        expect(hut.groundTileIndex).toBe(4);
      });

      it('should exit to Shelly Island', () => {
        const exit = hut.transitionZones.find(tz => tz.targetMapId === MapId.SHELLY_ISLAND);
        expect(exit).toBeDefined();
      });

      it('should have Dalring NPC', () => {
        const dalring = hut.specialObjects?.find(obj => obj.id === 'dalring');
        expect(dalring).toBeDefined();
      });
    });

    describe('Hantatpung\'s Treehouse', () => {
      const treehouse = MAPS[MapId.MISTY_JUNGLE_TREEHOUSE];

      it('should use wood floor (tile 15)', () => {
        expect(treehouse.groundTileIndex).toBe(15);
      });

      it('should exit to Misty Jungle', () => {
        const exit = treehouse.transitionZones.find(tz => tz.targetMapId === MapId.MISTY_JUNGLE);
        expect(exit).toBeDefined();
      });

      it('should have Hantatpung NPC', () => {
        const hantatpung = treehouse.specialObjects?.find(obj => obj.id === 'hantatpung');
        expect(hantatpung).toBeDefined();
      });
    });

    describe('Ice Palace', () => {
      const palace = MAPS[MapId.SNOWMAN_KINGDOM_ICE_PALACE];

      it('should use ice floor (tile 10)', () => {
        expect(palace.groundTileIndex).toBe(10);
      });

      it('should exit to Snowman Kingdom', () => {
        const exit = palace.transitionZones.find(tz => tz.targetMapId === MapId.SNOWMAN_KINGDOM);
        expect(exit).toBeDefined();
      });

      it('should have Woonbaby NPC', () => {
        const woonbaby = palace.specialObjects?.find(obj => obj.id === 'woonbaby');
        expect(woonbaby).toBeDefined();
      });

      it('should have Heart Shrine sign', () => {
        const shrineSign = palace.specialObjects?.find(obj =>
          obj.type === 'sign' && obj.data?.text?.includes('Heart Shrine')
        );
        expect(shrineSign).toBeDefined();
      });
    });

    describe('Coral Palace', () => {
      const palace = MAPS[MapId.UNDERWATER_KINGDOM_CORAL_PALACE];

      it('should use underwater sand floor (tile 14)', () => {
        expect(palace.groundTileIndex).toBe(14);
      });

      it('should exit to Underwater Kingdom', () => {
        const exit = palace.transitionZones.find(tz => tz.targetMapId === MapId.UNDERWATER_KINGDOM);
        expect(exit).toBeDefined();
      });

      it('should have Mer-King and Mer-Queen NPCs', () => {
        const merking = palace.specialObjects?.find(obj => obj.id === 'merking');
        const merqueen = palace.specialObjects?.find(obj => obj.id === 'merqueen');
        expect(merking).toBeDefined();
        expect(merqueen).toBeDefined();
      });
    });
  });

  describe('Region-Specific Ground Tiles', () => {
    it('should use grass (0) for village and mine', () => {
      expect(MAPS[MapId.VILLAGE].groundTileIndex).toBe(0);
      expect(MAPS[MapId.MINE].groundTileIndex).toBe(0);
      expect(MAPS[MapId.MISTY_JUNGLE].groundTileIndex).toBe(0);
    });

    it('should use city pavement (2) for Nexdo City', () => {
      expect(MAPS[MapId.NEXDO_CITY].groundTileIndex).toBe(2);
    });

    it('should use sand (4) for Shelly Island', () => {
      expect(MAPS[MapId.SHELLY_ISLAND].groundTileIndex).toBe(4);
    });

    it('should use snow (9) for Snowman Kingdom', () => {
      expect(MAPS[MapId.SNOWMAN_KINGDOM].groundTileIndex).toBe(9);
    });

    it('should use underwater sand (14) for Underwater Kingdom', () => {
      expect(MAPS[MapId.UNDERWATER_KINGDOM].groundTileIndex).toBe(14);
    });
  });
});
