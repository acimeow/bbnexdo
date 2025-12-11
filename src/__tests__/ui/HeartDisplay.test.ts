import { describe, it, expect, beforeEach, vi } from 'vitest';

// Mock Phaser Image
class MockImage {
  x: number;
  y: number;
  texture: string;
  displayWidth: number = 24;
  displayHeight: number = 24;
  originX: number = 0;
  originY: number = 0.5;
  tint: number = 0xffffff;
  alpha: number = 1;
  scaleX: number = 1;
  scaleY: number = 1;

  constructor(x: number, y: number, texture: string) {
    this.x = x;
    this.y = y;
    this.texture = texture;
  }

  setDisplaySize(width: number, height: number) {
    this.displayWidth = width;
    this.displayHeight = height;
    return this;
  }

  setOrigin(x: number, y?: number) {
    this.originX = x;
    this.originY = y ?? x;
    return this;
  }

  setTexture(texture: string) {
    this.texture = texture;
    return this;
  }

  setTint(tint: number) {
    this.tint = tint;
    return this;
  }

  setAlpha(alpha: number) {
    this.alpha = alpha;
    return this;
  }

  destroy() {}
}

// Mock Container
class MockContainer {
  x: number;
  y: number;
  children: any[] = [];
  scene: any;

  constructor(scene: any, x: number, y: number) {
    this.scene = scene;
    this.x = x;
    this.y = y;
  }

  add(child: any) {
    this.children.push(child);
    return this;
  }

  destroy() {
    this.children = [];
  }
}

// Mock scene
function createMockScene() {
  return {
    add: {
      existing: vi.fn((obj: any) => obj),
      image: vi.fn((x: number, y: number, texture: string) => new MockImage(x, y, texture)),
    },
    tweens: {
      add: vi.fn((config: any) => {
        // Immediately call onComplete if provided
        if (config.onComplete) {
          config.onComplete();
        }
        return { stop: vi.fn() };
      }),
    },
    time: {
      delayedCall: vi.fn((delay: number, callback: () => void) => {
        callback();
        return { remove: vi.fn() };
      }),
    },
  };
}

// Simplified HeartDisplay for testing
class HeartDisplay {
  private hearts: MockImage[] = [];
  private readonly maxHearts: number;
  private readonly heartSize: number;
  private readonly heartSpacing: number;
  private currentLevel: number = 0;
  private currentProgress: number = 0;
  private scene: any;
  private container: MockContainer;

  constructor(
    scene: any,
    x: number,
    y: number,
    options: {
      maxHearts?: number;
      heartSize?: number;
      heartSpacing?: number;
      initialLevel?: number;
      initialProgress?: number;
    } = {}
  ) {
    this.scene = scene;
    this.maxHearts = options.maxHearts ?? 10;
    this.heartSize = options.heartSize ?? 24;
    this.heartSpacing = options.heartSpacing ?? 4;
    this.currentLevel = options.initialLevel ?? 0;
    this.currentProgress = options.initialProgress ?? 0;
    this.container = new MockContainer(scene, x, y);
    scene.add.existing(this.container);

    this.createHearts();
    this.updateDisplay();
  }

  private createHearts(): void {
    for (let i = 0; i < this.maxHearts; i++) {
      const heartX = i * (this.heartSize + this.heartSpacing);
      const heart = this.scene.add.image(heartX, 0, 'heart_empty');
      heart.setDisplaySize(this.heartSize, this.heartSize);
      heart.setOrigin(0, 0.5);
      this.hearts.push(heart);
      this.container.add(heart);
    }
  }

  private updateDisplay(): void {
    for (let i = 0; i < this.maxHearts; i++) {
      const heart = this.hearts[i];

      if (i < this.currentLevel) {
        heart.setTexture('heart_full');
        heart.setTint(0xffffff);
        heart.setAlpha(1);
      } else if (i === this.currentLevel && this.currentProgress > 0) {
        if (this.currentProgress >= 50) {
          heart.setTexture('heart_half');
        } else {
          heart.setTexture('heart_empty');
        }
        heart.setTint(0xffffff);
        heart.setAlpha(1);
      } else {
        heart.setTexture('heart_empty');
        heart.setTint(0xffffff);
        heart.setAlpha(0.5);
      }
    }
  }

  public setLevel(level: number, _animate: boolean = false): void {
    this.currentLevel = Math.max(0, Math.min(this.maxHearts, level));
    this.updateDisplay();
  }

  public setProgress(progress: number): void {
    this.currentProgress = Math.max(0, Math.min(100, progress));
    this.updateDisplay();
  }

  public setValue(level: number, progress: number, _animate: boolean = false): void {
    this.currentLevel = Math.max(0, Math.min(this.maxHearts, level));
    this.currentProgress = Math.max(0, Math.min(100, progress));
    this.updateDisplay();
  }

  public getLevel(): number {
    return this.currentLevel;
  }

  public getProgress(): number {
    return this.currentProgress;
  }

  public getTotalWidth(): number {
    return this.maxHearts * (this.heartSize + this.heartSpacing) - this.heartSpacing;
  }

  public getHeartSize(): number {
    return this.heartSize;
  }

  public getHearts(): MockImage[] {
    return this.hearts;
  }

  public getMaxHearts(): number {
    return this.maxHearts;
  }

  public destroy(): void {
    this.hearts = [];
    this.container.destroy();
  }
}

describe('HeartDisplay', () => {
  let mockScene: ReturnType<typeof createMockScene>;
  let heartDisplay: HeartDisplay;

  beforeEach(() => {
    mockScene = createMockScene();
  });

  describe('initialization', () => {
    it('should create with default options', () => {
      heartDisplay = new HeartDisplay(mockScene, 0, 0);

      expect(heartDisplay.getMaxHearts()).toBe(10);
      expect(heartDisplay.getHeartSize()).toBe(24);
      expect(heartDisplay.getLevel()).toBe(0);
      expect(heartDisplay.getProgress()).toBe(0);
    });

    it('should create with custom options', () => {
      heartDisplay = new HeartDisplay(mockScene, 0, 0, {
        maxHearts: 5,
        heartSize: 16,
        heartSpacing: 2,
        initialLevel: 3,
        initialProgress: 50,
      });

      expect(heartDisplay.getMaxHearts()).toBe(5);
      expect(heartDisplay.getHeartSize()).toBe(16);
      expect(heartDisplay.getLevel()).toBe(3);
      expect(heartDisplay.getProgress()).toBe(50);
    });

    it('should create correct number of heart images', () => {
      heartDisplay = new HeartDisplay(mockScene, 0, 0, { maxHearts: 5 });

      expect(heartDisplay.getHearts().length).toBe(5);
    });

    it('should position hearts correctly', () => {
      heartDisplay = new HeartDisplay(mockScene, 0, 0, {
        maxHearts: 3,
        heartSize: 20,
        heartSpacing: 5,
      });

      const hearts = heartDisplay.getHearts();
      expect(hearts[0].x).toBe(0);
      expect(hearts[1].x).toBe(25); // 20 + 5
      expect(hearts[2].x).toBe(50); // (20 + 5) * 2
    });
  });

  describe('setLevel()', () => {
    beforeEach(() => {
      heartDisplay = new HeartDisplay(mockScene, 0, 0, { maxHearts: 5 });
    });

    it('should update level', () => {
      heartDisplay.setLevel(3);
      expect(heartDisplay.getLevel()).toBe(3);
    });

    it('should clamp level to max hearts', () => {
      heartDisplay.setLevel(10);
      expect(heartDisplay.getLevel()).toBe(5);
    });

    it('should clamp level to minimum 0', () => {
      heartDisplay.setLevel(-5);
      expect(heartDisplay.getLevel()).toBe(0);
    });

    it('should set filled hearts for levels below current', () => {
      heartDisplay.setLevel(3);
      const hearts = heartDisplay.getHearts();

      expect(hearts[0].texture).toBe('heart_full');
      expect(hearts[1].texture).toBe('heart_full');
      expect(hearts[2].texture).toBe('heart_full');
    });

    it('should set empty hearts for levels above current', () => {
      heartDisplay.setLevel(2);
      const hearts = heartDisplay.getHearts();

      expect(hearts[3].texture).toBe('heart_empty');
      expect(hearts[4].texture).toBe('heart_empty');
    });

    it('should set full alpha for filled hearts', () => {
      heartDisplay.setLevel(2);
      const hearts = heartDisplay.getHearts();

      expect(hearts[0].alpha).toBe(1);
      expect(hearts[1].alpha).toBe(1);
    });

    it('should set reduced alpha for empty hearts', () => {
      heartDisplay.setLevel(2);
      const hearts = heartDisplay.getHearts();

      expect(hearts[3].alpha).toBe(0.5);
      expect(hearts[4].alpha).toBe(0.5);
    });
  });

  describe('setProgress()', () => {
    beforeEach(() => {
      heartDisplay = new HeartDisplay(mockScene, 0, 0, { maxHearts: 5 });
    });

    it('should update progress', () => {
      heartDisplay.setProgress(75);
      expect(heartDisplay.getProgress()).toBe(75);
    });

    it('should clamp progress to 100', () => {
      heartDisplay.setProgress(150);
      expect(heartDisplay.getProgress()).toBe(100);
    });

    it('should clamp progress to 0', () => {
      heartDisplay.setProgress(-50);
      expect(heartDisplay.getProgress()).toBe(0);
    });

    it('should show half heart when progress >= 50', () => {
      heartDisplay.setLevel(2);
      heartDisplay.setProgress(50);
      const hearts = heartDisplay.getHearts();

      expect(hearts[2].texture).toBe('heart_half');
    });

    it('should show empty heart when progress < 50', () => {
      heartDisplay.setLevel(2);
      heartDisplay.setProgress(25);
      const hearts = heartDisplay.getHearts();

      expect(hearts[2].texture).toBe('heart_empty');
    });

    it('should set full alpha on progress heart', () => {
      heartDisplay.setLevel(2);
      heartDisplay.setProgress(50);
      const hearts = heartDisplay.getHearts();

      expect(hearts[2].alpha).toBe(1);
    });
  });

  describe('setValue()', () => {
    beforeEach(() => {
      heartDisplay = new HeartDisplay(mockScene, 0, 0, { maxHearts: 5 });
    });

    it('should set both level and progress', () => {
      heartDisplay.setValue(3, 75);

      expect(heartDisplay.getLevel()).toBe(3);
      expect(heartDisplay.getProgress()).toBe(75);
    });

    it('should update display correctly', () => {
      heartDisplay.setValue(2, 60);
      const hearts = heartDisplay.getHearts();

      // First 2 should be full
      expect(hearts[0].texture).toBe('heart_full');
      expect(hearts[1].texture).toBe('heart_full');
      // Third should be half (progress >= 50)
      expect(hearts[2].texture).toBe('heart_half');
      // Rest should be empty
      expect(hearts[3].texture).toBe('heart_empty');
      expect(hearts[4].texture).toBe('heart_empty');
    });
  });

  describe('getTotalWidth()', () => {
    it('should calculate total width correctly', () => {
      heartDisplay = new HeartDisplay(mockScene, 0, 0, {
        maxHearts: 5,
        heartSize: 20,
        heartSpacing: 4,
      });

      // 5 hearts * (20 + 4) - 4 = 116
      expect(heartDisplay.getTotalWidth()).toBe(116);
    });

    it('should calculate width for default options', () => {
      heartDisplay = new HeartDisplay(mockScene, 0, 0);

      // 10 hearts * (24 + 4) - 4 = 276
      expect(heartDisplay.getTotalWidth()).toBe(276);
    });
  });

  describe('max level display', () => {
    it('should show all hearts filled at max level', () => {
      heartDisplay = new HeartDisplay(mockScene, 0, 0, { maxHearts: 5 });
      heartDisplay.setLevel(5);

      const hearts = heartDisplay.getHearts();
      hearts.forEach(heart => {
        expect(heart.texture).toBe('heart_full');
        expect(heart.alpha).toBe(1);
      });
    });
  });

  describe('zero level display', () => {
    it('should show all hearts empty at level 0', () => {
      heartDisplay = new HeartDisplay(mockScene, 0, 0, { maxHearts: 5 });
      heartDisplay.setLevel(0);

      const hearts = heartDisplay.getHearts();
      hearts.forEach(heart => {
        expect(heart.texture).toBe('heart_empty');
        expect(heart.alpha).toBe(0.5);
      });
    });

    it('should show progress on first heart when level is 0', () => {
      heartDisplay = new HeartDisplay(mockScene, 0, 0, { maxHearts: 5 });
      heartDisplay.setLevel(0);
      heartDisplay.setProgress(75);

      const hearts = heartDisplay.getHearts();
      expect(hearts[0].texture).toBe('heart_half');
      expect(hearts[0].alpha).toBe(1);
    });
  });

  describe('destroy()', () => {
    it('should clear hearts array', () => {
      heartDisplay = new HeartDisplay(mockScene, 0, 0, { maxHearts: 5 });
      heartDisplay.destroy();

      expect(heartDisplay.getHearts().length).toBe(0);
    });
  });
});
