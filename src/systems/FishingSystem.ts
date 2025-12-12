import Phaser from 'phaser';
import { MapId } from '../data/maps';
import {
  FishData,
  FishQuality,
  FishRarity,
  FishId,
  FISH,
  getAvailableFish,
  generateFishSize,
  determineFishQuality,
  calculateFishPrice,
  getFishData,
} from '../data/fish';
import {
  FishingSpotData,
  getNearbyFishingSpot,
  getFishAtSpot,
} from '../data/fishingSpots';
import { Season } from './TimeSystem';

/**
 * Fishing state machine states
 */
export enum FishingState {
  IDLE = 'idle',
  CASTING = 'casting',
  WAITING = 'waiting',
  FISH_HOOKED = 'fish_hooked',
  MINIGAME = 'minigame',
  REELING = 'reeling',
  CAUGHT = 'caught',
  ESCAPED = 'escaped',
}

/**
 * Caught fish data
 */
export interface CaughtFish {
  fish: FishData;
  size: number;
  quality: FishQuality;
  price: number;
  isNewCatch: boolean;
}

/**
 * Fishing system configuration
 */
export interface FishingConfig {
  castDuration: number;       // Time for cast animation (ms)
  minBiteTime: number;        // Minimum wait for bite (ms)
  maxBiteTime: number;        // Maximum wait for bite (ms)
  hookWindowDuration: number; // Time to press action when fish bites (ms)
  legendaryChance: number;    // Base chance for legendary (0-1)
}

const DEFAULT_CONFIG: FishingConfig = {
  castDuration: 500,
  minBiteTime: 2000,
  maxBiteTime: 8000,
  hookWindowDuration: 1500,
  legendaryChance: 0.01,
};

/**
 * FishingSystem - Handles all fishing mechanics
 */
export class FishingSystem {
  public events: Phaser.Events.EventEmitter;
  private scene: Phaser.Scene;
  private config: FishingConfig;

  // Current fishing state
  private state: FishingState = FishingState.IDLE;
  private currentSpot: FishingSpotData | null = null;
  private currentFish: FishData | null = null;
  private currentMapId: MapId | null = null;
  private currentSeason: Season = Season.SPRING;
  private currentHour: number = 12;

  // Timers
  private biteTimer?: Phaser.Time.TimerEvent;
  private hookTimer?: Phaser.Time.TimerEvent;

  // Visual elements
  private bobber?: Phaser.GameObjects.Sprite;
  private bobberTween?: Phaser.Tweens.Tween;
  private exclamationMark?: Phaser.GameObjects.Text;

  // Collection tracking
  private caughtFishIds: Set<string> = new Set();

  // Minigame results
  private minigamePerformance: number = 0;

  constructor(scene: Phaser.Scene, config: Partial<FishingConfig> = {}) {
    this.scene = scene;
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.events = new Phaser.Events.EventEmitter();
  }

  /**
   * Set current map for fishing context
   */
  public setCurrentMap(mapId: MapId): void {
    this.currentMapId = mapId;
  }

  /**
   * Set current time context for fish availability
   */
  public setTimeContext(season: Season, hour: number): void {
    this.currentSeason = season;
    this.currentHour = hour;
  }

  /**
   * Get current fishing state
   */
  public getState(): FishingState {
    return this.state;
  }

  /**
   * Check if player is currently fishing
   */
  public isFishing(): boolean {
    return this.state !== FishingState.IDLE;
  }

  /**
   * Check if player can fish at a position
   */
  public canFishAt(tileX: number, tileY: number): boolean {
    if (!this.currentMapId) return false;
    if (this.state !== FishingState.IDLE) return false;

    const spot = getNearbyFishingSpot(this.currentMapId, tileX, tileY);
    return spot !== undefined;
  }

  /**
   * Get the fishing spot near a position
   */
  public getFishingSpotNear(tileX: number, tileY: number): FishingSpotData | undefined {
    if (!this.currentMapId) return undefined;
    return getNearbyFishingSpot(this.currentMapId, tileX, tileY);
  }

  /**
   * Start fishing at a position
   */
  public startFishing(worldX: number, worldY: number, tileX: number, tileY: number): boolean {
    if (!this.currentMapId) {
      console.warn('FishingSystem: No map set');
      return false;
    }

    if (this.state !== FishingState.IDLE) {
      console.warn('FishingSystem: Already fishing');
      return false;
    }

    // Find nearby fishing spot
    const spot = getNearbyFishingSpot(this.currentMapId, tileX, tileY);
    if (!spot) {
      console.warn('FishingSystem: No fishing spot nearby');
      return false;
    }

    this.currentSpot = spot;
    this.state = FishingState.CASTING;
    this.events.emit('fishingStarted', spot);

    // Cast the line
    this.castLine(worldX, worldY);

    return true;
  }

  /**
   * Cast the fishing line
   */
  private castLine(playerX: number, playerY: number): void {
    // Create bobber at water position (offset from player)
    const bobberX = playerX;
    const bobberY = playerY - 48; // In front of player

    // Create bobber sprite
    this.bobber = this.scene.add.sprite(bobberX, bobberY, 'bobber');
    this.bobber.setDepth(15);
    this.bobber.setScale(0);

    // Cast animation - bobber flies out and lands
    this.scene.tweens.add({
      targets: this.bobber,
      scaleX: 1,
      scaleY: 1,
      y: bobberY - 20,
      duration: this.config.castDuration,
      ease: 'Quad.easeOut',
      onComplete: () => {
        this.onCastComplete();
      },
    });

    this.events.emit('lineCast');
  }

  /**
   * Called when cast animation completes
   */
  private onCastComplete(): void {
    this.state = FishingState.WAITING;

    // Start bobber bobbing animation
    if (this.bobber) {
      this.bobberTween = this.scene.tweens.add({
        targets: this.bobber,
        y: this.bobber.y + 3,
        duration: 1000,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }

    // Start wait timer for fish bite
    this.waitForBite();

    this.events.emit('waitingForBite');
  }

  /**
   * Wait for a fish to bite
   */
  private waitForBite(): void {
    if (!this.currentSpot) return;

    // Calculate bite time based on spot
    const minTime = this.currentSpot.biteTimeMin;
    const maxTime = this.currentSpot.biteTimeMax;
    const biteTime = Phaser.Math.Between(minTime, maxTime);

    // Set timer for fish bite
    this.biteTimer = this.scene.time.addEvent({
      delay: biteTime,
      callback: () => this.onFishBite(),
    });
  }

  /**
   * Called when a fish bites
   */
  private onFishBite(): void {
    this.state = FishingState.FISH_HOOKED;

    // Select which fish bit
    this.currentFish = this.selectFish();

    // Stop bobber bobbing
    if (this.bobberTween) {
      this.bobberTween.stop();
    }

    // Dramatic bobber movement
    if (this.bobber) {
      this.scene.tweens.add({
        targets: this.bobber,
        y: this.bobber.y + 10,
        duration: 100,
        yoyo: true,
        repeat: 2,
        ease: 'Bounce.easeOut',
      });
    }

    // Show exclamation mark
    this.showExclamation();

    // Play bite sound
    this.events.emit('fishBite', this.currentFish);

    // Start hook window timer
    this.hookTimer = this.scene.time.addEvent({
      delay: this.config.hookWindowDuration,
      callback: () => this.onMissedHook(),
    });
  }

  /**
   * Show exclamation mark when fish bites
   */
  private showExclamation(): void {
    if (!this.bobber) return;

    this.exclamationMark = this.scene.add.text(
      this.bobber.x,
      this.bobber.y - 20,
      '!',
      {
        fontSize: '32px',
        fontStyle: 'bold',
        color: '#ff0000',
        stroke: '#ffffff',
        strokeThickness: 4,
      }
    );
    this.exclamationMark.setOrigin(0.5);
    this.exclamationMark.setDepth(20);

    // Bounce animation
    this.scene.tweens.add({
      targets: this.exclamationMark,
      scaleX: 1.3,
      scaleY: 1.3,
      duration: 150,
      yoyo: true,
      repeat: -1,
    });
  }

  /**
   * Player pressed action during hook window
   */
  public hookFish(): boolean {
    if (this.state !== FishingState.FISH_HOOKED) {
      return false;
    }

    // Clear hook timer
    if (this.hookTimer) {
      this.hookTimer.destroy();
      this.hookTimer = undefined;
    }

    // Hide exclamation
    if (this.exclamationMark) {
      this.exclamationMark.destroy();
      this.exclamationMark = undefined;
    }

    // Start minigame
    this.startMinigame();

    return true;
  }

  /**
   * Player missed the hook window
   */
  private onMissedHook(): void {
    // Fish escapes
    this.state = FishingState.ESCAPED;

    // Hide exclamation
    if (this.exclamationMark) {
      this.exclamationMark.destroy();
      this.exclamationMark = undefined;
    }

    this.events.emit('fishEscaped', 'missed_hook');
    this.cleanupFishing();
  }

  /**
   * Select which fish the player hooked
   */
  private selectFish(): FishData {
    if (!this.currentSpot || !this.currentMapId) {
      // Fallback to sardine
      return FISH['sardine'];
    }

    // Get fish available at this spot
    const spotFishIds = getFishAtSpot(this.currentSpot.id);

    // Get fish available for current conditions
    const availableFish = getAvailableFish(
      this.currentMapId,
      this.currentSeason,
      this.currentHour
    );

    // Filter to fish that are both in the spot AND available now
    const validFish = availableFish.filter(fish =>
      spotFishIds.includes(fish.id as FishId)
    );

    if (validFish.length === 0) {
      // Fallback to any fish in the spot
      const spotFish = spotFishIds
        .map(id => getFishData(id))
        .filter((f): f is FishData => f !== undefined);

      if (spotFish.length > 0) {
        return this.weightedRandomFish(spotFish);
      }

      // Ultimate fallback
      return FISH['sardine'];
    }

    return this.weightedRandomFish(validFish);
  }

  /**
   * Select a fish with rarity weighting
   */
  private weightedRandomFish(fish: FishData[]): FishData {
    // Weight by rarity (common more likely)
    const weights: Record<FishRarity, number> = {
      [FishRarity.COMMON]: 50,
      [FishRarity.UNCOMMON]: 30,
      [FishRarity.RARE]: 15,
      [FishRarity.LEGENDARY]: 5,
    };

    const totalWeight = fish.reduce((sum, f) => sum + weights[f.rarity], 0);
    let random = Math.random() * totalWeight;

    for (const f of fish) {
      random -= weights[f.rarity];
      if (random <= 0) {
        return f;
      }
    }

    return fish[0];
  }

  /**
   * Start the fishing minigame
   */
  private startMinigame(): void {
    this.state = FishingState.MINIGAME;

    // Hide bobber during minigame
    if (this.bobber) {
      this.bobber.setVisible(false);
    }

    // Emit event to show minigame UI
    this.events.emit('startMinigame', this.currentFish);
  }

  /**
   * Called by minigame UI when complete
   */
  public onMinigameComplete(success: boolean, performance: number): void {
    this.minigamePerformance = performance;

    if (success) {
      this.catchFish();
    } else {
      this.failCatch();
    }
  }

  /**
   * Successfully catch the fish
   */
  private catchFish(): void {
    if (!this.currentFish) return;

    this.state = FishingState.REELING;

    // Generate fish details
    const size = generateFishSize(this.currentFish);
    const quality = determineFishQuality(this.minigamePerformance);
    const price = calculateFishPrice(this.currentFish, size, quality);
    const isNewCatch = !this.caughtFishIds.has(this.currentFish.id);

    // Add to collection
    this.caughtFishIds.add(this.currentFish.id);

    const caughtFish: CaughtFish = {
      fish: this.currentFish,
      size,
      quality,
      price,
      isNewCatch,
    };

    // Short delay for reel animation
    this.scene.time.delayedCall(300, () => {
      this.state = FishingState.CAUGHT;
      this.events.emit('fishCaught', caughtFish);
      this.cleanupFishing();
    });
  }

  /**
   * Fish escaped during minigame
   */
  private failCatch(): void {
    this.state = FishingState.ESCAPED;
    this.events.emit('fishEscaped', 'minigame_failed');
    this.cleanupFishing();
  }

  /**
   * Cancel fishing (player moved or pressed cancel)
   */
  public cancelFishing(): void {
    if (this.state === FishingState.IDLE) return;

    this.events.emit('fishingCancelled');
    this.cleanupFishing();
  }

  /**
   * Clean up all fishing state
   */
  private cleanupFishing(): void {
    // Clear timers
    if (this.biteTimer) {
      this.biteTimer.destroy();
      this.biteTimer = undefined;
    }

    if (this.hookTimer) {
      this.hookTimer.destroy();
      this.hookTimer = undefined;
    }

    // Clear visual elements
    if (this.bobberTween) {
      this.bobberTween.stop();
      this.bobberTween = undefined;
    }

    if (this.bobber) {
      this.bobber.destroy();
      this.bobber = undefined;
    }

    if (this.exclamationMark) {
      this.exclamationMark.destroy();
      this.exclamationMark = undefined;
    }

    // Reset state
    this.currentSpot = null;
    this.currentFish = null;
    this.minigamePerformance = 0;

    // Small delay before allowing new fishing
    this.scene.time.delayedCall(200, () => {
      this.state = FishingState.IDLE;
      this.events.emit('fishingEnded');
    });
  }

  /**
   * Get all fish the player has caught
   */
  public getCaughtFishIds(): string[] {
    return Array.from(this.caughtFishIds);
  }

  /**
   * Check if a fish has been caught before
   */
  public hasCaughtFish(fishId: string): boolean {
    return this.caughtFishIds.has(fishId);
  }

  /**
   * Get the number of unique fish caught
   */
  public getUniqueFishCount(): number {
    return this.caughtFishIds.size;
  }

  /**
   * Get total fish types available
   */
  public getTotalFishTypes(): number {
    return Object.keys(FISH).length;
  }

  /**
   * Get collection completion percentage
   */
  public getCollectionProgress(): number {
    return (this.caughtFishIds.size / Object.keys(FISH).length) * 100;
  }

  /**
   * Load caught fish from save data
   */
  public loadCaughtFish(fishIds: string[]): void {
    this.caughtFishIds = new Set(fishIds);
  }

  /**
   * Serialize for saving
   */
  public serialize(): { caughtFish: string[] } {
    return {
      caughtFish: Array.from(this.caughtFishIds),
    };
  }

  /**
   * Deserialize from save data
   */
  public deserialize(data: { caughtFish: string[] }): void {
    if (data.caughtFish) {
      this.caughtFishIds = new Set(data.caughtFish);
    }
  }

  /**
   * Clean up the system
   */
  public destroy(): void {
    this.cleanupFishing();
    this.events.removeAllListeners();
  }
}
