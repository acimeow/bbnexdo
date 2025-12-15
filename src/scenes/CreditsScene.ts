import Phaser from 'phaser';
import { GAME_SETTINGS } from '../config';
import { EndingId, getEndingData } from '../data/endings';

/**
 * Credits entry types
 */
interface CreditsEntry {
  type: 'title' | 'header' | 'name' | 'spacer' | 'special';
  text?: string;
  color?: string;
  size?: number;
}

/**
 * CreditsScene - Displays scrolling credits after ending
 *
 * Features:
 * - Scrolling credits with different sections
 * - Different visual themes per ending
 * - Thank you messages
 * - Return to menu option
 */
export class CreditsScene extends Phaser.Scene {
  // Visual elements
  private creditsContainer!: Phaser.GameObjects.Container;
  private background!: Phaser.GameObjects.Rectangle;
  private particles: Phaser.GameObjects.Arc[] = [];

  // State
  private endingId: EndingId | null = null;
  private returnSceneKey: string = GAME_SETTINGS.SCENE_KEYS.MENU;
  private isScrolling: boolean = true;
  private scrollSpeed: number = 0.5;
  private creditsComplete: boolean = false;

  // Theme colors based on ending
  private themeColors = {
    [EndingId.RETURN_TO_DUTY]: {
      background: 0x0a0a2a,
      primary: 0xffd700,
      secondary: 0xaaaacc,
      accent: 0x6688cc,
    },
    [EndingId.STAY_AS_WE_ARE]: {
      background: 0x1a0a1a,
      primary: 0xff88aa,
      secondary: 0xffccdd,
      accent: 0xffaacc,
    },
    [EndingId.TRUE_HARMONY]: {
      background: 0x0a1a1a,
      primary: 0x88ffaa,
      secondary: 0xaaffcc,
      accent: 0xffd700,
    },
  };

  constructor() {
    super({ key: GAME_SETTINGS.SCENE_KEYS.CREDITS });
  }

  /**
   * Initialize with ending data
   */
  init(data: { endingId?: EndingId; returnScene?: string }): void {
    this.endingId = data.endingId || EndingId.STAY_AS_WE_ARE;
    this.returnSceneKey = data.returnScene || GAME_SETTINGS.SCENE_KEYS.MENU;
    this.isScrolling = true;
    this.creditsComplete = false;
  }

  /**
   * Create the credits scene
   */
  create(): void {
    // Create themed background
    this.createBackground();

    // Create credits content
    this.createCredits();

    // Setup input
    this.setupInput();

    // Show skip hint
    this.createSkipHint();

    // Fade in
    this.cameras.main.fadeIn(1000);
  }

  /**
   * Update loop for scrolling
   */
  update(_time: number, _delta: number): void {
    if (this.isScrolling && this.creditsContainer) {
      this.creditsContainer.y -= this.scrollSpeed;

      // Check if credits have scrolled past the end
      const creditsHeight = this.getCreditsHeight();
      if (this.creditsContainer.y < -creditsHeight - 100) {
        this.onCreditsComplete();
      }
    }
  }

  /**
   * Create themed background
   */
  private createBackground(): void {
    const theme = this.getTheme();

    // Main background
    this.background = this.add.rectangle(
      GAME_SETTINGS.CANVAS_WIDTH / 2,
      GAME_SETTINGS.CANVAS_HEIGHT / 2,
      GAME_SETTINGS.CANVAS_WIDTH,
      GAME_SETTINGS.CANVAS_HEIGHT,
      theme.background
    );
    this.background.setDepth(0);

    // Create themed particles
    this.createThemedParticles(theme);
  }

  /**
   * Create themed particle effects
   */
  private createThemedParticles(theme: { accent: number }): void {
    // Clear existing particles
    this.particles.forEach(p => p.destroy());
    this.particles = [];

    // Create floating particles based on ending
    const particleCount = this.endingId === EndingId.TRUE_HARMONY ? 40 : 25;

    for (let i = 0; i < particleCount; i++) {
      const particle = this.add.circle(
        Phaser.Math.Between(0, GAME_SETTINGS.CANVAS_WIDTH),
        Phaser.Math.Between(0, GAME_SETTINGS.CANVAS_HEIGHT),
        Phaser.Math.Between(1, 4),
        theme.accent,
        Phaser.Math.FloatBetween(0.1, 0.4)
      );
      particle.setDepth(1);
      this.particles.push(particle);

      // Floating animation
      this.tweens.add({
        targets: particle,
        y: particle.y - Phaser.Math.Between(100, 300),
        alpha: 0,
        duration: Phaser.Math.Between(5000, 10000),
        repeat: -1,
        delay: Phaser.Math.Between(0, 5000),
        onRepeat: () => {
          particle.setPosition(
            Phaser.Math.Between(0, GAME_SETTINGS.CANVAS_WIDTH),
            GAME_SETTINGS.CANVAS_HEIGHT + 20
          );
          particle.setAlpha(Phaser.Math.FloatBetween(0.1, 0.4));
        },
      });
    }

    // For True Harmony, add rainbow shimmer effect
    if (this.endingId === EndingId.TRUE_HARMONY) {
      this.createRainbowShimmer();
    }
  }

  /**
   * Create rainbow shimmer for True Harmony ending
   */
  private createRainbowShimmer(): void {
    const colors = [0xff0000, 0xff8800, 0xffff00, 0x00ff00, 0x0088ff, 0x8800ff];
    let colorIndex = 0;

    // Create a subtle gradient overlay that cycles colors
    const shimmer = this.add.rectangle(
      GAME_SETTINGS.CANVAS_WIDTH / 2,
      0,
      GAME_SETTINGS.CANVAS_WIDTH,
      100,
      colors[0],
      0.05
    );
    shimmer.setDepth(2);

    this.time.addEvent({
      delay: 2000,
      loop: true,
      callback: () => {
        colorIndex = (colorIndex + 1) % colors.length;
        shimmer.setFillStyle(colors[colorIndex], 0.05);
      },
    });
  }

  /**
   * Create credits content
   */
  private createCredits(): void {
    const theme = this.getTheme();
    const entries = this.getCreditsEntries();

    // Container for all credits
    this.creditsContainer = this.add.container(0, GAME_SETTINGS.CANVAS_HEIGHT + 50);
    this.creditsContainer.setDepth(10);

    let yOffset = 0;

    entries.forEach(entry => {
      const textObj = this.createCreditsText(entry, yOffset, theme);
      if (textObj) {
        this.creditsContainer.add(textObj);
        yOffset += this.getEntryHeight(entry);
      }
    });
  }

  /**
   * Create a single credits text entry
   */
  private createCreditsText(
    entry: CreditsEntry,
    yOffset: number,
    theme: { primary: number; secondary: number; accent: number }
  ): Phaser.GameObjects.Text | null {
    if (entry.type === 'spacer') return null;

    const centerX = GAME_SETTINGS.CANVAS_WIDTH / 2;

    let fontSize = '18px';
    let color = '#ffffff';
    let fontStyle = '';

    switch (entry.type) {
      case 'title':
        fontSize = '36px';
        color = `#${theme.primary.toString(16).padStart(6, '0')}`;
        fontStyle = 'bold';
        break;
      case 'header':
        fontSize = '24px';
        color = `#${theme.accent.toString(16).padStart(6, '0')}`;
        fontStyle = 'bold';
        break;
      case 'name':
        fontSize = '18px';
        color = entry.color || `#${theme.secondary.toString(16).padStart(6, '0')}`;
        break;
      case 'special':
        fontSize = entry.size ? `${entry.size}px` : '20px';
        color = entry.color || `#${theme.primary.toString(16).padStart(6, '0')}`;
        fontStyle = 'italic';
        break;
    }

    const text = this.add.text(centerX, yOffset, entry.text || '', {
      fontFamily: 'Arial',
      fontSize,
      fontStyle,
      color,
      align: 'center',
    });
    text.setOrigin(0.5, 0);

    return text;
  }

  /**
   * Get height for a credits entry
   */
  private getEntryHeight(entry: CreditsEntry): number {
    switch (entry.type) {
      case 'title':
        return 80;
      case 'header':
        return 60;
      case 'name':
        return 35;
      case 'spacer':
        return 50;
      case 'special':
        return 50;
      default:
        return 30;
    }
  }

  /**
   * Get total credits height
   */
  private getCreditsHeight(): number {
    const entries = this.getCreditsEntries();
    return entries.reduce((total, entry) => total + this.getEntryHeight(entry), 0);
  }

  /**
   * Get credits entries based on ending
   */
  private getCreditsEntries(): CreditsEntry[] {
    const endingData = this.endingId ? getEndingData(this.endingId) : null;
    const endingTitle = endingData?.title || 'The End';

    const entries: CreditsEntry[] = [
      // Opening
      { type: 'title', text: 'bbnexdo Chronicles' },
      { type: 'spacer' },
      { type: 'special', text: `Ending: ${endingTitle}` },
      { type: 'spacer' },
      { type: 'spacer' },

      // Development
      { type: 'header', text: '- Development -' },
      { type: 'name', text: 'Game Design & Programming' },
      { type: 'name', text: 'Story & Writing' },
      { type: 'name', text: 'Art Direction' },
      { type: 'spacer' },

      // Characters
      { type: 'header', text: '- The Six Guardians -' },
      { type: 'name', text: 'Catbbi - Guardian of Order' },
      { type: 'name', text: 'Dalring - Guardian of Growth' },
      { type: 'name', text: 'MyngMyng - Guardian of Spirit' },
      { type: 'name', text: 'Hantatpung - Guardian of Wisdom' },
      { type: 'name', text: 'Samhani - Guardian of Wonder' },
      { type: 'name', text: 'Woonbaby - Guardian of Connection' },
      { type: 'spacer' },

      // World
      { type: 'header', text: '- Regions of Nexdo -' },
      { type: 'name', text: 'Village - Where journeys begin' },
      { type: 'name', text: 'Nexdo City - Heart of civilization' },
      { type: 'name', text: 'Shelly Island - Tropical paradise' },
      { type: 'name', text: 'Misty Jungle - Land of mysteries' },
      { type: 'name', text: 'Snowman Kingdom - Frozen wonderland' },
      { type: 'name', text: 'Underwater Kingdom - Depths of dreams' },
      { type: 'name', text: 'The Mine - Echoes of the past' },
      { type: 'spacer' },

      // Technology
      { type: 'header', text: '- Built With -' },
      { type: 'name', text: 'Phaser 3 Game Framework' },
      { type: 'name', text: 'TypeScript' },
      { type: 'name', text: 'Vite' },
      { type: 'spacer' },

      // Special Thanks
      { type: 'header', text: '- Special Thanks -' },
      { type: 'name', text: 'To everyone who played' },
      { type: 'name', text: 'To those who believed' },
      { type: 'name', text: 'To the bonds we forge' },
      { type: 'spacer' },
    ];

    // Add ending-specific message
    if (this.endingId === EndingId.TRUE_HARMONY) {
      entries.push({ type: 'spacer' });
      entries.push({ type: 'header', text: '- Congratulations -' });
      entries.push({ type: 'special', text: 'You achieved the True Ending!', color: '#ffd700' });
      entries.push({ type: 'name', text: 'Your bonds created something beautiful.' });
      entries.push({ type: 'spacer' });
    }

    // Final message
    entries.push({ type: 'spacer' });
    entries.push({ type: 'spacer' });
    entries.push({ type: 'title', text: 'Thank You' });
    entries.push({ type: 'spacer' });
    entries.push({ type: 'special', text: this.getEndingMessage() });
    entries.push({ type: 'spacer' });
    entries.push({ type: 'spacer' });
    entries.push({ type: 'name', text: 'Press any key to return...' });

    return entries;
  }

  /**
   * Get ending-specific message
   */
  private getEndingMessage(): string {
    switch (this.endingId) {
      case EndingId.RETURN_TO_DUTY:
        return 'Sometimes duty calls us away from those we love.\nBut love itself never truly fades.';
      case EndingId.STAY_AS_WE_ARE:
        return 'In choosing each other, we find our greatest strength.\nFriendship is its own kind of magic.';
      case EndingId.TRUE_HARMONY:
        return 'When hearts unite, even the impossible becomes reality.\nYou showed them the way - together, forever.';
      default:
        return 'Every ending is a new beginning.';
    }
  }

  /**
   * Get theme colors for current ending
   */
  private getTheme() {
    return this.endingId
      ? this.themeColors[this.endingId]
      : this.themeColors[EndingId.STAY_AS_WE_ARE];
  }

  /**
   * Create skip hint
   */
  private createSkipHint(): void {
    const hint = this.add.text(
      GAME_SETTINGS.CANVAS_WIDTH - 20,
      GAME_SETTINGS.CANVAS_HEIGHT - 30,
      'Press SPACE to speed up',
      {
        fontFamily: 'Arial',
        fontSize: '14px',
        color: '#666666',
      }
    );
    hint.setOrigin(1, 1);
    hint.setDepth(100);
    hint.setAlpha(0.7);
  }

  /**
   * Setup input handling
   */
  private setupInput(): void {
    // Space to speed up
    this.input.keyboard?.on('keydown-SPACE', () => {
      if (this.creditsComplete) {
        this.returnToMenu();
      } else {
        this.scrollSpeed = 3;
      }
    });

    this.input.keyboard?.on('keyup-SPACE', () => {
      this.scrollSpeed = 0.5;
    });

    // Any key at the end returns to menu
    this.input.keyboard?.on('keydown', () => {
      if (this.creditsComplete) {
        this.returnToMenu();
      }
    });

    // Mouse click at the end returns to menu
    this.input.on('pointerdown', () => {
      if (this.creditsComplete) {
        this.returnToMenu();
      }
    });

    // ESC to skip immediately
    this.input.keyboard?.on('keydown-ESC', () => {
      this.returnToMenu();
    });
  }

  /**
   * Called when credits finish scrolling
   */
  private onCreditsComplete(): void {
    this.isScrolling = false;
    this.creditsComplete = true;

    // Show final prompt
    const prompt = this.add.text(
      GAME_SETTINGS.CANVAS_WIDTH / 2,
      GAME_SETTINGS.CANVAS_HEIGHT / 2,
      'Press any key to continue',
      {
        fontFamily: 'Arial',
        fontSize: '24px',
        color: '#ffffff',
      }
    );
    prompt.setOrigin(0.5);
    prompt.setDepth(200);
    prompt.setAlpha(0);

    this.tweens.add({
      targets: prompt,
      alpha: 1,
      duration: 1000,
      yoyo: true,
      repeat: -1,
    });
  }

  /**
   * Return to menu
   */
  private returnToMenu(): void {
    // Cleanup
    this.particles.forEach(p => p.destroy());

    // Fade out and return
    this.cameras.main.fadeOut(1000, 0, 0, 0);
    this.time.delayedCall(1000, () => {
      this.scene.start(this.returnSceneKey);
    });
  }
}
