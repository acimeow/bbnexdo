import Phaser from 'phaser';
import { GameConfig } from './config';
import { BootScene } from './scenes/BootScene';
import { PreloadScene } from './scenes/PreloadScene';
import { MenuScene } from './scenes/MenuScene';
import { GameScene } from './scenes/GameScene';
import { UIScene } from './scenes/UIScene';
import { MineScene } from './scenes/MineScene';
import { FlashbackScene } from './scenes/FlashbackScene';
import { EndingScene } from './scenes/EndingScene';
import { CreditsScene } from './scenes/CreditsScene';

// Add all scenes to the game configuration
const config: Phaser.Types.Core.GameConfig = {
  ...GameConfig,
  scene: [BootScene, PreloadScene, MenuScene, GameScene, UIScene, MineScene, FlashbackScene, EndingScene, CreditsScene],
};

// Initialize the game
window.addEventListener('load', () => {
  const game = new Phaser.Game(config);

  // Log game initialization
  console.warn('bbnexdo Chronicles initialized');
  console.warn('Game version: 1.0.0');
  console.warn('Phaser version:', Phaser.VERSION);

  // Handle window resize
  window.addEventListener('resize', () => {
    game.scale.refresh();
  });
});
