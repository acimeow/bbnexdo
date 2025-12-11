import { describe, it, expect, beforeEach, vi } from 'vitest';

// Mock Phaser.GameObjects.Zone
vi.mock('phaser', () => {
  const GameObject = class {
    scene: any;
    getBounds() {
      return {
        contains: (x: number, y: number) => {
          // Mock bounds check - zone at (100, 100) with size 64x64
          return x >= 68 && x <= 132 && y >= 68 && y <= 132;
        },
      };
    }
    destroy() {}
  };

  const Zone = class extends GameObject {
    constructor(scene: any, x: number, y: number, _width: number, _height: number) {
      super();
      this.scene = scene;
      this.x = x;
      this.y = y;
    }
    x: number = 0;
    y: number = 0;
  };

  return {
    default: {
      GameObjects: {
        Zone,
      },
      Events: {
        EventEmitter: class {
          private listeners: Map<string, Function[]> = new Map();
          on(event: string, fn: Function) {
            if (!this.listeners.has(event)) {
              this.listeners.set(event, []);
            }
            this.listeners.get(event)!.push(fn);
          }
          emit(event: string, ...args: any[]) {
            const fns = this.listeners.get(event) || [];
            fns.forEach(fn => fn(...args));
          }
          removeAllListeners() {
            this.listeners.clear();
          }
        },
      },
      Math: {
        Distance: {
          Between: (x1: number, y1: number, x2: number, y2: number) => {
            return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
          },
        },
      },
    },
  };
});

import { TransitionZone } from '../../entities/TransitionZone';
import { MapId, SpawnPointId, TransitionType } from '../../data/maps';

// Mock Phaser Scene
const mockScene = {
  add: {
    existing: vi.fn(),
    text: vi.fn(() => ({
      setOrigin: vi.fn().mockReturnThis(),
      setDepth: vi.fn().mockReturnThis(),
      setScrollFactor: vi.fn().mockReturnThis(),
      setVisible: vi.fn().mockReturnThis(),
      destroy: vi.fn(),
    })),
  },
  physics: {
    add: {
      existing: vi.fn(),
    },
  },
} as any;

describe('TransitionZone', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Construction', () => {
    it('should create a WALK type transition zone', () => {
      const zone = new TransitionZone(mockScene, 100, 100, 32, 32, {
        x: 3,
        y: 3,
        width: 1,
        height: 1,
        targetMapId: MapId.NEXDO_CITY,
        targetSpawnId: SpawnPointId.DEFAULT,
        type: TransitionType.WALK,
      });

      expect(zone).toBeDefined();
      expect(zone.getTransitionType()).toBe(TransitionType.WALK);
      expect(zone.getTargetMapId()).toBe(MapId.NEXDO_CITY);
      expect(zone.getTargetSpawnId()).toBe(SpawnPointId.DEFAULT);
    });

    it('should create a DOOR type transition zone with label', () => {
      const zone = new TransitionZone(mockScene, 100, 100, 32, 32, {
        x: 5,
        y: 5,
        width: 2,
        height: 1,
        targetMapId: MapId.MINE,
        targetSpawnId: SpawnPointId.DEFAULT,
        type: TransitionType.DOOR,
        label: 'Enter Mine',
      });

      expect(zone.getTransitionType()).toBe(TransitionType.DOOR);
      expect(mockScene.add.text).toHaveBeenCalledWith(
        100,
        80,
        'Press E: Enter Mine',
        expect.any(Object)
      );
    });

    it('should add itself to scene and physics', () => {
      new TransitionZone(mockScene, 100, 100, 32, 32, {
        x: 3,
        y: 3,
        width: 1,
        height: 1,
        targetMapId: MapId.NEXDO_CITY,
        targetSpawnId: SpawnPointId.DEFAULT,
        type: TransitionType.WALK,
      });

      expect(mockScene.add.existing).toHaveBeenCalled();
      expect(mockScene.physics.add.existing).toHaveBeenCalled();
    });
  });

  describe('Overlap Detection', () => {
    let zone: TransitionZone;

    beforeEach(() => {
      zone = new TransitionZone(mockScene, 100, 100, 64, 64, {
        x: 3,
        y: 3,
        width: 2,
        height: 2,
        targetMapId: MapId.NEXDO_CITY,
        targetSpawnId: SpawnPointId.DEFAULT,
        type: TransitionType.WALK,
      });
    });

    it('should detect overlap when player is inside zone', () => {
      // Zone is at (100, 100) with size 64x64, so bounds are (68, 68) to (132, 132)
      const isOverlapping = zone.checkOverlap(100, 100);
      expect(isOverlapping).toBe(true);
    });

    it('should not detect overlap when player is outside zone', () => {
      const isOverlapping = zone.checkOverlap(200, 200);
      expect(isOverlapping).toBe(false);
    });

    it('should detect overlap at zone edges', () => {
      // Test edge cases
      expect(zone.checkOverlap(68, 68)).toBe(true); // Top-left corner
      expect(zone.checkOverlap(132, 132)).toBe(true); // Bottom-right corner
    });
  });

  describe('Proximity Detection (DOOR type)', () => {
    let doorZone: TransitionZone;

    beforeEach(() => {
      doorZone = new TransitionZone(mockScene, 100, 100, 32, 32, {
        x: 3,
        y: 3,
        width: 1,
        height: 1,
        targetMapId: MapId.MINE,
        targetSpawnId: SpawnPointId.DEFAULT,
        type: TransitionType.DOOR,
        label: 'Enter Mine',
      });
    });

    it('should detect when player enters range', () => {
      let eventFired = false;
      doorZone.events.on('playerEnterRange', () => {
        eventFired = true;
      });

      // Initially not nearby
      doorZone.updateProximity(200, 200, 40);
      expect(eventFired).toBe(false);

      // Move within range
      doorZone.updateProximity(110, 110, 40);
      expect(eventFired).toBe(true);
    });

    it('should detect when player exits range', () => {
      let eventFired = false;

      // First enter range
      doorZone.updateProximity(110, 110, 40);

      doorZone.events.on('playerExitRange', () => {
        eventFired = true;
      });

      // Move out of range
      doorZone.updateProximity(200, 200, 40);
      expect(eventFired).toBe(true);
    });

    it('should update isNearby status', () => {
      expect(doorZone.isNearby()).toBe(false);

      doorZone.updateProximity(110, 110, 40);
      expect(doorZone.isNearby()).toBe(true);

      doorZone.updateProximity(200, 200, 40);
      expect(doorZone.isNearby()).toBe(false);
    });

    it('should respect custom nearby range', () => {
      doorZone.updateProximity(120, 120, 10); // Small range
      expect(doorZone.isNearby()).toBe(false);

      doorZone.updateProximity(120, 120, 50); // Larger range
      expect(doorZone.isNearby()).toBe(true);
    });
  });

  describe('Trigger Conditions', () => {
    describe('WALK type', () => {
      let walkZone: TransitionZone;

      beforeEach(() => {
        walkZone = new TransitionZone(mockScene, 100, 100, 64, 64, {
          x: 3,
          y: 3,
          width: 2,
          height: 2,
          targetMapId: MapId.NEXDO_CITY,
          targetSpawnId: SpawnPointId.DEFAULT,
          type: TransitionType.WALK,
        });
      });

      it('should trigger when player overlaps (no interaction required)', () => {
        const canTrigger = walkZone.canTrigger(100, 100, false);
        expect(canTrigger).toBe(true);
      });

      it('should trigger even when interaction key not pressed', () => {
        const canTrigger = walkZone.canTrigger(100, 100, false);
        expect(canTrigger).toBe(true);
      });

      it('should not trigger when player not overlapping', () => {
        const canTrigger = walkZone.canTrigger(200, 200, false);
        expect(canTrigger).toBe(false);
      });
    });

    describe('DOOR type', () => {
      let doorZone: TransitionZone;

      beforeEach(() => {
        doorZone = new TransitionZone(mockScene, 100, 100, 32, 32, {
          x: 3,
          y: 3,
          width: 1,
          height: 1,
          targetMapId: MapId.MINE,
          targetSpawnId: SpawnPointId.DEFAULT,
          type: TransitionType.DOOR,
          label: 'Enter Mine',
        });

        // Simulate player being nearby
        doorZone.updateProximity(110, 110, 40);
      });

      it('should trigger when overlapping, nearby, and interaction pressed', () => {
        const canTrigger = doorZone.canTrigger(100, 100, true);
        expect(canTrigger).toBe(true);
      });

      it('should not trigger when interaction not pressed', () => {
        const canTrigger = doorZone.canTrigger(100, 100, false);
        expect(canTrigger).toBe(false);
      });

      it('should not trigger when not overlapping even with interaction', () => {
        const canTrigger = doorZone.canTrigger(200, 200, true);
        expect(canTrigger).toBe(false);
      });

      it('should not trigger when not nearby even if overlapping', () => {
        // Move player out of nearby range
        doorZone.updateProximity(200, 200, 40);

        const canTrigger = doorZone.canTrigger(100, 100, true);
        expect(canTrigger).toBe(false);
      });
    });
  });

  describe('Transition Data', () => {
    it('should return correct transition data', () => {
      const zone = new TransitionZone(mockScene, 100, 100, 32, 32, {
        x: 5,
        y: 5,
        width: 1,
        height: 1,
        targetMapId: MapId.UNDERWATER_KINGDOM,
        targetSpawnId: SpawnPointId.FROM_ISLAND,
        type: TransitionType.DOOR,
        label: 'Dive Underwater',
      });

      const data = zone.getTransitionData();
      expect(data.targetMapId).toBe(MapId.UNDERWATER_KINGDOM);
      expect(data.targetSpawnId).toBe(SpawnPointId.FROM_ISLAND);
      expect(data.type).toBe(TransitionType.DOOR);
    });

    it('should provide individual getters for transition properties', () => {
      const zone = new TransitionZone(mockScene, 100, 100, 32, 32, {
        x: 5,
        y: 5,
        width: 1,
        height: 1,
        targetMapId: MapId.MISTY_JUNGLE,
        targetSpawnId: SpawnPointId.FROM_SNOWMAN,
        type: TransitionType.WALK,
      });

      expect(zone.getTargetMapId()).toBe(MapId.MISTY_JUNGLE);
      expect(zone.getTargetSpawnId()).toBe(SpawnPointId.FROM_SNOWMAN);
      expect(zone.getTransitionType()).toBe(TransitionType.WALK);
    });
  });

  describe('Cleanup', () => {
    it('should destroy prompt text on destroy', () => {
      const zone = new TransitionZone(mockScene, 100, 100, 32, 32, {
        x: 5,
        y: 5,
        width: 1,
        height: 1,
        targetMapId: MapId.MINE,
        targetSpawnId: SpawnPointId.DEFAULT,
        type: TransitionType.DOOR,
        label: 'Enter Mine',
      });

      // Get the mock text object
      const mockText = mockScene.add.text.mock.results[0].value;

      zone.destroy();

      expect(mockText.destroy).toHaveBeenCalled();
    });

    it('should remove all event listeners on destroy', () => {
      const zone = new TransitionZone(mockScene, 100, 100, 32, 32, {
        x: 3,
        y: 3,
        width: 1,
        height: 1,
        targetMapId: MapId.NEXDO_CITY,
        targetSpawnId: SpawnPointId.DEFAULT,
        type: TransitionType.WALK,
      });

      let eventFired = false;
      zone.events.on('playerEnterRange', () => {
        eventFired = true;
      });

      zone.destroy();

      // Emit event after destroy - should not fire
      zone.events.emit('playerEnterRange');
      expect(eventFired).toBe(false);
    });

    it('should handle destroy when no prompt exists (WALK type)', () => {
      const zone = new TransitionZone(mockScene, 100, 100, 32, 32, {
        x: 3,
        y: 3,
        width: 1,
        height: 1,
        targetMapId: MapId.NEXDO_CITY,
        targetSpawnId: SpawnPointId.DEFAULT,
        type: TransitionType.WALK,
      });

      // Should not throw
      expect(() => zone.destroy()).not.toThrow();
    });
  });
});
