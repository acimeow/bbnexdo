import Phaser from 'phaser';
import {
  OreType,
  EnemyType,
  MINE_CONSTANTS,
  getFloorConfig,
  selectRandomOre,
  selectRandomEnemy,
  FloorConfig,
} from '../data/mining';

/**
 * Tile types for mine floor
 */
export enum MineTileType {
  FLOOR = 0,
  WALL = 1,
  ROCK = 2,
  LADDER_DOWN = 3,
  LADDER_UP = 4,
}

/**
 * Rock placement data
 */
export interface RockPlacement {
  x: number;
  y: number;
  oreType: OreType;
  containsLadder: boolean;
}

/**
 * Enemy spawn data
 */
export interface EnemySpawn {
  x: number;
  y: number;
  enemyType: EnemyType;
}

/**
 * Generated floor data
 */
export interface GeneratedFloor {
  floorNumber: number;
  width: number;
  height: number;
  tiles: MineTileType[][];
  rocks: RockPlacement[];
  enemies: EnemySpawn[];
  ladderDownPosition: { x: number; y: number } | null;
  ladderUpPosition: { x: number; y: number };
  playerSpawn: { x: number; y: number };
  config: FloorConfig;
}

/**
 * Serialized mine progress
 */
export interface SerializedMineProgress {
  deepestFloorReached: number;
  currentFloor: number;
  floorsCleared: number[];
  lastVisitDay: number;
}

/**
 * MineSystem - Manages procedural mine generation and progress
 *
 * Features:
 * - Procedural floor generation
 * - Ore distribution by floor depth
 * - Enemy spawning with difficulty scaling
 * - Hidden ladder mechanics
 * - Progress tracking
 * - Daily reset option
 */
export class MineSystem {
  private static instance: MineSystem | null = null;

  // Progress tracking
  private currentFloor: number = 0;
  private deepestFloorReached: number = 0;
  private floorsCleared: Set<number> = new Set();
  private lastVisitDay: number = 0;

  // Current floor data
  private currentFloorData: GeneratedFloor | null = null;

  // Event emitter
  public events: Phaser.Events.EventEmitter;

  private constructor() {
    this.events = new Phaser.Events.EventEmitter();
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): MineSystem {
    if (!MineSystem.instance) {
      MineSystem.instance = new MineSystem();
    }
    return MineSystem.instance;
  }

  /**
   * Reset singleton (for testing)
   */
  public static resetInstance(): void {
    if (MineSystem.instance) {
      MineSystem.instance.destroy();
      MineSystem.instance = null;
    }
  }

  // =============================================================
  // FLOOR GENERATION
  // =============================================================

  /**
   * Generate a new floor
   */
  public generateFloor(floorNumber: number): GeneratedFloor {
    const config = getFloorConfig(floorNumber);

    // Initialize tile grid
    const tiles: MineTileType[][] = this.createEmptyGrid(config.width, config.height);

    // Create floor layout
    this.carveFloorLayout(tiles, config);

    // Determine positions
    const ladderUpPosition = this.findLadderUpPosition(tiles);
    const playerSpawn = { x: ladderUpPosition.x, y: ladderUpPosition.y + 1 };

    // Place rocks
    const rocks = this.placeRocks(tiles, config);

    // Determine ladder down position
    let ladderDownPosition: { x: number; y: number } | null = null;
    if (floorNumber < MINE_CONSTANTS.MAX_FLOOR) {
      if (config.ladderHidden) {
        // Ladder is hidden under a random rock
        const hiddenRockIndex = Math.floor(Math.random() * Math.min(rocks.length, MINE_CONSTANTS.LADDER_SEARCH_ROCKS));
        rocks[hiddenRockIndex].containsLadder = true;
        ladderDownPosition = { x: rocks[hiddenRockIndex].x, y: rocks[hiddenRockIndex].y };
      } else {
        // Place ladder in open area
        ladderDownPosition = this.findLadderDownPosition(tiles, ladderUpPosition);
        if (ladderDownPosition) {
          tiles[ladderDownPosition.y][ladderDownPosition.x] = MineTileType.LADDER_DOWN;
        }
      }
    }

    // Spawn enemies
    const enemies = this.spawnEnemies(tiles, config, playerSpawn);

    // Mark ladder up
    tiles[ladderUpPosition.y][ladderUpPosition.x] = MineTileType.LADDER_UP;

    const floorData: GeneratedFloor = {
      floorNumber,
      width: config.width,
      height: config.height,
      tiles,
      rocks,
      enemies,
      ladderDownPosition,
      ladderUpPosition,
      playerSpawn,
      config,
    };

    this.currentFloorData = floorData;
    this.currentFloor = floorNumber;

    if (floorNumber > this.deepestFloorReached) {
      this.deepestFloorReached = floorNumber;
      this.events.emit('newDepthReached', { floor: floorNumber });
    }

    this.events.emit('floorGenerated', floorData);

    return floorData;
  }

  /**
   * Create empty grid with walls
   */
  private createEmptyGrid(width: number, height: number): MineTileType[][] {
    const tiles: MineTileType[][] = [];
    for (let y = 0; y < height; y++) {
      tiles[y] = [];
      for (let x = 0; x < width; x++) {
        // Border is wall, interior is floor
        if (x === 0 || x === width - 1 || y === 0 || y === height - 1) {
          tiles[y][x] = MineTileType.WALL;
        } else {
          tiles[y][x] = MineTileType.FLOOR;
        }
      }
    }
    return tiles;
  }

  /**
   * Carve out the floor layout with some randomness
   */
  private carveFloorLayout(tiles: MineTileType[][], config: FloorConfig): void {
    const { width, height } = config;

    // Add some random wall clusters for variety
    const clusterCount = 3 + Math.floor(config.floorNumber / 5);

    for (let i = 0; i < clusterCount; i++) {
      const cx = 2 + Math.floor(Math.random() * (width - 4));
      const cy = 2 + Math.floor(Math.random() * (height - 4));
      const size = 1 + Math.floor(Math.random() * 2);

      for (let dy = -size; dy <= size; dy++) {
        for (let dx = -size; dx <= size; dx++) {
          const x = cx + dx;
          const y = cy + dy;
          if (x > 0 && x < width - 1 && y > 0 && y < height - 1) {
            if (Math.random() < 0.6) {
              tiles[y][x] = MineTileType.WALL;
            }
          }
        }
      }
    }

    // Ensure connectivity with flood fill check
    this.ensureConnectivity(tiles, width, height);
  }

  /**
   * Ensure all floor tiles are connected
   */
  private ensureConnectivity(tiles: MineTileType[][], width: number, height: number): void {
    // Find first floor tile
    let startX = -1, startY = -1;
    for (let y = 1; y < height - 1 && startX === -1; y++) {
      for (let x = 1; x < width - 1; x++) {
        if (tiles[y][x] === MineTileType.FLOOR) {
          startX = x;
          startY = y;
          break;
        }
      }
    }

    if (startX === -1) return;

    // Flood fill to find all connected floor tiles
    const visited: boolean[][] = Array(height).fill(null).map(() => Array(width).fill(false));
    const queue: { x: number; y: number }[] = [{ x: startX, y: startY }];
    visited[startY][startX] = true;

    while (queue.length > 0) {
      const { x, y } = queue.shift()!;
      const neighbors = [
        { x: x - 1, y },
        { x: x + 1, y },
        { x, y: y - 1 },
        { x, y: y + 1 },
      ];

      for (const n of neighbors) {
        if (n.x > 0 && n.x < width - 1 && n.y > 0 && n.y < height - 1) {
          if (!visited[n.y][n.x] && tiles[n.y][n.x] === MineTileType.FLOOR) {
            visited[n.y][n.x] = true;
            queue.push(n);
          }
        }
      }
    }

    // Convert unconnected floor tiles to walls, or carve paths
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        if (tiles[y][x] === MineTileType.FLOOR && !visited[y][x]) {
          // Carve a path to connected area
          this.carvePath(tiles, x, y, startX, startY, width, height);
        }
      }
    }
  }

  /**
   * Carve a path between two points
   */
  private carvePath(
    tiles: MineTileType[][],
    fromX: number,
    fromY: number,
    toX: number,
    toY: number,
    width: number,
    height: number
  ): void {
    let x = fromX;
    let y = fromY;

    while (x !== toX || y !== toY) {
      if (x > 0 && x < width - 1 && y > 0 && y < height - 1) {
        tiles[y][x] = MineTileType.FLOOR;
      }

      if (Math.random() < 0.5) {
        x += x < toX ? 1 : x > toX ? -1 : 0;
      } else {
        y += y < toY ? 1 : y > toY ? -1 : 0;
      }
    }
  }

  /**
   * Find position for ladder up (entrance)
   */
  private findLadderUpPosition(tiles: MineTileType[][]): { x: number; y: number } {
    // Try to place near top center
    const centerX = Math.floor(tiles[0].length / 2);

    for (let y = 1; y < tiles.length - 2; y++) {
      for (let dx = 0; dx < tiles[0].length / 2; dx++) {
        const x1 = centerX + dx;
        const x2 = centerX - dx;

        if (x1 < tiles[0].length - 1 && tiles[y][x1] === MineTileType.FLOOR) {
          return { x: x1, y };
        }
        if (x2 > 0 && tiles[y][x2] === MineTileType.FLOOR) {
          return { x: x2, y };
        }
      }
    }

    // Fallback
    return { x: centerX, y: 1 };
  }

  /**
   * Find position for ladder down (to next floor)
   */
  private findLadderDownPosition(
    tiles: MineTileType[][],
    ladderUp: { x: number; y: number }
  ): { x: number; y: number } | null {
    // Try to place far from ladder up
    let bestPos: { x: number; y: number } | null = null;
    let bestDistance = 0;

    for (let y = 1; y < tiles.length - 1; y++) {
      for (let x = 1; x < tiles[0].length - 1; x++) {
        if (tiles[y][x] === MineTileType.FLOOR) {
          const distance = Math.abs(x - ladderUp.x) + Math.abs(y - ladderUp.y);
          if (distance > bestDistance && distance > 5) {
            bestDistance = distance;
            bestPos = { x, y };
          }
        }
      }
    }

    return bestPos;
  }

  /**
   * Place rocks throughout the floor
   */
  private placeRocks(tiles: MineTileType[][], config: FloorConfig): RockPlacement[] {
    const rocks: RockPlacement[] = [];
    const rockCount = config.rockCount.min +
      Math.floor(Math.random() * (config.rockCount.max - config.rockCount.min + 1));

    const floorTiles: { x: number; y: number }[] = [];
    for (let y = 1; y < config.height - 1; y++) {
      for (let x = 1; x < config.width - 1; x++) {
        if (tiles[y][x] === MineTileType.FLOOR) {
          floorTiles.push({ x, y });
        }
      }
    }

    // Shuffle floor tiles
    for (let i = floorTiles.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [floorTiles[i], floorTiles[j]] = [floorTiles[j], floorTiles[i]];
    }

    // Place rocks
    for (let i = 0; i < Math.min(rockCount, floorTiles.length - 10); i++) {
      const pos = floorTiles[i];
      const oreType = selectRandomOre(config.availableOres);

      rocks.push({
        x: pos.x,
        y: pos.y,
        oreType,
        containsLadder: false,
      });

      tiles[pos.y][pos.x] = MineTileType.ROCK;
    }

    return rocks;
  }

  /**
   * Spawn enemies on the floor
   */
  private spawnEnemies(
    tiles: MineTileType[][],
    config: FloorConfig,
    playerSpawn: { x: number; y: number }
  ): EnemySpawn[] {
    if (config.availableEnemies.length === 0) return [];

    const enemies: EnemySpawn[] = [];
    const enemyCount = config.enemyCount.min +
      Math.floor(Math.random() * (config.enemyCount.max - config.enemyCount.min + 1));

    const validSpawns: { x: number; y: number }[] = [];
    for (let y = 1; y < config.height - 1; y++) {
      for (let x = 1; x < config.width - 1; x++) {
        if (tiles[y][x] === MineTileType.FLOOR) {
          // Don't spawn too close to player
          const distance = Math.abs(x - playerSpawn.x) + Math.abs(y - playerSpawn.y);
          if (distance > 5) {
            validSpawns.push({ x, y });
          }
        }
      }
    }

    // Shuffle spawns
    for (let i = validSpawns.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [validSpawns[i], validSpawns[j]] = [validSpawns[j], validSpawns[i]];
    }

    for (let i = 0; i < Math.min(enemyCount, validSpawns.length); i++) {
      const pos = validSpawns[i];
      const enemyType = selectRandomEnemy(config.availableEnemies);

      enemies.push({
        x: pos.x,
        y: pos.y,
        enemyType,
      });
    }

    return enemies;
  }

  // =============================================================
  // FLOOR NAVIGATION
  // =============================================================

  /**
   * Go to next floor (deeper)
   */
  public descendFloor(): GeneratedFloor | null {
    if (this.currentFloor >= MINE_CONSTANTS.MAX_FLOOR) {
      return null;
    }

    return this.generateFloor(this.currentFloor + 1);
  }

  /**
   * Go to previous floor (up)
   */
  public ascendFloor(): GeneratedFloor | null {
    if (this.currentFloor <= 1) {
      // Return to entrance
      this.currentFloor = 0;
      this.currentFloorData = null;
      this.events.emit('exitedMine');
      return null;
    }

    return this.generateFloor(this.currentFloor - 1);
  }

  /**
   * Enter the mine (go to floor 1)
   */
  public enterMine(): GeneratedFloor {
    return this.generateFloor(1);
  }

  /**
   * Exit the mine completely
   */
  public exitMine(): void {
    this.currentFloor = 0;
    this.currentFloorData = null;
    this.events.emit('exitedMine');
  }

  /**
   * Mark current floor as cleared
   */
  public markFloorCleared(): void {
    if (this.currentFloor > 0) {
      this.floorsCleared.add(this.currentFloor);
      this.events.emit('floorCleared', { floor: this.currentFloor });
    }
  }

  /**
   * Reveal hidden ladder (when rock with ladder is broken)
   */
  public revealLadder(x: number, y: number): void {
    if (this.currentFloorData && this.currentFloorData.ladderDownPosition) {
      if (this.currentFloorData.ladderDownPosition.x === x &&
          this.currentFloorData.ladderDownPosition.y === y) {
        this.currentFloorData.tiles[y][x] = MineTileType.LADDER_DOWN;
        this.events.emit('ladderRevealed', { x, y });
      }
    }
  }

  // =============================================================
  // GETTERS
  // =============================================================

  /**
   * Get current floor number
   */
  public getCurrentFloor(): number {
    return this.currentFloor;
  }

  /**
   * Get deepest floor reached
   */
  public getDeepestFloor(): number {
    return this.deepestFloorReached;
  }

  /**
   * Get current floor data
   */
  public getCurrentFloorData(): GeneratedFloor | null {
    return this.currentFloorData;
  }

  /**
   * Check if floor has been cleared
   */
  public isFloorCleared(floor: number): boolean {
    return this.floorsCleared.has(floor);
  }

  /**
   * Check if player is in mine
   */
  public isInMine(): boolean {
    return this.currentFloor > 0;
  }

  /**
   * Get cleared floors count
   */
  public getClearedFloorsCount(): number {
    return this.floorsCleared.size;
  }

  // =============================================================
  // DAILY RESET
  // =============================================================

  /**
   * Check and perform daily reset if needed
   */
  public checkDailyReset(currentDay: number): void {
    if (currentDay !== this.lastVisitDay) {
      this.lastVisitDay = currentDay;
      // Optional: Reset progress or enemy spawns
      this.events.emit('dailyReset', { day: currentDay });
    }
  }

  // =============================================================
  // SERIALIZATION
  // =============================================================

  /**
   * Serialize mine progress
   */
  public serialize(): SerializedMineProgress {
    return {
      deepestFloorReached: this.deepestFloorReached,
      currentFloor: this.currentFloor,
      floorsCleared: Array.from(this.floorsCleared),
      lastVisitDay: this.lastVisitDay,
    };
  }

  /**
   * Deserialize mine progress
   */
  public deserialize(data: SerializedMineProgress): void {
    this.deepestFloorReached = data.deepestFloorReached;
    this.currentFloor = data.currentFloor;
    this.floorsCleared = new Set(data.floorsCleared);
    this.lastVisitDay = data.lastVisitDay;

    // Regenerate current floor if in mine
    if (this.currentFloor > 0) {
      this.generateFloor(this.currentFloor);
    }
  }

  // =============================================================
  // CLEANUP
  // =============================================================

  /**
   * Destroy the system
   */
  public destroy(): void {
    this.events.removeAllListeners();
    this.currentFloorData = null;
  }
}
