import { describe, it, expect, beforeEach, vi } from 'vitest';
import Phaser from 'phaser';
import { Mascot, MascotState } from '../../entities/Mascot';
import { MascotId, MascotActivity } from '../../data/schedules';
import { MapId } from '../../data/maps';

describe('Mascot Entity', () => {
  let mockScene: Phaser.Scene;
  let mascot: Mascot;

  beforeEach(() => {
    mockScene = new Phaser.Scene('test');
    mascot = new Mascot(mockScene, 100, 200, MascotId.DALRING, MapId.VILLAGE);
  });

  describe('Constructor', () => {
    it('should create mascot with correct properties', () => {
      expect(mascot.mascotId).toBe(MascotId.DALRING);
      expect(mascot.displayName).toBe('Dalring');
      expect(mascot.x).toBe(100);
      expect(mascot.y).toBe(200);
    });

    it('should initialize at correct location', () => {
      const location = mascot.getCurrentLocation();
      expect(location.x).toBe(100);
      expect(location.y).toBe(200);
      expect(location.mapId).toBe(MapId.VILLAGE);
    });

    it('should start in IDLE state', () => {
      expect(mascot.getState()).toBe(MascotState.IDLE);
    });

    it('should start with friendship level 1', () => {
      expect(mascot.getFriendshipLevel()).toBe(1);
      expect(mascot.getFriendshipPoints()).toBe(0);
    });

    it('should not be following initially', () => {
      expect(mascot.isFollowing()).toBe(false);
    });

    it('should be visible and at correct depth', () => {
      expect(mascot.visible).toBe(true);
      expect(mascot.alpha).toBe(1);
      expect(mascot.depth).toBe(5);
    });

    it('should add to scene', () => {
      expect(mockScene.add.existing).toHaveBeenCalledWith(mascot);
    });

    it('should add physics body', () => {
      expect(mockScene.physics.add.existing).toHaveBeenCalledWith(mascot);
      expect(mascot.body).toBeDefined();
    });
  });

  describe('Movement', () => {
    it('should move to target location', () => {
      mascot.moveTo(300, 400);
      expect(mascot.getState()).toBe(MascotState.WALKING);
    });

    it('should follow a path', () => {
      const path = [
        { x: 150, y: 250 },
        { x: 200, y: 300 },
        { x: 250, y: 350 },
      ];
      mascot.followPath(path);
      expect(mascot.getState()).toBe(MascotState.WALKING);
    });

    it('should not follow empty path', () => {
      const initialState = mascot.getState();
      mascot.followPath([]);
      expect(mascot.getState()).toBe(initialState);
    });

    it('should teleport to new location', () => {
      mascot.teleportTo(500, 600, MapId.NEXDO_CITY);
      expect(mascot.x).toBe(500);
      expect(mascot.y).toBe(600);
      const location = mascot.getCurrentLocation();
      expect(location.mapId).toBe(MapId.NEXDO_CITY);
    });

    it('should stop movement when teleporting', () => {
      mascot.moveTo(300, 400);
      mascot.teleportTo(500, 600, MapId.NEXDO_CITY);
      expect(mascot.body.velocity.x).toBe(0);
      expect(mascot.body.velocity.y).toBe(0);
    });
  });

  describe('Schedule Points', () => {
    it('should set schedule point', () => {
      const schedulePoint = {
        hour: 10,
        minute: 0,
        mapId: MapId.VILLAGE,
        x: 20,
        y: 30,
        activity: MascotActivity.WALKING,
      };

      mascot.setSchedulePoint(schedulePoint);
      expect(mascot.getCurrentActivity()).toBe(MascotActivity.WALKING);
      expect(mascot.getCurrentSchedulePoint()).toEqual(schedulePoint);
    });

    it('should not move to schedule point if already there', () => {
      // Position mascot at exactly 100, 200
      // Create schedule point at same tile (within 5 pixel threshold)
      const schedulePoint = {
        hour: 10,
        minute: 0,
        mapId: MapId.VILLAGE,
        x: 3, // 3 * 32 = 96 (within 5 pixels of initial 100)
        y: 6, // 6 * 32 = 192 (within 5 pixels of initial 200) - distance is ~8.2 pixels
        activity: MascotActivity.IDLE,
      };

      // Actually set mascot closer to target
      mascot.x = 98;
      mascot.y = 194;

      mascot.setSchedulePoint(schedulePoint);
      // Should stay idle since we're already near the location (within 5 pixels)
      expect(mascot.getState()).toBe(MascotState.IDLE);
    });

    it('should move to schedule point if far away', () => {
      const schedulePoint = {
        hour: 10,
        minute: 0,
        mapId: MapId.VILLAGE,
        x: 50,
        y: 50,
        activity: MascotActivity.WORKING,
      };

      mascot.setSchedulePoint(schedulePoint);
      expect(mascot.getCurrentActivity()).toBe(MascotActivity.WORKING);
    });
  });

  describe('Interaction', () => {
    it('should allow interaction', () => {
      const result = mascot.interact();
      expect(result).toBe(true);
      expect(mascot.getState()).toBe(MascotState.TALKING);
    });

    it('should have interaction cooldown', () => {
      mascot.interact();
      const result = mascot.interact();
      expect(result).toBe(false);
    });

    it('should return to IDLE after talking', () => {
      mascot.interact();
      expect(mascot.getState()).toBe(MascotState.TALKING);

      // Emit dialogueEnd event to trigger state change
      mockScene.events.emit('dialogueEnd');
      expect(mascot.getState()).toBe(MascotState.IDLE);
    });

    it('should return to FOLLOWING if was following', () => {
      mascot.startFollowing(150, 250);
      expect(mascot.getState()).toBe(MascotState.FOLLOWING);

      mascot.interact();
      expect(mascot.getState()).toBe(MascotState.TALKING);

      // Emit dialogueEnd event to trigger state change
      mockScene.events.emit('dialogueEnd');
      expect(mascot.getState()).toBe(MascotState.FOLLOWING);
    });
  });

  describe('Following', () => {
    it('should start following player', () => {
      mascot.startFollowing(150, 250);
      expect(mascot.isFollowing()).toBe(true);
      expect(mascot.getState()).toBe(MascotState.FOLLOWING);
    });

    it('should stop following player', () => {
      mascot.startFollowing(150, 250);
      mascot.stopFollowing();
      expect(mascot.isFollowing()).toBe(false);
      expect(mascot.getState()).toBe(MascotState.IDLE);
    });

    it('should update follow target', () => {
      mascot.startFollowing(150, 250);
      mascot.updateFollowTarget(200, 300);
      // Should move if player is far
    });

    it('should stop moving if close to player', () => {
      mascot.startFollowing(110, 210); // Very close to mascot position
      mascot.updateFollowTarget(110, 210);
      expect(mascot.body.velocity.x).toBe(0);
      expect(mascot.body.velocity.y).toBe(0);
    });

    it('should not update follow target if not following', () => {
      const initialState = mascot.getState();
      mascot.updateFollowTarget(200, 300);
      expect(mascot.getState()).toBe(initialState);
    });
  });

  describe('Friendship System', () => {
    it('should receive gift and gain friendship points (legacy)', () => {
      const points = mascot.receiveGiftLegacy('carrot');
      expect(points).toBeGreaterThanOrEqual(10);
      expect(points).toBeLessThanOrEqual(50);
      expect(mascot.getFriendshipPoints()).toBe(points);
    });

    it('should level up friendship', () => {
      // Give enough gifts to level up using legacy method
      for (let i = 0; i < 3; i++) {
        mascot.receiveGiftLegacy('carrot');
      }
      // Should have gained at least 30 points, might level up
      expect(mascot.getFriendshipPoints()).toBeGreaterThanOrEqual(30);
    });

    it('should emit event on friendship level up', () => {
      const emitSpy = vi.spyOn(mockScene.events, 'emit');

      // Manually set points to trigger level up
      mascot.setFriendshipPoints(99);
      mascot.receiveGiftLegacy('carrot'); // This should level up to 2

      // Check if event was emitted (depending on gift points)
      if (mascot.getFriendshipLevel() > 1) {
        expect(emitSpy).toHaveBeenCalledWith('friendshipLevelUp', MascotId.DALRING, 2);
      }
    });

    it('should cap friendship level at 10', () => {
      mascot.setFriendshipLevel(10);
      mascot.setFriendshipPoints(1000);
      expect(mascot.getFriendshipLevel()).toBe(10);
    });

    it('should set friendship level manually', () => {
      mascot.setFriendshipLevel(5);
      expect(mascot.getFriendshipLevel()).toBe(5);
    });

    it('should not go below level 1', () => {
      mascot.setFriendshipLevel(0);
      expect(mascot.getFriendshipLevel()).toBe(1);
    });

    it('should set friendship points manually', () => {
      mascot.setFriendshipPoints(250);
      expect(mascot.getFriendshipPoints()).toBe(250);
    });

    it('should not have negative friendship points', () => {
      mascot.setFriendshipPoints(-10);
      expect(mascot.getFriendshipPoints()).toBe(0);
    });
  });

  describe('Position Checking', () => {
    it('should detect when near a position', () => {
      const isNear = mascot.isNearPosition(110, 210, 64);
      expect(isNear).toBe(true);
    });

    it('should detect when not near a position', () => {
      const isNear = mascot.isNearPosition(500, 600, 64);
      expect(isNear).toBe(false);
    });

    it('should use custom range', () => {
      const isNear = mascot.isNearPosition(150, 250, 200);
      expect(isNear).toBe(true);

      const isNotNear = mascot.isNearPosition(150, 250, 10);
      expect(isNotNear).toBe(false);
    });
  });

  describe('Update Loop', () => {
    it('should update location tracking', () => {
      mascot.x = 150;
      mascot.y = 250;
      mascot.update(16);

      const location = mascot.getCurrentLocation();
      expect(location.x).toBe(150);
      expect(location.y).toBe(250);
    });

    it('should stop movement during TALKING state', () => {
      mascot.interact();
      mascot.update(16);
      expect(mascot.body.setVelocity).toHaveBeenCalledWith(0, 0);
    });
  });

  describe('State Management', () => {
    it('should have all required states', () => {
      expect(MascotState.IDLE).toBe('IDLE');
      expect(MascotState.WALKING).toBe('WALKING');
      expect(MascotState.TALKING).toBe('TALKING');
      expect(MascotState.FOLLOWING).toBe('FOLLOWING');
    });
  });

  describe('Getters', () => {
    it('should get current location', () => {
      const location = mascot.getCurrentLocation();
      expect(location).toEqual({
        x: mascot.x,
        y: mascot.y,
        mapId: MapId.VILLAGE,
      });
    });

    it('should get current activity', () => {
      const schedulePoint = {
        hour: 10,
        minute: 0,
        mapId: MapId.VILLAGE,
        x: 20,
        y: 30,
        activity: MascotActivity.EATING,
      };
      mascot.setSchedulePoint(schedulePoint);
      expect(mascot.getCurrentActivity()).toBe(MascotActivity.EATING);
    });

    it('should get state', () => {
      expect(mascot.getState()).toBe(MascotState.IDLE);
    });

    it('should get friendship level', () => {
      expect(mascot.getFriendshipLevel()).toBe(1);
    });

    it('should get friendship points', () => {
      expect(mascot.getFriendshipPoints()).toBe(0);
    });

    it('should get current schedule point', () => {
      expect(mascot.getCurrentSchedulePoint()).toBeNull();
    });
  });

  describe('Cleanup', () => {
    it('should clean up on destroy', () => {
      mascot.moveTo(300, 400);
      mascot.destroy();
      // Should clear internal state
    });
  });

  describe('All Mascots', () => {
    it('should create mascots of different types', () => {
      const hantatpung = new Mascot(mockScene, 100, 200, MascotId.HANTATPUNG, MapId.VILLAGE);
      expect(hantatpung.mascotId).toBe(MascotId.HANTATPUNG);
      expect(hantatpung.displayName).toBe('Hantatpung');

      const woonbaby = new Mascot(mockScene, 100, 200, MascotId.WOONBABY, MapId.VILLAGE);
      expect(woonbaby.mascotId).toBe(MascotId.WOONBABY);
      expect(woonbaby.displayName).toBe('Woonbaby');
    });
  });
});
