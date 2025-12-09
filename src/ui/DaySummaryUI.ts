import Phaser from 'phaser';
import { ShippedItem } from '../entities/ShippingBin';

export class DaySummaryUI {
  private scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container;
  private isVisible: boolean;
  private onContinueCallback?: () => void;

  // UI elements
  private background!: Phaser.GameObjects.Rectangle;
  private panel!: Phaser.GameObjects.Rectangle;
  private titleText!: Phaser.GameObjects.Text;
  private summaryText!: Phaser.GameObjects.Text;
  private earningsText!: Phaser.GameObjects.Text;
  private continueButton!: Phaser.GameObjects.Rectangle;
  private continueButtonText!: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.isVisible = false;

    // Create container for all UI elements
    this.container = this.scene.add.container(0, 0);
    this.container.setDepth(2000);
    this.container.setScrollFactor(0);

    this.createUI();
    this.hide();
  }

  private createUI(): void {
    const centerX = this.scene.cameras.main.width / 2;
    const centerY = this.scene.cameras.main.height / 2;

    // Semi-transparent background overlay
    this.background = this.scene.add.rectangle(
      centerX,
      centerY,
      this.scene.cameras.main.width,
      this.scene.cameras.main.height,
      0x000000,
      0.8
    );
    this.background.setScrollFactor(0);

    // Main panel with pixel-art styling
    const panelWidth = 500;
    const panelHeight = 450;
    this.panel = this.scene.add.rectangle(centerX, centerY, panelWidth, panelHeight, 0x2d4a3e);
    this.panel.setStrokeStyle(6, 0x8b7355);
    this.panel.setScrollFactor(0);

    // Inner border
    const innerBorder = this.scene.add.rectangle(centerX, centerY, panelWidth - 20, panelHeight - 20);
    innerBorder.setStrokeStyle(2, 0xa0826d);
    innerBorder.setFillStyle(0x3a5f4a, 1);
    innerBorder.setScrollFactor(0);

    // Title
    this.titleText = this.scene.add.text(centerX, centerY - 190, 'Day Complete!', {
      fontSize: '32px',
      color: '#ffd700',
      fontStyle: 'bold',
    });
    this.titleText.setOrigin(0.5);
    this.titleText.setScrollFactor(0);
    this.titleText.setShadow(2, 2, '#000000', 2);

    // Subtitle
    const subtitleText = this.scene.add.text(centerX, centerY - 155, 'Shipping Results', {
      fontSize: '18px',
      color: '#ffffff',
    });
    subtitleText.setOrigin(0.5);
    subtitleText.setScrollFactor(0);

    // Summary text
    this.summaryText = this.scene.add.text(centerX, centerY - 115, '', {
      fontSize: '16px',
      color: '#ffffff',
      align: 'left',
      lineSpacing: 4,
      wordWrap: { width: 450 },
    });
    this.summaryText.setOrigin(0.5, 0);
    this.summaryText.setScrollFactor(0);

    // Earnings text
    this.earningsText = this.scene.add.text(centerX, centerY + 130, '', {
      fontSize: '24px',
      color: '#ffd700',
      fontStyle: 'bold',
    });
    this.earningsText.setOrigin(0.5);
    this.earningsText.setScrollFactor(0);
    this.earningsText.setShadow(2, 2, '#000000', 2);

    // Continue button
    this.continueButton = this.scene.add.rectangle(centerX, centerY + 180, 160, 50, 0x4ecdc4);
    this.continueButton.setStrokeStyle(3, 0xffffff);
    this.continueButton.setInteractive({ useHandCursor: true });
    this.continueButton.setScrollFactor(0);

    this.continueButtonText = this.scene.add.text(centerX, centerY + 180, 'Continue', {
      fontSize: '20px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    this.continueButtonText.setOrigin(0.5);
    this.continueButtonText.setScrollFactor(0);

    // Button hover effects
    this.continueButton.on('pointerover', () => {
      this.continueButton.setFillStyle(0x3eb0a8);
      this.continueButton.setScale(1.05);
    });

    this.continueButton.on('pointerout', () => {
      this.continueButton.setFillStyle(0x4ecdc4);
      this.continueButton.setScale(1);
    });

    this.continueButton.on('pointerdown', () => {
      this.hide();
      if (this.onContinueCallback) {
        this.onContinueCallback();
      }
    });

    // Add all to container
    this.container.add([
      this.background,
      this.panel,
      innerBorder,
      this.titleText,
      subtitleText,
      this.summaryText,
      this.earningsText,
      this.continueButton,
      this.continueButtonText,
    ]);
  }

  public show(items: ShippedItem[], totalEarnings: number, onContinue?: () => void): void {
    this.onContinueCallback = onContinue;
    this.updateContent(items, totalEarnings);
    this.container.setVisible(true);
    this.isVisible = true;
  }

  public hide(): void {
    this.container.setVisible(false);
    this.isVisible = false;
  }

  public isShowing(): boolean {
    return this.isVisible;
  }

  private updateContent(items: ShippedItem[], totalEarnings: number): void {
    if (items.length === 0) {
      this.summaryText.setText('You didn\'t ship anything today.\n\nHarvest crops and place them in the shipping bin\nto earn money!');
      this.earningsText.setText('Earnings: $0');
      return;
    }

    // Build summary
    let summary = 'Items sold:\n\n';
    items.forEach((item) => {
      const qualityText = item.quality !== 'Normal' ? ` (${item.quality})` : '';
      summary += `  ${item.itemName}${qualityText} x${item.quantity}\n`;
      summary += `    $${item.pricePerItem} each = $${item.totalPrice}\n`;
    });

    this.summaryText.setText(summary);
    this.earningsText.setText(`Total Earnings: $${totalEarnings}`);
  }

  public destroy(): void {
    this.container.destroy();
  }
}
