import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { SaveSystem, SaveStatus } from '../../systems/SaveSystem';
import { SaveService } from '../../systems/SaveService';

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

// Create mock scene
const createMockScene = () => ({
  time: {
    addEvent: vi.fn((config: any) => ({
      remove: vi.fn(),
      ...config,
    })),
    delayedCall: vi.fn(),
  },
  events: {
    on: vi.fn(),
    once: vi.fn(),
    off: vi.fn(),
    emit: vi.fn(),
  },
});

// Create mock time system
const createMockTimeSystem = () => {
  const listeners = new Map<string, Function[]>();
  return {
    events: {
      on: vi.fn((event: string, fn: Function) => {
        if (!listeners.has(event)) {
          listeners.set(event, []);
        }
        listeners.get(event)!.push(fn);
      }),
      emit: vi.fn((event: string, ...args: any[]) => {
        const eventListeners = listeners.get(event);
        if (eventListeners) {
          eventListeners.forEach((fn) => fn(...args));
        }
      }),
    },
    serialize: vi.fn(() => ({
      minute: 30,
      hour: 10,
      day: 5,
      season: 'Summer',
      year: 1,
      totalDays: 33,
    })),
    deserialize: vi.fn(),
  };
};

// Create mock player stats
const createMockPlayerStats = () => ({
  getEnergy: vi.fn(() => 80),
  getMaxEnergy: vi.fn(() => 100),
  getMoney: vi.fn(() => 1500),
  setEnergy: vi.fn(),
  setMaxEnergy: vi.fn(),
  setMoney: vi.fn(),
});

// Create mock player
const createMockPlayer = () => ({
  x: 256,
  y: 320,
});

describe('SaveSystem', () => {
  let saveSystem: SaveSystem;
  let mockScene: any;
  let mockTimeSystem: any;
  let mockPlayerStats: any;
  let mockPlayer: any;

  beforeEach(() => {
    // Clear mock storage
    Object.keys(mockLocalStorage).forEach(key => delete mockLocalStorage[key]);

    // Mock localStorage globally
    Object.defineProperty(global, 'localStorage', {
      value: mockLocalStorageInstance,
      writable: true,
      configurable: true,
    });

    // Reset singletons
    SaveSystem.reset();
    SaveService.reset();

    // Create mocks
    mockScene = createMockScene();
    mockTimeSystem = createMockTimeSystem();
    mockPlayerStats = createMockPlayerStats();
    mockPlayer = createMockPlayer();

    // Get instance
    saveSystem = SaveSystem.getInstance();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('singleton pattern', () => {
    it('should return the same instance', () => {
      const instance1 = SaveSystem.getInstance();
      const instance2 = SaveSystem.getInstance();
      expect(instance1).toBe(instance2);
    });

    it('should create new instance after reset', () => {
      const instance1 = SaveSystem.getInstance();
      SaveSystem.reset();
      const instance2 = SaveSystem.getInstance();
      expect(instance1).not.toBe(instance2);
    });
  });

  describe('initialization', () => {
    it('should start with idle status', () => {
      expect(saveSystem.getStatus()).toBe(SaveStatus.IDLE);
    });

    it('should start with slot 1', () => {
      expect(saveSystem.getCurrentSlot()).toBe(1);
    });

    it('should have default auto-save config', () => {
      const config = saveSystem.getAutoSaveConfig();

      expect(config.enabled).toBe(true);
      expect(config.intervalMinutes).toBe(5);
      expect(config.saveOnDayEnd).toBe(true);
      expect(config.saveOnLevelUp).toBe(true);
      expect(config.saveOnHeartEvent).toBe(true);
      expect(config.saveOnFragmentCollected).toBe(true);
    });

    it('should have default player name', () => {
      expect(saveSystem.getPlayerName()).toBe('Player');
    });
  });

  describe('player name', () => {
    it('should set and get player name', () => {
      saveSystem.setPlayerName('TestHero');
      expect(saveSystem.getPlayerName()).toBe('TestHero');
    });
  });

  describe('current slot', () => {
    it('should set and get current slot', () => {
      saveSystem.setCurrentSlot(2);
      expect(saveSystem.getCurrentSlot()).toBe(2);
    });
  });

  describe('auto-save configuration', () => {
    it('should update auto-save config', () => {
      saveSystem.setAutoSaveConfig({
        enabled: false,
        intervalMinutes: 10,
      });

      const config = saveSystem.getAutoSaveConfig();
      expect(config.enabled).toBe(false);
      expect(config.intervalMinutes).toBe(10);
      // Other values should remain default
      expect(config.saveOnDayEnd).toBe(true);
    });

    it('should merge partial config with defaults', () => {
      saveSystem.setAutoSaveConfig({ saveOnLevelUp: false });

      const config = saveSystem.getAutoSaveConfig();
      expect(config.saveOnLevelUp).toBe(false);
      expect(config.enabled).toBe(true);
      expect(config.intervalMinutes).toBe(5);
    });
  });

  describe('statistics', () => {
    it('should initialize statistics to zero', () => {
      const stats = saveSystem.getStatistics();

      expect(stats.cropsHarvested).toBe(0);
      expect(stats.fishCaught).toBe(0);
      expect(stats.monstersDefeated).toBe(0);
      expect(stats.daysPlayed).toBe(0);
      expect(stats.totalEarnings).toBe(0);
    });

    it('should increment statistics', () => {
      saveSystem.incrementStat('cropsHarvested', 5);
      saveSystem.incrementStat('fishCaught');
      saveSystem.incrementStat('totalEarnings', 1000);

      const stats = saveSystem.getStatistics();
      expect(stats.cropsHarvested).toBe(5);
      expect(stats.fishCaught).toBe(1);
      expect(stats.totalEarnings).toBe(1000);
    });

    it('should return copy of statistics', () => {
      const stats1 = saveSystem.getStatistics();
      const stats2 = saveSystem.getStatistics();

      expect(stats1).not.toBe(stats2);
      expect(stats1).toEqual(stats2);
    });
  });

  describe('playtime', () => {
    it('should get current playtime', () => {
      const playtime = saveSystem.getPlaytime();
      expect(playtime).toBeGreaterThanOrEqual(0);
    });

    it('should get formatted playtime', () => {
      const formatted = saveSystem.getFormattedPlaytime();
      expect(formatted).toMatch(/^\d+m$|^\d+h \d+m$/);
    });
  });

  describe('save operations', () => {
    it('should save game to local storage', async () => {
      saveSystem.initialize(mockScene, mockTimeSystem, mockPlayerStats, mockPlayer);
      saveSystem.setPlayerName('SaveTest');

      const result = await saveSystem.saveGame(1);

      expect(result.success).toBe(true);
      expect(mockLocalStorage['bbnexdo_save_1']).toBeDefined();
    });

    it('should emit saveStarted event', async () => {
      saveSystem.initialize(mockScene, mockTimeSystem, mockPlayerStats, mockPlayer);

      const callback = vi.fn();
      saveSystem.on('saveStarted', callback);

      await saveSystem.saveGame(1);

      expect(callback).toHaveBeenCalledWith(1);
    });

    it('should emit saveCompleted event on success', async () => {
      saveSystem.initialize(mockScene, mockTimeSystem, mockPlayerStats, mockPlayer);

      const callback = vi.fn();
      saveSystem.on('saveCompleted', callback);

      await saveSystem.saveGame(1);

      expect(callback).toHaveBeenCalledWith(1);
    });

    it('should update status to SAVING during save', async () => {
      saveSystem.initialize(mockScene, mockTimeSystem, mockPlayerStats, mockPlayer);

      const statusCallback = vi.fn();
      saveSystem.on('statusChanged', statusCallback);

      await saveSystem.saveGame(1);

      expect(statusCallback).toHaveBeenCalledWith(SaveStatus.SAVING);
    });

    it('should use current slot when no slot specified', async () => {
      saveSystem.initialize(mockScene, mockTimeSystem, mockPlayerStats, mockPlayer);
      saveSystem.setCurrentSlot(2);

      await saveSystem.saveGame();

      expect(mockLocalStorage['bbnexdo_save_2']).toBeDefined();
    });

    it('should include time data in save', async () => {
      saveSystem.initialize(mockScene, mockTimeSystem, mockPlayerStats, mockPlayer);

      await saveSystem.saveGame(1);

      const saved = JSON.parse(mockLocalStorage['bbnexdo_save_1']);
      expect(saved.time.hour).toBe(10);
      expect(saved.time.day).toBe(5);
      expect(saved.time.season).toBe('Summer');
    });

    it('should include player stats in save', async () => {
      saveSystem.initialize(mockScene, mockTimeSystem, mockPlayerStats, mockPlayer);

      await saveSystem.saveGame(1);

      const saved = JSON.parse(mockLocalStorage['bbnexdo_save_1']);
      expect(saved.player.energy).toBe(80);
      expect(saved.player.maxEnergy).toBe(100);
      expect(saved.player.money).toBe(1500);
    });

    it('should include player position in save', async () => {
      saveSystem.initialize(mockScene, mockTimeSystem, mockPlayerStats, mockPlayer);

      await saveSystem.saveGame(1);

      const saved = JSON.parse(mockLocalStorage['bbnexdo_save_1']);
      expect(saved.player.position.x).toBe(256);
      expect(saved.player.position.y).toBe(320);
    });

    it('should include statistics in save', async () => {
      saveSystem.initialize(mockScene, mockTimeSystem, mockPlayerStats, mockPlayer);
      saveSystem.incrementStat('cropsHarvested', 10);
      saveSystem.incrementStat('fishCaught', 5);

      await saveSystem.saveGame(1);

      const saved = JSON.parse(mockLocalStorage['bbnexdo_save_1']);
      expect(saved.statistics.cropsHarvested).toBe(10);
      expect(saved.statistics.fishCaught).toBe(5);
    });
  });

  describe('load operations', () => {
    it('should load game from local storage', async () => {
      // First save
      saveSystem.initialize(mockScene, mockTimeSystem, mockPlayerStats, mockPlayer);
      saveSystem.setPlayerName('LoadTest');
      await saveSystem.saveGame(1);

      // Reset and load
      SaveSystem.reset();
      saveSystem = SaveSystem.getInstance();
      saveSystem.initialize(mockScene, mockTimeSystem, mockPlayerStats, mockPlayer);

      const result = await saveSystem.loadGame(1);

      expect(result.success).toBe(true);
      expect(result.data?.meta.playerName).toBe('LoadTest');
    });

    it('should emit loadStarted event', async () => {
      saveSystem.initialize(mockScene, mockTimeSystem, mockPlayerStats, mockPlayer);
      await saveSystem.saveGame(1);

      const callback = vi.fn();
      saveSystem.on('loadStarted', callback);

      await saveSystem.loadGame(1);

      expect(callback).toHaveBeenCalledWith(1);
    });

    it('should emit loadCompleted event on success', async () => {
      saveSystem.initialize(mockScene, mockTimeSystem, mockPlayerStats, mockPlayer);
      await saveSystem.saveGame(1);

      const callback = vi.fn();
      saveSystem.on('loadCompleted', callback);

      await saveSystem.loadGame(1);

      expect(callback).toHaveBeenCalled();
    });

    it('should emit loadFailed event on failure', async () => {
      saveSystem.initialize(mockScene, mockTimeSystem, mockPlayerStats, mockPlayer);

      const callback = vi.fn();
      saveSystem.on('loadFailed', callback);

      await saveSystem.loadGame(99);

      expect(callback).toHaveBeenCalled();
    });

    it('should restore time system on load', async () => {
      saveSystem.initialize(mockScene, mockTimeSystem, mockPlayerStats, mockPlayer);
      await saveSystem.saveGame(1);
      await saveSystem.loadGame(1);

      expect(mockTimeSystem.deserialize).toHaveBeenCalled();
    });

    it('should restore player stats on load', async () => {
      saveSystem.initialize(mockScene, mockTimeSystem, mockPlayerStats, mockPlayer);
      await saveSystem.saveGame(1);
      await saveSystem.loadGame(1);

      expect(mockPlayerStats.setEnergy).toHaveBeenCalled();
      expect(mockPlayerStats.setMoney).toHaveBeenCalled();
    });

    it('should update current slot on load', async () => {
      saveSystem.initialize(mockScene, mockTimeSystem, mockPlayerStats, mockPlayer);
      await saveSystem.saveGame(2);

      await saveSystem.loadGame(2);

      expect(saveSystem.getCurrentSlot()).toBe(2);
    });

    it('should restore player name on load', async () => {
      saveSystem.initialize(mockScene, mockTimeSystem, mockPlayerStats, mockPlayer);
      saveSystem.setPlayerName('NameTest');
      await saveSystem.saveGame(1);

      SaveSystem.reset();
      saveSystem = SaveSystem.getInstance();
      saveSystem.initialize(mockScene, mockTimeSystem, mockPlayerStats, mockPlayer);

      await saveSystem.loadGame(1);

      expect(saveSystem.getPlayerName()).toBe('NameTest');
    });
  });

  describe('delete operations', () => {
    it('should delete save from local storage', async () => {
      saveSystem.initialize(mockScene, mockTimeSystem, mockPlayerStats, mockPlayer);
      await saveSystem.saveGame(1);

      const result = await saveSystem.deleteSave(1);

      expect(result.success).toBe(true);
      expect(mockLocalStorage['bbnexdo_save_1']).toBeUndefined();
    });

    it('should emit saveDeleted event', async () => {
      saveSystem.initialize(mockScene, mockTimeSystem, mockPlayerStats, mockPlayer);
      await saveSystem.saveGame(1);

      const callback = vi.fn();
      saveSystem.on('saveDeleted', callback);

      await saveSystem.deleteSave(1);

      expect(callback).toHaveBeenCalledWith(1);
    });
  });

  describe('getSaveSlots', () => {
    it('should return array of 3 slots', async () => {
      const slots = await saveSystem.getSaveSlots();

      expect(slots.length).toBe(3);
    });

    it('should return null for empty slots', async () => {
      const slots = await saveSystem.getSaveSlots();

      expect(slots[0]).toBeNull();
      expect(slots[1]).toBeNull();
      expect(slots[2]).toBeNull();
    });

    it('should return save metadata for filled slots', async () => {
      saveSystem.initialize(mockScene, mockTimeSystem, mockPlayerStats, mockPlayer);
      saveSystem.setPlayerName('Slot1Player');
      await saveSystem.saveGame(1);

      const slots = await saveSystem.getSaveSlots();

      expect(slots[0]).not.toBeNull();
      expect(slots[0]?.playerName).toBe('Slot1Player');
      expect(slots[1]).toBeNull();
      expect(slots[2]).toBeNull();
    });
  });

  describe('sync operations', () => {
    it('should sync saves', async () => {
      const result = await saveSystem.syncSaves();

      expect(result).toHaveProperty('conflicts');
      expect(result).toHaveProperty('synced');
    });
  });

  describe('cleanup', () => {
    it('should destroy and reset', () => {
      saveSystem.initialize(mockScene, mockTimeSystem, mockPlayerStats, mockPlayer);

      saveSystem.destroy();

      // Should not throw after destroy
      expect(() => saveSystem.getStatus()).not.toThrow();
    });

    it('should remove event listeners on destroy', () => {
      const callback = vi.fn();
      saveSystem.on('saveCompleted', callback);

      saveSystem.destroy();

      // After destroy, emitting should not call the callback
      saveSystem.emit('saveCompleted', 1);
      expect(callback).not.toHaveBeenCalled();
    });
  });
});
