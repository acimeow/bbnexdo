import Phaser from 'phaser';
import { MapId, SpawnPointId, MapData, SpawnPoint, MAPS } from '../data/maps';
import {
  UnlockRequirement,
  UnlockType,
  getConnection,
  areRegionsConnected,
  TransitionEffect,
  REGION_CONNECTIONS,
} from '../data/regionConnections';

/**
 * MapManager - Singleton system for managing current map and transitions
 * Handles map data caching, spawn point resolution, and farm state persistence
 */
export class MapManager {
  private static instance: MapManager | null = null;
  private currentMapId: MapId | null = null;
  private mapDataCache: Map<MapId, MapData>;
  private farmStates: Map<MapId, any>;

  // Progression tracking
  private friendshipLevels: Map<string, number>; // mascotId -> friendship level
  private unlockedItems: Set<string>; // item IDs
  private completedEvents: Set<string>; // story event IDs

  // Event emitter for map changes
  public events: Phaser.Events.EventEmitter;

  private constructor() {
    this.mapDataCache = new Map();
    this.farmStates = new Map();
    this.friendshipLevels = new Map();
    this.unlockedItems = new Set();
    this.completedEvents = new Set();
    this.events = new Phaser.Events.EventEmitter();
    this.preloadMapData();
    this.initializeDefaultUnlocks();
  }

  /**
   * Initialize default unlocks for testing
   * Village, NexDo City, and Shelly Island are unlocked by default
   */
  private initializeDefaultUnlocks(): void {
    // Set default friendship levels for testing (unlock Shelly Island)
    this.friendshipLevels.set('dalring', 3);

    // Other regions will unlock as friendship increases
    // this.friendshipLevels.set('hantatpung', 5); // Unlocks Misty Jungle
    // this.friendshipLevels.set('woonbaby', 7); // Unlocks Snowman Kingdom
    // this.unlockedItems.add('diving_gear'); // Unlocks Underwater Kingdom
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): MapManager {
    if (!MapManager.instance) {
      MapManager.instance = new MapManager();
    }
    return MapManager.instance;
  }

  /**
   * Preload all map data into cache
   */
  private preloadMapData(): void {
    Object.values(MAPS).forEach(mapData => {
      this.mapDataCache.set(mapData.id, mapData);
    });
  }

  /**
   * Get current map ID
   */
  public getCurrentMapId(): MapId | null {
    return this.currentMapId;
  }

  /**
   * Set current map (called by GameScene after loading)
   */
  public setCurrentMap(mapId: MapId): void {
    const previousMapId = this.currentMapId;
    this.currentMapId = mapId;
    this.events.emit('mapChanged', { from: previousMapId, to: mapId });
  }

  /**
   * Get map data from cache
   */
  public getMapData(mapId: MapId): MapData | undefined {
    return this.mapDataCache.get(mapId);
  }

  /**
   * Get spawn point for map transition
   * If fromMapId provided, uses contextual spawn point
   */
  public getSpawnPoint(mapId: MapId, spawnId?: SpawnPointId, fromMapId?: MapId): SpawnPoint | undefined {
    const mapData = this.getMapData(mapId);
    if (!mapData) return undefined;

    // If spawnId explicitly provided, use it
    if (spawnId) {
      return mapData.spawnPoints.find(sp => sp.id === spawnId);
    }

    // If coming from another map, find contextual spawn
    if (fromMapId) {
      // Find transition zone in origin map that targets current map
      const fromMapData = this.getMapData(fromMapId);
      if (fromMapData) {
        const transitionZone = fromMapData.transitionZones.find(tz => tz.targetMapId === mapId);
        if (transitionZone) {
          return mapData.spawnPoints.find(sp => sp.id === transitionZone.targetSpawnId);
        }
      }
    }

    // Default spawn
    return mapData.spawnPoints.find(sp => sp.id === SpawnPointId.DEFAULT);
  }

  /**
   * Check if map is unlocked (static flag only)
   */
  public isMapUnlocked(mapId: MapId): boolean {
    const mapData = this.getMapData(mapId);
    return mapData?.unlocked || false;
  }

  /**
   * Check if a map is accessible via any connection
   * Returns true if ANY connection to this map has its requirements met
   * Used by FastTravelUI to determine fast travel availability
   */
  public isMapAccessible(mapId: MapId): boolean {
    // Maps that are statically unlocked are always accessible
    if (this.isMapUnlocked(mapId)) return true;

    // Find all connections that lead to this map
    const connectionsToMap = REGION_CONNECTIONS.filter(
      conn =>
        conn.to === mapId ||
        (conn.bidirectional && conn.from === mapId)
    );

    // Check if any connection has its requirements met
    return connectionsToMap.some(conn => this.isUnlockRequirementMet(conn.unlockRequirement));
  }

  /**
   * Get the best unlock requirement for a map (most achievable)
   * Returns the requirement for the connection closest to being unlocked
   */
  public getBestUnlockRequirement(mapId: MapId): UnlockRequirement | null {
    // Find all connections that lead to this map
    const connectionsToMap = REGION_CONNECTIONS.filter(
      conn =>
        conn.to === mapId ||
        (conn.bidirectional && conn.from === mapId)
    );

    if (connectionsToMap.length === 0) return null;

    // If any connection is already unlocked, return null
    if (connectionsToMap.some(conn => this.isUnlockRequirementMet(conn.unlockRequirement))) {
      return null;
    }

    // Return the first requirement (could be enhanced to find the "closest" one)
    return connectionsToMap[0].unlockRequirement;
  }

  /**
   * Unlock a map (for progression system)
   */
  public unlockMap(mapId: MapId): void {
    const mapData = this.getMapData(mapId);
    if (mapData) {
      mapData.unlocked = true;
      this.events.emit('mapUnlocked', mapId);
    }
  }

  /**
   * Get all unlocked maps (for fast travel UI)
   */
  public getUnlockedMaps(): MapData[] {
    return Array.from(this.mapDataCache.values()).filter(map => map.unlocked);
  }

  /**
   * Check if transition between maps is possible
   * Now also checks region connection unlock requirements
   */
  public canTransition(fromMapId: MapId, toMapId: MapId): boolean {
    const fromMap = this.getMapData(fromMapId);
    if (!fromMap) return false;

    // Check if there's a transition zone to target
    const hasTransition = fromMap.transitionZones.some(tz => tz.targetMapId === toMapId);
    if (!hasTransition) return false;

    // Check if regions are connected and requirements met
    if (!areRegionsConnected(fromMapId, toMapId)) return false;

    const connection = getConnection(fromMapId, toMapId);
    if (!connection) return false;

    // Check unlock requirement
    return this.isUnlockRequirementMet(connection.unlockRequirement);
  }

  /**
   * Get unlock requirement for transition (if locked)
   */
  public getUnlockRequirement(fromMapId: MapId, toMapId: MapId): UnlockRequirement | null {
    const connection = getConnection(fromMapId, toMapId);
    if (!connection) return null;

    // If already unlocked, return null
    if (this.isUnlockRequirementMet(connection.unlockRequirement)) {
      return null;
    }

    return connection.unlockRequirement;
  }

  /**
   * Get transition effect for connection
   */
  public getTransitionEffect(fromMapId: MapId, toMapId: MapId): TransitionEffect | null {
    const connection = getConnection(fromMapId, toMapId);
    return connection?.transitionEffect || null;
  }

  /**
   * Check if unlock requirement is met
   */
  private isUnlockRequirementMet(requirement: UnlockRequirement): boolean {
    switch (requirement.type) {
      case UnlockType.ALWAYS_UNLOCKED:
        return true;

      case UnlockType.FRIENDSHIP:
        if (!requirement.mascotId || !requirement.friendshipLevel) return false;
        const currentLevel = this.friendshipLevels.get(requirement.mascotId) || 0;
        return currentLevel >= requirement.friendshipLevel;

      case UnlockType.ITEM:
        if (!requirement.itemId) return false;
        return this.unlockedItems.has(requirement.itemId);

      case UnlockType.STORY_EVENT:
        if (!requirement.eventId) return false;
        return this.completedEvents.has(requirement.eventId);

      default:
        return false;
    }
  }

  /**
   * Set friendship level for a mascot
   */
  public setFriendshipLevel(mascotId: string, level: number): void {
    const oldLevel = this.friendshipLevels.get(mascotId) || 0;
    this.friendshipLevels.set(mascotId, level);

    if (level > oldLevel) {
      this.events.emit('friendshipLevelUp', { mascotId, level });
    }
  }

  /**
   * Get friendship level for a mascot
   */
  public getFriendshipLevel(mascotId: string): number {
    return this.friendshipLevels.get(mascotId) || 0;
  }

  /**
   * Unlock an item
   */
  public unlockItem(itemId: string): void {
    if (!this.unlockedItems.has(itemId)) {
      this.unlockedItems.add(itemId);
      this.events.emit('itemUnlocked', itemId);
    }
  }

  /**
   * Check if item is unlocked
   */
  public hasItem(itemId: string): boolean {
    return this.unlockedItems.has(itemId);
  }

  /**
   * Complete a story event
   */
  public completeEvent(eventId: string): void {
    if (!this.completedEvents.has(eventId)) {
      this.completedEvents.add(eventId);
      this.events.emit('eventCompleted', eventId);
    }
  }

  /**
   * Check if story event is completed
   */
  public isEventCompleted(eventId: string): boolean {
    return this.completedEvents.has(eventId);
  }

  /**
   * Save farm state for a map
   */
  public saveFarmState(mapId: MapId, farmState: any): void {
    this.farmStates.set(mapId, farmState);
  }

  /**
   * Load farm state for a map
   */
  public loadFarmState(mapId: MapId): any | undefined {
    return this.farmStates.get(mapId);
  }

  /**
   * Clear farm state for a map
   */
  public clearFarmState(mapId: MapId): void {
    this.farmStates.delete(mapId);
  }

  /**
   * Clear all farm states
   */
  public clearAllFarmStates(): void {
    this.farmStates.clear();
  }

  /**
   * Get all saved farm states (for save system)
   */
  public getAllFarmStates(): Map<MapId, any> {
    return new Map(this.farmStates);
  }

  /**
   * Restore all farm states (for load system)
   */
  public restoreAllFarmStates(states: Map<MapId, any>): void {
    this.farmStates = new Map(states);
  }

  /**
   * Clean up
   */
  public destroy(): void {
    this.events.removeAllListeners();
    this.mapDataCache.clear();
    this.farmStates.clear();
    this.currentMapId = null;
  }

  /**
   * Reset singleton (for testing)
   */
  public static reset(): void {
    if (MapManager.instance) {
      MapManager.instance.destroy();
      MapManager.instance = null;
    }
  }
}
