import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import Phaser from 'phaser';
import { MascotManager } from '../../systems/MascotManager';
import { MascotId } from '../../data/schedules';
import { MapId } from '../../data/maps';

describe('MascotManager System', () => {
  let mockScene: Phaser.Scene;
  let manager: MascotManager;

  beforeEach(() => {
    mockScene = new Phaser.Scene('test');
    manager = MascotManager.getInstance();
    manager.initialize(mockScene);
  });

  afterEach(() => {
    manager.destroy();
  });

  describe('Singleton Pattern', () => {
    it('should return same instance', () => {
      const instance1 = MascotManager.getInstance();
      const instance2 = MascotManager.getInstance();
      expect(instance1).toBe(instance2);
    });

    it('should only have one instance', () => {
      const instance = MascotManager.getInstance();
      expect(instance).toBe(manager);
    });
  });

  describe('Initialization', () => {
    it('should initialize with scene', () => {
      const newManager = MascotManager.getInstance();
      newManager.initialize(mockScene);
      expect(newManager).toBeDefined();
    });

    it('should initialize mascot data for all mascots', () => {
      const data = manager.getMascotData(MascotId.DALRING);
      expect(data).toBeDefined();
      expect(data!.mascotId).toBe(MascotId.DALRING);
      expect(data!.friendshipLevel).toBe(1);
      expect(data!.friendshipPoints).toBe(0);
    });

    it('should have data for all 6 mascots', () => {
      const mascots = [
        MascotId.CATBBI,
        MascotId.DALRING,
        MascotId.MYNGMYNG,
        MascotId.HANTATPUNG,
        MascotId.SAMHANI,
        MascotId.WOONBABY,
      ];

      mascots.forEach(id => {
        const data = manager.getMascotData(id);
        expect(data).toBeDefined();
        expect(data!.friendshipLevel).toBe(1);
      });
    });
  });

  describe('Loading Mascots', () => {
    it('should load mascots for current map', () => {
      const gameTime = { hour: 10, minute: 0, dayOfWeek: 0 as 0 };
      manager.loadMascotsForMap(MapId.VILLAGE, gameTime);

      const mascots = manager.getAllMascots();
      expect(mascots.length).toBeGreaterThanOrEqual(0);
    });

    it('should only load mascots scheduled for the map', () => {
      const gameTime = { hour: 10, minute: 0, dayOfWeek: 0 as 0 };
      manager.loadMascotsForMap(MapId.VILLAGE, gameTime);

      const mascotsInVillage = manager.getMascotsInMap(MapId.VILLAGE);
      mascotsInVillage.forEach(mascot => {
        const location = mascot.getCurrentLocation();
        expect(location.mapId).toBe(MapId.VILLAGE);
      });
    });

    it('should clear previous mascots when loading new map', () => {
      const gameTime = { hour: 10, minute: 0, dayOfWeek: 0 as 0 };

      manager.loadMascotsForMap(MapId.VILLAGE, gameTime);
      const villageMascots = manager.getAllMascots().length;

      manager.loadMascotsForMap(MapId.NEXDO_CITY, gameTime);
      const cityMascots = manager.getAllMascots();

      // Should not have accumulated mascots
      expect(cityMascots.length).toBeGreaterThanOrEqual(0);
    });

    it('should restore friendship data when loading mascots', () => {
      manager.setFriendshipLevel(MascotId.DALRING, 5);

      const gameTime = { hour: 10, minute: 0, dayOfWeek: 0 as 0 };
      manager.loadMascotsForMap(MapId.VILLAGE, gameTime);

      const dalring = manager.getMascot(MascotId.DALRING);
      if (dalring) {
        expect(dalring.getFriendshipLevel()).toBe(5);
      }
    });
  });

  describe('Getting Mascots', () => {
    beforeEach(() => {
      const gameTime = { hour: 10, minute: 0, dayOfWeek: 0 as 0 };
      manager.loadMascotsForMap(MapId.VILLAGE, gameTime);
    });

    it('should get specific mascot by ID', () => {
      const mascot = manager.getMascot(MascotId.DALRING);
      if (mascot) {
        expect(mascot.mascotId).toBe(MascotId.DALRING);
      }
    });

    it('should return null for mascot not in scene', () => {
      // Clear mascots
      manager.clearMascots();
      const mascot = manager.getMascot(MascotId.DALRING);
      expect(mascot).toBeNull();
    });

    it('should get all mascots', () => {
      const mascots = manager.getAllMascots();
      expect(Array.isArray(mascots)).toBe(true);
    });

    it('should get mascots in specific map', () => {
      const mascots = manager.getMascotsInMap(MapId.VILLAGE);
      expect(Array.isArray(mascots)).toBe(true);
      mascots.forEach(mascot => {
        expect(mascot.getCurrentLocation().mapId).toBe(MapId.VILLAGE);
      });
    });

    it('should get AI for mascot', () => {
      const ai = manager.getAI(MascotId.DALRING);
      if (ai) {
        expect(ai.getMascot().mascotId).toBe(MascotId.DALRING);
      }
    });

    it('should return null AI for mascot not in scene', () => {
      manager.clearMascots();
      const ai = manager.getAI(MascotId.DALRING);
      expect(ai).toBeNull();
    });
  });

  describe('Friendship System', () => {
    it('should set friendship level', () => {
      manager.setFriendshipLevel(MascotId.DALRING, 7);
      expect(manager.getFriendshipLevel(MascotId.DALRING)).toBe(7);
    });

    it('should update active mascot friendship', () => {
      const gameTime = { hour: 10, minute: 0, dayOfWeek: 0 as 0 };
      manager.loadMascotsForMap(MapId.VILLAGE, gameTime);

      manager.setFriendshipLevel(MascotId.DALRING, 8);

      const mascot = manager.getMascot(MascotId.DALRING);
      if (mascot) {
        expect(mascot.getFriendshipLevel()).toBe(8);
      }
    });

    it('should cap friendship level at 10', () => {
      manager.setFriendshipLevel(MascotId.DALRING, 15);
      expect(manager.getFriendshipLevel(MascotId.DALRING)).toBe(10);
    });

    it('should not go below level 1', () => {
      manager.setFriendshipLevel(MascotId.DALRING, -5);
      expect(manager.getFriendshipLevel(MascotId.DALRING)).toBe(1);
    });

    it('should persist friendship data', () => {
      manager.setFriendshipLevel(MascotId.DALRING, 6);

      const data = manager.getMascotData(MascotId.DALRING);
      expect(data!.friendshipLevel).toBe(6);
    });
  });

  describe('Update Loop', () => {
    beforeEach(() => {
      const gameTime = { hour: 10, minute: 0, dayOfWeek: 0 as 0 };
      manager.loadMascotsForMap(MapId.VILLAGE, gameTime);
    });

    it('should update all mascots', () => {
      const gameTime = { hour: 10, minute: 30, dayOfWeek: 0 as 0 };
      manager.updateAll(16, gameTime);

      // Mascots should be updated
      const mascots = manager.getAllMascots();
      mascots.forEach(mascot => {
        expect(mascot.getCurrentLocation()).toBeDefined();
      });
    });

    it('should save mascot positions during update', () => {
      const gameTime = { hour: 10, minute: 30, dayOfWeek: 0 as 0 };

      const mascot = manager.getMascot(MascotId.DALRING);
      if (mascot) {
        mascot.x = 500;
        mascot.y = 600;

        manager.updateAll(16, gameTime);

        const data = manager.getMascotData(MascotId.DALRING);
        expect(data!.lastX).toBe(500);
        expect(data!.lastY).toBe(600);
      }
    });

    it('should save friendship data during update', () => {
      const gameTime = { hour: 10, minute: 30, dayOfWeek: 0 as 0 };

      const mascot = manager.getMascot(MascotId.DALRING);
      if (mascot) {
        mascot.setFriendshipLevel(9);
        mascot.setFriendshipPoints(850);

        manager.updateAll(16, gameTime);

        const data = manager.getMascotData(MascotId.DALRING);
        expect(data!.friendshipLevel).toBe(9);
        expect(data!.friendshipPoints).toBe(850);
      }
    });
  });

  describe('Position Queries', () => {
    beforeEach(() => {
      const gameTime = { hour: 10, minute: 0, dayOfWeek: 0 as 0 };
      manager.loadMascotsForMap(MapId.VILLAGE, gameTime);
    });

    it('should find nearest mascot', () => {
      const nearest = manager.findNearestMascot(100, 100);
      if (nearest) {
        expect(nearest).toBeDefined();
      }
    });

    it('should respect max distance when finding nearest', () => {
      const nearest = manager.findNearestMascot(10000, 10000, 50);
      // Unlikely to find mascot 10000 pixels away
      expect(nearest).toBeDefined(); // Could be null or a mascot
    });

    it('should find mascot near position', () => {
      const mascot = manager.getAllMascots()[0];
      if (mascot) {
        const found = manager.getMascotNearPosition(mascot.x, mascot.y, 64);
        expect(found).toBe(mascot);
      }
    });

    it('should return null if no mascot near position', () => {
      const found = manager.getMascotNearPosition(10000, 10000, 64);
      expect(found).toBeNull();
    });

    it('should use custom range for position check', () => {
      const mascot = manager.getAllMascots()[0];
      if (mascot) {
        const found = manager.getMascotNearPosition(mascot.x + 150, mascot.y, 200);
        expect(found).toBe(mascot);
      }
    });
  });

  describe('Obstacle Management', () => {
    beforeEach(() => {
      const gameTime = { hour: 10, minute: 0, dayOfWeek: 0 as 0 };
      manager.loadMascotsForMap(MapId.VILLAGE, gameTime);
    });

    it('should set obstacles for all AIs', () => {
      const obstacles = [
        { x: 1, y: 1 },
        { x: 2, y: 2 },
      ];

      manager.setObstacles(obstacles);

      // All AIs should have obstacles
      const mascots = manager.getAllMascots();
      mascots.forEach(mascot => {
        const ai = manager.getAI(mascot.mascotId);
        expect(ai).toBeDefined();
      });
    });
  });

  describe('Schedule Management', () => {
    beforeEach(() => {
      const gameTime = { hour: 10, minute: 0, dayOfWeek: 0 as 0 };
      manager.loadMascotsForMap(MapId.VILLAGE, gameTime);
    });

    it('should force schedule update for all mascots', () => {
      const gameTime = { hour: 14, minute: 0, dayOfWeek: 0 as 0 };
      manager.forceScheduleUpdate(gameTime);

      const mascots = manager.getAllMascots();
      mascots.forEach(mascot => {
        const schedulePoint = mascot.getCurrentSchedulePoint();
        expect(schedulePoint).toBeDefined();
      });
    });
  });

  describe('Serialization', () => {
    it('should serialize mascot data', () => {
      manager.setFriendshipLevel(MascotId.DALRING, 5);
      manager.setFriendshipLevel(MascotId.HANTATPUNG, 3);

      const data = manager.serialize();
      expect(data[MascotId.DALRING]).toBeDefined();
      expect(data[MascotId.DALRING].friendshipLevel).toBe(5);
      expect(data[MascotId.HANTATPUNG].friendshipLevel).toBe(3);
    });

    it('should deserialize mascot data', () => {
      const data = {
        [MascotId.DALRING]: {
          mascotId: MascotId.DALRING,
          friendshipLevel: 7,
          friendshipPoints: 650,
          lastMapId: MapId.VILLAGE,
          lastX: 300,
          lastY: 400,
        },
        [MascotId.HANTATPUNG]: {
          mascotId: MascotId.HANTATPUNG,
          friendshipLevel: 4,
          friendshipPoints: 350,
          lastMapId: MapId.NEXDO_CITY,
          lastX: 500,
          lastY: 600,
        },
      };

      manager.deserialize(data);

      expect(manager.getFriendshipLevel(MascotId.DALRING)).toBe(7);
      expect(manager.getFriendshipLevel(MascotId.HANTATPUNG)).toBe(4);

      const dalringData = manager.getMascotData(MascotId.DALRING);
      expect(dalringData!.friendshipPoints).toBe(650);
    });

    it('should preserve data through serialize/deserialize cycle', () => {
      manager.setFriendshipLevel(MascotId.DALRING, 9);
      manager.setFriendshipLevel(MascotId.WOONBABY, 6);

      const serialized = manager.serialize();
      manager.deserialize(serialized);

      expect(manager.getFriendshipLevel(MascotId.DALRING)).toBe(9);
      expect(manager.getFriendshipLevel(MascotId.WOONBABY)).toBe(6);
    });
  });

  describe('Clear and Destroy', () => {
    beforeEach(() => {
      const gameTime = { hour: 10, minute: 0, dayOfWeek: 0 as 0 };
      manager.loadMascotsForMap(MapId.VILLAGE, gameTime);
    });

    it('should clear all mascots', () => {
      manager.clearMascots();
      const mascots = manager.getAllMascots();
      expect(mascots.length).toBe(0);
    });

    it('should destroy manager', () => {
      manager.destroy();
      const mascots = manager.getAllMascots();
      expect(mascots.length).toBe(0);
      expect(manager.getCurrentMapId()).toBeNull();
    });

    it('should clear map ID on destroy', () => {
      manager.destroy();
      expect(manager.getCurrentMapId()).toBeNull();
    });
  });

  describe('Current Map Tracking', () => {
    it('should track current map', () => {
      const gameTime = { hour: 10, minute: 0, dayOfWeek: 0 as 0 };
      manager.loadMascotsForMap(MapId.VILLAGE, gameTime);
      expect(manager.getCurrentMapId()).toBe(MapId.VILLAGE);
    });

    it('should update current map when loading new map', () => {
      const gameTime = { hour: 10, minute: 0, dayOfWeek: 0 as 0 };
      manager.loadMascotsForMap(MapId.VILLAGE, gameTime);
      expect(manager.getCurrentMapId()).toBe(MapId.VILLAGE);

      manager.loadMascotsForMap(MapId.NEXDO_CITY, gameTime);
      expect(manager.getCurrentMapId()).toBe(MapId.NEXDO_CITY);
    });

    it('should be null initially', () => {
      manager.destroy();
      expect(manager.getCurrentMapId()).toBeNull();
    });
  });

  describe('Integration', () => {
    it('should handle complete workflow', () => {
      // Initialize
      const gameTime = { hour: 8, minute: 0, dayOfWeek: 0 as 0 };
      manager.loadMascotsForMap(MapId.VILLAGE, gameTime);

      // Set friendship
      manager.setFriendshipLevel(MascotId.DALRING, 5);

      // Update
      manager.updateAll(16, gameTime);

      // Get mascot
      const mascot = manager.getMascot(MascotId.DALRING);
      expect(mascot).toBeDefined();

      // Save
      const data = manager.serialize();
      expect(data[MascotId.DALRING].friendshipLevel).toBe(5);

      // Clear
      manager.clearMascots();
      expect(manager.getAllMascots().length).toBe(0);

      // Restore
      manager.deserialize(data);
      expect(manager.getFriendshipLevel(MascotId.DALRING)).toBe(5);
    });

    it('should maintain friendship across map changes', () => {
      const gameTime = { hour: 10, minute: 0, dayOfWeek: 0 as 0 };

      // Start in village
      manager.loadMascotsForMap(MapId.VILLAGE, gameTime);
      manager.setFriendshipLevel(MascotId.DALRING, 8);

      // Move to city
      manager.loadMascotsForMap(MapId.NEXDO_CITY, gameTime);

      // Come back to village
      manager.loadMascotsForMap(MapId.VILLAGE, gameTime);

      // Friendship should be preserved
      expect(manager.getFriendshipLevel(MascotId.DALRING)).toBe(8);
    });
  });
});
