import Phaser from 'phaser';
import { UnlockRequirement } from '../data/regionConnections';

/**
 * RegionLockUI - Shows when player tries to enter a locked region
 * Displays unlock requirements and prevents access
 */
export class RegionLockUI {
  private scene: Phaser.Scene;
  private isVisible: boolean;
  private elements: Phaser.GameObjects.GameObject[];

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.isVisible = false;
    this.elements = [];
  }

  /**
   * Show the lock UI with requirement details
   */
  public show(regionName: string, requirement: UnlockRequirement): void {
    console.log('🔴 RegionLockUI.show() called!', regionName, requirement);

    if (this.isVisible) {
      console.log('Already visible, hiding first');
      this.hide();
    }

    const centerX = this.scene.cameras.main.width / 2;
    const centerY = this.scene.cameras.main.height / 2;

    console.log('Camera dimensions:', this.scene.cameras.main.width, this.scene.cameras.main.height);
    console.log('Center position:', centerX, centerY);

    // Dark background overlay (more opaque for better visibility)
    const background = this.scene.add.rectangle(
      centerX,
      centerY,
      this.scene.cameras.main.width,
      this.scene.cameras.main.height,
      0x000000,
      0.85
    );
    background.setDepth(2000);
    background.setScrollFactor(0);
    this.elements.push(background);

    // Beautiful gradient-style panel with glow effect
    const panelWidth = 500;
    const panelHeight = 320;

    // Outer glow
    const glow = this.scene.add.rectangle(centerX, centerY, panelWidth + 10, panelHeight + 10, 0xe74c3c, 0.3);
    glow.setDepth(2001);
    glow.setScrollFactor(0);
    this.elements.push(glow);

    // Main panel (darker, more dramatic)
    const panel = this.scene.add.rectangle(centerX, centerY, panelWidth, panelHeight, 0x1a1a2e);
    panel.setStrokeStyle(4, 0xe74c3c);
    panel.setDepth(2001);
    panel.setScrollFactor(0);
    this.elements.push(panel);

    // Inner border for depth
    const innerBorder = this.scene.add.rectangle(centerX, centerY, panelWidth - 20, panelHeight - 20, 0x1a1a2e, 0);
    innerBorder.setStrokeStyle(2, 0x95a5a6, 0.3);
    innerBorder.setDepth(2002);
    innerBorder.setScrollFactor(0);
    this.elements.push(innerBorder);

    // Animated lock icon (larger and more prominent)
    const lockIcon = this.scene.add.text(centerX, centerY - 90, '🔒', {
      fontSize: '72px',
    });
    lockIcon.setOrigin(0.5);
    lockIcon.setDepth(2003);
    lockIcon.setScrollFactor(0);
    this.elements.push(lockIcon);

    // Pulse animation for lock icon
    this.scene.tweens.add({
      targets: lockIcon,
      scale: 1.1,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Title with shadow effect
    const titleShadow = this.scene.add.text(centerX + 2, centerY - 12, `${regionName} is Locked`, {
      fontSize: '28px',
      color: '#000000',
      fontStyle: 'bold',
      align: 'center',
    });
    titleShadow.setOrigin(0.5);
    titleShadow.setDepth(2003);
    titleShadow.setScrollFactor(0);
    titleShadow.setAlpha(0.5);
    this.elements.push(titleShadow);

    const title = this.scene.add.text(centerX, centerY - 15, `${regionName} is Locked`, {
      fontSize: '28px',
      color: '#ff6b6b',
      fontStyle: 'bold',
      align: 'center',
    });
    title.setOrigin(0.5);
    title.setDepth(2003);
    title.setScrollFactor(0);
    this.elements.push(title);

    // Divider line
    const divider = this.scene.add.rectangle(centerX, centerY + 10, 400, 2, 0xe74c3c, 0.5);
    divider.setDepth(2003);
    divider.setScrollFactor(0);
    this.elements.push(divider);

    // Requirement text (larger, more readable)
    const reqText = this.scene.add.text(centerX, centerY + 50, requirement.description, {
      fontSize: '18px',
      color: '#ecf0f1',
      align: 'center',
      wordWrap: { width: 420 },
      lineSpacing: 8,
    });
    reqText.setOrigin(0.5);
    reqText.setDepth(2003);
    reqText.setScrollFactor(0);
    this.elements.push(reqText);

    // Stylish OK button with gradient effect
    const okButton = this.scene.add.rectangle(centerX, centerY + 120, 140, 50, 0xe74c3c);
    okButton.setStrokeStyle(3, 0xff6b6b);
    okButton.setInteractive({ useHandCursor: true });
    okButton.setDepth(2004);
    okButton.setScrollFactor(0);
    this.elements.push(okButton);

    const okText = this.scene.add.text(centerX, centerY + 120, 'OK', {
      fontSize: '22px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    okText.setOrigin(0.5);
    okText.setDepth(2005);
    okText.setScrollFactor(0);
    this.elements.push(okText);

    // Button interactions with smooth animations
    okButton.on('pointerover', () => {
      okButton.setFillStyle(0xff6b6b);
      this.scene.tweens.add({
        targets: okButton,
        scaleX: 1.05,
        scaleY: 1.05,
        duration: 100,
        ease: 'Quad.easeOut',
      });
    });

    okButton.on('pointerout', () => {
      okButton.setFillStyle(0xe74c3c);
      this.scene.tweens.add({
        targets: okButton,
        scaleX: 1,
        scaleY: 1,
        duration: 100,
        ease: 'Quad.easeOut',
      });
    });

    okButton.on('pointerdown', () => this.hide());

    // Also allow ESC or any key to close
    const closeHandler = () => {
      this.hide();
      this.scene.input.keyboard?.off('keydown', closeHandler);
    };
    this.scene.input.keyboard?.once('keydown', closeHandler);

    this.isVisible = true;

    console.log('✅ All UI elements created, total:', this.elements.length);

    // Fade in animation
    this.elements.forEach((element, index) => {
      element.setAlpha(0);
      console.log(`Element ${index}:`, element.type, 'depth:', element.depth);
      this.scene.tweens.add({
        targets: element,
        alpha: element === background ? 0.85 : 1,
        duration: 300,
        ease: 'Quad.easeOut',
      });
    });

    console.log('🔴 RegionLockUI is now visible!');
  }

  /**
   * Hide the lock UI
   */
  public hide(): void {
    this.elements.forEach(element => element.destroy());
    this.elements = [];
    this.isVisible = false;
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
    this.hide();
  }
}
