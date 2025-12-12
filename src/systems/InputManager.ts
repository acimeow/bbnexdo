import Phaser from 'phaser';

export interface MovementInput {
  x: number;
  y: number;
}

/**
 * Singleton class for managing game input
 */
export class InputManager {
  private static instance: InputManager | null = null;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasdKeys!: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
  };
  private actionKey!: Phaser.Input.Keyboard.Key;
  private inventoryKeys!: {
    TAB: Phaser.Input.Keyboard.Key;
    I: Phaser.Input.Keyboard.Key;
  };
  private interactionKey!: Phaser.Input.Keyboard.Key;
  private toolUseKey!: Phaser.Input.Keyboard.Key;
  private toolbarKeys!: Phaser.Input.Keyboard.Key[];
  private friendshipKey!: Phaser.Input.Keyboard.Key;

  private constructor() {}

  /**
   * Get or create the singleton instance
   */
  public static getInstance(): InputManager {
    if (!InputManager.instance) {
      InputManager.instance = new InputManager();
    }
    return InputManager.instance;
  }

  /**
   * Initialize the input manager with a scene
   * @param scene The Phaser scene to bind input to
   */
  public initialize(scene: Phaser.Scene): void {
    // Set up cursor keys (Arrow keys)
    this.cursors = scene.input.keyboard!.createCursorKeys();

    // Set up WASD keys
    this.wasdKeys = {
      W: scene.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      A: scene.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      S: scene.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      D: scene.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.D),
    };

    // Set up action key (Enter for generic actions)
    this.actionKey = scene.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);

    // Set up tool use key (Space)
    this.toolUseKey = scene.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

    // Set up interaction key (E)
    this.interactionKey = scene.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.E);

    // Set up inventory keys (Tab and I)
    this.inventoryKeys = {
      TAB: scene.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.TAB),
      I: scene.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.I),
    };

    // Set up toolbar hotkeys (1-9 for toolbar slots)
    this.toolbarKeys = [
      scene.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.ONE),
      scene.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.TWO),
      scene.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.THREE),
      scene.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.FOUR),
      scene.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.FIVE),
      scene.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SIX),
      scene.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SEVEN),
      scene.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.EIGHT),
      scene.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.NINE),
    ];

    // Set up friendship menu key (F)
    this.friendshipKey = scene.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.F);
  }

  /**
   * Get movement input from keyboard
   * @returns MovementInput object with x and y values (-1, 0, or 1)
   */
  public getMovementInput(): MovementInput {
    const input: MovementInput = { x: 0, y: 0 };

    // Check arrow keys and WASD
    const left = this.cursors.left.isDown || this.wasdKeys.A.isDown;
    const right = this.cursors.right.isDown || this.wasdKeys.D.isDown;
    const up = this.cursors.up.isDown || this.wasdKeys.W.isDown;
    const down = this.cursors.down.isDown || this.wasdKeys.S.isDown;

    // Set horizontal movement
    if (left) {
      input.x = -1;
    } else if (right) {
      input.x = 1;
    }

    // Set vertical movement
    if (up) {
      input.y = -1;
    } else if (down) {
      input.y = 1;
    }

    return input;
  }

  /**
   * Check if the action key was just pressed
   */
  public isActionPressed(): boolean {
    return Phaser.Input.Keyboard.JustDown(this.actionKey);
  }

  /**
   * Check if the action key is being held down
   */
  public isActionDown(): boolean {
    return this.actionKey.isDown;
  }

  /**
   * Check if the inventory key was just pressed
   */
  public isInventoryPressed(): boolean {
    return (
      Phaser.Input.Keyboard.JustDown(this.inventoryKeys.TAB) ||
      Phaser.Input.Keyboard.JustDown(this.inventoryKeys.I)
    );
  }

  /**
   * Check if a specific direction is pressed
   * @param direction The direction to check ('up', 'down', 'left', 'right')
   */
  public isDirectionPressed(direction: 'up' | 'down' | 'left' | 'right'): boolean {
    switch (direction) {
      case 'up':
        return this.cursors.up.isDown || this.wasdKeys.W.isDown;
      case 'down':
        return this.cursors.down.isDown || this.wasdKeys.S.isDown;
      case 'left':
        return this.cursors.left.isDown || this.wasdKeys.A.isDown;
      case 'right':
        return this.cursors.right.isDown || this.wasdKeys.D.isDown;
      default:
        return false;
    }
  }

  /**
   * Check if the tool use key was just pressed
   */
  public isToolUsePressed(): boolean {
    return Phaser.Input.Keyboard.JustDown(this.toolUseKey);
  }

  /**
   * Check if the interaction key was just pressed
   */
  public isInteractionPressed(): boolean {
    return Phaser.Input.Keyboard.JustDown(this.interactionKey);
  }

  /**
   * Check if the friendship menu key was just pressed (F)
   */
  public isFriendshipMenuPressed(): boolean {
    return Phaser.Input.Keyboard.JustDown(this.friendshipKey);
  }

  /**
   * Get which toolbar key was just pressed (returns 0-8, or -1 if none)
   */
  public getToolbarKeyPressed(): number {
    for (let i = 0; i < this.toolbarKeys.length; i++) {
      if (Phaser.Input.Keyboard.JustDown(this.toolbarKeys[i])) {
        return i;
      }
    }
    return -1;
  }

  /**
   * Reset the input manager (useful when switching scenes)
   */
  public reset(): void {
    // Clear any pressed states
    if (this.actionKey) {
      this.actionKey.reset();
    }
    if (this.toolUseKey) {
      this.toolUseKey.reset();
    }
    if (this.interactionKey) {
      this.interactionKey.reset();
    }
    if (this.inventoryKeys) {
      this.inventoryKeys.TAB.reset();
      this.inventoryKeys.I.reset();
    }
    if (this.toolbarKeys) {
      this.toolbarKeys.forEach((key) => key.reset());
    }
    if (this.friendshipKey) {
      this.friendshipKey.reset();
    }
  }

  /**
   * Destroy the singleton instance (useful for cleanup)
   */
  public static destroy(): void {
    if (InputManager.instance) {
      InputManager.instance.reset();
      InputManager.instance = null;
    }
  }
}
