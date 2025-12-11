import { describe, it, expect, beforeEach, vi } from 'vitest';

// Mock Phaser keyboard key
class MockKey {
  isDown: boolean = false;
  private justDownValue: boolean = false;

  reset() {
    this.isDown = false;
    this.justDownValue = false;
  }

  // Simulate pressing the key
  press() {
    this.isDown = true;
    this.justDownValue = true;
  }

  // Simulate releasing the key
  release() {
    this.isDown = false;
    this.justDownValue = false;
  }

  // For testing JustDown behavior
  getJustDown(): boolean {
    const value = this.justDownValue;
    this.justDownValue = false; // JustDown only returns true once
    return value;
  }
}

// Mock Phaser.Input.Keyboard
const mockKeys: Map<number, MockKey> = new Map();

const MockPhaser = {
  Input: {
    Keyboard: {
      KeyCodes: {
        W: 87,
        A: 65,
        S: 83,
        D: 68,
        UP: 38,
        DOWN: 40,
        LEFT: 37,
        RIGHT: 39,
        SPACE: 32,
        ENTER: 13,
        E: 69,
        F: 70,
        TAB: 9,
        I: 73,
        ONE: 49,
        TWO: 50,
        THREE: 51,
        FOUR: 52,
        FIVE: 53,
        SIX: 54,
      },
      JustDown: (key: MockKey) => key.getJustDown(),
    },
  },
};

// Mock scene
function createMockScene() {
  return {
    input: {
      keyboard: {
        createCursorKeys: () => ({
          up: new MockKey(),
          down: new MockKey(),
          left: new MockKey(),
          right: new MockKey(),
        }),
        addKey: (keyCode: number) => {
          if (!mockKeys.has(keyCode)) {
            mockKeys.set(keyCode, new MockKey());
          }
          return mockKeys.get(keyCode)!;
        },
      },
    },
  };
}

// Simplified InputManager for testing
class InputManager {
  private static instance: InputManager | null = null;
  private cursors!: {
    up: MockKey;
    down: MockKey;
    left: MockKey;
    right: MockKey;
  };
  private wasdKeys!: {
    W: MockKey;
    A: MockKey;
    S: MockKey;
    D: MockKey;
  };
  private actionKey!: MockKey;
  private toolUseKey!: MockKey;
  private interactionKey!: MockKey;
  private friendshipKey!: MockKey;
  private inventoryKeys!: {
    TAB: MockKey;
    I: MockKey;
  };
  private toolbarKeys!: MockKey[];

  private constructor() {}

  public static getInstance(): InputManager {
    if (!InputManager.instance) {
      InputManager.instance = new InputManager();
    }
    return InputManager.instance;
  }

  public static reset(): void {
    InputManager.instance = null;
    mockKeys.clear();
  }

  public initialize(scene: any): void {
    this.cursors = scene.input.keyboard.createCursorKeys();

    this.wasdKeys = {
      W: scene.input.keyboard.addKey(MockPhaser.Input.Keyboard.KeyCodes.W),
      A: scene.input.keyboard.addKey(MockPhaser.Input.Keyboard.KeyCodes.A),
      S: scene.input.keyboard.addKey(MockPhaser.Input.Keyboard.KeyCodes.S),
      D: scene.input.keyboard.addKey(MockPhaser.Input.Keyboard.KeyCodes.D),
    };

    this.actionKey = scene.input.keyboard.addKey(MockPhaser.Input.Keyboard.KeyCodes.ENTER);
    this.toolUseKey = scene.input.keyboard.addKey(MockPhaser.Input.Keyboard.KeyCodes.SPACE);
    this.interactionKey = scene.input.keyboard.addKey(MockPhaser.Input.Keyboard.KeyCodes.E);
    this.friendshipKey = scene.input.keyboard.addKey(MockPhaser.Input.Keyboard.KeyCodes.F);

    this.inventoryKeys = {
      TAB: scene.input.keyboard.addKey(MockPhaser.Input.Keyboard.KeyCodes.TAB),
      I: scene.input.keyboard.addKey(MockPhaser.Input.Keyboard.KeyCodes.I),
    };

    this.toolbarKeys = [
      scene.input.keyboard.addKey(MockPhaser.Input.Keyboard.KeyCodes.ONE),
      scene.input.keyboard.addKey(MockPhaser.Input.Keyboard.KeyCodes.TWO),
      scene.input.keyboard.addKey(MockPhaser.Input.Keyboard.KeyCodes.THREE),
      scene.input.keyboard.addKey(MockPhaser.Input.Keyboard.KeyCodes.FOUR),
      scene.input.keyboard.addKey(MockPhaser.Input.Keyboard.KeyCodes.FIVE),
      scene.input.keyboard.addKey(MockPhaser.Input.Keyboard.KeyCodes.SIX),
    ];
  }

  public getMovementInput(): { x: number; y: number } {
    const input = { x: 0, y: 0 };

    const left = this.cursors.left.isDown || this.wasdKeys.A.isDown;
    const right = this.cursors.right.isDown || this.wasdKeys.D.isDown;
    const up = this.cursors.up.isDown || this.wasdKeys.W.isDown;
    const down = this.cursors.down.isDown || this.wasdKeys.S.isDown;

    if (left) input.x = -1;
    else if (right) input.x = 1;

    if (up) input.y = -1;
    else if (down) input.y = 1;

    return input;
  }

  public isActionPressed(): boolean {
    return MockPhaser.Input.Keyboard.JustDown(this.actionKey);
  }

  public isToolUsePressed(): boolean {
    return MockPhaser.Input.Keyboard.JustDown(this.toolUseKey);
  }

  public isInteractionPressed(): boolean {
    return MockPhaser.Input.Keyboard.JustDown(this.interactionKey);
  }

  public isFriendshipMenuPressed(): boolean {
    return MockPhaser.Input.Keyboard.JustDown(this.friendshipKey);
  }

  public isInventoryPressed(): boolean {
    return (
      MockPhaser.Input.Keyboard.JustDown(this.inventoryKeys.TAB) ||
      MockPhaser.Input.Keyboard.JustDown(this.inventoryKeys.I)
    );
  }

  public getToolbarKeyPressed(): number {
    for (let i = 0; i < this.toolbarKeys.length; i++) {
      if (MockPhaser.Input.Keyboard.JustDown(this.toolbarKeys[i])) {
        return i;
      }
    }
    return -1;
  }

  public reset(): void {
    this.actionKey?.reset();
    this.toolUseKey?.reset();
    this.interactionKey?.reset();
    this.friendshipKey?.reset();
    this.inventoryKeys?.TAB.reset();
    this.inventoryKeys?.I.reset();
    this.toolbarKeys?.forEach(key => key.reset());
  }
}

describe('InputManager', () => {
  let inputManager: InputManager;
  let mockScene: ReturnType<typeof createMockScene>;

  beforeEach(() => {
    InputManager.reset();
    mockScene = createMockScene();
    inputManager = InputManager.getInstance();
    inputManager.initialize(mockScene);
  });

  describe('singleton pattern', () => {
    it('should return the same instance', () => {
      const instance1 = InputManager.getInstance();
      const instance2 = InputManager.getInstance();
      expect(instance1).toBe(instance2);
    });

    it('should create new instance after reset', () => {
      const instance1 = InputManager.getInstance();
      InputManager.reset();
      const newScene = createMockScene();
      const instance2 = InputManager.getInstance();
      instance2.initialize(newScene);
      expect(instance1).not.toBe(instance2);
    });
  });

  describe('movement input', () => {
    it('should return {0, 0} when no keys pressed', () => {
      const input = inputManager.getMovementInput();
      expect(input.x).toBe(0);
      expect(input.y).toBe(0);
    });

    it('should return {-1, 0} when A is pressed', () => {
      mockKeys.get(MockPhaser.Input.Keyboard.KeyCodes.A)!.isDown = true;
      const input = inputManager.getMovementInput();
      expect(input.x).toBe(-1);
    });

    it('should return {1, 0} when D is pressed', () => {
      mockKeys.get(MockPhaser.Input.Keyboard.KeyCodes.D)!.isDown = true;
      const input = inputManager.getMovementInput();
      expect(input.x).toBe(1);
    });

    it('should return {0, -1} when W is pressed', () => {
      mockKeys.get(MockPhaser.Input.Keyboard.KeyCodes.W)!.isDown = true;
      const input = inputManager.getMovementInput();
      expect(input.y).toBe(-1);
    });

    it('should return {0, 1} when S is pressed', () => {
      mockKeys.get(MockPhaser.Input.Keyboard.KeyCodes.S)!.isDown = true;
      const input = inputManager.getMovementInput();
      expect(input.y).toBe(1);
    });

    it('should return diagonal input when multiple keys pressed', () => {
      mockKeys.get(MockPhaser.Input.Keyboard.KeyCodes.W)!.isDown = true;
      mockKeys.get(MockPhaser.Input.Keyboard.KeyCodes.D)!.isDown = true;
      const input = inputManager.getMovementInput();
      expect(input.x).toBe(1);
      expect(input.y).toBe(-1);
    });
  });

  describe('action keys', () => {
    it('should detect action key press (Enter)', () => {
      mockKeys.get(MockPhaser.Input.Keyboard.KeyCodes.ENTER)!.press();
      expect(inputManager.isActionPressed()).toBe(true);
    });

    it('should only return true once for JustDown', () => {
      mockKeys.get(MockPhaser.Input.Keyboard.KeyCodes.ENTER)!.press();
      expect(inputManager.isActionPressed()).toBe(true);
      expect(inputManager.isActionPressed()).toBe(false);
    });

    it('should detect tool use key press (Space)', () => {
      mockKeys.get(MockPhaser.Input.Keyboard.KeyCodes.SPACE)!.press();
      expect(inputManager.isToolUsePressed()).toBe(true);
    });

    it('should detect interaction key press (E)', () => {
      mockKeys.get(MockPhaser.Input.Keyboard.KeyCodes.E)!.press();
      expect(inputManager.isInteractionPressed()).toBe(true);
    });
  });

  describe('friendship menu key (F)', () => {
    it('should detect F key press', () => {
      mockKeys.get(MockPhaser.Input.Keyboard.KeyCodes.F)!.press();
      expect(inputManager.isFriendshipMenuPressed()).toBe(true);
    });

    it('should return false when F not pressed', () => {
      expect(inputManager.isFriendshipMenuPressed()).toBe(false);
    });

    it('should only return true once per press (JustDown behavior)', () => {
      mockKeys.get(MockPhaser.Input.Keyboard.KeyCodes.F)!.press();
      expect(inputManager.isFriendshipMenuPressed()).toBe(true);
      expect(inputManager.isFriendshipMenuPressed()).toBe(false);
    });
  });

  describe('inventory keys', () => {
    it('should detect Tab key press', () => {
      mockKeys.get(MockPhaser.Input.Keyboard.KeyCodes.TAB)!.press();
      expect(inputManager.isInventoryPressed()).toBe(true);
    });

    it('should detect I key press', () => {
      mockKeys.get(MockPhaser.Input.Keyboard.KeyCodes.I)!.press();
      expect(inputManager.isInventoryPressed()).toBe(true);
    });
  });

  describe('toolbar keys', () => {
    it('should return 0 for key 1', () => {
      mockKeys.get(MockPhaser.Input.Keyboard.KeyCodes.ONE)!.press();
      expect(inputManager.getToolbarKeyPressed()).toBe(0);
    });

    it('should return 1 for key 2', () => {
      mockKeys.get(MockPhaser.Input.Keyboard.KeyCodes.TWO)!.press();
      expect(inputManager.getToolbarKeyPressed()).toBe(1);
    });

    it('should return 5 for key 6', () => {
      mockKeys.get(MockPhaser.Input.Keyboard.KeyCodes.SIX)!.press();
      expect(inputManager.getToolbarKeyPressed()).toBe(5);
    });

    it('should return -1 when no toolbar key pressed', () => {
      expect(inputManager.getToolbarKeyPressed()).toBe(-1);
    });
  });

  describe('reset()', () => {
    it('should reset all key states', () => {
      mockKeys.get(MockPhaser.Input.Keyboard.KeyCodes.F)!.press();
      inputManager.reset();
      // After reset, the key should not register as just pressed
      expect(inputManager.isFriendshipMenuPressed()).toBe(false);
    });
  });
});
