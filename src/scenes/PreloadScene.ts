import Phaser from 'phaser';
import { GAME_SETTINGS } from '../config';

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super({ key: GAME_SETTINGS.SCENE_KEYS.PRELOAD });
  }

  preload(): void {
    const { width, height } = this.cameras.main;

    // Create loading text
    const loadingText = this.add.text(width / 2, height / 2 - 50, 'Loading Assets...', {
      fontSize: '24px',
      color: '#ffffff',
    });
    loadingText.setOrigin(0.5);

    // Create progress bar
    const progressBar = this.add.graphics();
    const progressBox = this.add.graphics();
    progressBox.fillStyle(0x222222, 0.8);
    progressBox.fillRect(width / 2 - 160, height / 2, 320, 50);

    // Create percentage text
    const percentText = this.add.text(width / 2, height / 2 + 25, '0%', {
      fontSize: '18px',
      color: '#ffffff',
    });
    percentText.setOrigin(0.5);

    // Create asset text
    const assetText = this.add.text(width / 2, height / 2 + 65, '', {
      fontSize: '14px',
      color: '#ffffff',
    });
    assetText.setOrigin(0.5);

    // Update progress bar
    this.load.on('progress', (value: number) => {
      percentText.setText(`${Math.floor(value * 100)}%`);
      progressBar.clear();
      progressBar.fillStyle(0x00ff00, 1);
      progressBar.fillRect(width / 2 - 150, height / 2 + 10, 300 * value, 30);
    });

    this.load.on('fileprogress', (file: Phaser.Loader.File) => {
      assetText.setText(`Loading: ${file.key}`);
    });

    this.load.on('complete', () => {
      progressBar.destroy();
      progressBox.destroy();
      loadingText.destroy();
      percentText.destroy();
      assetText.destroy();
    });

    // Load game assets
    this.loadAssets();
  }

  create(): void {
    // Create placeholder textures programmatically
    this.createPlaceholderTextures();

    // Transition to MenuScene
    this.time.delayedCall(500, () => {
      this.scene.start(GAME_SETTINGS.SCENE_KEYS.MENU);
    });
  }

  private loadAssets(): void {
    // In a real game, you would load actual assets here:
    // this.load.image('logo', 'assets/sprites/logo.png');
    // this.load.image('player', 'assets/sprites/player.png');
    // this.load.audio('bgm', 'assets/audio/background.mp3');

    // Load tilemap (we'll create the tileset programmatically)
    // this.load.tilemapTiledJSON(GAME_SETTINGS.ASSET_KEYS.TILEMAP, 'assets/tilemaps/test-map.json');

    // For now, we'll create placeholder graphics in the create method
  }

  private createPlaceholderTextures(): void {
    // Create logo placeholder
    const logoGraphics = this.add.graphics();
    logoGraphics.fillStyle(0x4a90e2, 1);
    logoGraphics.fillRoundedRect(0, 0, 200, 200, 10);
    logoGraphics.fillStyle(0xffffff, 1);
    logoGraphics.fillCircle(100, 100, 40);
    logoGraphics.generateTexture(GAME_SETTINGS.ASSET_KEYS.LOGO, 200, 200);
    logoGraphics.destroy();

    // Create player placeholder (32x48 blue rectangle)
    const playerGraphics = this.add.graphics();
    playerGraphics.fillStyle(0x4169e1, 1); // Royal blue
    playerGraphics.fillRect(0, 0, 32, 48);
    playerGraphics.fillStyle(0xffffff, 1);
    playerGraphics.fillCircle(16, 16, 6); // Face
    playerGraphics.generateTexture(GAME_SETTINGS.ASSET_KEYS.PLAYER, 32, 48);
    playerGraphics.destroy();

    // Create button placeholder
    const buttonGraphics = this.add.graphics();
    buttonGraphics.fillStyle(0x4ecdc4, 1);
    buttonGraphics.fillRoundedRect(0, 0, 200, 50, 5);
    buttonGraphics.lineStyle(2, 0xffffff, 1);
    buttonGraphics.strokeRoundedRect(0, 0, 200, 50, 5);
    buttonGraphics.generateTexture(GAME_SETTINGS.ASSET_KEYS.BUTTON, 200, 50);
    buttonGraphics.destroy();

    // Create background placeholder
    const bgGraphics = this.add.graphics();
    bgGraphics.fillGradientStyle(0x1a1a2e, 0x1a1a2e, 0x16213e, 0x16213e, 1);
    bgGraphics.fillRect(0, 0, 800, 600);
    bgGraphics.generateTexture(GAME_SETTINGS.ASSET_KEYS.BACKGROUND, 800, 600);
    bgGraphics.destroy();

    // Create tileset texture (64x32 containing grass and fence tiles)
    const tilesetGraphics = this.add.graphics();

    // Grass tile (32x32 green) - First tile
    tilesetGraphics.fillStyle(0x228b22, 1); // Forest green
    tilesetGraphics.fillRect(0, 0, 32, 32);
    tilesetGraphics.fillStyle(0x32cd32, 0.3); // Lighter green overlay
    tilesetGraphics.fillRect(4, 4, 8, 8);
    tilesetGraphics.fillRect(12, 20, 6, 6);
    tilesetGraphics.fillRect(22, 10, 7, 7);

    // Fence tile (32x32 brown) - Second tile
    tilesetGraphics.fillStyle(0x8b4513, 1); // Saddle brown
    tilesetGraphics.fillRect(32, 0, 32, 32);
    tilesetGraphics.fillStyle(0x654321, 1); // Darker brown for details
    tilesetGraphics.fillRect(36, 4, 4, 24);
    tilesetGraphics.fillRect(44, 4, 4, 24);
    tilesetGraphics.fillRect(52, 4, 4, 24);
    tilesetGraphics.fillRect(36, 12, 24, 3);
    tilesetGraphics.fillRect(36, 20, 24, 3);

    tilesetGraphics.generateTexture(GAME_SETTINGS.ASSET_KEYS.TILESET, 64, 32);
    tilesetGraphics.destroy();

    // Create individual tile textures for reference
    const grassGraphics = this.add.graphics();
    grassGraphics.fillStyle(0x228b22, 1);
    grassGraphics.fillRect(0, 0, 32, 32);
    grassGraphics.fillStyle(0x32cd32, 0.3);
    grassGraphics.fillRect(4, 4, 8, 8);
    grassGraphics.fillRect(12, 20, 6, 6);
    grassGraphics.fillRect(22, 10, 7, 7);
    grassGraphics.generateTexture(GAME_SETTINGS.ASSET_KEYS.GRASS_TILE, 32, 32);
    grassGraphics.destroy();

    const fenceGraphics = this.add.graphics();
    fenceGraphics.fillStyle(0x8b4513, 1);
    fenceGraphics.fillRect(0, 0, 32, 32);
    fenceGraphics.fillStyle(0x654321, 1);
    fenceGraphics.fillRect(4, 4, 4, 24);
    fenceGraphics.fillRect(12, 4, 4, 24);
    fenceGraphics.fillRect(20, 4, 4, 24);
    fenceGraphics.fillRect(4, 12, 24, 3);
    fenceGraphics.fillRect(4, 20, 24, 3);
    fenceGraphics.generateTexture(GAME_SETTINGS.ASSET_KEYS.FENCE_TILE, 32, 32);
    fenceGraphics.destroy();

    // Create tool icons (16x16)
    this.createToolIcons();

    // Create farm tile textures
    this.createFarmTileTextures();

    // Create crop sprites
    this.createCropSprites();

    // Create shipping bin sprite
    this.createShippingBinSprite();
  }

  private createToolIcons(): void {
    // Hoe icon (brown with blade shape)
    const hoeGraphics = this.add.graphics();
    hoeGraphics.fillStyle(0x8b4513, 1); // Brown handle
    hoeGraphics.fillRect(6, 0, 3, 14);
    hoeGraphics.fillStyle(0x696969, 1); // Gray blade
    hoeGraphics.fillRect(2, 12, 11, 4);
    hoeGraphics.generateTexture('icon_hoe', 16, 16);
    hoeGraphics.destroy();

    // Watering Can icon (blue with spout)
    const wateringCanGraphics = this.add.graphics();
    wateringCanGraphics.fillStyle(0x4682b4, 1); // Steel blue
    wateringCanGraphics.fillRect(4, 6, 8, 6); // Body
    wateringCanGraphics.fillRect(2, 8, 2, 3); // Spout
    wateringCanGraphics.fillRect(10, 4, 2, 4); // Handle
    wateringCanGraphics.fillStyle(0x87ceeb, 1); // Light blue
    wateringCanGraphics.fillRect(5, 7, 2, 2); // Highlight
    wateringCanGraphics.generateTexture('icon_watering_can', 16, 16);
    wateringCanGraphics.destroy();

    // Scythe icon (silver curved blade)
    const scytheGraphics = this.add.graphics();
    scytheGraphics.fillStyle(0x8b4513, 1); // Brown handle
    scytheGraphics.fillRect(10, 2, 2, 12);
    scytheGraphics.fillStyle(0xc0c0c0, 1); // Silver blade
    scytheGraphics.fillRect(2, 2, 9, 2);
    scytheGraphics.fillRect(2, 4, 7, 2);
    scytheGraphics.fillRect(2, 6, 5, 2);
    scytheGraphics.generateTexture('icon_scythe', 16, 16);
    scytheGraphics.destroy();

    // Axe icon (brown handle with gray blade)
    const axeGraphics = this.add.graphics();
    axeGraphics.fillStyle(0x8b4513, 1); // Brown handle
    axeGraphics.fillRect(7, 4, 2, 10);
    axeGraphics.fillStyle(0x696969, 1); // Gray blade
    axeGraphics.fillRect(3, 2, 10, 4);
    axeGraphics.fillStyle(0x808080, 1); // Lighter gray edge
    axeGraphics.fillRect(3, 3, 10, 2);
    axeGraphics.generateTexture('icon_axe', 16, 16);
    axeGraphics.destroy();

    // Pickaxe icon (brown handle with pointed gray head)
    const pickaxeGraphics = this.add.graphics();
    pickaxeGraphics.fillStyle(0x8b4513, 1); // Brown handle
    pickaxeGraphics.fillRect(7, 6, 2, 8);
    pickaxeGraphics.fillStyle(0x696969, 1); // Gray head
    pickaxeGraphics.fillRect(2, 4, 12, 3);
    pickaxeGraphics.fillStyle(0x808080, 1); // Lighter gray points
    pickaxeGraphics.fillRect(1, 5, 2, 1); // Left point
    pickaxeGraphics.fillRect(13, 5, 2, 1); // Right point
    pickaxeGraphics.generateTexture('icon_pickaxe', 16, 16);
    pickaxeGraphics.destroy();

    // Fishing Rod icon (brown rod with line)
    const fishingRodGraphics = this.add.graphics();
    fishingRodGraphics.fillStyle(0x8b4513, 1); // Brown rod
    fishingRodGraphics.fillRect(2, 2, 2, 12);
    fishingRodGraphics.fillRect(4, 4, 2, 10);
    fishingRodGraphics.lineStyle(1, 0x333333, 1); // Dark gray line
    fishingRodGraphics.strokeRect(5, 13, 7, 1);
    fishingRodGraphics.fillStyle(0xffd700, 1); // Gold hook
    fishingRodGraphics.fillRect(11, 13, 2, 2);
    fishingRodGraphics.generateTexture('icon_fishing_rod', 16, 16);
    fishingRodGraphics.destroy();
  }

  private createFarmTileTextures(): void {
    // Normal farmland (lighter brown with texture)
    const normalTileGraphics = this.add.graphics();
    normalTileGraphics.fillStyle(0xa0826d, 1); // Light brown
    normalTileGraphics.fillRect(0, 0, 32, 32);
    normalTileGraphics.fillStyle(0x8b6f47, 0.3); // Darker brown texture
    normalTileGraphics.fillRect(2, 2, 6, 6);
    normalTileGraphics.fillRect(10, 8, 8, 4);
    normalTileGraphics.fillRect(20, 15, 9, 7);
    normalTileGraphics.fillRect(5, 20, 5, 8);
    normalTileGraphics.generateTexture('tile_normal', 32, 32);
    normalTileGraphics.destroy();

    // Tilled soil (medium brown with horizontal rows)
    const tilledTileGraphics = this.add.graphics();
    tilledTileGraphics.fillStyle(0x8b6f47, 1); // Medium brown
    tilledTileGraphics.fillRect(0, 0, 32, 32);
    tilledTileGraphics.fillStyle(0x6d5638, 1); // Dark brown for rows
    for (let y = 4; y < 32; y += 6) {
      tilledTileGraphics.fillRect(0, y, 32, 2);
    }
    tilledTileGraphics.generateTexture('tile_tilled', 32, 32);
    tilledTileGraphics.destroy();

    // Watered soil (dark brown with horizontal rows)
    const wateredTileGraphics = this.add.graphics();
    wateredTileGraphics.fillStyle(0x4a3c28, 1); // Dark brown
    wateredTileGraphics.fillRect(0, 0, 32, 32);
    wateredTileGraphics.fillStyle(0x2d2416, 1); // Very dark brown for rows
    for (let y = 4; y < 32; y += 6) {
      wateredTileGraphics.fillRect(0, y, 32, 2);
    }
    wateredTileGraphics.generateTexture('tile_watered', 32, 32);
    wateredTileGraphics.destroy();
  }

  private createCropSprites(): void {
    // Crop colors for different types
    const cropColors = {
      parsnip: 0xf5deb3, // Wheat color
      potato: 0xd2691e, // Brown
      cauliflower: 0xf0f0f0, // White
      melon: 0x90ee90, // Light green
      tomato: 0xff6347, // Tomato red
      blueberry: 0x4169e1, // Royal blue
      pumpkin: 0xff8c00, // Dark orange
      corn: 0xffd700, // Gold
    };

    // Create sprites for each crop type
    Object.entries(cropColors).forEach(([cropName, color]) => {
      // Stage 0: Seed (small brown dot)
      const seedGraphics = this.add.graphics();
      seedGraphics.fillStyle(0x8b4513, 1);
      seedGraphics.fillCircle(16, 16, 3);
      seedGraphics.generateTexture(`crop_${cropName}_stage0`, 32, 32);
      seedGraphics.destroy();

      // Stage 1: Sprout (small green stem)
      const sproutGraphics = this.add.graphics();
      sproutGraphics.fillStyle(0x228b22, 1);
      sproutGraphics.fillRect(14, 18, 4, 8);
      sproutGraphics.fillStyle(0x32cd32, 1);
      sproutGraphics.fillCircle(16, 18, 3);
      sproutGraphics.generateTexture(`crop_${cropName}_stage1`, 32, 32);
      sproutGraphics.destroy();

      // Stage 2: Growing (medium plant with leaves)
      const growingGraphics = this.add.graphics();
      growingGraphics.fillStyle(0x228b22, 1);
      growingGraphics.fillRect(14, 14, 4, 12);
      growingGraphics.fillStyle(0x32cd32, 1);
      growingGraphics.fillEllipse(10, 16, 6, 8);
      growingGraphics.fillEllipse(22, 16, 6, 8);
      growingGraphics.generateTexture(`crop_${cropName}_stage2`, 32, 32);
      growingGraphics.destroy();

      // Stage 3: Mature (larger plant with crop color showing)
      const matureGraphics = this.add.graphics();
      matureGraphics.fillStyle(0x228b22, 1);
      matureGraphics.fillRect(14, 12, 4, 14);
      matureGraphics.fillStyle(0x32cd32, 1);
      matureGraphics.fillEllipse(8, 14, 8, 10);
      matureGraphics.fillEllipse(24, 14, 8, 10);
      matureGraphics.fillStyle(color, 1);
      matureGraphics.fillCircle(16, 10, 4);
      matureGraphics.generateTexture(`crop_${cropName}_stage3`, 32, 32);
      matureGraphics.destroy();

      // Stage 4: Harvestable (full size with prominent crop)
      const harvestablGraphics = this.add.graphics();
      harvestablGraphics.fillStyle(0x228b22, 1);
      harvestablGraphics.fillRect(14, 10, 4, 16);
      harvestablGraphics.fillStyle(0x32cd32, 1);
      harvestablGraphics.fillEllipse(6, 16, 10, 12);
      harvestablGraphics.fillEllipse(26, 16, 10, 12);
      harvestablGraphics.fillStyle(color, 1);
      // Different shapes for different crops
      if (cropName === 'cauliflower' || cropName === 'pumpkin') {
        harvestablGraphics.fillCircle(16, 8, 8);
      } else if (cropName === 'corn') {
        harvestablGraphics.fillRect(12, 4, 8, 12);
      } else if (cropName === 'tomato' || cropName === 'blueberry') {
        harvestablGraphics.fillCircle(12, 8, 4);
        harvestablGraphics.fillCircle(20, 8, 4);
        harvestablGraphics.fillCircle(16, 12, 4);
      } else {
        harvestablGraphics.fillEllipse(16, 8, 10, 8);
      }
      harvestablGraphics.generateTexture(`crop_${cropName}_stage4`, 32, 32);
      harvestablGraphics.destroy();
    });
  }

  private createShippingBinSprite(): void {
    // Shipping bin (wooden crate) 32x32
    const binGraphics = this.add.graphics();

    // Wooden crate color
    binGraphics.fillStyle(0x8b6f47, 1); // Medium brown wood
    binGraphics.fillRect(4, 8, 24, 20); // Main box

    // Wood planks (darker lines)
    binGraphics.fillStyle(0x6d5638, 1); // Dark brown
    binGraphics.fillRect(4, 12, 24, 2);
    binGraphics.fillRect(4, 20, 24, 2);
    binGraphics.fillRect(10, 8, 2, 20); // Vertical slat
    binGraphics.fillRect(20, 8, 2, 20); // Vertical slat

    // Top edge (lighter)
    binGraphics.fillStyle(0xa0826d, 1); // Light brown
    binGraphics.fillRect(2, 6, 28, 2);
    binGraphics.fillRect(2, 6, 2, 4); // Left edge
    binGraphics.fillRect(28, 6, 2, 4); // Right edge

    // Shadow/depth
    binGraphics.fillStyle(0x4a3c28, 0.5);
    binGraphics.fillRect(6, 28, 20, 2);

    binGraphics.generateTexture('shipping_bin', 32, 32);
    binGraphics.destroy();
  }
}
