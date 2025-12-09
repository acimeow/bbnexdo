import Phaser from 'phaser';
import { GAME_SETTINGS } from '../config';

export class BootScene extends Phaser.Scene {
  private loadingBar!: Phaser.GameObjects.Graphics;
  private progressBar!: Phaser.GameObjects.Graphics;

  constructor() {
    super({ key: GAME_SETTINGS.SCENE_KEYS.BOOT });
  }

  preload(): void {
    this.createLoadingBar();
    this.setupLoadingEvents();
  }

  create(): void {
    // Transition to PreloadScene after a short delay
    this.time.delayedCall(500, () => {
      this.scene.start(GAME_SETTINGS.SCENE_KEYS.PRELOAD);
    });
  }

  private createLoadingBar(): void {
    const { width, height } = this.cameras.main;
    const barWidth = 400;
    const barHeight = 30;
    const barX = width / 2 - barWidth / 2;
    const barY = height / 2 - barHeight / 2;

    // Create title text
    const titleText = this.add.text(width / 2, height / 2 - 80, 'bbnexdo Chronicles', {
      fontSize: '48px',
      color: '#ffffff',
      fontStyle: 'bold',
    });
    titleText.setOrigin(0.5);

    // Create loading text
    const loadingText = this.add.text(width / 2, barY - 30, 'Loading...', {
      fontSize: '20px',
      color: '#ffffff',
    });
    loadingText.setOrigin(0.5);

    // Create progress bar background
    this.loadingBar = this.add.graphics();
    this.loadingBar.fillStyle(0x222222, 0.8);
    this.loadingBar.fillRect(barX, barY, barWidth, barHeight);

    // Create progress bar border
    this.loadingBar.lineStyle(3, 0xffffff, 1);
    this.loadingBar.strokeRect(barX, barY, barWidth, barHeight);

    // Create progress bar fill
    this.progressBar = this.add.graphics();
  }

  private setupLoadingEvents(): void {
    this.load.on('progress', (value: number) => {
      const { width, height } = this.cameras.main;
      const barWidth = 400;
      const barHeight = 30;
      const barX = width / 2 - barWidth / 2;
      const barY = height / 2 - barHeight / 2;

      this.progressBar.clear();
      this.progressBar.fillStyle(0x00ff00, 1);
      this.progressBar.fillRect(barX + 5, barY + 5, (barWidth - 10) * value, barHeight - 10);
    });

    this.load.on('complete', () => {
      this.progressBar.destroy();
      this.loadingBar.destroy();
    });
  }
}
