import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { FriendshipSystem } from '../../systems/FriendshipSystem';
import { EventBus } from '../../systems/EventBus';
import { MapManager } from '../../systems/MapManager';
import { MascotId, getAllMascotIds } from '../../data/mascots';

// Mock graphics
class MockGraphics {
  fillStyle(_color: number, _alpha?: number) { return this; }
  fillRoundedRect(_x: number, _y: number, _w: number, _h: number, _r: number) { return this; }
  lineStyle(_width: number, _color: number, _alpha?: number) { return this; }
  strokeRoundedRect(_x: number, _y: number, _w: number, _h: number, _r: number) { return this; }
  strokeCircle(_x: number, _y: number, _r: number) { return this; }
  setScrollFactor(_x: number) { return this; }
  setDepth(_d: number) { return this; }
  clear() { return this; }
  destroy() {}
}

// Mock rectangle
class MockRectangle {
  x: number;
  y: number;
  interactive: boolean = false;

  constructor(x: number, y: number, _w: number, _h: number, _color: number, _alpha?: number) {
    this.x = x;
    this.y = y;
  }

  setOrigin(_x: number, _y?: number) { return this; }
  setInteractive() { this.interactive = true; return this; }
  setStrokeStyle(_w: number, _c: number) { return this; }
  setFillStyle(_c: number, _a?: number) { return this; }
  on(_event: string, _handler: Function) { return this; }
  destroy() {}
}

// Mock circle
class MockCircle {
  constructor(_x: number, _y: number, _r: number, _color: number, _alpha?: number) {}
  setStrokeStyle(_w: number, _c: number) { return this; }
  setInteractive(_opts?: any) { return this; }
  setFillStyle(_c: number, _a?: number) { return this; }
  setScale(_s: number) { return this; }
  on(_event: string, _handler: Function) { return this; }
  destroy() {}
}

// Mock text
class MockText {
  x: number;
  y: number;
  text: string;

  constructor(x: number, y: number, text: string, _style?: any) {
    this.x = x;
    this.y = y;
    this.text = text;
  }

  setOrigin(_x: number, _y?: number) { return this; }
  setShadow(_x: number, _y: number, _c: string, _b: number) { return this; }
  setText(text: string) { this.text = text; return this; }
  setScrollFactor(_x: number) { return this; }
  setDepth(_d: number) { return this; }
  destroy() {}
}

// Mock container
class MockContainer {
  x: number;
  y: number;
  visible: boolean = true;
  active: boolean = true;
  depth: number = 0;
  alpha: number = 1;
  children: any[] = [];

  constructor(_scene: any, x: number, y: number) {
    this.x = x;
    this.y = y;
  }

  add(child: any | any[]) {
    if (Array.isArray(child)) {
      this.children.push(...child);
    } else {
      this.children.push(child);
    }
    return this;
  }

  setVisible(visible: boolean) { this.visible = visible; return this; }
  setActive(active: boolean) { this.active = active; return this; }
  setDepth(depth: number) { this.depth = depth; return this; }
  setScrollFactor(_x: number) { return this; }
  setAlpha(alpha: number) { this.alpha = alpha; return this; }
  destroy() { this.children = []; }
}

// Create mock scene
function createMockScene() {
  const eventListeners = new Map<string, Function[]>();

  return {
    scale: { width: 800, height: 600 },
    add: {
      existing: vi.fn((obj: any) => obj),
      graphics: vi.fn(() => new MockGraphics()),
      rectangle: vi.fn((x, y, w, h, c, a) => new MockRectangle(x, y, w, h, c, a)),
      circle: vi.fn((x, y, r, c, a) => new MockCircle(x, y, r, c, a)),
      text: vi.fn((x, y, t, s) => new MockText(x, y, t, s)),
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
      emit: vi.fn((event: string, ...args: any[]) => {
        const handlers = eventListeners.get(event);
        if (handlers) handlers.forEach(h => h(...args));
      }),
      _listeners: eventListeners,
    },
    textures: {
      exists: vi.fn(() => true),
    },
  };
}

// Simplified FriendshipUI for testing
class FriendshipUI {
  private scene: any;
  private friendshipSystem: FriendshipSystem;
  private isVisibleState: boolean = false;
  private mascotCards: Map<MascotId, any> = new Map();
  private container: MockContainer;

  constructor(scene: any) {
    this.scene = scene;
    this.friendshipSystem = FriendshipSystem.getInstance();
    this.container = new MockContainer(scene, 0, 0);
    scene.add.existing(this.container);

    this.createUI();
    this.container.setVisible(false);
    this.container.setActive(false);
  }

  private createUI(): void {
    // Create cards for all mascots
    const mascotIds = getAllMascotIds();
    mascotIds.forEach((mascotId) => {
      const card = { mascotId, level: 1, progress: 0, talkedToday: false, giftGiven: false };
      this.mascotCards.set(mascotId, card);
    });
  }

  public show(): void {
    this.updateAllCards();
    this.isVisibleState = true;
    this.container.setVisible(true);
    this.container.setActive(true);
    this.scene.events.emit('friendshipUIOpened');
  }

  public hide(): void {
    this.isVisibleState = false;
    this.container.setVisible(false);
    this.container.setActive(false);
    this.scene.events.emit('friendshipUIClosed');
  }

  public toggle(): void {
    if (this.isVisibleState) {
      this.hide();
    } else {
      this.show();
    }
  }

  private updateAllCards(): void {
    for (const [mascotId, card] of this.mascotCards) {
      const friendship = this.friendshipSystem.getFriendship(mascotId);
      if (friendship) {
        card.level = friendship.level;
        card.progress = this.friendshipSystem.getLevelProgress(mascotId);
        card.talkedToday = friendship.talkedToday;
        card.giftGiven = friendship.dailyGiftGiven;
      }
    }
  }

  public isShowing(): boolean {
    return this.isVisibleState;
  }

  public getMascotCards(): Map<MascotId, any> {
    return this.mascotCards;
  }

  public onMascotClick(mascotId: MascotId): void {
    this.scene.events.emit('openMascotDetail', mascotId);
  }

  public destroy(): void {
    this.mascotCards.clear();
    this.container.destroy();
  }
}

describe('FriendshipUI', () => {
  let mockScene: ReturnType<typeof createMockScene>;
  let friendshipUI: FriendshipUI;

  beforeEach(() => {
    FriendshipSystem.reset();
    EventBus.reset();
    MapManager.reset();

    mockScene = createMockScene();
    friendshipUI = new FriendshipUI(mockScene);
  });

  afterEach(() => {
    friendshipUI.destroy();
  });

  describe('initialization', () => {
    it('should start hidden', () => {
      expect(friendshipUI.isShowing()).toBe(false);
    });

    it('should create cards for all 6 mascots', () => {
      const cards = friendshipUI.getMascotCards();
      expect(cards.size).toBe(6);
    });

    it('should have card for each mascot', () => {
      const cards = friendshipUI.getMascotCards();
      const allMascots = getAllMascotIds();

      allMascots.forEach(mascotId => {
        expect(cards.has(mascotId)).toBe(true);
      });
    });
  });

  describe('show()', () => {
    it('should set visibility to true', () => {
      friendshipUI.show();
      expect(friendshipUI.isShowing()).toBe(true);
    });

    it('should emit friendshipUIOpened event', () => {
      friendshipUI.show();
      expect(mockScene.events.emit).toHaveBeenCalledWith('friendshipUIOpened');
    });

    it('should update all mascot cards with current data', () => {
      const friendshipSystem = FriendshipSystem.getInstance();
      friendshipSystem.addPoints(MascotId.CATBBI, 50, 'other');

      friendshipUI.show();

      const cards = friendshipUI.getMascotCards();
      const catbbiCard = cards.get(MascotId.CATBBI);
      expect(catbbiCard.progress).toBeGreaterThan(0);
    });
  });

  describe('hide()', () => {
    it('should set visibility to false', () => {
      friendshipUI.show();
      friendshipUI.hide();
      expect(friendshipUI.isShowing()).toBe(false);
    });

    it('should emit friendshipUIClosed event', () => {
      friendshipUI.show();
      friendshipUI.hide();
      expect(mockScene.events.emit).toHaveBeenCalledWith('friendshipUIClosed');
    });
  });

  describe('toggle()', () => {
    it('should show when hidden', () => {
      friendshipUI.toggle();
      expect(friendshipUI.isShowing()).toBe(true);
    });

    it('should hide when showing', () => {
      friendshipUI.show();
      friendshipUI.toggle();
      expect(friendshipUI.isShowing()).toBe(false);
    });
  });

  describe('mascot card click', () => {
    it('should emit openMascotDetail event with mascot ID', () => {
      friendshipUI.onMascotClick(MascotId.DALRING);
      expect(mockScene.events.emit).toHaveBeenCalledWith('openMascotDetail', MascotId.DALRING);
    });
  });

  describe('card data updates', () => {
    it('should reflect friendship level in cards', () => {
      const friendshipSystem = FriendshipSystem.getInstance();
      // Add enough points to level up
      friendshipSystem.addPoints(MascotId.CATBBI, 100, 'other');

      friendshipUI.show();

      const cards = friendshipUI.getMascotCards();
      const catbbiCard = cards.get(MascotId.CATBBI);
      expect(catbbiCard.level).toBe(2);
    });

    it('should reflect talked today status', () => {
      const friendshipSystem = FriendshipSystem.getInstance();
      friendshipSystem.recordTalk(MascotId.DALRING);

      friendshipUI.show();

      const cards = friendshipUI.getMascotCards();
      const dalringCard = cards.get(MascotId.DALRING);
      expect(dalringCard.talkedToday).toBe(true);
    });

    it('should reflect gift given status', () => {
      const friendshipSystem = FriendshipSystem.getInstance();
      // Manually set gift given
      const friendship = friendshipSystem.getFriendship(MascotId.SAMHANI);
      if (friendship) {
        (friendship as any).dailyGiftGiven = true;
      }

      friendshipUI.show();

      const cards = friendshipUI.getMascotCards();
      const samhaniCard = cards.get(MascotId.SAMHANI);
      expect(samhaniCard.giftGiven).toBe(true);
    });
  });

  describe('cleanup', () => {
    it('should clear mascot cards on destroy', () => {
      friendshipUI.destroy();
      expect(friendshipUI.getMascotCards().size).toBe(0);
    });
  });

  describe('all mascots represented', () => {
    it('should have Catbbi card', () => {
      expect(friendshipUI.getMascotCards().has(MascotId.CATBBI)).toBe(true);
    });

    it('should have Dalring card', () => {
      expect(friendshipUI.getMascotCards().has(MascotId.DALRING)).toBe(true);
    });

    it('should have MyngMyng card', () => {
      expect(friendshipUI.getMascotCards().has(MascotId.MYNGMYNG)).toBe(true);
    });

    it('should have Hantatpung card', () => {
      expect(friendshipUI.getMascotCards().has(MascotId.HANTATPUNG)).toBe(true);
    });

    it('should have Samhani card', () => {
      expect(friendshipUI.getMascotCards().has(MascotId.SAMHANI)).toBe(true);
    });

    it('should have Woonbaby card', () => {
      expect(friendshipUI.getMascotCards().has(MascotId.WOONBABY)).toBe(true);
    });
  });
});
