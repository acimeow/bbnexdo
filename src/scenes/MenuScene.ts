import Phaser from 'phaser';
import { GAME_SETTINGS } from '../config';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: GAME_SETTINGS.SCENE_KEYS.MENU });
  }

  create(): void {
    const { width, height } = this.cameras.main;

    // Add background
    this.add.image(width / 2, height / 2, GAME_SETTINGS.ASSET_KEYS.BACKGROUND);

    // Add logo
    const logo = this.add.image(width / 2, 150, GAME_SETTINGS.ASSET_KEYS.LOGO);
    logo.setScale(0.8);

    // Add title text
    const titleText = this.add.text(width / 2, 280, 'bbnexdo Chronicles', {
      fontSize: '48px',
      color: '#ffffff',
      fontStyle: 'bold',
      stroke: '#000000',
      strokeThickness: 4,
    });
    titleText.setOrigin(0.5);

    // Add subtitle
    const subtitleText = this.add.text(width / 2, 330, 'A Phaser 3 Adventure', {
      fontSize: '20px',
      color: '#cccccc',
    });
    subtitleText.setOrigin(0.5);

    // Create buttons
    this.createButton(width / 2, 400, 'New Game', () => this.startNewGame());
    this.createButton(width / 2, 470, 'Continue', () => this.continueGame());

    // Add version text
    const versionText = this.add.text(width - 10, height - 10, 'v1.0.0', {
      fontSize: '14px',
      color: '#666666',
    });
    versionText.setOrigin(1, 1);

    // Add particle effect
    this.addParticleEffect();
  }

  private createButton(x: number, y: number, text: string, callback: () => void): void {
    const button = this.add.image(x, y, GAME_SETTINGS.ASSET_KEYS.BUTTON);
    button.setInteractive({ useHandCursor: true });

    const buttonText = this.add.text(x, y, text, {
      fontSize: '24px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    buttonText.setOrigin(0.5);

    // Button hover effects
    button.on('pointerover', () => {
      button.setTint(0xaaaaaa);
      button.setScale(1.05);
      buttonText.setScale(1.05);
    });

    button.on('pointerout', () => {
      button.clearTint();
      button.setScale(1);
      buttonText.setScale(1);
    });

    button.on('pointerdown', () => {
      button.setTint(0x888888);
      button.setScale(0.95);
      buttonText.setScale(0.95);
    });

    button.on('pointerup', () => {
      button.clearTint();
      button.setScale(1.05);
      buttonText.setScale(1.05);
      callback();
    });
  }

  private startNewGame(): void {
    this.cameras.main.fadeOut(500, 0, 0, 0);
    this.time.delayedCall(500, () => {
      this.scene.start(GAME_SETTINGS.SCENE_KEYS.GAME);
    });
  }

  private continueGame(): void {
    // Check if save data exists
    const hasSaveData = this.checkSaveData();

    if (hasSaveData) {
      this.cameras.main.fadeOut(500, 0, 0, 0);
      this.time.delayedCall(500, () => {
        this.scene.start(GAME_SETTINGS.SCENE_KEYS.GAME);
      });
    } else {
      // Show message that no save data exists
      const { width, height } = this.cameras.main;
      const messageText = this.add.text(width / 2, height - 80, 'No save data found!', {
        fontSize: '18px',
        color: '#ff6b6b',
        fontStyle: 'bold',
      });
      messageText.setOrigin(0.5);

      // Fade out the message after 2 seconds
      this.tweens.add({
        targets: messageText,
        alpha: 0,
        duration: 1000,
        delay: 1000,
        onComplete: () => messageText.destroy(),
      });
    }
  }

  private checkSaveData(): boolean {
    // Check localStorage for save data
    const saveData = localStorage.getItem('bbnexdo-chronicles-save');
    return saveData !== null;
  }

  private addParticleEffect(): void {
    const { width } = this.cameras.main;

    // Create simple particle effect
    const particles = this.add.particles(0, 0, GAME_SETTINGS.ASSET_KEYS.LOGO, {
      x: { min: 0, max: width },
      y: { min: -50, max: -10 },
      lifespan: 4000,
      speedY: { min: 50, max: 100 },
      scale: { start: 0.01, end: 0 },
      alpha: { start: 0.6, end: 0 },
      frequency: 200,
      blendMode: 'ADD',
    });

    particles.setDepth(-1);
  }
}
