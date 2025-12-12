import Phaser from 'phaser';
import { HUD } from '../ui/HUD';
import { Toolbar } from '../ui/Toolbar';
import { ItemTooltip } from '../ui/ItemTooltip';
import { TimeSystem } from '../systems/TimeSystem';
import { PlayerStats } from '../systems/PlayerStats';
import { InventorySystem } from '../systems/InventorySystem';

export class UIScene extends Phaser.Scene {
  private hud!: HUD;
  private toolbar!: Toolbar;
  private itemTooltip!: ItemTooltip;
  private timeSystem!: TimeSystem;
  private playerStats!: PlayerStats;
  private inventorySystem!: InventorySystem;

  constructor() {
    super({ key: 'UIScene' });
  }

  /**
   * Initialize with data passed from GameScene
   */
  init(data: { timeSystem: TimeSystem; playerStats: PlayerStats }): void {
    this.timeSystem = data.timeSystem;
    this.playerStats = data.playerStats;
    // Get the inventory system singleton
    this.inventorySystem = InventorySystem.getInstance();
  }

  /**
   * Create the HUD overlay
   */
  create(): void {
    // Create the HUD with the systems passed from GameScene
    this.hud = new HUD(this, this.timeSystem, this.playerStats);

    // Create item tooltip (used by toolbar)
    this.itemTooltip = new ItemTooltip(this);

    // Create the toolbar at the bottom of the screen
    this.toolbar = new Toolbar(this, this.inventorySystem, this.itemTooltip);

    // Set up number key handlers for toolbar (1-9)
    if (this.input.keyboard) {
      this.input.keyboard.on('keydown-ONE', () => this.toolbar.handleNumberKey(0));
      this.input.keyboard.on('keydown-TWO', () => this.toolbar.handleNumberKey(1));
      this.input.keyboard.on('keydown-THREE', () => this.toolbar.handleNumberKey(2));
      this.input.keyboard.on('keydown-FOUR', () => this.toolbar.handleNumberKey(3));
      this.input.keyboard.on('keydown-FIVE', () => this.toolbar.handleNumberKey(4));
      this.input.keyboard.on('keydown-SIX', () => this.toolbar.handleNumberKey(5));
      this.input.keyboard.on('keydown-SEVEN', () => this.toolbar.handleNumberKey(6));
      this.input.keyboard.on('keydown-EIGHT', () => this.toolbar.handleNumberKey(7));
      this.input.keyboard.on('keydown-NINE', () => this.toolbar.handleNumberKey(8));
    }
  }

  /**
   * Clean up when scene is shut down
   */
  shutdown(): void {
    if (this.hud) {
      this.hud.destroy();
    }
    if (this.toolbar) {
      this.toolbar.destroy();
    }
    if (this.itemTooltip) {
      this.itemTooltip.destroy();
    }
  }
}
