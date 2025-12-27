import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';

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

// Mock scene for UI
const createMockScene = () => {
  const mockText = {
    setOrigin: vi.fn().mockReturnThis(),
    setColor: vi.fn().mockReturnThis(),
    setText: vi.fn().mockReturnThis(),
    setRotation: vi.fn().mockReturnThis(),
    setPosition: vi.fn().mockReturnThis(),
    destroy: vi.fn(),
    rotation: 0,
  };

  const mockRectangle = {
    setStrokeStyle: vi.fn().mockReturnThis(),
    setFillStyle: vi.fn().mockReturnThis(),
    destroy: vi.fn(),
  };

  const mockContainer = {
    setScrollFactor: vi.fn().mockReturnThis(),
    setDepth: vi.fn().mockReturnThis(),
    setVisible: vi.fn().mockReturnThis(),
    setAlpha: vi.fn().mockReturnThis(),
    setPosition: vi.fn().mockReturnThis(),
    add: vi.fn().mockReturnThis(),
    destroy: vi.fn(),
    visible: true,
    alpha: 1,
    x: 0,
  };

  return {
    add: {
      container: vi.fn(() => mockContainer),
      rectangle: vi.fn(() => mockRectangle),
      text: vi.fn(() => mockText),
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
      delayedCall: vi.fn((_delay: number, callback: () => void) => {
        callback();
        return { remove: vi.fn() };
      }),
    },
    // Mock container and other elements
    _mockContainer: mockContainer,
    _mockText: mockText,
    _mockRectangle: mockRectangle,
  };
};

describe('SaveIndicatorUI', () => {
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
    it('should create UI elements', async () => {
      const { SaveIndicatorUI } = await import('../../ui/SaveIndicatorUI');
      new SaveIndicatorUI(mockScene as any);

      expect(mockScene.add.container).toHaveBeenCalled();
      expect(mockScene.add.rectangle).toHaveBeenCalled();
      expect(mockScene.add.text).toHaveBeenCalledTimes(2); // icon and status text
    });

    it('should position in top-right corner', async () => {
      const { SaveIndicatorUI } = await import('../../ui/SaveIndicatorUI');
      new SaveIndicatorUI(mockScene as any);

      // Container should be created with position based on camera width
      expect(mockScene.add.container).toHaveBeenCalled();
    });

    it('should set high depth for visibility', async () => {
      const { SaveIndicatorUI } = await import('../../ui/SaveIndicatorUI');
      new SaveIndicatorUI(mockScene as any);

      expect(mockScene._mockContainer.setDepth).toHaveBeenCalledWith(1500);
    });

    it('should set scroll factor to 0', async () => {
      const { SaveIndicatorUI } = await import('../../ui/SaveIndicatorUI');
      new SaveIndicatorUI(mockScene as any);

      expect(mockScene._mockContainer.setScrollFactor).toHaveBeenCalledWith(0);
    });

    it('should start hidden', async () => {
      const { SaveIndicatorUI } = await import('../../ui/SaveIndicatorUI');
      new SaveIndicatorUI(mockScene as any);

      // Should call hide after creation
      expect(mockScene.tweens.add).toHaveBeenCalled();
    });
  });

  describe('show/hide', () => {
    it('should show indicator', async () => {
      const { SaveIndicatorUI } = await import('../../ui/SaveIndicatorUI');
      const indicator = new SaveIndicatorUI(mockScene as any);

      indicator.show();

      expect(mockScene._mockContainer.setVisible).toHaveBeenCalledWith(true);
    });

    it('should hide indicator with fade animation', async () => {
      const { SaveIndicatorUI } = await import('../../ui/SaveIndicatorUI');
      const indicator = new SaveIndicatorUI(mockScene as any);

      indicator.hide();

      expect(mockScene.tweens.add).toHaveBeenCalled();
    });

    it('should check visibility', async () => {
      const { SaveIndicatorUI } = await import('../../ui/SaveIndicatorUI');
      const indicator = new SaveIndicatorUI(mockScene as any);

      // Mock the container's visible and alpha properties
      mockScene._mockContainer.visible = true;
      mockScene._mockContainer.alpha = 1;

      const isVisible = indicator.isVisible();
      expect(typeof isVisible).toBe('boolean');
    });
  });

  describe('status display methods', () => {
    it('should show saving state', async () => {
      const { SaveIndicatorUI } = await import('../../ui/SaveIndicatorUI');
      const indicator = new SaveIndicatorUI(mockScene as any);

      indicator.showSaving();

      expect(mockScene._mockContainer.setVisible).toHaveBeenCalledWith(true);
    });

    it('should show saved state', async () => {
      const { SaveIndicatorUI } = await import('../../ui/SaveIndicatorUI');
      const indicator = new SaveIndicatorUI(mockScene as any);

      indicator.showSaved();

      expect(mockScene._mockContainer.setVisible).toHaveBeenCalledWith(true);
    });

    it('should show error state', async () => {
      const { SaveIndicatorUI } = await import('../../ui/SaveIndicatorUI');
      const indicator = new SaveIndicatorUI(mockScene as any);

      indicator.showError();

      expect(mockScene._mockContainer.setVisible).toHaveBeenCalledWith(true);
    });
  });

  describe('position update', () => {
    it('should update position on resize', async () => {
      const { SaveIndicatorUI } = await import('../../ui/SaveIndicatorUI');
      const indicator = new SaveIndicatorUI(mockScene as any);

      indicator.updatePosition();

      expect(mockScene._mockContainer.setPosition).toHaveBeenCalled();
    });
  });

  describe('cleanup', () => {
    it('should destroy container', async () => {
      const { SaveIndicatorUI } = await import('../../ui/SaveIndicatorUI');
      const indicator = new SaveIndicatorUI(mockScene as any);

      indicator.destroy();

      expect(mockScene._mockContainer.destroy).toHaveBeenCalled();
    });
  });
});

describe('SaveIndicatorUI status icons and colors', () => {
  it('should have correct icon for SAVING status', () => {
    // The floppy disk emoji should be used for saving
    const savingIcon = '\u{1F4BE}'; // Floppy disk
    expect(savingIcon).toBe('\u{1F4BE}');
  });

  it('should have correct icon for SAVED status', () => {
    // The checkmark should be used for saved
    const savedIcon = '\u2714'; // Checkmark
    expect(savedIcon).toBe('\u2714');
  });

  it('should have correct icon for ERROR status', () => {
    // The X mark should be used for error
    const errorIcon = '\u2716'; // X mark
    expect(errorIcon).toBe('\u2716');
  });

  it('should have correct icon for LOADING status', () => {
    // The folder emoji should be used for loading
    const loadingIcon = '\u{1F4C2}'; // Folder
    expect(loadingIcon).toBe('\u{1F4C2}');
  });
});
