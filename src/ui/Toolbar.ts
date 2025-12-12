import Phaser from 'phaser';
import { InventorySystem } from '../systems/InventorySystem';
import { ItemTooltip } from './ItemTooltip';

interface ToolbarSlotUI {
  background: Phaser.GameObjects.Rectangle;
  icon: Phaser.GameObjects.Rectangle | null;
  quantityText: Phaser.GameObjects.Text;
  hotkeyText: Phaser.GameObjects.Text;
  selectionBorder: Phaser.GameObjects.Rectangle;
}

/**
 * Toolbar - Always visible at bottom of screen
 * 9 slots for quick item access
 * Number keys 1-9 to select, scroll wheel to cycle
 */
export class Toolbar {
  private scene: Phaser.Scene;
  private inventorySystem: InventorySystem;
  private tooltip: ItemTooltip;
  private container: Phaser.GameObjects.Container;
  private slots: ToolbarSlotUI[];
  private equippedText: Phaser.GameObjects.Text;

  // Toolbar settings
  private static readonly SLOT_SIZE = 48;
  private static readonly SLOT_SPACING = 4;
  private static readonly SLOT_COUNT = 9;
  private static readonly DEPTH = 500;

  // Colors
  private static readonly BG_COLOR = 0x2c3e50;
  private static readonly SLOT_COLOR = 0x34495e;
  private static readonly SLOT_HOVER_COLOR = 0x3d566e;
  private static readonly SELECTION_COLOR = 0xf1c40f;
  private static readonly EMPTY_SLOT_COLOR = 0x1a252f;

  constructor(scene: Phaser.Scene, inventorySystem: InventorySystem, tooltip: ItemTooltip) {
    this.scene = scene;
    this.inventorySystem = inventorySystem;
    this.tooltip = tooltip;
    this.slots = [];

    // Calculate toolbar position (centered at bottom)
    const totalWidth =
      Toolbar.SLOT_COUNT * Toolbar.SLOT_SIZE + (Toolbar.SLOT_COUNT - 1) * Toolbar.SLOT_SPACING + 24;
    const startX = (this.scene.cameras.main.width - totalWidth) / 2;
    const startY = this.scene.cameras.main.height - Toolbar.SLOT_SIZE - 20;

    // Create container
    this.container = this.scene.add.container(startX, startY);
    this.container.setDepth(Toolbar.DEPTH);
    this.container.setScrollFactor(0);

    // Create toolbar background
    const bgWidth = totalWidth;
    const bgHeight = Toolbar.SLOT_SIZE + 24;
    const background = this.scene.add.rectangle(
      bgWidth / 2,
      bgHeight / 2 - 4,
      bgWidth,
      bgHeight,
      Toolbar.BG_COLOR,
      0.9
    );
    background.setStrokeStyle(2, 0x1a252f);
    this.container.add(background);

    // Create slots
    for (let i = 0; i < Toolbar.SLOT_COUNT; i++) {
      const slotX = 12 + i * (Toolbar.SLOT_SIZE + Toolbar.SLOT_SPACING) + Toolbar.SLOT_SIZE / 2;
      const slotY = Toolbar.SLOT_SIZE / 2 + 4;
      this.createSlot(i, slotX, slotY);
    }

    // Create equipped item name text (below toolbar)
    this.equippedText = this.scene.add.text(
      bgWidth / 2,
      Toolbar.SLOT_SIZE + 14,
      '',
      {
        fontSize: '12px',
        color: '#bdc3c7',
        align: 'center',
      }
    );
    this.equippedText.setOrigin(0.5, 0);
    this.container.add(this.equippedText);

    // Initial update
    this.updateSlots();
    this.updateEquippedText();

    // Listen for inventory changes
    this.inventorySystem.events.on('inventoryChanged', this.updateSlots, this);
    this.inventorySystem.events.on('toolbarSelectionChanged', this.updateSelection, this);

    // Set up scroll wheel
    this.setupScrollWheel();
  }

  /**
   * Create a single toolbar slot
   */
  private createSlot(index: number, x: number, y: number): void {
    // Selection border (behind slot)
    const selectionBorder = this.scene.add.rectangle(
      x,
      y,
      Toolbar.SLOT_SIZE + 4,
      Toolbar.SLOT_SIZE + 4,
      Toolbar.SELECTION_COLOR,
      0
    );
    selectionBorder.setStrokeStyle(3, Toolbar.SELECTION_COLOR);
    selectionBorder.setVisible(false);
    this.container.add(selectionBorder);

    // Slot background
    const background = this.scene.add.rectangle(
      x,
      y,
      Toolbar.SLOT_SIZE,
      Toolbar.SLOT_SIZE,
      Toolbar.EMPTY_SLOT_COLOR
    );
    background.setStrokeStyle(2, 0x4a5568);
    background.setInteractive({ useHandCursor: true });
    this.container.add(background);

    // Hotkey number (top-left corner)
    const hotkeyText = this.scene.add.text(
      x - Toolbar.SLOT_SIZE / 2 + 4,
      y - Toolbar.SLOT_SIZE / 2 + 2,
      `${index + 1}`,
      {
        fontSize: '10px',
        color: '#7f8c8d',
      }
    );
    this.container.add(hotkeyText);

    // Quantity text (bottom-right corner)
    const quantityText = this.scene.add.text(
      x + Toolbar.SLOT_SIZE / 2 - 4,
      y + Toolbar.SLOT_SIZE / 2 - 4,
      '',
      {
        fontSize: '11px',
        color: '#ffffff',
        fontStyle: 'bold',
      }
    );
    quantityText.setOrigin(1, 1);
    // Add shadow for better visibility
    quantityText.setShadow(1, 1, '#000000', 2);
    this.container.add(quantityText);

    // Store slot UI elements
    const slotUI: ToolbarSlotUI = {
      background,
      icon: null,
      quantityText,
      hotkeyText,
      selectionBorder,
    };
    this.slots.push(slotUI);

    // Event handlers
    background.on('pointerover', () => {
      background.setFillStyle(Toolbar.SLOT_HOVER_COLOR);
      const slot = this.inventorySystem.getToolbarItem(index);
      if (slot.item) {
        const pointer = this.scene.input.activePointer;
        this.tooltip.show(slot.item, slot.quantity, pointer.x, pointer.y);
      }
    });

    background.on('pointerout', () => {
      const slot = this.inventorySystem.getToolbarItem(index);
      background.setFillStyle(slot.item ? Toolbar.SLOT_COLOR : Toolbar.EMPTY_SLOT_COLOR);
      this.tooltip.hide();
    });

    background.on('pointermove', () => {
      const pointer = this.scene.input.activePointer;
      this.tooltip.updatePosition(pointer.x, pointer.y);
    });

    background.on('pointerdown', () => {
      this.inventorySystem.setSelectedToolbarIndex(index);
    });
  }

  /**
   * Update all slot visuals
   */
  private updateSlots(): void {
    const toolbarSlots = this.inventorySystem.getToolbarSlots();

    for (let i = 0; i < this.slots.length; i++) {
      const slotUI = this.slots[i];
      const slotData = toolbarSlots[i];

      // Update background color
      slotUI.background.setFillStyle(slotData.item ? Toolbar.SLOT_COLOR : Toolbar.EMPTY_SLOT_COLOR);

      // Update/create item icon
      if (slotData.item) {
        if (!slotUI.icon) {
          // Create icon rectangle (placeholder for actual sprites)
          const iconColor = this.getItemColor(slotData.item.type);
          slotUI.icon = this.scene.add.rectangle(
            slotUI.background.x,
            slotUI.background.y,
            32,
            32,
            iconColor
          );
          this.container.add(slotUI.icon);
          // Ensure icon is below quantity text
          this.container.bringToTop(slotUI.quantityText);
        } else {
          slotUI.icon.setFillStyle(this.getItemColor(slotData.item.type));
          slotUI.icon.setVisible(true);
        }

        // Update quantity text
        if (slotData.item.stackable && slotData.quantity > 1) {
          slotUI.quantityText.setText(slotData.quantity.toString());
          slotUI.quantityText.setVisible(true);
        } else {
          slotUI.quantityText.setVisible(false);
        }
      } else {
        // No item - hide icon and quantity
        if (slotUI.icon) {
          slotUI.icon.setVisible(false);
        }
        slotUI.quantityText.setVisible(false);
      }
    }

    this.updateSelection();
    this.updateEquippedText();
  }

  /**
   * Update selection highlight
   */
  private updateSelection(): void {
    const selectedIndex = this.inventorySystem.getSelectedToolbarIndex();

    for (let i = 0; i < this.slots.length; i++) {
      const slotUI = this.slots[i];
      const isSelected = i === selectedIndex;

      slotUI.selectionBorder.setVisible(isSelected);
      slotUI.hotkeyText.setColor(isSelected ? '#f1c40f' : '#7f8c8d');
    }

    this.updateEquippedText();
  }

  /**
   * Update equipped item name text
   */
  private updateEquippedText(): void {
    const equipped = this.inventorySystem.getEquippedItem();

    if (equipped.item) {
      this.equippedText.setText(equipped.item.name);
      this.equippedText.setVisible(true);
    } else {
      this.equippedText.setText('');
      this.equippedText.setVisible(false);
    }
  }

  /**
   * Set up scroll wheel to cycle through toolbar slots
   */
  private setupScrollWheel(): void {
    this.scene.input.on('wheel', (_pointer: Phaser.Input.Pointer, _gameObjects: any[], _deltaX: number, deltaY: number) => {
      if (deltaY > 0) {
        this.inventorySystem.cycleToolbarForward();
      } else if (deltaY < 0) {
        this.inventorySystem.cycleToolbarBackward();
      }
    });
  }

  /**
   * Get color for item type (for placeholder icons)
   */
  private getItemColor(type: string): number {
    switch (type) {
      case 'TOOL':
        return 0x8b4513; // Brown
      case 'SEED':
        return 0x228b22; // Forest green
      case 'CROP':
        return 0x32cd32; // Lime green
      case 'GIFT':
        return 0xff69b4; // Pink
      case 'RESOURCE':
        return 0x808080; // Gray
      case 'FISH':
        return 0x4169e1; // Royal blue
      case 'FOOD':
        return 0xffa500; // Orange
      case 'SPECIAL':
        return 0x9932cc; // Purple
      default:
        return 0x696969; // Dim gray
    }
  }

  /**
   * Handle number key press (1-9)
   */
  public handleNumberKey(keyIndex: number): void {
    if (keyIndex >= 0 && keyIndex < Toolbar.SLOT_COUNT) {
      this.inventorySystem.setSelectedToolbarIndex(keyIndex);
    }
  }

  /**
   * Show/hide the toolbar
   */
  public setVisible(visible: boolean): void {
    this.container.setVisible(visible);
  }

  /**
   * Check if toolbar is visible
   */
  public isVisible(): boolean {
    return this.container.visible;
  }

  /**
   * Destroy the toolbar
   */
  public destroy(): void {
    this.inventorySystem.events.off('inventoryChanged', this.updateSlots, this);
    this.inventorySystem.events.off('toolbarSelectionChanged', this.updateSelection, this);
    this.container.destroy();
  }
}
