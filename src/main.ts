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
import { LoginPage } from './auth/LoginPage';
import { isSupabaseConfigured } from './auth/supabase';

let game: Phaser.Game | null = null;

function initializeGame(): void {
  if (game) {
    console.log('Game already initialized');
    return;
  }

  // Add all scenes to the game configuration
  const config: Phaser.Types.Core.GameConfig = {
    ...GameConfig,
    scene: [BootScene, PreloadScene, MenuScene, GameScene, UIScene, MineScene, FlashbackScene, EndingScene, CreditsScene],
  };

  // Initialize the game
  game = new Phaser.Game(config);

  // Log game initialization
  console.log('bbnexdo Chronicles initialized');
  console.log('Game version: 1.0.0');
  console.log('Phaser version:', Phaser.VERSION);

  // Handle window resize
  window.addEventListener('resize', () => {
    game?.scale.refresh();
  });
}

// Initialize the application
window.addEventListener('load', async () => {
  // Check if Supabase is configured
  if (!isSupabaseConfigured()) {
    console.log('Supabase not configured - starting game directly');
    // Show game container and start game
    const gameContainer = document.getElementById('game-container');
    const loginContainer = document.getElementById('login-container');
    if (gameContainer) gameContainer.classList.add('active');
    if (loginContainer) loginContainer.classList.add('hidden');
    initializeGame();
    return;
  }

  // Initialize login page
  const loginPage = new LoginPage();

  // Set callback for when auth succeeds
  loginPage.setOnAuthSuccess(() => {
    initializeGame();
  });

  // Check for existing session
  const hasSession = await loginPage.checkExistingSession();

  if (!hasSession) {
    // Show login page
    loginPage.show();
  }
});
