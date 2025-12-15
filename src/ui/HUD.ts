import Phaser from 'phaser';
import { TimeSystem, TimeData } from '../systems/TimeSystem';
import { PlayerStats } from '../systems/PlayerStats';
import { FriendshipSystem } from '../systems/FriendshipSystem';
import { WeatherSystem } from '../systems/WeatherSystem';
import { MessageSystem } from '../systems/MessageSystem';
import { MascotId, getMascotName, getMascotColor } from '../data/mascots';
import { getSeasonData, Season } from '../data/seasons';

export class HUD {
  private scene: Phaser.Scene;
  private timeSystem: TimeSystem;
  private playerStats: PlayerStats;
  private weatherSystem: WeatherSystem | null = null;
  private messageSystem: MessageSystem;

  // Text elements
  private dayText!: Phaser.GameObjects.Text;
  private dayOfWeekText!: Phaser.GameObjects.Text;
  private seasonText!: Phaser.GameObjects.Text;
  private seasonIconText!: Phaser.GameObjects.Text;
  private timeText!: Phaser.GameObjects.Text;
  private timeOfDayText!: Phaser.GameObjects.Text;
  private weatherText!: Phaser.GameObjects.Text;
  private moneyText!: Phaser.GameObjects.Text;

  // Energy bar elements
  private energyBarBg!: Phaser.GameObjects.Graphics;
  private energyBarFill!: Phaser.GameObjects.Graphics;
  private energyText!: Phaser.GameObjects.Text;

  // Panel backgrounds
  private topLeftPanel!: Phaser.GameObjects.Graphics;
  private topRightPanel!: Phaser.GameObjects.Graphics;
  private bottomCenterPanel!: Phaser.GameObjects.Graphics;

  // Friendship indicator elements
  private friendshipSystem: FriendshipSystem;
  private friendshipIndicator!: Phaser.GameObjects.Container;
  private friendshipPanel!: Phaser.GameObjects.Graphics;
  private friendshipMascotText!: Phaser.GameObjects.Text;
  private friendshipHeartsText!: Phaser.GameObjects.Text;
  private friendshipPromptText!: Phaser.GameObjects.Text;
  private currentNearbyMascot: MascotId | null = null;

  // Message notification elements
  private messageNotification!: Phaser.GameObjects.Container;
  private messageIcon!: Phaser.GameObjects.Text;
  private messageBadge!: Phaser.GameObjects.Graphics;
  private messageCountText!: Phaser.GameObjects.Text;
  private messagePromptText!: Phaser.GameObjects.Text;

  // Constants
  private readonly PADDING = 12;
  private readonly PANEL_ALPHA = 0.7;
  private readonly PANEL_COLOR = 0x1a1a2e;
  private readonly ENERGY_BAR_WIDTH = 200;
  private readonly ENERGY_BAR_HEIGHT = 24;

  constructor(scene: Phaser.Scene, timeSystem: TimeSystem, playerStats: PlayerStats, weatherSystem?: WeatherSystem) {
    this.scene = scene;
    this.timeSystem = timeSystem;
    this.playerStats = playerStats;
    this.weatherSystem = weatherSystem || null;
    this.friendshipSystem = FriendshipSystem.getInstance();
    this.messageSystem = MessageSystem.getInstance();

    this.createHUD();
    this.setupEventListeners();
    this.updateAll();
  }

  /**
   * Set weather system (can be added after construction)
   */
  public setWeatherSystem(weatherSystem: WeatherSystem): void {
    this.weatherSystem = weatherSystem;
    this.weatherSystem.events.on('weatherChanged', this.updateWeather, this);
    this.updateWeather();
  }

  /**
   * Create all HUD elements
   */
  private createHUD(): void {
    this.createTopLeftPanel();
    this.createTopRightPanel();
    this.createBottomCenterPanel();
    this.createFriendshipIndicator();
    this.createMessageNotification();
  }

  /**
   * Create top-left panel (Day, Season, Time, Weather)
   */
  private createTopLeftPanel(): void {
    const x = this.PADDING;
    const y = this.PADDING;

    // Create panel background (will be sized after text)
    this.topLeftPanel = this.scene.add.graphics();
    this.topLeftPanel.setScrollFactor(0);
    this.topLeftPanel.setDepth(100);

    // Day text with day of week
    this.dayText = this.scene.add.text(x + 10, y + 8, 'Day 1', {
      fontSize: '18px',
      color: '#ffffff',
      fontFamily: 'Arial',
      fontStyle: 'bold',
    });
    this.dayText.setScrollFactor(0);
    this.dayText.setDepth(101);

    // Day of week text (next to day)
    this.dayOfWeekText = this.scene.add.text(x + 70, y + 10, 'Monday', {
      fontSize: '14px',
      color: '#aaaaaa',
      fontFamily: 'Arial',
    });
    this.dayOfWeekText.setScrollFactor(0);
    this.dayOfWeekText.setDepth(101);

    // Season icon
    this.seasonIconText = this.scene.add.text(x + 10, y + 32, '', {
      fontSize: '16px',
      fontFamily: 'Arial',
    });
    this.seasonIconText.setScrollFactor(0);
    this.seasonIconText.setDepth(101);

    // Season text
    this.seasonText = this.scene.add.text(x + 30, y + 32, 'Spring', {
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
      fontStyle: 'bold',
    });
    this.timeText.setScrollFactor(0);
    this.timeText.setDepth(101);

    // Time of day text (next to time)
    this.timeOfDayText = this.scene.add.text(x + 90, y + 56, 'Dawn', {
      fontSize: '12px',
      color: '#888888',
      fontFamily: 'Arial',
    });
    this.timeOfDayText.setScrollFactor(0);
    this.timeOfDayText.setDepth(101);

    // Weather text with icon
    this.weatherText = this.scene.add.text(x + 10, y + 76, 'Sunny', {
      fontSize: '14px',
      color: '#87ceeb',
      fontFamily: 'Arial',
    });
    this.weatherText.setScrollFactor(0);
    this.weatherText.setDepth(101);

    // Draw panel background (taller to accommodate weather)
    const panelWidth = 150;
    const panelHeight = 98;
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
   * Create friendship indicator (shows when near a mascot)
   */
  private createFriendshipIndicator(): void {
    const canvasWidth = this.scene.scale.width;

    // Create container for friendship indicator
    this.friendshipIndicator = this.scene.add.container(canvasWidth / 2, 80);
    this.friendshipIndicator.setScrollFactor(0);
    this.friendshipIndicator.setDepth(100);
    this.friendshipIndicator.setVisible(false);

    // Panel background
    this.friendshipPanel = this.scene.add.graphics();
    this.friendshipPanel.fillStyle(this.PANEL_COLOR, 0.85);
    this.friendshipPanel.fillRoundedRect(-100, -30, 200, 60, 10);
    this.friendshipPanel.lineStyle(2, 0xe74c3c, 0.8);
    this.friendshipPanel.strokeRoundedRect(-100, -30, 200, 60, 10);
    this.friendshipIndicator.add(this.friendshipPanel);

    // Mascot name
    this.friendshipMascotText = this.scene.add.text(0, -18, 'Mascot Name', {
      fontSize: '14px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    this.friendshipMascotText.setOrigin(0.5, 0.5);
    this.friendshipIndicator.add(this.friendshipMascotText);

    // Hearts display
    this.friendshipHeartsText = this.scene.add.text(0, 2, '❤❤❤❤❤ Lv.5', {
      fontSize: '14px',
      color: '#ff6b6b',
    });
    this.friendshipHeartsText.setOrigin(0.5, 0.5);
    this.friendshipIndicator.add(this.friendshipHeartsText);

    // Press F prompt
    this.friendshipPromptText = this.scene.add.text(0, 20, 'Press F for details', {
      fontSize: '11px',
      color: '#888888',
    });
    this.friendshipPromptText.setOrigin(0.5, 0.5);
    this.friendshipIndicator.add(this.friendshipPromptText);
  }

  /**
   * Create message notification indicator (top-right, below money)
   */
  private createMessageNotification(): void {
    const canvasWidth = this.scene.scale.width;
    const x = canvasWidth - this.PADDING - 30;
    const y = this.PADDING + 55;

    // Create container
    this.messageNotification = this.scene.add.container(x, y);
    this.messageNotification.setScrollFactor(0);
    this.messageNotification.setDepth(100);

    // Phone icon
    this.messageIcon = this.scene.add.text(0, 0, '📱', {
      fontSize: '24px',
    });
    this.messageIcon.setOrigin(0.5, 0.5);
    this.messageNotification.add(this.messageIcon);

    // Notification badge (red circle)
    this.messageBadge = this.scene.add.graphics();
    this.messageBadge.setPosition(12, -12);
    this.messageNotification.add(this.messageBadge);

    // Count text inside badge
    this.messageCountText = this.scene.add.text(12, -12, '0', {
      fontSize: '10px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    this.messageCountText.setOrigin(0.5, 0.5);
    this.messageNotification.add(this.messageCountText);

    // Press P prompt
    this.messagePromptText = this.scene.add.text(0, 20, 'P', {
      fontSize: '10px',
      color: '#888888',
    });
    this.messagePromptText.setOrigin(0.5, 0.5);
    this.messageNotification.add(this.messagePromptText);

    // Make interactive
    const hitArea = this.scene.add.rectangle(0, 0, 40, 40, 0x000000, 0);
    hitArea.setInteractive({ useHandCursor: true });
    hitArea.on('pointerdown', () => {
      this.scene.events.emit('openPhone');
    });
    this.messageNotification.add(hitArea);

    // Initial update
    this.updateMessageNotification();
  }

  /**
   * Update message notification badge
   */
  public updateMessageNotification(): void {
    const unreadCount = this.messageSystem.getUnreadCount();

    if (unreadCount > 0) {
      // Show badge with count
      this.messageBadge.clear();
      this.messageBadge.fillStyle(0xe74c3c, 1);
      this.messageBadge.fillCircle(0, 0, 10);
      this.messageCountText.setText(unreadCount > 9 ? '9+' : String(unreadCount));
      this.messageCountText.setVisible(true);
      this.messageBadge.setVisible(true);

      // Pulse animation for new messages
      this.scene.tweens.add({
        targets: this.messageIcon,
        scaleX: 1.1,
        scaleY: 1.1,
        duration: 200,
        yoyo: true,
        repeat: 1,
      });
    } else {
      // Hide badge
      this.messageBadge.clear();
      this.messageCountText.setVisible(false);
    }
  }

  /**
   * Show friendship indicator for a mascot
   */
  public showNearbyMascot(mascotId: MascotId): void {
    if (this.currentNearbyMascot === mascotId) return;

    this.currentNearbyMascot = mascotId;
    const friendship = this.friendshipSystem.getFriendship(mascotId);
    if (!friendship) return;

    // Update mascot name
    const mascotName = getMascotName(mascotId);
    this.friendshipMascotText.setText(mascotName);

    // Update hearts display
    const level = friendship.level;
    const filledHearts = '❤'.repeat(Math.min(level, 5));
    const emptyHearts = '♡'.repeat(Math.max(0, 5 - level));
    const displayLevel = level > 5 ? `+${level - 5}` : '';
    this.friendshipHeartsText.setText(`${filledHearts}${emptyHearts} Lv.${level}${displayLevel ? ' ' + displayLevel : ''}`);

    // Update panel border color based on mascot
    const mascotColor = getMascotColor(mascotId);
    this.friendshipPanel.clear();
    this.friendshipPanel.fillStyle(this.PANEL_COLOR, 0.85);
    this.friendshipPanel.fillRoundedRect(-100, -30, 200, 60, 10);
    this.friendshipPanel.lineStyle(2, mascotColor, 0.8);
    this.friendshipPanel.strokeRoundedRect(-100, -30, 200, 60, 10);

    // Show indicator
    this.friendshipIndicator.setVisible(true);
  }

  /**
   * Hide friendship indicator
   */
  public hideNearbyMascot(): void {
    this.currentNearbyMascot = null;
    this.friendshipIndicator.setVisible(false);
  }

  /**
   * Check if showing nearby mascot
   */
  public isShowingNearbyMascot(): boolean {
    return this.currentNearbyMascot !== null;
  }

  /**
   * Get current nearby mascot
   */
  public getNearbyMascot(): MascotId | null {
    return this.currentNearbyMascot;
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

    // Listen to weather changes
    if (this.weatherSystem) {
      this.weatherSystem.events.on('weatherChanged', this.updateWeather, this);
    }

    // Listen to message changes
    this.messageSystem.on('messagesGenerated', this.updateMessageNotification, this);
    this.messageSystem.on('messageAdded', this.updateMessageNotification, this);
    this.messageSystem.on('messageRead', this.updateMessageNotification, this);
    this.messageSystem.on('allMessagesRead', this.updateMessageNotification, this);
  }

  /**
   * Update all HUD elements
   */
  private updateAll(): void {
    const timeData = this.timeSystem.getTimeData();
    const statsData = this.playerStats.getStatsData();

    this.dayText.setText(`Day ${timeData.day}`);
    this.dayOfWeekText.setText(timeData.dayOfWeekName);
    this.seasonText.setText(timeData.season);
    this.timeText.setText(this.timeSystem.getTimeString());
    this.timeOfDayText.setText(timeData.timeOfDay);
    this.moneyText.setText(`$ ${statsData.money}`);
    this.updateEnergyBar(statsData.energy, statsData.maxEnergy);

    // Update season color and icon
    this.updateSeasonDisplay(timeData.season);

    // Update weather
    this.updateWeather();
  }

  /**
   * Update time display
   */
  private updateTime(timeData: TimeData): void {
    this.timeText.setText(this.timeSystem.getTimeString());
    this.timeOfDayText.setText(timeData.timeOfDay);

    // Update time of day color
    this.updateTimeOfDayColor(timeData.timeOfDay);
  }

  /**
   * Update day display
   */
  private updateDay(data: { day: number; dayOfWeekName: string }): void {
    this.dayText.setText(`Day ${data.day}`);
    this.dayOfWeekText.setText(data.dayOfWeekName);
  }

  /**
   * Update season display
   */
  private updateSeason(data: { season: Season }): void {
    this.seasonText.setText(data.season);
    this.updateSeasonDisplay(data.season);
  }

  /**
   * Update season color and icon based on current season
   */
  private updateSeasonDisplay(season: Season | string): void {
    const seasonColors: { [key: string]: string } = {
      Spring: '#90ee90',
      Summer: '#ffd700',
      Autumn: '#ff8c00',
      Winter: '#87ceeb',
      Mystic: '#9370db',
      Dream: '#ff69b4',
    };

    this.seasonText.setColor(seasonColors[season] || '#ffffff');

    // Update season icon
    try {
      const seasonData = getSeasonData(season as Season);
      this.seasonIconText.setText(seasonData.icon);
    } catch {
      this.seasonIconText.setText('');
    }
  }

  /**
   * Update time of day color
   */
  private updateTimeOfDayColor(timeOfDay: string): void {
    const timeColors: { [key: string]: string } = {
      Dawn: '#ff9966',
      Morning: '#ffff99',
      Afternoon: '#ffffff',
      Evening: '#ff6633',
      Night: '#6666aa',
      Midnight: '#333366',
    };

    this.timeOfDayText.setColor(timeColors[timeOfDay] || '#888888');
  }

  /**
   * Update weather display
   */
  private updateWeather(): void {
    if (this.weatherSystem) {
      const weatherData = this.weatherSystem.getWeatherData();
      this.weatherText.setText(`${weatherData.icon} ${weatherData.displayName}`);

      // Update weather color based on type
      const weatherColors: { [key: string]: string } = {
        sunny: '#ffd700',
        cloudy: '#aaaaaa',
        rainy: '#6699cc',
        stormy: '#666699',
        snowy: '#ffffff',
        foggy: '#999999',
      };
      this.weatherText.setColor(weatherColors[weatherData.type] || '#87ceeb');
    } else {
      this.weatherText.setText('');
    }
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

    if (this.weatherSystem) {
      this.weatherSystem.events.off('weatherChanged', this.updateWeather, this);
    }

    // Clean up message listeners
    this.messageSystem.off('messagesGenerated', this.updateMessageNotification, this);
    this.messageSystem.off('messageAdded', this.updateMessageNotification, this);
    this.messageSystem.off('messageRead', this.updateMessageNotification, this);
    this.messageSystem.off('allMessagesRead', this.updateMessageNotification, this);
  }
}
