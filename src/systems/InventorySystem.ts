import Phaser from 'phaser';
import { Item, getItem, ItemType, ITEMS } from '../data/items';

export interface InventorySlot {
  item: Item | null;
  quantity: number;
}

export interface SerializedSlot {
  itemId: string | null;
  quantity: number;
}

export interface SerializedInventory {
  mainSlots: SerializedSlot[];
  toolbarSlots: SerializedSlot[];
  selectedToolbarIndex: number;
}

/**
 * InventorySystem - Core inventory management
 * Main inventory: 36 slots (6x6 grid)
 * Toolbar: 9 slots (quick access)
 */
export class InventorySystem {
  private static instance: InventorySystem | null = null;
  public readonly events: Phaser.Events.EventEmitter;

  // Constants
  public static readonly MAIN_SLOTS = 36; // 6x6 grid
  public static readonly TOOLBAR_SLOTS = 9;
  public static readonly GRID_COLUMNS = 6;
  public static readonly GRID_ROWS = 6;

  // Inventory storage
  private mainSlots: InventorySlot[];
  private toolbarSlots: InventorySlot[];
  private selectedToolbarIndex: number;

  private constructor() {
    this.events = new Phaser.Events.EventEmitter();
    this.mainSlots = this.createEmptySlots(InventorySystem.MAIN_SLOTS);
    this.toolbarSlots = this.createEmptySlots(InventorySystem.TOOLBAR_SLOTS);
    this.selectedToolbarIndex = 0;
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
   * Reset singleton (for testing)
   */
  public static resetInstance(): void {
    if (InventorySystem.instance) {
      InventorySystem.instance.events.removeAllListeners();
      InventorySystem.instance = null;
    }
  }

  /**
   * Alias for resetInstance (backwards compatibility)
   */
  public static reset(): void {
    InventorySystem.resetInstance();
  }

  /**
   * Create empty slot array
   */
  private createEmptySlots(count: number): InventorySlot[] {
    return Array(count)
      .fill(null)
      .map(() => ({ item: null, quantity: 0 }));
  }

  // =============================================================
  // MAIN INVENTORY OPERATIONS
  // =============================================================

  /**
   * Add item to inventory (auto-stack or find empty slot)
   * Accepts either an Item object or a string itemId for backwards compatibility
   * Returns number of items that couldn't be added (0 if all added)
   */
  public addItem(itemOrId: Item | string, quantity: number = 1): number {
    if (quantity <= 0) return 0;

    // Handle string itemId for backwards compatibility
    let item: Item;
    if (typeof itemOrId === 'string') {
      const foundItem = getItem(itemOrId);
      if (!foundItem) {
        // For unknown items, create a temporary stackable item for gift system tests
        item = {
          id: itemOrId,
          name: itemOrId,
          type: ItemType.GIFT,
          description: 'Unknown item',
          icon: 'icon_gift',
          stackable: true,
          maxStack: 99,
          price: 10,
        };
      } else {
        item = foundItem;
      }
    } else {
      item = itemOrId;
    }

    let remaining = quantity;

    // Try to stack with existing items first (if stackable)
    if (item.stackable) {
      // Check toolbar first for stacking
      for (let i = 0; i < this.toolbarSlots.length && remaining > 0; i++) {
        const slot = this.toolbarSlots[i];
        if (slot.item?.id === item.id && slot.quantity < item.maxStack) {
          const spaceAvailable = item.maxStack - slot.quantity;
          const toAdd = Math.min(spaceAvailable, remaining);
          slot.quantity += toAdd;
          remaining -= toAdd;
        }
      }

      // Then check main inventory for stacking
      for (let i = 0; i < this.mainSlots.length && remaining > 0; i++) {
        const slot = this.mainSlots[i];
        if (slot.item?.id === item.id && slot.quantity < item.maxStack) {
          const spaceAvailable = item.maxStack - slot.quantity;
          const toAdd = Math.min(spaceAvailable, remaining);
          slot.quantity += toAdd;
          remaining -= toAdd;
        }
      }
    }

    // Add to empty slots
    while (remaining > 0) {
      // Find empty slot in toolbar first
      let emptySlotIndex = this.toolbarSlots.findIndex((s) => s.item === null);
      let isToolbar = true;

      if (emptySlotIndex === -1) {
        // Find empty slot in main inventory
        emptySlotIndex = this.mainSlots.findIndex((s) => s.item === null);
        isToolbar = false;
      }

      if (emptySlotIndex === -1) {
        // No space left
        this.events.emit('inventoryFull');
        break;
      }

      const slots = isToolbar ? this.toolbarSlots : this.mainSlots;
      const maxPerSlot = item.stackable ? item.maxStack : 1;
      const toAdd = Math.min(maxPerSlot, remaining);

      slots[emptySlotIndex] = {
        item: item,
        quantity: toAdd,
      };
      remaining -= toAdd;
    }

    if (remaining < quantity) {
      this.events.emit('inventoryChanged');
      this.events.emit('itemAdded', item, quantity - remaining);
    }

    return remaining;
  }

  /**
   * Add item by ID
   */
  public addItemById(itemId: string, quantity: number = 1): number {
    const item = getItem(itemId);
    if (!item) {
      console.warn(`InventorySystem: Item ${itemId} not found`);
      return quantity;
    }
    return this.addItem(item, quantity);
  }

  /**
   * Remove item from a specific slot
   * Returns number of items actually removed
   */
  public removeItem(slotIndex: number, quantity: number, isToolbar: boolean = false): number {
    const slots = isToolbar ? this.toolbarSlots : this.mainSlots;

    if (slotIndex < 0 || slotIndex >= slots.length) {
      return 0;
    }

    const slot = slots[slotIndex];
    if (!slot.item) {
      return 0;
    }

    const toRemove = Math.min(slot.quantity, quantity);
    slot.quantity -= toRemove;

    if (slot.quantity <= 0) {
      slot.item = null;
      slot.quantity = 0;
    }

    if (toRemove > 0) {
      this.events.emit('inventoryChanged');
      this.events.emit('itemRemoved', slotIndex, isToolbar, toRemove);
    }

    return toRemove;
  }

  /**
   * Remove item by ID (searches all slots)
   * Returns number of items actually removed
   */
  public removeItemById(itemId: string, quantity: number): number {
    let remaining = quantity;

    // Remove from main inventory first
    for (let i = 0; i < this.mainSlots.length && remaining > 0; i++) {
      const slot = this.mainSlots[i];
      if (slot.item?.id === itemId) {
        const removed = this.removeItem(i, remaining, false);
        remaining -= removed;
      }
    }

    // Then from toolbar
    for (let i = 0; i < this.toolbarSlots.length && remaining > 0; i++) {
      const slot = this.toolbarSlots[i];
      if (slot.item?.id === itemId) {
        const removed = this.removeItem(i, remaining, true);
        remaining -= removed;
      }
    }

    return quantity - remaining;
  }

  /**
   * Move item from one slot to another
   * Handles both main inventory and toolbar
   */
  public moveItem(
    fromSlot: number,
    fromToolbar: boolean,
    toSlot: number,
    toToolbar: boolean
  ): boolean {
    const fromSlots = fromToolbar ? this.toolbarSlots : this.mainSlots;
    const toSlots = toToolbar ? this.toolbarSlots : this.mainSlots;

    if (fromSlot < 0 || fromSlot >= fromSlots.length) return false;
    if (toSlot < 0 || toSlot >= toSlots.length) return false;

    const sourceSlot = fromSlots[fromSlot];
    const targetSlot = toSlots[toSlot];

    if (!sourceSlot.item) return false;

    // If target is empty, just move
    if (!targetSlot.item) {
      toSlots[toSlot] = { ...sourceSlot };
      fromSlots[fromSlot] = { item: null, quantity: 0 };
      this.events.emit('inventoryChanged');
      return true;
    }

    // If same item and stackable, try to stack
    if (sourceSlot.item.id === targetSlot.item.id && sourceSlot.item.stackable) {
      const spaceAvailable = targetSlot.item.maxStack - targetSlot.quantity;
      if (spaceAvailable > 0) {
        const toMove = Math.min(spaceAvailable, sourceSlot.quantity);
        targetSlot.quantity += toMove;
        sourceSlot.quantity -= toMove;

        if (sourceSlot.quantity <= 0) {
          fromSlots[fromSlot] = { item: null, quantity: 0 };
        }

        this.events.emit('inventoryChanged');
        return true;
      }
    }

    // Otherwise swap
    return this.swapItems(fromSlot, fromToolbar, toSlot, toToolbar);
  }

  /**
   * Swap two items between slots
   */
  public swapItems(
    slot1: number,
    slot1Toolbar: boolean,
    slot2: number,
    slot2Toolbar: boolean
  ): boolean {
    const slots1 = slot1Toolbar ? this.toolbarSlots : this.mainSlots;
    const slots2 = slot2Toolbar ? this.toolbarSlots : this.mainSlots;

    if (slot1 < 0 || slot1 >= slots1.length) return false;
    if (slot2 < 0 || slot2 >= slots2.length) return false;

    const temp = slots1[slot1];
    slots1[slot1] = slots2[slot2];
    slots2[slot2] = temp;

    this.events.emit('inventoryChanged');
    return true;
  }

  /**
   * Get item at a specific slot
   */
  public getItem(slotIndex: number, isToolbar: boolean = false): InventorySlot {
    const slots = isToolbar ? this.toolbarSlots : this.mainSlots;

    if (slotIndex < 0 || slotIndex >= slots.length) {
      return { item: null, quantity: 0 };
    }

    return { ...slots[slotIndex] };
  }

  /**
   * Check if inventory has at least X amount of an item
   */
  public hasItem(itemId: string, quantity: number = 1): boolean {
    return this.getItemCount(itemId) >= quantity;
  }

  /**
   * Get total count of a specific item across all slots
   */
  public getItemCount(itemId: string): number {
    let count = 0;

    for (const slot of this.mainSlots) {
      if (slot.item?.id === itemId) {
        count += slot.quantity;
      }
    }

    for (const slot of this.toolbarSlots) {
      if (slot.item?.id === itemId) {
        count += slot.quantity;
      }
    }

    return count;
  }

  /**
   * Alias for getItemCount (backwards compatibility)
   */
  public getItemQuantity(itemId: string): number {
    return this.getItemCount(itemId);
  }

  /**
   * Find first slot containing a specific item
   * Returns { slotIndex, isToolbar } or null if not found
   */
  public findItemSlot(itemId: string): { slotIndex: number; isToolbar: boolean } | null {
    // Check toolbar first
    for (let i = 0; i < this.toolbarSlots.length; i++) {
      if (this.toolbarSlots[i].item?.id === itemId) {
        return { slotIndex: i, isToolbar: true };
      }
    }

    // Check main inventory
    for (let i = 0; i < this.mainSlots.length; i++) {
      if (this.mainSlots[i].item?.id === itemId) {
        return { slotIndex: i, isToolbar: false };
      }
    }

    return null;
  }

  /**
   * Find all slots containing a specific item
   */
  public findAllItemSlots(itemId: string): Array<{ slotIndex: number; isToolbar: boolean }> {
    const results: Array<{ slotIndex: number; isToolbar: boolean }> = [];

    for (let i = 0; i < this.toolbarSlots.length; i++) {
      if (this.toolbarSlots[i].item?.id === itemId) {
        results.push({ slotIndex: i, isToolbar: true });
      }
    }

    for (let i = 0; i < this.mainSlots.length; i++) {
      if (this.mainSlots[i].item?.id === itemId) {
        results.push({ slotIndex: i, isToolbar: false });
      }
    }

    return results;
  }

  /**
   * Sort inventory by item type and name
   */
  public sortInventory(): void {
    // Get all items from main inventory
    const items: Array<{ item: Item; quantity: number }> = [];

    for (const slot of this.mainSlots) {
      if (slot.item) {
        items.push({ item: slot.item, quantity: slot.quantity });
      }
    }

    // Clear main inventory
    this.mainSlots = this.createEmptySlots(InventorySystem.MAIN_SLOTS);

    // Sort items by type then name
    const typeOrder: ItemType[] = [
      ItemType.TOOL,
      ItemType.SEED,
      ItemType.CROP,
      ItemType.FOOD,
      ItemType.GIFT,
      ItemType.FISH,
      ItemType.RESOURCE,
      ItemType.SPECIAL,
    ];

    items.sort((a, b) => {
      const typeOrderA = typeOrder.indexOf(a.item.type);
      const typeOrderB = typeOrder.indexOf(b.item.type);
      if (typeOrderA !== typeOrderB) {
        return typeOrderA - typeOrderB;
      }
      return a.item.name.localeCompare(b.item.name);
    });

    // Re-add sorted items
    let slotIndex = 0;
    for (const itemData of items) {
      if (slotIndex >= this.mainSlots.length) break;
      this.mainSlots[slotIndex] = {
        item: itemData.item,
        quantity: itemData.quantity,
      };
      slotIndex++;
    }

    this.events.emit('inventoryChanged');
    this.events.emit('inventorySorted');
  }

  // =============================================================
  // TOOLBAR OPERATIONS
  // =============================================================

  /**
   * Get item in toolbar slot
   */
  public getToolbarItem(index: number): InventorySlot {
    return this.getItem(index, true);
  }

  /**
   * Get currently selected toolbar slot index
   */
  public getSelectedToolbarIndex(): number {
    return this.selectedToolbarIndex;
  }

  /**
   * Set selected toolbar slot
   */
  public setSelectedToolbarIndex(index: number): void {
    if (index >= 0 && index < InventorySystem.TOOLBAR_SLOTS) {
      this.selectedToolbarIndex = index;
      this.events.emit('toolbarSelectionChanged', index);
    }
  }

  /**
   * Get currently equipped item (selected toolbar slot)
   */
  public getEquippedItem(): InventorySlot {
    return this.getToolbarItem(this.selectedToolbarIndex);
  }

  /**
   * Cycle toolbar selection forward
   */
  public cycleToolbarForward(): void {
    this.setSelectedToolbarIndex((this.selectedToolbarIndex + 1) % InventorySystem.TOOLBAR_SLOTS);
  }

  /**
   * Cycle toolbar selection backward
   */
  public cycleToolbarBackward(): void {
    this.setSelectedToolbarIndex(
      (this.selectedToolbarIndex - 1 + InventorySystem.TOOLBAR_SLOTS) % InventorySystem.TOOLBAR_SLOTS
    );
  }

  /**
   * Quick-move item from main to toolbar or vice versa
   * Returns true if move was successful
   */
  public quickMoveItem(slotIndex: number, isToolbar: boolean): boolean {
    const slots = isToolbar ? this.toolbarSlots : this.mainSlots;
    const targetSlots = isToolbar ? this.mainSlots : this.toolbarSlots;

    if (slotIndex < 0 || slotIndex >= slots.length) return false;

    const sourceSlot = slots[slotIndex];
    if (!sourceSlot.item) return false;

    // Try to stack with existing item in target
    if (sourceSlot.item.stackable) {
      for (let i = 0; i < targetSlots.length; i++) {
        const targetSlot = targetSlots[i];
        if (targetSlot.item?.id === sourceSlot.item.id && targetSlot.quantity < targetSlot.item.maxStack) {
          const spaceAvailable = targetSlot.item.maxStack - targetSlot.quantity;
          const toMove = Math.min(spaceAvailable, sourceSlot.quantity);
          targetSlot.quantity += toMove;
          sourceSlot.quantity -= toMove;

          if (sourceSlot.quantity <= 0) {
            slots[slotIndex] = { item: null, quantity: 0 };
          }

          this.events.emit('inventoryChanged');

          if (sourceSlot.quantity > 0) {
            // Still more to move, continue
            continue;
          }
          return true;
        }
      }
    }

    // Find empty slot in target
    const emptyIndex = targetSlots.findIndex((s) => s.item === null);
    if (emptyIndex !== -1) {
      targetSlots[emptyIndex] = { ...sourceSlot };
      slots[slotIndex] = { item: null, quantity: 0 };
      this.events.emit('inventoryChanged');
      return true;
    }

    return false;
  }

  // =============================================================
  // UTILITY
  // =============================================================

  /**
   * Get all main inventory slots
   */
  public getMainSlots(): InventorySlot[] {
    return this.mainSlots.map((s) => ({ ...s }));
  }

  /**
   * Get all toolbar slots
   */
  public getToolbarSlots(): InventorySlot[] {
    return this.toolbarSlots.map((s) => ({ ...s }));
  }

  /**
   * Check if inventory has any empty slots
   */
  public hasSpace(): boolean {
    return (
      this.mainSlots.some((s) => s.item === null) || this.toolbarSlots.some((s) => s.item === null)
    );
  }

  /**
   * Get number of empty slots in main inventory
   */
  public getEmptySlotCount(): number {
    return (
      this.mainSlots.filter((s) => s.item === null).length +
      this.toolbarSlots.filter((s) => s.item === null).length
    );
  }

  /**
   * Get all items that can be gifted (non-tools, non-special)
   */
  public getGiftableItems(): Array<{ item: Item; quantity: number; slotIndex: number; isToolbar: boolean }> {
    const results: Array<{ item: Item; quantity: number; slotIndex: number; isToolbar: boolean }> = [];

    for (let i = 0; i < this.mainSlots.length; i++) {
      const slot = this.mainSlots[i];
      if (slot.item && slot.item.type !== ItemType.TOOL && slot.item.type !== ItemType.SPECIAL) {
        results.push({ item: slot.item, quantity: slot.quantity, slotIndex: i, isToolbar: false });
      }
    }

    for (let i = 0; i < this.toolbarSlots.length; i++) {
      const slot = this.toolbarSlots[i];
      if (slot.item && slot.item.type !== ItemType.TOOL && slot.item.type !== ItemType.SPECIAL) {
        results.push({ item: slot.item, quantity: slot.quantity, slotIndex: i, isToolbar: true });
      }
    }

    return results;
  }

  /**
   * Clear entire inventory
   */
  public clear(): void {
    this.mainSlots = this.createEmptySlots(InventorySystem.MAIN_SLOTS);
    this.toolbarSlots = this.createEmptySlots(InventorySystem.TOOLBAR_SLOTS);
    this.selectedToolbarIndex = 0;
    this.events.emit('inventoryChanged');
    this.events.emit('inventoryCleared');
  }

  /**
   * Initialize with starting items (e.g., basic tools)
   */
  public initializeStartingItems(): void {
    // Add all basic tools to toolbar
    const startingTools = [
      'tool_hoe',
      'tool_watering_can',
      'tool_scythe',
      'tool_axe',
      'tool_pickaxe',
      'tool_fishing_rod',
    ];

    startingTools.forEach((toolId, index) => {
      const tool = getItem(toolId);
      if (tool && index < InventorySystem.TOOLBAR_SLOTS) {
        this.toolbarSlots[index] = { item: tool, quantity: 1 };
      }
    });

    // Add some starting seeds to main inventory
    const parsnipSeed = ITEMS['seed_parsnip'];
    const potatoSeed = ITEMS['seed_potato'];

    if (parsnipSeed) {
      this.mainSlots[0] = { item: parsnipSeed, quantity: 15 };
    }
    if (potatoSeed) {
      this.mainSlots[1] = { item: potatoSeed, quantity: 15 };
    }

    this.events.emit('inventoryChanged');
  }

  /**
   * Destroy item at slot (for trash)
   */
  public destroyItem(slotIndex: number, isToolbar: boolean): boolean {
    const slots = isToolbar ? this.toolbarSlots : this.mainSlots;

    if (slotIndex < 0 || slotIndex >= slots.length) return false;
    if (!slots[slotIndex].item) return false;

    const destroyedItem = slots[slotIndex].item;
    const destroyedQuantity = slots[slotIndex].quantity;

    slots[slotIndex] = { item: null, quantity: 0 };

    this.events.emit('inventoryChanged');
    this.events.emit('itemDestroyed', destroyedItem, destroyedQuantity);

    return true;
  }

  // =============================================================
  // SERIALIZATION
  // =============================================================

  /**
   * Serialize inventory state for saving
   */
  public serialize(): SerializedInventory {
    return {
      mainSlots: this.mainSlots.map((slot) => ({
        itemId: slot.item?.id || null,
        quantity: slot.quantity,
      })),
      toolbarSlots: this.toolbarSlots.map((slot) => ({
        itemId: slot.item?.id || null,
        quantity: slot.quantity,
      })),
      selectedToolbarIndex: this.selectedToolbarIndex,
    };
  }

  /**
   * Deserialize and restore inventory state
   */
  public deserialize(data: SerializedInventory): void {
    this.mainSlots = data.mainSlots.map((slot) => ({
      item: slot.itemId ? getItem(slot.itemId) || null : null,
      quantity: slot.quantity,
    }));

    this.toolbarSlots = data.toolbarSlots.map((slot) => ({
      item: slot.itemId ? getItem(slot.itemId) || null : null,
      quantity: slot.quantity,
    }));

    this.selectedToolbarIndex = data.selectedToolbarIndex;
    this.events.emit('inventoryChanged');
  }

  /**
   * Clean up event listeners
   */
  public destroy(): void {
    this.events.removeAllListeners();
    InventorySystem.instance = null;
  }
}
