import Phaser from 'phaser';
import { FriendshipSystem } from '../systems/FriendshipSystem';
import { MascotId, getAllMascotIds, getMascotData } from '../data/mascots';
import { HeartDisplay } from './HeartDisplay';

/**
 * FriendshipUI - Full-screen relationship menu
 * Shows all 6 mascots in a grid with friendship status
 */
export class FriendshipUI extends Phaser.GameObjects.Container {
  private friendshipSystem: FriendshipSystem;

  // UI Elements
  private overlay!: Phaser.GameObjects.Rectangle;
  private panel!: Phaser.GameObjects.Rectangle;
  private panelBorder!: Phaser.GameObjects.Graphics;
  private titleText!: Phaser.GameObjects.Text;
  private closeButton!: Phaser.GameObjects.Container;
  private mascotCards: Map<MascotId, MascotCard> = new Map();

  // Layout constants
  private readonly PANEL_WIDTH = 720;
  private readonly PANEL_HEIGHT = 520;
  private readonly CARD_WIDTH = 200;
  private readonly CARD_HEIGHT = 140;
  private readonly CARDS_PER_ROW = 3;
  private readonly CARD_SPACING = 20;

  // State
  private isVisible: boolean = false;

  constructor(scene: Phaser.Scene) {
    super(scene, 0, 0);
    scene.add.existing(this);

    this.friendshipSystem = FriendshipSystem.getInstance();

    this.createUI();
    this.setVisible(false);
    this.setActive(false);
  }

  /**
   * Create all UI elements
   */
  private createUI(): void {
    const centerX = this.scene.scale.width / 2;
    const centerY = this.scene.scale.height / 2;

    // Dark overlay
    this.overlay = this.scene.add.rectangle(
      0,
      0,
      this.scene.scale.width,
      this.scene.scale.height,
      0x000000,
      0.8
    );
    this.overlay.setOrigin(0, 0);
    this.overlay.setInteractive();
    this.add(this.overlay);

    // Main panel background
    this.panel = this.scene.add.rectangle(
      centerX,
      centerY,
      this.PANEL_WIDTH,
      this.PANEL_HEIGHT,
      0x1a1a2e,
      0.98
    );
    this.add(this.panel);

    // Panel border with glow effect
    this.panelBorder = this.scene.add.graphics();
    this.panelBorder.lineStyle(3, 0xe74c3c, 1);
    this.panelBorder.strokeRoundedRect(
      centerX - this.PANEL_WIDTH / 2,
      centerY - this.PANEL_HEIGHT / 2,
      this.PANEL_WIDTH,
      this.PANEL_HEIGHT,
      12
    );
    // Outer glow
    this.panelBorder.lineStyle(6, 0xe74c3c, 0.3);
    this.panelBorder.strokeRoundedRect(
      centerX - this.PANEL_WIDTH / 2 - 2,
      centerY - this.PANEL_HEIGHT / 2 - 2,
      this.PANEL_WIDTH + 4,
      this.PANEL_HEIGHT + 4,
      14
    );
    this.add(this.panelBorder);

    // Title with heart icon
    this.titleText = this.scene.add.text(
      centerX,
      centerY - this.PANEL_HEIGHT / 2 + 35,
      '❤ Friendships ❤',
      {
        fontSize: '28px',
        color: '#ff6b6b',
        fontStyle: 'bold',
      }
    );
    this.titleText.setOrigin(0.5, 0.5);
    this.titleText.setShadow(2, 2, '#000000', 4);
    this.add(this.titleText);

    // Subtitle
    const subtitleText = this.scene.add.text(
      centerX,
      centerY - this.PANEL_HEIGHT / 2 + 62,
      'Click a mascot for details',
      {
        fontSize: '14px',
        color: '#888888',
      }
    );
    subtitleText.setOrigin(0.5, 0.5);
    this.add(subtitleText);

    // Create mascot cards
    this.createMascotCards();

    // Close button
    this.closeButton = this.createCloseButton(
      centerX + this.PANEL_WIDTH / 2 - 30,
      centerY - this.PANEL_HEIGHT / 2 + 30
    );
    this.add(this.closeButton);

    // Set depth
    this.setDepth(1500);
    this.setScrollFactor(0);
  }

  /**
   * Create mascot cards grid
   */
  private createMascotCards(): void {
    const centerX = this.scene.scale.width / 2;
    const centerY = this.scene.scale.height / 2;

    const mascotIds = getAllMascotIds();
    const gridWidth = this.CARDS_PER_ROW * this.CARD_WIDTH + (this.CARDS_PER_ROW - 1) * this.CARD_SPACING;
    const startX = centerX - gridWidth / 2 + this.CARD_WIDTH / 2;
    const startY = centerY - this.PANEL_HEIGHT / 2 + 110;

    mascotIds.forEach((mascotId, index) => {
      const row = Math.floor(index / this.CARDS_PER_ROW);
      const col = index % this.CARDS_PER_ROW;

      const x = startX + col * (this.CARD_WIDTH + this.CARD_SPACING);
      const y = startY + row * (this.CARD_HEIGHT + this.CARD_SPACING);

      const card = new MascotCard(
        this.scene,
        x,
        y,
        mascotId,
        this.CARD_WIDTH,
        this.CARD_HEIGHT,
        () => this.onMascotClick(mascotId)
      );

      this.mascotCards.set(mascotId, card);
      this.add(card);
    });
  }

  /**
   * Create close button
   */
  private createCloseButton(x: number, y: number): Phaser.GameObjects.Container {
    const container = this.scene.add.container(x, y);

    const bg = this.scene.add.circle(0, 0, 18, 0xe74c3c, 0.9);
    bg.setStrokeStyle(2, 0xffffff);
    bg.setInteractive({ useHandCursor: true });

    const xText = this.scene.add.text(0, 0, '✕', {
      fontSize: '20px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    xText.setOrigin(0.5, 0.5);

    bg.on('pointerover', () => {
      bg.setFillStyle(0xff6b6b, 1);
      bg.setScale(1.1);
    });

    bg.on('pointerout', () => {
      bg.setFillStyle(0xe74c3c, 0.9);
      bg.setScale(1);
    });

    bg.on('pointerdown', () => this.hide());

    container.add([bg, xText]);
    return container;
  }

  /**
   * Handle mascot card click
   */
  private onMascotClick(mascotId: MascotId): void {
    // Emit event for GameScene to open detail view
    this.scene.events.emit('openMascotDetail', mascotId);
  }

  /**
   * Show the friendship UI
   */
  public show(): void {
    this.updateAllCards();
    this.isVisible = true;
    this.setVisible(true);
    this.setActive(true);

    // Fade in animation
    this.setAlpha(0);
    this.scene.tweens.add({
      targets: this,
      alpha: 1,
      duration: 200,
      ease: 'Quad.easeOut',
    });

    this.scene.events.emit('friendshipUIOpened');
  }

  /**
   * Hide the friendship UI
   */
  public hide(): void {
    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      duration: 150,
      ease: 'Quad.easeIn',
      onComplete: () => {
        this.isVisible = false;
        this.setVisible(false);
        this.setActive(false);
        this.scene.events.emit('friendshipUIClosed');
      },
    });
  }

  /**
   * Toggle visibility
   */
  public toggle(): void {
    if (this.isVisible) {
      this.hide();
    } else {
      this.show();
    }
  }

  /**
   * Update all mascot cards with current data
   */
  private updateAllCards(): void {
    for (const [mascotId, card] of this.mascotCards) {
      const friendship = this.friendshipSystem.getFriendship(mascotId);
      if (friendship) {
        card.update(
          friendship.level,
          this.friendshipSystem.getLevelProgress(mascotId),
          friendship.talkedToday,
          friendship.dailyGiftGiven
        );
      }
    }
  }

  /**
   * Check if UI is showing
   */
  public isShowing(): boolean {
    return this.isVisible;
  }

  /**
   * Cleanup
   */
  public destroy(fromScene?: boolean): void {
    this.mascotCards.forEach(card => card.destroy());
    this.mascotCards.clear();
    super.destroy(fromScene);
  }
}

/**
 * MascotCard - Individual card showing mascot friendship status
 */
class MascotCard extends Phaser.GameObjects.Container {
  private mascotId: MascotId;
  private cardBg!: Phaser.GameObjects.Rectangle;
  private portrait!: Phaser.GameObjects.Image;
  private nameText!: Phaser.GameObjects.Text;
  private heartDisplay!: HeartDisplay;
  private progressBar!: Phaser.GameObjects.Graphics;
  private progressBarBg!: Phaser.GameObjects.Rectangle;
  private talkedIndicator!: Phaser.GameObjects.Container;
  private giftIndicator!: Phaser.GameObjects.Container;

  private readonly cardWidth: number;
  private readonly cardHeight: number;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    mascotId: MascotId,
    width: number,
    height: number,
    onClick: () => void
  ) {
    super(scene, x, y);
    scene.add.existing(this);

    this.mascotId = mascotId;
    this.cardWidth = width;
    this.cardHeight = height;

    this.createCard(onClick);
  }

  /**
   * Create card elements
   */
  private createCard(onClick: () => void): void {
    const mascotData = getMascotData(this.mascotId);

    // Card background
    this.cardBg = this.scene.add.rectangle(0, 0, this.cardWidth, this.cardHeight, 0x2a2a4a, 0.9);
    this.cardBg.setStrokeStyle(2, 0x4a4a6a);
    this.cardBg.setInteractive({ useHandCursor: true });
    this.add(this.cardBg);

    // Hover effects
    this.cardBg.on('pointerover', () => {
      this.cardBg.setFillStyle(0x3a3a5a, 1);
      this.cardBg.setStrokeStyle(2, 0xe74c3c);
      this.scene.tweens.add({
        targets: this,
        scaleX: 1.02,
        scaleY: 1.02,
        duration: 100,
      });
    });

    this.cardBg.on('pointerout', () => {
      this.cardBg.setFillStyle(0x2a2a4a, 0.9);
      this.cardBg.setStrokeStyle(2, 0x4a4a6a);
      this.scene.tweens.add({
        targets: this,
        scaleX: 1,
        scaleY: 1,
        duration: 100,
      });
    });

    this.cardBg.on('pointerdown', onClick);

    // Portrait (left side)
    const portraitKey = `portrait_${this.mascotId}`;
    if (this.scene.textures.exists(portraitKey)) {
      this.portrait = this.scene.add.image(-this.cardWidth / 2 + 40, -15, portraitKey);
      this.portrait.setDisplaySize(56, 56);
    } else {
      // Fallback colored circle
      const fallbackPortrait = this.scene.add.graphics();
      fallbackPortrait.fillStyle(mascotData.color, 1);
      fallbackPortrait.fillCircle(-this.cardWidth / 2 + 40, -15, 28);
      this.add(fallbackPortrait);
    }
    if (this.portrait) {
      this.add(this.portrait);
    }

    // Name
    this.nameText = this.scene.add.text(10, -35, mascotData.name, {
      fontSize: '16px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    this.nameText.setOrigin(0, 0.5);
    this.add(this.nameText);

    // Title
    const titleText = this.scene.add.text(10, -18, mascotData.title, {
      fontSize: '11px',
      color: '#888888',
    });
    titleText.setOrigin(0, 0.5);
    this.add(titleText);

    // Heart display (compact - 5 hearts)
    this.heartDisplay = new HeartDisplay(this.scene, -this.cardWidth / 2 + 15, 20, {
      maxHearts: 5,
      heartSize: 16,
      heartSpacing: 2,
    });
    this.add(this.heartDisplay);

    // Level text next to hearts
    const levelText = this.scene.add.text(this.cardWidth / 2 - 15, 20, 'Lv.1', {
      fontSize: '14px',
      color: '#ff6b6b',
      fontStyle: 'bold',
    });
    levelText.setOrigin(1, 0.5);
    levelText.setName('levelText');
    this.add(levelText);

    // Progress bar background
    this.progressBarBg = this.scene.add.rectangle(
      0,
      45,
      this.cardWidth - 30,
      8,
      0x333355,
      1
    );
    this.add(this.progressBarBg);

    // Progress bar fill
    this.progressBar = this.scene.add.graphics();
    this.add(this.progressBar);

    // Indicators row
    const indicatorY = this.cardHeight / 2 - 18;

    // Talked today indicator
    this.talkedIndicator = this.createIndicator(-30, indicatorY, '💬', 'Talked');
    this.add(this.talkedIndicator);

    // Gift given indicator
    this.giftIndicator = this.createIndicator(40, indicatorY, '🎁', 'Gift');
    this.add(this.giftIndicator);
  }

  /**
   * Create a status indicator
   */
  private createIndicator(x: number, y: number, icon: string, label: string): Phaser.GameObjects.Container {
    const container = this.scene.add.container(x, y);

    const iconText = this.scene.add.text(0, 0, icon, {
      fontSize: '14px',
    });
    iconText.setOrigin(0.5, 0.5);
    iconText.setName('icon');

    const labelText = this.scene.add.text(0, 14, label, {
      fontSize: '10px',
      color: '#666666',
    });
    labelText.setOrigin(0.5, 0.5);
    labelText.setName('label');

    container.add([iconText, labelText]);
    return container;
  }

  /**
   * Update card with current friendship data
   */
  public update(level: number, progress: number, talkedToday: boolean, giftGiven: boolean): void {
    // Update heart display (shows level / 2 hearts since we have 5 hearts for 10 levels)
    const displayLevel = Math.ceil(level / 2);
    const displayProgress = level % 2 === 1 ? progress : 100;
    this.heartDisplay.setValue(displayLevel, displayProgress);

    // Update level text
    const levelText = this.getByName('levelText') as Phaser.GameObjects.Text;
    if (levelText) {
      levelText.setText(`Lv.${level}`);
    }

    // Update progress bar
    this.progressBar.clear();
    if (level < 10) {
      const barWidth = (this.cardWidth - 30) * (progress / 100);
      this.progressBar.fillStyle(0xe74c3c, 1);
      this.progressBar.fillRect(
        -this.cardWidth / 2 + 15,
        41,
        barWidth,
        8
      );
    } else {
      // Max level - full golden bar
      this.progressBar.fillStyle(0xffd700, 1);
      this.progressBar.fillRect(
        -this.cardWidth / 2 + 15,
        41,
        this.cardWidth - 30,
        8
      );
    }

    // Update indicators
    this.updateIndicator(this.talkedIndicator, talkedToday);
    this.updateIndicator(this.giftIndicator, giftGiven);
  }

  /**
   * Update indicator visual state
   */
  private updateIndicator(indicator: Phaser.GameObjects.Container, active: boolean): void {
    const icon = indicator.getByName('icon') as Phaser.GameObjects.Text;
    const label = indicator.getByName('label') as Phaser.GameObjects.Text;

    if (active) {
      icon.setAlpha(1);
      label.setColor('#88ff88');
      label.setText(label.text.includes('Talked') ? '✓ Talked' : '✓ Gift');
    } else {
      icon.setAlpha(0.4);
      label.setColor('#666666');
      label.setText(label.text.includes('Talked') || label.text.includes('✓ Talked') ? 'Talked' : 'Gift');
    }
  }

  /**
   * Get mascot ID
   */
  public getMascotId(): MascotId {
    return this.mascotId;
  }
}
