import Phaser from 'phaser';
import { GiftSystem } from '../systems/GiftSystem';
import { InventorySystem, InventorySlot } from '../systems/InventorySystem';
import { getItem } from '../data/items';
import { MascotId, getMascotName } from '../data/mascots';

/**
 * GiftUI - Modal for selecting items to gift to a mascot
 * Opens from DialogueUI when player chooses "Give Gift"
 */
export class GiftUI extends Phaser.GameObjects.Container {
  private giftSystem: GiftSystem;
  private inventorySystem: InventorySystem;

  // Current mascot
  private currentMascotId: MascotId | null = null;

  // UI Elements
  private background!: Phaser.GameObjects.Rectangle;
  private overlay!: Phaser.GameObjects.Rectangle;
  private titleText!: Phaser.GameObjects.Text;
  private itemSlots: Phaser.GameObjects.Container[] = [];
  private selectedSlot: number = -1;
  private confirmButton!: Phaser.GameObjects.Container;
  private cancelButton!: Phaser.GameObjects.Container;
  private noItemsText!: Phaser.GameObjects.Text;

  // Layout constants
  private readonly PANEL_WIDTH = 500;
  private readonly PANEL_HEIGHT = 400;
  private readonly SLOT_SIZE = 64;
  private readonly SLOTS_PER_ROW = 6;
  private readonly SLOT_PADDING = 8;

  // State
  private isVisible: boolean = false;

  constructor(scene: Phaser.Scene) {
    super(scene, 0, 0);
    scene.add.existing(this);

    this.giftSystem = GiftSystem.getInstance();
    this.inventorySystem = InventorySystem.getInstance();

    this.createUI();

    // Start hidden
    this.setVisible(false);
    this.setActive(false);
  }

  /**
   * Create UI elements
   */
  private createUI(): void {
    const centerX = this.scene.scale.width / 2;
    const centerY = this.scene.scale.height / 2;

    // Dark overlay behind panel
    this.overlay = this.scene.add.rectangle(
      0,
      0,
      this.scene.scale.width,
      this.scene.scale.height,
      0x000000,
      0.7
    );
    this.overlay.setOrigin(0, 0);
    this.overlay.setInteractive(); // Block clicks behind
    this.add(this.overlay);

    // Main panel background
    this.background = this.scene.add.rectangle(
      centerX,
      centerY,
      this.PANEL_WIDTH,
      this.PANEL_HEIGHT,
      0x1a1a2e,
      0.95
    );
    this.background.setStrokeStyle(3, 0x4a4a6a);
    this.add(this.background);

    // Title
    this.titleText = this.scene.add.text(
      centerX,
      centerY - this.PANEL_HEIGHT / 2 + 30,
      'Select a Gift',
      {
        fontSize: '24px',
        color: '#ffffff',
        fontStyle: 'bold',
      }
    );
    this.titleText.setOrigin(0.5, 0.5);
    this.add(this.titleText);

    // No items message
    this.noItemsText = this.scene.add.text(
      centerX,
      centerY,
      'No items to gift!',
      {
        fontSize: '18px',
        color: '#888888',
      }
    );
    this.noItemsText.setOrigin(0.5, 0.5);
    this.noItemsText.setVisible(false);
    this.add(this.noItemsText);

    // Confirm button
    this.confirmButton = this.createButton(
      centerX - 70,
      centerY + this.PANEL_HEIGHT / 2 - 50,
      'Give',
      0x2ecc71,
      () => this.confirmGift()
    );
    this.add(this.confirmButton);

    // Cancel button
    this.cancelButton = this.createButton(
      centerX + 70,
      centerY + this.PANEL_HEIGHT / 2 - 50,
      'Cancel',
      0xe74c3c,
      () => this.hide()
    );
    this.add(this.cancelButton);

    // Set depth
    this.setDepth(1100);
    this.setScrollFactor(0);
  }

  /**
   * Create a button
   */
  private createButton(
    x: number,
    y: number,
    text: string,
    color: number,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const container = this.scene.add.container(x, y);

    const bg = this.scene.add.rectangle(0, 0, 120, 40, color, 0.9);
    bg.setStrokeStyle(2, 0xffffff);
    bg.setInteractive({ useHandCursor: true });

    const label = this.scene.add.text(0, 0, text, {
      fontSize: '16px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    label.setOrigin(0.5, 0.5);

    bg.on('pointerover', () => {
      bg.setFillStyle(color, 1);
      bg.setScale(1.05);
    });

    bg.on('pointerout', () => {
      bg.setFillStyle(color, 0.9);
      bg.setScale(1);
    });

    bg.on('pointerdown', onClick);

    container.add([bg, label]);
    return container;
  }

  /**
   * Show the gift UI for a specific mascot
   */
  public show(mascotId: MascotId): void {
    this.currentMascotId = mascotId;
    this.selectedSlot = -1;

    // Update title
    const mascotName = getMascotName(mascotId);
    this.titleText.setText(`Give a gift to ${mascotName}`);

    // Clear old slots
    this.clearItemSlots();

    // Get giftable items
    const items = this.giftSystem.getGiftableItems();

    if (items.length === 0) {
      this.noItemsText.setVisible(true);
      this.confirmButton.setVisible(false);
    } else {
      this.noItemsText.setVisible(false);
      this.confirmButton.setVisible(true);
      this.createItemSlots(items);
    }

    // Disable confirm until item selected
    this.updateConfirmButton();

    // Show
    this.isVisible = true;
    this.setVisible(true);
    this.setActive(true);

    // Emit event
    this.scene.events.emit('giftUIOpened');
  }

  /**
   * Hide the gift UI
   */
  public hide(): void {
    this.isVisible = false;
    this.setVisible(false);
    this.setActive(false);
    this.currentMascotId = null;
    this.selectedSlot = -1;
    this.clearItemSlots();

    // Emit event
    this.scene.events.emit('giftUIClosed');
  }

  /**
   * Create item slots from giftable items
   */
  private createItemSlots(
    items: { itemId: string; quantity: number; name: string }[]
  ): void {
    const centerX = this.scene.scale.width / 2;
    const centerY = this.scene.scale.height / 2;

    const startX =
      centerX -
      ((this.SLOTS_PER_ROW * (this.SLOT_SIZE + this.SLOT_PADDING)) / 2) +
      this.SLOT_SIZE / 2;
    const startY = centerY - 80;

    items.forEach((item, index) => {
      const row = Math.floor(index / this.SLOTS_PER_ROW);
      const col = index % this.SLOTS_PER_ROW;

      const x = startX + col * (this.SLOT_SIZE + this.SLOT_PADDING);
      const y = startY + row * (this.SLOT_SIZE + this.SLOT_PADDING);

      const slot = this.createItemSlot(x, y, item, index);
      this.itemSlots.push(slot);
      this.add(slot);
    });
  }

  /**
   * Create a single item slot
   */
  private createItemSlot(
    x: number,
    y: number,
    item: { itemId: string; quantity: number; name: string },
    index: number
  ): Phaser.GameObjects.Container {
    const container = this.scene.add.container(x, y);

    // Slot background
    const bg = this.scene.add.rectangle(
      0,
      0,
      this.SLOT_SIZE,
      this.SLOT_SIZE,
      0x3a3a5a,
      0.8
    );
    bg.setStrokeStyle(2, 0x6a6a8a);
    bg.setInteractive({ useHandCursor: true });

    // Item icon (placeholder colored rectangle based on item)
    const iconColor = this.getItemColor(item.itemId);
    const icon = this.scene.add.rectangle(0, -5, 32, 32, iconColor, 1);

    // Item name (truncated)
    const displayName = item.name.length > 8 ? item.name.slice(0, 7) + '.' : item.name;
    const nameText = this.scene.add.text(0, 20, displayName, {
      fontSize: '10px',
      color: '#ffffff',
    });
    nameText.setOrigin(0.5, 0.5);

    // Quantity
    if (item.quantity > 1) {
      const qtyText = this.scene.add.text(
        this.SLOT_SIZE / 2 - 8,
        this.SLOT_SIZE / 2 - 8,
        `${item.quantity}`,
        {
          fontSize: '12px',
          color: '#ffffff',
          backgroundColor: '#000000',
        }
      );
      qtyText.setOrigin(1, 1);
      container.add(qtyText);
    }

    // Hover effects
    bg.on('pointerover', () => {
      if (this.selectedSlot !== index) {
        bg.setFillStyle(0x4a4a6a, 0.9);
      }
    });

    bg.on('pointerout', () => {
      if (this.selectedSlot !== index) {
        bg.setFillStyle(0x3a3a5a, 0.8);
      }
    });

    // Click to select
    bg.on('pointerdown', () => {
      this.selectSlot(index);
    });

    // Store item data
    container.setData('itemId', item.itemId);
    container.setData('bg', bg);

    container.add([bg, icon, nameText]);
    return container;
  }

  /**
   * Get a color for an item (simple hash-based coloring)
   */
  private getItemColor(itemId: string): number {
    // Simple color mapping based on item type/name
    const item = getItem(itemId);
    if (!item) {
      // Hash the itemId for a consistent color
      let hash = 0;
      for (let i = 0; i < itemId.length; i++) {
        hash = itemId.charCodeAt(i) + ((hash << 5) - hash);
      }
      return Math.abs(hash) % 0xffffff;
    }

    // Color by item type
    const typeColors: Record<string, number> = {
      FOOD: 0xff9966,
      FISH: 0x66ccff,
      CROP: 0x66ff66,
      GIFT: 0xff66ff,
      RESOURCE: 0x996633,
    };

    return typeColors[item.type] ?? 0xaaaaaa;
  }

  /**
   * Select an item slot
   */
  private selectSlot(index: number): void {
    // Deselect previous
    if (this.selectedSlot >= 0 && this.selectedSlot < this.itemSlots.length) {
      const prevSlot = this.itemSlots[this.selectedSlot];
      const prevBg = prevSlot.getData('bg') as Phaser.GameObjects.Rectangle;
      prevBg.setStrokeStyle(2, 0x6a6a8a);
      prevBg.setFillStyle(0x3a3a5a, 0.8);
    }

    // Select new
    this.selectedSlot = index;
    const slot = this.itemSlots[index];
    const bg = slot.getData('bg') as Phaser.GameObjects.Rectangle;
    bg.setStrokeStyle(3, 0xffcc00);
    bg.setFillStyle(0x5a5a7a, 1);

    this.updateConfirmButton();
  }

  /**
   * Update confirm button state
   */
  private updateConfirmButton(): void {
    const hasSelection = this.selectedSlot >= 0;
    const buttonBg = this.confirmButton.getAt(0) as Phaser.GameObjects.Rectangle;

    if (hasSelection) {
      buttonBg.setFillStyle(0x2ecc71, 0.9);
      buttonBg.setInteractive({ useHandCursor: true });
    } else {
      buttonBg.setFillStyle(0x555555, 0.5);
      buttonBg.disableInteractive();
    }
  }

  /**
   * Confirm the gift selection
   */
  private confirmGift(): void {
    if (this.selectedSlot < 0 || !this.currentMascotId) return;

    const slot = this.itemSlots[this.selectedSlot];
    const itemId = slot.getData('itemId') as string;

    // Emit event to give gift (GameScene will handle mascot lookup)
    this.scene.events.emit('confirmGift', {
      mascotId: this.currentMascotId,
      itemId,
    });

    // Hide UI
    this.hide();
  }

  /**
   * Clear all item slots
   */
  private clearItemSlots(): void {
    this.itemSlots.forEach(slot => slot.destroy());
    this.itemSlots = [];
  }

  /**
   * Check if UI is currently showing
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
    this.clearItemSlots();
    super.destroy(fromScene);
  }
}
