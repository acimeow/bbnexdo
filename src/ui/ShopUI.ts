import Phaser from 'phaser';
import { ShopSystem, PurchaseResult, SellResult } from '../systems/ShopSystem';
import { InventorySystem, InventorySlot } from '../systems/InventorySystem';
import { PlayerStats } from '../systems/PlayerStats';
import { ShopId, ShopData, ShopItemEntry, getShopData } from '../data/shops';
import { Item, ItemType, getItem } from '../data/items';

/**
 * Shop mode - buying or selling
 */
export enum ShopMode {
  BUY = 'buy',
  SELL = 'sell',
}

/**
 * Selected item info for display
 */
interface SelectedItemInfo {
  itemId: string;
  itemData: Item;
  price: number;
  maxQuantity: number;
  isShopItem: boolean;
  shopEntry?: ShopItemEntry & { currentStock: number };
  inventorySlot?: { index: number; isToolbar: boolean };
}

/**
 * ShopUI - Modal interface for buying and selling items
 * Split view: Shop items (left), Player inventory (right)
 */
export class ShopUI extends Phaser.GameObjects.Container {
  private shopSystem: ShopSystem;
  private inventorySystem: InventorySystem;
  private playerStats: PlayerStats | null = null;

  // UI State
  private isVisible: boolean = false;
  private currentMode: ShopMode = ShopMode.BUY;
  private selectedItem: SelectedItemInfo | null = null;
  private quantity: number = 1;

  // Current shop data
  private currentShopId: ShopId | null = null;
  private currentShopData: ShopData | null = null;

  // Layout constants
  private readonly PANEL_WIDTH = 800;
  private readonly PANEL_HEIGHT = 550;
  private readonly LEFT_PANEL_WIDTH = 380;
  private readonly RIGHT_PANEL_WIDTH = 380;
  private readonly SLOT_SIZE = 56;
  private readonly SLOTS_PER_ROW = 5;
  private readonly SLOT_PADDING = 6;

  // UI Elements
  private overlay!: Phaser.GameObjects.Rectangle;
  private background!: Phaser.GameObjects.Rectangle;
  private titleText!: Phaser.GameObjects.Text;
  private shopNameText!: Phaser.GameObjects.Text;
  private moneyText!: Phaser.GameObjects.Text;

  // Mode tabs
  private buyTab!: Phaser.GameObjects.Container;
  private sellTab!: Phaser.GameObjects.Container;

  // Item panels
  private shopItemsContainer!: Phaser.GameObjects.Container;
  private inventoryContainer!: Phaser.GameObjects.Container;
  private shopItemSlots: Phaser.GameObjects.Container[] = [];
  private inventorySlots: Phaser.GameObjects.Container[] = [];

  // Selection details panel
  private detailsPanel!: Phaser.GameObjects.Container;
  private itemNameText!: Phaser.GameObjects.Text;
  private itemDescText!: Phaser.GameObjects.Text;
  private itemPriceText!: Phaser.GameObjects.Text;
  private quantityText!: Phaser.GameObjects.Text;
  private totalText!: Phaser.GameObjects.Text;

  // Buttons
  private quantityMinusBtn!: Phaser.GameObjects.Container;
  private quantityPlusBtn!: Phaser.GameObjects.Container;
  private actionButton!: Phaser.GameObjects.Container;
  private closeButton!: Phaser.GameObjects.Container;

  // Message display
  private messageText!: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene) {
    super(scene, 0, 0);
    scene.add.existing(this);

    this.shopSystem = ShopSystem.getInstance();
    this.inventorySystem = InventorySystem.getInstance();

    this.createUI();

    // Start hidden
    this.setVisible(false);
    this.setActive(false);
  }

  /**
   * Set player stats reference
   */
  public setPlayerStats(playerStats: PlayerStats): void {
    this.playerStats = playerStats;

    // Update money display when it changes
    playerStats.events.on('moneyChange', this.updateMoneyDisplay, this);
  }

  /**
   * Create all UI elements
   */
  private createUI(): void {
    const centerX = this.scene.scale.width / 2;
    const centerY = this.scene.scale.height / 2;

    // Dark overlay
    this.overlay = this.scene.add.rectangle(
      0, 0,
      this.scene.scale.width,
      this.scene.scale.height,
      0x000000, 0.8
    );
    this.overlay.setOrigin(0, 0);
    this.overlay.setInteractive();
    this.add(this.overlay);

    // Main background panel
    this.background = this.scene.add.rectangle(
      centerX, centerY,
      this.PANEL_WIDTH, this.PANEL_HEIGHT,
      0x1a1a2e, 0.98
    );
    this.background.setStrokeStyle(4, 0x4a4a6a);
    this.add(this.background);

    // Shop name
    this.shopNameText = this.scene.add.text(
      centerX, centerY - this.PANEL_HEIGHT / 2 + 25,
      'Shop',
      { fontSize: '28px', color: '#ffffff', fontStyle: 'bold' }
    );
    this.shopNameText.setOrigin(0.5, 0.5);
    this.add(this.shopNameText);

    // Money display
    this.moneyText = this.scene.add.text(
      centerX + this.PANEL_WIDTH / 2 - 20,
      centerY - this.PANEL_HEIGHT / 2 + 25,
      '0g',
      { fontSize: '20px', color: '#ffd700', fontStyle: 'bold' }
    );
    this.moneyText.setOrigin(1, 0.5);
    this.add(this.moneyText);

    // Create mode tabs
    this.createModeTabs(centerX, centerY);

    // Create left panel (shop items)
    this.createShopPanel(centerX, centerY);

    // Create right panel (player inventory)
    this.createInventoryPanel(centerX, centerY);

    // Create details panel (bottom center)
    this.createDetailsPanel(centerX, centerY);

    // Create close button
    this.closeButton = this.createButton(
      centerX + this.PANEL_WIDTH / 2 - 60,
      centerY - this.PANEL_HEIGHT / 2 + 25,
      'X',
      0xe74c3c,
      () => this.hide()
    );
    this.closeButton.setScale(0.7);
    this.add(this.closeButton);

    // Message text
    this.messageText = this.scene.add.text(
      centerX,
      centerY + this.PANEL_HEIGHT / 2 - 20,
      '',
      { fontSize: '14px', color: '#ffcc00' }
    );
    this.messageText.setOrigin(0.5, 0.5);
    this.add(this.messageText);

    // Set depth
    this.setDepth(1200);
    this.setScrollFactor(0);
  }

  /**
   * Create mode tabs (Buy/Sell)
   */
  private createModeTabs(centerX: number, centerY: number): void {
    const tabY = centerY - this.PANEL_HEIGHT / 2 + 60;

    // Buy tab
    this.buyTab = this.createTab(
      centerX - 60, tabY,
      'BUY',
      () => this.setMode(ShopMode.BUY)
    );
    this.add(this.buyTab);

    // Sell tab
    this.sellTab = this.createTab(
      centerX + 60, tabY,
      'SELL',
      () => this.setMode(ShopMode.SELL)
    );
    this.add(this.sellTab);
  }

  /**
   * Create a tab button
   */
  private createTab(x: number, y: number, text: string, onClick: () => void): Phaser.GameObjects.Container {
    const container = this.scene.add.container(x, y);

    const bg = this.scene.add.rectangle(0, 0, 100, 30, 0x3a3a5a, 0.9);
    bg.setStrokeStyle(2, 0x6a6a8a);
    bg.setInteractive({ useHandCursor: true });

    const label = this.scene.add.text(0, 0, text, {
      fontSize: '14px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    label.setOrigin(0.5, 0.5);

    bg.on('pointerdown', onClick);
    bg.on('pointerover', () => bg.setFillStyle(0x5a5a7a));
    bg.on('pointerout', () => this.updateTabStyles());

    container.add([bg, label]);
    container.setData('bg', bg);
    container.setData('label', label);

    return container;
  }

  /**
   * Update tab visual styles based on current mode
   */
  private updateTabStyles(): void {
    const buyBg = this.buyTab.getData('bg') as Phaser.GameObjects.Rectangle;
    const sellBg = this.sellTab.getData('bg') as Phaser.GameObjects.Rectangle;

    if (this.currentMode === ShopMode.BUY) {
      buyBg.setFillStyle(0x2ecc71, 0.9);
      buyBg.setStrokeStyle(2, 0x27ae60);
      sellBg.setFillStyle(0x3a3a5a, 0.9);
      sellBg.setStrokeStyle(2, 0x6a6a8a);
    } else {
      sellBg.setFillStyle(0xe67e22, 0.9);
      sellBg.setStrokeStyle(2, 0xd35400);
      buyBg.setFillStyle(0x3a3a5a, 0.9);
      buyBg.setStrokeStyle(2, 0x6a6a8a);
    }
  }

  /**
   * Create shop items panel (left side)
   */
  private createShopPanel(centerX: number, centerY: number): void {
    const panelX = centerX - this.PANEL_WIDTH / 2 + 20;
    const panelY = centerY - this.PANEL_HEIGHT / 2 + 90;

    // Panel label
    const label = this.scene.add.text(panelX, panelY, 'Shop Items', {
      fontSize: '16px',
      color: '#aaaaaa',
    });
    this.add(label);

    // Container for shop item slots
    this.shopItemsContainer = this.scene.add.container(panelX, panelY + 30);
    this.add(this.shopItemsContainer);
  }

  /**
   * Create player inventory panel (right side)
   */
  private createInventoryPanel(centerX: number, centerY: number): void {
    const panelX = centerX + 20;
    const panelY = centerY - this.PANEL_HEIGHT / 2 + 90;

    // Panel label
    const label = this.scene.add.text(panelX, panelY, 'Your Items', {
      fontSize: '16px',
      color: '#aaaaaa',
    });
    this.add(label);

    // Container for inventory slots
    this.inventoryContainer = this.scene.add.container(panelX, panelY + 30);
    this.add(this.inventoryContainer);
  }

  /**
   * Create details panel (bottom)
   */
  private createDetailsPanel(centerX: number, centerY: number): void {
    const panelY = centerY + 90;

    this.detailsPanel = this.scene.add.container(centerX, panelY);
    this.add(this.detailsPanel);

    // Background for details
    const detailsBg = this.scene.add.rectangle(0, 0, this.PANEL_WIDTH - 40, 120, 0x2a2a4e, 0.9);
    detailsBg.setStrokeStyle(2, 0x4a4a6a);
    this.detailsPanel.add(detailsBg);

    // Item name
    this.itemNameText = this.scene.add.text(-this.PANEL_WIDTH / 2 + 40, -45, 'Select an item', {
      fontSize: '18px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    this.detailsPanel.add(this.itemNameText);

    // Item description
    this.itemDescText = this.scene.add.text(-this.PANEL_WIDTH / 2 + 40, -20, '', {
      fontSize: '12px',
      color: '#aaaaaa',
      wordWrap: { width: 300 },
    });
    this.detailsPanel.add(this.itemDescText);

    // Price per item
    this.itemPriceText = this.scene.add.text(-this.PANEL_WIDTH / 2 + 40, 15, '', {
      fontSize: '14px',
      color: '#ffd700',
    });
    this.detailsPanel.add(this.itemPriceText);

    // Quantity controls (right side of details panel)
    const qtyX = 100;

    // Minus button
    this.quantityMinusBtn = this.createSmallButton(qtyX - 50, 0, '-', () => this.adjustQuantity(-1));
    this.detailsPanel.add(this.quantityMinusBtn);

    // Quantity text
    this.quantityText = this.scene.add.text(qtyX, 0, '1', {
      fontSize: '20px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    this.quantityText.setOrigin(0.5, 0.5);
    this.detailsPanel.add(this.quantityText);

    // Plus button
    this.quantityPlusBtn = this.createSmallButton(qtyX + 50, 0, '+', () => this.adjustQuantity(1));
    this.detailsPanel.add(this.quantityPlusBtn);

    // Total text
    this.totalText = this.scene.add.text(qtyX, 30, 'Total: 0g', {
      fontSize: '16px',
      color: '#ffd700',
      fontStyle: 'bold',
    });
    this.totalText.setOrigin(0.5, 0);
    this.detailsPanel.add(this.totalText);

    // Action button (Buy/Sell)
    this.actionButton = this.createButton(this.PANEL_WIDTH / 2 - 90, 10, 'BUY', 0x2ecc71, () => this.executeTransaction());
    this.detailsPanel.add(this.actionButton);

    // Initially hide details
    this.detailsPanel.setVisible(false);
  }

  /**
   * Create a button
   */
  private createButton(
    x: number, y: number,
    text: string,
    color: number,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const container = this.scene.add.container(x, y);

    const bg = this.scene.add.rectangle(0, 0, 100, 40, color, 0.9);
    bg.setStrokeStyle(2, 0xffffff);
    bg.setInteractive({ useHandCursor: true });

    const label = this.scene.add.text(0, 0, text, {
      fontSize: '16px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    label.setOrigin(0.5, 0.5);

    bg.on('pointerover', () => bg.setScale(1.05));
    bg.on('pointerout', () => bg.setScale(1));
    bg.on('pointerdown', onClick);

    container.add([bg, label]);
    container.setData('bg', bg);
    container.setData('label', label);

    return container;
  }

  /**
   * Create a small button (for +/-)
   */
  private createSmallButton(x: number, y: number, text: string, onClick: () => void): Phaser.GameObjects.Container {
    const container = this.scene.add.container(x, y);

    const bg = this.scene.add.rectangle(0, 0, 30, 30, 0x4a4a6a, 0.9);
    bg.setStrokeStyle(2, 0x6a6a8a);
    bg.setInteractive({ useHandCursor: true });

    const label = this.scene.add.text(0, 0, text, {
      fontSize: '20px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    label.setOrigin(0.5, 0.5);

    bg.on('pointerover', () => bg.setFillStyle(0x6a6a8a));
    bg.on('pointerout', () => bg.setFillStyle(0x4a4a6a));
    bg.on('pointerdown', onClick);

    container.add([bg, label]);
    return container;
  }

  /**
   * Show the shop UI for a specific shop
   */
  public show(shopId: ShopId): boolean {
    const result = this.shopSystem.openShop(shopId);
    if (!result.success) {
      this.showMessage(result.message);
      return false;
    }

    this.currentShopId = shopId;
    this.currentShopData = result.shopData!;
    this.selectedItem = null;
    this.quantity = 1;

    // Update shop name
    this.shopNameText.setText(this.currentShopData.name);

    // Update money display
    this.updateMoneyDisplay();

    // Set initial mode
    this.setMode(ShopMode.BUY);

    // Show the UI
    this.isVisible = true;
    this.setVisible(true);
    this.setActive(true);

    // Show greeting message
    this.showMessage(result.message);

    // Emit event
    this.scene.events.emit('shopUIOpened', { shopId });

    return true;
  }

  /**
   * Hide the shop UI
   */
  public hide(): void {
    this.shopSystem.closeShop();
    this.isVisible = false;
    this.setVisible(false);
    this.setActive(false);
    this.currentShopId = null;
    this.currentShopData = null;
    this.selectedItem = null;
    this.clearItemSlots();

    // Emit event
    this.scene.events.emit('shopUIClosed');
  }

  /**
   * Set shop mode (buy/sell)
   */
  private setMode(mode: ShopMode): void {
    this.currentMode = mode;
    this.selectedItem = null;
    this.quantity = 1;
    this.detailsPanel.setVisible(false);

    this.updateTabStyles();
    this.refreshItems();

    // Update action button text
    const actionLabel = this.actionButton.getData('label') as Phaser.GameObjects.Text;
    const actionBg = this.actionButton.getData('bg') as Phaser.GameObjects.Rectangle;

    if (mode === ShopMode.BUY) {
      actionLabel.setText('BUY');
      actionBg.setFillStyle(0x2ecc71, 0.9);
    } else {
      actionLabel.setText('SELL');
      actionBg.setFillStyle(0xe67e22, 0.9);
    }
  }

  /**
   * Refresh displayed items
   */
  private refreshItems(): void {
    this.clearItemSlots();

    if (this.currentMode === ShopMode.BUY) {
      this.renderShopItems();
    }

    this.renderInventoryItems();
  }

  /**
   * Render shop items on the left panel
   */
  private renderShopItems(): void {
    if (!this.currentShopId) return;

    const inventory = this.shopSystem.getShopInventory(this.currentShopId);

    inventory.forEach((entry, index) => {
      if (!entry.itemData) return;

      const row = Math.floor(index / this.SLOTS_PER_ROW);
      const col = index % this.SLOTS_PER_ROW;

      const x = col * (this.SLOT_SIZE + this.SLOT_PADDING);
      const y = row * (this.SLOT_SIZE + this.SLOT_PADDING);

      const slot = this.createShopItemSlot(x, y, entry);
      this.shopItemSlots.push(slot);
      this.shopItemsContainer.add(slot);
    });
  }

  /**
   * Render player inventory items on the right panel
   */
  private renderInventoryItems(): void {
    const mainSlots = this.inventorySystem.getMainSlots();
    const toolbarSlots = this.inventorySystem.getToolbarSlots();

    let index = 0;

    // Render toolbar items first
    toolbarSlots.forEach((slot, slotIndex) => {
      if (slot.item && this.shouldShowInventoryItem(slot)) {
        const row = Math.floor(index / this.SLOTS_PER_ROW);
        const col = index % this.SLOTS_PER_ROW;

        const x = col * (this.SLOT_SIZE + this.SLOT_PADDING);
        const y = row * (this.SLOT_SIZE + this.SLOT_PADDING);

        const slotContainer = this.createInventorySlot(x, y, slot, slotIndex, true);
        this.inventorySlots.push(slotContainer);
        this.inventoryContainer.add(slotContainer);
        index++;
      }
    });

    // Render main inventory items
    mainSlots.forEach((slot, slotIndex) => {
      if (slot.item && this.shouldShowInventoryItem(slot)) {
        const row = Math.floor(index / this.SLOTS_PER_ROW);
        const col = index % this.SLOTS_PER_ROW;

        const x = col * (this.SLOT_SIZE + this.SLOT_PADDING);
        const y = row * (this.SLOT_SIZE + this.SLOT_PADDING);

        const slotContainer = this.createInventorySlot(x, y, slot, slotIndex, false);
        this.inventorySlots.push(slotContainer);
        this.inventoryContainer.add(slotContainer);
        index++;
      }
    });
  }

  /**
   * Check if inventory item should be shown based on mode
   */
  private shouldShowInventoryItem(slot: InventorySlot): boolean {
    if (!slot.item) return false;

    // In sell mode, don't show tools (most shops don't buy them)
    if (this.currentMode === ShopMode.SELL && slot.item.type === ItemType.TOOL) {
      return false;
    }

    return true;
  }

  /**
   * Create a shop item slot
   */
  private createShopItemSlot(
    x: number, y: number,
    entry: ShopItemEntry & { currentStock: number; itemData: Item | undefined }
  ): Phaser.GameObjects.Container {
    const container = this.scene.add.container(x, y);
    const item = entry.itemData!;

    // Background
    const isOutOfStock = entry.currentStock === 0;
    const bgColor = isOutOfStock ? 0x2a2a2a : 0x3a3a5a;
    const bg = this.scene.add.rectangle(
      this.SLOT_SIZE / 2, this.SLOT_SIZE / 2,
      this.SLOT_SIZE, this.SLOT_SIZE,
      bgColor, 0.9
    );
    bg.setStrokeStyle(2, 0x6a6a8a);
    bg.setInteractive({ useHandCursor: !isOutOfStock });

    // Item icon (colored rectangle placeholder)
    const iconColor = this.getItemColor(item);
    const icon = this.scene.add.rectangle(
      this.SLOT_SIZE / 2, this.SLOT_SIZE / 2 - 8,
      32, 32, iconColor, isOutOfStock ? 0.3 : 1
    );

    // Price
    const priceText = this.scene.add.text(
      this.SLOT_SIZE / 2, this.SLOT_SIZE - 8,
      `${entry.basePrice}g`,
      { fontSize: '10px', color: isOutOfStock ? '#666666' : '#ffd700' }
    );
    priceText.setOrigin(0.5, 0.5);

    // Stock indicator
    if (entry.currentStock !== -1) {
      const stockText = this.scene.add.text(
        this.SLOT_SIZE - 4, 4,
        `${entry.currentStock}`,
        { fontSize: '10px', color: isOutOfStock ? '#ff0000' : '#ffffff' }
      );
      stockText.setOrigin(1, 0);
      container.add(stockText);
    }

    // Hover/click events
    if (!isOutOfStock) {
      bg.on('pointerover', () => {
        bg.setStrokeStyle(2, 0xffcc00);
      });

      bg.on('pointerout', () => {
        const isSelected = this.selectedItem?.itemId === item.id && this.selectedItem?.isShopItem;
        bg.setStrokeStyle(2, isSelected ? 0xffcc00 : 0x6a6a8a);
      });

      bg.on('pointerdown', () => {
        this.selectShopItem(entry);
      });
    }

    container.add([bg, icon, priceText]);
    container.setData('itemId', item.id);
    container.setData('bg', bg);
    container.setData('entry', entry);

    return container;
  }

  /**
   * Create an inventory slot
   */
  private createInventorySlot(
    x: number, y: number,
    slot: InventorySlot,
    slotIndex: number,
    isToolbar: boolean
  ): Phaser.GameObjects.Container {
    const container = this.scene.add.container(x, y);
    const item = slot.item!;

    // Background
    const bg = this.scene.add.rectangle(
      this.SLOT_SIZE / 2, this.SLOT_SIZE / 2,
      this.SLOT_SIZE, this.SLOT_SIZE,
      0x3a3a5a, 0.9
    );
    bg.setStrokeStyle(2, 0x6a6a8a);
    bg.setInteractive({ useHandCursor: true });

    // Item icon
    const iconColor = this.getItemColor(item);
    const icon = this.scene.add.rectangle(
      this.SLOT_SIZE / 2, this.SLOT_SIZE / 2 - 8,
      32, 32, iconColor, 1
    );

    // Quantity
    if (slot.quantity > 1) {
      const qtyText = this.scene.add.text(
        this.SLOT_SIZE - 4, this.SLOT_SIZE - 4,
        `${slot.quantity}`,
        { fontSize: '12px', color: '#ffffff' }
      );
      qtyText.setOrigin(1, 1);
      container.add(qtyText);
    }

    // Sell price (in sell mode)
    if (this.currentMode === ShopMode.SELL && this.currentShopId) {
      const sellPrice = this.shopSystem.getSellPrice(item.id);
      const priceText = this.scene.add.text(
        this.SLOT_SIZE / 2, this.SLOT_SIZE - 8,
        `${sellPrice}g`,
        { fontSize: '10px', color: '#ffd700' }
      );
      priceText.setOrigin(0.5, 0.5);
      container.add(priceText);
    }

    // Hover/click events
    bg.on('pointerover', () => {
      bg.setStrokeStyle(2, 0xffcc00);
    });

    bg.on('pointerout', () => {
      const isSelected = this.selectedItem?.itemId === item.id && !this.selectedItem?.isShopItem;
      bg.setStrokeStyle(2, isSelected ? 0xffcc00 : 0x6a6a8a);
    });

    bg.on('pointerdown', () => {
      this.selectInventoryItem(slot, slotIndex, isToolbar);
    });

    container.add([bg, icon]);
    container.setData('itemId', item.id);
    container.setData('bg', bg);
    container.setData('slotIndex', slotIndex);
    container.setData('isToolbar', isToolbar);

    return container;
  }

  /**
   * Select a shop item
   */
  private selectShopItem(entry: ShopItemEntry & { currentStock: number; itemData: Item | undefined }): void {
    if (!entry.itemData) return;

    const maxQty = entry.currentStock === -1 ? 99 : entry.currentStock;

    this.selectedItem = {
      itemId: entry.itemData.id,
      itemData: entry.itemData,
      price: entry.basePrice,
      maxQuantity: maxQty,
      isShopItem: true,
      shopEntry: entry,
    };

    this.quantity = 1;
    this.updateSelectionHighlight();
    this.updateDetailsPanel();
  }

  /**
   * Select an inventory item
   */
  private selectInventoryItem(slot: InventorySlot, slotIndex: number, isToolbar: boolean): void {
    if (!slot.item) return;

    const sellPrice = this.currentShopId ? this.shopSystem.getSellPrice(slot.item.id) : 0;

    this.selectedItem = {
      itemId: slot.item.id,
      itemData: slot.item,
      price: sellPrice,
      maxQuantity: slot.quantity,
      isShopItem: false,
      inventorySlot: { index: slotIndex, isToolbar },
    };

    this.quantity = 1;
    this.updateSelectionHighlight();
    this.updateDetailsPanel();
  }

  /**
   * Update visual highlight on selected item
   */
  private updateSelectionHighlight(): void {
    // Reset all shop slots
    this.shopItemSlots.forEach(slot => {
      const bg = slot.getData('bg') as Phaser.GameObjects.Rectangle;
      const entry = slot.getData('entry') as ShopItemEntry & { currentStock: number };
      if (entry.currentStock !== 0) {
        bg.setStrokeStyle(2, 0x6a6a8a);
      }
    });

    // Reset all inventory slots
    this.inventorySlots.forEach(slot => {
      const bg = slot.getData('bg') as Phaser.GameObjects.Rectangle;
      bg.setStrokeStyle(2, 0x6a6a8a);
    });

    // Highlight selected
    if (this.selectedItem) {
      const slots = this.selectedItem.isShopItem ? this.shopItemSlots : this.inventorySlots;
      const targetSlot = slots.find(s => s.getData('itemId') === this.selectedItem?.itemId);
      if (targetSlot) {
        const bg = targetSlot.getData('bg') as Phaser.GameObjects.Rectangle;
        bg.setStrokeStyle(3, 0xffcc00);
      }
    }
  }

  /**
   * Update the details panel
   */
  private updateDetailsPanel(): void {
    if (!this.selectedItem) {
      this.detailsPanel.setVisible(false);
      return;
    }

    this.detailsPanel.setVisible(true);

    this.itemNameText.setText(this.selectedItem.itemData.name);
    this.itemDescText.setText(this.selectedItem.itemData.description);

    const priceLabel = this.selectedItem.isShopItem ? 'Price' : 'Sell Price';
    this.itemPriceText.setText(`${priceLabel}: ${this.selectedItem.price}g each`);

    this.updateQuantityDisplay();
  }

  /**
   * Adjust quantity
   */
  private adjustQuantity(delta: number): void {
    if (!this.selectedItem) return;

    const newQty = this.quantity + delta;
    if (newQty >= 1 && newQty <= this.selectedItem.maxQuantity) {
      this.quantity = newQty;
      this.updateQuantityDisplay();
    }
  }

  /**
   * Update quantity display
   */
  private updateQuantityDisplay(): void {
    this.quantityText.setText(`${this.quantity}`);

    const total = this.selectedItem ? this.selectedItem.price * this.quantity : 0;
    const label = this.currentMode === ShopMode.BUY ? 'Total' : 'Earn';
    this.totalText.setText(`${label}: ${total}g`);
  }

  /**
   * Execute the transaction (buy or sell)
   */
  private executeTransaction(): void {
    if (!this.selectedItem) return;

    if (this.currentMode === ShopMode.BUY && this.selectedItem.isShopItem) {
      const result = this.shopSystem.buyItem(this.selectedItem.itemId, this.quantity);
      this.handlePurchaseResult(result);
    } else if (this.currentMode === ShopMode.SELL && !this.selectedItem.isShopItem && this.selectedItem.inventorySlot) {
      const result = this.shopSystem.sellItem(
        this.selectedItem.inventorySlot.index,
        this.quantity,
        this.selectedItem.inventorySlot.isToolbar
      );
      this.handleSellResult(result);
    }
  }

  /**
   * Handle purchase result
   */
  private handlePurchaseResult(result: PurchaseResult): void {
    this.showMessage(result.message);

    if (result.success) {
      this.refreshItems();
      this.selectedItem = null;
      this.quantity = 1;
      this.detailsPanel.setVisible(false);
      this.updateMoneyDisplay();
    }
  }

  /**
   * Handle sell result
   */
  private handleSellResult(result: SellResult): void {
    this.showMessage(result.message);

    if (result.success) {
      this.refreshItems();
      this.selectedItem = null;
      this.quantity = 1;
      this.detailsPanel.setVisible(false);
      this.updateMoneyDisplay();
    }
  }

  /**
   * Show a message
   */
  private showMessage(message: string): void {
    this.messageText.setText(message);

    // Clear after delay
    this.scene.time.delayedCall(3000, () => {
      if (this.messageText.text === message) {
        this.messageText.setText('');
      }
    });
  }

  /**
   * Update money display
   */
  private updateMoneyDisplay(): void {
    const money = this.playerStats?.getMoney() ?? 0;
    this.moneyText.setText(`${money}g`);
  }

  /**
   * Clear all item slots
   */
  private clearItemSlots(): void {
    this.shopItemSlots.forEach(slot => slot.destroy());
    this.shopItemSlots = [];

    this.inventorySlots.forEach(slot => slot.destroy());
    this.inventorySlots = [];
  }

  /**
   * Get color for an item based on type
   */
  private getItemColor(item: Item): number {
    const typeColors: Record<ItemType, number> = {
      [ItemType.TOOL]: 0x8b4513,
      [ItemType.SEED]: 0x228b22,
      [ItemType.CROP]: 0x32cd32,
      [ItemType.GIFT]: 0xff69b4,
      [ItemType.RESOURCE]: 0xa0522d,
      [ItemType.FISH]: 0x4169e1,
      [ItemType.FOOD]: 0xffa500,
      [ItemType.SPECIAL]: 0x9932cc,
    };
    return typeColors[item.type] ?? 0xaaaaaa;
  }

  /**
   * Check if UI is showing
   */
  public isShowing(): boolean {
    return this.isVisible;
  }

  /**
   * Get current shop data
   */
  public getCurrentShopData(): ShopData | null {
    return this.currentShopData;
  }

  /**
   * Cleanup
   */
  public destroy(fromScene?: boolean): void {
    this.clearItemSlots();

    if (this.playerStats) {
      this.playerStats.events.off('moneyChange', this.updateMoneyDisplay, this);
    }

    super.destroy(fromScene);
  }
}
