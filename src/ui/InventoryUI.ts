import Phaser from 'phaser';
import { InventorySystem, InventorySlot } from '../systems/InventorySystem';
import { ItemTooltip } from './ItemTooltip';
import { Item } from '../data/items';

interface SlotUI {
  background: Phaser.GameObjects.Rectangle;
  icon: Phaser.GameObjects.Rectangle | null;
  quantityText: Phaser.GameObjects.Text;
  slotIndex: number;
  isToolbar: boolean;
}

interface DragState {
  isDragging: boolean;
  draggedItem: Item | null;
  draggedQuantity: number;
  sourceSlotIndex: number;
  sourceIsToolbar: boolean;
  dragSprite: Phaser.GameObjects.Rectangle | null;
  dragQuantityText: Phaser.GameObjects.Text | null;
}

/**
 * InventoryUI - Full inventory modal with 6x6 grid
 * Features: drag-and-drop, right-click quick-move, sort button, trash slot
 */
export class InventoryUI {
  private scene: Phaser.Scene;
  private inventorySystem: InventorySystem;
  private tooltip: ItemTooltip;

  // UI elements (initialized in createUI, called from constructor)
  private container!: Phaser.GameObjects.Container;
  private background!: Phaser.GameObjects.Rectangle;
  private panel!: Phaser.GameObjects.Rectangle;
  private titleText!: Phaser.GameObjects.Text;
  private closeButton!: Phaser.GameObjects.Rectangle;
  private closeButtonText!: Phaser.GameObjects.Text;
  private sortButton!: Phaser.GameObjects.Rectangle;
  private sortButtonText!: Phaser.GameObjects.Text;
  private trashSlot!: Phaser.GameObjects.Rectangle;
  private trashIcon!: Phaser.GameObjects.Text;

  // Slot management
  private mainSlots: SlotUI[];
  private toolbarSlots: SlotUI[];

  // Drag state
  private dragState: DragState;

  // Visibility
  private isVisible: boolean = false;

  // Constants
  private static readonly SLOT_SIZE = 48;
  private static readonly SLOT_SPACING = 6;
  private static readonly GRID_COLUMNS = 6;
  private static readonly GRID_ROWS = 6;
  private static readonly TOOLBAR_SLOTS = 9;
  private static readonly DEPTH = 1500;

  // Colors
  private static readonly PANEL_COLOR = 0x2c3e50;
  private static readonly SLOT_COLOR = 0x34495e;
  private static readonly SLOT_HOVER_COLOR = 0x3d566e;
  private static readonly EMPTY_SLOT_COLOR = 0x1a252f;
  private static readonly TRASH_COLOR = 0xc0392b;
  private static readonly TRASH_HOVER_COLOR = 0xe74c3c;

  constructor(scene: Phaser.Scene, inventorySystem: InventorySystem, tooltip: ItemTooltip) {
    this.scene = scene;
    this.inventorySystem = inventorySystem;
    this.tooltip = tooltip;
    this.mainSlots = [];
    this.toolbarSlots = [];

    // Initialize drag state
    this.dragState = {
      isDragging: false,
      draggedItem: null,
      draggedQuantity: 0,
      sourceSlotIndex: -1,
      sourceIsToolbar: false,
      dragSprite: null,
      dragQuantityText: null,
    };

    this.createUI();
    this.hide();

    // Listen for inventory changes
    this.inventorySystem.events.on('inventoryChanged', this.updateSlots, this);
  }

  /**
   * Create the main UI structure
   */
  private createUI(): void {
    const centerX = this.scene.cameras.main.width / 2;
    const centerY = this.scene.cameras.main.height / 2;

    // Container for all UI elements
    this.container = this.scene.add.container(0, 0);
    this.container.setDepth(InventoryUI.DEPTH);
    this.container.setScrollFactor(0);

    // Background overlay
    this.background = this.scene.add.rectangle(
      centerX,
      centerY,
      this.scene.cameras.main.width,
      this.scene.cameras.main.height,
      0x000000,
      0.7
    );
    this.background.setInteractive(); // Block clicks through
    this.container.add(this.background);

    // Calculate panel size
    const gridWidth =
      InventoryUI.GRID_COLUMNS * InventoryUI.SLOT_SIZE +
      (InventoryUI.GRID_COLUMNS - 1) * InventoryUI.SLOT_SPACING;
    const gridHeight =
      InventoryUI.GRID_ROWS * InventoryUI.SLOT_SIZE +
      (InventoryUI.GRID_ROWS - 1) * InventoryUI.SLOT_SPACING;
    const toolbarWidth =
      InventoryUI.TOOLBAR_SLOTS * InventoryUI.SLOT_SIZE +
      (InventoryUI.TOOLBAR_SLOTS - 1) * InventoryUI.SLOT_SPACING;
    const panelWidth = Math.max(gridWidth, toolbarWidth) + 60;
    const panelHeight = gridHeight + 180; // Extra space for title, toolbar, buttons

    // Main panel
    this.panel = this.scene.add.rectangle(centerX, centerY, panelWidth, panelHeight, InventoryUI.PANEL_COLOR);
    this.panel.setStrokeStyle(3, 0x1a252f);
    this.container.add(this.panel);

    // Title
    this.titleText = this.scene.add.text(centerX, centerY - panelHeight / 2 + 25, 'Inventory', {
      fontSize: '24px',
      color: '#ecf0f1',
      fontStyle: 'bold',
    });
    this.titleText.setOrigin(0.5);
    this.container.add(this.titleText);

    // Create main inventory grid (6x6)
    const gridStartX = centerX - gridWidth / 2 + InventoryUI.SLOT_SIZE / 2;
    const gridStartY = centerY - panelHeight / 2 + 70 + InventoryUI.SLOT_SIZE / 2;

    for (let row = 0; row < InventoryUI.GRID_ROWS; row++) {
      for (let col = 0; col < InventoryUI.GRID_COLUMNS; col++) {
        const slotIndex = row * InventoryUI.GRID_COLUMNS + col;
        const x = gridStartX + col * (InventoryUI.SLOT_SIZE + InventoryUI.SLOT_SPACING);
        const y = gridStartY + row * (InventoryUI.SLOT_SIZE + InventoryUI.SLOT_SPACING);
        this.createSlot(x, y, slotIndex, false);
      }
    }

    // Toolbar label
    const toolbarLabelY = gridStartY + gridHeight + 15;
    const toolbarLabel = this.scene.add.text(centerX, toolbarLabelY, 'Toolbar', {
      fontSize: '14px',
      color: '#95a5a6',
    });
    toolbarLabel.setOrigin(0.5);
    this.container.add(toolbarLabel);

    // Create toolbar slots (9 slots in a row)
    const toolbarStartX = centerX - toolbarWidth / 2 + InventoryUI.SLOT_SIZE / 2;
    const toolbarY = toolbarLabelY + 35;

    for (let i = 0; i < InventoryUI.TOOLBAR_SLOTS; i++) {
      const x = toolbarStartX + i * (InventoryUI.SLOT_SIZE + InventoryUI.SLOT_SPACING);
      this.createSlot(x, toolbarY, i, true);
    }

    // Sort button (bottom left)
    const buttonY = centerY + panelHeight / 2 - 35;
    this.sortButton = this.scene.add.rectangle(centerX - 60, buttonY, 100, 36, 0x3498db);
    this.sortButton.setStrokeStyle(2, 0x2980b9);
    this.sortButton.setInteractive({ useHandCursor: true });
    this.container.add(this.sortButton);

    this.sortButtonText = this.scene.add.text(centerX - 60, buttonY, 'Sort', {
      fontSize: '14px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    this.sortButtonText.setOrigin(0.5);
    this.container.add(this.sortButtonText);

    this.sortButton.on('pointerover', () => this.sortButton.setFillStyle(0x2980b9));
    this.sortButton.on('pointerout', () => this.sortButton.setFillStyle(0x3498db));
    this.sortButton.on('pointerdown', () => this.inventorySystem.sortInventory());

    // Trash slot (bottom center)
    this.trashSlot = this.scene.add.rectangle(
      centerX + 60,
      buttonY,
      InventoryUI.SLOT_SIZE,
      36,
      InventoryUI.TRASH_COLOR
    );
    this.trashSlot.setStrokeStyle(2, 0x922b21);
    this.trashSlot.setInteractive({ useHandCursor: true });
    this.container.add(this.trashSlot);

    this.trashIcon = this.scene.add.text(centerX + 60, buttonY, 'Trash', {
      fontSize: '12px',
      color: '#ffffff',
    });
    this.trashIcon.setOrigin(0.5);
    this.container.add(this.trashIcon);

    this.trashSlot.on('pointerover', () => {
      this.trashSlot.setFillStyle(InventoryUI.TRASH_HOVER_COLOR);
    });
    this.trashSlot.on('pointerout', () => {
      this.trashSlot.setFillStyle(InventoryUI.TRASH_COLOR);
    });

    // Close button (top right)
    this.closeButton = this.scene.add.rectangle(
      centerX + panelWidth / 2 - 20,
      centerY - panelHeight / 2 + 20,
      30,
      30,
      0xe74c3c
    );
    this.closeButton.setStrokeStyle(2, 0xc0392b);
    this.closeButton.setInteractive({ useHandCursor: true });
    this.container.add(this.closeButton);

    this.closeButtonText = this.scene.add.text(
      centerX + panelWidth / 2 - 20,
      centerY - panelHeight / 2 + 20,
      'X',
      {
        fontSize: '18px',
        color: '#ffffff',
        fontStyle: 'bold',
      }
    );
    this.closeButtonText.setOrigin(0.5);
    this.container.add(this.closeButtonText);

    this.closeButton.on('pointerover', () => this.closeButton.setFillStyle(0xc0392b));
    this.closeButton.on('pointerout', () => this.closeButton.setFillStyle(0xe74c3c));
    this.closeButton.on('pointerdown', () => this.hide());

    // Initial slot update
    this.updateSlots();
  }

  /**
   * Create a single inventory slot
   */
  private createSlot(x: number, y: number, slotIndex: number, isToolbar: boolean): void {
    // Slot background
    const background = this.scene.add.rectangle(
      x,
      y,
      InventoryUI.SLOT_SIZE,
      InventoryUI.SLOT_SIZE,
      InventoryUI.EMPTY_SLOT_COLOR
    );
    background.setStrokeStyle(2, 0x4a5568);
    background.setInteractive({ useHandCursor: true });
    this.container.add(background);

    // Quantity text
    const quantityText = this.scene.add.text(
      x + InventoryUI.SLOT_SIZE / 2 - 4,
      y + InventoryUI.SLOT_SIZE / 2 - 4,
      '',
      {
        fontSize: '11px',
        color: '#ffffff',
        fontStyle: 'bold',
      }
    );
    quantityText.setOrigin(1, 1);
    quantityText.setShadow(1, 1, '#000000', 2);
    this.container.add(quantityText);

    // Store slot UI
    const slotUI: SlotUI = {
      background,
      icon: null,
      quantityText,
      slotIndex,
      isToolbar,
    };

    if (isToolbar) {
      this.toolbarSlots.push(slotUI);
    } else {
      this.mainSlots.push(slotUI);
    }

    // Event handlers
    background.on('pointerover', () => {
      if (!this.dragState.isDragging) {
        background.setFillStyle(InventoryUI.SLOT_HOVER_COLOR);
        const slot = this.inventorySystem.getItem(slotIndex, isToolbar);
        if (slot.item) {
          const pointer = this.scene.input.activePointer;
          this.tooltip.show(slot.item, slot.quantity, pointer.x, pointer.y);
        }
      }
    });

    background.on('pointerout', () => {
      const slot = this.inventorySystem.getItem(slotIndex, isToolbar);
      background.setFillStyle(slot.item ? InventoryUI.SLOT_COLOR : InventoryUI.EMPTY_SLOT_COLOR);
      this.tooltip.hide();
    });

    background.on('pointermove', () => {
      if (!this.dragState.isDragging) {
        const pointer = this.scene.input.activePointer;
        this.tooltip.updatePosition(pointer.x, pointer.y);
      }
    });

    // Left click - start drag
    background.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (pointer.leftButtonDown()) {
        this.startDrag(slotIndex, isToolbar);
      } else if (pointer.rightButtonDown()) {
        // Right click - quick move
        this.inventorySystem.quickMoveItem(slotIndex, isToolbar);
      }
    });

    background.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (pointer.leftButtonReleased() && this.dragState.isDragging) {
        this.endDrag(slotIndex, isToolbar);
      }
    });
  }

  /**
   * Start dragging an item
   */
  private startDrag(slotIndex: number, isToolbar: boolean): void {
    const slot = this.inventorySystem.getItem(slotIndex, isToolbar);
    if (!slot.item) return;

    this.tooltip.hide();

    this.dragState = {
      isDragging: true,
      draggedItem: slot.item,
      draggedQuantity: slot.quantity,
      sourceSlotIndex: slotIndex,
      sourceIsToolbar: isToolbar,
      dragSprite: null,
      dragQuantityText: null,
    };

    // Create drag visual
    const pointer = this.scene.input.activePointer;
    const dragSprite = this.scene.add.rectangle(
      pointer.x,
      pointer.y,
      32,
      32,
      this.getItemColor(slot.item.type)
    );
    dragSprite.setDepth(InventoryUI.DEPTH + 100);
    dragSprite.setScrollFactor(0);
    dragSprite.setAlpha(0.8);
    this.dragState.dragSprite = dragSprite;

    // Create quantity text for drag
    if (slot.item.stackable && slot.quantity > 1) {
      const dragQuantityText = this.scene.add.text(pointer.x + 12, pointer.y + 12, slot.quantity.toString(), {
        fontSize: '11px',
        color: '#ffffff',
        fontStyle: 'bold',
      });
      dragQuantityText.setOrigin(1, 1);
      dragQuantityText.setShadow(1, 1, '#000000', 2);
      dragQuantityText.setDepth(InventoryUI.DEPTH + 101);
      dragQuantityText.setScrollFactor(0);
      this.dragState.dragQuantityText = dragQuantityText;
    }

    // Set up move listener
    this.scene.input.on('pointermove', this.onDragMove, this);
  }

  /**
   * Handle drag movement
   */
  private onDragMove(pointer: Phaser.Input.Pointer): void {
    if (!this.dragState.isDragging) return;

    if (this.dragState.dragSprite) {
      this.dragState.dragSprite.setPosition(pointer.x, pointer.y);
    }
    if (this.dragState.dragQuantityText) {
      this.dragState.dragQuantityText.setPosition(pointer.x + 12, pointer.y + 12);
    }
  }

  /**
   * End dragging and handle drop
   */
  private endDrag(targetSlotIndex: number, targetIsToolbar: boolean): void {
    if (!this.dragState.isDragging) return;

    // Clean up drag visuals
    if (this.dragState.dragSprite) {
      this.dragState.dragSprite.destroy();
    }
    if (this.dragState.dragQuantityText) {
      this.dragState.dragQuantityText.destroy();
    }

    // Remove move listener
    this.scene.input.off('pointermove', this.onDragMove, this);

    // Check if dropped on trash
    const pointer = this.scene.input.activePointer;
    const trashBounds = this.trashSlot.getBounds();
    if (
      pointer.x >= trashBounds.left &&
      pointer.x <= trashBounds.right &&
      pointer.y >= trashBounds.top &&
      pointer.y <= trashBounds.bottom
    ) {
      // Destroy item
      this.inventorySystem.destroyItem(this.dragState.sourceSlotIndex, this.dragState.sourceIsToolbar);
    } else {
      // Move item to target slot
      this.inventorySystem.moveItem(
        this.dragState.sourceSlotIndex,
        this.dragState.sourceIsToolbar,
        targetSlotIndex,
        targetIsToolbar
      );
    }

    // Reset drag state
    this.dragState = {
      isDragging: false,
      draggedItem: null,
      draggedQuantity: 0,
      sourceSlotIndex: -1,
      sourceIsToolbar: false,
      dragSprite: null,
      dragQuantityText: null,
    };

    this.updateSlots();
  }

  /**
   * Update all slot visuals
   */
  private updateSlots(): void {
    // Update main inventory slots
    const mainSlots = this.inventorySystem.getMainSlots();
    for (let i = 0; i < this.mainSlots.length; i++) {
      this.updateSlotVisual(this.mainSlots[i], mainSlots[i]);
    }

    // Update toolbar slots
    const toolbarSlots = this.inventorySystem.getToolbarSlots();
    for (let i = 0; i < this.toolbarSlots.length; i++) {
      this.updateSlotVisual(this.toolbarSlots[i], toolbarSlots[i]);
    }
  }

  /**
   * Update a single slot's visual
   */
  private updateSlotVisual(slotUI: SlotUI, slotData: InventorySlot): void {
    // Update background color
    slotUI.background.setFillStyle(slotData.item ? InventoryUI.SLOT_COLOR : InventoryUI.EMPTY_SLOT_COLOR);

    // Update/create item icon
    if (slotData.item) {
      if (!slotUI.icon) {
        const iconColor = this.getItemColor(slotData.item.type);
        slotUI.icon = this.scene.add.rectangle(
          slotUI.background.x,
          slotUI.background.y,
          32,
          32,
          iconColor
        );
        this.container.add(slotUI.icon);
        this.container.bringToTop(slotUI.quantityText);
      } else {
        slotUI.icon.setFillStyle(this.getItemColor(slotData.item.type));
        slotUI.icon.setVisible(true);
      }

      // Update quantity
      if (slotData.item.stackable && slotData.quantity > 1) {
        slotUI.quantityText.setText(slotData.quantity.toString());
        slotUI.quantityText.setVisible(true);
      } else {
        slotUI.quantityText.setVisible(false);
      }
    } else {
      if (slotUI.icon) {
        slotUI.icon.setVisible(false);
      }
      slotUI.quantityText.setVisible(false);
    }
  }

  /**
   * Get color for item type
   */
  private getItemColor(type: string): number {
    switch (type) {
      case 'TOOL':
        return 0x8b4513;
      case 'SEED':
        return 0x228b22;
      case 'CROP':
        return 0x32cd32;
      case 'GIFT':
        return 0xff69b4;
      case 'RESOURCE':
        return 0x808080;
      case 'FISH':
        return 0x4169e1;
      case 'FOOD':
        return 0xffa500;
      case 'SPECIAL':
        return 0x9932cc;
      default:
        return 0x696969;
    }
  }

  /**
   * Show the inventory UI
   */
  public show(): void {
    this.isVisible = true;
    this.container.setVisible(true);
    this.updateSlots();
  }

  /**
   * Hide the inventory UI
   */
  public hide(): void {
    this.isVisible = false;
    this.container.setVisible(false);
    this.tooltip.hide();

    // Cancel any drag in progress
    if (this.dragState.isDragging) {
      if (this.dragState.dragSprite) {
        this.dragState.dragSprite.destroy();
      }
      if (this.dragState.dragQuantityText) {
        this.dragState.dragQuantityText.destroy();
      }
      this.scene.input.off('pointermove', this.onDragMove, this);
      this.dragState = {
        isDragging: false,
        draggedItem: null,
        draggedQuantity: 0,
        sourceSlotIndex: -1,
        sourceIsToolbar: false,
        dragSprite: null,
        dragQuantityText: null,
      };
    }
  }

  /**
   * Toggle visibility
   */
  public toggle(): void {
    if (this.isVisible) {
      this.hide();
    } else {
      this.show();
    }
  }

  /**
   * Check if inventory is visible
   */
  public isShowing(): boolean {
    return this.isVisible;
  }

  /**
   * Destroy the UI
   */
  public destroy(): void {
    this.inventorySystem.events.off('inventoryChanged', this.updateSlots, this);
    this.scene.input.off('pointermove', this.onDragMove, this);
    this.container.destroy();
  }
}
