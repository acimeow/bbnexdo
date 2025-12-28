import Phaser from 'phaser';
import { AudioSystem, AudioSettings } from '../systems/AudioSystem';
import { SFXId } from '../data/audio';

/**
 * SettingsUI - Modal interface for game settings
 * Includes audio volume controls, mute toggle, and other options
 */
export class SettingsUI {
  private scene: Phaser.Scene;
  private audioSystem: AudioSystem;
  private isVisible: boolean = false;

  // UI elements
  private allUIElements: Phaser.GameObjects.GameObject[] = [];
  private background!: Phaser.GameObjects.Rectangle;
  private panel!: Phaser.GameObjects.Rectangle;
  private titleText!: Phaser.GameObjects.Text;

  // Sliders
  private masterSlider!: SliderComponent;
  private musicSlider!: SliderComponent;
  private sfxSlider!: SliderComponent;

  // Toggle buttons
  private muteButton!: ToggleButton;
  private footstepsToggle!: ToggleButton;
  private dialogueBlipsToggle!: ToggleButton;

  // Close button
  private closeButton!: Phaser.GameObjects.Rectangle;
  private closeButtonText!: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.audioSystem = AudioSystem.getInstance();

    this.createUI();
    this.hide();
  }

  /**
   * Create the settings UI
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
      0.8
    );
    this.background.setDepth(2000);
    this.background.setScrollFactor(0);
    this.allUIElements.push(this.background);

    // Main panel
    const panelWidth = 450;
    const panelHeight = 500;
    this.panel = this.scene.add.rectangle(centerX, centerY, panelWidth, panelHeight, 0x2c3e50);
    this.panel.setStrokeStyle(4, 0x34495e);
    this.panel.setDepth(2001);
    this.panel.setScrollFactor(0);
    this.allUIElements.push(this.panel);

    // Title
    this.titleText = this.scene.add.text(centerX, centerY - 210, 'Settings', {
      fontSize: '32px',
      color: '#ecf0f1',
      fontStyle: 'bold',
    });
    this.titleText.setOrigin(0.5);
    this.titleText.setDepth(2002);
    this.titleText.setScrollFactor(0);
    this.allUIElements.push(this.titleText);

    // Divider line
    const divider = this.scene.add.rectangle(centerX, centerY - 175, panelWidth - 40, 2, 0x34495e);
    divider.setDepth(2002);
    divider.setScrollFactor(0);
    this.allUIElements.push(divider);

    // Get current settings
    const settings = this.audioSystem.getSettings();

    // === AUDIO SECTION ===
    const sectionLabel = this.scene.add.text(centerX - 180, centerY - 155, 'Audio', {
      fontSize: '22px',
      color: '#3498db',
      fontStyle: 'bold',
    });
    sectionLabel.setDepth(2002);
    sectionLabel.setScrollFactor(0);
    this.allUIElements.push(sectionLabel);

    // Master Volume Slider
    this.masterSlider = new SliderComponent(
      this.scene,
      centerX,
      centerY - 110,
      'Master Volume',
      settings.masterVolume,
      (value) => {
        this.audioSystem.setMasterVolume(value);
        this.audioSystem.playSFX(SFXId.MENU_SELECT);
      }
    );
    this.allUIElements.push(...this.masterSlider.getElements());

    // Music Volume Slider
    this.musicSlider = new SliderComponent(
      this.scene,
      centerX,
      centerY - 50,
      'Music Volume',
      settings.musicVolume,
      (value) => {
        this.audioSystem.setMusicVolume(value);
      }
    );
    this.allUIElements.push(...this.musicSlider.getElements());

    // SFX Volume Slider
    this.sfxSlider = new SliderComponent(
      this.scene,
      centerX,
      centerY + 10,
      'SFX Volume',
      settings.sfxVolume,
      (value) => {
        this.audioSystem.setSFXVolume(value);
        this.audioSystem.playSFX(SFXId.MENU_SELECT);
      }
    );
    this.allUIElements.push(...this.sfxSlider.getElements());

    // Mute All Toggle
    this.muteButton = new ToggleButton(
      this.scene,
      centerX,
      centerY + 70,
      'Mute All',
      settings.isMuted,
      (enabled) => {
        if (enabled) {
          this.audioSystem.muteAll();
        } else {
          this.audioSystem.unmuteAll();
          this.audioSystem.playSFX(SFXId.MENU_CONFIRM);
        }
      }
    );
    this.allUIElements.push(...this.muteButton.getElements());

    // Divider
    const divider2 = this.scene.add.rectangle(centerX, centerY + 110, panelWidth - 40, 2, 0x34495e);
    divider2.setDepth(2002);
    divider2.setScrollFactor(0);
    this.allUIElements.push(divider2);

    // === OPTIONS SECTION ===
    const optionsLabel = this.scene.add.text(centerX - 180, centerY + 125, 'Options', {
      fontSize: '22px',
      color: '#3498db',
      fontStyle: 'bold',
    });
    optionsLabel.setDepth(2002);
    optionsLabel.setScrollFactor(0);
    this.allUIElements.push(optionsLabel);

    // Footsteps Toggle
    this.footstepsToggle = new ToggleButton(
      this.scene,
      centerX,
      centerY + 160,
      'Footstep Sounds',
      settings.enableFootsteps,
      (enabled) => {
        this.audioSystem.setFootstepsEnabled(enabled);
        this.audioSystem.playSFX(SFXId.MENU_SELECT);
      }
    );
    this.allUIElements.push(...this.footstepsToggle.getElements());

    // Dialogue Blips Toggle
    this.dialogueBlipsToggle = new ToggleButton(
      this.scene,
      centerX,
      centerY + 200,
      'Dialogue Blips',
      settings.enableDialogueBlips,
      (enabled) => {
        this.audioSystem.setDialogueBlipsEnabled(enabled);
        this.audioSystem.playSFX(SFXId.MENU_SELECT);
      }
    );
    this.allUIElements.push(...this.dialogueBlipsToggle.getElements());

    // Close Button
    this.closeButton = this.scene.add.rectangle(centerX, centerY + 260, 140, 45, 0xe74c3c);
    this.closeButton.setStrokeStyle(2, 0xc0392b);
    this.closeButton.setInteractive({ useHandCursor: true });
    this.closeButton.setDepth(2003);
    this.closeButton.setScrollFactor(0);
    this.allUIElements.push(this.closeButton);

    this.closeButtonText = this.scene.add.text(centerX, centerY + 260, 'Close', {
      fontSize: '20px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    this.closeButtonText.setOrigin(0.5);
    this.closeButtonText.setDepth(2004);
    this.closeButtonText.setScrollFactor(0);
    this.allUIElements.push(this.closeButtonText);

    // Close button hover effects
    this.closeButton.on('pointerover', () => {
      this.closeButton.setFillStyle(0xc0392b);
      this.audioSystem.playSFX(SFXId.MENU_HOVER);
    });
    this.closeButton.on('pointerout', () => {
      this.closeButton.setFillStyle(0xe74c3c);
    });
    this.closeButton.on('pointerdown', () => {
      this.audioSystem.playSFX(SFXId.MENU_CLOSE);
      this.hide();
    });

    // ESC key to close
    this.scene.input.keyboard!.on('keydown-ESC', () => {
      if (this.isVisible) {
        this.audioSystem.playSFX(SFXId.MENU_CLOSE);
        this.hide();
      }
    });
  }

  /**
   * Show the settings UI
   */
  public show(): void {
    // Refresh settings values
    const settings = this.audioSystem.getSettings();
    this.masterSlider.setValue(settings.masterVolume);
    this.musicSlider.setValue(settings.musicVolume);
    this.sfxSlider.setValue(settings.sfxVolume);
    this.muteButton.setEnabled(settings.isMuted);
    this.footstepsToggle.setEnabled(settings.enableFootsteps);
    this.dialogueBlipsToggle.setEnabled(settings.enableDialogueBlips);

    this.allUIElements.forEach(el => el.setVisible(true));
    this.isVisible = true;

    this.audioSystem.playSFX(SFXId.MENU_OPEN);
  }

  /**
   * Hide the settings UI
   */
  public hide(): void {
    this.allUIElements.forEach(el => el.setVisible(false));
    this.isVisible = false;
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
   * Check if visible
   */
  public isShowing(): boolean {
    return this.isVisible;
  }

  /**
   * Clean up
   */
  public destroy(): void {
    this.allUIElements.forEach(el => el.destroy());
    this.allUIElements = [];
  }
}

// ============================================================
// Slider Component
// ============================================================
class SliderComponent {
  private scene: Phaser.Scene;
  private elements: Phaser.GameObjects.GameObject[] = [];
  private value: number;
  private onChange: (value: number) => void;

  private track!: Phaser.GameObjects.Rectangle;
  private fill!: Phaser.GameObjects.Rectangle;
  private handle!: Phaser.GameObjects.Rectangle;
  private valueText!: Phaser.GameObjects.Text;
  private label!: Phaser.GameObjects.Text;

  private readonly trackWidth = 200;
  private readonly trackHeight = 12;
  private readonly handleSize = 24;
  private isDragging = false;
  private x: number;
  private y: number;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    labelText: string,
    initialValue: number,
    onChange: (value: number) => void
  ) {
    this.scene = scene;
    this.x = x;
    this.y = y;
    this.value = initialValue;
    this.onChange = onChange;

    this.createSlider(labelText);
  }

  private createSlider(labelText: string): void {
    const trackX = this.x + 30;
    const labelX = this.x - 180;

    // Label
    this.label = this.scene.add.text(labelX, this.y, labelText, {
      fontSize: '16px',
      color: '#ecf0f1',
    });
    this.label.setOrigin(0, 0.5);
    this.label.setDepth(2002);
    this.label.setScrollFactor(0);
    this.elements.push(this.label);

    // Track background
    this.track = this.scene.add.rectangle(
      trackX,
      this.y,
      this.trackWidth,
      this.trackHeight,
      0x1a1a2e
    );
    this.track.setStrokeStyle(1, 0x34495e);
    this.track.setDepth(2002);
    this.track.setScrollFactor(0);
    this.track.setInteractive({ useHandCursor: true });
    this.elements.push(this.track);

    // Fill bar
    this.fill = this.scene.add.rectangle(
      trackX - this.trackWidth / 2 + (this.value * this.trackWidth) / 2,
      this.y,
      this.value * this.trackWidth,
      this.trackHeight - 2,
      0x3498db
    );
    this.fill.setOrigin(0, 0.5);
    this.fill.setDepth(2003);
    this.fill.setScrollFactor(0);
    this.fill.setX(trackX - this.trackWidth / 2 + 1);
    this.elements.push(this.fill);

    // Handle
    const handleX = trackX - this.trackWidth / 2 + this.value * this.trackWidth;
    this.handle = this.scene.add.rectangle(
      handleX,
      this.y,
      this.handleSize,
      this.handleSize,
      0xecf0f1
    );
    this.handle.setStrokeStyle(2, 0x3498db);
    this.handle.setDepth(2004);
    this.handle.setScrollFactor(0);
    this.handle.setInteractive({ useHandCursor: true, draggable: true });
    this.elements.push(this.handle);

    // Value text
    this.valueText = this.scene.add.text(trackX + this.trackWidth / 2 + 30, this.y, `${Math.round(this.value * 100)}%`, {
      fontSize: '14px',
      color: '#95a5a6',
    });
    this.valueText.setOrigin(0, 0.5);
    this.valueText.setDepth(2002);
    this.valueText.setScrollFactor(0);
    this.elements.push(this.valueText);

    // Drag handling
    this.scene.input.on('drag', (_pointer: Phaser.Input.Pointer, gameObject: Phaser.GameObjects.GameObject, dragX: number) => {
      if (gameObject === this.handle) {
        const minX = trackX - this.trackWidth / 2;
        const maxX = trackX + this.trackWidth / 2;
        const clampedX = Math.max(minX, Math.min(maxX, dragX));

        this.handle.setX(clampedX);

        // Calculate value
        const newValue = (clampedX - minX) / this.trackWidth;
        this.value = newValue;

        // Update fill
        this.fill.setDisplaySize(newValue * this.trackWidth, this.trackHeight - 2);

        // Update text
        this.valueText.setText(`${Math.round(newValue * 100)}%`);
      }
    });

    this.scene.input.on('dragend', (_pointer: Phaser.Input.Pointer, gameObject: Phaser.GameObjects.GameObject) => {
      if (gameObject === this.handle) {
        this.onChange(this.value);
      }
    });

    // Click on track to set value
    this.track.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      const trackLeft = trackX - this.trackWidth / 2;
      const clickX = pointer.x;
      const newValue = Math.max(0, Math.min(1, (clickX - trackLeft) / this.trackWidth));

      this.setValue(newValue);
      this.onChange(this.value);
    });
  }

  public setValue(value: number): void {
    this.value = Math.max(0, Math.min(1, value));

    const trackX = this.x + 30;
    const trackLeft = trackX - this.trackWidth / 2;

    // Update handle position
    this.handle.setX(trackLeft + this.value * this.trackWidth);

    // Update fill
    this.fill.setDisplaySize(this.value * this.trackWidth, this.trackHeight - 2);

    // Update text
    this.valueText.setText(`${Math.round(this.value * 100)}%`);
  }

  public getValue(): number {
    return this.value;
  }

  public getElements(): Phaser.GameObjects.GameObject[] {
    return this.elements;
  }
}

// ============================================================
// Toggle Button Component
// ============================================================
class ToggleButton {
  private scene: Phaser.Scene;
  private elements: Phaser.GameObjects.GameObject[] = [];
  private enabled: boolean;
  private onChange: (enabled: boolean) => void;

  private toggle!: Phaser.GameObjects.Rectangle;
  private toggleKnob!: Phaser.GameObjects.Rectangle;
  private label!: Phaser.GameObjects.Text;
  private statusText!: Phaser.GameObjects.Text;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    labelText: string,
    initialValue: boolean,
    onChange: (enabled: boolean) => void
  ) {
    this.scene = scene;
    this.enabled = initialValue;
    this.onChange = onChange;

    this.createToggle(x, y, labelText);
  }

  private createToggle(x: number, y: number, labelText: string): void {
    const labelX = x - 180;
    const toggleX = x + 100;

    // Label
    this.label = this.scene.add.text(labelX, y, labelText, {
      fontSize: '16px',
      color: '#ecf0f1',
    });
    this.label.setOrigin(0, 0.5);
    this.label.setDepth(2002);
    this.label.setScrollFactor(0);
    this.elements.push(this.label);

    // Toggle track
    this.toggle = this.scene.add.rectangle(toggleX, y, 50, 26, this.enabled ? 0x27ae60 : 0x7f8c8d);
    this.toggle.setStrokeStyle(2, 0x34495e);
    this.toggle.setDepth(2002);
    this.toggle.setScrollFactor(0);
    this.toggle.setInteractive({ useHandCursor: true });
    this.elements.push(this.toggle);

    // Toggle knob
    const knobX = this.enabled ? toggleX + 12 : toggleX - 12;
    this.toggleKnob = this.scene.add.rectangle(knobX, y, 20, 20, 0xecf0f1);
    this.toggleKnob.setDepth(2003);
    this.toggleKnob.setScrollFactor(0);
    this.elements.push(this.toggleKnob);

    // Status text
    this.statusText = this.scene.add.text(toggleX + 45, y, this.enabled ? 'ON' : 'OFF', {
      fontSize: '14px',
      color: this.enabled ? '#27ae60' : '#95a5a6',
    });
    this.statusText.setOrigin(0, 0.5);
    this.statusText.setDepth(2002);
    this.statusText.setScrollFactor(0);
    this.elements.push(this.statusText);

    // Click to toggle
    this.toggle.on('pointerdown', () => {
      this.setEnabled(!this.enabled);
      this.onChange(this.enabled);
    });
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;

    // Update visuals
    this.toggle.setFillStyle(enabled ? 0x27ae60 : 0x7f8c8d);

    // Animate knob
    const toggleX = this.toggle.x;
    const targetX = enabled ? toggleX + 12 : toggleX - 12;

    this.scene.tweens.add({
      targets: this.toggleKnob,
      x: targetX,
      duration: 100,
      ease: 'Quad.easeOut',
    });

    // Update status text
    this.statusText.setText(enabled ? 'ON' : 'OFF');
    this.statusText.setColor(enabled ? '#27ae60' : '#95a5a6');
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public getElements(): Phaser.GameObjects.GameObject[] {
    return this.elements;
  }
}
