import Phaser from 'phaser';
import { ShippingBin } from '../entities/ShippingBin';

export class ShippingUI {
  private scene: Phaser.Scene;
  private shippingBin: ShippingBin;
  private container: Phaser.GameObjects.Container;
  private isVisible: boolean;

  // UI elements
  private background!: Phaser.GameObjects.Rectangle;
  private panel!: Phaser.GameObjects.Rectangle;
  private titleText!: Phaser.GameObjects.Text;
  private itemsText!: Phaser.GameObjects.Text;
  private totalText!: Phaser.GameObjects.Text;
  private closeButton!: Phaser.GameObjects.Rectangle;
  private closeButtonText!: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene, shippingBin: ShippingBin) {
    this.scene = scene;
    this.shippingBin = shippingBin;
    this.isVisible = false;

    // Create container for all UI elements
    this.container = this.scene.add.container(0, 0);
    this.container.setDepth(1000);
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
      0.7
    );
    this.background.setScrollFactor(0);

    // Main panel
    const panelWidth = 400;
    const panelHeight = 400;
    this.panel = this.scene.add.rectangle(centerX, centerY, panelWidth, panelHeight, 0x3a2f2f);
    this.panel.setStrokeStyle(4, 0x6d5a3d);
    this.panel.setScrollFactor(0);

    // Title
    this.titleText = this.scene.add.text(centerX, centerY - 170, 'Shipping Bin', {
      fontSize: '24px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    this.titleText.setOrigin(0.5);
    this.titleText.setScrollFactor(0);

    // Items list text
    this.itemsText = this.scene.add.text(centerX, centerY - 120, '', {
      fontSize: '16px',
      color: '#ffffff',
      align: 'left',
      wordWrap: { width: 360 },
    });
    this.itemsText.setOrigin(0.5, 0);
    this.itemsText.setScrollFactor(0);

    // Total text
    this.totalText = this.scene.add.text(centerX, centerY + 120, '', {
      fontSize: '20px',
      color: '#ffd700',
      fontStyle: 'bold',
    });
    this.totalText.setOrigin(0.5);
    this.totalText.setScrollFactor(0);

    // Close button
    this.closeButton = this.scene.add.rectangle(centerX, centerY + 160, 120, 40, 0x4ecdc4);
    this.closeButton.setStrokeStyle(2, 0xffffff);
    this.closeButton.setInteractive({ useHandCursor: true });
    this.closeButton.setScrollFactor(0);

    this.closeButtonText = this.scene.add.text(centerX, centerY + 160, 'Close', {
      fontSize: '18px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    this.closeButtonText.setOrigin(0.5);
    this.closeButtonText.setScrollFactor(0);

    // Button hover effects
    this.closeButton.on('pointerover', () => {
      this.closeButton.setFillStyle(0x3eb0a8);
    });

    this.closeButton.on('pointerout', () => {
      this.closeButton.setFillStyle(0x4ecdc4);
    });

    this.closeButton.on('pointerdown', () => {
      this.hide();
    });

    // Add all to container
    this.container.add([
      this.background,
      this.panel,
      this.titleText,
      this.itemsText,
      this.totalText,
      this.closeButton,
      this.closeButtonText,
    ]);
  }

  public show(): void {
    this.updateContent();
    this.container.setVisible(true);
    this.isVisible = true;
  }

  public hide(): void {
    this.container.setVisible(false);
    this.isVisible = false;
  }

  public toggle(): void {
    if (this.isVisible) {
      this.hide();
    } else {
      this.show();
    }
  }

  public isShowing(): boolean {
    return this.isVisible;
  }

  private updateContent(): void {
    const items = this.shippingBin.getShippedItems();

    if (items.length === 0) {
      this.itemsText.setText('No items to ship today.\n\nHarvest crops and add them here!');
      this.totalText.setText('Total: $0');
      return;
    }

    // Build items list
    let itemsList = 'Items to ship:\n\n';
    items.forEach((item) => {
      const qualityText = item.quality !== 'Normal' ? ` (${item.quality})` : '';
      itemsList += `${item.itemName}${qualityText} x${item.quantity}\n`;
      itemsList += `  $${item.pricePerItem} each = $${item.totalPrice}\n\n`;
    });

    this.itemsText.setText(itemsList);

    // Update total
    const total = this.shippingBin.calculateTotal();
    this.totalText.setText(`Total: $${total}`);
  }

  public destroy(): void {
    this.container.destroy();
  }
}
