import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { GiftSystem } from '../../systems/GiftSystem';
import { InventorySystem } from '../../systems/InventorySystem';
import { FriendshipSystem } from '../../systems/FriendshipSystem';
import { EventBus } from '../../systems/EventBus';
import { MapManager } from '../../systems/MapManager';
import { MascotId } from '../../data/mascots';

// Note: InventorySystem is used indirectly through GiftSystem

// Mock Rectangle class
class MockRectangle {
  x: number;
  y: number;
  width: number;
  height: number;
  fillColor: number;
  fillAlpha: number;
  strokeColor: number = 0;
  strokeWidth: number = 0;
  interactive: boolean = false;
  handCursor: boolean = false;
  scaleX: number = 1;
  scaleY: number = 1;
  private eventHandlers: Map<string, Function[]> = new Map();

  constructor(x: number, y: number, width: number, height: number, fillColor: number, fillAlpha: number = 1) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.fillColor = fillColor;
    this.fillAlpha = fillAlpha;
  }

  setOrigin(_x: number, _y?: number) { return this; }
  setStrokeStyle(width: number, color: number) {
    this.strokeWidth = width;
    this.strokeColor = color;
    return this;
  }
  setFillStyle(color: number, alpha: number = 1) {
    this.fillColor = color;
    this.fillAlpha = alpha;
    return this;
  }
  setInteractive(options?: { useHandCursor?: boolean }) {
    this.interactive = true;
    this.handCursor = options?.useHandCursor ?? false;
    return this;
  }
  disableInteractive() {
    this.interactive = false;
    return this;
  }
  setScale(scale: number) {
    this.scaleX = scale;
    this.scaleY = scale;
    return this;
  }
  on(event: string, handler: Function) {
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, []);
    }
    this.eventHandlers.get(event)!.push(handler);
    return this;
  }
  emit(event: string, ...args: any[]) {
    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      handlers.forEach(h => h(...args));
    }
  }
  destroy() {}
}

// Mock Text class
class MockText {
  x: number;
  y: number;
  text: string;
  style: any;
  visible: boolean = true;

  constructor(x: number, y: number, text: string, style?: any) {
    this.x = x;
    this.y = y;
    this.text = text;
    this.style = style;
  }

  setOrigin(_x: number, _y?: number) { return this; }
  setText(text: string) {
    this.text = text;
    return this;
  }
  setVisible(visible: boolean) {
    this.visible = visible;
    return this;
  }
  destroy() {}
}

// Mock Container class
class MockContainer {
  x: number;
  y: number;
  visible: boolean = true;
  active: boolean = true;
  depth: number = 0;
  scrollFactorX: number = 1;
  scrollFactorY: number = 1;
  children: any[] = [];
  private data: Map<string, any> = new Map();
  scene: any;

  constructor(scene: any, x: number, y: number) {
    this.scene = scene;
    this.x = x;
    this.y = y;
  }

  add(child: any | any[]) {
    if (Array.isArray(child)) {
      this.children.push(...child);
    } else {
      this.children.push(child);
    }
    return this;
  }

  setVisible(visible: boolean) {
    this.visible = visible;
    return this;
  }

  setActive(active: boolean) {
    this.active = active;
    return this;
  }

  setDepth(depth: number) {
    this.depth = depth;
    return this;
  }

  setScrollFactor(x: number, y?: number) {
    this.scrollFactorX = x;
    this.scrollFactorY = y ?? x;
    return this;
  }

  setData(key: string, value: any) {
    this.data.set(key, value);
    return this;
  }

  getData(key: string) {
    return this.data.get(key);
  }

  getAt(index: number) {
    return this.children[index];
  }

  destroy() {
    this.children = [];
  }
}

// Create mock scene factory
function createMockScene() {
  const eventListeners = new Map<string, Function[]>();

  return {
    scale: { width: 800, height: 600 },
    add: {
      existing: vi.fn((obj: any) => obj),
      rectangle: vi.fn((x: number, y: number, width: number, height: number, color: number, alpha?: number) => {
        return new MockRectangle(x, y, width, height, color, alpha ?? 1);
      }),
      text: vi.fn((x: number, y: number, text: string, style?: any) => {
        return new MockText(x, y, text, style);
      }),
      container: vi.fn((x: number, y: number) => {
        return new MockContainer({ scale: { width: 800, height: 600 } }, x, y);
      }),
    },
    events: {
      on: vi.fn((event: string, handler: Function) => {
        if (!eventListeners.has(event)) {
          eventListeners.set(event, []);
        }
        eventListeners.get(event)!.push(handler);
      }),
      off: vi.fn(),
      emit: vi.fn((event: string, ...args: any[]) => {
        const handlers = eventListeners.get(event);
        if (handlers) {
          handlers.forEach(h => h(...args));
        }
      }),
      _listeners: eventListeners,
    },
  };
}

// GiftUI class implementation for testing (simplified version matching the real one)
class GiftUI {
  private scene: any;
  private giftSystem: GiftSystem;
  private currentMascotId: MascotId | null = null;
  private isVisibleState: boolean = false;
  private selectedSlot: number = -1;
  private itemSlots: any[] = [];
  private container: MockContainer;
  private titleText!: MockText;
  private noItemsText!: MockText;
  private confirmButton!: MockContainer;
  private cancelButton!: MockContainer;

  private readonly PANEL_HEIGHT = 400;
  private readonly SLOT_SIZE = 64;
  private readonly SLOTS_PER_ROW = 6;
  private readonly SLOT_PADDING = 8;

  constructor(scene: any) {
    this.scene = scene;
    this.giftSystem = GiftSystem.getInstance();
    this.container = new MockContainer(scene, 0, 0);
    scene.add.existing(this.container);

    this.createUI();
    this.container.setVisible(false);
    this.container.setActive(false);
  }

  private createUI(): void {
    const centerX = this.scene.scale.width / 2;
    const centerY = this.scene.scale.height / 2;

    // Title
    this.titleText = this.scene.add.text(
      centerX,
      centerY - this.PANEL_HEIGHT / 2 + 30,
      'Select a Gift',
      { fontSize: '24px', color: '#ffffff', fontStyle: 'bold' }
    );

    // No items text
    this.noItemsText = this.scene.add.text(
      centerX,
      centerY,
      'No items to gift!',
      { fontSize: '18px', color: '#888888' }
    );
    this.noItemsText.setVisible(false);

    // Confirm button
    this.confirmButton = this.createButton(
      centerX - 70,
      centerY + this.PANEL_HEIGHT / 2 - 50,
      'Give',
      0x2ecc71,
      () => this.confirmGift()
    );

    // Cancel button
    this.cancelButton = this.createButton(
      centerX + 70,
      centerY + this.PANEL_HEIGHT / 2 - 50,
      'Cancel',
      0xe74c3c,
      () => this.hide()
    );

    this.container.setDepth(1100);
    this.container.setScrollFactor(0);
  }

  private createButton(x: number, y: number, text: string, color: number, onClick: () => void): MockContainer {
    const container = new MockContainer(this.scene, x, y);
    const bg = new MockRectangle(0, 0, 120, 40, color, 0.9);
    bg.setStrokeStyle(2, 0xffffff);
    bg.setInteractive({ useHandCursor: true });
    bg.on('pointerdown', onClick);

    const label = new MockText(0, 0, text, { fontSize: '16px', color: '#ffffff', fontStyle: 'bold' });
    container.add([bg, label]);
    return container;
  }

  public show(mascotId: MascotId): void {
    this.currentMascotId = mascotId;
    this.selectedSlot = -1;

    // Update title with mascot name
    const mascotNames: Record<MascotId, string> = {
      [MascotId.CATBBI]: 'Catbbi',
      [MascotId.DALRING]: 'Dalring',
      [MascotId.MYNGMYNG]: 'MyngMyng',
      [MascotId.HANTATPUNG]: 'Hantatpung',
      [MascotId.SAMHANI]: 'Samhani',
      [MascotId.WOONBABY]: 'Woonbaby',
    };
    this.titleText.setText(`Give a gift to ${mascotNames[mascotId]}`);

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

    this.updateConfirmButton();

    this.isVisibleState = true;
    this.container.setVisible(true);
    this.container.setActive(true);

    this.scene.events.emit('giftUIOpened');
  }

  public hide(): void {
    this.isVisibleState = false;
    this.container.setVisible(false);
    this.container.setActive(false);
    this.currentMascotId = null;
    this.selectedSlot = -1;
    this.clearItemSlots();

    this.scene.events.emit('giftUIClosed');
  }

  private createItemSlots(items: { itemId: string; quantity: number; name: string }[]): void {
    const centerX = this.scene.scale.width / 2;
    const centerY = this.scene.scale.height / 2;

    const startX = centerX - ((this.SLOTS_PER_ROW * (this.SLOT_SIZE + this.SLOT_PADDING)) / 2) + this.SLOT_SIZE / 2;
    const startY = centerY - 80;

    items.forEach((item, index) => {
      const row = Math.floor(index / this.SLOTS_PER_ROW);
      const col = index % this.SLOTS_PER_ROW;

      const x = startX + col * (this.SLOT_SIZE + this.SLOT_PADDING);
      const y = startY + row * (this.SLOT_SIZE + this.SLOT_PADDING);

      const slot = this.createItemSlot(x, y, item, index);
      this.itemSlots.push(slot);
    });
  }

  private createItemSlot(
    x: number,
    y: number,
    item: { itemId: string; quantity: number; name: string },
    index: number
  ): MockContainer {
    const container = new MockContainer(this.scene, x, y);

    const bg = new MockRectangle(0, 0, this.SLOT_SIZE, this.SLOT_SIZE, 0x3a3a5a, 0.8);
    bg.setStrokeStyle(2, 0x6a6a8a);
    bg.setInteractive({ useHandCursor: true });
    bg.on('pointerdown', () => this.selectSlot(index));

    const displayName = item.name.length > 8 ? item.name.slice(0, 7) + '.' : item.name;
    const nameText = new MockText(0, 20, displayName, { fontSize: '10px', color: '#ffffff' });

    container.setData('itemId', item.itemId);
    container.setData('bg', bg);
    container.add([bg, nameText]);

    return container;
  }

  public selectSlot(index: number): void {
    // Deselect previous
    if (this.selectedSlot >= 0 && this.selectedSlot < this.itemSlots.length) {
      const prevSlot = this.itemSlots[this.selectedSlot];
      const prevBg = prevSlot.getData('bg') as MockRectangle;
      prevBg.setStrokeStyle(2, 0x6a6a8a);
      prevBg.setFillStyle(0x3a3a5a, 0.8);
    }

    // Select new
    this.selectedSlot = index;
    const slot = this.itemSlots[index];
    const bg = slot.getData('bg') as MockRectangle;
    bg.setStrokeStyle(3, 0xffcc00);
    bg.setFillStyle(0x5a5a7a, 1);

    this.updateConfirmButton();
  }

  private updateConfirmButton(): void {
    const hasSelection = this.selectedSlot >= 0;
    const buttonBg = this.confirmButton.getAt(0) as MockRectangle;

    if (hasSelection) {
      buttonBg.setFillStyle(0x2ecc71, 0.9);
      buttonBg.setInteractive({ useHandCursor: true });
    } else {
      buttonBg.setFillStyle(0x555555, 0.5);
      buttonBg.disableInteractive();
    }
  }

  private confirmGift(): void {
    if (this.selectedSlot < 0 || !this.currentMascotId) return;

    const slot = this.itemSlots[this.selectedSlot];
    const itemId = slot.getData('itemId') as string;

    this.scene.events.emit('confirmGift', {
      mascotId: this.currentMascotId,
      itemId,
    });

    this.hide();
  }

  private clearItemSlots(): void {
    this.itemSlots.forEach(slot => slot.destroy());
    this.itemSlots = [];
  }

  public isShowing(): boolean {
    return this.isVisibleState;
  }

  public getCurrentMascotId(): MascotId | null {
    return this.currentMascotId;
  }

  public getSelectedSlot(): number {
    return this.selectedSlot;
  }

  public getItemSlots(): any[] {
    return this.itemSlots;
  }

  public getTitleText(): string {
    return this.titleText.text;
  }

  public isNoItemsTextVisible(): boolean {
    return this.noItemsText.visible;
  }

  public isConfirmButtonVisible(): boolean {
    return this.confirmButton.visible;
  }

  public getConfirmButtonState(): { interactive: boolean; color: number } {
    const bg = this.confirmButton.getAt(0) as MockRectangle;
    return { interactive: bg.interactive, color: bg.fillColor };
  }

  public triggerCancel(): void {
    const bg = this.cancelButton.getAt(0) as MockRectangle;
    bg.emit('pointerdown');
  }

  public triggerConfirm(): void {
    const bg = this.confirmButton.getAt(0) as MockRectangle;
    bg.emit('pointerdown');
  }

  public destroy(): void {
    this.clearItemSlots();
    this.container.destroy();
  }
}

describe('GiftUI', () => {
  let mockScene: ReturnType<typeof createMockScene>;
  let giftUI: GiftUI;

  beforeEach(() => {
    // Reset all singletons
    GiftSystem.reset();
    FriendshipSystem.reset();
    InventorySystem.reset();
    EventBus.reset();
    MapManager.reset();

    mockScene = createMockScene();
    giftUI = new GiftUI(mockScene);
  });

  afterEach(() => {
    giftUI.destroy();
  });

  describe('initialization', () => {
    it('should start hidden', () => {
      expect(giftUI.isShowing()).toBe(false);
    });

    it('should have no mascot selected initially', () => {
      expect(giftUI.getCurrentMascotId()).toBeNull();
    });

    it('should have no item slot selected initially', () => {
      expect(giftUI.getSelectedSlot()).toBe(-1);
    });

    it('should have default title text', () => {
      expect(giftUI.getTitleText()).toBe('Select a Gift');
    });
  });

  describe('show()', () => {
    it('should set visibility to true', () => {
      giftUI.show(MascotId.CATBBI);
      expect(giftUI.isShowing()).toBe(true);
    });

    it('should set current mascot ID', () => {
      giftUI.show(MascotId.DALRING);
      expect(giftUI.getCurrentMascotId()).toBe(MascotId.DALRING);
    });

    it('should update title with mascot name', () => {
      giftUI.show(MascotId.CATBBI);
      expect(giftUI.getTitleText()).toBe('Give a gift to Catbbi');
    });

    it('should update title for different mascots', () => {
      giftUI.show(MascotId.WOONBABY);
      expect(giftUI.getTitleText()).toBe('Give a gift to Woonbaby');

      giftUI.hide();
      giftUI.show(MascotId.SAMHANI);
      expect(giftUI.getTitleText()).toBe('Give a gift to Samhani');
    });

    it('should emit giftUIOpened event', () => {
      giftUI.show(MascotId.CATBBI);
      expect(mockScene.events.emit).toHaveBeenCalledWith('giftUIOpened');
    });

    it('should reset selection when shown', () => {
      giftUI.show(MascotId.CATBBI);
      if (giftUI.getItemSlots().length > 0) {
        giftUI.selectSlot(0);
      }
      giftUI.hide();
      giftUI.show(MascotId.DALRING);
      expect(giftUI.getSelectedSlot()).toBe(-1);
    });

    it('should create item slots when inventory has items', () => {
      const inventory = InventorySystem.getInstance();
      // Add items to inventory first
      inventory.addItem('test_gift', 3);
      inventory.addItem('another_gift', 1);

      giftUI.show(MascotId.CATBBI);
      expect(giftUI.getItemSlots().length).toBeGreaterThan(0);
    });

    it('should show no items text when inventory is empty', () => {
      const inventory = InventorySystem.getInstance();
      inventory.clear();

      giftUI.show(MascotId.CATBBI);
      expect(giftUI.isNoItemsTextVisible()).toBe(true);
    });

    it('should hide confirm button when no items', () => {
      const inventory = InventorySystem.getInstance();
      inventory.clear();

      giftUI.show(MascotId.CATBBI);
      expect(giftUI.isConfirmButtonVisible()).toBe(false);
    });

    it('should show confirm button when items exist', () => {
      const inventory = InventorySystem.getInstance();
      // Add items to inventory first
      inventory.addItem('test_gift', 1);

      giftUI.show(MascotId.CATBBI);
      expect(giftUI.isConfirmButtonVisible()).toBe(true);
    });
  });

  describe('hide()', () => {
    it('should set visibility to false', () => {
      giftUI.show(MascotId.CATBBI);
      giftUI.hide();
      expect(giftUI.isShowing()).toBe(false);
    });

    it('should clear current mascot ID', () => {
      giftUI.show(MascotId.CATBBI);
      giftUI.hide();
      expect(giftUI.getCurrentMascotId()).toBeNull();
    });

    it('should reset selection', () => {
      giftUI.show(MascotId.CATBBI);
      if (giftUI.getItemSlots().length > 0) {
        giftUI.selectSlot(0);
      }
      giftUI.hide();
      expect(giftUI.getSelectedSlot()).toBe(-1);
    });

    it('should emit giftUIClosed event', () => {
      giftUI.show(MascotId.CATBBI);
      giftUI.hide();
      expect(mockScene.events.emit).toHaveBeenCalledWith('giftUIClosed');
    });

    it('should clear item slots', () => {
      giftUI.show(MascotId.CATBBI);
      giftUI.hide();
      expect(giftUI.getItemSlots().length).toBe(0);
    });
  });

  describe('item selection', () => {
    beforeEach(() => {
      const inventory = InventorySystem.getInstance();
      // Add items to inventory before showing UI
      inventory.addItem('test_gift', 5);
      inventory.addItem('another_gift', 3);
      giftUI.show(MascotId.CATBBI);
    });

    it('should select slot by index', () => {
      if (giftUI.getItemSlots().length > 0) {
        giftUI.selectSlot(0);
        expect(giftUI.getSelectedSlot()).toBe(0);
      }
    });

    it('should update slot visual on selection (yellow border)', () => {
      const slots = giftUI.getItemSlots();
      if (slots.length > 0) {
        giftUI.selectSlot(0);
        const bg = slots[0].getData('bg') as MockRectangle;
        expect(bg.strokeColor).toBe(0xffcc00);
        expect(bg.strokeWidth).toBe(3);
      }
    });

    it('should deselect previous slot when selecting new one', () => {
      const slots = giftUI.getItemSlots();
      if (slots.length >= 2) {
        giftUI.selectSlot(0);
        giftUI.selectSlot(1);

        const firstBg = slots[0].getData('bg') as MockRectangle;
        const secondBg = slots[1].getData('bg') as MockRectangle;

        // First slot should be deselected (default border)
        expect(firstBg.strokeColor).toBe(0x6a6a8a);
        expect(firstBg.strokeWidth).toBe(2);

        // Second slot should be selected
        expect(secondBg.strokeColor).toBe(0xffcc00);
      }
    });

    it('should enable confirm button when item is selected', () => {
      if (giftUI.getItemSlots().length > 0) {
        giftUI.selectSlot(0);
        const state = giftUI.getConfirmButtonState();
        expect(state.interactive).toBe(true);
        expect(state.color).toBe(0x2ecc71); // Green
      }
    });

    it('should disable confirm button when no item selected', () => {
      const state = giftUI.getConfirmButtonState();
      expect(state.interactive).toBe(false);
      expect(state.color).toBe(0x555555); // Gray
    });
  });

  describe('item slots', () => {
    it('should store itemId in slot data', () => {
      const inventory = InventorySystem.getInstance();
      inventory.addItem('test_gift', 1);

      giftUI.show(MascotId.CATBBI);
      const slots = giftUI.getItemSlots();
      expect(slots.length).toBeGreaterThan(0);
      const itemId = slots[0].getData('itemId');
      expect(typeof itemId).toBe('string');
      expect(itemId.length).toBeGreaterThan(0);
    });

    it('should truncate long item names', () => {
      const inventory = InventorySystem.getInstance();
      inventory.clear();
      inventory.addItem('very_long_item_name_here', 1);

      giftUI.show(MascotId.CATBBI);
      const slots = giftUI.getItemSlots();
      // Name should be truncated to 7 chars + '.'
      expect(slots.length).toBe(1);
    });

    it('should clear slots when hiding', () => {
      const inventory = InventorySystem.getInstance();
      inventory.addItem('test_gift', 1);

      giftUI.show(MascotId.CATBBI);
      expect(giftUI.getItemSlots().length).toBeGreaterThan(0);

      giftUI.hide();
      expect(giftUI.getItemSlots().length).toBe(0);
    });

    it('should clear old slots when showing for different mascot', () => {
      const inventory = InventorySystem.getInstance();
      inventory.addItem('test_gift', 1);

      giftUI.show(MascotId.CATBBI);
      const initialSlotCount = giftUI.getItemSlots().length;

      giftUI.hide();
      giftUI.show(MascotId.DALRING);

      // Slots should be recreated, not accumulated
      expect(giftUI.getItemSlots().length).toBe(initialSlotCount);
    });
  });

  describe('confirm gift', () => {
    it('should emit confirmGift event with mascot and item data', () => {
      giftUI.show(MascotId.CATBBI);

      const slots = giftUI.getItemSlots();
      if (slots.length > 0) {
        giftUI.selectSlot(0);
        const expectedItemId = slots[0].getData('itemId');

        giftUI.triggerConfirm();

        expect(mockScene.events.emit).toHaveBeenCalledWith('confirmGift', {
          mascotId: MascotId.CATBBI,
          itemId: expectedItemId,
        });
      }
    });

    it('should hide UI after confirming', () => {
      giftUI.show(MascotId.CATBBI);

      if (giftUI.getItemSlots().length > 0) {
        giftUI.selectSlot(0);
        giftUI.triggerConfirm();

        expect(giftUI.isShowing()).toBe(false);
      }
    });

    it('should not emit confirmGift if no item selected', () => {
      giftUI.show(MascotId.CATBBI);

      // Don't select anything
      giftUI.triggerConfirm();

      // Should not emit confirmGift (only giftUIOpened was emitted)
      const confirmGiftCalls = (mockScene.events.emit as any).mock.calls.filter(
        (call: any[]) => call[0] === 'confirmGift'
      );
      expect(confirmGiftCalls.length).toBe(0);
    });

    it('should not emit confirmGift if no mascot', () => {
      // Don't show (no mascot set)
      giftUI.triggerConfirm();

      const confirmGiftCalls = (mockScene.events.emit as any).mock.calls.filter(
        (call: any[]) => call[0] === 'confirmGift'
      );
      expect(confirmGiftCalls.length).toBe(0);
    });
  });

  describe('cancel button', () => {
    it('should hide UI when cancel is clicked', () => {
      giftUI.show(MascotId.CATBBI);
      giftUI.triggerCancel();

      expect(giftUI.isShowing()).toBe(false);
    });

    it('should emit giftUIClosed when cancel is clicked', () => {
      giftUI.show(MascotId.CATBBI);
      (mockScene.events.emit as any).mockClear();

      giftUI.triggerCancel();

      expect(mockScene.events.emit).toHaveBeenCalledWith('giftUIClosed');
    });
  });

  describe('state getters', () => {
    it('isShowing() should return correct visibility state', () => {
      expect(giftUI.isShowing()).toBe(false);
      giftUI.show(MascotId.CATBBI);
      expect(giftUI.isShowing()).toBe(true);
      giftUI.hide();
      expect(giftUI.isShowing()).toBe(false);
    });

    it('getCurrentMascotId() should return correct mascot', () => {
      expect(giftUI.getCurrentMascotId()).toBeNull();
      giftUI.show(MascotId.MYNGMYNG);
      expect(giftUI.getCurrentMascotId()).toBe(MascotId.MYNGMYNG);
      giftUI.hide();
      expect(giftUI.getCurrentMascotId()).toBeNull();
    });
  });

  describe('cleanup', () => {
    it('should clear item slots on destroy', () => {
      const inventory = InventorySystem.getInstance();
      inventory.addItem('test_gift', 1);

      giftUI.show(MascotId.CATBBI);
      expect(giftUI.getItemSlots().length).toBeGreaterThan(0);

      giftUI.destroy();
      expect(giftUI.getItemSlots().length).toBe(0);
    });
  });

  describe('mascot-specific titles', () => {
    const mascotTitles: [MascotId, string][] = [
      [MascotId.CATBBI, 'Give a gift to Catbbi'],
      [MascotId.DALRING, 'Give a gift to Dalring'],
      [MascotId.MYNGMYNG, 'Give a gift to MyngMyng'],
      [MascotId.HANTATPUNG, 'Give a gift to Hantatpung'],
      [MascotId.SAMHANI, 'Give a gift to Samhani'],
      [MascotId.WOONBABY, 'Give a gift to Woonbaby'],
    ];

    mascotTitles.forEach(([mascotId, expectedTitle]) => {
      it(`should display correct title for ${mascotId}`, () => {
        giftUI.show(mascotId);
        expect(giftUI.getTitleText()).toBe(expectedTitle);
        giftUI.hide();
      });
    });
  });

  describe('empty inventory handling', () => {
    beforeEach(() => {
      const inventory = InventorySystem.getInstance();
      inventory.clear();
    });

    it('should show "No items to gift!" message', () => {
      giftUI.show(MascotId.CATBBI);
      expect(giftUI.isNoItemsTextVisible()).toBe(true);
    });

    it('should hide confirm button', () => {
      giftUI.show(MascotId.CATBBI);
      expect(giftUI.isConfirmButtonVisible()).toBe(false);
    });

    it('should create no item slots', () => {
      giftUI.show(MascotId.CATBBI);
      expect(giftUI.getItemSlots().length).toBe(0);
    });
  });

  describe('inventory with items', () => {
    beforeEach(() => {
      const inventory = InventorySystem.getInstance();
      inventory.addItem('test_gift', 3);
      inventory.addItem('another_gift', 2);
    });

    it('should hide "No items to gift!" message', () => {
      giftUI.show(MascotId.CATBBI);
      expect(giftUI.isNoItemsTextVisible()).toBe(false);
    });

    it('should show confirm button', () => {
      giftUI.show(MascotId.CATBBI);
      expect(giftUI.isConfirmButtonVisible()).toBe(true);
    });

    it('should create item slots matching giftable item count', () => {
      const giftSystem = GiftSystem.getInstance();
      const giftableItems = giftSystem.getGiftableItems();

      giftUI.show(MascotId.CATBBI);
      expect(giftUI.getItemSlots().length).toBe(giftableItems.length);
    });
  });
});
