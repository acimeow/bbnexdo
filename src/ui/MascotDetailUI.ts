import Phaser from 'phaser';
import { FriendshipSystem, POINTS_PER_LEVEL } from '../systems/FriendshipSystem';
import { MascotId, getMascotData, MascotData } from '../data/mascots';
import { HeartDisplay } from './HeartDisplay';
import { getItem } from '../data/items';

/**
 * Gift category hints based on gift types
 */
const GIFT_CATEGORIES: Record<string, string[]> = {
  'Cleaning & Organization': ['cleaning_tools', 'organizer', 'planner', 'schedule_book', 'tidy_decoration', 'neat_gift', 'organized_box'],
  'Sweets & Pastries': ['donut', 'sweet_pastry', 'glazed_donut', 'chocolate_donut'],
  'Handmade & Sentimental': ['handmade_gift', 'photo', 'sentimental_item', 'friendship_necklace', 'handmade_item', 'friendship_item', 'letter', 'sentimental_gift'],
  'Photography & Style': ['accessories', 'camera', 'photo_equipment', 'film', 'sunglasses', 'art_supplies', 'cool_accessory', 'stylish_item'],
  'Strange & Unusual': ['weird_item', 'fish', 'aquarium_supplies', 'strange_object', 'glowing_item', 'unusual_thing', 'mysterious_artifact', 'rare_fish'],
  'Cozy & Warm': ['scarf', 'blanket', 'warm_item', 'cozy_thing'],
};

/**
 * Get category for a gift item
 */
function getGiftCategory(itemId: string): string | null {
  for (const [category, items] of Object.entries(GIFT_CATEGORIES)) {
    if (items.includes(itemId)) {
      return category;
    }
  }
  return null;
}

/**
 * MascotDetailUI - Detailed view of one mascot's friendship
 * Shows full heart display, personality, and gift hints based on level
 */
export class MascotDetailUI extends Phaser.GameObjects.Container {
  private friendshipSystem: FriendshipSystem;
  private currentMascotId: MascotId | null = null;

  // UI Elements
  private overlay!: Phaser.GameObjects.Rectangle;
  private panel!: Phaser.GameObjects.Rectangle;
  private panelBorder!: Phaser.GameObjects.Graphics;
  private portrait!: Phaser.GameObjects.Image;
  private portraitBorder!: Phaser.GameObjects.Graphics;
  private nameText!: Phaser.GameObjects.Text;
  private titleText!: Phaser.GameObjects.Text;
  private heartDisplay!: HeartDisplay;
  private levelText!: Phaser.GameObjects.Text;
  private progressText!: Phaser.GameObjects.Text;
  private progressBarBg!: Phaser.GameObjects.Rectangle;
  private progressBarFill!: Phaser.GameObjects.Graphics;
  private descriptionText!: Phaser.GameObjects.Text;
  private giftHintsContainer!: Phaser.GameObjects.Container;
  private backButton!: Phaser.GameObjects.Container;
  private statusIndicators!: Phaser.GameObjects.Container;

  // Layout constants
  private readonly PANEL_WIDTH = 500;
  private readonly PANEL_HEIGHT = 480;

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
      0.85
    );
    this.overlay.setOrigin(0, 0);
    this.overlay.setInteractive();
    this.add(this.overlay);

    // Main panel
    this.panel = this.scene.add.rectangle(
      centerX,
      centerY,
      this.PANEL_WIDTH,
      this.PANEL_HEIGHT,
      0x1a1a2e,
      0.98
    );
    this.add(this.panel);

    // Panel border
    this.panelBorder = this.scene.add.graphics();
    this.panelBorder.lineStyle(3, 0xe74c3c, 1);
    this.panelBorder.strokeRoundedRect(
      centerX - this.PANEL_WIDTH / 2,
      centerY - this.PANEL_HEIGHT / 2,
      this.PANEL_WIDTH,
      this.PANEL_HEIGHT,
      12
    );
    this.add(this.panelBorder);

    // Portrait border (circular)
    this.portraitBorder = this.scene.add.graphics();
    this.portraitBorder.lineStyle(4, 0xe74c3c, 1);
    this.portraitBorder.strokeCircle(centerX, centerY - 150, 52);
    this.portraitBorder.fillStyle(0x2a2a4a, 1);
    this.portraitBorder.fillCircle(centerX, centerY - 150, 48);
    this.add(this.portraitBorder);

    // Portrait placeholder (will be updated when showing)
    this.portrait = this.scene.add.image(centerX, centerY - 150, 'portrait_catbbi');
    this.portrait.setDisplaySize(80, 80);
    this.add(this.portrait);

    // Name
    this.nameText = this.scene.add.text(centerX, centerY - 85, 'Mascot Name', {
      fontSize: '24px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    this.nameText.setOrigin(0.5, 0.5);
    this.add(this.nameText);

    // Title
    this.titleText = this.scene.add.text(centerX, centerY - 60, 'Guardian of Something', {
      fontSize: '14px',
      color: '#888888',
    });
    this.titleText.setOrigin(0.5, 0.5);
    this.add(this.titleText);

    // Heart display (10 hearts)
    this.heartDisplay = new HeartDisplay(this.scene, centerX - 140, centerY - 30, {
      maxHearts: 10,
      heartSize: 24,
      heartSpacing: 4,
    });
    this.add(this.heartDisplay);

    // Level text
    this.levelText = this.scene.add.text(centerX, centerY + 5, 'Level 1', {
      fontSize: '18px',
      color: '#ff6b6b',
      fontStyle: 'bold',
    });
    this.levelText.setOrigin(0.5, 0.5);
    this.add(this.levelText);

    // Progress bar background
    this.progressBarBg = this.scene.add.rectangle(
      centerX,
      centerY + 30,
      280,
      12,
      0x333355,
      1
    );
    this.add(this.progressBarBg);

    // Progress bar fill
    this.progressBarFill = this.scene.add.graphics();
    this.add(this.progressBarFill);

    // Progress text
    this.progressText = this.scene.add.text(centerX, centerY + 50, '0 / 100 points to next level', {
      fontSize: '12px',
      color: '#888888',
    });
    this.progressText.setOrigin(0.5, 0.5);
    this.add(this.progressText);

    // Status indicators
    this.statusIndicators = this.scene.add.container(centerX, centerY + 75);
    this.add(this.statusIndicators);

    // Description
    this.descriptionText = this.scene.add.text(
      centerX,
      centerY + 110,
      'Personality description goes here.',
      {
        fontSize: '13px',
        color: '#aaaaaa',
        wordWrap: { width: this.PANEL_WIDTH - 60 },
        align: 'center',
      }
    );
    this.descriptionText.setOrigin(0.5, 0);
    this.add(this.descriptionText);

    // Gift hints section
    this.giftHintsContainer = this.scene.add.container(centerX, centerY + 160);
    this.add(this.giftHintsContainer);

    // Back button
    this.backButton = this.createBackButton(
      centerX,
      centerY + this.PANEL_HEIGHT / 2 - 35
    );
    this.add(this.backButton);

    // Set depth
    this.setDepth(1600);
    this.setScrollFactor(0);
  }

  /**
   * Create status indicator row
   */
  private createStatusIndicators(talkedToday: boolean, giftGiven: boolean): void {
    // Clear existing
    this.statusIndicators.removeAll(true);

    // Talked indicator
    const talkedBg = this.scene.add.rectangle(-60, 0, 100, 24, talkedToday ? 0x2ecc71 : 0x444466, 0.8);
    talkedBg.setStrokeStyle(1, talkedToday ? 0x27ae60 : 0x555577);
    const talkedText = this.scene.add.text(-60, 0, talkedToday ? '✓ Talked' : '💬 Talk', {
      fontSize: '12px',
      color: talkedToday ? '#ffffff' : '#888888',
    });
    talkedText.setOrigin(0.5, 0.5);
    this.statusIndicators.add([talkedBg, talkedText]);

    // Gift indicator
    const giftBg = this.scene.add.rectangle(60, 0, 100, 24, giftGiven ? 0x2ecc71 : 0x444466, 0.8);
    giftBg.setStrokeStyle(1, giftGiven ? 0x27ae60 : 0x555577);
    const giftText = this.scene.add.text(60, 0, giftGiven ? '✓ Gift Given' : '🎁 Gift', {
      fontSize: '12px',
      color: giftGiven ? '#ffffff' : '#888888',
    });
    giftText.setOrigin(0.5, 0.5);
    this.statusIndicators.add([giftBg, giftText]);
  }

  /**
   * Create gift hints section based on friendship level
   */
  private createGiftHints(mascotData: MascotData, level: number): void {
    // Clear existing
    this.giftHintsContainer.removeAll(true);

    const centerX = 0;
    let yOffset = 0;

    // Section title
    const sectionTitle = this.scene.add.text(centerX, yOffset, '~ Gift Preferences ~', {
      fontSize: '14px',
      color: '#ff6b6b',
      fontStyle: 'bold',
    });
    sectionTitle.setOrigin(0.5, 0);
    this.giftHintsContainer.add(sectionTitle);
    yOffset += 25;

    if (level < 3) {
      // Too early for hints
      const unknownText = this.scene.add.text(centerX, yOffset, '??? (Become better friends to learn more)', {
        fontSize: '12px',
        color: '#666666',
      });
      unknownText.setOrigin(0.5, 0);
      this.giftHintsContainer.add(unknownText);
    } else if (level < 5) {
      // Level 3-4: Show category hints
      const categories = this.getLovedCategories(mascotData);
      if (categories.length > 0) {
        const hintText = this.scene.add.text(
          centerX,
          yOffset,
          `Seems to like: ${categories[0]}`,
          {
            fontSize: '12px',
            color: '#88cc88',
          }
        );
        hintText.setOrigin(0.5, 0);
        this.giftHintsContainer.add(hintText);
      }
    } else if (level < 8) {
      // Level 5-7: Show one loved gift
      const hintText = this.scene.add.text(centerX, yOffset, '❤ Loves:', {
        fontSize: '12px',
        color: '#ff6b6b',
      });
      hintText.setOrigin(0.5, 0);
      this.giftHintsContainer.add(hintText);
      yOffset += 18;

      if (mascotData.lovedGifts.length > 0) {
        const lovedItem = mascotData.lovedGifts[0];
        const itemData = getItem(lovedItem);
        const itemName = itemData?.name ?? lovedItem.replace(/_/g, ' ');
        const lovedText = this.scene.add.text(centerX, yOffset, `• ${itemName}`, {
          fontSize: '12px',
          color: '#ffaaaa',
        });
        lovedText.setOrigin(0.5, 0);
        this.giftHintsContainer.add(lovedText);
      }
    } else {
      // Level 8+: Show all preferences
      this.createFullGiftPreferences(mascotData, yOffset);
    }
  }

  /**
   * Create full gift preferences display
   */
  private createFullGiftPreferences(mascotData: MascotData, startY: number): void {
    let yOffset = startY;

    // Loved gifts
    const lovedTitle = this.scene.add.text(0, yOffset, '❤ Loves:', {
      fontSize: '12px',
      color: '#ff6b6b',
    });
    lovedTitle.setOrigin(0.5, 0);
    this.giftHintsContainer.add(lovedTitle);
    yOffset += 16;

    const lovedNames = mascotData.lovedGifts.slice(0, 3).map(id => {
      const item = getItem(id);
      return item?.name ?? id.replace(/_/g, ' ');
    });
    const lovedText = this.scene.add.text(0, yOffset, lovedNames.join(', '), {
      fontSize: '11px',
      color: '#ffaaaa',
      wordWrap: { width: this.PANEL_WIDTH - 80 },
      align: 'center',
    });
    lovedText.setOrigin(0.5, 0);
    this.giftHintsContainer.add(lovedText);
    yOffset += 22;

    // Liked gifts
    const likedTitle = this.scene.add.text(0, yOffset, '💙 Likes:', {
      fontSize: '12px',
      color: '#6699ff',
    });
    likedTitle.setOrigin(0.5, 0);
    this.giftHintsContainer.add(likedTitle);
    yOffset += 16;

    const likedNames = mascotData.likedGifts.slice(0, 3).map(id => {
      const item = getItem(id);
      return item?.name ?? id.replace(/_/g, ' ');
    });
    const likedText = this.scene.add.text(0, yOffset, likedNames.join(', '), {
      fontSize: '11px',
      color: '#aaccff',
      wordWrap: { width: this.PANEL_WIDTH - 80 },
      align: 'center',
    });
    likedText.setOrigin(0.5, 0);
    this.giftHintsContainer.add(likedText);
    yOffset += 22;

    // Hated gifts
    const hatedTitle = this.scene.add.text(0, yOffset, '💔 Dislikes:', {
      fontSize: '12px',
      color: '#888888',
    });
    hatedTitle.setOrigin(0.5, 0);
    this.giftHintsContainer.add(hatedTitle);
    yOffset += 16;

    const hatedNames = mascotData.hatedGifts.slice(0, 2).map(id => {
      const item = getItem(id);
      return item?.name ?? id.replace(/_/g, ' ');
    });
    const hatedText = this.scene.add.text(0, yOffset, hatedNames.join(', '), {
      fontSize: '11px',
      color: '#666666',
      wordWrap: { width: this.PANEL_WIDTH - 80 },
      align: 'center',
    });
    hatedText.setOrigin(0.5, 0);
    this.giftHintsContainer.add(hatedText);
  }

  /**
   * Get category hints for loved gifts
   */
  private getLovedCategories(mascotData: MascotData): string[] {
    const categories = new Set<string>();
    for (const itemId of mascotData.lovedGifts) {
      const category = getGiftCategory(itemId);
      if (category) {
        categories.add(category);
      }
    }
    return Array.from(categories);
  }

  /**
   * Create back button
   */
  private createBackButton(x: number, y: number): Phaser.GameObjects.Container {
    const container = this.scene.add.container(x, y);

    const bg = this.scene.add.rectangle(0, 0, 140, 40, 0x4a4a6a, 0.9);
    bg.setStrokeStyle(2, 0x6a6a8a);
    bg.setInteractive({ useHandCursor: true });

    const text = this.scene.add.text(0, 0, '← Back', {
      fontSize: '16px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    text.setOrigin(0.5, 0.5);

    bg.on('pointerover', () => {
      bg.setFillStyle(0x5a5a7a, 1);
      bg.setStrokeStyle(2, 0xe74c3c);
    });

    bg.on('pointerout', () => {
      bg.setFillStyle(0x4a4a6a, 0.9);
      bg.setStrokeStyle(2, 0x6a6a8a);
    });

    bg.on('pointerdown', () => this.hide());

    container.add([bg, text]);
    return container;
  }

  /**
   * Show detail view for a mascot
   */
  public show(mascotId: MascotId): void {
    this.currentMascotId = mascotId;
    const mascotData = getMascotData(mascotId);
    const friendship = this.friendshipSystem.getFriendship(mascotId);

    if (!mascotData || !friendship) return;

    const centerX = this.scene.scale.width / 2;

    // Update portrait
    const portraitKey = `portrait_${mascotId}`;
    if (this.scene.textures.exists(portraitKey)) {
      this.portrait.setTexture(portraitKey);
      this.portrait.setVisible(true);
    } else {
      this.portrait.setVisible(false);
    }

    // Update portrait border color based on mascot
    this.portraitBorder.clear();
    this.portraitBorder.lineStyle(4, mascotData.color, 1);
    this.portraitBorder.strokeCircle(centerX, this.scene.scale.height / 2 - 150, 52);
    this.portraitBorder.fillStyle(0x2a2a4a, 1);
    this.portraitBorder.fillCircle(centerX, this.scene.scale.height / 2 - 150, 48);

    // Update name and title
    this.nameText.setText(mascotData.name);
    this.titleText.setText(mascotData.title);

    // Update heart display
    const progress = this.friendshipSystem.getLevelProgress(mascotId);
    this.heartDisplay.setValue(friendship.level, progress, false);

    // Update level text
    if (friendship.level >= 10) {
      this.levelText.setText('Level 10 (MAX)');
      this.levelText.setColor('#ffd700');
    } else {
      this.levelText.setText(`Level ${friendship.level}`);
      this.levelText.setColor('#ff6b6b');
    }

    // Update progress bar
    this.progressBarFill.clear();
    if (friendship.level < 10) {
      const pointsNeeded = POINTS_PER_LEVEL[friendship.level - 1];
      const barWidth = 280 * (progress / 100);
      this.progressBarFill.fillStyle(0xe74c3c, 1);
      this.progressBarFill.fillRect(centerX - 140, this.scene.scale.height / 2 + 24, barWidth, 12);
      this.progressText.setText(`${friendship.points} / ${pointsNeeded} points to next level`);
      this.progressText.setVisible(true);
      this.progressBarBg.setVisible(true);
    } else {
      this.progressText.setText('Maximum friendship reached!');
      this.progressText.setColor('#ffd700');
      this.progressBarFill.fillStyle(0xffd700, 1);
      this.progressBarFill.fillRect(centerX - 140, this.scene.scale.height / 2 + 24, 280, 12);
    }

    // Update status indicators
    this.createStatusIndicators(friendship.talkedToday, friendship.dailyGiftGiven);

    // Update description
    this.descriptionText.setText(mascotData.description);

    // Update gift hints
    this.createGiftHints(mascotData, friendship.level);

    // Show
    this.isVisible = true;
    this.setVisible(true);
    this.setActive(true);

    // Fade in
    this.setAlpha(0);
    this.scene.tweens.add({
      targets: this,
      alpha: 1,
      duration: 200,
      ease: 'Quad.easeOut',
    });

    this.scene.events.emit('mascotDetailOpened', mascotId);
  }

  /**
   * Hide the detail view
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
        this.currentMascotId = null;
        this.scene.events.emit('mascotDetailClosed');
      },
    });
  }

  /**
   * Check if showing
   */
  public isShowing(): boolean {
    return this.isVisible;
  }

  /**
   * Get current mascot ID
   */
  public getCurrentMascotId(): MascotId | null {
    return this.currentMascotId;
  }

  /**
   * Cleanup
   */
  public destroy(fromScene?: boolean): void {
    this.heartDisplay.destroy();
    this.giftHintsContainer.removeAll(true);
    this.statusIndicators.removeAll(true);
    super.destroy(fromScene);
  }
}
