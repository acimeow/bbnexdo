import Phaser from 'phaser';
import { Item, getItem, ItemType } from '../data/items';

/**
 * Inventory slot containing an item and quantity
 */
export interface InventorySlot {
  itemId: string;
  quantity: number;
}

/**
 * InventorySystem - Singleton managing player inventory
 * Handles item storage, stacking, and consumption
 */
export class InventorySystem extends Phaser.Events.EventEmitter {
  private static instance: InventorySystem | null = null;

  private slots: Map<string, InventorySlot>; // itemId -> slot
  private maxSlots: number = 36;

  private constructor() {
    super();
    this.slots = new Map();
    this.addStartingItems();
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): InventorySystem {
    if (!InventorySystem.instance) {
      InventorySystem.instance = new InventorySystem();
    }
    return InventorySystem.instance;
  }

  /**
   * Add starting items for testing/demo
   */
  private addStartingItems(): void {
    // Add some gift items for testing
    this.addItem('donut', 5);
    this.addItem('fish', 3);
    this.addItem('cleaning_tools', 2);
    this.addItem('handmade_gift', 2);
    this.addItem('camera', 1);
    this.addItem('weird_item', 2);
    this.addItem('scarf', 3);
    this.addItem('trash', 1);
  }

  /**
   * Add an item to inventory
   * @returns true if item was added successfully
   */
  public addItem(itemId: string, quantity: number = 1): boolean {
    if (quantity <= 0) return false;

    const item = getItem(itemId);
    const existingSlot = this.slots.get(itemId);

    if (existingSlot) {
      // Item already exists - try to stack
      // For unknown items (not in ITEMS), treat as stackable with no max
      const isStackable = item?.stackable ?? true;
      const maxStack = item?.maxStack ?? 999;

      if (isStackable) {
        const newQuantity = Math.min(existingSlot.quantity + quantity, maxStack);
        const added = newQuantity - existingSlot.quantity;
        existingSlot.quantity = newQuantity;

        if (added > 0) {
          this.emit('itemAdded', { itemId, quantity: added });
          this.emit('inventoryChanged');
        }
        return added > 0;
      } else {
        // Not stackable and already have one
        return false;
      }
    }

    // Check slot limit
    if (this.slots.size >= this.maxSlots) {
      this.emit('inventoryFull');
      return false;
    }

    // Add new slot
    this.slots.set(itemId, { itemId, quantity });
    this.emit('itemAdded', { itemId, quantity });
    this.emit('inventoryChanged');
    return true;
  }

  /**
   * Remove an item from inventory
   * @returns true if item was removed successfully
   */
  public removeItem(itemId: string, quantity: number = 1): boolean {
    if (quantity <= 0) return false;

    const slot = this.slots.get(itemId);
    if (!slot) return false;

    if (slot.quantity < quantity) return false;

    slot.quantity -= quantity;

    if (slot.quantity <= 0) {
      this.slots.delete(itemId);
    }

    this.emit('itemRemoved', { itemId, quantity });
    this.emit('inventoryChanged');
    return true;
  }

  /**
   * Check if player has an item
   */
  public hasItem(itemId: string, quantity: number = 1): boolean {
    const slot = this.slots.get(itemId);
    return slot !== undefined && slot.quantity >= quantity;
  }

  /**
   * Get quantity of an item
   */
  public getItemQuantity(itemId: string): number {
    const slot = this.slots.get(itemId);
    return slot?.quantity ?? 0;
  }

  /**
   * Get all inventory slots
   */
  public getAllSlots(): InventorySlot[] {
    return Array.from(this.slots.values());
  }

  /**
   * Get all items that can be gifted (non-tools, non-special)
   */
  public getGiftableItems(): InventorySlot[] {
    return this.getAllSlots().filter(slot => {
      const item = getItem(slot.itemId);
      if (!item) return true; // Unknown items are giftable
      return item.type !== ItemType.TOOL && item.type !== ItemType.SPECIAL;
    });
  }

  /**
   * Get number of used slots
   */
  public getUsedSlots(): number {
    return this.slots.size;
  }

  /**
   * Get maximum slots
   */
  public getMaxSlots(): number {
    return this.maxSlots;
  }

  /**
   * Check if inventory is full
   */
  public isFull(): boolean {
    return this.slots.size >= this.maxSlots;
  }

  /**
   * Clear all items
   */
  public clear(): void {
    this.slots.clear();
    this.emit('inventoryCleared');
    this.emit('inventoryChanged');
  }

  /**
   * Serialize for saving
   */
  public serialize(): InventorySlot[] {
    return this.getAllSlots();
  }

  /**
   * Deserialize from save data
   */
  public deserialize(data: InventorySlot[]): void {
    this.slots.clear();
    for (const slot of data) {
      this.slots.set(slot.itemId, { ...slot });
    }
    this.emit('inventoryChanged');
  }

  /**
   * Reset to starting items
   */
  public reset(): void {
    this.slots.clear();
    this.addStartingItems();
    this.emit('inventoryChanged');
  }

  /**
   * Reset singleton (for testing)
   */
  public static reset(): void {
    if (InventorySystem.instance) {
      InventorySystem.instance.removeAllListeners();
      InventorySystem.instance = null;
    }
  }

  /**
   * Destroy
   */
  public destroy(): void {
    this.removeAllListeners();
    this.slots.clear();
    InventorySystem.instance = null;
  }
}
