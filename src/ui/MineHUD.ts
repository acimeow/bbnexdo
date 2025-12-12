import Phaser from 'phaser';
import { MineSystem } from '../systems/MineSystem';
import { CombatSystem } from '../systems/CombatSystem';
import { MINE_CONSTANTS } from '../data/mining';

/**
 * MineHUD - UI overlay for the mine scene
 *
 * Features:
 * - Current floor display
 * - Player HP bar
 * - Mini-map (simplified)
 * - Exit mine button
 * - Deepest floor indicator
 */
export class MineHUD {
  private scene: Phaser.Scene;
  private mineSystem: MineSystem;
  private combatSystem: CombatSystem;

  // UI Elements
  private container!: Phaser.GameObjects.Container;

  // Floor display
  private floorPanel!: Phaser.GameObjects.Graphics;
  private floorText!: Phaser.GameObjects.Text;
  private depthText!: Phaser.GameObjects.Text;

  // HP bar
  private hpPanel!: Phaser.GameObjects.Graphics;
  private hpBarBg!: Phaser.GameObjects.Graphics;
  private hpBarFill!: Phaser.GameObjects.Graphics;
  private hpText!: Phaser.GameObjects.Text;

  // Exit button
  private exitButton!: Phaser.GameObjects.Container;
  private exitButtonBg!: Phaser.GameObjects.Graphics;
  private exitButtonText!: Phaser.GameObjects.Text;

  // Mini-map
  private miniMapContainer!: Phaser.GameObjects.Container;
  private miniMapBg!: Phaser.GameObjects.Graphics;
  private miniMapTiles!: Phaser.GameObjects.Graphics;
  private miniMapPlayer!: Phaser.GameObjects.Graphics;

  // Constants
  private readonly PADDING = 12;
  private readonly PANEL_ALPHA = 0.8;
  private readonly PANEL_COLOR = 0x1a1a2e;
  private readonly HP_BAR_WIDTH = 150;
  private readonly HP_BAR_HEIGHT = 20;
  private readonly MINI_MAP_SIZE = 100;
  private readonly MINI_MAP_SCALE = 2;

  constructor(scene: Phaser.Scene, mineSystem: MineSystem, combatSystem: CombatSystem) {
    this.scene = scene;
    this.mineSystem = mineSystem;
    this.combatSystem = combatSystem;

    this.createHUD();
    this.setupEventListeners();
  }

  /**
   * Create all HUD elements
   */
  private createHUD(): void {
    // Create main container
    this.container = this.scene.add.container(0, 0);
    this.container.setScrollFactor(0);
    this.container.setDepth(1000);

    this.createFloorDisplay();
    this.createHPBar();
    this.createExitButton();
    this.createMiniMap();

    // Initial update
    this.updateFloor(this.mineSystem.getCurrentFloor());
    this.updateHP(this.combatSystem.getHP(), this.combatSystem.getMaxHP());
  }

  /**
   * Create floor display panel
   */
  private createFloorDisplay(): void {
    const x = this.PADDING;
    const y = this.PADDING;

    // Panel background
    this.floorPanel = this.scene.add.graphics();
    this.floorPanel.fillStyle(this.PANEL_COLOR, this.PANEL_ALPHA);
    this.floorPanel.fillRoundedRect(x, y, 120, 60, 8);
    this.floorPanel.lineStyle(2, 0x4a4a5e, 0.8);
    this.floorPanel.strokeRoundedRect(x, y, 120, 60, 8);
    this.container.add(this.floorPanel);

    // Floor text
    this.floorText = this.scene.add.text(x + 10, y + 8, 'Floor 1', {
      fontSize: '20px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    this.container.add(this.floorText);

    // Depth indicator
    this.depthText = this.scene.add.text(x + 10, y + 34, 'Deepest: 1', {
      fontSize: '12px',
      color: '#aaaaaa',
    });
    this.container.add(this.depthText);
  }

  /**
   * Create HP bar
   */
  private createHPBar(): void {
    const canvasWidth = this.scene.scale.width;
    const x = canvasWidth - this.PADDING - this.HP_BAR_WIDTH - 20;
    const y = this.PADDING;

    // Panel background
    this.hpPanel = this.scene.add.graphics();
    this.hpPanel.fillStyle(this.PANEL_COLOR, this.PANEL_ALPHA);
    this.hpPanel.fillRoundedRect(x, y, this.HP_BAR_WIDTH + 20, 50, 8);
    this.hpPanel.lineStyle(2, 0xe74c3c, 0.8);
    this.hpPanel.strokeRoundedRect(x, y, this.HP_BAR_WIDTH + 20, 50, 8);
    this.container.add(this.hpPanel);

    // HP label
    const hpLabel = this.scene.add.text(x + 10, y + 6, 'HP', {
      fontSize: '12px',
      color: '#ff6b6b',
      fontStyle: 'bold',
    });
    this.container.add(hpLabel);

    // HP bar background
    this.hpBarBg = this.scene.add.graphics();
    this.hpBarBg.fillStyle(0x333333, 1);
    this.hpBarBg.fillRoundedRect(x + 10, y + 24, this.HP_BAR_WIDTH, this.HP_BAR_HEIGHT, 4);
    this.container.add(this.hpBarBg);

    // HP bar fill
    this.hpBarFill = this.scene.add.graphics();
    this.container.add(this.hpBarFill);

    // HP text
    this.hpText = this.scene.add.text(
      x + 10 + this.HP_BAR_WIDTH / 2,
      y + 24 + this.HP_BAR_HEIGHT / 2,
      '100/100',
      {
        fontSize: '12px',
        color: '#ffffff',
        fontStyle: 'bold',
      }
    );
    this.hpText.setOrigin(0.5);
    this.container.add(this.hpText);
  }

  /**
   * Create exit button
   */
  private createExitButton(): void {
    const canvasWidth = this.scene.scale.width;
    const x = canvasWidth - this.PADDING - 80;
    const y = this.PADDING + 60;

    this.exitButton = this.scene.add.container(x, y);
    this.exitButton.setScrollFactor(0);

    // Button background
    this.exitButtonBg = this.scene.add.graphics();
    this.exitButtonBg.fillStyle(0x8b0000, 0.9);
    this.exitButtonBg.fillRoundedRect(0, 0, 70, 30, 6);
    this.exitButtonBg.lineStyle(2, 0xff6666, 0.8);
    this.exitButtonBg.strokeRoundedRect(0, 0, 70, 30, 6);
    this.exitButton.add(this.exitButtonBg);

    // Button text
    this.exitButtonText = this.scene.add.text(35, 15, 'EXIT', {
      fontSize: '14px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    this.exitButtonText.setOrigin(0.5);
    this.exitButton.add(this.exitButtonText);

    // Make interactive
    const hitArea = new Phaser.Geom.Rectangle(0, 0, 70, 30);
    this.exitButton.setInteractive(hitArea, Phaser.Geom.Rectangle.Contains);

    this.exitButton.on('pointerover', () => {
      this.exitButtonBg.clear();
      this.exitButtonBg.fillStyle(0xaa0000, 1);
      this.exitButtonBg.fillRoundedRect(0, 0, 70, 30, 6);
      this.exitButtonBg.lineStyle(2, 0xff9999, 1);
      this.exitButtonBg.strokeRoundedRect(0, 0, 70, 30, 6);
    });

    this.exitButton.on('pointerout', () => {
      this.exitButtonBg.clear();
      this.exitButtonBg.fillStyle(0x8b0000, 0.9);
      this.exitButtonBg.fillRoundedRect(0, 0, 70, 30, 6);
      this.exitButtonBg.lineStyle(2, 0xff6666, 0.8);
      this.exitButtonBg.strokeRoundedRect(0, 0, 70, 30, 6);
    });

    this.exitButton.on('pointerdown', () => {
      this.onExitClick();
    });

    this.container.add(this.exitButton);
  }

  /**
   * Create mini-map
   */
  private createMiniMap(): void {
    const canvasWidth = this.scene.scale.width;
    const canvasHeight = this.scene.scale.height;
    const x = canvasWidth - this.PADDING - this.MINI_MAP_SIZE;
    const y = canvasHeight - this.PADDING - this.MINI_MAP_SIZE;

    this.miniMapContainer = this.scene.add.container(x, y);
    this.miniMapContainer.setScrollFactor(0);

    // Background
    this.miniMapBg = this.scene.add.graphics();
    this.miniMapBg.fillStyle(0x000000, 0.7);
    this.miniMapBg.fillRect(0, 0, this.MINI_MAP_SIZE, this.MINI_MAP_SIZE);
    this.miniMapBg.lineStyle(2, 0x4a4a5e, 1);
    this.miniMapBg.strokeRect(0, 0, this.MINI_MAP_SIZE, this.MINI_MAP_SIZE);
    this.miniMapContainer.add(this.miniMapBg);

    // Tiles layer
    this.miniMapTiles = this.scene.add.graphics();
    this.miniMapContainer.add(this.miniMapTiles);

    // Player marker
    this.miniMapPlayer = this.scene.add.graphics();
    this.miniMapPlayer.fillStyle(0x00ff00, 1);
    this.miniMapPlayer.fillCircle(0, 0, 3);
    this.miniMapContainer.add(this.miniMapPlayer);

    this.container.add(this.miniMapContainer);

    // Initial render
    this.updateMiniMap();
  }

  /**
   * Update floor display
   */
  public updateFloor(floor: number): void {
    this.floorText.setText(`Floor ${floor}`);
    this.depthText.setText(`Deepest: ${this.mineSystem.getDeepestFloor()}`);

    // Update mini-map
    this.updateMiniMap();
  }

  /**
   * Update HP display
   */
  public updateHP(hp: number, maxHP: number): void {
    const canvasWidth = this.scene.scale.width;
    const x = canvasWidth - this.PADDING - this.HP_BAR_WIDTH - 20;
    const y = this.PADDING;

    // Calculate bar width
    const percent = Math.max(0, hp / maxHP);
    const barWidth = this.HP_BAR_WIDTH * percent;

    // Determine color based on HP
    let color = 0x2ecc71;  // Green
    if (percent < 0.3) {
      color = 0xe74c3c;  // Red
    } else if (percent < 0.6) {
      color = 0xf39c12;  // Yellow
    }

    // Redraw fill
    this.hpBarFill.clear();
    this.hpBarFill.fillStyle(color, 1);
    this.hpBarFill.fillRoundedRect(x + 10, y + 24, barWidth, this.HP_BAR_HEIGHT, 4);

    // Update text
    this.hpText.setText(`${Math.floor(hp)}/${maxHP}`);
  }

  /**
   * Update mini-map
   */
  private updateMiniMap(): void {
    const floorData = this.mineSystem.getCurrentFloorData();
    if (!floorData) return;

    this.miniMapTiles.clear();

    const scale = this.MINI_MAP_SIZE / Math.max(floorData.width, floorData.height);

    // Draw tiles
    for (let y = 0; y < floorData.height; y++) {
      for (let x = 0; x < floorData.width; x++) {
        const tileX = x * scale;
        const tileY = y * scale;
        const tileSize = scale;

        const tileType = floorData.tiles[y][x];

        switch (tileType) {
          case 0:  // Floor
            this.miniMapTiles.fillStyle(0x3a3a3a, 1);
            break;
          case 1:  // Wall
            this.miniMapTiles.fillStyle(0x1a1a1a, 1);
            break;
          case 2:  // Rock
            this.miniMapTiles.fillStyle(0x666666, 1);
            break;
          case 3:  // Ladder down
            this.miniMapTiles.fillStyle(0x8b4513, 1);
            break;
          case 4:  // Ladder up
            this.miniMapTiles.fillStyle(0x00ff00, 1);
            break;
        }

        this.miniMapTiles.fillRect(tileX, tileY, tileSize, tileSize);
      }
    }

    // Draw enemies as red dots
    this.miniMapTiles.fillStyle(0xff0000, 1);
    for (const enemy of floorData.enemies) {
      const ex = enemy.x * scale;
      const ey = enemy.y * scale;
      this.miniMapTiles.fillCircle(ex + scale / 2, ey + scale / 2, 2);
    }
  }

  /**
   * Update player position on mini-map
   */
  public updatePlayerPosition(playerX: number, playerY: number): void {
    const floorData = this.mineSystem.getCurrentFloorData();
    if (!floorData) return;

    const tileSize = MINE_CONSTANTS.TILE_SIZE;
    const scale = this.MINI_MAP_SIZE / Math.max(floorData.width, floorData.height);

    const mapX = (playerX / tileSize) * scale;
    const mapY = (playerY / tileSize) * scale;

    this.miniMapPlayer.setPosition(mapX, mapY);
  }

  /**
   * Handle exit button click
   */
  private onExitClick(): void {
    // Emit exit event for scene to handle
    this.scene.events.emit('exitMineRequested');
  }

  /**
   * Setup event listeners
   */
  private setupEventListeners(): void {
    // Listen to combat system events
    this.combatSystem.events.on('damageTaken', (data: { currentHP: number; maxHP: number }) => {
      this.updateHP(data.currentHP, data.maxHP);
    });

    this.combatSystem.events.on('healed', (data: { currentHP: number; maxHP: number }) => {
      this.updateHP(data.currentHP, data.maxHP);
    });

    // Listen to mine system events
    this.mineSystem.events.on('floorGenerated', () => {
      this.updateMiniMap();
    });

    this.mineSystem.events.on('newDepthReached', (data: { floor: number }) => {
      this.showDepthNotification(data.floor);
    });
  }

  /**
   * Show notification for reaching new depth
   */
  private showDepthNotification(floor: number): void {
    const canvasWidth = this.scene.scale.width;
    const notification = this.scene.add.text(
      canvasWidth / 2,
      100,
      `New Depth Reached: Floor ${floor}!`,
      {
        fontSize: '24px',
        color: '#ffd700',
        fontStyle: 'bold',
        backgroundColor: '#000000',
        padding: { x: 20, y: 10 },
      }
    );
    notification.setOrigin(0.5);
    notification.setScrollFactor(0);
    notification.setDepth(1001);
    notification.setAlpha(0);

    this.scene.tweens.add({
      targets: notification,
      alpha: 1,
      duration: 300,
      yoyo: true,
      hold: 1500,
      onComplete: () => notification.destroy(),
    });
  }

  /**
   * Show/hide HUD
   */
  public setVisible(visible: boolean): void {
    this.container.setVisible(visible);
  }

  /**
   * Destroy HUD
   */
  public destroy(): void {
    this.combatSystem.events.off('damageTaken');
    this.combatSystem.events.off('healed');
    this.mineSystem.events.off('floorGenerated');
    this.mineSystem.events.off('newDepthReached');
    this.container.destroy();
  }
}
