import Phaser from 'phaser';
import { HUD } from '../ui/HUD';
import { TimeSystem } from '../systems/TimeSystem';
import { PlayerStats } from '../systems/PlayerStats';

export class UIScene extends Phaser.Scene {
  private hud!: HUD;
  private timeSystem!: TimeSystem;
  private playerStats!: PlayerStats;

  constructor() {
    super({ key: 'UIScene' });
  }

  /**
   * Initialize with data passed from GameScene
   */
  init(data: { timeSystem: TimeSystem; playerStats: PlayerStats }): void {
    this.timeSystem = data.timeSystem;
    this.playerStats = data.playerStats;
  }

  /**
   * Create the HUD overlay
   */
  create(): void {
    // Create the HUD with the systems passed from GameScene
    this.hud = new HUD(this, this.timeSystem, this.playerStats);
  }

  /**
   * Clean up when scene is shut down
   */
  shutdown(): void {
    if (this.hud) {
      this.hud.destroy();
    }
  }
}
