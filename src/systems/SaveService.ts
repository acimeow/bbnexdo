import { supabase, isSupabaseConfigured } from '../auth/supabase';
import { AuthService } from '../auth/AuthService';

/**
 * Save slot metadata
 */
export interface SaveSlotMeta {
  slot: number;
  playerName: string;
  day: number;
  season: string;
  year: number;
  location: string;
  playtime: number; // in seconds
  lastSaved: string; // ISO timestamp
  version: string;
}

/**
 * Complete save data structure
 */
export interface SaveData {
  meta: SaveSlotMeta;
  time: {
    minute: number;
    hour: number;
    day: number;
    season: string;
    year: number;
    totalDays: number;
  };
  player: {
    energy: number;
    maxEnergy: number;
    money: number;
    position: { x: number; y: number };
    currentMapId: string;
  };
  inventory: {
    mainSlots: Array<{ itemId: string | null; quantity: number }>;
    toolbarSlots: Array<{ itemId: string | null; quantity: number }>;
    selectedToolbarIndex: number;
  };
  friendships: Record<string, {
    mascotId: string;
    level: number;
    points: number;
    totalPoints: number;
    dailyGiftGiven: boolean;
    talkedToday: boolean;
    heartEventsCompleted: number[];
    firstMeetingComplete: boolean;
  }>;
  storyFlags: {
    flags: Record<string, boolean | number | string>;
    completedEvents: string[];
    secretsFound: string[];
    choicesMade: Record<string, string>;
  };
  memory: {
    collectedFragments: string[];
    viewedFragments: string[];
    storyProgress: number;
  };
  farmStates: Record<string, any>; // Per-map farm states
  achievements: string[];
  statistics: {
    cropsHarvested: number;
    fishCaught: number;
    monstersDefeated: number;
    daysPlayed: number;
    totalEarnings: number;
  };
}

/**
 * Conflict resolution options
 */
export type ConflictResolution = 'cloud' | 'local' | 'newest';

/**
 * Sync result
 */
export interface SyncResult {
  success: boolean;
  conflicts: Array<{
    slot: number;
    cloudSave: SaveSlotMeta | null;
    localSave: SaveSlotMeta | null;
  }>;
  synced: number[];
}

/**
 * SaveService - Handles cloud and local save operations
 *
 * Cloud operations:
 * - uploadSave(slot, data)
 * - downloadSave(slot)
 * - listSaves()
 * - deleteSave(slot)
 *
 * Local operations:
 * - saveLocal(slot, data) - localStorage
 * - loadLocal(slot)
 * - listLocalSaves()
 *
 * Sync logic:
 * - syncSaves() - compare cloud vs local
 * - resolveConflict(cloudSave, localSave)
 */
export class SaveService {
  private static instance: SaveService | null = null;
  private readonly LOCAL_STORAGE_PREFIX = 'bbnexdo_save_';
  private readonly SAVE_VERSION = '1.0.0';
  private readonly MAX_SLOTS = 3;

  private authService: AuthService;

  private constructor() {
    this.authService = AuthService.getInstance();
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): SaveService {
    if (!SaveService.instance) {
      SaveService.instance = new SaveService();
    }
    return SaveService.instance;
  }

  // =============================================================
  // CLOUD OPERATIONS
  // =============================================================

  /**
   * Upload save to cloud
   */
  public async uploadSave(slot: number, data: SaveData): Promise<{ success: boolean; error?: string }> {
    if (!isSupabaseConfigured() || !supabase) {
      return { success: false, error: 'Cloud saves not available - Supabase not configured' };
    }

    const user = await this.authService.getCurrentUser();
    if (!user) {
      return { success: false, error: 'Not logged in' };
    }

    try {
      // Update metadata
      data.meta.lastSaved = new Date().toISOString();
      data.meta.version = this.SAVE_VERSION;

      const { error } = await supabase
        .from('game_saves')
        .upsert({
          user_id: user.id,
          slot_number: slot,
          save_data: data,
          player_name: data.meta.playerName,
          day: data.meta.day,
          season: data.meta.season,
          year: data.meta.year,
          location: data.meta.location,
          playtime: data.meta.playtime,
          last_saved: data.meta.lastSaved,
          version: this.SAVE_VERSION,
        }, {
          onConflict: 'user_id,slot_number',
        });

      if (error) {
        console.error('Cloud save error:', error);
        return { success: false, error: error.message };
      }

      return { success: true };
    } catch (error) {
      console.error('Cloud save exception:', error);
      return { success: false, error: (error as Error).message };
    }
  }

  /**
   * Download save from cloud
   */
  public async downloadSave(slot: number): Promise<{ success: boolean; data?: SaveData; error?: string }> {
    if (!isSupabaseConfigured() || !supabase) {
      return { success: false, error: 'Cloud saves not available' };
    }

    const user = await this.authService.getCurrentUser();
    if (!user) {
      return { success: false, error: 'Not logged in' };
    }

    try {
      const { data, error } = await supabase
        .from('game_saves')
        .select('save_data')
        .eq('user_id', user.id)
        .eq('slot_number', slot)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          // No rows found
          return { success: false, error: 'Save not found' };
        }
        return { success: false, error: error.message };
      }

      return { success: true, data: data.save_data as SaveData };
    } catch (error) {
      console.error('Cloud load exception:', error);
      return { success: false, error: (error as Error).message };
    }
  }

  /**
   * List all cloud saves for current user
   */
  public async listCloudSaves(): Promise<{ success: boolean; saves?: SaveSlotMeta[]; error?: string }> {
    if (!isSupabaseConfigured() || !supabase) {
      return { success: false, error: 'Cloud saves not available' };
    }

    const user = await this.authService.getCurrentUser();
    if (!user) {
      return { success: false, error: 'Not logged in' };
    }

    try {
      const { data, error } = await supabase
        .from('game_saves')
        .select('slot_number, player_name, day, season, year, location, playtime, last_saved, version')
        .eq('user_id', user.id)
        .order('slot_number');

      if (error) {
        return { success: false, error: error.message };
      }

      const saves: SaveSlotMeta[] = data.map(row => ({
        slot: row.slot_number,
        playerName: row.player_name,
        day: row.day,
        season: row.season,
        year: row.year,
        location: row.location,
        playtime: row.playtime,
        lastSaved: row.last_saved,
        version: row.version,
      }));

      return { success: true, saves };
    } catch (error) {
      console.error('Cloud list exception:', error);
      return { success: false, error: (error as Error).message };
    }
  }

  /**
   * Delete cloud save
   */
  public async deleteCloudSave(slot: number): Promise<{ success: boolean; error?: string }> {
    if (!isSupabaseConfigured() || !supabase) {
      return { success: false, error: 'Cloud saves not available' };
    }

    const user = await this.authService.getCurrentUser();
    if (!user) {
      return { success: false, error: 'Not logged in' };
    }

    try {
      const { error } = await supabase
        .from('game_saves')
        .delete()
        .eq('user_id', user.id)
        .eq('slot_number', slot);

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true };
    } catch (error) {
      console.error('Cloud delete exception:', error);
      return { success: false, error: (error as Error).message };
    }
  }

  // =============================================================
  // LOCAL OPERATIONS
  // =============================================================

  /**
   * Save to localStorage
   */
  public saveLocal(slot: number, data: SaveData): { success: boolean; error?: string } {
    try {
      // Update metadata
      data.meta.lastSaved = new Date().toISOString();
      data.meta.version = this.SAVE_VERSION;

      const key = `${this.LOCAL_STORAGE_PREFIX}${slot}`;
      localStorage.setItem(key, JSON.stringify(data));

      return { success: true };
    } catch (error) {
      console.error('Local save error:', error);
      // Handle quota exceeded error
      if ((error as Error).name === 'QuotaExceededError') {
        return { success: false, error: 'Storage full - please delete old saves' };
      }
      return { success: false, error: (error as Error).message };
    }
  }

  /**
   * Load from localStorage
   */
  public loadLocal(slot: number): { success: boolean; data?: SaveData; error?: string } {
    try {
      const key = `${this.LOCAL_STORAGE_PREFIX}${slot}`;
      const stored = localStorage.getItem(key);

      if (!stored) {
        return { success: false, error: 'Save not found' };
      }

      const data = JSON.parse(stored) as SaveData;
      return { success: true, data };
    } catch (error) {
      console.error('Local load error:', error);
      return { success: false, error: (error as Error).message };
    }
  }

  /**
   * List all local saves
   */
  public listLocalSaves(): SaveSlotMeta[] {
    const saves: SaveSlotMeta[] = [];

    for (let slot = 1; slot <= this.MAX_SLOTS; slot++) {
      const key = `${this.LOCAL_STORAGE_PREFIX}${slot}`;
      const stored = localStorage.getItem(key);

      if (stored) {
        try {
          const data = JSON.parse(stored) as SaveData;
          saves.push(data.meta);
        } catch (error) {
          console.error(`Error parsing local save ${slot}:`, error);
        }
      }
    }

    return saves;
  }

  /**
   * Delete local save
   */
  public deleteLocal(slot: number): { success: boolean; error?: string } {
    try {
      const key = `${this.LOCAL_STORAGE_PREFIX}${slot}`;
      localStorage.removeItem(key);
      return { success: true };
    } catch (error) {
      console.error('Local delete error:', error);
      return { success: false, error: (error as Error).message };
    }
  }

  /**
   * Check if local save exists
   */
  public hasLocalSave(slot: number): boolean {
    const key = `${this.LOCAL_STORAGE_PREFIX}${slot}`;
    return localStorage.getItem(key) !== null;
  }

  // =============================================================
  // SYNC LOGIC
  // =============================================================

  /**
   * Sync saves between cloud and local
   * Returns list of conflicts that need resolution
   */
  public async syncSaves(): Promise<SyncResult> {
    const result: SyncResult = {
      success: true,
      conflicts: [],
      synced: [],
    };

    // Get cloud saves
    const cloudResult = await this.listCloudSaves();
    const cloudSaves = new Map<number, SaveSlotMeta>();
    if (cloudResult.success && cloudResult.saves) {
      cloudResult.saves.forEach(save => cloudSaves.set(save.slot, save));
    }

    // Get local saves
    const localSaves = new Map<number, SaveSlotMeta>();
    this.listLocalSaves().forEach(save => localSaves.set(save.slot, save));

    // Check each slot for conflicts
    const allSlots = new Set([...cloudSaves.keys(), ...localSaves.keys()]);

    for (const slot of allSlots) {
      const cloudSave = cloudSaves.get(slot) || null;
      const localSave = localSaves.get(slot) || null;

      if (cloudSave && localSave) {
        // Both exist - check for conflict
        const cloudTime = new Date(cloudSave.lastSaved).getTime();
        const localTime = new Date(localSave.lastSaved).getTime();

        // If timestamps differ by more than 1 second, it's a conflict
        if (Math.abs(cloudTime - localTime) > 1000) {
          result.conflicts.push({ slot, cloudSave, localSave });
        } else {
          result.synced.push(slot);
        }
      } else if (cloudSave && !localSave) {
        // Only cloud exists - download to local
        const downloadResult = await this.downloadSave(slot);
        if (downloadResult.success && downloadResult.data) {
          this.saveLocal(slot, downloadResult.data);
          result.synced.push(slot);
        }
      } else if (!cloudSave && localSave) {
        // Only local exists - upload to cloud
        const localData = this.loadLocal(slot);
        if (localData.success && localData.data) {
          await this.uploadSave(slot, localData.data);
          result.synced.push(slot);
        }
      }
    }

    return result;
  }

  /**
   * Resolve a save conflict
   */
  public async resolveConflict(
    slot: number,
    resolution: ConflictResolution
  ): Promise<{ success: boolean; error?: string }> {
    const cloudResult = await this.downloadSave(slot);
    const localResult = this.loadLocal(slot);

    if (resolution === 'cloud') {
      // Use cloud version - overwrite local
      if (cloudResult.success && cloudResult.data) {
        this.saveLocal(slot, cloudResult.data);
        return { success: true };
      }
      return { success: false, error: 'Could not download cloud save' };
    }

    if (resolution === 'local') {
      // Use local version - overwrite cloud
      if (localResult.success && localResult.data) {
        return this.uploadSave(slot, localResult.data);
      }
      return { success: false, error: 'Could not load local save' };
    }

    // Use newest
    if (cloudResult.success && localResult.success && cloudResult.data && localResult.data) {
      const cloudTime = new Date(cloudResult.data.meta.lastSaved).getTime();
      const localTime = new Date(localResult.data.meta.lastSaved).getTime();

      if (cloudTime > localTime) {
        this.saveLocal(slot, cloudResult.data);
      } else {
        await this.uploadSave(slot, localResult.data);
      }
      return { success: true };
    }

    return { success: false, error: 'Could not compare saves' };
  }

  // =============================================================
  // EXPORT/IMPORT
  // =============================================================

  /**
   * Export save as JSON file
   */
  public exportSave(slot: number): { success: boolean; data?: string; filename?: string; error?: string } {
    const result = this.loadLocal(slot);
    if (!result.success || !result.data) {
      return { success: false, error: result.error || 'Save not found' };
    }

    const jsonString = JSON.stringify(result.data, null, 2);
    const filename = `bbnexdo_save_slot${slot}_${result.data.meta.playerName}_${new Date().toISOString().split('T')[0]}.json`;

    return { success: true, data: jsonString, filename };
  }

  /**
   * Import save from JSON file
   */
  public importSave(slot: number, jsonString: string): { success: boolean; error?: string } {
    try {
      const data = JSON.parse(jsonString) as SaveData;

      // Validate structure
      if (!data.meta || !data.time || !data.player) {
        return { success: false, error: 'Invalid save file structure' };
      }

      // Update slot number to target slot
      data.meta.slot = slot;

      // Save locally
      return this.saveLocal(slot, data);
    } catch (error) {
      console.error('Import error:', error);
      return { success: false, error: 'Invalid JSON file' };
    }
  }

  // =============================================================
  // UTILITY
  // =============================================================

  /**
   * Get maximum number of save slots
   */
  public getMaxSlots(): number {
    return this.MAX_SLOTS;
  }

  /**
   * Get save version
   */
  public getSaveVersion(): string {
    return this.SAVE_VERSION;
  }

  /**
   * Check if cloud saves are available
   */
  public async isCloudAvailable(): Promise<boolean> {
    if (!isSupabaseConfigured()) {
      return false;
    }
    const user = await this.authService.getCurrentUser();
    return user !== null;
  }

  /**
   * Format playtime for display
   */
  public formatPlaytime(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  }

  /**
   * Format last saved time for display
   */
  public formatLastSaved(isoString: string): string {
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) {
      return 'Just now';
    } else if (diffMins < 60) {
      return `${diffMins}m ago`;
    } else if (diffHours < 24) {
      return `${diffHours}h ago`;
    } else if (diffDays < 7) {
      return `${diffDays}d ago`;
    } else {
      return date.toLocaleDateString();
    }
  }

  /**
   * Create empty save data structure
   */
  public createEmptySaveData(slot: number, playerName: string = 'Player'): SaveData {
    return {
      meta: {
        slot,
        playerName,
        day: 1,
        season: 'Spring',
        year: 1,
        location: 'Village',
        playtime: 0,
        lastSaved: new Date().toISOString(),
        version: this.SAVE_VERSION,
      },
      time: {
        minute: 0,
        hour: 6,
        day: 1,
        season: 'Spring',
        year: 1,
        totalDays: 1,
      },
      player: {
        energy: 100,
        maxEnergy: 100,
        money: 500,
        position: { x: 320, y: 320 },
        currentMapId: 'village',
      },
      inventory: {
        mainSlots: [],
        toolbarSlots: [],
        selectedToolbarIndex: 0,
      },
      friendships: {},
      storyFlags: {
        flags: {},
        completedEvents: [],
        secretsFound: [],
        choicesMade: {},
      },
      memory: {
        collectedFragments: [],
        viewedFragments: [],
        storyProgress: 0,
      },
      farmStates: {},
      achievements: [],
      statistics: {
        cropsHarvested: 0,
        fishCaught: 0,
        monstersDefeated: 0,
        daysPlayed: 0,
        totalEarnings: 0,
      },
    };
  }

  /**
   * Reset singleton (for testing)
   */
  public static reset(): void {
    SaveService.instance = null;
  }
}
