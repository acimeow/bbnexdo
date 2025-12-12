import { describe, it, expect } from 'vitest';
import {
  FISHING_SPOTS,
  FISHING_SPOT_IDS,
  FishingSpotType,
  getFishingSpot,
  getFishingSpotsInMap,
  getFishingSpotsByType,
  getFishingSpotAtPosition,
  getNearbyFishingSpot,
  getFishAtSpot,
  spotHasLegendary,
} from '../../data/fishingSpots';
import { FISH_IDS } from '../../data/fish';
import { MapId } from '../../data/maps';

describe('Fishing Spots Data', () => {
  describe('FISHING_SPOTS constant', () => {
    it('should have all fishing spots defined', () => {
      const spotIds = Object.values(FISHING_SPOT_IDS);
      expect(Object.keys(FISHING_SPOTS).length).toBe(spotIds.length);
    });

    it('should have all FISHING_SPOT_IDS as keys', () => {
      const spotIds = Object.values(FISHING_SPOT_IDS);
      spotIds.forEach(id => {
        expect(FISHING_SPOTS[id]).toBeDefined();
        expect(FISHING_SPOTS[id].id).toBe(id);
      });
    });

    it('should have valid data for each spot', () => {
      Object.values(FISHING_SPOTS).forEach(spot => {
        expect(spot.id).toBeTruthy();
        expect(spot.name).toBeTruthy();
        expect(spot.mapId).toBeTruthy();
        expect(Object.values(FishingSpotType)).toContain(spot.type);
        expect(spot.x).toBeGreaterThanOrEqual(0);
        expect(spot.y).toBeGreaterThanOrEqual(0);
        expect(spot.width).toBeGreaterThan(0);
        expect(spot.height).toBeGreaterThan(0);
        expect(spot.fishPool.length).toBeGreaterThan(0);
        expect(spot.biteTimeMin).toBeGreaterThan(0);
        expect(spot.biteTimeMax).toBeGreaterThan(spot.biteTimeMin);
      });
    });
  });

  describe('Village fishing spots', () => {
    it('should have 3 fishing spots in Village', () => {
      const villageSpots = getFishingSpotsInMap(MapId.VILLAGE);
      expect(villageSpots.length).toBe(3);
    });

    it('should have river spots', () => {
      const northRiver = FISHING_SPOTS[FISHING_SPOT_IDS.VILLAGE_RIVER_NORTH];
      const southRiver = FISHING_SPOTS[FISHING_SPOT_IDS.VILLAGE_RIVER_SOUTH];

      expect(northRiver.type).toBe(FishingSpotType.RIVER);
      expect(southRiver.type).toBe(FishingSpotType.RIVER);
    });

    it('should have pond spot', () => {
      const pond = FISHING_SPOTS[FISHING_SPOT_IDS.VILLAGE_POND];
      expect(pond.type).toBe(FishingSpotType.POND);
    });

    it('should have legend fish only at north river', () => {
      const northRiver = FISHING_SPOTS[FISHING_SPOT_IDS.VILLAGE_RIVER_NORTH];
      expect(northRiver.exclusiveFish).toContain(FISH_IDS.LEGEND_FISH);
      expect(spotHasLegendary(FISHING_SPOT_IDS.VILLAGE_RIVER_NORTH)).toBe(true);
      expect(spotHasLegendary(FISHING_SPOT_IDS.VILLAGE_RIVER_SOUTH)).toBe(false);
    });
  });

  describe('Shelly Island fishing spots', () => {
    it('should have 5 fishing spots on Shelly Island', () => {
      const shellySpots = getFishingSpotsInMap(MapId.SHELLY_ISLAND);
      expect(shellySpots.length).toBe(5);
    });

    it('should have beach spots', () => {
      const westBeach = FISHING_SPOTS[FISHING_SPOT_IDS.SHELLY_BEACH_WEST];
      const eastBeach = FISHING_SPOTS[FISHING_SPOT_IDS.SHELLY_BEACH_EAST];

      expect(westBeach.type).toBe(FishingSpotType.BEACH);
      expect(eastBeach.type).toBe(FishingSpotType.BEACH);
    });

    it('should have pier with Ocean King', () => {
      const pier = FISHING_SPOTS[FISHING_SPOT_IDS.SHELLY_PIER];
      expect(pier.type).toBe(FishingSpotType.PIER);
      expect(pier.exclusiveFish).toContain(FISH_IDS.OCEAN_KING);
    });

    it('should have tide pool spot', () => {
      const tidePool = FISHING_SPOTS[FISHING_SPOT_IDS.SHELLY_TIDE_POOL];
      expect(tidePool.type).toBe(FishingSpotType.TIDE_POOL);
    });
  });

  describe('Snowman Kingdom fishing spots', () => {
    it('should have 2 fishing spots in Snowman Kingdom', () => {
      const snowmanSpots = getFishingSpotsInMap(MapId.SNOWMAN_KINGDOM);
      expect(snowmanSpots.length).toBe(2);
    });

    it('should have frozen lake spots', () => {
      const frozenLake = FISHING_SPOTS[FISHING_SPOT_IDS.SNOWMAN_FROZEN_LAKE];
      const iceHole = FISHING_SPOTS[FISHING_SPOT_IDS.SNOWMAN_ICE_HOLE];

      expect(frozenLake.type).toBe(FishingSpotType.FROZEN_LAKE);
      expect(iceHole.type).toBe(FishingSpotType.FROZEN_LAKE);
    });

    it('should have Ice Legend at ancient ice hole', () => {
      const iceHole = FISHING_SPOTS[FISHING_SPOT_IDS.SNOWMAN_ICE_HOLE];
      expect(iceHole.exclusiveFish).toContain(FISH_IDS.ICE_LEGEND);
    });
  });

  describe('Underwater Kingdom fishing spots', () => {
    it('should have 3 fishing spots in Underwater Kingdom', () => {
      const underwaterSpots = getFishingSpotsInMap(MapId.UNDERWATER_KINGDOM);
      expect(underwaterSpots.length).toBe(3);
    });

    it('should have deep sea spots', () => {
      const coralReef = FISHING_SPOTS[FISHING_SPOT_IDS.UNDERWATER_CORAL_REEF];
      const deepTrench = FISHING_SPOTS[FISHING_SPOT_IDS.UNDERWATER_DEEP_TRENCH];

      expect(coralReef.type).toBe(FishingSpotType.DEEP_SEA);
      expect(deepTrench.type).toBe(FishingSpotType.DEEP_SEA);
    });
  });

  describe('Nexdo City fishing spots', () => {
    it('should have 1 fishing spot in Nexdo City', () => {
      const citySpots = getFishingSpotsInMap(MapId.NEXDO_CITY);
      expect(citySpots.length).toBe(1);
    });

    it('should have canal spot', () => {
      const canal = FISHING_SPOTS[FISHING_SPOT_IDS.CITY_CANAL];
      expect(canal.type).toBe(FishingSpotType.RIVER);
      expect(canal.mapId).toBe(MapId.NEXDO_CITY);
    });
  });
});

describe('Fishing Spots Helper Functions', () => {
  describe('getFishingSpot', () => {
    it('should return spot data for valid ID', () => {
      const spot = getFishingSpot(FISHING_SPOT_IDS.VILLAGE_RIVER_NORTH);
      expect(spot).toBeDefined();
      expect(spot?.id).toBe(FISHING_SPOT_IDS.VILLAGE_RIVER_NORTH);
    });

    it('should return undefined for invalid ID', () => {
      const spot = getFishingSpot('invalid_spot');
      expect(spot).toBeUndefined();
    });
  });

  describe('getFishingSpotsInMap', () => {
    it('should return all spots for a map', () => {
      const villageSpots = getFishingSpotsInMap(MapId.VILLAGE);
      expect(villageSpots.length).toBe(3);
      villageSpots.forEach(spot => {
        expect(spot.mapId).toBe(MapId.VILLAGE);
      });
    });

    it('should return empty array for map with no spots', () => {
      const mineSpots = getFishingSpotsInMap(MapId.MINE);
      expect(mineSpots.length).toBe(0);
    });
  });

  describe('getFishingSpotsByType', () => {
    it('should return all river spots', () => {
      const riverSpots = getFishingSpotsByType(FishingSpotType.RIVER);
      expect(riverSpots.length).toBeGreaterThan(0);
      riverSpots.forEach(spot => {
        expect(spot.type).toBe(FishingSpotType.RIVER);
      });
    });

    it('should return all beach spots', () => {
      const beachSpots = getFishingSpotsByType(FishingSpotType.BEACH);
      expect(beachSpots.length).toBe(2);
    });

    it('should return all frozen lake spots', () => {
      const frozenSpots = getFishingSpotsByType(FishingSpotType.FROZEN_LAKE);
      expect(frozenSpots.length).toBe(2);
    });
  });

  describe('getFishingSpotAtPosition', () => {
    it('should return spot when position is within bounds', () => {
      const northRiver = FISHING_SPOTS[FISHING_SPOT_IDS.VILLAGE_RIVER_NORTH];
      const spot = getFishingSpotAtPosition(
        MapId.VILLAGE,
        northRiver.x + 1,
        northRiver.y + 1
      );
      expect(spot).toBeDefined();
      expect(spot?.id).toBe(FISHING_SPOT_IDS.VILLAGE_RIVER_NORTH);
    });

    it('should return undefined when position is outside bounds', () => {
      const spot = getFishingSpotAtPosition(MapId.VILLAGE, 100, 100);
      expect(spot).toBeUndefined();
    });

    it('should return undefined for wrong map', () => {
      const northRiver = FISHING_SPOTS[FISHING_SPOT_IDS.VILLAGE_RIVER_NORTH];
      const spot = getFishingSpotAtPosition(
        MapId.SHELLY_ISLAND,
        northRiver.x,
        northRiver.y
      );
      expect(spot).toBeUndefined();
    });
  });

  describe('getNearbyFishingSpot', () => {
    it('should return spot when position is adjacent', () => {
      const northRiver = FISHING_SPOTS[FISHING_SPOT_IDS.VILLAGE_RIVER_NORTH];

      // One tile to the right of the spot
      const spot = getNearbyFishingSpot(
        MapId.VILLAGE,
        northRiver.x + northRiver.width,
        northRiver.y
      );
      expect(spot).toBeDefined();
    });

    it('should return undefined when too far', () => {
      const northRiver = FISHING_SPOTS[FISHING_SPOT_IDS.VILLAGE_RIVER_NORTH];

      // Too far away
      const spot = getNearbyFishingSpot(
        MapId.VILLAGE,
        northRiver.x + northRiver.width + 5,
        northRiver.y + northRiver.height + 5
      );
      expect(spot).toBeUndefined();
    });
  });

  describe('getFishAtSpot', () => {
    it('should return all fish including exclusive', () => {
      const fishAtNorthRiver = getFishAtSpot(FISHING_SPOT_IDS.VILLAGE_RIVER_NORTH);
      const northRiver = FISHING_SPOTS[FISHING_SPOT_IDS.VILLAGE_RIVER_NORTH];

      expect(fishAtNorthRiver.length).toBe(
        northRiver.fishPool.length + (northRiver.exclusiveFish?.length || 0)
      );
    });

    it('should include exclusive fish', () => {
      const fishAtNorthRiver = getFishAtSpot(FISHING_SPOT_IDS.VILLAGE_RIVER_NORTH);
      expect(fishAtNorthRiver).toContain(FISH_IDS.LEGEND_FISH);
    });

    it('should return fish pool for spots without exclusive', () => {
      const fishAtSouthRiver = getFishAtSpot(FISHING_SPOT_IDS.VILLAGE_RIVER_SOUTH);
      const southRiver = FISHING_SPOTS[FISHING_SPOT_IDS.VILLAGE_RIVER_SOUTH];

      expect(fishAtSouthRiver.length).toBe(southRiver.fishPool.length);
    });

    it('should return empty array for invalid spot', () => {
      const fish = getFishAtSpot('invalid_spot');
      expect(fish.length).toBe(0);
    });
  });

  describe('spotHasLegendary', () => {
    it('should return true for spots with legendary fish', () => {
      expect(spotHasLegendary(FISHING_SPOT_IDS.VILLAGE_RIVER_NORTH)).toBe(true);
      expect(spotHasLegendary(FISHING_SPOT_IDS.SHELLY_PIER)).toBe(true);
      expect(spotHasLegendary(FISHING_SPOT_IDS.SNOWMAN_ICE_HOLE)).toBe(true);
    });

    it('should return false for spots without legendary fish', () => {
      expect(spotHasLegendary(FISHING_SPOT_IDS.VILLAGE_RIVER_SOUTH)).toBe(false);
      expect(spotHasLegendary(FISHING_SPOT_IDS.VILLAGE_POND)).toBe(false);
      expect(spotHasLegendary(FISHING_SPOT_IDS.CITY_CANAL)).toBe(false);
    });

    it('should return false for invalid spot', () => {
      expect(spotHasLegendary('invalid_spot')).toBe(false);
    });
  });
});

describe('Bite Time Configuration', () => {
  it('should have faster bite times at easy spots', () => {
    const westBeach = FISHING_SPOTS[FISHING_SPOT_IDS.SHELLY_BEACH_WEST];
    const deepTrench = FISHING_SPOTS[FISHING_SPOT_IDS.UNDERWATER_DEEP_TRENCH];

    expect(westBeach.biteTimeMin).toBeLessThan(deepTrench.biteTimeMin);
    expect(westBeach.biteTimeMax).toBeLessThan(deepTrench.biteTimeMax);
  });

  it('should have longer bite times at legendary spots', () => {
    const iceHole = FISHING_SPOTS[FISHING_SPOT_IDS.SNOWMAN_ICE_HOLE];
    const frozenLake = FISHING_SPOTS[FISHING_SPOT_IDS.SNOWMAN_FROZEN_LAKE];

    expect(iceHole.biteTimeMin).toBeGreaterThanOrEqual(frozenLake.biteTimeMin);
  });
});
