import Phaser from 'phaser';
import { ShopId, ShopData, ShopItemEntry, getShopData, isShopOpen, calculateSellPrice } from '../data/shops';
import { InventorySystem } from './InventorySystem';
import { PlayerStats } from './PlayerStats';
import { TimeSystem } from './TimeSystem';
import { getItem, Item, ItemType } from '../data/items';
import { EventBus, GameEvent } from './EventBus';

/**
 * Result of a purchase transaction
 */
export interface PurchaseResult {
  success: boolean;
  itemId: string;
  quantity: number;
  totalCost: number;
  message: string;
  newStock?: number;
}

/**
 * Result of a sell transaction
 */
export interface SellResult {
  success: boolean;
  itemId: string;
  quantity: number;
  totalEarned: number;
  message: string;
}

/**
 * Shop stock tracking - tracks remaining stock for each shop
 */
export interface ShopStockData {
  [itemId: string]: number;
}

/**
 * Purchase history entry for tracking regular customers
 */
export interface PurchaseHistoryEntry {
  shopId: ShopId;
  timestamp: number;
  totalSpent: number;
}

/**
 * ShopSystem - Singleton managing all shop interactions
 * Handles buying, selling, stock management, and customer tracking
 */
export class ShopSystem extends Phaser.Events.EventEmitter {
  private static instance: ShopSystem | null = null;

  // Dependencies
  private inventorySystem: InventorySystem;
  private playerStats: PlayerStats | null = null;
  private timeSystem: TimeSystem | null = null;
  private eventBus: EventBus;

  // State
  private currentShopId: ShopId | null = null;
  private shopStocks: Map<ShopId, ShopStockData> = new Map();
  private purchaseHistory: PurchaseHistoryEntry[] = [];
  private lastRestockDay: number = 0;

  // Constants
  public static readonly REGULAR_CUSTOMER_THRESHOLD = 5; // Purchases to become regular customer
  public static readonly REGULAR_CUSTOMER_SPEND = 1000; // Spending to become regular customer

  private constructor() {
    super();
    this.inventorySystem = InventorySystem.getInstance();
    this.eventBus = EventBus.getInstance();
    this.initializeStocks();
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): ShopSystem {
    if (!ShopSystem.instance) {
      ShopSystem.instance = new ShopSystem();
    }
    return ShopSystem.instance;
  }

  /**
   * Set PlayerStats reference (called from GameScene)
   */
  public setPlayerStats(playerStats: PlayerStats): void {
    this.playerStats = playerStats;
  }

  /**
   * Set TimeSystem reference (called from GameScene)
   */
  public setTimeSystem(timeSystem: TimeSystem): void {
    this.timeSystem = timeSystem;

    // Subscribe to day change events for restocking
    this.timeSystem.events.on('dayChange', this.onDayChange, this);
  }

  /**
   * Initialize stock for all shops based on their inventory
   */
  private initializeStocks(): void {
    const shopIds = Object.values(ShopId);
    for (const shopId of shopIds) {
      const shopData = getShopData(shopId);
      if (shopData) {
        const stockData: ShopStockData = {};
        for (const item of shopData.inventory) {
          stockData[item.itemId] = item.stock;
        }
        this.shopStocks.set(shopId, stockData);
      }
    }
  }

  /**
   * Handle day change - restock shops
   */
  private onDayChange(data: { day: number }): void {
    if (data.day !== this.lastRestockDay) {
      this.restockDaily();
      this.lastRestockDay = data.day;
    }
  }

  /**
   * Open a shop for the player
   */
  public openShop(shopId: ShopId): { success: boolean; message: string; shopData?: ShopData } {
    const shopData = getShopData(shopId);
    if (!shopData) {
      return { success: false, message: 'Shop not found.' };
    }

    // Check if shop is open
    if (this.timeSystem) {
      const timeData = this.timeSystem.getTimeData();
      const dayOfWeek = this.getDayOfWeek(timeData.day);
      if (!isShopOpen(shopId, timeData.hour, dayOfWeek)) {
        return {
          success: false,
          message: `${shopData.name} is currently closed. Open: ${shopData.openHour}:00 - ${shopData.closeHour}:00`,
        };
      }
    }

    this.currentShopId = shopId;
    this.emit('shopOpened', { shopId, shopData });

    // Return greeting based on whether player is a regular customer
    const isRegular = this.isRegularCustomer(shopId);
    const greeting = isRegular && shopData.dialogue.regularCustomer
      ? shopData.dialogue.regularCustomer
      : shopData.dialogue.greeting;

    return { success: true, message: greeting, shopData };
  }

  /**
   * Close the current shop
   */
  public closeShop(): void {
    if (this.currentShopId) {
      const shopData = getShopData(this.currentShopId);
      this.emit('shopClosed', { shopId: this.currentShopId, shopData });
      this.currentShopId = null;
    }
  }

  /**
   * Get the current open shop ID
   */
  public getCurrentShopId(): ShopId | null {
    return this.currentShopId;
  }

  /**
   * Get shop inventory with current stock levels
   */
  public getShopInventory(shopId: ShopId): Array<ShopItemEntry & { currentStock: number; itemData: Item | undefined }> {
    const shopData = getShopData(shopId);
    const stockData = this.shopStocks.get(shopId);

    if (!shopData || !stockData) {
      return [];
    }

    return shopData.inventory.map(entry => ({
      ...entry,
      currentStock: stockData[entry.itemId] ?? entry.stock,
      itemData: getItem(entry.itemId),
    })).filter(entry => {
      // Filter out items that shouldn't be shown
      if (entry.unlockCondition === 'tool_not_owned') {
        // Check if player already owns this tool
        if (this.inventorySystem.hasItem(entry.itemId)) {
          return false;
        }
      }
      return true;
    });
  }

  /**
   * Buy an item from the current shop
   */
  public buyItem(itemId: string, quantity: number = 1): PurchaseResult {
    if (!this.currentShopId) {
      return { success: false, itemId, quantity, totalCost: 0, message: 'No shop is open.' };
    }

    if (!this.playerStats) {
      return { success: false, itemId, quantity, totalCost: 0, message: 'Player stats not available.' };
    }

    const shopData = getShopData(this.currentShopId);
    if (!shopData) {
      return { success: false, itemId, quantity, totalCost: 0, message: 'Shop data not found.' };
    }

    // Find item in shop inventory
    const shopItem = shopData.inventory.find(item => item.itemId === itemId);
    if (!shopItem) {
      return { success: false, itemId, quantity, totalCost: 0, message: 'Item not available in this shop.' };
    }

    // Check stock
    const stockData = this.shopStocks.get(this.currentShopId);
    const currentStock = stockData?.[itemId] ?? shopItem.stock;

    if (currentStock !== -1 && currentStock < quantity) {
      return {
        success: false,
        itemId,
        quantity,
        totalCost: 0,
        message: currentStock === 0 ? 'Item is out of stock.' : `Only ${currentStock} available.`,
        newStock: currentStock,
      };
    }

    // Check unlock condition
    if (shopItem.unlockCondition === 'tool_not_owned' && this.inventorySystem.hasItem(itemId)) {
      return { success: false, itemId, quantity, totalCost: 0, message: 'You already own this tool.' };
    }

    // Calculate total cost
    const totalCost = shopItem.basePrice * quantity;

    // Check if player has enough money
    if (!this.playerStats.hasMoney(totalCost)) {
      return {
        success: false,
        itemId,
        quantity,
        totalCost,
        message: shopData.dialogue.noMoney,
      };
    }

    // Check if player has inventory space
    if (!this.inventorySystem.hasSpace()) {
      return { success: false, itemId, quantity, totalCost, message: 'Your inventory is full!' };
    }

    // Process the purchase
    this.playerStats.removeMoney(totalCost);

    // Add item to inventory
    const notAdded = this.inventorySystem.addItemById(itemId, quantity);
    if (notAdded > 0) {
      // Refund for items not added
      const refund = shopItem.basePrice * notAdded;
      this.playerStats.addMoney(refund);
      return {
        success: true,
        itemId,
        quantity: quantity - notAdded,
        totalCost: totalCost - refund,
        message: `Purchased ${quantity - notAdded} items. Inventory was full!`,
      };
    }

    // Update stock
    if (stockData && currentStock !== -1) {
      stockData[itemId] = currentStock - quantity;
    }

    // Track purchase history
    this.purchaseHistory.push({
      shopId: this.currentShopId,
      timestamp: Date.now(),
      totalSpent: totalCost,
    });

    // Emit events
    this.emit('itemPurchased', {
      shopId: this.currentShopId,
      itemId,
      quantity,
      totalCost,
    });

    const newStock = stockData?.[itemId] ?? -1;
    return {
      success: true,
      itemId,
      quantity,
      totalCost,
      message: shopData.dialogue.thanks,
      newStock: newStock === -1 ? undefined : newStock,
    };
  }

  /**
   * Sell an item to the current shop
   */
  public sellItem(slotIndex: number, quantity: number, isToolbar: boolean = false): SellResult {
    if (!this.currentShopId) {
      return { success: false, itemId: '', quantity, totalEarned: 0, message: 'No shop is open.' };
    }

    if (!this.playerStats) {
      return { success: false, itemId: '', quantity, totalEarned: 0, message: 'Player stats not available.' };
    }

    const shopData = getShopData(this.currentShopId);
    if (!shopData) {
      return { success: false, itemId: '', quantity, totalEarned: 0, message: 'Shop data not found.' };
    }

    // Get item from inventory
    const slot = this.inventorySystem.getItem(slotIndex, isToolbar);
    if (!slot.item) {
      return { success: false, itemId: '', quantity, totalEarned: 0, message: 'No item in that slot.' };
    }

    // Don't allow selling tools at most shops
    if (slot.item.type === ItemType.TOOL) {
      return { success: false, itemId: slot.item.id, quantity, totalEarned: 0, message: "This shop doesn't buy tools." };
    }

    // Don't allow selling more than you have
    const actualQuantity = Math.min(quantity, slot.quantity);

    // Calculate sell price using shop's buy multiplier
    const sellPricePerItem = calculateSellPrice(this.currentShopId, slot.item.price);
    const totalEarned = sellPricePerItem * actualQuantity;

    // Remove from inventory
    const removed = this.inventorySystem.removeItem(slotIndex, actualQuantity, isToolbar);
    if (removed === 0) {
      return { success: false, itemId: slot.item.id, quantity, totalEarned: 0, message: 'Failed to remove item from inventory.' };
    }

    // Add money to player
    this.playerStats.addMoney(totalEarned);

    // Emit events
    this.emit('itemSold', {
      shopId: this.currentShopId,
      itemId: slot.item.id,
      quantity: removed,
      totalEarned,
    });

    return {
      success: true,
      itemId: slot.item.id,
      quantity: removed,
      totalEarned,
      message: `Sold ${removed} ${slot.item.name}${removed > 1 ? 's' : ''} for ${totalEarned}g!`,
    };
  }

  /**
   * Sell item by ID (convenience method)
   */
  public sellItemById(itemId: string, quantity: number): SellResult {
    const slot = this.inventorySystem.findItemSlot(itemId);
    if (!slot) {
      return { success: false, itemId, quantity, totalEarned: 0, message: "You don't have that item." };
    }
    return this.sellItem(slot.slotIndex, quantity, slot.isToolbar);
  }

  /**
   * Get the sell price for an item at the current shop
   */
  public getSellPrice(itemId: string): number {
    if (!this.currentShopId) return 0;
    const item = getItem(itemId);
    if (!item) return 0;
    return calculateSellPrice(this.currentShopId, item.price);
  }

  /**
   * Restock all shops daily
   */
  public restockDaily(): void {
    const shopIds = Object.values(ShopId);
    for (const shopId of shopIds) {
      const shopData = getShopData(shopId);
      if (!shopData) continue;

      const stockData = this.shopStocks.get(shopId);
      if (!stockData) continue;

      for (const item of shopData.inventory) {
        // Only restock limited stock items
        if (item.stock !== -1) {
          // Restock to full
          stockData[item.itemId] = item.stock;
        }
      }
    }

    this.emit('shopsRestocked');
  }

  /**
   * Check if player is a regular customer at a shop
   */
  public isRegularCustomer(shopId: ShopId): boolean {
    const shopPurchases = this.purchaseHistory.filter(p => p.shopId === shopId);
    const totalSpent = shopPurchases.reduce((sum, p) => sum + p.totalSpent, 0);

    return shopPurchases.length >= ShopSystem.REGULAR_CUSTOMER_THRESHOLD ||
           totalSpent >= ShopSystem.REGULAR_CUSTOMER_SPEND;
  }

  /**
   * Get purchase count at a shop
   */
  public getPurchaseCount(shopId: ShopId): number {
    return this.purchaseHistory.filter(p => p.shopId === shopId).length;
  }

  /**
   * Get total spent at a shop
   */
  public getTotalSpent(shopId: ShopId): number {
    return this.purchaseHistory
      .filter(p => p.shopId === shopId)
      .reduce((sum, p) => sum + p.totalSpent, 0);
  }

  /**
   * Get day of week from day number
   */
  private getDayOfWeek(day: number): string {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[day % 7];
  }

  /**
   * Check if a shop is currently open
   */
  public isShopCurrentlyOpen(shopId: ShopId): boolean {
    if (!this.timeSystem) return true; // If no time system, assume always open

    const timeData = this.timeSystem.getTimeData();
    const dayOfWeek = this.getDayOfWeek(timeData.day);
    return isShopOpen(shopId, timeData.hour, dayOfWeek);
  }

  /**
   * Get stock for a specific item
   */
  public getItemStock(shopId: ShopId, itemId: string): number {
    const stockData = this.shopStocks.get(shopId);
    if (!stockData) return 0;

    const stock = stockData[itemId];
    return stock ?? 0;
  }

  /**
   * Set stock for a specific item (for testing/cheats)
   */
  public setItemStock(shopId: ShopId, itemId: string, stock: number): void {
    const stockData = this.shopStocks.get(shopId);
    if (stockData) {
      stockData[itemId] = stock;
    }
  }

  /**
   * Serialize shop state for saving
   */
  public serialize(): {
    stocks: { [shopId: string]: ShopStockData };
    purchaseHistory: PurchaseHistoryEntry[];
    lastRestockDay: number;
  } {
    const stocks: { [shopId: string]: ShopStockData } = {};
    this.shopStocks.forEach((data, shopId) => {
      stocks[shopId] = { ...data };
    });

    return {
      stocks,
      purchaseHistory: [...this.purchaseHistory],
      lastRestockDay: this.lastRestockDay,
    };
  }

  /**
   * Deserialize and restore shop state
   */
  public deserialize(data: {
    stocks: { [shopId: string]: ShopStockData };
    purchaseHistory: PurchaseHistoryEntry[];
    lastRestockDay: number;
  }): void {
    // Restore stocks
    for (const [shopId, stockData] of Object.entries(data.stocks)) {
      this.shopStocks.set(shopId as ShopId, { ...stockData });
    }

    // Restore purchase history
    this.purchaseHistory = [...data.purchaseHistory];
    this.lastRestockDay = data.lastRestockDay;
  }

  /**
   * Reset singleton (for testing)
   */
  public static reset(): void {
    if (ShopSystem.instance) {
      ShopSystem.instance.removeAllListeners();
      if (ShopSystem.instance.timeSystem) {
        ShopSystem.instance.timeSystem.events.off('dayChange', ShopSystem.instance.onDayChange, ShopSystem.instance);
      }
      ShopSystem.instance = null;
    }
  }

  /**
   * Destroy
   */
  public destroy(): void {
    this.removeAllListeners();
    if (this.timeSystem) {
      this.timeSystem.events.off('dayChange', this.onDayChange, this);
    }
    this.timeSystem = null;
    this.playerStats = null;
    ShopSystem.instance = null;
  }
}
