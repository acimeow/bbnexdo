import Phaser from 'phaser';
import { CropQuality } from '../data/crops';

export interface ShippedItem {
  itemId: string;
  itemName: string;
  quantity: number;
  quality: CropQuality;
  pricePerItem: number;
  totalPrice: number;
}

export class ShippingBin extends Phaser.GameObjects.Sprite {
  private shippedItems: ShippedItem[];
  private tileX: number;
  private tileY: number;

  // Event emitter
  public events: Phaser.Events.EventEmitter;

  constructor(scene: Phaser.Scene, x: number, y: number, tileX: number, tileY: number) {
    super(scene, x, y, 'shipping_bin');

    this.tileX = tileX;
    this.tileY = tileY;
    this.shippedItems = [];
    this.events = new Phaser.Events.EventEmitter();

    // Add to scene
    scene.add.existing(this as any);

    // Set depth so bin is visible
    this.setDepth(2);

    // Make it interactive
    this.setInteractive();
  }

  /**
   * Get tile coordinates
   */
  public getTileCoords(): { x: number; y: number } {
    return { x: this.tileX, y: this.tileY };
  }

  /**
   * Add item to shipping bin
   */
  public addItem(itemId: string, itemName: string, quantity: number, quality: CropQuality, pricePerItem: number): void {
    // Check if item with same quality already exists
    const existingItem = this.shippedItems.find(
      (item) => item.itemId === itemId && item.quality === quality
    );

    if (existingItem) {
      existingItem.quantity += quantity;
      existingItem.totalPrice = existingItem.quantity * existingItem.pricePerItem;
    } else {
      this.shippedItems.push({
        itemId,
        itemName,
        quantity,
        quality,
        pricePerItem,
        totalPrice: quantity * pricePerItem,
      });
    }

    this.events.emit('itemAdded', { itemId, itemName, quantity, quality, pricePerItem });
  }

  /**
   * Get all shipped items
   */
  public getShippedItems(): ShippedItem[] {
    return [...this.shippedItems];
  }

  /**
   * Calculate total value of all shipped items
   */
  public calculateTotal(): number {
    return this.shippedItems.reduce((total, item) => total + item.totalPrice, 0);
  }

  /**
   * Get count of items in bin
   */
  public getItemCount(): number {
    return this.shippedItems.reduce((total, item) => total + item.quantity, 0);
  }

  /**
   * Check if bin has items
   */
  public hasItems(): boolean {
    return this.shippedItems.length > 0;
  }

  /**
   * Clear all items (called at end of day after selling)
   */
  public clear(): void {
    this.shippedItems = [];
    this.events.emit('cleared');
  }

  /**
   * Check if player is near the bin
   */
  public isPlayerNear(playerX: number, playerY: number, range: number = 48): boolean {
    const distance = Phaser.Math.Distance.Between(this.x, this.y, playerX, playerY);
    return distance <= range;
  }

  /**
   * Clean up
   */
  public destroy(fromScene?: boolean): void {
    this.events.removeAllListeners();
    super.destroy(fromScene);
  }
}
