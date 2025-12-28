import { vi } from 'vitest';

// Mock Phaser Sprite class
class MockSprite {
  scene: any;
  x: number;
  y: number;
  texture: string;
  depth: number = 0;
  visible: boolean = true;
  alpha: number = 1;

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

  setVisible(visible: boolean) {
    this.visible = visible;
    return this;
  }

  setAlpha(alpha: number) {
    this.alpha = alpha;
    return this;
  }

  setInteractive(_options?: any) {
    // Mock interactive
    return this;
  }

  destroy() {
    // Mock destroy
  }
}

// Mock Phaser Container class
class MockContainer {
  scene: any;
  x: number;
  y: number;
  depth: number = 0;
  visible: boolean = true;
  alpha: number = 1;
  active: boolean = true;
  children: any[] = [];

  constructor(scene: any, x: number, y: number) {
    this.scene = scene;
    this.x = x;
    this.y = y;
    if (scene && scene.add && scene.add.existing) {
      scene.add.existing(this);
    }
  }

  add(child: any | any[]) {
    if (Array.isArray(child)) {
      this.children.push(...child);
    } else {
      this.children.push(child);
    }
    return this;
  }

  getAt(index: number) {
    return this.children[index];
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

  setVisible(visible: boolean) {
    this.visible = visible;
    return this;
  }

  setAlpha(alpha: number) {
    this.alpha = alpha;
    return this;
  }

  setActive(active: boolean) {
    this.active = active;
    return this;
  }

  setScrollFactor(_x: number, _y?: number) {
    return this;
  }

  destroy(_fromScene?: boolean) {
    this.children = [];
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
        events = (() => {
          const listeners = new Map<string, Function[]>();
          const onceListeners = new Map<string, Function[]>();

          return {
            on: vi.fn((event: string, fn: Function) => {
              if (!listeners.has(event)) {
                listeners.set(event, []);
              }
              listeners.get(event)!.push(fn);
            }),
            once: vi.fn((event: string, fn: Function) => {
              if (!onceListeners.has(event)) {
                onceListeners.set(event, []);
              }
              onceListeners.get(event)!.push(fn);
            }),
            off: vi.fn((event: string, fn: Function) => {
              const eventListeners = listeners.get(event);
              if (eventListeners) {
                const index = eventListeners.indexOf(fn);
                if (index !== -1) {
                  eventListeners.splice(index, 1);
                }
              }
              const eventOnceListeners = onceListeners.get(event);
              if (eventOnceListeners) {
                const index = eventOnceListeners.indexOf(fn);
                if (index !== -1) {
                  eventOnceListeners.splice(index, 1);
                }
              }
            }),
            emit: vi.fn((event: string, ...args: any[]) => {
              const eventListeners = listeners.get(event);
              if (eventListeners) {
                eventListeners.forEach((fn) => fn(...args));
              }
              const eventOnceListeners = onceListeners.get(event);
              if (eventOnceListeners) {
                eventOnceListeners.forEach((fn) => fn(...args));
                onceListeners.delete(event); // Clear once listeners after firing
              }
            }),
          };
        })();
        scale = {
          width: 800,
          height: 600,
        };
        add = {
          existing: vi.fn((obj: any) => obj),
          text: vi.fn((_x: number, _y: number, _text: string, _style?: any) => ({
            setOrigin: vi.fn().mockReturnThis(),
            setDepth: vi.fn().mockReturnThis(),
            setVisible: vi.fn().mockReturnThis(),
            setText: vi.fn().mockReturnThis(),
            setColor: vi.fn().mockReturnThis(),
            setPosition: vi.fn().mockReturnThis(),
            destroy: vi.fn(),
          })),
        };
        physics = {
          add: {
            existing: vi.fn((obj: any) => {
              // Add a mock physics body
              if (!obj.body) {
                obj.body = {
                  velocity: { x: 0, y: 0 },
                  setVelocity: vi.fn((x: number, y: number) => {
                    obj.body.velocity.x = x;
                    obj.body.velocity.y = y;
                  }),
                  setSize: vi.fn(),
                  setOffset: vi.fn(),
                  setImmovable: vi.fn(),
                };
              }
              return obj;
            }),
          },
        };
      },
      GameObjects: {
        Sprite: MockSprite,
        Container: MockContainer,
      },
      Display: {
        Color: {
          IntegerToColor: (_color: number) => ({
            rgba: '#ffffff',
            darken: (_amount: number) => ({
              color: 0x000000,
            }),
            lighten: (_amount: number) => ({
              color: 0xffffff,
            }),
          }),
          ValueToColor: (_value: any) => ({
            rgba: '#ffffff',
            color: 0xffffff,
          }),
        },
      },
      Math: {
        Distance: {
          Between: (x1: number, y1: number, x2: number, y2: number) => {
            const dx = x2 - x1;
            const dy = y2 - y1;
            return Math.sqrt(dx * dx + dy * dy);
          },
        },
        Angle: {
          Between: (x1: number, y1: number, x2: number, y2: number) => {
            return Math.atan2(y2 - y1, x2 - x1);
          },
        },
        Between: (min: number, max: number) => {
          return Math.floor(Math.random() * (max - min + 1)) + min;
        },
        FloatBetween: (min: number, max: number) => {
          return Math.random() * (max - min) + min;
        },
      },
      Utils: {
        Array: {
          Shuffle: (arr: any[]) => {
            for (let i = arr.length - 1; i > 0; i--) {
              const j = Math.floor(Math.random() * (i + 1));
              [arr[i], arr[j]] = [arr[j], arr[i]];
            }
            return arr;
          },
        },
      },
      BlendModes: {
        NORMAL: 0,
        ADD: 1,
        MULTIPLY: 2,
        SCREEN: 3,
      },
      Physics: {
        Arcade: {
          Body: class MockBody {
            velocity = { x: 0, y: 0 };
            immovable = false;
            setVelocity(x: number, y: number) {
              this.velocity.x = x;
              this.velocity.y = y;
            }
            setSize(_width: number, _height: number) {
              return this;
            }
            setOffset(_x: number, _y: number) {
              return this;
            }
            setImmovable(immovable: boolean) {
              this.immovable = immovable;
              return this;
            }
          },
        },
      },
      Events: {
        EventEmitter: class MockEventEmitter {
          private listeners: Map<string, Function[]> = new Map();
          private onceListeners: Map<string, Function[]> = new Map();

          on(event: string, fn: Function) {
            if (!this.listeners.has(event)) {
              this.listeners.set(event, []);
            }
            this.listeners.get(event)!.push(fn);
          }

          once(event: string, fn: Function) {
            if (!this.onceListeners.has(event)) {
              this.onceListeners.set(event, []);
            }
            this.onceListeners.get(event)!.push(fn);
          }

          off(event: string, fn: Function) {
            const listeners = this.listeners.get(event);
            if (listeners) {
              const index = listeners.indexOf(fn);
              if (index !== -1) {
                listeners.splice(index, 1);
              }
            }
            const onceListeners = this.onceListeners.get(event);
            if (onceListeners) {
              const index = onceListeners.indexOf(fn);
              if (index !== -1) {
                onceListeners.splice(index, 1);
              }
            }
          }

          emit(event: string, ...args: any[]) {
            const listeners = this.listeners.get(event);
            if (listeners) {
              listeners.forEach((fn) => fn(...args));
            }
            const onceListeners = this.onceListeners.get(event);
            if (onceListeners) {
              onceListeners.forEach((fn) => fn(...args));
              this.onceListeners.delete(event); // Clear once listeners after firing
            }
          }

          removeAllListeners() {
            this.listeners.clear();
            this.onceListeners.clear();
          }
        },
      },
    },
  };
});
