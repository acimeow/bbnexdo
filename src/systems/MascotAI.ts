import { Mascot, MascotState } from '../entities/Mascot';
import {
  MascotId,
  DayOfWeek,
  getCurrentSchedulePoint,
  getNextSchedulePoint,
  SchedulePoint,
} from '../data/schedules';

/**
 * Pathfinding node for A* algorithm
 */
interface PathNode {
  x: number;
  y: number;
  g: number; // Cost from start
  h: number; // Heuristic to goal
  f: number; // Total cost
  parent: PathNode | null;
}

/**
 * AI system for mascot behavior and pathfinding
 */
export class MascotAI {
  private mascot: Mascot;
  private lastScheduleUpdate: number = 0;
  private scheduleCheckInterval: number = 60000; // Check every minute

  // Pathfinding
  private tileSize: number = 32;
  private obstacles: Set<string> = new Set();

  constructor(mascot: Mascot) {
    this.mascot = mascot;
  }

  /**
   * Update AI behavior
   */
  public update(delta: number, gameTime: { hour: number; minute: number; dayOfWeek: DayOfWeek }): void {
    // Update schedule-based behavior
    this.updateSchedule(gameTime);

    // Update mascot entity
    this.mascot.update(delta);
  }

  /**
   * Update mascot based on schedule
   */
  private updateSchedule(gameTime: { hour: number; minute: number; dayOfWeek: DayOfWeek }): void {
    const now = Date.now();
    if (now - this.lastScheduleUpdate < this.scheduleCheckInterval) {
      return;
    }

    this.lastScheduleUpdate = now;

    // Get current schedule point
    const currentPoint = getCurrentSchedulePoint(
      this.mascot.mascotId,
      gameTime.dayOfWeek,
      gameTime.hour,
      gameTime.minute
    );

    // Only update if schedule point changed
    const currentSchedulePoint = this.mascot.getCurrentSchedulePoint();
    if (
      !currentSchedulePoint ||
      currentSchedulePoint.hour !== currentPoint.hour ||
      currentSchedulePoint.minute !== currentPoint.minute
    ) {
      // Don't interrupt if mascot is talking or following
      const state = this.mascot.getState();
      if (state !== MascotState.TALKING && state !== MascotState.FOLLOWING) {
        this.mascot.setSchedulePoint(currentPoint);
      }
    }
  }

  /**
   * Get next schedule point
   */
  public getNextSchedulePoint(gameTime: {
    hour: number;
    minute: number;
    dayOfWeek: DayOfWeek;
  }): SchedulePoint | null {
    return getNextSchedulePoint(
      this.mascot.mascotId,
      gameTime.dayOfWeek,
      gameTime.hour,
      gameTime.minute
    );
  }

  /**
   * Simple pathfinding using waypoints
   * For more complex navigation, use A* algorithm
   */
  public findPath(startX: number, startY: number, endX: number, endY: number): Array<{ x: number; y: number }> {
    // Convert to tile coordinates
    const startTileX = Math.floor(startX / this.tileSize);
    const startTileY = Math.floor(startY / this.tileSize);
    const endTileX = Math.floor(endX / this.tileSize);
    const endTileY = Math.floor(endY / this.tileSize);

    // For simple cases, return direct path
    if (this.hasDirectPath(startTileX, startTileY, endTileX, endTileY)) {
      return [{ x: endX, y: endY }];
    }

    // Use A* for complex pathfinding
    const path = this.aStar(startTileX, startTileY, endTileX, endTileY);

    // Convert tile path back to pixel coordinates
    return path.map(node => ({
      x: node.x * this.tileSize + this.tileSize / 2,
      y: node.y * this.tileSize + this.tileSize / 2,
    }));
  }

  /**
   * Check if there's a direct path (no obstacles)
   */
  private hasDirectPath(x1: number, y1: number, x2: number, y2: number): boolean {
    // Use Bresenham's line algorithm to check tiles along the path
    const dx = Math.abs(x2 - x1);
    const dy = Math.abs(y2 - y1);
    const sx = x1 < x2 ? 1 : -1;
    const sy = y1 < y2 ? 1 : -1;
    let err = dx - dy;

    let x = x1;
    let y = y1;

    while (true) {
      if (this.isObstacle(x, y)) {
        return false;
      }

      if (x === x2 && y === y2) break;

      const e2 = 2 * err;
      if (e2 > -dy) {
        err -= dy;
        x += sx;
      }
      if (e2 < dx) {
        err += dx;
        y += sy;
      }
    }

    return true;
  }

  /**
   * A* pathfinding algorithm
   */
  private aStar(startX: number, startY: number, endX: number, endY: number): PathNode[] {
    const openList: PathNode[] = [];
    const closedList: Set<string> = new Set();
    const maxIterations = 1000; // Safety limit to prevent infinite loops
    let iterations = 0;

    // Create start node
    const startNode: PathNode = {
      x: startX,
      y: startY,
      g: 0,
      h: this.heuristic(startX, startY, endX, endY),
      f: 0,
      parent: null,
    };
    startNode.f = startNode.g + startNode.h;
    openList.push(startNode);

    while (openList.length > 0 && iterations < maxIterations) {
      iterations++;
      // Get node with lowest f value
      openList.sort((a, b) => a.f - b.f);
      const currentNode = openList.shift()!;

      // Check if we reached the goal
      if (currentNode.x === endX && currentNode.y === endY) {
        return this.reconstructPath(currentNode);
      }

      closedList.add(`${currentNode.x},${currentNode.y}`);

      // Check neighbors
      const neighbors = this.getNeighbors(currentNode.x, currentNode.y);
      for (const neighbor of neighbors) {
        const key = `${neighbor.x},${neighbor.y}`;

        if (closedList.has(key)) continue;

        const g = currentNode.g + 1;
        const h = this.heuristic(neighbor.x, neighbor.y, endX, endY);
        const f = g + h;

        // Check if neighbor is already in open list
        const existingNode = openList.find(n => n.x === neighbor.x && n.y === neighbor.y);

        if (!existingNode) {
          openList.push({
            x: neighbor.x,
            y: neighbor.y,
            g,
            h,
            f,
            parent: currentNode,
          });
        } else if (g < existingNode.g) {
          existingNode.g = g;
          existingNode.f = g + h;
          existingNode.parent = currentNode;
        }
      }
    }

    // No path found, return direct path
    return [{ x: endX, y: endY, g: 0, h: 0, f: 0, parent: null }];
  }

  /**
   * Reconstruct path from A* result
   */
  private reconstructPath(node: PathNode): PathNode[] {
    const path: PathNode[] = [];
    let current: PathNode | null = node;

    while (current !== null) {
      path.unshift(current);
      current = current.parent;
    }

    return path;
  }

  /**
   * Manhattan distance heuristic
   */
  private heuristic(x1: number, y1: number, x2: number, y2: number): number {
    return Math.abs(x1 - x2) + Math.abs(y1 - y2);
  }

  /**
   * Get valid neighboring tiles
   */
  private getNeighbors(x: number, y: number): Array<{ x: number; y: number }> {
    const neighbors: Array<{ x: number; y: number }> = [];
    const directions = [
      { x: 0, y: -1 }, // Up
      { x: 1, y: 0 }, // Right
      { x: 0, y: 1 }, // Down
      { x: -1, y: 0 }, // Left
    ];

    for (const dir of directions) {
      const newX = x + dir.x;
      const newY = y + dir.y;

      if (!this.isObstacle(newX, newY)) {
        neighbors.push({ x: newX, y: newY });
      }
    }

    return neighbors;
  }

  /**
   * Set obstacle map for pathfinding
   */
  public setObstacles(obstacles: Array<{ x: number; y: number }>): void {
    this.obstacles.clear();
    for (const obs of obstacles) {
      this.obstacles.add(`${obs.x},${obs.y}`);
    }
  }

  /**
   * Add obstacle
   */
  public addObstacle(x: number, y: number): void {
    this.obstacles.add(`${x},${y}`);
  }

  /**
   * Remove obstacle
   */
  public removeObstacle(x: number, y: number): void {
    this.obstacles.delete(`${x},${y}`);
  }

  /**
   * Check if tile is obstacle
   */
  private isObstacle(x: number, y: number): boolean {
    return this.obstacles.has(`${x},${y}`);
  }

  /**
   * Force schedule check
   */
  public forceScheduleUpdate(gameTime: { hour: number; minute: number; dayOfWeek: DayOfWeek }): void {
    this.lastScheduleUpdate = 0;
    this.updateSchedule(gameTime);
  }

  /**
   * Get mascot reference
   */
  public getMascot(): Mascot {
    return this.mascot;
  }
}
