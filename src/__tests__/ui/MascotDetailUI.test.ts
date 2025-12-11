import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { FriendshipSystem, POINTS_PER_LEVEL } from '../../systems/FriendshipSystem';
import { EventBus } from '../../systems/EventBus';
import { MapManager } from '../../systems/MapManager';
import { MascotId, getMascotData } from '../../data/mascots';

// Mock classes (simplified)
class MockGraphics {
  fillStyle(_c: number, _a?: number) { return this; }
  fillRoundedRect(_x: number, _y: number, _w: number, _h: number, _r: number) { return this; }
  fillRect(_x: number, _y: number, _w: number, _h: number) { return this; }
  fillCircle(_x: number, _y: number, _r: number) { return this; }
  lineStyle(_w: number, _c: number, _a?: number) { return this; }
  strokeRoundedRect(_x: number, _y: number, _w: number, _h: number, _r: number) { return this; }
  strokeCircle(_x: number, _y: number, _r: number) { return this; }
  setScrollFactor(_x: number) { return this; }
  setDepth(_d: number) { return this; }
  clear() { return this; }
  destroy() {}
}

class MockRectangle {
  visible: boolean = true;
  constructor(_x: number, _y: number, _w: number, _h: number, _c: number, _a?: number) {}
  setOrigin(_x: number, _y?: number) { return this; }
  setInteractive() { return this; }
  setStrokeStyle(_w: number, _c: number) { return this; }
  setVisible(v: boolean) { this.visible = v; return this; }
  on(_e: string, _h: Function) { return this; }
  destroy() {}
}

class MockText {
  text: string;
  color: string = '#ffffff';
  visible: boolean = true;

  constructor(_x: number, _y: number, text: string, _style?: any) {
    this.text = text;
  }

  setOrigin(_x: number, _y?: number) { return this; }
  setText(text: string) { this.text = text; return this; }
  setColor(color: string) { this.color = color; return this; }
  setVisible(v: boolean) { this.visible = v; return this; }
  setScrollFactor(_x: number) { return this; }
  setDepth(_d: number) { return this; }
  destroy() {}
}

class MockImage {
  texture: string;
  visible: boolean = true;

  constructor(_x: number, _y: number, texture: string) {
    this.texture = texture;
  }

  setTexture(t: string) { this.texture = t; return this; }
  setDisplaySize(_w: number, _h: number) { return this; }
  setVisible(v: boolean) { this.visible = v; return this; }
  destroy() {}
}

class MockContainer {
  visible: boolean = true;
  active: boolean = true;
  alpha: number = 1;
  children: any[] = [];

  constructor(_scene: any, _x: number, _y: number) {}

  add(child: any | any[]) {
    if (Array.isArray(child)) this.children.push(...child);
    else this.children.push(child);
    return this;
  }

  removeAll(destroy?: boolean) {
    if (destroy) this.children.forEach(c => c.destroy?.());
    this.children = [];
    return this;
  }

  setVisible(v: boolean) { this.visible = v; return this; }
  setActive(a: boolean) { this.active = a; return this; }
  setDepth(_d: number) { return this; }
  setScrollFactor(_x: number) { return this; }
  setAlpha(a: number) { this.alpha = a; return this; }
  destroy() { this.children = []; }
}

function createMockScene() {
  const eventListeners = new Map<string, Function[]>();

  return {
    scale: { width: 800, height: 600 },
    add: {
      existing: vi.fn((obj: any) => obj),
      graphics: vi.fn(() => new MockGraphics()),
      rectangle: vi.fn((x, y, w, h, c, a) => new MockRectangle(x, y, w, h, c, a)),
      text: vi.fn((x, y, t, s) => new MockText(x, y, t, s)),
      image: vi.fn((x, y, t) => new MockImage(x, y, t)),
      container: vi.fn((x, y) => new MockContainer(null, x, y)),
    },
    tweens: {
      add: vi.fn((config: any) => {
        if (config.onComplete) config.onComplete();
        return { stop: vi.fn() };
      }),
    },
    events: {
      on: vi.fn((event: string, handler: Function) => {
        if (!eventListeners.has(event)) eventListeners.set(event, []);
        eventListeners.get(event)!.push(handler);
      }),
      off: vi.fn(),
      emit: vi.fn(),
    },
    textures: {
      exists: vi.fn(() => true),
    },
  };
}

// Gift hint level thresholds
const GIFT_HINT_LEVELS = {
  NONE: 2,      // Level 1-2: No hints
  CATEGORY: 4,  // Level 3-4: Category hint
  ONE_LOVED: 7, // Level 5-7: One loved gift
  ALL: 8,       // Level 8+: All preferences
};

// Simplified MascotDetailUI for testing
class MascotDetailUI {
  private scene: any;
  private friendshipSystem: FriendshipSystem;
  private currentMascotId: MascotId | null = null;
  private isVisibleState: boolean = false;
  private container: MockContainer;

  // Track what's displayed
  private displayedName: string = '';
  private displayedTitle: string = '';
  private displayedLevel: number = 0;
  private displayedProgress: number = 0;
  private giftHintLevel: 'none' | 'category' | 'one_loved' | 'all' = 'none';

  constructor(scene: any) {
    this.scene = scene;
    this.friendshipSystem = FriendshipSystem.getInstance();
    this.container = new MockContainer(scene, 0, 0);
    scene.add.existing(this.container);

    this.container.setVisible(false);
    this.container.setActive(false);
  }

  public show(mascotId: MascotId): void {
    this.currentMascotId = mascotId;
    const mascotData = getMascotData(mascotId);
    const friendship = this.friendshipSystem.getFriendship(mascotId);

    if (!mascotData || !friendship) return;

    // Update displayed data
    this.displayedName = mascotData.name;
    this.displayedTitle = mascotData.title;
    this.displayedLevel = friendship.level;
    this.displayedProgress = this.friendshipSystem.getLevelProgress(mascotId);

    // Determine gift hint level
    if (friendship.level >= GIFT_HINT_LEVELS.ALL) {
      this.giftHintLevel = 'all';
    } else if (friendship.level >= GIFT_HINT_LEVELS.CATEGORY + 1) {
      this.giftHintLevel = 'one_loved';
    } else if (friendship.level >= GIFT_HINT_LEVELS.NONE + 1) {
      this.giftHintLevel = 'category';
    } else {
      this.giftHintLevel = 'none';
    }

    this.isVisibleState = true;
    this.container.setVisible(true);
    this.container.setActive(true);

    this.scene.events.emit('mascotDetailOpened', mascotId);
  }

  public hide(): void {
    this.isVisibleState = false;
    this.container.setVisible(false);
    this.container.setActive(false);
    this.currentMascotId = null;
    this.scene.events.emit('mascotDetailClosed');
  }

  public isShowing(): boolean {
    return this.isVisibleState;
  }

  public getCurrentMascotId(): MascotId | null {
    return this.currentMascotId;
  }

  public getDisplayedName(): string {
    return this.displayedName;
  }

  public getDisplayedTitle(): string {
    return this.displayedTitle;
  }

  public getDisplayedLevel(): number {
    return this.displayedLevel;
  }

  public getDisplayedProgress(): number {
    return this.displayedProgress;
  }

  public getGiftHintLevel(): string {
    return this.giftHintLevel;
  }

  public destroy(): void {
    this.container.destroy();
  }
}

describe('MascotDetailUI', () => {
  let mockScene: ReturnType<typeof createMockScene>;
  let detailUI: MascotDetailUI;

  beforeEach(() => {
    FriendshipSystem.reset();
    EventBus.reset();
    MapManager.reset();

    mockScene = createMockScene();
    detailUI = new MascotDetailUI(mockScene);
  });

  afterEach(() => {
    detailUI.destroy();
  });

  describe('initialization', () => {
    it('should start hidden', () => {
      expect(detailUI.isShowing()).toBe(false);
    });

    it('should have no mascot selected', () => {
      expect(detailUI.getCurrentMascotId()).toBeNull();
    });
  });

  describe('show()', () => {
    it('should set visibility to true', () => {
      detailUI.show(MascotId.CATBBI);
      expect(detailUI.isShowing()).toBe(true);
    });

    it('should set current mascot ID', () => {
      detailUI.show(MascotId.DALRING);
      expect(detailUI.getCurrentMascotId()).toBe(MascotId.DALRING);
    });

    it('should display correct mascot name', () => {
      detailUI.show(MascotId.CATBBI);
      expect(detailUI.getDisplayedName()).toBe('Catbbi');
    });

    it('should display correct mascot title', () => {
      detailUI.show(MascotId.CATBBI);
      expect(detailUI.getDisplayedTitle()).toBe('Guardian of Order');
    });

    it('should display friendship level', () => {
      detailUI.show(MascotId.CATBBI);
      expect(detailUI.getDisplayedLevel()).toBe(1);
    });

    it('should emit mascotDetailOpened event', () => {
      detailUI.show(MascotId.SAMHANI);
      expect(mockScene.events.emit).toHaveBeenCalledWith('mascotDetailOpened', MascotId.SAMHANI);
    });
  });

  describe('hide()', () => {
    it('should set visibility to false', () => {
      detailUI.show(MascotId.CATBBI);
      detailUI.hide();
      expect(detailUI.isShowing()).toBe(false);
    });

    it('should clear current mascot ID', () => {
      detailUI.show(MascotId.CATBBI);
      detailUI.hide();
      expect(detailUI.getCurrentMascotId()).toBeNull();
    });

    it('should emit mascotDetailClosed event', () => {
      detailUI.show(MascotId.CATBBI);
      detailUI.hide();
      expect(mockScene.events.emit).toHaveBeenCalledWith('mascotDetailClosed');
    });
  });

  describe('mascot data display', () => {
    const mascotTests: [MascotId, string, string][] = [
      [MascotId.CATBBI, 'Catbbi', 'Guardian of Order'],
      [MascotId.DALRING, 'Dalring', 'Guardian of Growth'],
      [MascotId.MYNGMYNG, 'MyngMyng', 'Guardian of Spirit'],
      [MascotId.HANTATPUNG, 'Hantatpung', 'Guardian of Wisdom'],
      [MascotId.SAMHANI, 'Samhani', 'Guardian of Wonder'],
      [MascotId.WOONBABY, 'Woonbaby', 'Guardian of Connection'],
    ];

    mascotTests.forEach(([mascotId, expectedName, expectedTitle]) => {
      it(`should display ${expectedName} correctly`, () => {
        detailUI.show(mascotId);
        expect(detailUI.getDisplayedName()).toBe(expectedName);
        expect(detailUI.getDisplayedTitle()).toBe(expectedTitle);
      });
    });
  });

  describe('gift hint levels', () => {
    it('should show no hints at level 1-2', () => {
      detailUI.show(MascotId.CATBBI);
      expect(detailUI.getGiftHintLevel()).toBe('none');
    });

    it('should show category hint at level 3-4', () => {
      const friendshipSystem = FriendshipSystem.getInstance();
      // Add enough points for level 3
      friendshipSystem.addPoints(MascotId.CATBBI, POINTS_PER_LEVEL[0] + POINTS_PER_LEVEL[1], 'other');

      detailUI.show(MascotId.CATBBI);
      expect(detailUI.getGiftHintLevel()).toBe('category');
    });

    it('should show one loved gift at level 5-7', () => {
      const friendshipSystem = FriendshipSystem.getInstance();
      // Add enough points for level 5
      let totalPoints = 0;
      for (let i = 0; i < 4; i++) {
        totalPoints += POINTS_PER_LEVEL[i];
      }
      friendshipSystem.addPoints(MascotId.CATBBI, totalPoints, 'other');

      detailUI.show(MascotId.CATBBI);
      expect(detailUI.getGiftHintLevel()).toBe('one_loved');
    });

    it('should show all preferences at level 8+', () => {
      const friendshipSystem = FriendshipSystem.getInstance();
      // Add enough points for level 8
      let totalPoints = 0;
      for (let i = 0; i < 7; i++) {
        totalPoints += POINTS_PER_LEVEL[i];
      }
      friendshipSystem.addPoints(MascotId.CATBBI, totalPoints, 'other');

      detailUI.show(MascotId.CATBBI);
      expect(detailUI.getGiftHintLevel()).toBe('all');
    });
  });

  describe('friendship progress display', () => {
    it('should show 0 progress at start of level', () => {
      detailUI.show(MascotId.CATBBI);
      expect(detailUI.getDisplayedProgress()).toBe(0);
    });

    it('should show progress towards next level', () => {
      const friendshipSystem = FriendshipSystem.getInstance();
      friendshipSystem.addPoints(MascotId.CATBBI, 50, 'other'); // 50% of 100 for level 2

      detailUI.show(MascotId.CATBBI);
      expect(detailUI.getDisplayedProgress()).toBe(50);
    });

    it('should update level when leveling up', () => {
      const friendshipSystem = FriendshipSystem.getInstance();
      friendshipSystem.addPoints(MascotId.CATBBI, 100, 'other'); // Level up to 2

      detailUI.show(MascotId.CATBBI);
      expect(detailUI.getDisplayedLevel()).toBe(2);
    });
  });

  describe('switching between mascots', () => {
    it('should update display when showing different mascot', () => {
      detailUI.show(MascotId.CATBBI);
      expect(detailUI.getDisplayedName()).toBe('Catbbi');

      detailUI.show(MascotId.WOONBABY);
      expect(detailUI.getDisplayedName()).toBe('Woonbaby');
      expect(detailUI.getCurrentMascotId()).toBe(MascotId.WOONBABY);
    });

    it('should preserve first mascot data after hiding and showing second', () => {
      const friendshipSystem = FriendshipSystem.getInstance();
      friendshipSystem.addPoints(MascotId.CATBBI, 50, 'other');

      detailUI.show(MascotId.CATBBI);
      detailUI.hide();
      detailUI.show(MascotId.DALRING);

      // Show Catbbi again - should still have progress
      detailUI.show(MascotId.CATBBI);
      expect(detailUI.getDisplayedProgress()).toBe(50);
    });
  });
});
