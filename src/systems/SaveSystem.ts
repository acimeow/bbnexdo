import Phaser from 'phaser';
import { SaveService, SaveData, SaveSlotMeta } from './SaveService';
import { TimeSystem, SerializedTimeData } from './TimeSystem';
import { PlayerStats } from './PlayerStats';
import { InventorySystem, SerializedInventory } from './InventorySystem';
import { FriendshipSystem, MascotFriendship } from './FriendshipSystem';
import { StoryFlags, SerializedStoryFlags } from './StoryFlags';
import { MemorySystem, SerializedMemoryData } from './MemorySystem';
import { MapManager } from './MapManager';
import { MapId } from '../data/maps';

/**
 * Save status for UI display
 */
export enum SaveStatus {
  IDLE = 'idle',
  SAVING = 'saving',
  SAVED = 'saved',
  ERROR = 'error',
  LOADING = 'loading',
}

/**
 * Auto-save configuration
 */
export interface AutoSaveConfig {
  enabled: boolean;
  intervalMinutes: number;
  saveOnDayEnd: boolean;
  saveOnLevelUp: boolean;
  saveOnHeartEvent: boolean;
  saveOnFragmentCollected: boolean;
  saveOnAchievement: boolean;
}

/**
 * Game statistics tracking
 */
export interface GameStatistics {
  cropsHarvested: number;
  fishCaught: number;
  monstersDefeated: number;
  daysPlayed: number;
  totalEarnings: number;
  sessionStartTime: number;
  totalPlaytime: number;
}

/**
 * SaveSystem - Main save orchestration system
 *
 * Features:
 * - Collects data from all game systems
 * - Auto-save at intervals and on events
 * - Cloud + local backup saves
 * - Save/load/delete operations
 * - Export/import functionality
 * - Conflict resolution
 *
 * Events:
 * - saveStarted
 * - saveCompleted
 * - saveFailed
 * - loadStarted
 * - loadCompleted
 * - loadFailed
 * - statusChanged
 */
export class SaveSystem extends Phaser.Events.EventEmitter {
  private static instance: SaveSystem | null = null;

  private saveService: SaveService;
  private currentSlot: number = 1;
  private status: SaveStatus = SaveStatus.IDLE;
  private autoSaveTimer?: Phaser.Time.TimerEvent;
  private beforeUnloadHandler?: (e: BeforeUnloadEvent) => void;

  // Game system references (set when game starts)
  private timeSystem?: TimeSystem;
  private playerStats?: PlayerStats;
  private inventorySystem?: InventorySystem;
  private friendshipSystem?: FriendshipSystem;
  private storyFlags?: StoryFlags;
  private memorySystem?: MemorySystem;
  private mapManager?: MapManager;
  private scene?: Phaser.Scene;
  private player?: { x: number; y: number };

  // Auto-save configuration
  private autoSaveConfig: AutoSaveConfig = {
    enabled: true,
    intervalMinutes: 5,
    saveOnDayEnd: true,
    saveOnLevelUp: true,
    saveOnHeartEvent: true,
    saveOnFragmentCollected: true,
    saveOnAchievement: true,
  };

  // Statistics tracking
  private statistics: GameStatistics = {
    cropsHarvested: 0,
    fishCaught: 0,
    monstersDefeated: 0,
    daysPlayed: 0,
    totalEarnings: 0,
    sessionStartTime: Date.now(),
    totalPlaytime: 0,
  };

  // Player name (set on new game or load)
  private playerName: string = 'Player';

  private constructor() {
    super();
    this.saveService = SaveService.getInstance();
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): SaveSystem {
    if (!SaveSystem.instance) {
      SaveSystem.instance = new SaveSystem();
    }
    return SaveSystem.instance;
  }

  // =============================================================
  // INITIALIZATION
  // =============================================================

  /**
   * Initialize save system with game systems
   */
  public initialize(
    scene: Phaser.Scene,
    timeSystem: TimeSystem,
    playerStats: PlayerStats,
    player: { x: number; y: number }
  ): void {
    this.scene = scene;
    this.timeSystem = timeSystem;
    this.playerStats = playerStats;
    this.player = player;

    // Get singleton systems
    this.inventorySystem = InventorySystem.getInstance();
    this.friendshipSystem = FriendshipSystem.getInstance();
    this.storyFlags = StoryFlags.getInstance();
    this.memorySystem = MemorySystem.getInstance();
    this.mapManager = MapManager.getInstance();

    // Set session start time
    this.statistics.sessionStartTime = Date.now();

    // Set up auto-save timer
    if (this.autoSaveConfig.enabled) {
      this.startAutoSave();
    }

    // Set up beforeunload handler for browser close/refresh
    this.setupBeforeUnloadHandler();

    // Set up event listeners for auto-save triggers
    this.setupEventListeners();
  }

  /**
   * Start auto-save timer
   */
  private startAutoSave(): void {
    if (!this.scene) return;

    // Stop existing timer
    if (this.autoSaveTimer) {
      this.autoSaveTimer.remove();
    }

    // Create new timer (convert minutes to milliseconds)
    const intervalMs = this.autoSaveConfig.intervalMinutes * 60 * 1000;
    this.autoSaveTimer = this.scene.time.addEvent({
      delay: intervalMs,
      callback: () => this.autoSave(),
      loop: true,
    });
  }

  /**
   * Stop auto-save timer
   */
  private stopAutoSave(): void {
    if (this.autoSaveTimer) {
      this.autoSaveTimer.remove();
      this.autoSaveTimer = undefined;
    }
  }

  /**
   * Set up beforeunload handler to save on browser close
   */
  private setupBeforeUnloadHandler(): void {
    this.beforeUnloadHandler = (_e: BeforeUnloadEvent) => {
      // Synchronous save to localStorage
      this.saveLocal(this.currentSlot);
    };

    window.addEventListener('beforeunload', this.beforeUnloadHandler);
  }

  /**
   * Set up event listeners for auto-save triggers
   */
  private setupEventListeners(): void {
    // Day end
    if (this.timeSystem && this.autoSaveConfig.saveOnDayEnd) {
      this.timeSystem.events.on('dayEnd', () => {
        this.autoSave('dayEnd');
      });
    }

    // Level up
    if (this.friendshipSystem && this.autoSaveConfig.saveOnLevelUp) {
      this.friendshipSystem.on('levelUp', () => {
        this.autoSave('levelUp');
      });
    }

    // Heart event
    if (this.friendshipSystem && this.autoSaveConfig.saveOnHeartEvent) {
      this.friendshipSystem.on('heartEventCompleted', () => {
        this.autoSave('heartEvent');
      });
    }

    // Fragment collected
    if (this.memorySystem && this.autoSaveConfig.saveOnFragmentCollected) {
      this.memorySystem.on('fragmentCollected', () => {
        this.autoSave('fragmentCollected');
      });
    }
  }

  // =============================================================
  // SAVE OPERATIONS
  // =============================================================

  /**
   * Save game to current slot (cloud + local)
   */
  public async saveGame(slot?: number): Promise<{ success: boolean; error?: string }> {
    const targetSlot = slot ?? this.currentSlot;

    this.setStatus(SaveStatus.SAVING);
    this.emit('saveStarted', targetSlot);

    try {
      // Collect all game data
      const saveData = this.collectSaveData(targetSlot);

      // Save locally first (guaranteed)
      const localResult = this.saveService.saveLocal(targetSlot, saveData);
      if (!localResult.success) {
        this.setStatus(SaveStatus.ERROR);
        this.emit('saveFailed', localResult.error);
        return localResult;
      }

      // Try cloud save (may fail if offline)
      const cloudAvailable = await this.saveService.isCloudAvailable();
      if (cloudAvailable) {
        const cloudResult = await this.saveService.uploadSave(targetSlot, saveData);
        if (!cloudResult.success) {
          console.warn('Cloud save failed, local save succeeded:', cloudResult.error);
          // Don't fail the overall save, just log warning
        }
      }

      this.currentSlot = targetSlot;
      this.setStatus(SaveStatus.SAVED);
      this.emit('saveCompleted', targetSlot);

      // Reset status after delay
      if (this.scene) {
        this.scene.time.delayedCall(2000, () => {
          if (this.status === SaveStatus.SAVED) {
            this.setStatus(SaveStatus.IDLE);
          }
        });
      }

      return { success: true };
    } catch (error) {
      console.error('Save error:', error);
      this.setStatus(SaveStatus.ERROR);
      this.emit('saveFailed', (error as Error).message);
      return { success: false, error: (error as Error).message };
    }
  }

  /**
   * Auto-save (internal use)
   */
  private async autoSave(trigger?: string): Promise<void> {
    console.log(`Auto-save triggered${trigger ? ` by ${trigger}` : ''}`);
    await this.saveGame(this.currentSlot);
  }

  /**
   * Save locally only (synchronous, for beforeunload)
   */
  private saveLocal(slot: number): void {
    try {
      const saveData = this.collectSaveData(slot);
      this.saveService.saveLocal(slot, saveData);
    } catch (error) {
      console.error('Emergency save failed:', error);
    }
  }

  /**
   * Collect all game data into SaveData structure
   */
  private collectSaveData(slot: number): SaveData {
    // Update playtime
    const sessionTime = Math.floor((Date.now() - this.statistics.sessionStartTime) / 1000);
    this.statistics.totalPlaytime += sessionTime;
    this.statistics.sessionStartTime = Date.now();

    // Get current location name
    const currentMapId = this.mapManager?.getCurrentMapId() || MapId.VILLAGE;
    const mapData = this.mapManager?.getMapData(currentMapId);
    const locationName = mapData?.displayName || 'Village';

    // Collect time data
    const timeData = this.timeSystem?.serialize() || {
      minute: 0,
      hour: 6,
      day: 1,
      season: 'Spring',
      year: 1,
      totalDays: 1,
    };

    // Collect inventory data
    const inventoryData = this.inventorySystem?.serialize() || {
      mainSlots: [],
      toolbarSlots: [],
      selectedToolbarIndex: 0,
    };

    // Collect friendship data
    const friendshipData = this.friendshipSystem?.serialize() || {};

    // Collect story flags
    const storyFlagsData = this.storyFlags?.serialize() || {
      flags: {},
      completedEvents: [],
      secretsFound: [],
      choicesMade: {},
    };

    // Collect memory data (convert FragmentId enum to strings for save format)
    const rawMemoryData = this.memorySystem?.serialize();
    const memoryData = rawMemoryData ? {
      collectedFragments: rawMemoryData.collectedFragments.map(f => String(f)),
      viewedFragments: rawMemoryData.viewedFragments.map(f => String(f)),
      storyProgress: rawMemoryData.storyProgress,
    } : {
      collectedFragments: [] as string[],
      viewedFragments: [] as string[],
      storyProgress: 0,
    };

    // Collect farm states from map manager
    const farmStates = this.collectFarmStates();

    return {
      meta: {
        slot,
        playerName: this.playerName,
        day: timeData.day,
        season: timeData.season,
        year: timeData.year,
        location: locationName,
        playtime: this.statistics.totalPlaytime,
        lastSaved: new Date().toISOString(),
        version: this.saveService.getSaveVersion(),
      },
      time: {
        minute: timeData.minute,
        hour: timeData.hour,
        day: timeData.day,
        season: timeData.season,
        year: timeData.year,
        totalDays: timeData.totalDays,
      },
      player: {
        energy: this.playerStats?.getEnergy() || 100,
        maxEnergy: this.playerStats?.getMaxEnergy() || 100,
        money: this.playerStats?.getMoney() || 500,
        position: {
          x: this.player?.x || 320,
          y: this.player?.y || 320,
        },
        currentMapId: currentMapId,
      },
      inventory: inventoryData,
      friendships: friendshipData,
      storyFlags: storyFlagsData,
      memory: memoryData,
      farmStates,
      achievements: [], // Future: achievement system
      statistics: {
        cropsHarvested: this.statistics.cropsHarvested,
        fishCaught: this.statistics.fishCaught,
        monstersDefeated: this.statistics.monstersDefeated,
        daysPlayed: timeData.totalDays,
        totalEarnings: this.statistics.totalEarnings,
      },
    };
  }

  /**
   * Collect farm states from all maps
   */
  private collectFarmStates(): Record<string, any> {
    const farmStates: Record<string, any> = {};

    if (this.mapManager) {
      // Get farm states for all maps that have farms
      const mapIds = [
        MapId.VILLAGE,
        MapId.SHELLY_ISLAND,
        // Add other maps with farms
      ];

      for (const mapId of mapIds) {
        const state = this.mapManager.loadFarmState(mapId);
        if (state) {
          farmStates[mapId] = state;
        }
      }
    }

    return farmStates;
  }

  // =============================================================
  // LOAD OPERATIONS
  // =============================================================

  /**
   * Load game from slot (tries cloud first, falls back to local)
   */
  public async loadGame(slot: number): Promise<{ success: boolean; data?: SaveData; error?: string }> {
    this.setStatus(SaveStatus.LOADING);
    this.emit('loadStarted', slot);

    try {
      let saveData: SaveData | undefined;

      // Try cloud first
      const cloudAvailable = await this.saveService.isCloudAvailable();
      if (cloudAvailable) {
        const cloudResult = await this.saveService.downloadSave(slot);
        if (cloudResult.success && cloudResult.data) {
          saveData = cloudResult.data;
        }
      }

      // Fall back to local
      if (!saveData) {
        const localResult = this.saveService.loadLocal(slot);
        if (localResult.success && localResult.data) {
          saveData = localResult.data;
        } else {
          this.setStatus(SaveStatus.ERROR);
          this.emit('loadFailed', 'Save not found');
          return { success: false, error: 'Save not found' };
        }
      }

      // Restore game state
      this.restoreSaveData(saveData);
      this.currentSlot = slot;

      this.setStatus(SaveStatus.IDLE);
      this.emit('loadCompleted', slot, saveData);

      return { success: true, data: saveData };
    } catch (error) {
      console.error('Load error:', error);
      this.setStatus(SaveStatus.ERROR);
      this.emit('loadFailed', (error as Error).message);
      return { success: false, error: (error as Error).message };
    }
  }

  /**
   * Restore game state from save data
   */
  private restoreSaveData(data: SaveData): void {
    // Set player name
    this.playerName = data.meta.playerName;

    // Restore time
    if (this.timeSystem && data.time) {
      this.timeSystem.deserialize(data.time as SerializedTimeData);
    }

    // Restore player stats
    if (this.playerStats && data.player) {
      this.playerStats.setEnergy(data.player.energy);
      this.playerStats.setMaxEnergy(data.player.maxEnergy);
      this.playerStats.setMoney(data.player.money);
    }

    // Restore inventory
    if (this.inventorySystem && data.inventory) {
      this.inventorySystem.deserialize(data.inventory as SerializedInventory);
    }

    // Restore friendships
    if (this.friendshipSystem && data.friendships) {
      this.friendshipSystem.deserialize(data.friendships as Record<string, MascotFriendship>);
    }

    // Restore story flags
    if (this.storyFlags && data.storyFlags) {
      this.storyFlags.deserialize(data.storyFlags as SerializedStoryFlags);
    }

    // Restore memory (convert strings back to FragmentId)
    if (this.memorySystem && data.memory) {
      // The save format uses strings, convert back to FragmentId for deserialize
      const memoryDataForDeserialize: SerializedMemoryData = {
        collectedFragments: data.memory.collectedFragments.map(s => parseInt(s) as unknown as import('../data/memoryFragments').FragmentId),
        viewedFragments: data.memory.viewedFragments.map(s => parseInt(s) as unknown as import('../data/memoryFragments').FragmentId),
        storyProgress: data.memory.storyProgress,
      };
      this.memorySystem.deserialize(memoryDataForDeserialize);
    }

    // Restore farm states
    if (this.mapManager && data.farmStates) {
      for (const [mapId, state] of Object.entries(data.farmStates)) {
        this.mapManager.saveFarmState(mapId as MapId, state);
      }
    }

    // Restore statistics
    if (data.statistics) {
      this.statistics.cropsHarvested = data.statistics.cropsHarvested;
      this.statistics.fishCaught = data.statistics.fishCaught;
      this.statistics.monstersDefeated = data.statistics.monstersDefeated;
      this.statistics.totalEarnings = data.statistics.totalEarnings;
      this.statistics.totalPlaytime = data.meta.playtime;
    }
  }

  // =============================================================
  // SLOT MANAGEMENT
  // =============================================================

  /**
   * Get all save slots (combined cloud + local)
   */
  public async getSaveSlots(): Promise<Array<SaveSlotMeta | null>> {
    const slots: Array<SaveSlotMeta | null> = [null, null, null];
    const maxSlots = this.saveService.getMaxSlots();

    // Get local saves
    const localSaves = this.saveService.listLocalSaves();
    for (const save of localSaves) {
      if (save.slot >= 1 && save.slot <= maxSlots) {
        slots[save.slot - 1] = save;
      }
    }

    // Get cloud saves (may have newer data)
    const cloudAvailable = await this.saveService.isCloudAvailable();
    if (cloudAvailable) {
      const cloudResult = await this.saveService.listCloudSaves();
      if (cloudResult.success && cloudResult.saves) {
        for (const cloudSave of cloudResult.saves) {
          if (cloudSave.slot >= 1 && cloudSave.slot <= maxSlots) {
            const localSave = slots[cloudSave.slot - 1];
            // Use cloud if no local, or if cloud is newer
            if (!localSave || new Date(cloudSave.lastSaved) > new Date(localSave.lastSaved)) {
              slots[cloudSave.slot - 1] = cloudSave;
            }
          }
        }
      }
    }

    return slots;
  }

  /**
   * Delete save from slot
   */
  public async deleteSave(slot: number): Promise<{ success: boolean; error?: string }> {
    // Delete local
    const localResult = this.saveService.deleteLocal(slot);

    // Delete cloud
    const cloudAvailable = await this.saveService.isCloudAvailable();
    if (cloudAvailable) {
      await this.saveService.deleteCloudSave(slot);
    }

    this.emit('saveDeleted', slot);
    return localResult;
  }

  // =============================================================
  // EXPORT/IMPORT
  // =============================================================

  /**
   * Export save as downloadable JSON file
   */
  public exportSave(slot: number): void {
    const result = this.saveService.exportSave(slot);
    if (!result.success || !result.data || !result.filename) {
      console.error('Export failed:', result.error);
      return;
    }

    // Create download
    const blob = new Blob([result.data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = result.filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    this.emit('saveExported', slot);
  }

  /**
   * Import save from file
   */
  public async importSave(slot: number, file: File): Promise<{ success: boolean; error?: string }> {
    return new Promise((resolve) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        const content = e.target?.result as string;
        const result = this.saveService.importSave(slot, content);

        if (result.success) {
          this.emit('saveImported', slot);
        }

        resolve(result);
      };

      reader.onerror = () => {
        resolve({ success: false, error: 'Failed to read file' });
      };

      reader.readAsText(file);
    });
  }

  // =============================================================
  // STATUS & CONFIGURATION
  // =============================================================

  /**
   * Get current save status
   */
  public getStatus(): SaveStatus {
    return this.status;
  }

  /**
   * Set status and emit event
   */
  private setStatus(status: SaveStatus): void {
    this.status = status;
    this.emit('statusChanged', status);
  }

  /**
   * Get current slot
   */
  public getCurrentSlot(): number {
    return this.currentSlot;
  }

  /**
   * Set current slot
   */
  public setCurrentSlot(slot: number): void {
    this.currentSlot = slot;
  }

  /**
   * Get auto-save configuration
   */
  public getAutoSaveConfig(): AutoSaveConfig {
    return { ...this.autoSaveConfig };
  }

  /**
   * Update auto-save configuration
   */
  public setAutoSaveConfig(config: Partial<AutoSaveConfig>): void {
    this.autoSaveConfig = { ...this.autoSaveConfig, ...config };

    // Restart timer if interval changed
    if (config.intervalMinutes !== undefined || config.enabled !== undefined) {
      if (this.autoSaveConfig.enabled) {
        this.startAutoSave();
      } else {
        this.stopAutoSave();
      }
    }
  }

  /**
   * Get player name
   */
  public getPlayerName(): string {
    return this.playerName;
  }

  /**
   * Set player name
   */
  public setPlayerName(name: string): void {
    this.playerName = name;
  }

  // =============================================================
  // STATISTICS
  // =============================================================

  /**
   * Get game statistics
   */
  public getStatistics(): GameStatistics {
    return { ...this.statistics };
  }

  /**
   * Update a statistic
   */
  public incrementStat(stat: keyof Omit<GameStatistics, 'sessionStartTime' | 'totalPlaytime'>, amount: number = 1): void {
    (this.statistics[stat] as number) += amount;
  }

  /**
   * Get current playtime in seconds
   */
  public getPlaytime(): number {
    const sessionTime = Math.floor((Date.now() - this.statistics.sessionStartTime) / 1000);
    return this.statistics.totalPlaytime + sessionTime;
  }

  /**
   * Get formatted playtime
   */
  public getFormattedPlaytime(): string {
    return this.saveService.formatPlaytime(this.getPlaytime());
  }

  // =============================================================
  // SYNC
  // =============================================================

  /**
   * Sync saves between cloud and local
   */
  public async syncSaves(): Promise<{ conflicts: number; synced: number }> {
    const result = await this.saveService.syncSaves();
    return {
      conflicts: result.conflicts.length,
      synced: result.synced.length,
    };
  }

  // =============================================================
  // CLEANUP
  // =============================================================

  /**
   * Clean up save system
   */
  public destroy(): void {
    // Stop auto-save
    this.stopAutoSave();

    // Remove beforeunload handler
    if (this.beforeUnloadHandler) {
      window.removeEventListener('beforeunload', this.beforeUnloadHandler);
    }

    // Clear references
    this.timeSystem = undefined;
    this.playerStats = undefined;
    this.inventorySystem = undefined;
    this.friendshipSystem = undefined;
    this.storyFlags = undefined;
    this.memorySystem = undefined;
    this.mapManager = undefined;
    this.scene = undefined;
    this.player = undefined;

    // Remove event listeners
    this.removeAllListeners();
  }

  /**
   * Reset singleton (for testing)
   */
  public static reset(): void {
    if (SaveSystem.instance) {
      SaveSystem.instance.destroy();
      SaveSystem.instance = null;
    }
  }
}
