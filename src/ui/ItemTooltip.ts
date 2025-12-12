import Phaser from 'phaser';
import { Item, ItemType } from '../data/items';

/**
 * ItemTooltip - Shows item information on hover
 * Displays: name, type, description, sell price, stack count
 */
export class ItemTooltip {
  private scene: Phaser.Scene;
  private container: Phaser.GameObjects.Container;
  private background: Phaser.GameObjects.Rectangle;
  private nameText: Phaser.GameObjects.Text;
  private typeText: Phaser.GameObjects.Text;
  private descriptionText: Phaser.GameObjects.Text;
  private priceText: Phaser.GameObjects.Text;
  private stackText: Phaser.GameObjects.Text;
  private divider: Phaser.GameObjects.Rectangle;

  private isVisible: boolean = false;
  private currentItem: Item | null = null;

  // Tooltip dimensions
  private static readonly WIDTH = 220;
  private static readonly PADDING = 12;
  private static readonly DEPTH = 3000;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.container = this.scene.add.container(0, 0);
    this.container.setDepth(ItemTooltip.DEPTH);
    this.container.setScrollFactor(0);

    // Create background
    this.background = this.scene.add.rectangle(0, 0, ItemTooltip.WIDTH, 100, 0x1a1a2e, 0.95);
    this.background.setStrokeStyle(2, 0x4a4a6a);
    this.background.setOrigin(0, 0);
    this.container.add(this.background);

    // Create name text (title)
    this.nameText = this.scene.add.text(ItemTooltip.PADDING, ItemTooltip.PADDING, '', {
      fontSize: '16px',
      color: '#ffffff',
      fontStyle: 'bold',
      wordWrap: { width: ItemTooltip.WIDTH - ItemTooltip.PADDING * 2 },
    });
    this.container.add(this.nameText);

    // Create type text
    this.typeText = this.scene.add.text(ItemTooltip.PADDING, 34, '', {
      fontSize: '12px',
      color: '#7f8c8d',
    });
    this.container.add(this.typeText);

    // Create divider line
    this.divider = this.scene.add.rectangle(
      ItemTooltip.PADDING,
      50,
      ItemTooltip.WIDTH - ItemTooltip.PADDING * 2,
      1,
      0x4a4a6a
    );
    this.divider.setOrigin(0, 0);
    this.container.add(this.divider);

    // Create description text
    this.descriptionText = this.scene.add.text(ItemTooltip.PADDING, 58, '', {
      fontSize: '12px',
      color: '#bdc3c7',
      wordWrap: { width: ItemTooltip.WIDTH - ItemTooltip.PADDING * 2 },
      lineSpacing: 2,
    });
    this.container.add(this.descriptionText);

    // Create price text
    this.priceText = this.scene.add.text(ItemTooltip.PADDING, 100, '', {
      fontSize: '12px',
      color: '#f1c40f',
    });
    this.container.add(this.priceText);

    // Create stack text
    this.stackText = this.scene.add.text(ItemTooltip.PADDING, 116, '', {
      fontSize: '11px',
      color: '#95a5a6',
    });
    this.container.add(this.stackText);

    // Hide by default
    this.hide();
  }

  /**
   * Show tooltip with item information
   */
  public show(item: Item, quantity: number, x: number, y: number): void {
    this.currentItem = item;
    this.isVisible = true;

    // Update text content
    this.nameText.setText(item.name);
    this.typeText.setText(this.getTypeLabel(item.type));
    this.typeText.setColor(this.getTypeColor(item.type));
    this.descriptionText.setText(item.description);
    this.priceText.setText(`Sell: ${item.price}g`);

    // Show stack info for stackable items
    if (item.stackable && quantity > 1) {
      this.stackText.setText(`Stack: ${quantity}/${item.maxStack}`);
      this.stackText.setVisible(true);
    } else {
      this.stackText.setVisible(false);
    }

    // Calculate dynamic height based on content
    const descHeight = this.descriptionText.height;
    let totalHeight = ItemTooltip.PADDING + 20 + 14 + 8 + descHeight + 10 + 14;
    if (item.stackable && quantity > 1) {
      totalHeight += 16;
    }
    totalHeight += ItemTooltip.PADDING;

    // Update background size
    this.background.setSize(ItemTooltip.WIDTH, totalHeight);

    // Reposition elements based on description height
    const priceY = 58 + descHeight + 8;
    this.priceText.setY(priceY);
    this.stackText.setY(priceY + 16);

    // Position tooltip (keep within screen bounds)
    const screenWidth = this.scene.cameras.main.width;
    const screenHeight = this.scene.cameras.main.height;

    let tooltipX = x + 16;
    let tooltipY = y + 16;

    // Adjust if tooltip would go off right edge
    if (tooltipX + ItemTooltip.WIDTH > screenWidth - 10) {
      tooltipX = x - ItemTooltip.WIDTH - 8;
    }

    // Adjust if tooltip would go off bottom edge
    if (tooltipY + totalHeight > screenHeight - 10) {
      tooltipY = y - totalHeight - 8;
    }

    // Ensure tooltip doesn't go off left or top
    tooltipX = Math.max(10, tooltipX);
    tooltipY = Math.max(10, tooltipY);

    this.container.setPosition(tooltipX, tooltipY);
    this.container.setVisible(true);
  }

  /**
   * Update tooltip position (for following mouse)
   */
  public updatePosition(x: number, y: number): void {
    if (!this.isVisible) return;

    const screenWidth = this.scene.cameras.main.width;
    const screenHeight = this.scene.cameras.main.height;
    const totalHeight = this.background.height;

    let tooltipX = x + 16;
    let tooltipY = y + 16;

    if (tooltipX + ItemTooltip.WIDTH > screenWidth - 10) {
      tooltipX = x - ItemTooltip.WIDTH - 8;
    }

    if (tooltipY + totalHeight > screenHeight - 10) {
      tooltipY = y - totalHeight - 8;
    }

    tooltipX = Math.max(10, tooltipX);
    tooltipY = Math.max(10, tooltipY);

    this.container.setPosition(tooltipX, tooltipY);
  }

  /**
   * Hide the tooltip
   */
  public hide(): void {
    this.isVisible = false;
    this.currentItem = null;
    this.container.setVisible(false);
  }

  /**
   * Check if tooltip is currently visible
   */
  public isShowing(): boolean {
    return this.isVisible;
  }

  /**
   * Get the currently displayed item
   */
  public getCurrentItem(): Item | null {
    return this.currentItem;
  }

  /**
   * Get human-readable type label
   */
  private getTypeLabel(type: ItemType): string {
    switch (type) {
      case ItemType.TOOL:
        return 'Tool';
      case ItemType.SEED:
        return 'Seed';
      case ItemType.CROP:
        return 'Crop';
      case ItemType.GIFT:
        return 'Gift';
      case ItemType.RESOURCE:
        return 'Resource';
      case ItemType.FISH:
        return 'Fish';
      case ItemType.FOOD:
        return 'Food';
      case ItemType.SPECIAL:
        return 'Special';
      default:
        return 'Item';
    }
  }

  /**
   * Get color for item type
   */
  private getTypeColor(type: ItemType): string {
    switch (type) {
      case ItemType.TOOL:
        return '#e67e22'; // Orange
      case ItemType.SEED:
        return '#27ae60'; // Green
      case ItemType.CROP:
        return '#2ecc71'; // Light green
      case ItemType.GIFT:
        return '#e91e63'; // Pink
      case ItemType.RESOURCE:
        return '#95a5a6'; // Gray
      case ItemType.FISH:
        return '#3498db'; // Blue
      case ItemType.FOOD:
        return '#f39c12'; // Gold
      case ItemType.SPECIAL:
        return '#9b59b6'; // Purple
      default:
        return '#7f8c8d';
    }
  }

  /**
   * Destroy the tooltip
   */
  public destroy(): void {
    this.container.destroy();
  }
}
