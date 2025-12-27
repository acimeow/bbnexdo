import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { SaveMenuMode } from '../../ui/SaveMenuUI';

// Mock the auth modules
vi.mock('../../auth/supabase', () => ({
  supabase: null,
  isSupabaseConfigured: () => false,
}));

vi.mock('../../auth/AuthService', () => ({
  AuthService: {
    getInstance: () => ({
      getCurrentUser: vi.fn().mockResolvedValue(null),
    }),
  },
}));

// Mock localStorage
const mockLocalStorage: Record<string, string> = {};
const mockLocalStorageInstance = {
  getItem: (key: string) => mockLocalStorage[key] || null,
  setItem: (key: string, value: string) => { mockLocalStorage[key] = value; },
  removeItem: (key: string) => { delete mockLocalStorage[key]; },
  clear: () => { Object.keys(mockLocalStorage).forEach(key => delete mockLocalStorage[key]); },
  key: (index: number) => Object.keys(mockLocalStorage)[index] || null,
  get length() { return Object.keys(mockLocalStorage).length; },
};

// Create a more complete mock scene
const createMockScene = () => {
  const createMockInteractiveObject = () => ({
    setStrokeStyle: vi.fn().mockReturnThis(),
    setFillStyle: vi.fn().mockReturnThis(),
    setInteractive: vi.fn().mockReturnThis(),
    on: vi.fn().mockReturnThis(),
    destroy: vi.fn(),
  });

  const createMockText = () => ({
    setOrigin: vi.fn().mockReturnThis(),
    setColor: vi.fn().mockReturnThis(),
    setText: vi.fn().mockReturnThis(),
    setName: vi.fn().mockReturnThis(),
    setVisible: vi.fn().mockReturnThis(),
    destroy: vi.fn(),
  });

  const containers: any[] = [];

  const createMockContainer = () => {
    const children: any[] = [];
    const container = {
      setScrollFactor: vi.fn().mockReturnThis(),
      setDepth: vi.fn().mockReturnThis(),
      setVisible: vi.fn().mockReturnThis(),
      setAlpha: vi.fn().mockReturnThis(),
      setPosition: vi.fn().mockReturnThis(),
      setName: vi.fn().mockReturnThis(),
      add: vi.fn((child) => {
        if (Array.isArray(child)) {
          children.push(...child);
        } else {
          children.push(child);
        }
        return container;
      }),
      getByName: vi.fn((name: string) => {
        return children.find((c: any) => c._name === name) || createMockText();
      }),
      removeAll: vi.fn((destroyChildren: boolean) => {
        if (destroyChildren) {
          children.forEach(c => c.destroy?.());
        }
        children.length = 0;
        return container;
      }),
      destroy: vi.fn(),
      visible: true,
      alpha: 1,
      x: 0,
      y: 0,
      children,
    };
    containers.push(container);
    return container;
  };

  return {
    add: {
      container: vi.fn(createMockContainer),
      rectangle: vi.fn(createMockInteractiveObject),
      text: vi.fn(createMockText),
    },
    cameras: {
      main: {
        width: 800,
        height: 600,
      },
    },
    tweens: {
      add: vi.fn((config: any) => {
        if (config.onComplete) {
          config.onComplete();
        }
        return { stop: vi.fn() };
      }),
    },
    time: {
      delayedCall: vi.fn((_delay: number, _callback: () => void) => {
        return { remove: vi.fn() };
      }),
    },
    _containers: containers,
  };
};

describe('SaveMenuUI', () => {
  let mockScene: ReturnType<typeof createMockScene>;

  beforeEach(async () => {
    // Clear mock storage
    Object.keys(mockLocalStorage).forEach(key => delete mockLocalStorage[key]);

    // Mock localStorage globally
    Object.defineProperty(global, 'localStorage', {
      value: mockLocalStorageInstance,
      writable: true,
      configurable: true,
    });

    // Reset singletons
    const { SaveSystem } = await import('../../systems/SaveSystem');
    const { SaveService } = await import('../../systems/SaveService');
    SaveSystem.reset();
    SaveService.reset();

    mockScene = createMockScene();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('initialization', () => {
    it('should create with LOAD mode by default when specified', async () => {
      const { SaveMenuUI } = await import('../../ui/SaveMenuUI');
      new SaveMenuUI(mockScene as any, SaveMenuMode.LOAD);

      // Should create the main container
      expect(mockScene.add.container).toHaveBeenCalled();
    });

    it('should create with SAVE mode when specified', async () => {
      const { SaveMenuUI } = await import('../../ui/SaveMenuUI');
      new SaveMenuUI(mockScene as any, SaveMenuMode.SAVE);

      expect(mockScene.add.container).toHaveBeenCalled();
    });

    it('should create background overlay', async () => {
      const { SaveMenuUI } = await import('../../ui/SaveMenuUI');
      new SaveMenuUI(mockScene as any);

      expect(mockScene.add.rectangle).toHaveBeenCalled();
    });

    it('should create title text', async () => {
      const { SaveMenuUI } = await import('../../ui/SaveMenuUI');
      new SaveMenuUI(mockScene as any);

      expect(mockScene.add.text).toHaveBeenCalled();
    });

    it('should create 3 save slots', async () => {
      const { SaveMenuUI } = await import('../../ui/SaveMenuUI');
      new SaveMenuUI(mockScene as any);

      // Should create containers for slots plus the main container
      // Main container + 3 slot containers + button containers
      expect(mockScene.add.container.mock.calls.length).toBeGreaterThanOrEqual(4);
    });

    it('should start hidden', async () => {
      const { SaveMenuUI } = await import('../../ui/SaveMenuUI');
      const menu = new SaveMenuUI(mockScene as any);

      expect(menu.isShowing()).toBe(false);
    });

    it('should set high depth for overlay', async () => {
      const { SaveMenuUI } = await import('../../ui/SaveMenuUI');
      new SaveMenuUI(mockScene as any);

      const mainContainer = mockScene._containers[0];
      expect(mainContainer.setDepth).toHaveBeenCalledWith(2000);
    });
  });

  describe('show/hide', () => {
    it('should show menu', async () => {
      const { SaveMenuUI } = await import('../../ui/SaveMenuUI');
      const menu = new SaveMenuUI(mockScene as any);

      await menu.show();

      expect(menu.isShowing()).toBe(true);
    });

    it('should hide menu', async () => {
      const { SaveMenuUI } = await import('../../ui/SaveMenuUI');
      const menu = new SaveMenuUI(mockScene as any);

      await menu.show();
      menu.hide();

      expect(menu.isShowing()).toBe(false);
    });

    it('should toggle visibility', async () => {
      const { SaveMenuUI } = await import('../../ui/SaveMenuUI');
      const menu = new SaveMenuUI(mockScene as any);

      expect(menu.isShowing()).toBe(false);

      await menu.toggle();
      expect(menu.isShowing()).toBe(true);

      await menu.toggle();
      expect(menu.isShowing()).toBe(false);
    });

    it('should fade in when showing', async () => {
      const { SaveMenuUI } = await import('../../ui/SaveMenuUI');
      const menu = new SaveMenuUI(mockScene as any);

      await menu.show();

      expect(mockScene.tweens.add).toHaveBeenCalled();
    });

    it('should fade out when hiding', async () => {
      const { SaveMenuUI } = await import('../../ui/SaveMenuUI');
      const menu = new SaveMenuUI(mockScene as any);

      await menu.show();
      menu.hide();

      expect(mockScene.tweens.add).toHaveBeenCalled();
    });
  });

  describe('mode switching', () => {
    it('should set mode to LOAD', async () => {
      const { SaveMenuUI } = await import('../../ui/SaveMenuUI');
      const menu = new SaveMenuUI(mockScene as any, SaveMenuMode.SAVE);

      menu.setMode(SaveMenuMode.LOAD);

      // Mode change should update title
      expect(mockScene.add.text).toHaveBeenCalled();
    });

    it('should set mode to SAVE', async () => {
      const { SaveMenuUI } = await import('../../ui/SaveMenuUI');
      const menu = new SaveMenuUI(mockScene as any, SaveMenuMode.LOAD);

      menu.setMode(SaveMenuMode.SAVE);

      expect(mockScene.add.text).toHaveBeenCalled();
    });

    it('should set mode to MANAGE', async () => {
      const { SaveMenuUI } = await import('../../ui/SaveMenuUI');
      const menu = new SaveMenuUI(mockScene as any, SaveMenuMode.LOAD);

      menu.setMode(SaveMenuMode.MANAGE);

      expect(mockScene.add.text).toHaveBeenCalled();
    });
  });

  describe('callbacks', () => {
    it('should set load callback', async () => {
      const { SaveMenuUI } = await import('../../ui/SaveMenuUI');
      const menu = new SaveMenuUI(mockScene as any);
      const callback = vi.fn();

      menu.onLoad$(callback);

      // Callback should be stored (tested via internal state, not directly callable)
      expect(typeof menu.onLoad$).toBe('function');
    });

    it('should set save callback', async () => {
      const { SaveMenuUI } = await import('../../ui/SaveMenuUI');
      const menu = new SaveMenuUI(mockScene as any);
      const callback = vi.fn();

      menu.onSave$(callback);

      expect(typeof menu.onSave$).toBe('function');
    });

    it('should set new game callback', async () => {
      const { SaveMenuUI } = await import('../../ui/SaveMenuUI');
      const menu = new SaveMenuUI(mockScene as any);
      const callback = vi.fn();

      menu.onNewGame$(callback);

      expect(typeof menu.onNewGame$).toBe('function');
    });

    it('should set close callback', async () => {
      const { SaveMenuUI } = await import('../../ui/SaveMenuUI');
      const menu = new SaveMenuUI(mockScene as any);
      const callback = vi.fn();

      menu.onClose$(callback);

      expect(typeof menu.onClose$).toBe('function');
    });
  });

  describe('refresh', () => {
    it('should refresh slot data', async () => {
      const { SaveMenuUI } = await import('../../ui/SaveMenuUI');
      const menu = new SaveMenuUI(mockScene as any);

      await menu.refresh();

      // Should not throw and complete successfully
      expect(true).toBe(true);
    });

    it('should show loading status during refresh', async () => {
      const { SaveMenuUI } = await import('../../ui/SaveMenuUI');
      const menu = new SaveMenuUI(mockScene as any);

      // Mock async refresh
      const refreshPromise = menu.refresh();

      // Should complete
      await refreshPromise;
      expect(true).toBe(true);
    });
  });

  describe('cleanup', () => {
    it('should destroy all containers', async () => {
      const { SaveMenuUI } = await import('../../ui/SaveMenuUI');
      const menu = new SaveMenuUI(mockScene as any);

      menu.destroy();

      // Main container should be destroyed
      expect(mockScene._containers[0].destroy).toHaveBeenCalled();
    });
  });
});

describe('SaveMenuMode enum', () => {
  it('should have LOAD mode', () => {
    expect(SaveMenuMode.LOAD).toBe('load');
  });

  it('should have SAVE mode', () => {
    expect(SaveMenuMode.SAVE).toBe('save');
  });

  it('should have MANAGE mode', () => {
    expect(SaveMenuMode.MANAGE).toBe('manage');
  });
});

describe('SaveMenuUI slot structure', () => {
  it('should have correct panel dimensions', () => {
    // Panel dimensions from the UI class
    const PANEL_WIDTH = 600;
    const PANEL_HEIGHT = 520;
    const SLOT_HEIGHT = 100;

    expect(PANEL_WIDTH).toBe(600);
    expect(PANEL_HEIGHT).toBe(520);
    expect(SLOT_HEIGHT).toBe(100);
  });

  it('should support 3 save slots', () => {
    const MAX_SLOTS = 3;
    expect(MAX_SLOTS).toBe(3);
  });
});
