import Phaser from 'phaser';
import { GAME_SETTINGS } from '../config';
import { getAllMascotIds, getMascotColor } from '../data/schedules';
import { getMascotData, getAllMascots } from '../data/mascots';
import { getAllFragmentIds, getFragmentData, getFragmentHexColor, FragmentColor } from '../data/memoryFragments';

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

    // Create tileset texture (512x32 containing all region tiles)
    const tilesetGraphics = this.add.graphics();

    // Tile 0: Grass (32x32 green)
    tilesetGraphics.fillStyle(0x228b22, 1); // Forest green
    tilesetGraphics.fillRect(0, 0, 32, 32);
    tilesetGraphics.fillStyle(0x32cd32, 0.3); // Lighter green overlay
    tilesetGraphics.fillRect(4, 4, 8, 8);
    tilesetGraphics.fillRect(12, 20, 6, 6);
    tilesetGraphics.fillRect(22, 10, 7, 7);

    // Tile 1: Fence (32x32 brown)
    tilesetGraphics.fillStyle(0x8b4513, 1); // Saddle brown
    tilesetGraphics.fillRect(32, 0, 32, 32);
    tilesetGraphics.fillStyle(0x654321, 1); // Darker brown for details
    tilesetGraphics.fillRect(36, 4, 4, 24);
    tilesetGraphics.fillRect(44, 4, 4, 24);
    tilesetGraphics.fillRect(52, 4, 4, 24);
    tilesetGraphics.fillRect(36, 12, 24, 3);
    tilesetGraphics.fillRect(36, 20, 24, 3);

    // Tile 2: City Pavement (gray concrete)
    tilesetGraphics.fillStyle(0x808080, 1); // Gray
    tilesetGraphics.fillRect(64, 0, 32, 32);
    tilesetGraphics.fillStyle(0x696969, 0.3); // Darker gray lines
    tilesetGraphics.fillRect(64, 10, 32, 2);
    tilesetGraphics.fillRect(64, 20, 32, 2);
    tilesetGraphics.fillRect(78, 0, 2, 32);

    // Tile 3: City Building (dark gray/blue)
    tilesetGraphics.fillStyle(0x4a5568, 1); // Dark blue-gray
    tilesetGraphics.fillRect(96, 0, 32, 32);
    tilesetGraphics.fillStyle(0x87ceeb, 1); // Light blue windows
    tilesetGraphics.fillRect(100, 6, 6, 6);
    tilesetGraphics.fillRect(110, 6, 6, 6);
    tilesetGraphics.fillRect(120, 6, 6, 6);
    tilesetGraphics.fillRect(100, 18, 6, 6);
    tilesetGraphics.fillRect(110, 18, 6, 6);
    tilesetGraphics.fillRect(120, 18, 6, 6);

    // Tile 4: Sand (yellow/tan)
    tilesetGraphics.fillStyle(0xf4a460, 1); // Sandy brown
    tilesetGraphics.fillRect(128, 0, 32, 32);
    tilesetGraphics.fillStyle(0xdaa520, 0.2); // Darker sand spots
    tilesetGraphics.fillRect(130, 8, 4, 4);
    tilesetGraphics.fillRect(138, 15, 6, 5);
    tilesetGraphics.fillRect(148, 22, 5, 4);

    // Tile 5: Water (blue)
    tilesetGraphics.fillStyle(0x1e90ff, 1); // Dodger blue
    tilesetGraphics.fillRect(160, 0, 32, 32);
    tilesetGraphics.fillStyle(0x87ceeb, 0.3); // Light blue waves
    tilesetGraphics.fillRect(162, 8, 10, 3);
    tilesetGraphics.fillRect(175, 18, 12, 3);
    tilesetGraphics.fillRect(165, 25, 8, 2);

    // Tile 6: Palm Tree (green/brown trunk)
    tilesetGraphics.fillStyle(0x8b4513, 1); // Brown trunk
    tilesetGraphics.fillRect(208, 12, 6, 16);
    tilesetGraphics.fillStyle(0x228b22, 1); // Green leaves
    tilesetGraphics.fillRect(202, 4, 18, 14);
    tilesetGraphics.fillStyle(0x32cd32, 1); // Lighter green
    tilesetGraphics.fillRect(205, 7, 12, 8);

    // Tile 7: Jungle Foliage (dark green)
    tilesetGraphics.fillStyle(0x006400, 1); // Dark green
    tilesetGraphics.fillRect(224, 0, 32, 32);
    tilesetGraphics.fillStyle(0x228b22, 0.5); // Medium green overlay
    tilesetGraphics.fillRect(228, 4, 10, 12);
    tilesetGraphics.fillRect(238, 16, 12, 10);
    tilesetGraphics.fillRect(230, 22, 8, 8);

    // Tile 8: Stone Ruins (gray stone)
    tilesetGraphics.fillStyle(0x708090, 1); // Slate gray
    tilesetGraphics.fillRect(256, 0, 32, 32);
    tilesetGraphics.fillStyle(0x2f4f4f, 1); // Dark slate gray (cracks)
    tilesetGraphics.fillRect(260, 8, 24, 2);
    tilesetGraphics.fillRect(264, 18, 20, 2);
    tilesetGraphics.fillRect(270, 0, 2, 32);

    // Tile 9: Snow (white)
    tilesetGraphics.fillStyle(0xfffafa, 1); // Snow white
    tilesetGraphics.fillRect(288, 0, 32, 32);
    tilesetGraphics.fillStyle(0xe0e0e0, 0.3); // Light gray shadow
    tilesetGraphics.fillRect(292, 20, 8, 6);
    tilesetGraphics.fillRect(304, 10, 10, 8);
    tilesetGraphics.fillRect(296, 26, 6, 4);

    // Tile 10: Ice (light blue)
    tilesetGraphics.fillStyle(0xadd8e6, 1); // Light blue
    tilesetGraphics.fillRect(320, 0, 32, 32);
    tilesetGraphics.fillStyle(0xe0ffff, 1); // Light cyan (shine)
    tilesetGraphics.fillRect(324, 6, 12, 3);
    tilesetGraphics.fillRect(332, 16, 14, 4);
    tilesetGraphics.fillRect(326, 24, 10, 2);

    // Tile 11: Snow Tree (white/green)
    tilesetGraphics.fillStyle(0x8b4513, 1); // Brown trunk
    tilesetGraphics.fillRect(364, 14, 6, 14);
    tilesetGraphics.fillStyle(0x228b22, 1); // Green pine
    tilesetGraphics.fillRect(358, 6, 18, 16);
    tilesetGraphics.fillStyle(0xfffafa, 1); // White snow on top
    tilesetGraphics.fillRect(360, 4, 14, 8);

    // Tile 12: Coral (pink/red)
    tilesetGraphics.fillStyle(0xff69b4, 1); // Hot pink
    tilesetGraphics.fillRect(384, 0, 32, 32);
    tilesetGraphics.fillStyle(0xff1493, 1); // Deep pink branches
    tilesetGraphics.fillRect(388, 8, 4, 20);
    tilesetGraphics.fillRect(396, 6, 4, 22);
    tilesetGraphics.fillRect(404, 10, 4, 18);
    tilesetGraphics.fillRect(412, 12, 4, 16);

    // Tile 13: Seaweed (green)
    tilesetGraphics.fillStyle(0x2e8b57, 1); // Sea green
    tilesetGraphics.fillRect(416, 0, 32, 32);
    tilesetGraphics.fillStyle(0x3cb371, 1); // Medium sea green
    tilesetGraphics.fillRect(420, 6, 3, 22);
    tilesetGraphics.fillRect(428, 4, 3, 24);
    tilesetGraphics.fillRect(436, 8, 3, 20);

    // Tile 14: Underwater Sand (light tan)
    tilesetGraphics.fillStyle(0xf5deb3, 1); // Wheat
    tilesetGraphics.fillRect(448, 0, 32, 32);
    tilesetGraphics.fillStyle(0xdaa520, 0.2); // Goldenrod spots
    tilesetGraphics.fillRect(452, 10, 6, 5);
    tilesetGraphics.fillRect(462, 18, 8, 6);
    tilesetGraphics.fillRect(454, 24, 5, 4);

    // Tile 15: Wood Platform (brown planks)
    tilesetGraphics.fillStyle(0x8b6f47, 1); // Medium brown
    tilesetGraphics.fillRect(480, 0, 32, 32);
    tilesetGraphics.fillStyle(0x6d5638, 1); // Dark brown (gaps)
    tilesetGraphics.fillRect(480, 10, 32, 2);
    tilesetGraphics.fillRect(480, 20, 32, 2);
    tilesetGraphics.fillRect(494, 0, 2, 32);
    tilesetGraphics.fillRect(506, 0, 2, 32);

    tilesetGraphics.generateTexture(GAME_SETTINGS.ASSET_KEYS.TILESET, 512, 32);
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

    // Create mascot sprites
    this.createMascotSprites();

    // Create mascot portrait sprites
    this.createMascotPortraits();

    // Create heart sprites for friendship UI
    this.createHeartSprites();

    // Create fishing sprites
    this.createFishingSprites();

    // Create memory fragment sprites
    this.createMemoryFragmentSprites();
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

  private createMascotSprites(): void {
    // Create sprites for all mascots (32x48 colored rectangles with unique designs)
    const allMascots = getAllMascotIds();

    for (const mascotId of allMascots) {
      const mascotData = getMascotData(mascotId);
      const color = mascotData.color;
      const accentColor = mascotData.accentColor;
      const mascotGraphics = this.add.graphics();

      // Main body (colored rectangle)
      mascotGraphics.fillStyle(color, 1);
      mascotGraphics.fillRect(0, 0, 32, 48);

      // Face (white circle) - common to all
      mascotGraphics.fillStyle(0xffffff, 1);
      mascotGraphics.fillCircle(16, 16, 8);

      // Eyes (black dots) - common to all
      mascotGraphics.fillStyle(0x000000, 1);
      mascotGraphics.fillCircle(12, 14, 2);
      mascotGraphics.fillCircle(20, 14, 2);

      // Smile (black arc) - common to all
      mascotGraphics.lineStyle(2, 0x000000, 1);
      mascotGraphics.beginPath();
      mascotGraphics.arc(16, 16, 5, 0.2, Math.PI - 0.2, false);
      mascotGraphics.strokePath();

      // Special features per mascot
      switch (mascotId) {
        case 'catbbi':
          // Orange cat - accent color for ears/clothing
          mascotGraphics.fillStyle(accentColor, 1);
          mascotGraphics.fillTriangle(6, 2, 10, 2, 8, 8); // Left ear
          mascotGraphics.fillTriangle(22, 2, 26, 2, 24, 8); // Right ear
          mascotGraphics.fillRect(6, 24, 20, 10); // Shirt
          break;

        case 'dalring':
          // Brown otter - cream belly
          mascotGraphics.fillStyle(accentColor, 1);
          mascotGraphics.fillEllipse(16, 32, 14, 18); // Cream belly
          mascotGraphics.fillRect(6, 24, 20, 8); // Shirt
          break;

        case 'myngmyng':
          // Gray wolf - lighter gray accents
          mascotGraphics.fillStyle(accentColor, 1);
          mascotGraphics.fillRect(6, 24, 20, 10); // Lighter shirt
          mascotGraphics.fillTriangle(8, 4, 12, 4, 10, 10); // Left ear
          mascotGraphics.fillTriangle(20, 4, 24, 4, 22, 10); // Right ear
          break;

        case 'hantatpung':
          // Black cat with blue sunglasses
          mascotGraphics.fillStyle(accentColor, 1); // Blue sunglasses
          mascotGraphics.fillRect(10, 13, 12, 4); // Sunglasses frame
          mascotGraphics.fillStyle(0x000000, 1);
          mascotGraphics.fillCircle(13, 15, 2); // Left lens
          mascotGraphics.fillCircle(19, 15, 2); // Right lens
          break;

        case 'samhani':
          // Green alien with pink hands/feet
          mascotGraphics.fillStyle(accentColor, 1); // Pink
          mascotGraphics.fillCircle(6, 40, 3); // Left foot
          mascotGraphics.fillCircle(26, 40, 3); // Right foot
          mascotGraphics.fillCircle(4, 28, 3); // Left hand
          mascotGraphics.fillCircle(28, 28, 3); // Right hand
          // Antenna
          mascotGraphics.lineStyle(2, color, 1);
          mascotGraphics.beginPath();
          mascotGraphics.moveTo(16, 2);
          mascotGraphics.lineTo(16, 8);
          mascotGraphics.strokePath();
          mascotGraphics.fillStyle(accentColor, 1);
          mascotGraphics.fillCircle(16, 1, 2); // Antenna ball
          break;

        case 'woonbaby':
          // White snowman with red heart (simplified)
          mascotGraphics.fillStyle(accentColor, 1); // Red heart
          mascotGraphics.fillCircle(12, 28, 4); // Left part of heart
          mascotGraphics.fillCircle(20, 28, 4); // Right part of heart
          mascotGraphics.fillTriangle(9, 30, 23, 30, 16, 36); // Bottom point of heart
          break;
      }

      // Generate texture
      mascotGraphics.generateTexture(`mascot_${mascotId}`, 32, 48);
      mascotGraphics.destroy();
    }
  }

  /**
   * Create mascot portrait sprites (64x64) for dialogue UI
   */
  private createMascotPortraits(): void {
    const allMascots = getAllMascots();

    for (const mascotData of allMascots) {
      const portraitGraphics = this.add.graphics();
      const size = 64;
      const color = mascotData.color;
      const accentColor = mascotData.accentColor;

      // Background
      portraitGraphics.fillStyle(color, 1);
      portraitGraphics.fillRect(0, 0, size, size);

      // Border
      portraitGraphics.lineStyle(2, accentColor, 1);
      portraitGraphics.strokeRect(0, 0, size, size);

      // Simple face features
      portraitGraphics.fillStyle(0x000000, 1);

      switch (mascotData.id) {
        case 'catbbi':
          // Orange cat face with triangular ears
          portraitGraphics.fillStyle(accentColor, 1);
          portraitGraphics.fillTriangle(12, 8, 18, 8, 15, 2); // Left ear
          portraitGraphics.fillTriangle(46, 8, 52, 8, 49, 2); // Right ear

          // Eyes
          portraitGraphics.fillStyle(0x000000, 1);
          portraitGraphics.fillCircle(22, 28, 4);
          portraitGraphics.fillCircle(42, 28, 4);

          // Nose
          portraitGraphics.fillStyle(accentColor, 1);
          portraitGraphics.fillTriangle(30, 36, 34, 36, 32, 40);
          break;

        case 'dalring':
          // Brown otter face with round ears
          portraitGraphics.fillStyle(accentColor, 1);
          portraitGraphics.fillCircle(16, 12, 6); // Left ear
          portraitGraphics.fillCircle(48, 12, 6); // Right ear

          // Eyes (shy look, smaller)
          portraitGraphics.fillStyle(0x000000, 1);
          portraitGraphics.fillCircle(24, 28, 3);
          portraitGraphics.fillCircle(40, 28, 3);

          // Nose
          portraitGraphics.fillStyle(0x3e2723, 1);
          portraitGraphics.fillCircle(32, 38, 4);
          break;

        case 'myngmyng':
          // Gray wolf face with pointed ears
          portraitGraphics.fillStyle(accentColor, 1);
          portraitGraphics.fillTriangle(10, 16, 16, 4, 20, 16); // Left ear
          portraitGraphics.fillTriangle(44, 16, 48, 4, 54, 16); // Right ear

          // Eyes (energetic, wide)
          portraitGraphics.fillStyle(0x000000, 1);
          portraitGraphics.fillCircle(22, 28, 5);
          portraitGraphics.fillCircle(42, 28, 5);

          // Nose
          portraitGraphics.fillStyle(0x2f2f2f, 1);
          portraitGraphics.fillTriangle(28, 38, 36, 38, 32, 44);
          break;

        case 'hantatpung':
          // Black cat with sunglasses
          portraitGraphics.fillStyle(accentColor, 1);
          portraitGraphics.fillTriangle(12, 8, 18, 8, 15, 2); // Left ear
          portraitGraphics.fillTriangle(46, 8, 52, 8, 49, 2); // Right ear

          // Sunglasses (blue)
          portraitGraphics.fillStyle(accentColor, 1);
          portraitGraphics.fillRect(16, 24, 16, 8); // Left lens
          portraitGraphics.fillRect(32, 24, 16, 8); // Right lens
          portraitGraphics.fillRect(30, 26, 4, 4); // Bridge
          break;

        case 'samhani':
          // Green alien with antenna
          portraitGraphics.fillStyle(0xffffff, 1);
          portraitGraphics.fillCircle(20, 26, 8); // Left eye
          portraitGraphics.fillCircle(44, 26, 8); // Right eye
          portraitGraphics.fillStyle(0x000000, 1);
          portraitGraphics.fillCircle(20, 26, 4); // Left pupil
          portraitGraphics.fillCircle(44, 26, 4); // Right pupil

          // Antenna
          portraitGraphics.lineStyle(3, accentColor, 1);
          portraitGraphics.moveTo(32, 8);
          portraitGraphics.lineTo(32, 0);
          portraitGraphics.strokePath();
          portraitGraphics.fillStyle(accentColor, 1);
          portraitGraphics.fillCircle(32, 0, 4);

          // Sparkles
          portraitGraphics.fillStyle(0xffff00, 1);
          portraitGraphics.fillCircle(52, 12, 2);
          portraitGraphics.fillCircle(12, 16, 2);
          break;

        case 'woonbaby':
          // White snowman with red heart
          // Eyes (button eyes)
          portraitGraphics.fillStyle(0x000000, 1);
          portraitGraphics.fillCircle(22, 24, 4);
          portraitGraphics.fillCircle(42, 24, 4);

          // Carrot nose
          portraitGraphics.fillStyle(0xff6600, 1);
          portraitGraphics.fillTriangle(28, 32, 36, 32, 32, 40);

          // Red heart
          portraitGraphics.fillStyle(accentColor, 1);
          portraitGraphics.fillCircle(26, 48, 6);
          portraitGraphics.fillCircle(38, 48, 6);
          portraitGraphics.fillTriangle(20, 50, 44, 50, 32, 58);
          break;
      }

      // Generate texture
      portraitGraphics.generateTexture(`portrait_${mascotData.id}`, size, size);
      portraitGraphics.destroy();
    }
  }

  /**
   * Create heart sprites for friendship UI
   */
  private createHeartSprites(): void {
    const heartSize = 24;

    // Full heart (red)
    const fullHeartGraphics = this.add.graphics();
    this.drawHeart(fullHeartGraphics, heartSize, 0xe74c3c, 1);
    fullHeartGraphics.generateTexture('heart_full', heartSize, heartSize);
    fullHeartGraphics.destroy();

    // Empty heart (gray outline)
    const emptyHeartGraphics = this.add.graphics();
    this.drawHeartOutline(emptyHeartGraphics, heartSize, 0x666666);
    emptyHeartGraphics.generateTexture('heart_empty', heartSize, heartSize);
    emptyHeartGraphics.destroy();

    // Half heart (left half red, right half outline)
    const halfHeartGraphics = this.add.graphics();
    this.drawHalfHeart(halfHeartGraphics, heartSize, 0xe74c3c);
    halfHeartGraphics.generateTexture('heart_half', heartSize, heartSize);
    halfHeartGraphics.destroy();

    // Sparkle heart (for level up effect)
    const sparkleHeartGraphics = this.add.graphics();
    this.drawHeartWithSparkle(sparkleHeartGraphics, heartSize, 0xffd700);
    sparkleHeartGraphics.generateTexture('heart_sparkle', heartSize, heartSize);
    sparkleHeartGraphics.destroy();
  }

  /**
   * Draw a filled heart shape
   */
  private drawHeart(
    graphics: Phaser.GameObjects.Graphics,
    size: number,
    color: number,
    alpha: number
  ): void {
    const cx = size / 2;
    const cy = size / 2;
    const w = size * 0.45;
    const h = size * 0.4;

    graphics.fillStyle(color, alpha);

    // Draw heart using two circles and a triangle
    // Left bump
    graphics.fillCircle(cx - w / 2, cy - h / 4, w / 2);
    // Right bump
    graphics.fillCircle(cx + w / 2, cy - h / 4, w / 2);
    // Bottom triangle
    graphics.fillTriangle(
      cx - w, cy - h / 4 + 2,
      cx + w, cy - h / 4 + 2,
      cx, cy + h
    );

    // Add highlight
    graphics.fillStyle(0xffffff, 0.3);
    graphics.fillCircle(cx - w / 2 - 2, cy - h / 4 - 2, w / 4);
  }

  /**
   * Draw heart outline
   */
  private drawHeartOutline(
    graphics: Phaser.GameObjects.Graphics,
    size: number,
    color: number
  ): void {
    const cx = size / 2;
    const cy = size / 2;
    const w = size * 0.45;
    const h = size * 0.4;

    graphics.lineStyle(2, color, 0.6);

    // Draw heart outline using strokes
    // Left bump
    graphics.strokeCircle(cx - w / 2, cy - h / 4, w / 2);
    // Right bump
    graphics.strokeCircle(cx + w / 2, cy - h / 4, w / 2);

    // Connecting lines to point
    graphics.beginPath();
    graphics.moveTo(cx - w, cy - h / 4 + 2);
    graphics.lineTo(cx, cy + h);
    graphics.lineTo(cx + w, cy - h / 4 + 2);
    graphics.strokePath();
  }

  /**
   * Draw half-filled heart
   */
  private drawHalfHeart(
    graphics: Phaser.GameObjects.Graphics,
    size: number,
    color: number
  ): void {
    const cx = size / 2;
    const cy = size / 2;
    const w = size * 0.45;
    const h = size * 0.4;

    // Draw outline first
    this.drawHeartOutline(graphics, size, 0x666666);

    // Fill left half
    graphics.fillStyle(color, 1);
    // Left bump (full)
    graphics.fillCircle(cx - w / 2, cy - h / 4, w / 2);
    // Left triangle part
    graphics.fillTriangle(
      cx - w, cy - h / 4 + 2,
      cx, cy - h / 4 + 2,
      cx, cy + h
    );

    // Add highlight on left
    graphics.fillStyle(0xffffff, 0.3);
    graphics.fillCircle(cx - w / 2 - 2, cy - h / 4 - 2, w / 4);
  }

  /**
   * Draw heart with sparkle effect
   */
  private drawHeartWithSparkle(
    graphics: Phaser.GameObjects.Graphics,
    size: number,
    color: number
  ): void {
    // Draw sparkle/star pattern
    const cx = size / 2;
    const cy = size / 2;

    // Main star points
    graphics.fillStyle(color, 1);

    // Vertical line
    graphics.fillRect(cx - 1, 0, 2, size);
    // Horizontal line
    graphics.fillRect(0, cy - 1, size, 2);

    // Diagonal lines
    graphics.lineStyle(2, color, 0.8);
    graphics.beginPath();
    graphics.moveTo(4, 4);
    graphics.lineTo(size - 4, size - 4);
    graphics.moveTo(size - 4, 4);
    graphics.lineTo(4, size - 4);
    graphics.strokePath();

    // Center glow
    graphics.fillStyle(0xffffff, 0.8);
    graphics.fillCircle(cx, cy, 3);
  }

  /**
   * Create fishing-related sprites
   */
  private createFishingSprites(): void {
    // Bobber sprite (fishing float)
    const bobberGraphics = this.add.graphics();
    bobberGraphics.fillStyle(0xff0000, 1); // Red top
    bobberGraphics.fillCircle(8, 4, 4);
    bobberGraphics.fillStyle(0xffffff, 1); // White bottom
    bobberGraphics.fillCircle(8, 10, 4);
    bobberGraphics.fillStyle(0x333333, 1); // Hook
    bobberGraphics.fillRect(7, 14, 2, 4);
    bobberGraphics.generateTexture('bobber', 16, 20);
    bobberGraphics.destroy();

    // Generic fish icon for minigame
    const fishIconGraphics = this.add.graphics();
    // Fish body
    fishIconGraphics.fillStyle(0x4169e1, 1); // Royal blue
    fishIconGraphics.fillEllipse(12, 12, 18, 10);
    // Tail
    fishIconGraphics.fillTriangle(22, 12, 28, 6, 28, 18);
    // Eye
    fishIconGraphics.fillStyle(0xffffff, 1);
    fishIconGraphics.fillCircle(6, 10, 3);
    fishIconGraphics.fillStyle(0x000000, 1);
    fishIconGraphics.fillCircle(6, 10, 1);
    // Fins
    fishIconGraphics.fillStyle(0x1e90ff, 1);
    fishIconGraphics.fillTriangle(10, 6, 14, 2, 14, 6);
    fishIconGraphics.fillTriangle(10, 18, 14, 18, 14, 22);
    fishIconGraphics.generateTexture('fish_icon', 32, 24);
    fishIconGraphics.destroy();

    // Create individual fish sprites (32x32)
    this.createFishSprite('sardine', 0xc0c0c0, 0xa0a0a0, 'small');
    this.createFishSprite('anchovy', 0x708090, 0x556b6f, 'small');
    this.createFishSprite('carp', 0xcd853f, 0xb87333, 'medium');
    this.createFishSprite('catfish', 0x696969, 0x4a4a4a, 'medium');
    this.createFishSprite('trout', 0x98fb98, 0xff69b4, 'medium');
    this.createFishSprite('bass', 0x228b22, 0x006400, 'medium');
    this.createFishSprite('salmon', 0xfa8072, 0xff6347, 'large');
    this.createFishSprite('tropical_fish', 0xffd700, 0xff4500, 'small');
    this.createFishSprite('clownfish', 0xff8c00, 0xffffff, 'small');
    this.createFishSprite('pufferfish', 0xfff8dc, 0xdaa520, 'medium');
    this.createFishSprite('red_snapper', 0xdc143c, 0x8b0000, 'large');
    this.createFishSprite('ice_fish', 0xe0ffff, 0xadd8e6, 'medium');
    this.createFishSprite('glacier_fish', 0x87ceeb, 0x4682b4, 'large');
    this.createFishSprite('frost_carp', 0xb0e0e6, 0x5f9ea0, 'medium');
    this.createFishSprite('deep_sea_fish', 0x191970, 0x000080, 'large');
    this.createFishSprite('anglerfish', 0x2f4f4f, 0xffd700, 'large');
    this.createFishSprite('jellyfish', 0xdda0dd, 0xee82ee, 'medium');

    // Legendary fish (more detailed)
    this.createLegendaryFishSprite('legend_fish', 0xffd700, 0xffa500);
    this.createLegendaryFishSprite('ocean_king', 0x00ced1, 0xffd700);
    this.createLegendaryFishSprite('ice_legend', 0xe0ffff, 0x9370db);
  }

  /**
   * Create a standard fish sprite
   */
  private createFishSprite(
    id: string,
    bodyColor: number,
    accentColor: number,
    size: 'small' | 'medium' | 'large'
  ): void {
    const graphics = this.add.graphics();
    const spriteSize = 32;

    // Size multipliers
    const sizeScale = size === 'small' ? 0.6 : size === 'medium' ? 0.8 : 1;
    const cx = spriteSize / 2;
    const cy = spriteSize / 2;

    // Body ellipse dimensions
    const bodyWidth = 22 * sizeScale;
    const bodyHeight = 12 * sizeScale;

    // Fish body
    graphics.fillStyle(bodyColor, 1);
    graphics.fillEllipse(cx - 2, cy, bodyWidth, bodyHeight);

    // Tail
    const tailSize = 8 * sizeScale;
    graphics.fillStyle(accentColor, 1);
    graphics.fillTriangle(
      cx + bodyWidth / 2 - 4, cy,
      cx + bodyWidth / 2 + tailSize - 2, cy - tailSize / 2,
      cx + bodyWidth / 2 + tailSize - 2, cy + tailSize / 2
    );

    // Top fin
    graphics.fillStyle(accentColor, 1);
    graphics.fillTriangle(
      cx - 4, cy - bodyHeight / 2,
      cx + 2, cy - bodyHeight / 2 - 4 * sizeScale,
      cx + 4, cy - bodyHeight / 2
    );

    // Eye
    graphics.fillStyle(0xffffff, 1);
    graphics.fillCircle(cx - bodyWidth / 3, cy - 1, 3 * sizeScale);
    graphics.fillStyle(0x000000, 1);
    graphics.fillCircle(cx - bodyWidth / 3, cy - 1, 1.5 * sizeScale);

    // Highlight
    graphics.fillStyle(0xffffff, 0.3);
    graphics.fillEllipse(cx - bodyWidth / 4, cy - 2, 4 * sizeScale, 2 * sizeScale);

    graphics.generateTexture(`fish_${id}`, spriteSize, spriteSize);
    graphics.destroy();
  }

  /**
   * Create a legendary fish sprite (more detailed)
   */
  private createLegendaryFishSprite(
    id: string,
    bodyColor: number,
    accentColor: number
  ): void {
    const graphics = this.add.graphics();
    const spriteSize = 32;
    const cx = spriteSize / 2;
    const cy = spriteSize / 2;

    // Outer glow
    graphics.fillStyle(accentColor, 0.3);
    graphics.fillEllipse(cx - 2, cy, 28, 16);

    // Fish body
    graphics.fillStyle(bodyColor, 1);
    graphics.fillEllipse(cx - 2, cy, 24, 14);

    // Gradient effect (darker at bottom)
    graphics.fillStyle(0x000000, 0.2);
    graphics.fillEllipse(cx - 2, cy + 3, 22, 8);

    // Tail (fancy)
    graphics.fillStyle(accentColor, 1);
    graphics.fillTriangle(cx + 8, cy, cx + 16, cy - 8, cx + 16, cy + 8);
    graphics.fillTriangle(cx + 10, cy, cx + 18, cy - 4, cx + 18, cy + 4);

    // Top fin (elaborate)
    graphics.fillStyle(accentColor, 1);
    graphics.fillTriangle(cx - 6, cy - 7, cx - 2, cy - 14, cx + 2, cy - 7);
    graphics.fillTriangle(cx - 2, cy - 7, cx + 2, cy - 12, cx + 6, cy - 7);

    // Bottom fin
    graphics.fillTriangle(cx - 2, cy + 7, cx + 2, cy + 12, cx + 6, cy + 7);

    // Eye (larger, more expressive)
    graphics.fillStyle(0xffffff, 1);
    graphics.fillCircle(cx - 8, cy - 1, 4);
    graphics.fillStyle(0x000000, 1);
    graphics.fillCircle(cx - 8, cy - 1, 2);
    graphics.fillStyle(0xffffff, 1);
    graphics.fillCircle(cx - 9, cy - 2, 1);

    // Crown/sparkle effect
    graphics.fillStyle(0xffffff, 0.8);
    graphics.fillCircle(cx - 4, cy - 10, 2);
    graphics.fillCircle(cx + 12, cy - 6, 1.5);
    graphics.fillCircle(cx + 10, cy + 6, 1.5);

    // Scales pattern
    graphics.fillStyle(accentColor, 0.4);
    for (let i = 0; i < 3; i++) {
      graphics.fillCircle(cx - 4 + i * 5, cy, 2);
      graphics.fillCircle(cx - 2 + i * 5, cy + 3, 2);
    }

    graphics.generateTexture(`fish_${id}`, spriteSize, spriteSize);
    graphics.destroy();
  }

  /**
   * Create memory fragment sprites (floating crystals)
   */
  private createMemoryFragmentSprites(): void {
    const spriteSize = 32;

    // Create generic fragment sprite
    this.createFragmentSprite('fragment_generic', 0xffffff);

    // Create sprites for each fragment with their specific colors
    for (const fragmentId of getAllFragmentIds()) {
      const data = getFragmentData(fragmentId);
      const color = getFragmentHexColor(data.color);
      this.createFragmentSprite(`fragment_${fragmentId}`, color, data.color === FragmentColor.RAINBOW);
    }
  }

  /**
   * Create a single fragment sprite
   */
  private createFragmentSprite(textureKey: string, color: number, isRainbow: boolean = false): void {
    const graphics = this.add.graphics();
    const size = 32;
    const cx = size / 2;
    const cy = size / 2;

    // For rainbow fragment, use a shifting gradient effect
    const mainColor = isRainbow ? 0xff69b4 : color;

    // Outer glow
    graphics.fillStyle(mainColor, 0.2);
    graphics.fillCircle(cx, cy, 14);

    // Inner glow
    graphics.fillStyle(mainColor, 0.4);
    graphics.fillCircle(cx, cy, 10);

    // Crystal body - hexagonal shape approximation
    graphics.fillStyle(mainColor, 0.9);

    // Top point
    graphics.fillTriangle(
      cx, cy - 12,           // Top point
      cx - 8, cy - 2,        // Left
      cx + 8, cy - 2         // Right
    );

    // Middle body
    graphics.fillRect(cx - 8, cy - 2, 16, 8);

    // Bottom point
    graphics.fillTriangle(
      cx - 8, cy + 6,        // Left
      cx + 8, cy + 6,        // Right
      cx, cy + 14            // Bottom point
    );

    // Highlight on top facet
    graphics.fillStyle(0xffffff, 0.5);
    graphics.fillTriangle(
      cx, cy - 10,           // Top point
      cx - 4, cy - 4,        // Left
      cx + 2, cy - 4         // Right
    );

    // Side highlight
    graphics.fillStyle(0xffffff, 0.3);
    graphics.fillTriangle(
      cx + 8, cy - 2,        // Top
      cx + 6, cy + 4,        // Bottom
      cx + 3, cy             // Inner
    );

    // Center sparkle
    graphics.fillStyle(0xffffff, 0.8);
    graphics.fillCircle(cx - 2, cy - 4, 2);

    // For rainbow, add extra color dots
    if (isRainbow) {
      graphics.fillStyle(0xff0000, 0.6);
      graphics.fillCircle(cx - 5, cy - 1, 2);
      graphics.fillStyle(0x00ff00, 0.6);
      graphics.fillCircle(cx + 5, cy - 1, 2);
      graphics.fillStyle(0x0000ff, 0.6);
      graphics.fillCircle(cx, cy + 5, 2);
    }

    graphics.generateTexture(textureKey, size, size);
    graphics.destroy();
  }
}
