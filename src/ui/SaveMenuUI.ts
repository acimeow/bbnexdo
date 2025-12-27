import Phaser from 'phaser';
import { SaveSystem } from '../systems/SaveSystem';
import { SaveService, SaveSlotMeta } from '../systems/SaveService';

/**
 * Menu mode - determines what actions are available
 */
export enum SaveMenuMode {
  LOAD = 'load',       // Load existing save or start new game
  SAVE = 'save',       // Save to slot (from in-game)
  MANAGE = 'manage',   // Full management (load, save, delete, export)
}

/**
 * SaveMenuUI - Save slot selection interface
 *
 * Features:
 * - 3 save slots with preview
 * - Each slot shows: character name, day, location, playtime, last saved
 * - Load/Save/Delete buttons
 * - New Game button
 * - Import/Export buttons
 * - Sync status indicator
 */
export class SaveMenuUI {
  private scene: Phaser.Scene;
  private saveSystem: SaveSystem;
  private saveService: SaveService;
  private mode: SaveMenuMode;

  // UI elements
  private container!: Phaser.GameObjects.Container;
  private background!: Phaser.GameObjects.Rectangle;
  private panel!: Phaser.GameObjects.Rectangle;
  private titleText!: Phaser.GameObjects.Text;
  private syncStatusText!: Phaser.GameObjects.Text;
  private slotContainers: Phaser.GameObjects.Container[] = [];
  private actionButtons: Phaser.GameObjects.Container[] = [];

  // State
  private isVisible: boolean = false;
  private slots: Array<SaveSlotMeta | null> = [null, null, null];
  private isLoading: boolean = false;

  // Callbacks
  private onLoadCallback?: (slot: number) => void;
  private onSaveCallback?: (slot: number) => void;
  private onNewGameCallback?: () => void;
  private onCloseCallback?: () => void;

  // Dimensions
  private readonly PANEL_WIDTH = 600;
  private readonly PANEL_HEIGHT = 520;
  private readonly SLOT_HEIGHT = 100;
  private readonly SLOT_MARGIN = 10;

  constructor(scene: Phaser.Scene, mode: SaveMenuMode = SaveMenuMode.LOAD) {
    this.scene = scene;
    this.mode = mode;
    this.saveSystem = SaveSystem.getInstance();
    this.saveService = SaveService.getInstance();

    this.createUI();
    this.hide();
  }

  /**
   * Create the main UI structure
   */
  private createUI(): void {
    const centerX = this.scene.cameras.main.width / 2;
    const centerY = this.scene.cameras.main.height / 2;

    // Container
    this.container = this.scene.add.container(centerX, centerY);
    this.container.setScrollFactor(0);
    this.container.setDepth(2000);

    // Background overlay
    this.background = this.scene.add.rectangle(
      0, 0,
      this.scene.cameras.main.width * 2,
      this.scene.cameras.main.height * 2,
      0x000000, 0.85
    );
    this.container.add(this.background);

    // Main panel
    this.panel = this.scene.add.rectangle(0, 0, this.PANEL_WIDTH, this.PANEL_HEIGHT, 0x1a1a2e);
    this.panel.setStrokeStyle(3, 0x3498db);
    this.container.add(this.panel);

    // Title
    const titleY = -this.PANEL_HEIGHT / 2 + 30;
    this.titleText = this.scene.add.text(0, titleY, this.getTitleText(), {
      fontSize: '28px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    this.titleText.setOrigin(0.5);
    this.container.add(this.titleText);

    // Sync status
    this.syncStatusText = this.scene.add.text(
      this.PANEL_WIDTH / 2 - 20, titleY,
      '',
      { fontSize: '14px', color: '#95a5a6' }
    );
    this.syncStatusText.setOrigin(1, 0.5);
    this.container.add(this.syncStatusText);

    // Create save slots
    this.createSlots();

    // Create action buttons
    this.createActionButtons();
  }

  /**
   * Get title text based on mode
   */
  private getTitleText(): string {
    switch (this.mode) {
      case SaveMenuMode.LOAD:
        return 'Load Game';
      case SaveMenuMode.SAVE:
        return 'Save Game';
      case SaveMenuMode.MANAGE:
        return 'Manage Saves';
      default:
        return 'Save Game';
    }
  }

  /**
   * Create save slot displays
   */
  private createSlots(): void {
    const startY = -this.PANEL_HEIGHT / 2 + 80;

    for (let i = 0; i < 3; i++) {
      const slotY = startY + i * (this.SLOT_HEIGHT + this.SLOT_MARGIN);
      const slotContainer = this.createSlot(i + 1, slotY);
      this.slotContainers.push(slotContainer);
      this.container.add(slotContainer);
    }
  }

  /**
   * Create a single save slot
   */
  private createSlot(slotNumber: number, y: number): Phaser.GameObjects.Container {
    const container = this.scene.add.container(0, y);

    // Slot background
    const bg = this.scene.add.rectangle(
      0, 0,
      this.PANEL_WIDTH - 40,
      this.SLOT_HEIGHT,
      0x2c3e50
    );
    bg.setStrokeStyle(2, 0x34495e);
    bg.setInteractive({ useHandCursor: true });
    container.add(bg);

    // Slot number
    const slotNumText = this.scene.add.text(
      -this.PANEL_WIDTH / 2 + 50, 0,
      `${slotNumber}`,
      { fontSize: '32px', color: '#95a5a6', fontStyle: 'bold' }
    );
    slotNumText.setOrigin(0.5);
    container.add(slotNumText);

    // Empty slot text (shown when no save)
    const emptyText = this.scene.add.text(
      0, 0,
      '- Empty Slot -',
      { fontSize: '20px', color: '#7f8c8d' }
    );
    emptyText.setOrigin(0.5);
    emptyText.setName('emptyText');
    container.add(emptyText);

    // Save info container (hidden when empty)
    const infoContainer = this.scene.add.container(-20, 0);
    infoContainer.setName('infoContainer');
    infoContainer.setVisible(false);
    container.add(infoContainer);

    // Player name
    const nameText = this.scene.add.text(0, -25, '', {
      fontSize: '20px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    nameText.setName('nameText');
    infoContainer.add(nameText);

    // Date/location
    const dateText = this.scene.add.text(0, 0, '', {
      fontSize: '14px',
      color: '#bdc3c7',
    });
    dateText.setName('dateText');
    infoContainer.add(dateText);

    // Playtime/last saved
    const timeText = this.scene.add.text(0, 20, '', {
      fontSize: '12px',
      color: '#95a5a6',
    });
    timeText.setName('timeText');
    infoContainer.add(timeText);

    // Slot buttons container (right side)
    const buttonsContainer = this.scene.add.container(this.PANEL_WIDTH / 2 - 100, 0);
    buttonsContainer.setName('buttonsContainer');
    container.add(buttonsContainer);

    // Hover effects
    bg.on('pointerover', () => {
      bg.setFillStyle(0x34495e);
    });

    bg.on('pointerout', () => {
      bg.setFillStyle(0x2c3e50);
    });

    bg.on('pointerdown', () => {
      this.onSlotClick(slotNumber);
    });

    return container;
  }

  /**
   * Create action buttons at bottom
   */
  private createActionButtons(): void {
    const buttonY = this.PANEL_HEIGHT / 2 - 50;
    const buttonWidth = 120;
    const buttonHeight = 40;

    // Close button
    const closeBtn = this.createButton(
      this.PANEL_WIDTH / 2 - buttonWidth / 2 - 20,
      buttonY,
      buttonWidth,
      buttonHeight,
      'Close',
      0xe74c3c,
      () => this.onClose()
    );
    this.container.add(closeBtn);
    this.actionButtons.push(closeBtn);

    // New Game button (only in load mode)
    if (this.mode === SaveMenuMode.LOAD) {
      const newGameBtn = this.createButton(
        -this.PANEL_WIDTH / 2 + buttonWidth / 2 + 20,
        buttonY,
        buttonWidth,
        buttonHeight,
        'New Game',
        0x27ae60,
        () => this.onNewGame()
      );
      this.container.add(newGameBtn);
      this.actionButtons.push(newGameBtn);
    }

    // Import button
    const importBtn = this.createButton(
      0,
      buttonY,
      buttonWidth,
      buttonHeight,
      'Import',
      0x3498db,
      () => this.onImport()
    );
    this.container.add(importBtn);
    this.actionButtons.push(importBtn);
  }

  /**
   * Create a button
   */
  private createButton(
    x: number,
    y: number,
    width: number,
    height: number,
    text: string,
    color: number,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const container = this.scene.add.container(x, y);

    const bg = this.scene.add.rectangle(0, 0, width, height, color);
    bg.setStrokeStyle(2, Phaser.Display.Color.IntegerToColor(color).darken(20).color);
    bg.setInteractive({ useHandCursor: true });
    container.add(bg);

    const label = this.scene.add.text(0, 0, text, {
      fontSize: '16px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    label.setOrigin(0.5);
    container.add(label);

    bg.on('pointerover', () => {
      bg.setFillStyle(Phaser.Display.Color.IntegerToColor(color).darken(10).color);
    });

    bg.on('pointerout', () => {
      bg.setFillStyle(color);
    });

    bg.on('pointerdown', onClick);

    return container;
  }

  /**
   * Update slot display with save data
   */
  private updateSlotDisplay(slotIndex: number, saveData: SaveSlotMeta | null): void {
    const container = this.slotContainers[slotIndex];
    if (!container) return;

    const emptyText = container.getByName('emptyText') as Phaser.GameObjects.Text;
    const infoContainer = container.getByName('infoContainer') as Phaser.GameObjects.Container;
    const buttonsContainer = container.getByName('buttonsContainer') as Phaser.GameObjects.Container;

    // Clear existing buttons
    buttonsContainer.removeAll(true);

    if (saveData) {
      // Show save info
      emptyText.setVisible(false);
      infoContainer.setVisible(true);

      // Update text
      const nameText = infoContainer.getByName('nameText') as Phaser.GameObjects.Text;
      const dateText = infoContainer.getByName('dateText') as Phaser.GameObjects.Text;
      const timeText = infoContainer.getByName('timeText') as Phaser.GameObjects.Text;

      nameText.setText(saveData.playerName);
      dateText.setText(`${saveData.season} ${saveData.day}, Year ${saveData.year} - ${saveData.location}`);
      timeText.setText(
        `Playtime: ${this.saveService.formatPlaytime(saveData.playtime)} | ` +
        `Last saved: ${this.saveService.formatLastSaved(saveData.lastSaved)}`
      );

      // Add action buttons based on mode
      this.addSlotButtons(buttonsContainer, slotIndex + 1, true);
    } else {
      // Show empty slot
      emptyText.setVisible(true);
      infoContainer.setVisible(false);

      // Add action buttons for empty slot
      this.addSlotButtons(buttonsContainer, slotIndex + 1, false);
    }
  }

  /**
   * Add action buttons to a slot
   */
  private addSlotButtons(container: Phaser.GameObjects.Container, slotNumber: number, hasSave: boolean): void {
    const buttonWidth = 60;
    const buttonHeight = 30;
    let buttonX = 0;

    if (this.mode === SaveMenuMode.LOAD || this.mode === SaveMenuMode.MANAGE) {
      if (hasSave) {
        // Load button
        const loadBtn = this.createSmallButton(
          buttonX, -15,
          buttonWidth, buttonHeight,
          'Load',
          0x27ae60,
          () => this.onLoad(slotNumber)
        );
        container.add(loadBtn);
        buttonX += buttonWidth + 5;

        // Delete button
        const deleteBtn = this.createSmallButton(
          0, 20,
          buttonWidth, buttonHeight,
          'Delete',
          0xe74c3c,
          () => this.onDelete(slotNumber)
        );
        container.add(deleteBtn);

        // Export button
        const exportBtn = this.createSmallButton(
          buttonWidth + 5, 20,
          buttonWidth, buttonHeight,
          'Export',
          0x9b59b6,
          () => this.onExport(slotNumber)
        );
        container.add(exportBtn);
      }
    }

    if (this.mode === SaveMenuMode.SAVE || this.mode === SaveMenuMode.MANAGE) {
      // Save button (always available)
      const label = hasSave ? 'Overwrite' : 'Save';
      const saveBtn = this.createSmallButton(
        hasSave ? buttonWidth + 5 : 0,
        -15,
        buttonWidth + (hasSave ? 0 : 20),
        buttonHeight,
        label,
        0x3498db,
        () => this.onSave(slotNumber)
      );
      container.add(saveBtn);
    }
  }

  /**
   * Create a small button
   */
  private createSmallButton(
    x: number,
    y: number,
    width: number,
    height: number,
    text: string,
    color: number,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const container = this.scene.add.container(x, y);

    const bg = this.scene.add.rectangle(0, 0, width, height, color);
    bg.setStrokeStyle(1, Phaser.Display.Color.IntegerToColor(color).darken(20).color);
    bg.setInteractive({ useHandCursor: true });
    container.add(bg);

    const label = this.scene.add.text(0, 0, text, {
      fontSize: '12px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    label.setOrigin(0.5);
    container.add(label);

    bg.on('pointerover', () => {
      bg.setFillStyle(Phaser.Display.Color.IntegerToColor(color).darken(10).color);
    });

    bg.on('pointerout', () => {
      bg.setFillStyle(color);
    });

    bg.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event.stopPropagation();
      onClick();
    });

    return container;
  }

  /**
   * Refresh slot data from save system
   */
  public async refresh(): Promise<void> {
    this.isLoading = true;
    this.syncStatusText.setText('Loading...');

    try {
      this.slots = await this.saveSystem.getSaveSlots();

      for (let i = 0; i < 3; i++) {
        this.updateSlotDisplay(i, this.slots[i]);
      }

      // Update sync status
      const cloudAvailable = await this.saveService.isCloudAvailable();
      if (cloudAvailable) {
        this.syncStatusText.setText('\u2601 Cloud');
        this.syncStatusText.setColor('#2ecc71');
      } else {
        this.syncStatusText.setText('\u{1F4BE} Local Only');
        this.syncStatusText.setColor('#f39c12');
      }
    } catch (error) {
      console.error('Failed to load saves:', error);
      this.syncStatusText.setText('\u26A0 Error');
      this.syncStatusText.setColor('#e74c3c');
    }

    this.isLoading = false;
  }

  // =============================================================
  // EVENT HANDLERS
  // =============================================================

  /**
   * Handle slot click
   */
  private onSlotClick(_slot: number): void {
    // Clicking slot does nothing by default - buttons handle actions
  }

  /**
   * Handle load button
   */
  private async onLoad(slot: number): Promise<void> {
    if (this.isLoading) return;

    if (this.onLoadCallback) {
      this.onLoadCallback(slot);
    }
  }

  /**
   * Handle save button
   */
  private async onSave(slot: number): Promise<void> {
    if (this.isLoading) return;

    // Confirm if overwriting
    if (this.slots[slot - 1]) {
      const confirmed = await this.showConfirmDialog(
        'Overwrite Save?',
        `This will replace the existing save in Slot ${slot}.`
      );
      if (!confirmed) return;
    }

    if (this.onSaveCallback) {
      this.onSaveCallback(slot);
    }
  }

  /**
   * Handle delete button
   */
  private async onDelete(slot: number): Promise<void> {
    if (this.isLoading) return;

    const confirmed = await this.showConfirmDialog(
      'Delete Save?',
      `This will permanently delete the save in Slot ${slot}.`
    );

    if (confirmed) {
      await this.saveSystem.deleteSave(slot);
      await this.refresh();
    }
  }

  /**
   * Handle export button
   */
  private onExport(slot: number): void {
    this.saveSystem.exportSave(slot);
  }

  /**
   * Handle import button
   */
  private onImport(): void {
    // Create file input
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';

    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      // Ask which slot to import to
      const slot = await this.showSlotSelectionDialog();
      if (slot === -1) return;

      const result = await this.saveSystem.importSave(slot, file);
      if (result.success) {
        await this.refresh();
      } else {
        this.showErrorDialog('Import Failed', result.error || 'Unknown error');
      }
    };

    input.click();
  }

  /**
   * Handle new game button
   */
  private onNewGame(): void {
    if (this.onNewGameCallback) {
      this.onNewGameCallback();
    }
  }

  /**
   * Handle close button
   */
  private onClose(): void {
    this.hide();
    if (this.onCloseCallback) {
      this.onCloseCallback();
    }
  }

  // =============================================================
  // DIALOGS
  // =============================================================

  /**
   * Show confirmation dialog
   */
  private showConfirmDialog(title: string, message: string): Promise<boolean> {
    return new Promise((resolve) => {
      // Simple browser confirm for now
      // TODO: Replace with styled in-game dialog
      const result = window.confirm(`${title}\n\n${message}`);
      resolve(result);
    });
  }

  /**
   * Show slot selection dialog
   */
  private showSlotSelectionDialog(): Promise<number> {
    return new Promise((resolve) => {
      // Simple prompt for now
      const slotStr = window.prompt('Import to which slot? (1, 2, or 3)');
      const slot = parseInt(slotStr || '', 10);
      if (slot >= 1 && slot <= 3) {
        resolve(slot);
      } else {
        resolve(-1);
      }
    });
  }

  /**
   * Show error dialog
   */
  private showErrorDialog(title: string, message: string): void {
    window.alert(`${title}\n\n${message}`);
  }

  // =============================================================
  // PUBLIC METHODS
  // =============================================================

  /**
   * Show the menu
   */
  public async show(): Promise<void> {
    this.container.setVisible(true);
    this.container.setAlpha(0);

    // Fade in
    this.scene.tweens.add({
      targets: this.container,
      alpha: 1,
      duration: 200,
      ease: 'Quad.easeOut',
    });

    this.isVisible = true;

    // Refresh data
    await this.refresh();
  }

  /**
   * Hide the menu
   */
  public hide(): void {
    this.scene.tweens.add({
      targets: this.container,
      alpha: 0,
      duration: 200,
      ease: 'Quad.easeIn',
      onComplete: () => {
        this.container.setVisible(false);
      },
    });

    this.isVisible = false;
  }

  /**
   * Toggle visibility
   */
  public async toggle(): Promise<void> {
    if (this.isVisible) {
      this.hide();
    } else {
      await this.show();
    }
  }

  /**
   * Check if menu is visible
   */
  public isShowing(): boolean {
    return this.isVisible;
  }

  /**
   * Set menu mode
   */
  public setMode(mode: SaveMenuMode): void {
    this.mode = mode;
    this.titleText.setText(this.getTitleText());

    // Refresh buttons
    if (this.isVisible) {
      this.refresh();
    }
  }

  /**
   * Set callback for load action
   */
  public onLoad$(callback: (slot: number) => void): void {
    this.onLoadCallback = callback;
  }

  /**
   * Set callback for save action
   */
  public onSave$(callback: (slot: number) => void): void {
    this.onSaveCallback = callback;
  }

  /**
   * Set callback for new game action
   */
  public onNewGame$(callback: () => void): void {
    this.onNewGameCallback = callback;
  }

  /**
   * Set callback for close action
   */
  public onClose$(callback: () => void): void {
    this.onCloseCallback = callback;
  }

  /**
   * Clean up
   */
  public destroy(): void {
    // Destroy all slot containers
    this.slotContainers.forEach(c => c.destroy());
    this.slotContainers = [];

    // Destroy action buttons
    this.actionButtons.forEach(b => b.destroy());
    this.actionButtons = [];

    // Destroy main container
    this.container.destroy();
  }
}
