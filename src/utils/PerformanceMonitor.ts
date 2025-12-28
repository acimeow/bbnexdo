/**
 * Performance Monitor for bbnexdo Chronicles
 *
 * Provides:
 * - FPS counter
 * - Memory usage
 * - Draw call count
 * - Entity count
 * - Toggle display
 */

import Phaser from 'phaser';

export interface PerformanceStats {
  fps: number;
  fpsMin: number;
  fpsMax: number;
  fpsAverage: number;
  frameTime: number;
  memory: number | null;
  memoryLimit: number | null;
  drawCalls: number;
  entityCount: number;
  activeTimers: number;
  activeTweens: number;
}

export interface PerformanceThresholds {
  fpsWarning: number;
  fpsCritical: number;
  memoryWarning: number;  // Percentage of limit
  memoryCritical: number; // Percentage of limit
}

export class PerformanceMonitor {
  private static instance: PerformanceMonitor | null = null;

  private scene: Phaser.Scene | null = null;
  private isVisible: boolean = false;
  private container: Phaser.GameObjects.Container | null = null;
  private statsText: Phaser.GameObjects.Text | null = null;
  private graphContainer: Phaser.GameObjects.Container | null = null;

  private fpsHistory: number[] = [];
  private maxHistoryLength: number = 60;
  private updateInterval: number = 500; // ms
  private lastUpdateTime: number = 0;

  private thresholds: PerformanceThresholds = {
    fpsWarning: 45,
    fpsCritical: 30,
    memoryWarning: 70,
    memoryCritical: 90
  };

  private entityCounter: () => number = () => 0;
  private graphBars: Phaser.GameObjects.Rectangle[] = [];

  private constructor() {}

  public static getInstance(): PerformanceMonitor {
    if (!PerformanceMonitor.instance) {
      PerformanceMonitor.instance = new PerformanceMonitor();
    }
    return PerformanceMonitor.instance;
  }

  public static resetInstance(): void {
    if (PerformanceMonitor.instance) {
      PerformanceMonitor.instance.destroy();
      PerformanceMonitor.instance = null;
    }
  }

  public initialize(scene: Phaser.Scene): void {
    this.scene = scene;
    this.createUI();
  }

  public setEntityCounter(counter: () => number): void {
    this.entityCounter = counter;
  }

  public setThresholds(thresholds: Partial<PerformanceThresholds>): void {
    this.thresholds = { ...this.thresholds, ...thresholds };
  }

  private createUI(): void {
    if (!this.scene) return;

    const x = 10;
    const y = 10;

    this.container = this.scene.add.container(x, y);
    this.container.setDepth(9999);
    this.container.setScrollFactor(0);
    this.container.setVisible(this.isVisible);

    // Background
    const bg = this.scene.add.rectangle(0, 0, 180, 160, 0x000000, 0.8);
    bg.setOrigin(0, 0);
    this.container.add(bg);

    // Title
    const title = this.scene.add.text(5, 5, 'Performance', {
      fontFamily: 'monospace',
      fontSize: '12px',
      color: '#ffff00',
      fontStyle: 'bold'
    });
    this.container.add(title);

    // Stats text
    this.statsText = this.scene.add.text(5, 25, '', {
      fontFamily: 'monospace',
      fontSize: '10px',
      color: '#ffffff',
      lineSpacing: 3
    });
    this.container.add(this.statsText);

    // FPS Graph container
    this.graphContainer = this.scene.add.container(5, 115);
    this.container.add(this.graphContainer);

    // Graph background
    const graphBg = this.scene.add.rectangle(0, 0, 170, 40, 0x333333);
    graphBg.setOrigin(0, 0);
    this.graphContainer.add(graphBg);

    // Reference lines
    const line60 = this.scene.add.rectangle(0, 40 - (60 / 60) * 40, 170, 1, 0x00ff00, 0.3);
    line60.setOrigin(0, 0);
    this.graphContainer.add(line60);

    const line30 = this.scene.add.rectangle(0, 40 - (30 / 60) * 40, 170, 1, 0xffff00, 0.3);
    line30.setOrigin(0, 0);
    this.graphContainer.add(line30);

    // Create graph bars
    for (let i = 0; i < this.maxHistoryLength; i++) {
      const bar = this.scene.add.rectangle(
        i * 3,
        40,
        2,
        0,
        0x00ff00
      );
      bar.setOrigin(0, 1);
      this.graphContainer.add(bar);
      this.graphBars.push(bar);
    }
  }

  public update(time: number): void {
    if (!this.scene || !this.isVisible) return;

    // Throttle updates
    if (time - this.lastUpdateTime < this.updateInterval) {
      // Still update FPS history every frame for smooth graph
      this.updateFPSHistory();
      return;
    }
    this.lastUpdateTime = time;

    const stats = this.getStats();
    this.updateDisplay(stats);
    this.updateGraph();
  }

  private updateFPSHistory(): void {
    if (!this.scene) return;

    const fps = Math.round(this.scene.game.loop.actualFps);
    this.fpsHistory.push(fps);

    if (this.fpsHistory.length > this.maxHistoryLength) {
      this.fpsHistory.shift();
    }
  }

  public getStats(): PerformanceStats {
    if (!this.scene) {
      return {
        fps: 0,
        fpsMin: 0,
        fpsMax: 0,
        fpsAverage: 0,
        frameTime: 0,
        memory: null,
        memoryLimit: null,
        drawCalls: 0,
        entityCount: 0,
        activeTimers: 0,
        activeTweens: 0
      };
    }

    const game = this.scene.game;
    const fps = Math.round(game.loop.actualFps);
    const frameTime = game.loop.delta;

    // Calculate FPS stats from history
    const fpsMin = this.fpsHistory.length > 0 ? Math.min(...this.fpsHistory) : fps;
    const fpsMax = this.fpsHistory.length > 0 ? Math.max(...this.fpsHistory) : fps;
    const fpsAverage = this.fpsHistory.length > 0
      ? Math.round(this.fpsHistory.reduce((a, b) => a + b, 0) / this.fpsHistory.length)
      : fps;

    // Memory (if available)
    let memory: number | null = null;
    let memoryLimit: number | null = null;
    if (performance && 'memory' in performance) {
      const memInfo = (performance as unknown as { memory: { usedJSHeapSize: number; jsHeapSizeLimit: number } }).memory;
      memory = Math.round(memInfo.usedJSHeapSize / 1048576);
      memoryLimit = Math.round(memInfo.jsHeapSizeLimit / 1048576);
    }

    // Draw calls (estimate from WebGL renderer)
    let drawCalls = 0;
    const renderer = game.renderer as unknown as { gl?: WebGLRenderingContext };
    if (renderer.gl) {
      // Note: Actual draw call counting requires WebGL extensions
      // This is an estimate based on visible objects
      drawCalls = this.estimateDrawCalls();
    }

    // Entity count
    const entityCount = this.entityCounter();

    // Active timers and tweens
    const activeTimers = 0; // Timer count not easily accessible in Phaser 3
    const activeTweens = this.scene.tweens.getTweens?.()?.length || 0;

    return {
      fps,
      fpsMin,
      fpsMax,
      fpsAverage,
      frameTime,
      memory,
      memoryLimit,
      drawCalls,
      entityCount,
      activeTimers,
      activeTweens
    };
  }

  private estimateDrawCalls(): number {
    if (!this.scene) return 0;

    let count = 0;
    this.scene.children.list.forEach(child => {
      // Check if child has visible property (most GameObjects do)
      const gameObj = child as Phaser.GameObjects.Sprite;
      if (gameObj.visible !== undefined && gameObj.visible) {
        count++;
        // Containers add extra calls
        if (child instanceof Phaser.GameObjects.Container) {
          count += (child as Phaser.GameObjects.Container).length;
        }
      }
    });
    return count;
  }

  private updateDisplay(stats: PerformanceStats): void {
    if (!this.statsText) return;

    const fpsColor = this.getFPSColor(stats.fps);
    const memoryText = stats.memory !== null
      ? `${stats.memory}MB / ${stats.memoryLimit}MB`
      : 'N/A';

    const lines = [
      `FPS: ${stats.fps} (${stats.fpsMin}-${stats.fpsMax})`,
      `Avg: ${stats.fpsAverage} | Delta: ${stats.frameTime.toFixed(1)}ms`,
      `Memory: ${memoryText}`,
      `Draw Calls: ~${stats.drawCalls}`,
      `Entities: ${stats.entityCount}`,
      `Timers: ${stats.activeTimers} | Tweens: ${stats.activeTweens}`
    ];

    this.statsText.setText(lines.join('\n'));
    this.statsText.setColor(fpsColor);
  }

  private updateGraph(): void {
    if (!this.graphBars.length) return;

    for (let i = 0; i < this.maxHistoryLength; i++) {
      const fps = this.fpsHistory[i] || 0;
      const height = Math.min((fps / 60) * 40, 40);
      const color = this.getFPSColorHex(fps);

      this.graphBars[i].setSize(2, height);
      this.graphBars[i].setFillStyle(color);
    }
  }

  private getFPSColor(fps: number): string {
    if (fps >= this.thresholds.fpsWarning) return '#00ff00';
    if (fps >= this.thresholds.fpsCritical) return '#ffff00';
    return '#ff0000';
  }

  private getFPSColorHex(fps: number): number {
    if (fps >= this.thresholds.fpsWarning) return 0x00ff00;
    if (fps >= this.thresholds.fpsCritical) return 0xffff00;
    return 0xff0000;
  }

  public toggle(): void {
    this.isVisible = !this.isVisible;
    if (this.container) {
      this.container.setVisible(this.isVisible);
    }
  }

  public show(): void {
    this.isVisible = true;
    if (this.container) {
      this.container.setVisible(true);
    }
  }

  public hide(): void {
    this.isVisible = false;
    if (this.container) {
      this.container.setVisible(false);
    }
  }

  public isShowing(): boolean {
    return this.isVisible;
  }

  public getWarnings(): string[] {
    const stats = this.getStats();
    const warnings: string[] = [];

    if (stats.fps < this.thresholds.fpsCritical) {
      warnings.push(`Critical FPS: ${stats.fps}`);
    } else if (stats.fps < this.thresholds.fpsWarning) {
      warnings.push(`Low FPS: ${stats.fps}`);
    }

    if (stats.memory !== null && stats.memoryLimit !== null) {
      const memoryPercent = (stats.memory / stats.memoryLimit) * 100;
      if (memoryPercent > this.thresholds.memoryCritical) {
        warnings.push(`Critical memory usage: ${memoryPercent.toFixed(0)}%`);
      } else if (memoryPercent > this.thresholds.memoryWarning) {
        warnings.push(`High memory usage: ${memoryPercent.toFixed(0)}%`);
      }
    }

    return warnings;
  }

  public logStats(): void {
    const stats = this.getStats();
    console.group('Performance Stats');
    console.log(`FPS: ${stats.fps} (min: ${stats.fpsMin}, max: ${stats.fpsMax}, avg: ${stats.fpsAverage})`);
    console.log(`Frame Time: ${stats.frameTime.toFixed(2)}ms`);
    if (stats.memory !== null) {
      console.log(`Memory: ${stats.memory}MB / ${stats.memoryLimit}MB`);
    }
    console.log(`Draw Calls: ~${stats.drawCalls}`);
    console.log(`Entities: ${stats.entityCount}`);
    console.log(`Active Timers: ${stats.activeTimers}`);
    console.log(`Active Tweens: ${stats.activeTweens}`);
    console.groupEnd();
  }

  public destroy(): void {
    if (this.container) {
      this.container.destroy();
      this.container = null;
    }
    this.graphBars = [];
    this.fpsHistory = [];
    this.scene = null;
  }
}

export default PerformanceMonitor;
