import Phaser from 'phaser';
import { TimeSystem, TimeData } from '../systems/TimeSystem';
import { PlayerStats } from '../systems/PlayerStats';

export class HUD {
  private scene: Phaser.Scene;
  private timeSystem: TimeSystem;
  private playerStats: PlayerStats;

  // Text elements
  private dayText!: Phaser.GameObjects.Text;
  private seasonText!: Phaser.GameObjects.Text;
  private timeText!: Phaser.GameObjects.Text;
  private moneyText!: Phaser.GameObjects.Text;

  // Energy bar elements
  private energyBarBg!: Phaser.GameObjects.Graphics;
  private energyBarFill!: Phaser.GameObjects.Graphics;
  private energyText!: Phaser.GameObjects.Text;

  // Panel backgrounds
  private topLeftPanel!: Phaser.GameObjects.Graphics;
  private topRightPanel!: Phaser.GameObjects.Graphics;
  private bottomCenterPanel!: Phaser.GameObjects.Graphics;

  // Constants
  private readonly PADDING = 12;
  private readonly PANEL_ALPHA = 0.7;
  private readonly PANEL_COLOR = 0x1a1a2e;
  private readonly ENERGY_BAR_WIDTH = 200;
  private readonly ENERGY_BAR_HEIGHT = 24;

  constructor(scene: Phaser.Scene, timeSystem: TimeSystem, playerStats: PlayerStats) {
    this.scene = scene;
    this.timeSystem = timeSystem;
    this.playerStats = playerStats;

    this.createHUD();
    this.setupEventListeners();
    this.updateAll();
  }

  /**
   * Create all HUD elements
   */
  private createHUD(): void {
    this.createTopLeftPanel();
    this.createTopRightPanel();
    this.createBottomCenterPanel();
  }

  /**
   * Create top-left panel (Day, Season, Time)
   */
  private createTopLeftPanel(): void {
    const x = this.PADDING;
    const y = this.PADDING;

    // Create panel background (will be sized after text)
    this.topLeftPanel = this.scene.add.graphics();
    this.topLeftPanel.setScrollFactor(0);
    this.topLeftPanel.setDepth(100);

    // Day text
    this.dayText = this.scene.add.text(x + 10, y + 8, 'Day 1', {
      fontSize: '18px',
      color: '#ffffff',
      fontFamily: 'Arial',
      fontStyle: 'bold',
    });
    this.dayText.setScrollFactor(0);
    this.dayText.setDepth(101);

    // Season text
    this.seasonText = this.scene.add.text(x + 10, y + 32, 'Spring', {
      fontSize: '16px',
      color: '#90ee90',
      fontFamily: 'Arial',
    });
    this.seasonText.setScrollFactor(0);
    this.seasonText.setDepth(101);

    // Time text
    this.timeText = this.scene.add.text(x + 10, y + 54, '6:00 AM', {
      fontSize: '16px',
      color: '#ffd700',
      fontFamily: 'Arial',
    });
    this.timeText.setScrollFactor(0);
    this.timeText.setDepth(101);

    // Draw panel background
    const panelWidth = Math.max(this.dayText.width, this.seasonText.width, this.timeText.width) + 20;
    const panelHeight = 76;
    this.drawPanel(this.topLeftPanel, x, y, panelWidth, panelHeight);
  }

  /**
   * Create top-right panel (Money)
   */
  private createTopRightPanel(): void {
    const canvasWidth = this.scene.scale.width;
    const x = canvasWidth - this.PADDING;
    const y = this.PADDING;

    // Create panel background
    this.topRightPanel = this.scene.add.graphics();
    this.topRightPanel.setScrollFactor(0);
    this.topRightPanel.setDepth(100);

    // Money text with icon
    this.moneyText = this.scene.add.text(0, y + 10, '$ 500', {
      fontSize: '20px',
      color: '#ffd700',
      fontFamily: 'Arial',
      fontStyle: 'bold',
    });
    this.moneyText.setOrigin(1, 0);
    this.moneyText.setScrollFactor(0);
    this.moneyText.setDepth(101);
    this.moneyText.setPosition(x - 10, y + 10);

    // Draw panel background
    const panelWidth = this.moneyText.width + 20;
    const panelHeight = 44;
    this.drawPanel(this.topRightPanel, x - panelWidth, y, panelWidth, panelHeight);
  }

  /**
   * Create bottom-center panel (Energy bar)
   */
  private createBottomCenterPanel(): void {
    const canvasWidth = this.scene.scale.width;
    const canvasHeight = this.scene.scale.height;
    const x = (canvasWidth - this.ENERGY_BAR_WIDTH - 20) / 2;
    const y = canvasHeight - this.PADDING - 50;

    // Create panel background
    this.bottomCenterPanel = this.scene.add.graphics();
    this.bottomCenterPanel.setScrollFactor(0);
    this.bottomCenterPanel.setDepth(100);

    const panelWidth = this.ENERGY_BAR_WIDTH + 20;
    const panelHeight = 50;
    this.drawPanel(this.bottomCenterPanel, x, y, panelWidth, panelHeight);

    // Energy label
    const labelText = this.scene.add.text(x + 10, y + 8, 'Energy', {
      fontSize: '14px',
      color: '#ffffff',
      fontFamily: 'Arial',
    });
    labelText.setScrollFactor(0);
    labelText.setDepth(101);

    // Energy bar background
    this.energyBarBg = this.scene.add.graphics();
    this.energyBarBg.setScrollFactor(0);
    this.energyBarBg.setDepth(101);
    this.energyBarBg.fillStyle(0x333333, 1);
    this.energyBarBg.fillRect(x + 10, y + 26, this.ENERGY_BAR_WIDTH, this.ENERGY_BAR_HEIGHT);

    // Energy bar fill
    this.energyBarFill = this.scene.add.graphics();
    this.energyBarFill.setScrollFactor(0);
    this.energyBarFill.setDepth(102);

    // Energy text (shows current/max)
    this.energyText = this.scene.add.text(
      x + 10 + this.ENERGY_BAR_WIDTH / 2,
      y + 26 + this.ENERGY_BAR_HEIGHT / 2,
      '100 / 100',
      {
        fontSize: '14px',
        color: '#ffffff',
        fontFamily: 'Arial',
        fontStyle: 'bold',
      }
    );
    this.energyText.setOrigin(0.5, 0.5);
    this.energyText.setScrollFactor(0);
    this.energyText.setDepth(103);
  }

  /**
   * Draw a panel background
   */
  private drawPanel(
    graphics: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    width: number,
    height: number
  ): void {
    graphics.clear();
    graphics.fillStyle(this.PANEL_COLOR, this.PANEL_ALPHA);
    graphics.fillRoundedRect(x, y, width, height, 8);
    graphics.lineStyle(2, 0x4a4a5e, 0.8);
    graphics.strokeRoundedRect(x, y, width, height, 8);
  }

  /**
   * Setup event listeners for updates
   */
  private setupEventListeners(): void {
    // Listen to time changes
    this.timeSystem.events.on('timeChange', this.updateTime, this);
    this.timeSystem.events.on('dayChange', this.updateDay, this);
    this.timeSystem.events.on('seasonChange', this.updateSeason, this);

    // Listen to stat changes
    this.playerStats.events.on('energyChange', this.updateEnergy, this);
    this.playerStats.events.on('moneyChange', this.updateMoney, this);
  }

  /**
   * Update all HUD elements
   */
  private updateAll(): void {
    const timeData = this.timeSystem.getTimeData();
    const statsData = this.playerStats.getStatsData();

    this.dayText.setText(`Day ${timeData.day}`);
    this.seasonText.setText(timeData.season);
    this.timeText.setText(this.timeSystem.getTimeString());
    this.moneyText.setText(`$ ${statsData.money}`);
    this.updateEnergyBar(statsData.energy, statsData.maxEnergy);

    // Update season color
    this.updateSeasonColor(timeData.season);
  }

  /**
   * Update time display
   */
  private updateTime(_timeData: TimeData): void {
    this.timeText.setText(this.timeSystem.getTimeString());
  }

  /**
   * Update day display
   */
  private updateDay(day: number): void {
    this.dayText.setText(`Day ${day}`);
  }

  /**
   * Update season display
   */
  private updateSeason(season: string): void {
    this.seasonText.setText(season);
    this.updateSeasonColor(season);
  }

  /**
   * Update season color based on current season
   */
  private updateSeasonColor(season: string): void {
    const seasonColors: { [key: string]: string } = {
      Spring: '#90ee90',
      Summer: '#ffd700',
      Autumn: '#ff8c00',
      Winter: '#87ceeb',
      Mystic: '#9370db',
      Dream: '#ff69b4',
    };

    this.seasonText.setColor(seasonColors[season] || '#ffffff');
  }

  /**
   * Update energy display
   */
  private updateEnergy(energy: number, maxEnergy: number): void {
    this.updateEnergyBar(energy, maxEnergy);
  }

  /**
   * Update energy bar visual
   */
  private updateEnergyBar(energy: number, maxEnergy: number): void {
    const percent = energy / maxEnergy;
    const barX = (this.scene.scale.width - this.ENERGY_BAR_WIDTH - 20) / 2 + 10;
    const barY = this.scene.scale.height - this.PADDING - 50 + 26;

    // Clear and redraw fill
    this.energyBarFill.clear();

    // Color based on energy level
    let color = 0x00ff00; // Green
    if (percent < 0.3) {
      color = 0xff0000; // Red
    } else if (percent < 0.6) {
      color = 0xffff00; // Yellow
    }

    this.energyBarFill.fillStyle(color, 1);
    this.energyBarFill.fillRect(barX, barY, this.ENERGY_BAR_WIDTH * percent, this.ENERGY_BAR_HEIGHT);

    // Update text
    this.energyText.setText(`${Math.floor(energy)} / ${maxEnergy}`);
  }

  /**
   * Update money display
   */
  private updateMoney(money: number): void {
    this.moneyText.setText(`$ ${money}`);

    // Reposition panel based on new text width
    const canvasWidth = this.scene.scale.width;
    const x = canvasWidth - this.PADDING;
    const y = this.PADDING;
    const panelWidth = this.moneyText.width + 20;
    const panelHeight = 44;

    this.moneyText.setPosition(x - 10, y + 10);
    this.drawPanel(this.topRightPanel, x - panelWidth, y, panelWidth, panelHeight);
  }

  /**
   * Clean up
   */
  public destroy(): void {
    this.timeSystem.events.off('timeChange', this.updateTime, this);
    this.timeSystem.events.off('dayChange', this.updateDay, this);
    this.timeSystem.events.off('seasonChange', this.updateSeason, this);
    this.playerStats.events.off('energyChange', this.updateEnergy, this);
    this.playerStats.events.off('moneyChange', this.updateMoney, this);
  }
}
