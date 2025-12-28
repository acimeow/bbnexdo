/**
 * Lazy Loading System for bbnexdo Chronicles
 *
 * Provides:
 * - Lazy loading for distant regions
 * - Asset prioritization
 * - Background loading
 * - Load progress tracking
 */

import Phaser from 'phaser';
import { MapId } from '../data/maps';

export enum LoadPriority {
  CRITICAL = 0,    // Must load immediately
  HIGH = 1,        // Load soon
  MEDIUM = 2,      // Load when convenient
  LOW = 3,         // Load in background
  DEFERRED = 4     // Load only when needed
}

export interface LoadTask {
  id: string;
  type: 'image' | 'audio' | 'json' | 'tilemap' | 'spritesheet';
  key: string;
  url: string;
  priority: LoadPriority;
  config?: Record<string, unknown>;
  loaded: boolean;
  loading: boolean;
}

export interface RegionAssets {
  mapId: MapId;
  textures: string[];
  audio: string[];
  tilemaps: string[];
  priority: LoadPriority;
}

type ProgressCallback = (progress: number, task: LoadTask) => void;
type CompleteCallback = (tasks: LoadTask[]) => void;

export class LazyLoader {
  private static instance: LazyLoader | null = null;

  private scene: Phaser.Scene | null = null;
  private loadQueue: LoadTask[] = [];
  private loadedAssets: Set<string> = new Set();
  private isLoading: boolean = false;
  private batchSize: number = 5;
  private loadInterval: number = 100; // ms between batches

  private progressCallbacks: ProgressCallback[] = [];
  private completeCallbacks: CompleteCallback[] = [];

  private regionAssets: Map<MapId, RegionAssets> = new Map();
  private adjacentRegions: Map<MapId, MapId[]> = new Map();

  private constructor() {
    this.initializeRegionData();
  }

  public static getInstance(): LazyLoader {
    if (!LazyLoader.instance) {
      LazyLoader.instance = new LazyLoader();
    }
    return LazyLoader.instance;
  }

  public static resetInstance(): void {
    if (LazyLoader.instance) {
      LazyLoader.instance.destroy();
      LazyLoader.instance = null;
    }
  }

  public initialize(scene: Phaser.Scene): void {
    this.scene = scene;
  }

  private initializeRegionData(): void {
    // Define region adjacencies for preloading
    this.adjacentRegions.set(MapId.VILLAGE, [MapId.NEXDO_CITY, MapId.SHELLY_ISLAND]);
    this.adjacentRegions.set(MapId.NEXDO_CITY, [MapId.VILLAGE, MapId.MINE]);
    this.adjacentRegions.set(MapId.SHELLY_ISLAND, [MapId.VILLAGE, MapId.UNDERWATER_KINGDOM]);
    this.adjacentRegions.set(MapId.MISTY_JUNGLE, [MapId.VILLAGE, MapId.SNOWMAN_KINGDOM]);
    this.adjacentRegions.set(MapId.SNOWMAN_KINGDOM, [MapId.MISTY_JUNGLE]);
    this.adjacentRegions.set(MapId.UNDERWATER_KINGDOM, [MapId.SHELLY_ISLAND]);
    this.adjacentRegions.set(MapId.MINE, [MapId.NEXDO_CITY]);

    // Define assets per region (placeholder - actual assets would come from game data)
    for (const mapId of Object.values(MapId)) {
      this.regionAssets.set(mapId, {
        mapId,
        textures: [`tileset_${mapId}`, `objects_${mapId}`],
        audio: [`music_${mapId}`, `ambience_${mapId}`],
        tilemaps: [`map_${mapId}`],
        priority: LoadPriority.MEDIUM
      });
    }
  }

  /**
   * Queue an asset for loading
   */
  public queueAsset(task: Omit<LoadTask, 'loaded' | 'loading'>): void {
    if (this.loadedAssets.has(task.key)) return;
    if (this.loadQueue.find(t => t.id === task.id)) return;

    this.loadQueue.push({
      ...task,
      loaded: false,
      loading: false
    });

    // Sort by priority
    this.loadQueue.sort((a, b) => a.priority - b.priority);
  }

  /**
   * Preload assets for a specific region
   */
  public preloadRegion(mapId: MapId, priority: LoadPriority = LoadPriority.HIGH): void {
    const assets = this.regionAssets.get(mapId);
    if (!assets) return;

    // Queue textures
    assets.textures.forEach(key => {
      this.queueAsset({
        id: `texture_${key}`,
        type: 'image',
        key,
        url: `assets/textures/${key}.png`,
        priority
      });
    });

    // Queue audio
    assets.audio.forEach(key => {
      this.queueAsset({
        id: `audio_${key}`,
        type: 'audio',
        key,
        url: `assets/audio/${key}.mp3`,
        priority: priority + 1 // Audio slightly lower priority
      });
    });
  }

  /**
   * Preload adjacent regions (for seamless transitions)
   */
  public preloadAdjacentRegions(currentMapId: MapId): void {
    const adjacent = this.adjacentRegions.get(currentMapId) || [];
    adjacent.forEach(mapId => {
      this.preloadRegion(mapId, LoadPriority.MEDIUM);
    });
  }

  /**
   * Start background loading
   */
  public startBackgroundLoading(): void {
    if (this.isLoading || !this.scene) return;
    this.processQueue();
  }

  private async processQueue(): Promise<void> {
    if (!this.scene || this.loadQueue.length === 0) {
      this.isLoading = false;
      this.notifyComplete();
      return;
    }

    this.isLoading = true;

    // Get next batch of tasks
    const batch = this.loadQueue
      .filter(t => !t.loaded && !t.loading)
      .slice(0, this.batchSize);

    if (batch.length === 0) {
      this.isLoading = false;
      this.notifyComplete();
      return;
    }

    // Mark as loading
    batch.forEach(task => task.loading = true);

    // Load assets
    await this.loadBatch(batch);

    // Continue with next batch after interval
    setTimeout(() => this.processQueue(), this.loadInterval);
  }

  private loadBatch(tasks: LoadTask[]): Promise<void> {
    return new Promise(resolve => {
      if (!this.scene) {
        resolve();
        return;
      }

      const loader = this.scene.load;
      let loadedCount = 0;

      tasks.forEach(task => {
        switch (task.type) {
          case 'image':
            loader.image(task.key, task.url);
            break;
          case 'audio':
            loader.audio(task.key, task.url);
            break;
          case 'json':
            loader.json(task.key, task.url);
            break;
          case 'tilemap':
            loader.tilemapTiledJSON(task.key, task.url);
            break;
          case 'spritesheet':
            loader.spritesheet(task.key, task.url, task.config as Phaser.Types.Loader.FileTypes.ImageFrameConfig);
            break;
        }
      });

      loader.once('complete', () => {
        tasks.forEach(task => {
          task.loaded = true;
          task.loading = false;
          this.loadedAssets.add(task.key);
          loadedCount++;
          this.notifyProgress(loadedCount / tasks.length, task);
        });

        // Remove from queue
        this.loadQueue = this.loadQueue.filter(t => !t.loaded);
        resolve();
      });

      loader.once('loaderror', (_file: Phaser.Loader.File) => {
        // Mark failed tasks as loaded to prevent retry loops
        tasks.forEach(task => {
          task.loaded = true;
          task.loading = false;
        });
        this.loadQueue = this.loadQueue.filter(t => !t.loaded);
        resolve();
      });

      loader.start();
    });
  }

  /**
   * Check if an asset is loaded
   */
  public isAssetLoaded(key: string): boolean {
    return this.loadedAssets.has(key);
  }

  /**
   * Check if a region's assets are loaded
   */
  public isRegionLoaded(mapId: MapId): boolean {
    const assets = this.regionAssets.get(mapId);
    if (!assets) return false;

    return assets.textures.every(key => this.loadedAssets.has(key));
  }

  /**
   * Get loading progress (0-1)
   */
  public getProgress(): number {
    const total = this.loadQueue.length + this.loadedAssets.size;
    if (total === 0) return 1;
    return this.loadedAssets.size / total;
  }

  /**
   * Get pending task count
   */
  public getPendingCount(): number {
    return this.loadQueue.filter(t => !t.loaded).length;
  }

  /**
   * Register progress callback
   */
  public onProgress(callback: ProgressCallback): () => void {
    this.progressCallbacks.push(callback);
    return () => {
      const index = this.progressCallbacks.indexOf(callback);
      if (index > -1) this.progressCallbacks.splice(index, 1);
    };
  }

  /**
   * Register complete callback
   */
  public onComplete(callback: CompleteCallback): () => void {
    this.completeCallbacks.push(callback);
    return () => {
      const index = this.completeCallbacks.indexOf(callback);
      if (index > -1) this.completeCallbacks.splice(index, 1);
    };
  }

  private notifyProgress(progress: number, task: LoadTask): void {
    this.progressCallbacks.forEach(cb => cb(progress, task));
  }

  private notifyComplete(): void {
    const loadedTasks = this.loadQueue.filter(t => t.loaded);
    this.completeCallbacks.forEach(cb => cb(loadedTasks));
  }

  /**
   * Clear all queued assets
   */
  public clearQueue(): void {
    this.loadQueue = [];
    this.isLoading = false;
  }

  /**
   * Set batch size for background loading
   */
  public setBatchSize(size: number): void {
    this.batchSize = Math.max(1, size);
  }

  /**
   * Set interval between loading batches
   */
  public setLoadInterval(ms: number): void {
    this.loadInterval = Math.max(0, ms);
  }

  public destroy(): void {
    this.clearQueue();
    this.loadedAssets.clear();
    this.progressCallbacks = [];
    this.completeCallbacks = [];
    this.scene = null;
  }
}

export default LazyLoader;
