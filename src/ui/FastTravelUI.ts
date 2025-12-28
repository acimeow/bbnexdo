import Phaser from 'phaser';
import { MapManager } from '../systems/MapManager';
import { MapId, MAPS } from '../data/maps';

interface FastTravelDestination {
  mapId: MapId;
  displayName: string;
  unlocked: boolean;
  description?: string;
}

/**
 * FastTravelUI - Modal interface for fast travel system
 * Allows player to travel to any unlocked region from anywhere
 */
export class FastTravelUI {
  private scene: Phaser.Scene;
  private mapManager: MapManager;
  private isVisible: boolean;

  // UI elements
  private background!: Phaser.GameObjects.Rectangle;
  private panel!: Phaser.GameObjects.Rectangle;
  private titleText!: Phaser.GameObjects.Text;
  private subtitleText!: Phaser.GameObjects.Text;
  private closeButton!: Phaser.GameObjects.Rectangle;
  private closeButtonText!: Phaser.GameObjects.Text;
  private destinationButtons: Phaser.GameObjects.GameObject[];
  private allUIElements: Phaser.GameObjects.GameObject[];

  constructor(scene: Phaser.Scene, mapManager: MapManager) {
    this.scene = scene;
    this.mapManager = mapManager;
    this.isVisible = false;
    this.destinationButtons = [];
    this.allUIElements = [];

    this.createUI();
    this.hide();
  }

  /**
   * Create the main UI structure
   */
  private createUI(): void {
    const centerX = this.scene.cameras.main.width / 2;
    const centerY = this.scene.cameras.main.height / 2;

    // Background overlay
    this.background = this.scene.add.rectangle(
      centerX,
      centerY,
      this.scene.cameras.main.width,
      this.scene.cameras.main.height,
      0x000000,
      0.7
    );
    this.background.setDepth(1000);
    this.background.setScrollFactor(0);

    // Main panel (increased height to fit close button)
    const panelWidth = 500;
    const panelHeight = 600;
    this.panel = this.scene.add.rectangle(centerX, centerY, panelWidth, panelHeight, 0x2c3e50);
    this.panel.setStrokeStyle(4, 0x34495e);
    this.panel.setDepth(1001);
    this.panel.setScrollFactor(0);

    // Title
    this.titleText = this.scene.add.text(centerX, centerY - 220, 'Fast Travel', {
      fontSize: '28px',
      color: '#ecf0f1',
      fontStyle: 'bold',
    });
    this.titleText.setOrigin(0.5);
    this.titleText.setDepth(1002);
    this.titleText.setScrollFactor(0);

    // Subtitle
    this.subtitleText = this.scene.add.text(centerX, centerY - 185, 'Select a destination', {
      fontSize: '16px',
      color: '#95a5a6',
    });
    this.subtitleText.setOrigin(0.5);
    this.subtitleText.setDepth(1002);
    this.subtitleText.setScrollFactor(0);

    // Close button (positioned well below all destination buttons)
    this.closeButton = this.scene.add.rectangle(centerX, centerY + 280, 120, 40, 0xe74c3c);
    this.closeButton.setStrokeStyle(2, 0xc0392b);
    this.closeButton.setInteractive({ useHandCursor: true });
    this.closeButton.setDepth(1003);
    this.closeButton.setScrollFactor(0);

    this.closeButtonText = this.scene.add.text(centerX, centerY + 280, 'Close', {
      fontSize: '18px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    this.closeButtonText.setOrigin(0.5);
    this.closeButtonText.setDepth(1004);
    this.closeButtonText.setScrollFactor(0);

    // Button hover effects
    this.closeButton.on('pointerover', () => {
      this.closeButton.setFillStyle(0xc0392b);
    });
    this.closeButton.on('pointerout', () => {
      this.closeButton.setFillStyle(0xe74c3c);
    });
    this.closeButton.on('pointerdown', () => {
      this.hide();
    });

    // Track all UI elements for show/hide
    this.allUIElements.push(
      this.background,
      this.panel,
      this.titleText,
      this.subtitleText,
      this.closeButton,
      this.closeButtonText,
    );
  }

  /**
   * Create destination buttons dynamically
   */
  private createDestinationButtons(): void {
    // Clear existing buttons
    this.destinationButtons.forEach(btn => {
      btn.destroy();
      // Remove from tracking array
      const index = this.allUIElements.indexOf(btn);
      if (index > -1) {
        this.allUIElements.splice(index, 1);
      }
    });
    this.destinationButtons = [];

    const destinations = this.getDestinations();
    const centerX = this.scene.cameras.main.width / 2;
    const startY = this.scene.cameras.main.height / 2 - 140;
    const spacing = 70;

    destinations.forEach((dest, index) => {
      const y = startY + index * spacing;
      const buttonElements = this.createDestinationButton(dest, centerX, y);
      this.destinationButtons.push(...buttonElements);
      this.allUIElements.push(...buttonElements);
    });
  }

  /**
   * Create individual destination button (returns array of elements)
   */
  private createDestinationButton(dest: FastTravelDestination, centerX: number, y: number): Phaser.GameObjects.GameObject[] {
    const elements: Phaser.GameObjects.GameObject[] = [];

    const isLocked = !dest.unlocked;
    const bgColor = isLocked ? 0x7f8c8d : 0x3498db;
    const hoverColor = isLocked ? 0x7f8c8d : 0x2980b9;

    // Button background - positioned absolutely
    const bg = this.scene.add.rectangle(centerX, y, 400, 55, bgColor);
    bg.setStrokeStyle(2, 0xecf0f1);
    bg.setDepth(1002);
    bg.setScrollFactor(0);

    // Make all destinations interactive (even locked ones)
    bg.setInteractive({ useHandCursor: true });

    elements.push(bg);

    // Destination name - positioned absolutely
    const nameText = this.scene.add.text(centerX - 180, y - 10, dest.displayName, {
      fontSize: '20px',
      color: isLocked ? '#95a5a6' : '#ffffff',
      fontStyle: 'bold',
    });
    nameText.setDepth(1003);
    nameText.setScrollFactor(0);
    elements.push(nameText);

    // Status/description - positioned absolutely
    const descText = this.scene.add.text(centerX - 180, y + 10, isLocked ? 'Locked' : (dest.description || 'Available'), {
      fontSize: '14px',
      color: isLocked ? '#7f8c8d' : '#bdc3c7',
    });
    descText.setDepth(1003);
    descText.setScrollFactor(0);
    elements.push(descText);

    // Lock icon (for locked destinations)
    if (isLocked) {
      const lockIcon = this.scene.add.text(centerX + 165, y, '🔒', { fontSize: '24px' });
      lockIcon.setOrigin(0.5);
      lockIcon.setDepth(1003);
      lockIcon.setScrollFactor(0);
      elements.push(lockIcon);
    }

    // Hover effects (only for unlocked)
    if (!isLocked) {
      bg.on('pointerover', () => {
        bg.setFillStyle(hoverColor);
        // Scale effect on all elements
        elements.forEach(el => {
          this.scene.tweens.add({
            targets: el,
            scaleX: 1.05,
            scaleY: 1.05,
            duration: 100,
            ease: 'Quad.easeOut',
          });
        });
      });

      bg.on('pointerout', () => {
        bg.setFillStyle(bgColor);
        // Reset scale on all elements
        elements.forEach(el => {
          this.scene.tweens.add({
            targets: el,
            scaleX: 1,
            scaleY: 1,
            duration: 100,
            ease: 'Quad.easeOut',
          });
        });
      });
    }

    // Click handler for ALL destinations (locked and unlocked)
    bg.on('pointerdown', () => {
      console.log(`🎯 Destination button clicked: ${dest.displayName} (${dest.mapId}) - Locked: ${isLocked}`);
      this.selectDestination(dest.mapId);
    });

    return elements;
  }

  /**
   * Get available destinations
   */
  private getDestinations(): FastTravelDestination[] {
    const allMaps = Object.values(MAPS);
    const currentMapId = this.mapManager.getCurrentMapId();

    // List of main region maps (exclude interior maps)
    const mainRegions = [
      MapId.VILLAGE,
      MapId.NEXDO_CITY,
      MapId.SHELLY_ISLAND,
      MapId.MISTY_JUNGLE,
      MapId.SNOWMAN_KINGDOM,
      MapId.UNDERWATER_KINGDOM,
      MapId.MINE,
    ];

    return allMaps
      .filter(map => mainRegions.includes(map.id)) // Only main regions
      .filter(map => map.id !== currentMapId) // Can't fast travel to current map
      .map(map => {
        // Check if map is accessible via any connection with met requirements
        const isAccessible = this.mapManager.isMapAccessible(map.id);
        return {
          mapId: map.id,
          displayName: map.displayName,
          unlocked: isAccessible,
          description: isAccessible ? 'Click to travel' : 'Locked',
        };
      });
  }

  /**
   * Handle destination selection
   */
  private selectDestination(mapId: MapId): void {
    const mapData = this.mapManager.getMapData(mapId);
    if (!mapData) return;

    // Check if map is accessible via any connection with met requirements
    const isAccessible = this.mapManager.isMapAccessible(mapId);

    console.log(`🔍 Fast travel to ${mapData.displayName}: accessible=${isAccessible}`);

    if (!isAccessible) {
      console.log('❌ Fast travel blocked - requirements not met');
      // Map is locked - show lock UI with specific requirement
      const requirement = this.mapManager.getBestUnlockRequirement(mapId) || {
        type: 'always_unlocked' as any,
        description: `This region is not yet accessible. Explore and meet new friends to unlock it!`,
      };

      this.hide();
      this.scene.events.emit('showRegionLock', mapData.displayName, requirement);
      return;
    }

    // Show confirmation dialog
    this.showConfirmation(mapId);
  }

  /**
   * Show confirmation dialog
   */
  private showConfirmation(mapId: MapId): void {
    const mapData = this.mapManager.getMapData(mapId);
    if (!mapData) return;

    const centerX = this.scene.cameras.main.width / 2;
    const centerY = this.scene.cameras.main.height / 2;

    // Darker overlay
    const overlay = this.scene.add.rectangle(
      centerX,
      centerY,
      this.scene.cameras.main.width,
      this.scene.cameras.main.height,
      0x000000,
      0.5
    );
    overlay.setDepth(1100);
    overlay.setScrollFactor(0);

    // Confirmation panel
    const confirmPanel = this.scene.add.rectangle(centerX, centerY, 350, 200, 0x34495e);
    confirmPanel.setStrokeStyle(3, 0x2c3e50);
    confirmPanel.setDepth(1101);
    confirmPanel.setScrollFactor(0);

    // Text
    const confirmText = this.scene.add.text(centerX, centerY - 40, `Travel to ${mapData.displayName}?`, {
      fontSize: '20px',
      color: '#ecf0f1',
      fontStyle: 'bold',
      align: 'center',
    });
    confirmText.setOrigin(0.5);
    confirmText.setDepth(1102);
    confirmText.setScrollFactor(0);

    const costText = this.scene.add.text(centerX, centerY - 10, 'No energy cost', {
      fontSize: '14px',
      color: '#95a5a6',
    });
    costText.setOrigin(0.5);
    costText.setDepth(1102);
    costText.setScrollFactor(0);

    // Yes button
    const yesButton = this.scene.add.rectangle(centerX - 60, centerY + 50, 100, 40, 0x27ae60);
    yesButton.setStrokeStyle(2, 0x229954);
    yesButton.setInteractive({ useHandCursor: true });
    yesButton.setDepth(1103);
    yesButton.setScrollFactor(0);

    const yesText = this.scene.add.text(centerX - 60, centerY + 50, 'Yes', {
      fontSize: '18px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    yesText.setOrigin(0.5);
    yesText.setDepth(1104);
    yesText.setScrollFactor(0);

    // No button
    const noButton = this.scene.add.rectangle(centerX + 60, centerY + 50, 100, 40, 0xe74c3c);
    noButton.setStrokeStyle(2, 0xc0392b);
    noButton.setInteractive({ useHandCursor: true });
    noButton.setDepth(1103);
    noButton.setScrollFactor(0);

    const noText = this.scene.add.text(centerX + 60, centerY + 50, 'No', {
      fontSize: '18px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    noText.setOrigin(0.5);
    noText.setDepth(1104);
    noText.setScrollFactor(0);

    // Track confirmation elements for cleanup
    const confirmElements = [overlay, confirmPanel, confirmText, costText, yesButton, yesText, noButton, noText];

    // Cleanup function
    const cleanup = () => {
      confirmElements.forEach(element => element.destroy());
    };

    // Button handlers
    yesButton.on('pointerdown', () => {
      console.log(`✈️ Fast travel YES clicked for ${mapId}`);
      cleanup();
      this.hide();
      console.log(`📡 Emitting requestFastTravel event for ${mapId}`);
      this.scene.events.emit('requestFastTravel', mapId);
    });

    noButton.on('pointerdown', () => {
      cleanup();
    });

    // Hover effects
    yesButton.on('pointerover', () => yesButton.setFillStyle(0x229954));
    yesButton.on('pointerout', () => yesButton.setFillStyle(0x27ae60));
    noButton.on('pointerover', () => noButton.setFillStyle(0xc0392b));
    noButton.on('pointerout', () => noButton.setFillStyle(0xe74c3c));
  }

  /**
   * Show the fast travel UI
   */
  public show(): void {
    this.createDestinationButtons(); // Refresh based on unlocked status
    this.allUIElements.forEach(element => element.setVisible(true));
    this.isVisible = true;
  }

  /**
   * Hide the fast travel UI
   */
  public hide(): void {
    this.allUIElements.forEach(element => element.setVisible(false));
    this.isVisible = false;
  }

  /**
   * Toggle visibility
   */
  public toggle(): void {
    console.log('FastTravelUI.toggle() called, isVisible:', this.isVisible);
    if (this.isVisible) {
      this.hide();
    } else {
      this.show();
    }
    console.log('FastTravelUI.toggle() done, isVisible now:', this.isVisible);
  }

  /**
   * Check if UI is visible
   */
  public isShowing(): boolean {
    return this.isVisible;
  }

  /**
   * Clean up
   */
  public destroy(): void {
    this.allUIElements.forEach(element => element.destroy());
    this.allUIElements = [];
    this.destinationButtons = [];
  }
}
