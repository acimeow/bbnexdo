import Phaser from 'phaser';
import { Mascot } from '../entities/Mascot';
import { MascotAI } from './MascotAI';
import { MascotId, getAllMascotIds, DayOfWeek, getCurrentSchedulePoint } from '../data/schedules';
import { MapId } from '../data/maps';

/**
 * Mascot data for persistence
 */
interface MascotData {
  mascotId: MascotId;
  friendshipLevel: number;
  friendshipPoints: number;
  lastMapId: MapId;
  lastX: number;
  lastY: number;
}

/**
 * Singleton manager for all mascot NPCs
 * Handles creation, AI updates, and persistence
 */
export class MascotManager {
  private static instance: MascotManager | null = null;

  // Active mascots in current scene
  private mascots: Map<MascotId, Mascot> = new Map();
  private mascotAIs: Map<MascotId, MascotAI> = new Map();

  // Mascot data persistence
  private mascotData: Map<MascotId, MascotData> = new Map();

  // Current scene reference
  private scene: Phaser.Scene | null = null;

  // Current map tracking
  private currentMapId: MapId | null = null;

  private constructor() {
    // Initialize mascot data for all mascots
    this.initializeMascotData();
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): MascotManager {
    if (!MascotManager.instance) {
      MascotManager.instance = new MascotManager();
    }
    return MascotManager.instance;
  }

  /**
   * Initialize mascot data with defaults
   */
  private initializeMascotData(): void {
    const allMascots = getAllMascotIds();
    for (const mascotId of allMascots) {
      this.mascotData.set(mascotId, {
        mascotId,
        friendshipLevel: 1,
        friendshipPoints: 0,
        lastMapId: MapId.VILLAGE,
        lastX: 0,
        lastY: 0,
      });
    }
  }

  /**
   * Initialize manager with scene
   */
  public initialize(scene: Phaser.Scene): void {
    this.scene = scene;
  }

  /**
   * Load mascots into the current map
   */
  public loadMascotsForMap(
    mapId: MapId,
    gameTime: { hour: number; minute: number; dayOfWeek: DayOfWeek }
  ): void {
    if (!this.scene) {
      console.warn('MascotManager: Scene not initialized');
      return;
    }

    // Clear existing mascots
    this.clearMascots();

    this.currentMapId = mapId;

    // Load mascots that should be in this map at this time
    const allMascots = getAllMascotIds();
    for (const mascotId of allMascots) {
      const schedulePoint = getCurrentSchedulePoint(
        mascotId,
        gameTime.dayOfWeek,
        gameTime.hour,
        gameTime.minute
      );

      // Only load mascot if they're scheduled to be in this map
      if (schedulePoint.mapId === mapId) {
        this.createMascot(mascotId, schedulePoint.x * 32, schedulePoint.y * 32, mapId);

        // Set initial schedule point
        const mascot = this.mascots.get(mascotId);
        if (mascot) {
          mascot.setSchedulePoint(schedulePoint);

          // Restore friendship data
          const data = this.mascotData.get(mascotId);
          if (data) {
            mascot.setFriendshipLevel(data.friendshipLevel);
            mascot.setFriendshipPoints(data.friendshipPoints);
          }
        }
      }
    }
  }

  /**
   * Create a mascot in the scene
   */
  private createMascot(mascotId: MascotId, x: number, y: number, mapId: MapId): Mascot {
    if (!this.scene) {
      throw new Error('MascotManager: Scene not initialized');
    }

    // Create mascot entity
    const mascot = new Mascot(this.scene, x, y, mascotId, mapId);
    this.mascots.set(mascotId, mascot);

    // Create AI system for mascot
    const ai = new MascotAI(mascot);
    this.mascotAIs.set(mascotId, ai);

    return mascot;
  }

  /**
   * Update all mascot AI systems
   */
  public updateAll(delta: number, gameTime: { hour: number; minute: number; dayOfWeek: DayOfWeek }): void {
    for (const [mascotId, ai] of this.mascotAIs) {
      ai.update(delta, gameTime);

      // Save mascot position
      const mascot = this.mascots.get(mascotId);
      if (mascot) {
        const location = mascot.getCurrentLocation();
        const data = this.mascotData.get(mascotId);
        if (data) {
          data.lastX = location.x;
          data.lastY = location.y;
          data.lastMapId = location.mapId;
          data.friendshipLevel = mascot.getFriendshipLevel();
          data.friendshipPoints = mascot.getFriendshipPoints();
        }
      }
    }
  }

  /**
   * Get a specific mascot
   */
  public getMascot(mascotId: MascotId): Mascot | null {
    return this.mascots.get(mascotId) || null;
  }

  /**
   * Get all mascots in current map
   */
  public getMascotsInMap(mapId: MapId): Mascot[] {
    const mascotsInMap: Mascot[] = [];
    for (const mascot of this.mascots.values()) {
      if (mascot.getCurrentLocation().mapId === mapId) {
        mascotsInMap.push(mascot);
      }
    }
    return mascotsInMap;
  }

  /**
   * Get all active mascots
   */
  public getAllMascots(): Mascot[] {
    return Array.from(this.mascots.values());
  }

  /**
   * Get AI system for a mascot
   */
  public getAI(mascotId: MascotId): MascotAI | null {
    return this.mascotAIs.get(mascotId) || null;
  }

  /**
   * Get mascot data
   */
  public getMascotData(mascotId: MascotId): MascotData | null {
    return this.mascotData.get(mascotId) || null;
  }

  /**
   * Set mascot friendship level (for progression system integration)
   */
  public setFriendshipLevel(mascotId: MascotId, level: number): void {
    const data = this.mascotData.get(mascotId);
    if (data) {
      data.friendshipLevel = Math.max(1, Math.min(10, level));
    }

    // Update active mascot if loaded
    const mascot = this.mascots.get(mascotId);
    if (mascot) {
      mascot.setFriendshipLevel(level);
    }
  }

  /**
   * Get mascot friendship level
   */
  public getFriendshipLevel(mascotId: MascotId): number {
    const data = this.mascotData.get(mascotId);
    return data ? data.friendshipLevel : 1;
  }

  /**
   * Find nearest mascot to a position
   */
  public findNearestMascot(x: number, y: number, maxDistance: number = Infinity): Mascot | null {
    let nearest: Mascot | null = null;
    let minDistance = maxDistance;

    for (const mascot of this.mascots.values()) {
      const distance = Phaser.Math.Distance.Between(x, y, mascot.x, mascot.y);
      if (distance < minDistance) {
        minDistance = distance;
        nearest = mascot;
      }
    }

    return nearest;
  }

  /**
   * Check if player is near any mascot
   */
  public getMascotNearPosition(x: number, y: number, range: number = 64): Mascot | null {
    for (const mascot of this.mascots.values()) {
      if (mascot.isNearPosition(x, y, range)) {
        return mascot;
      }
    }
    return null;
  }

  /**
   * Clear all mascots from scene
   */
  public clearMascots(): void {
    for (const mascot of this.mascots.values()) {
      mascot.destroy();
    }
    this.mascots.clear();
    this.mascotAIs.clear();
  }

  /**
   * Serialize mascot data for saving
   */
  public serialize(): Record<string, MascotData> {
    const data: Record<string, MascotData> = {};
    for (const [mascotId, mascotData] of this.mascotData) {
      data[mascotId] = { ...mascotData };
    }
    return data;
  }

  /**
   * Deserialize mascot data from save
   */
  public deserialize(data: Record<string, MascotData>): void {
    for (const mascotId of Object.keys(data) as MascotId[]) {
      const savedData = data[mascotId];
      this.mascotData.set(mascotId, { ...savedData });
    }
  }

  /**
   * Reset manager (for returning to menu)
   */
  public destroy(): void {
    this.clearMascots();
    this.scene = null;
    this.currentMapId = null;
  }

  /**
   * Get current map ID
   */
  public getCurrentMapId(): MapId | null {
    return this.currentMapId;
  }

  /**
   * Set obstacles for pathfinding
   */
  public setObstacles(obstacles: Array<{ x: number; y: number }>): void {
    for (const ai of this.mascotAIs.values()) {
      ai.setObstacles(obstacles);
    }
  }

  /**
   * Force all mascots to update their schedules
   */
  public forceScheduleUpdate(gameTime: { hour: number; minute: number; dayOfWeek: DayOfWeek }): void {
    for (const ai of this.mascotAIs.values()) {
      ai.forceScheduleUpdate(gameTime);
    }
  }
}
