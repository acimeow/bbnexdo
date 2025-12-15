import Phaser from 'phaser';

export const GameConfig: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: 800,
  height: 600,
  backgroundColor: '#000000',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 0 },
      debug: false,
    },
  },
  render: {
    pixelArt: false,
    antialias: true,
  },
};

export const GAME_SETTINGS = {
  CANVAS_WIDTH: 800,
  CANVAS_HEIGHT: 600,
  SCENE_KEYS: {
    BOOT: 'BootScene',
    PRELOAD: 'PreloadScene',
    MENU: 'MenuScene',
    GAME: 'GameScene',
    UI: 'UIScene',
    MINE: 'MineScene',
    FLASHBACK: 'FlashbackScene',
    ENDING: 'EndingScene',
    CREDITS: 'CreditsScene',
  },
  ASSET_KEYS: {
    LOGO: 'logo',
    PLAYER: 'player',
    BACKGROUND: 'background',
    BUTTON: 'button',
    TILESET: 'tileset',
    TILEMAP: 'test-map',
    GRASS_TILE: 'grass-tile',
    FENCE_TILE: 'fence-tile',
  },
  MAP: {
    TILE_SIZE: 32,
    WIDTH: 20,
    HEIGHT: 20,
    SPAWN_X: 10,
    SPAWN_Y: 10,
  },
};
