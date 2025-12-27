import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { SaveService, SaveData } from '../../systems/SaveService';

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

describe('SaveService', () => {
  let saveService: SaveService;
  const mockLocalStorage: Record<string, string> = {};

  // Create mock localStorage
  const mockLocalStorageInstance = {
    getItem: (key: string) => mockLocalStorage[key] || null,
    setItem: (key: string, value: string) => { mockLocalStorage[key] = value; },
    removeItem: (key: string) => { delete mockLocalStorage[key]; },
    clear: () => { Object.keys(mockLocalStorage).forEach(key => delete mockLocalStorage[key]); },
    key: (index: number) => Object.keys(mockLocalStorage)[index] || null,
    get length() { return Object.keys(mockLocalStorage).length; },
  };

  beforeEach(() => {
    // Clear mock storage
    Object.keys(mockLocalStorage).forEach(key => delete mockLocalStorage[key]);

    // Mock localStorage globally
    Object.defineProperty(global, 'localStorage', {
      value: mockLocalStorageInstance,
      writable: true,
      configurable: true,
    });

    // Reset singleton
    SaveService.reset();
    saveService = SaveService.getInstance();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('singleton pattern', () => {
    it('should return the same instance', () => {
      const instance1 = SaveService.getInstance();
      const instance2 = SaveService.getInstance();
      expect(instance1).toBe(instance2);
    });

    it('should create new instance after reset', () => {
      const instance1 = SaveService.getInstance();
      SaveService.reset();
      const instance2 = SaveService.getInstance();
      expect(instance1).not.toBe(instance2);
    });
  });

  describe('constants', () => {
    it('should have correct max slots', () => {
      expect(saveService.getMaxSlots()).toBe(3);
    });

    it('should have a save version', () => {
      expect(saveService.getSaveVersion()).toBe('1.0.0');
    });
  });

  describe('createEmptySaveData', () => {
    it('should create valid empty save data', () => {
      const data = saveService.createEmptySaveData(1, 'TestPlayer');

      expect(data.meta.slot).toBe(1);
      expect(data.meta.playerName).toBe('TestPlayer');
      expect(data.meta.day).toBe(1);
      expect(data.meta.season).toBe('Spring');
      expect(data.meta.year).toBe(1);
      expect(data.meta.playtime).toBe(0);
      expect(data.time.hour).toBe(6);
      expect(data.player.energy).toBe(100);
      expect(data.player.money).toBe(500);
    });

    it('should use default player name when not provided', () => {
      const data = saveService.createEmptySaveData(2);
      expect(data.meta.playerName).toBe('Player');
    });

    it('should have empty arrays for collections', () => {
      const data = saveService.createEmptySaveData(1);

      expect(data.inventory.mainSlots).toEqual([]);
      expect(data.friendships).toEqual({});
      expect(data.memory.collectedFragments).toEqual([]);
      expect(data.achievements).toEqual([]);
    });

    it('should initialize statistics to zero', () => {
      const data = saveService.createEmptySaveData(1);

      expect(data.statistics.cropsHarvested).toBe(0);
      expect(data.statistics.fishCaught).toBe(0);
      expect(data.statistics.monstersDefeated).toBe(0);
      expect(data.statistics.totalEarnings).toBe(0);
    });
  });

  describe('local storage operations', () => {
    describe('saveLocal', () => {
      it('should save data to localStorage', () => {
        const data = saveService.createEmptySaveData(1, 'TestPlayer');
        const result = saveService.saveLocal(1, data);

        expect(result.success).toBe(true);
        expect(mockLocalStorage['bbnexdo_save_1']).toBeDefined();
      });

      it('should update lastSaved timestamp', () => {
        const data = saveService.createEmptySaveData(1);
        const beforeSave = new Date(data.meta.lastSaved);

        // Small delay to ensure timestamp differs
        saveService.saveLocal(1, data);

        const saved = JSON.parse(mockLocalStorage['bbnexdo_save_1']) as SaveData;
        const afterSave = new Date(saved.meta.lastSaved);

        expect(afterSave.getTime()).toBeGreaterThanOrEqual(beforeSave.getTime());
      });

      it('should update version', () => {
        const data = saveService.createEmptySaveData(1);
        data.meta.version = 'old_version';

        saveService.saveLocal(1, data);

        const saved = JSON.parse(mockLocalStorage['bbnexdo_save_1']) as SaveData;
        expect(saved.meta.version).toBe('1.0.0');
      });
    });

    describe('loadLocal', () => {
      it('should load data from localStorage', () => {
        const data = saveService.createEmptySaveData(1, 'LoadTest');
        saveService.saveLocal(1, data);

        const result = saveService.loadLocal(1);

        expect(result.success).toBe(true);
        expect(result.data?.meta.playerName).toBe('LoadTest');
      });

      it('should return error for non-existent save', () => {
        const result = saveService.loadLocal(99);

        expect(result.success).toBe(false);
        expect(result.error).toBe('Save not found');
      });

      it('should return error for invalid JSON', () => {
        mockLocalStorage['bbnexdo_save_1'] = 'invalid json{{{';

        const result = saveService.loadLocal(1);

        expect(result.success).toBe(false);
        expect(result.error).toBeDefined();
      });
    });

    describe('deleteLocal', () => {
      it('should delete save from localStorage', () => {
        const data = saveService.createEmptySaveData(1);
        saveService.saveLocal(1, data);

        const result = saveService.deleteLocal(1);

        expect(result.success).toBe(true);
        expect(mockLocalStorage['bbnexdo_save_1']).toBeUndefined();
      });

      it('should succeed even if save does not exist', () => {
        const result = saveService.deleteLocal(99);
        expect(result.success).toBe(true);
      });
    });

    describe('hasLocalSave', () => {
      it('should return true when save exists', () => {
        const data = saveService.createEmptySaveData(1);
        saveService.saveLocal(1, data);

        expect(saveService.hasLocalSave(1)).toBe(true);
      });

      it('should return false when save does not exist', () => {
        expect(saveService.hasLocalSave(99)).toBe(false);
      });
    });

    describe('listLocalSaves', () => {
      it('should list all local saves', () => {
        saveService.saveLocal(1, saveService.createEmptySaveData(1, 'Player1'));
        saveService.saveLocal(2, saveService.createEmptySaveData(2, 'Player2'));

        const saves = saveService.listLocalSaves();

        expect(saves.length).toBe(2);
        expect(saves.some(s => s.playerName === 'Player1')).toBe(true);
        expect(saves.some(s => s.playerName === 'Player2')).toBe(true);
      });

      it('should return empty array when no saves exist', () => {
        const saves = saveService.listLocalSaves();
        expect(saves).toEqual([]);
      });

      it('should skip invalid saves', () => {
        mockLocalStorage['bbnexdo_save_1'] = 'invalid json';
        saveService.saveLocal(2, saveService.createEmptySaveData(2, 'Valid'));

        const saves = saveService.listLocalSaves();

        expect(saves.length).toBe(1);
        expect(saves[0].playerName).toBe('Valid');
      });
    });
  });

  describe('cloud operations', () => {
    it('should return error when supabase is not configured', async () => {
      const data = saveService.createEmptySaveData(1);
      const result = await saveService.uploadSave(1, data);

      expect(result.success).toBe(false);
      expect(result.error).toContain('not available');
    });

    it('should indicate cloud is not available when not configured', async () => {
      const available = await saveService.isCloudAvailable();
      expect(available).toBe(false);
    });
  });

  describe('export/import', () => {
    describe('exportSave', () => {
      it('should export save as JSON string', () => {
        const data = saveService.createEmptySaveData(1, 'ExportTest');
        saveService.saveLocal(1, data);

        const result = saveService.exportSave(1);

        expect(result.success).toBe(true);
        expect(result.data).toBeDefined();
        expect(result.filename).toContain('bbnexdo_save_slot1');
        expect(result.filename).toContain('ExportTest');
        expect(result.filename).toMatch(/\.json$/);
      });

      it('should return error for non-existent save', () => {
        const result = saveService.exportSave(99);

        expect(result.success).toBe(false);
        expect(result.error).toBeDefined();
      });

      it('should produce valid JSON', () => {
        const data = saveService.createEmptySaveData(1, 'JSONTest');
        saveService.saveLocal(1, data);

        const result = saveService.exportSave(1);
        const parsed = JSON.parse(result.data!);

        expect(parsed.meta.playerName).toBe('JSONTest');
      });
    });

    describe('importSave', () => {
      it('should import valid JSON save', () => {
        const data = saveService.createEmptySaveData(1, 'ImportTest');
        const jsonString = JSON.stringify(data);

        const result = saveService.importSave(2, jsonString);

        expect(result.success).toBe(true);
        expect(saveService.hasLocalSave(2)).toBe(true);
      });

      it('should update slot number to target slot', () => {
        const data = saveService.createEmptySaveData(1, 'SlotTest');
        const jsonString = JSON.stringify(data);

        saveService.importSave(3, jsonString);

        const loaded = saveService.loadLocal(3);
        expect(loaded.data?.meta.slot).toBe(3);
      });

      it('should return error for invalid JSON', () => {
        const result = saveService.importSave(1, 'not valid json');

        expect(result.success).toBe(false);
        expect(result.error).toContain('Invalid JSON');
      });

      it('should return error for invalid save structure', () => {
        const invalidData = JSON.stringify({ foo: 'bar' });
        const result = saveService.importSave(1, invalidData);

        expect(result.success).toBe(false);
        expect(result.error).toContain('Invalid save file');
      });
    });
  });

  describe('formatPlaytime', () => {
    it('should format minutes only', () => {
      expect(saveService.formatPlaytime(300)).toBe('5m');
      expect(saveService.formatPlaytime(59 * 60)).toBe('59m');
    });

    it('should format hours and minutes', () => {
      expect(saveService.formatPlaytime(3600)).toBe('1h 0m');
      expect(saveService.formatPlaytime(3660)).toBe('1h 1m');
      expect(saveService.formatPlaytime(7230)).toBe('2h 0m');
    });

    it('should handle zero', () => {
      expect(saveService.formatPlaytime(0)).toBe('0m');
    });
  });

  describe('formatLastSaved', () => {
    it('should format just now', () => {
      const now = new Date().toISOString();
      expect(saveService.formatLastSaved(now)).toBe('Just now');
    });

    it('should format minutes ago', () => {
      const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();
      expect(saveService.formatLastSaved(fiveMinutesAgo)).toBe('5m ago');
    });

    it('should format hours ago', () => {
      const threeHoursAgo = new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString();
      expect(saveService.formatLastSaved(threeHoursAgo)).toBe('3h ago');
    });

    it('should format days ago', () => {
      const twoDaysAgo = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString();
      expect(saveService.formatLastSaved(twoDaysAgo)).toBe('2d ago');
    });

    it('should format as date for old saves', () => {
      const twoWeeksAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString();
      const formatted = saveService.formatLastSaved(twoWeeksAgo);
      expect(formatted).not.toContain('ago');
    });
  });

  describe('sync operations', () => {
    describe('syncSaves', () => {
      it('should return empty conflicts when no cloud available', async () => {
        saveService.saveLocal(1, saveService.createEmptySaveData(1));

        const result = await saveService.syncSaves();

        // When cloud is not available, local saves are just marked as synced
        expect(result.success).toBe(true);
        expect(result.conflicts.length).toBe(0);
      });
    });

    describe('resolveConflict', () => {
      it('should use local version when specified', async () => {
        const localData = saveService.createEmptySaveData(1, 'LocalVersion');
        saveService.saveLocal(1, localData);

        const result = await saveService.resolveConflict(1, 'local');

        // Should succeed even without cloud (just uploads to cloud which fails gracefully)
        expect(result.success).toBe(false); // No cloud configured
      });

      it('should return error when no local save exists for local resolution', async () => {
        const result = await saveService.resolveConflict(99, 'local');

        expect(result.success).toBe(false);
        expect(result.error).toContain('Could not load local');
      });
    });
  });
});
