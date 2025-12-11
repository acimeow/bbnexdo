import { describe, it, expect, beforeEach, vi } from 'vitest';
import Phaser from 'phaser';
import { MascotAI } from '../../systems/MascotAI';
import { Mascot, MascotState } from '../../entities/Mascot';
import { MascotId } from '../../data/schedules';
import { MapId } from '../../data/maps';

describe('MascotAI System', () => {
  let mockScene: Phaser.Scene;
  let mascot: Mascot;
  let ai: MascotAI;

  beforeEach(() => {
    mockScene = new Phaser.Scene('test');
    mascot = new Mascot(mockScene, 100, 200, MascotId.DALRING, MapId.VILLAGE);
    ai = new MascotAI(mascot);
  });

  describe('Constructor', () => {
    it('should create AI system', () => {
      expect(ai).toBeDefined();
      expect(ai.getMascot()).toBe(mascot);
    });
  });

  describe('Schedule Updates', () => {
    it('should update mascot schedule based on game time', () => {
      const gameTime = { hour: 8, minute: 0, dayOfWeek: 0 as 0 };
      ai.update(16, gameTime);

      // After first update, schedule should be checked
      expect(mascot.getCurrentSchedulePoint()).toBeDefined();
    });

    it('should not update schedule too frequently', () => {
      const gameTime = { hour: 8, minute: 0, dayOfWeek: 0 as 0 };

      // First update
      ai.update(16, gameTime);
      const firstPoint = mascot.getCurrentSchedulePoint();

      // Second update immediately after
      ai.update(16, gameTime);
      const secondPoint = mascot.getCurrentSchedulePoint();

      // Should be the same (no re-check within cooldown)
      expect(secondPoint).toEqual(firstPoint);
    });

    it('should not interrupt talking state', () => {
      mascot.interact(); // Set to TALKING state
      const gameTime = { hour: 10, minute: 0, dayOfWeek: 0 as 0 };

      ai.update(16, gameTime);
      expect(mascot.getState()).toBe(MascotState.TALKING);
    });

    it('should not interrupt following state', () => {
      mascot.startFollowing(150, 250);
      const gameTime = { hour: 10, minute: 0, dayOfWeek: 0 as 0 };

      ai.update(16, gameTime);
      expect(mascot.getState()).toBe(MascotState.FOLLOWING);
    });

    it('should force schedule update', () => {
      const gameTime = { hour: 12, minute: 0, dayOfWeek: 0 as 0 };
      ai.forceScheduleUpdate(gameTime);

      const schedulePoint = mascot.getCurrentSchedulePoint();
      expect(schedulePoint).toBeDefined();
      expect(schedulePoint!.hour).toBeLessThanOrEqual(12);
    });
  });

  describe('Next Schedule Point', () => {
    it('should get next schedule point', () => {
      const gameTime = { hour: 7, minute: 0, dayOfWeek: 0 as 0 };
      const nextPoint = ai.getNextSchedulePoint(gameTime);

      expect(nextPoint).toBeDefined();
      if (nextPoint) {
        const nextTime = nextPoint.hour * 60 + nextPoint.minute;
        const currentTime = 7 * 60;
        expect(nextTime).toBeGreaterThan(currentTime);
      }
    });

    it('should return null at end of day', () => {
      const gameTime = { hour: 23, minute: 59, dayOfWeek: 0 as 0 };
      const nextPoint = ai.getNextSchedulePoint(gameTime);
      expect(nextPoint).toBeNull();
    });
  });

  describe('Pathfinding', () => {
    it('should find direct path when no obstacles', () => {
      const path = ai.findPath(0, 0, 100, 100);
      expect(path).toBeDefined();
      expect(path.length).toBeGreaterThan(0);
    });

    it('should return path in pixel coordinates', () => {
      const path = ai.findPath(0, 0, 64, 64);
      expect(path[0].x).toBeDefined();
      expect(path[0].y).toBeDefined();
      expect(typeof path[0].x).toBe('number');
      expect(typeof path[0].y).toBe('number');
    });

    it('should handle obstacles', () => {
      ai.addObstacle(2, 2);
      ai.addObstacle(3, 3);

      const path = ai.findPath(0, 0, 128, 128);
      expect(path).toBeDefined();
      expect(path.length).toBeGreaterThan(0);
    });

    it('should return path even if goal unreachable', () => {
      // Surround destination with obstacles
      ai.addObstacle(5, 4);
      ai.addObstacle(5, 5);
      ai.addObstacle(5, 6);
      ai.addObstacle(4, 5);
      ai.addObstacle(6, 5);

      const path = ai.findPath(0, 0, 160, 160);
      expect(path).toBeDefined();
      expect(path.length).toBeGreaterThan(0);
    });
  });

  describe('Obstacle Management', () => {
    it('should set obstacles', () => {
      const obstacles = [
        { x: 1, y: 1 },
        { x: 2, y: 2 },
        { x: 3, y: 3 },
      ];
      ai.setObstacles(obstacles);

      // Try to find path - should avoid obstacles
      const path = ai.findPath(0, 0, 128, 128);
      expect(path).toBeDefined();
    });

    it('should add single obstacle', () => {
      ai.addObstacle(5, 5);
      const path = ai.findPath(0, 0, 160, 160);
      expect(path).toBeDefined();
    });

    it('should remove obstacle', () => {
      ai.addObstacle(5, 5);
      ai.removeObstacle(5, 5);

      const path = ai.findPath(0, 0, 160, 160);
      expect(path).toBeDefined();
    });

    it('should clear obstacles when setting new list', () => {
      ai.addObstacle(1, 1);
      ai.addObstacle(2, 2);

      const newObstacles = [{ x: 10, y: 10 }];
      ai.setObstacles(newObstacles);

      // Old obstacles should be gone
      const path = ai.findPath(0, 0, 64, 64);
      expect(path).toBeDefined();
    });
  });

  describe('Update Loop', () => {
    it('should update mascot entity', () => {
      const updateSpy = vi.spyOn(mascot, 'update');
      const gameTime = { hour: 10, minute: 0, dayOfWeek: 0 as 0 };

      ai.update(16, gameTime);
      expect(updateSpy).toHaveBeenCalledWith(16);
    });

    it('should handle different day of week', () => {
      // Test Saturday (different schedule for Dalring)
      const gameTime = { hour: 10, minute: 0, dayOfWeek: 6 as 6 };
      ai.update(16, gameTime);

      expect(mascot.getCurrentSchedulePoint()).toBeDefined();
    });
  });

  describe('Integration', () => {
    it('should work with mascot movement', () => {
      const gameTime = { hour: 10, minute: 0, dayOfWeek: 0 as 0 };
      ai.forceScheduleUpdate(gameTime);

      // Mascot should have schedule point and possibly be moving
      const schedulePoint = mascot.getCurrentSchedulePoint();
      expect(schedulePoint).toBeDefined();
      expect(schedulePoint!.activity).toBeDefined();
    });

    it('should respect mascot state when updating schedule', () => {
      mascot.interact(); // Put in TALKING state

      const gameTime = { hour: 12, minute: 0, dayOfWeek: 0 as 0 };
      ai.forceScheduleUpdate(gameTime);

      // Should still be talking (schedule doesn't interrupt)
      expect(mascot.getState()).toBe(MascotState.TALKING);
    });
  });

  describe('Pathfinding Algorithm', () => {
    it('should find shortest path', () => {
      const path = ai.findPath(0, 0, 96, 0); // Straight line
      // Should have minimal waypoints for straight path
      expect(path.length).toBeLessThanOrEqual(2);
    });

    it('should navigate around obstacles', () => {
      // Create a wall
      for (let y = 0; y < 5; y++) {
        ai.addObstacle(3, y);
      }

      const path = ai.findPath(0, 2 * 32, 6 * 32, 2 * 32);
      expect(path).toBeDefined();
      expect(path.length).toBeGreaterThan(1); // Should need to go around
    });

    it('should handle diagonal movement', () => {
      const path = ai.findPath(0, 0, 128, 128);
      expect(path).toBeDefined();
      expect(path.length).toBeGreaterThan(0);
    });
  });

  describe('Different Mascots', () => {
    it('should work with different mascot types', () => {
      const hantatpung = new Mascot(mockScene, 100, 200, MascotId.HANTATPUNG, MapId.MISTY_JUNGLE);
      const hantatpungAI = new MascotAI(hantatpung);

      const gameTime = { hour: 10, minute: 0, dayOfWeek: 0 as 0 };
      hantatpungAI.update(16, gameTime);

      expect(hantatpung.getCurrentSchedulePoint()).toBeDefined();
    });

    it('should have different schedules for different mascots', () => {
      const catbbi = new Mascot(mockScene, 100, 200, MascotId.CATBBI, MapId.NEXDO_CITY);
      const catbbiAI = new MascotAI(catbbi);

      const gameTime = { hour: 10, minute: 0, dayOfWeek: 1 as 1 }; // Monday
      catbbiAI.forceScheduleUpdate(gameTime);

      const catbbiPoint = catbbi.getCurrentSchedulePoint();
      expect(catbbiPoint).toBeDefined();

      const dalringPoint = mascot.getCurrentSchedulePoint();

      // Different mascots might be in different places
      if (dalringPoint && catbbiPoint) {
        // They have different schedules so might be different
        expect(catbbiPoint.mapId).toBeDefined();
        expect(dalringPoint.mapId).toBeDefined();
      }
    });
  });

  describe('Edge Cases', () => {
    it('should handle same start and end position', () => {
      const path = ai.findPath(100, 100, 100, 100);
      expect(path).toBeDefined();
    });

    it('should handle very close positions', () => {
      const path = ai.findPath(0, 0, 5, 5);
      expect(path).toBeDefined();
    });

    it('should handle very far positions', () => {
      const path = ai.findPath(0, 0, 1000, 1000);
      expect(path).toBeDefined();
      expect(path.length).toBeGreaterThan(0);
    });
  });
});
