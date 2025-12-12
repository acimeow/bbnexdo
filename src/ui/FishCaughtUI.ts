import Phaser from 'phaser';
import { FishData, FishQuality, FishRarity, FISH_QUALITY_MULTIPLIERS } from '../data/fish';
import { CaughtFish } from '../systems/FishingSystem';

/**
 * Quality colors for display
 */
const QUALITY_COLORS: Record<FishQuality, number> = {
  [FishQuality.NORMAL]: 0xffffff,
  [FishQuality.SILVER]: 0xc0c0c0,
  [FishQuality.GOLD]: 0xffd700,
  [FishQuality.IRIDIUM]: 0x9333ea,
};

/**
 * Quality text colors
 */
const QUALITY_TEXT_COLORS: Record<FishQuality, string> = {
  [FishQuality.NORMAL]: '#ffffff',
  [FishQuality.SILVER]: '#c0c0c0',
  [FishQuality.GOLD]: '#ffd700',
  [FishQuality.IRIDIUM]: '#a855f7',
};

/**
 * Rarity colors for fish name
 */
const RARITY_COLORS: Record<FishRarity, string> = {
  [FishRarity.COMMON]: '#ffffff',
  [FishRarity.UNCOMMON]: '#3b82f6',
  [FishRarity.RARE]: '#a855f7',
  [FishRarity.LEGENDARY]: '#ffd700',
};

/**
 * FishCaughtUI - Shows the caught fish details
 */
export class FishCaughtUI {
  private scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container;
  private isShowing: boolean = false;

  // UI Elements
  private background!: Phaser.GameObjects.Rectangle;
  private panel!: Phaser.GameObjects.Rectangle;
  private panelBorder!: Phaser.GameObjects.Rectangle;
  private fishSprite!: Phaser.GameObjects.Sprite;
  private fishGlow!: Phaser.GameObjects.Rectangle;
  private titleText!: Phaser.GameObjects.Text;
  private fishNameText!: Phaser.GameObjects.Text;
  private sizeText!: Phaser.GameObjects.Text;
  private qualityText!: Phaser.GameObjects.Text;
  private priceText!: Phaser.GameObjects.Text;
  private newBadge!: Phaser.GameObjects.Container;
  private descriptionText!: Phaser.GameObjects.Text;
  private continueText!: Phaser.GameObjects.Text;

  // Callbacks
  private onClose?: () => void;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;

    // Create container
    this.container = scene.add.container(0, 0);
    this.container.setDepth(2100);
    this.container.setVisible(false);
    this.container.setScrollFactor(0);

    this.createUI();
    this.setupInput();
  }

  /**
   * Create UI elements
   */
  private createUI(): void {
    const centerX = this.scene.cameras.main.width / 2;
    const centerY = this.scene.cameras.main.height / 2;

    // Semi-transparent background
    this.background = this.scene.add.rectangle(
      centerX,
      centerY,
      this.scene.cameras.main.width,
      this.scene.cameras.main.height,
      0x000000,
      0.8
    );
    this.background.setScrollFactor(0);
    this.container.add(this.background);

    // Main panel
    const panelWidth = 350;
    const panelHeight = 400;

    // Panel border (glow effect)
    this.panelBorder = this.scene.add.rectangle(
      centerX,
      centerY,
      panelWidth + 8,
      panelHeight + 8,
      0x4a90d9,
      0.5
    );
    this.panelBorder.setScrollFactor(0);
    this.container.add(this.panelBorder);

    // Panel background
    this.panel = this.scene.add.rectangle(centerX, centerY, panelWidth, panelHeight, 0x1a2744);
    this.panel.setScrollFactor(0);
    this.panel.setStrokeStyle(3, 0x4a90d9);
    this.container.add(this.panel);

    // Title
    this.titleText = this.scene.add.text(centerX, centerY - 170, 'FISH CAUGHT!', {
      fontSize: '28px',
      fontStyle: 'bold',
      color: '#4ade80',
      stroke: '#000000',
      strokeThickness: 4,
    });
    this.titleText.setScrollFactor(0);
    this.titleText.setOrigin(0.5);
    this.container.add(this.titleText);

    // Fish glow background
    this.fishGlow = this.scene.add.rectangle(centerX, centerY - 80, 100, 100, 0xffffff, 0.2);
    this.fishGlow.setScrollFactor(0);
    this.container.add(this.fishGlow);

    // Fish sprite
    this.fishSprite = this.scene.add.sprite(centerX, centerY - 80, 'fish_icon');
    this.fishSprite.setScrollFactor(0);
    this.fishSprite.setDisplaySize(80, 80);
    this.container.add(this.fishSprite);

    // New badge container
    this.newBadge = this.scene.add.container(centerX + 60, centerY - 120);
    this.newBadge.setScrollFactor(0);

    const badgeBg = this.scene.add.rectangle(0, 0, 50, 24, 0xef4444);
    badgeBg.setStrokeStyle(2, 0xffffff);

    const badgeText = this.scene.add.text(0, 0, 'NEW!', {
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#ffffff',
    });
    badgeText.setOrigin(0.5);

    this.newBadge.add([badgeBg, badgeText]);
    this.newBadge.setVisible(false);
    this.container.add(this.newBadge);

    // Fish name
    this.fishNameText = this.scene.add.text(centerX, centerY - 10, '', {
      fontSize: '24px',
      fontStyle: 'bold',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 3,
    });
    this.fishNameText.setScrollFactor(0);
    this.fishNameText.setOrigin(0.5);
    this.container.add(this.fishNameText);

    // Size
    this.sizeText = this.scene.add.text(centerX, centerY + 30, '', {
      fontSize: '18px',
      color: '#a0a0a0',
    });
    this.sizeText.setScrollFactor(0);
    this.sizeText.setOrigin(0.5);
    this.container.add(this.sizeText);

    // Quality
    this.qualityText = this.scene.add.text(centerX, centerY + 60, '', {
      fontSize: '20px',
      fontStyle: 'bold',
      color: '#ffffff',
    });
    this.qualityText.setScrollFactor(0);
    this.qualityText.setOrigin(0.5);
    this.container.add(this.qualityText);

    // Price
    this.priceText = this.scene.add.text(centerX, centerY + 95, '', {
      fontSize: '22px',
      fontStyle: 'bold',
      color: '#ffd700',
      stroke: '#000000',
      strokeThickness: 2,
    });
    this.priceText.setScrollFactor(0);
    this.priceText.setOrigin(0.5);
    this.container.add(this.priceText);

    // Description
    this.descriptionText = this.scene.add.text(centerX, centerY + 135, '', {
      fontSize: '14px',
      color: '#8899aa',
      align: 'center',
      wordWrap: { width: 300 },
    });
    this.descriptionText.setScrollFactor(0);
    this.descriptionText.setOrigin(0.5, 0);
    this.container.add(this.descriptionText);

    // Continue text
    this.continueText = this.scene.add.text(centerX, centerY + 180, 'Press SPACE or Click to continue', {
      fontSize: '14px',
      color: '#6699aa',
    });
    this.continueText.setScrollFactor(0);
    this.continueText.setOrigin(0.5);
    this.container.add(this.continueText);
  }

  /**
   * Set up input handling
   */
  private setupInput(): void {
    // Keyboard
    this.scene.input.keyboard?.on('keydown-SPACE', () => {
      if (this.isShowing) {
        this.hide();
      }
    });

    this.scene.input.keyboard?.on('keydown-ENTER', () => {
      if (this.isShowing) {
        this.hide();
      }
    });

    this.scene.input.keyboard?.on('keydown-ESC', () => {
      if (this.isShowing) {
        this.hide();
      }
    });

    // Mouse click
    this.background.setInteractive();
    this.background.on('pointerdown', () => {
      if (this.isShowing) {
        this.hide();
      }
    });

    this.panel.setInteractive();
    this.panel.on('pointerdown', () => {
      if (this.isShowing) {
        this.hide();
      }
    });
  }

  /**
   * Show the caught fish UI
   */
  public show(caughtFish: CaughtFish, onClose?: () => void): void {
    this.onClose = onClose;
    this.isShowing = true;

    // Update fish sprite
    const fishIconKey = `fish_${caughtFish.fish.id}`;
    if (this.scene.textures.exists(fishIconKey)) {
      this.fishSprite.setTexture(fishIconKey);
    } else {
      this.fishSprite.setTexture('fish_icon');
    }

    // Set fish tint based on rarity
    this.setFishVisuals(caughtFish.fish.rarity, caughtFish.quality);

    // Update text
    this.fishNameText.setText(caughtFish.fish.name);
    this.fishNameText.setColor(RARITY_COLORS[caughtFish.fish.rarity]);

    this.sizeText.setText(`Size: ${caughtFish.size} cm`);

    const qualityName = this.getQualityName(caughtFish.quality);
    this.qualityText.setText(`Quality: ${qualityName}`);
    this.qualityText.setColor(QUALITY_TEXT_COLORS[caughtFish.quality]);

    this.priceText.setText(`Sell Price: ${caughtFish.price}G`);

    this.descriptionText.setText(caughtFish.fish.description);

    // Show/hide new badge
    this.newBadge.setVisible(caughtFish.isNewCatch);

    // Show with animation
    this.container.setAlpha(0);
    this.container.setVisible(true);

    this.scene.tweens.add({
      targets: this.container,
      alpha: 1,
      duration: 300,
      ease: 'Quad.easeOut',
    });

    // Fish bounce animation
    this.scene.tweens.add({
      targets: this.fishSprite,
      y: this.fishSprite.y - 10,
      duration: 500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Glow pulse animation
    this.scene.tweens.add({
      targets: this.fishGlow,
      alpha: 0.4,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // New badge animation
    if (caughtFish.isNewCatch) {
      this.scene.tweens.add({
        targets: this.newBadge,
        angle: { from: -5, to: 5 },
        duration: 200,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }

    // Continue text blink
    this.scene.tweens.add({
      targets: this.continueText,
      alpha: 0.5,
      duration: 500,
      yoyo: true,
      repeat: -1,
    });
  }

  /**
   * Set fish visuals based on rarity and quality
   */
  private setFishVisuals(rarity: FishRarity, quality: FishQuality): void {
    // Set fish sprite tint based on rarity
    switch (rarity) {
      case FishRarity.LEGENDARY:
        this.fishSprite.setTint(0xffd700);
        this.fishGlow.setFillStyle(0xffd700, 0.3);
        break;
      case FishRarity.RARE:
        this.fishSprite.setTint(0xa855f7);
        this.fishGlow.setFillStyle(0xa855f7, 0.3);
        break;
      case FishRarity.UNCOMMON:
        this.fishSprite.setTint(0x3b82f6);
        this.fishGlow.setFillStyle(0x3b82f6, 0.3);
        break;
      default:
        this.fishSprite.clearTint();
        this.fishGlow.setFillStyle(0xffffff, 0.2);
    }

    // Add quality sparkle for gold/iridium
    if (quality === FishQuality.GOLD || quality === FishQuality.IRIDIUM) {
      this.panelBorder.setFillStyle(QUALITY_COLORS[quality], 0.5);
    } else {
      this.panelBorder.setFillStyle(0x4a90d9, 0.5);
    }
  }

  /**
   * Get display name for quality
   */
  private getQualityName(quality: FishQuality): string {
    switch (quality) {
      case FishQuality.IRIDIUM:
        return 'Iridium';
      case FishQuality.GOLD:
        return 'Gold';
      case FishQuality.SILVER:
        return 'Silver';
      default:
        return 'Normal';
    }
  }

  /**
   * Hide the UI
   */
  public hide(): void {
    if (!this.isShowing) return;

    this.isShowing = false;

    // Stop all tweens
    this.scene.tweens.killTweensOf(this.fishSprite);
    this.scene.tweens.killTweensOf(this.fishGlow);
    this.scene.tweens.killTweensOf(this.newBadge);
    this.scene.tweens.killTweensOf(this.continueText);

    // Reset positions
    const centerY = this.scene.cameras.main.height / 2;
    this.fishSprite.setY(centerY - 80);
    this.fishGlow.setAlpha(0.2);
    this.continueText.setAlpha(1);
    this.newBadge.setAngle(0);

    // Hide with animation
    this.scene.tweens.add({
      targets: this.container,
      alpha: 0,
      duration: 200,
      onComplete: () => {
        this.container.setVisible(false);

        if (this.onClose) {
          this.onClose();
        }
      },
    });
  }

  /**
   * Check if UI is showing
   */
  public isVisible(): boolean {
    return this.isShowing;
  }

  /**
   * Destroy the UI
   */
  public destroy(): void {
    this.scene.tweens.killTweensOf(this.fishSprite);
    this.scene.tweens.killTweensOf(this.fishGlow);
    this.scene.tweens.killTweensOf(this.newBadge);
    this.scene.tweens.killTweensOf(this.continueText);
    this.container.destroy();
  }
}
