import { vi } from 'vitest';

// Mock Phaser Sprite class
class MockSprite {
  scene: any;
  x: number;
  y: number;
  texture: string;
  depth: number = 0;

  constructor(scene: any, x: number, y: number, texture: string) {
    this.scene = scene;
    this.x = x;
    this.y = y;
    this.texture = texture;
  }

  setTexture(texture: string) {
    this.texture = texture;
    return this;
  }

  setDepth(depth: number) {
    this.depth = depth;
    return this;
  }

  setPosition(x: number, y: number) {
    this.x = x;
    this.y = y;
    return this;
  }

  setInteractive(options?: any) {
    // Mock interactive
    return this;
  }

  destroy() {
    // Mock destroy
  }
}

// Mock Phaser before it's imported
vi.mock('phaser', () => {
  return {
    default: {
      Scene: class MockScene {
        time = {
          addEvent: vi.fn((config: any) => ({
            remove: vi.fn(),
            ...config,
          })),
          delayedCall: vi.fn(),
        };
        events = {
          on: vi.fn(),
          off: vi.fn(),
          emit: vi.fn(),
        };
        scale = {
          width: 800,
          height: 600,
        };
        add = {
          existing: vi.fn((obj: any) => obj),
        };
      },
      GameObjects: {
        Sprite: MockSprite,
      },
      Math: {
        Distance: {
          Between: (x1: number, y1: number, x2: number, y2: number) => {
            const dx = x2 - x1;
            const dy = y2 - y1;
            return Math.sqrt(dx * dx + dy * dy);
          },
        },
      },
      Events: {
        EventEmitter: class MockEventEmitter {
          private listeners: Map<string, Function[]> = new Map();

          on(event: string, fn: Function) {
            if (!this.listeners.has(event)) {
              this.listeners.set(event, []);
            }
            this.listeners.get(event)!.push(fn);
          }

          off(event: string, fn: Function) {
            const listeners = this.listeners.get(event);
            if (listeners) {
              const index = listeners.indexOf(fn);
              if (index !== -1) {
                listeners.splice(index, 1);
              }
            }
          }

          emit(event: string, ...args: any[]) {
            const listeners = this.listeners.get(event);
            if (listeners) {
              listeners.forEach((fn) => fn(...args));
            }
          }

          removeAllListeners() {
            this.listeners.clear();
          }
        },
      },
    },
  };
});
