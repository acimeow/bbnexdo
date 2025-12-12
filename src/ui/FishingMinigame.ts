import Phaser from 'phaser';
import { FishData, FishRarity } from '../data/fish';

/**
 * Fishing minigame configuration
 */
export interface FishingMinigameConfig {
  barHeight: number;           // Height of the fishing bar
  barWidth: number;            // Width of the fishing bar
  catchZoneHeight: number;     // Height of the catch zone
  fishIconSize: number;        // Size of fish icon
  progressFillRate: number;    // How fast progress fills when fish in zone
  progressDrainRate: number;   // How fast progress drains when fish out
  escapeFillRate: number;      // How fast escape bar fills when fish out
  escapeDrainRate: number;     // How fast escape drains when fish in zone
  catchZoneSpeed: number;      // How fast catch zone moves
  catchZoneGravity: number;    // Gravity pulling catch zone down
}

const DEFAULT_CONFIG: FishingMinigameConfig = {
  barHeight: 300,
  barWidth: 40,
  catchZoneHeight: 60,
  fishIconSize: 24,
  progressFillRate: 0.8,
  progressDrainRate: 0.3,
  escapeFillRate: 0.5,
  escapeDrainRate: 0.2,
  catchZoneSpeed: 8,
  catchZoneGravity: 0.3,
};

/**
 * Fish movement patterns based on difficulty
 */
enum FishBehavior {
  CALM = 'calm',           // Smooth, predictable
  NORMAL = 'normal',       // Some erratic movement
  ERRATIC = 'erratic',     // Very unpredictable
  LEGENDARY = 'legendary', // Extremely challenging
}

/**
 * FishingMinigame - The fishing minigame UI overlay
 */
export class FishingMinigame {
  private scene: Phaser.Scene;
  private config: FishingMinigameConfig;
  private container: Phaser.GameObjects.Container;
  private isActive: boolean = false;

  // UI Elements
  private background!: Phaser.GameObjects.Rectangle;
  private barBackground!: Phaser.GameObjects.Rectangle;
  private barBorder!: Phaser.GameObjects.Rectangle;
  private catchZone!: Phaser.GameObjects.Rectangle;
  private fishIcon!: Phaser.GameObjects.Sprite;
  private progressBarBg!: Phaser.GameObjects.Rectangle;
  private progressBarFill!: Phaser.GameObjects.Rectangle;
  private escapeBarBg!: Phaser.GameObjects.Rectangle;
  private escapeBarFill!: Phaser.GameObjects.Rectangle;
  private fishNameText!: Phaser.GameObjects.Text;
  private instructionText!: Phaser.GameObjects.Text;

  // Game state
  private currentFish: FishData | null = null;
  private fishY: number = 0;
  private fishVelocity: number = 0;
  private catchZoneY: number = 0;
  private catchZoneVelocity: number = 0;
  private progress: number = 0;
  private escape: number = 0;
  private difficulty: number = 1;
  private fishBehavior: FishBehavior = FishBehavior.CALM;

  // Input
  private isHoldingAction: boolean = false;
  private actionKey?: Phaser.Input.Keyboard.Key;

  // Callbacks
  private onComplete?: (success: boolean, performance: number) => void;

  constructor(scene: Phaser.Scene, config: Partial<FishingMinigameConfig> = {}) {
    this.scene = scene;
    this.config = { ...DEFAULT_CONFIG, ...config };

    // Create container
    this.container = scene.add.container(0, 0);
    this.container.setDepth(2000);
    this.container.setVisible(false);

    // Build UI
    this.createUI();

    // Set up input
    this.setupInput();
  }

  /**
   * Create all UI elements
   */
  private createUI(): void {
    const centerX = this.scene.cameras.main.width / 2;
    const centerY = this.scene.cameras.main.height / 2;

    // Semi-transparent background
    this.background = this.scene.add.rectangle(
      centerX,
      centerY,
      this.scene.cameras.main.width,
      this.scene.cameras.main.height,
      0x000000,
      0.7
    );
    this.background.setScrollFactor(0);
    this.container.add(this.background);

    // Main fishing bar background
    this.barBackground = this.scene.add.rectangle(
      centerX,
      centerY,
      this.config.barWidth,
      this.config.barHeight,
      0x1a3a5c
    );
    this.barBackground.setScrollFactor(0);
    this.container.add(this.barBackground);

    // Bar border
    this.barBorder = this.scene.add.rectangle(
      centerX,
      centerY,
      this.config.barWidth + 4,
      this.config.barHeight + 4,
      0x4a8fcc
    );
    this.barBorder.setScrollFactor(0);
    this.barBorder.setStrokeStyle(2, 0x6ab4f2);
    this.container.add(this.barBorder);

    // Move bar to front
    this.container.bringToTop(this.barBackground);

    // Catch zone (player-controlled)
    this.catchZone = this.scene.add.rectangle(
      centerX,
      centerY,
      this.config.barWidth - 4,
      this.config.catchZoneHeight,
      0x4ade80,
      0.8
    );
    this.catchZone.setScrollFactor(0);
    this.catchZone.setStrokeStyle(2, 0x22c55e);
    this.container.add(this.catchZone);

    // Fish icon
    this.fishIcon = this.scene.add.sprite(centerX, centerY, 'fish_icon');
    this.fishIcon.setScrollFactor(0);
    this.fishIcon.setDisplaySize(this.config.fishIconSize, this.config.fishIconSize);
    this.container.add(this.fishIcon);

    // Progress bar (catch success)
    const progressBarX = centerX + 60;
    this.progressBarBg = this.scene.add.rectangle(
      progressBarX,
      centerY,
      20,
      this.config.barHeight,
      0x1f2937
    );
    this.progressBarBg.setScrollFactor(0);
    this.progressBarBg.setStrokeStyle(2, 0x374151);
    this.container.add(this.progressBarBg);

    this.progressBarFill = this.scene.add.rectangle(
      progressBarX,
      centerY + this.config.barHeight / 2,
      16,
      0,
      0x22c55e
    );
    this.progressBarFill.setScrollFactor(0);
    this.progressBarFill.setOrigin(0.5, 1);
    this.container.add(this.progressBarFill);

    // Escape bar (fish escaping)
    const escapeBarX = centerX - 60;
    this.escapeBarBg = this.scene.add.rectangle(
      escapeBarX,
      centerY,
      20,
      this.config.barHeight,
      0x1f2937
    );
    this.escapeBarBg.setScrollFactor(0);
    this.escapeBarBg.setStrokeStyle(2, 0x374151);
    this.container.add(this.escapeBarBg);

    this.escapeBarFill = this.scene.add.rectangle(
      escapeBarX,
      centerY + this.config.barHeight / 2,
      16,
      0,
      0xef4444
    );
    this.escapeBarFill.setScrollFactor(0);
    this.escapeBarFill.setOrigin(0.5, 1);
    this.container.add(this.escapeBarFill);

    // Fish name text
    this.fishNameText = this.scene.add.text(centerX, centerY - this.config.barHeight / 2 - 40, '', {
      fontSize: '24px',
      fontStyle: 'bold',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 3,
    });
    this.fishNameText.setScrollFactor(0);
    this.fishNameText.setOrigin(0.5);
    this.container.add(this.fishNameText);

    // Instructions
    this.instructionText = this.scene.add.text(
      centerX,
      centerY + this.config.barHeight / 2 + 30,
      'Hold SPACE or CLICK to raise the green bar',
      {
        fontSize: '16px',
        color: '#ffffff',
        stroke: '#000000',
        strokeThickness: 2,
      }
    );
    this.instructionText.setScrollFactor(0);
    this.instructionText.setOrigin(0.5);
    this.container.add(this.instructionText);
  }

  /**
   * Set up input handling
   */
  private setupInput(): void {
    // Keyboard
    this.actionKey = this.scene.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

    // Mouse/touch
    this.scene.input.on('pointerdown', () => {
      if (this.isActive) {
        this.isHoldingAction = true;
      }
    });

    this.scene.input.on('pointerup', () => {
      this.isHoldingAction = false;
    });
  }

  /**
   * Start the minigame for a specific fish
   */
  public start(fish: FishData, onComplete: (success: boolean, performance: number) => void): void {
    this.currentFish = fish;
    this.onComplete = onComplete;
    this.isActive = true;

    // Set difficulty and behavior
    this.difficulty = fish.difficulty;
    this.fishBehavior = this.getBehaviorFromDifficulty(fish.difficulty, fish.rarity);

    // Adjust catch zone size based on difficulty
    const zoneHeight = Math.max(30, this.config.catchZoneHeight - (fish.difficulty - 1) * 5);
    this.catchZone.setSize(this.config.barWidth - 4, zoneHeight);

    // Reset state
    this.fishY = 0;
    this.fishVelocity = 0;
    this.catchZoneY = 0;
    this.catchZoneVelocity = 0;
    this.progress = 0;
    this.escape = 0;

    // Update fish name
    this.fishNameText.setText(fish.name);

    // Set fish icon tint based on rarity
    this.setFishTint(fish.rarity);

    // Show container
    this.container.setVisible(true);

    // Start update loop
    this.scene.events.on('update', this.update, this);
  }

  /**
   * Get behavior pattern from difficulty
   */
  private getBehaviorFromDifficulty(difficulty: number, rarity: FishRarity): FishBehavior {
    if (rarity === FishRarity.LEGENDARY) return FishBehavior.LEGENDARY;
    if (difficulty >= 7) return FishBehavior.ERRATIC;
    if (difficulty >= 4) return FishBehavior.NORMAL;
    return FishBehavior.CALM;
  }

  /**
   * Set fish icon tint based on rarity
   */
  private setFishTint(rarity: FishRarity): void {
    switch (rarity) {
      case FishRarity.LEGENDARY:
        this.fishIcon.setTint(0xffd700); // Gold
        break;
      case FishRarity.RARE:
        this.fishIcon.setTint(0x9333ea); // Purple
        break;
      case FishRarity.UNCOMMON:
        this.fishIcon.setTint(0x3b82f6); // Blue
        break;
      default:
        this.fishIcon.clearTint();
    }
  }

  /**
   * Main update loop
   */
  private update(): void {
    if (!this.isActive) return;

    // Check input
    this.isHoldingAction = this.isHoldingAction || (this.actionKey?.isDown ?? false);

    // Update catch zone
    this.updateCatchZone();

    // Update fish position
    this.updateFishPosition();

    // Check if fish is in catch zone
    const fishInZone = this.isFishInCatchZone();

    // Update progress/escape bars
    this.updateBars(fishInZone);

    // Update visuals
    this.updateVisuals();

    // Check win/lose conditions
    this.checkGameEnd();

    // Reset holding state for next frame (for keyboard)
    if (this.actionKey && !this.actionKey.isDown && !this.scene.input.activePointer.isDown) {
      this.isHoldingAction = false;
    }
  }

  /**
   * Update catch zone position
   */
  private updateCatchZone(): void {
    // Apply gravity
    this.catchZoneVelocity += this.config.catchZoneGravity;

    // If holding action, move up
    if (this.isHoldingAction) {
      this.catchZoneVelocity -= this.config.catchZoneSpeed * 0.3;
    }

    // Apply velocity
    this.catchZoneY += this.catchZoneVelocity;

    // Clamp to bar bounds
    const halfBarHeight = this.config.barHeight / 2;
    const halfZoneHeight = this.catchZone.height / 2;
    const maxY = halfBarHeight - halfZoneHeight;

    this.catchZoneY = Phaser.Math.Clamp(this.catchZoneY, -maxY, maxY);

    // Bounce off edges
    if (Math.abs(this.catchZoneY) >= maxY) {
      this.catchZoneVelocity *= -0.3;
    }

    // Dampen velocity
    this.catchZoneVelocity *= 0.95;
  }

  /**
   * Update fish position based on behavior
   */
  private updateFishPosition(): void {
    const halfBarHeight = this.config.barHeight / 2;
    const halfFishSize = this.config.fishIconSize / 2;
    const maxY = halfBarHeight - halfFishSize;

    // Fish movement depends on behavior
    switch (this.fishBehavior) {
      case FishBehavior.CALM:
        this.updateCalmFish(maxY);
        break;
      case FishBehavior.NORMAL:
        this.updateNormalFish(maxY);
        break;
      case FishBehavior.ERRATIC:
        this.updateErraticFish(maxY);
        break;
      case FishBehavior.LEGENDARY:
        this.updateLegendaryFish(maxY);
        break;
    }

    // Clamp position
    this.fishY = Phaser.Math.Clamp(this.fishY, -maxY, maxY);

    // Bounce off edges
    if (Math.abs(this.fishY) >= maxY * 0.95) {
      this.fishVelocity *= -0.8;
    }
  }

  /**
   * Calm fish - smooth, predictable sinusoidal movement
   */
  private updateCalmFish(maxY: number): void {
    // Slow sine wave movement
    const time = this.scene.time.now / 1000;
    const targetY = Math.sin(time * 1.5) * maxY * 0.7;

    this.fishVelocity += (targetY - this.fishY) * 0.02;
    this.fishVelocity *= 0.98;
    this.fishY += this.fishVelocity;
  }

  /**
   * Normal fish - some random direction changes
   */
  private updateNormalFish(maxY: number): void {
    // Occasional direction changes
    if (Math.random() < 0.02) {
      this.fishVelocity += (Math.random() - 0.5) * 4;
    }

    // Tendency to move toward center
    this.fishVelocity += -this.fishY * 0.001;

    // Apply velocity
    this.fishVelocity *= 0.97;
    this.fishY += this.fishVelocity;
  }

  /**
   * Erratic fish - very unpredictable
   */
  private updateErraticFish(maxY: number): void {
    // Frequent direction changes
    if (Math.random() < 0.05) {
      this.fishVelocity = (Math.random() - 0.5) * 8;
    }

    // Random acceleration
    this.fishVelocity += (Math.random() - 0.5) * 0.5;

    // Less tendency to center
    this.fishVelocity += -this.fishY * 0.0005;

    this.fishVelocity *= 0.95;
    this.fishY += this.fishVelocity;
  }

  /**
   * Legendary fish - extremely challenging
   */
  private updateLegendaryFish(maxY: number): void {
    // Very frequent, dramatic direction changes
    if (Math.random() < 0.08) {
      this.fishVelocity = (Math.random() - 0.5) * 12;
    }

    // Sometimes dart to extreme positions
    if (Math.random() < 0.01) {
      const targetY = (Math.random() - 0.5) * maxY * 1.8;
      this.fishVelocity = (targetY - this.fishY) * 0.2;
    }

    this.fishVelocity *= 0.92;
    this.fishY += this.fishVelocity;
  }

  /**
   * Check if fish is within catch zone
   */
  private isFishInCatchZone(): boolean {
    const zoneTop = this.catchZoneY - this.catchZone.height / 2;
    const zoneBottom = this.catchZoneY + this.catchZone.height / 2;
    const fishTop = this.fishY - this.config.fishIconSize / 2;
    const fishBottom = this.fishY + this.config.fishIconSize / 2;

    return fishBottom >= zoneTop && fishTop <= zoneBottom;
  }

  /**
   * Update progress and escape bars
   */
  private updateBars(fishInZone: boolean): void {
    // Adjust rates based on difficulty
    const difficultyModifier = 1 + (this.difficulty - 1) * 0.1;

    if (fishInZone) {
      // Fish in zone - progress increases, escape decreases
      this.progress += this.config.progressFillRate / difficultyModifier;
      this.escape -= this.config.escapeDrainRate;
    } else {
      // Fish out of zone - escape increases, progress decreases
      this.progress -= this.config.progressDrainRate;
      this.escape += this.config.escapeFillRate * difficultyModifier;
    }

    // Clamp values
    this.progress = Phaser.Math.Clamp(this.progress, 0, 100);
    this.escape = Phaser.Math.Clamp(this.escape, 0, 100);
  }

  /**
   * Update visual elements
   */
  private updateVisuals(): void {
    const centerX = this.scene.cameras.main.width / 2;
    const centerY = this.scene.cameras.main.height / 2;

    // Update catch zone position
    this.catchZone.setY(centerY + this.catchZoneY);

    // Update fish position
    this.fishIcon.setY(centerY + this.fishY);

    // Update progress bar
    const progressHeight = (this.progress / 100) * this.config.barHeight;
    this.progressBarFill.setSize(16, progressHeight);

    // Update escape bar
    const escapeHeight = (this.escape / 100) * this.config.barHeight;
    this.escapeBarFill.setSize(16, escapeHeight);

    // Flash catch zone when fish is in it
    const fishInZone = this.isFishInCatchZone();
    if (fishInZone) {
      this.catchZone.setFillStyle(0x22c55e, 0.9);
    } else {
      this.catchZone.setFillStyle(0x4ade80, 0.7);
    }
  }

  /**
   * Check for win/lose conditions
   */
  private checkGameEnd(): void {
    if (this.progress >= 100) {
      // Win!
      this.endMinigame(true);
    } else if (this.escape >= 100) {
      // Fish escaped!
      this.endMinigame(false);
    }
  }

  /**
   * End the minigame
   */
  private endMinigame(success: boolean): void {
    this.isActive = false;

    // Remove update listener
    this.scene.events.off('update', this.update, this);

    // Calculate performance (0-1)
    // Based on how much progress vs escape, and how fast
    const performance = success ? Math.max(0.5, 1 - this.escape / 100) : 0;

    // Hide UI with animation
    this.scene.tweens.add({
      targets: this.container,
      alpha: 0,
      duration: 300,
      onComplete: () => {
        this.container.setVisible(false);
        this.container.setAlpha(1);

        // Call completion callback
        if (this.onComplete) {
          this.onComplete(success, performance);
        }
      },
    });
  }

  /**
   * Force close the minigame (e.g., player disconnected)
   */
  public forceClose(): void {
    if (this.isActive) {
      this.isActive = false;
      this.scene.events.off('update', this.update, this);
      this.container.setVisible(false);

      if (this.onComplete) {
        this.onComplete(false, 0);
      }
    }
  }

  /**
   * Check if minigame is active
   */
  public isMinigameActive(): boolean {
    return this.isActive;
  }

  /**
   * Destroy the minigame UI
   */
  public destroy(): void {
    this.forceClose();
    this.container.destroy();
  }
}
