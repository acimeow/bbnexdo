import Phaser from 'phaser';
import { MascotId } from '../data/mascots';
import { Mascot } from '../entities/Mascot';
import { HangoutSystem, HangoutActivity } from './HangoutSystem';
import { getHangoutComment, HangoutCommentType } from '../data/hangoutDialogue';

/**
 * Bonus effect types that mascots can provide during hangouts
 */
export enum HangoutBonusType {
  CROP_QUALITY = 'CROP_QUALITY', // Better quality crops
  CROP_SPEED = 'CROP_SPEED', // Faster growth
  MINING_DROPS = 'MINING_DROPS', // More mining drops
  HIDDEN_ITEMS = 'HIDDEN_ITEMS', // Find hidden items
  RARE_FISH = 'RARE_FISH', // Rare fish appear
  ALL_BONUS = 'ALL_BONUS', // Small bonus to everything
}

/**
 * Active bonus during hangout
 */
export interface ActiveBonus {
  type: HangoutBonusType;
  multiplier: number;
  mascotId: MascotId;
}

/**
 * Mascot bonus definitions
 */
const MASCOT_BONUSES: Record<MascotId, { type: HangoutBonusType; multiplier: number }> = {
  [MascotId.CATBBI]: { type: HangoutBonusType.CROP_QUALITY, multiplier: 1.5 },
  [MascotId.DALRING]: { type: HangoutBonusType.CROP_SPEED, multiplier: 1.25 },
  [MascotId.MYNGMYNG]: { type: HangoutBonusType.MINING_DROPS, multiplier: 1.5 },
  [MascotId.HANTATPUNG]: { type: HangoutBonusType.HIDDEN_ITEMS, multiplier: 2.0 },
  [MascotId.SAMHANI]: { type: HangoutBonusType.RARE_FISH, multiplier: 1.5 },
  [MascotId.WOONBABY]: { type: HangoutBonusType.ALL_BONUS, multiplier: 1.15 },
};

/**
 * Comment cooldown in milliseconds
 */
const COMMENT_COOLDOWN = 30000; // 30 seconds between comments

/**
 * Distance thresholds (in pixels)
 */
const FOLLOW_DISTANCE = 64; // Stay within 2 tiles
const MAX_FOLLOW_DISTANCE = 128; // Start following if beyond this
const MIN_FOLLOW_DISTANCE = 32; // Stop when this close

/**
 * HangoutAI - Handles mascot following behavior during hangouts
 * Manages mascot movement, comments, and bonus effects
 */
export class HangoutAI extends Phaser.Events.EventEmitter {
  private mascot: Mascot | null = null;
  private hangoutSystem: HangoutSystem;

  // Following state
  private isFollowing: boolean = false;
  private targetX: number = 0;
  private targetY: number = 0;

  // Comment system
  private lastCommentTime: number = 0;
  private commentQueue: string[] = [];

  // Active bonuses
  private activeBonuses: ActiveBonus[] = [];

  constructor(_scene: Phaser.Scene) {
    super();
    this.hangoutSystem = HangoutSystem.getInstance();
    this.setupEventListeners();
  }

  /**
   * Setup event listeners for hangout events
   */
  private setupEventListeners(): void {
    this.hangoutSystem.on('hangoutStarted', this.onHangoutStarted, this);
    this.hangoutSystem.on('hangoutEnded', this.onHangoutEnded, this);
    this.hangoutSystem.on('activityCompleted', this.onActivityCompleted, this);
  }

  /**
   * Handle hangout started event
   */
  private onHangoutStarted(data: { mascotId: MascotId; mascotName: string }): void {
    this.isFollowing = true;
    this.activateMascotBonus(data.mascotId);

    // Queue starting comment
    const comment = getHangoutComment(data.mascotId, HangoutCommentType.START);
    if (comment) {
      this.queueComment(comment);
    }

    this.emit('hangoutAIStarted', { mascotId: data.mascotId });
  }

  /**
   * Handle hangout ended event
   */
  private onHangoutEnded(data: {
    mascotId: MascotId;
    friendshipPointsAwarded: number;
    activitiesCompleted: number;
    finalMood: string;
  }): void {
    // Queue ending comment based on how it went
    const commentType =
      data.activitiesCompleted >= 5
        ? HangoutCommentType.END_GREAT
        : data.activitiesCompleted >= 2
          ? HangoutCommentType.END_GOOD
          : HangoutCommentType.END_SHORT;

    const comment = getHangoutComment(data.mascotId, commentType);
    if (comment) {
      this.queueComment(comment);
    }

    this.stopFollowing();
    this.clearBonuses();

    this.emit('hangoutAIEnded', { mascotId: data.mascotId });
  }

  /**
   * Handle activity completed event
   */
  private onActivityCompleted(data: {
    mascotId: MascotId;
    activityType: HangoutActivity;
    points: number;
    bonusApplied: boolean;
  }): void {
    // Get comment for activity
    const commentType = this.getCommentTypeForActivity(data.activityType);
    const comment = getHangoutComment(data.mascotId, commentType);
    if (comment) {
      this.queueComment(comment);
    }

    // Show bonus indicator if bonus was applied
    if (data.bonusApplied) {
      this.emit('bonusApplied', {
        mascotId: data.mascotId,
        activityType: data.activityType,
        bonusPoints: data.points,
      });
    }
  }

  /**
   * Get comment type for activity
   */
  private getCommentTypeForActivity(activity: HangoutActivity): HangoutCommentType {
    switch (activity) {
      case HangoutActivity.FARMING:
        return HangoutCommentType.FARMING;
      case HangoutActivity.MINING:
        return HangoutCommentType.MINING;
      case HangoutActivity.FISHING:
        return HangoutCommentType.FISHING;
      case HangoutActivity.EXPLORING:
        return HangoutCommentType.EXPLORING;
      case HangoutActivity.EATING:
        return HangoutCommentType.EATING;
      case HangoutActivity.TALKING:
        return HangoutCommentType.TALKING;
      default:
        return HangoutCommentType.IDLE;
    }
  }

  /**
   * Set the mascot to follow
   */
  public setMascot(mascot: Mascot): void {
    this.mascot = mascot;
    if (this.isFollowing) {
      mascot.startFollowing(this.targetX, this.targetY);
    }
  }

  /**
   * Clear mascot reference
   */
  public clearMascot(): void {
    if (this.mascot && this.isFollowing) {
      this.mascot.stopFollowing();
    }
    this.mascot = null;
  }

  /**
   * Update AI behavior - call every frame
   * @param playerX - Current player X position
   * @param playerY - Current player Y position
   * @param delta - Time since last frame in ms
   */
  public update(playerX: number, playerY: number, delta: number): void {
    if (!this.isFollowing || !this.mascot) return;

    this.targetX = playerX;
    this.targetY = playerY;

    // Update mascot following
    this.updateFollowing(playerX, playerY);

    // Check for idle comments
    this.checkIdleComment(delta);

    // Process comment queue
    this.processCommentQueue();
  }

  /**
   * Update mascot following behavior
   */
  private updateFollowing(playerX: number, playerY: number): void {
    if (!this.mascot) return;

    const distance = Phaser.Math.Distance.Between(this.mascot.x, this.mascot.y, playerX, playerY);

    if (distance > MAX_FOLLOW_DISTANCE) {
      // Calculate position behind player based on player's facing direction
      const offsetX = (Math.random() - 0.5) * FOLLOW_DISTANCE;
      const offsetY = (Math.random() - 0.5) * FOLLOW_DISTANCE;
      const targetX = playerX + offsetX;
      const targetY = playerY + offsetY;

      this.mascot.updateFollowTarget(targetX, targetY);
    } else if (distance < MIN_FOLLOW_DISTANCE) {
      // Too close, stop
      this.mascot.updateFollowTarget(this.mascot.x, this.mascot.y);
    } else {
      // Within acceptable range, occasionally adjust position
      if (Math.random() < 0.01) {
        // 1% chance per frame to adjust
        const angle = Math.random() * Math.PI * 2;
        const targetX = playerX + Math.cos(angle) * FOLLOW_DISTANCE;
        const targetY = playerY + Math.sin(angle) * FOLLOW_DISTANCE;
        this.mascot.updateFollowTarget(targetX, targetY);
      }
    }
  }

  /**
   * Check if mascot should make an idle comment
   */
  private checkIdleComment(delta: number): void {
    if (!this.mascot || !this.hangoutSystem.isInHangout()) return;

    const now = Date.now();
    if (now - this.lastCommentTime < COMMENT_COOLDOWN) return;

    // Random chance for idle comment (about once per minute)
    if (Math.random() < 0.0005 * delta) {
      const mascotId = this.hangoutSystem.getCurrentHangoutMascot();
      if (mascotId) {
        const comment = getHangoutComment(mascotId, HangoutCommentType.IDLE);
        if (comment) {
          this.queueComment(comment);
        }
      }
    }
  }

  /**
   * Queue a comment to be shown
   */
  private queueComment(comment: string): void {
    this.commentQueue.push(comment);
  }

  /**
   * Process and show queued comments
   */
  private processCommentQueue(): void {
    if (this.commentQueue.length === 0) return;

    const now = Date.now();
    if (now - this.lastCommentTime < 3000) return; // Min 3 seconds between comments

    const comment = this.commentQueue.shift();
    if (comment && this.mascot) {
      this.lastCommentTime = now;

      this.emit('mascotComment', {
        mascotId: this.mascot.mascotId,
        mascotName: this.mascot.displayName,
        comment,
        x: this.mascot.x,
        y: this.mascot.y - 60, // Above mascot
      });
    }
  }

  /**
   * Activate mascot's bonus effect
   */
  private activateMascotBonus(mascotId: MascotId): void {
    const bonusData = MASCOT_BONUSES[mascotId];
    if (bonusData) {
      const bonus: ActiveBonus = {
        type: bonusData.type,
        multiplier: bonusData.multiplier,
        mascotId,
      };
      this.activeBonuses.push(bonus);

      this.emit('bonusActivated', bonus);
    }
  }

  /**
   * Clear all active bonuses
   */
  private clearBonuses(): void {
    this.activeBonuses = [];
    this.emit('bonusesCleared');
  }

  /**
   * Check if a specific bonus type is active
   */
  public isBonusActive(type: HangoutBonusType): boolean {
    return this.activeBonuses.some(b => b.type === type);
  }

  /**
   * Get multiplier for a specific bonus type
   */
  public getBonusMultiplier(type: HangoutBonusType): number {
    const bonus = this.activeBonuses.find(b => b.type === type);
    if (bonus) return bonus.multiplier;

    // Check for ALL_BONUS
    const allBonus = this.activeBonuses.find(b => b.type === HangoutBonusType.ALL_BONUS);
    if (allBonus) return allBonus.multiplier;

    return 1.0;
  }

  /**
   * Get all active bonuses
   */
  public getActiveBonuses(): ReadonlyArray<ActiveBonus> {
    return this.activeBonuses;
  }

  /**
   * Check if currently following
   */
  public isCurrentlyFollowing(): boolean {
    return this.isFollowing;
  }

  /**
   * Stop following (internal)
   */
  private stopFollowing(): void {
    this.isFollowing = false;
    if (this.mascot) {
      this.mascot.stopFollowing();
    }
    this.commentQueue = [];
  }

  /**
   * Get current mascot
   */
  public getCurrentMascot(): Mascot | null {
    return this.mascot;
  }

  /**
   * Get distance to player
   */
  public getDistanceToPlayer(playerX: number, playerY: number): number {
    if (!this.mascot) return Infinity;
    return Phaser.Math.Distance.Between(this.mascot.x, this.mascot.y, playerX, playerY);
  }

  /**
   * Check if mascot is within helping range
   */
  public isInHelpingRange(playerX: number, playerY: number, range: number = 96): boolean {
    return this.getDistanceToPlayer(playerX, playerY) <= range;
  }

  /**
   * Trigger mascot help for an activity
   * Returns bonus multiplier if applicable
   */
  public triggerHelp(activity: HangoutActivity, playerX: number, playerY: number): number {
    if (!this.isFollowing || !this.mascot) return 1.0;
    if (!this.isInHelpingRange(playerX, playerY)) return 1.0;

    // Complete activity in hangout system
    const result = this.hangoutSystem.completeActivity(activity);
    if (!result.success) return 1.0;

    // Return appropriate bonus multiplier
    const mascotId = this.mascot.mascotId;

    switch (activity) {
      case HangoutActivity.FARMING:
        if (mascotId === MascotId.CATBBI) {
          return this.getBonusMultiplier(HangoutBonusType.CROP_QUALITY);
        } else if (mascotId === MascotId.DALRING) {
          return this.getBonusMultiplier(HangoutBonusType.CROP_SPEED);
        }
        break;
      case HangoutActivity.MINING:
        if (mascotId === MascotId.MYNGMYNG) {
          return this.getBonusMultiplier(HangoutBonusType.MINING_DROPS);
        }
        break;
      case HangoutActivity.EXPLORING:
        if (mascotId === MascotId.HANTATPUNG) {
          return this.getBonusMultiplier(HangoutBonusType.HIDDEN_ITEMS);
        }
        break;
      case HangoutActivity.FISHING:
        if (mascotId === MascotId.SAMHANI) {
          return this.getBonusMultiplier(HangoutBonusType.RARE_FISH);
        }
        break;
    }

    // Woonbaby gives small bonus to everything
    if (mascotId === MascotId.WOONBABY) {
      return this.getBonusMultiplier(HangoutBonusType.ALL_BONUS);
    }

    return 1.0;
  }

  /**
   * Cleanup
   */
  public destroy(): void {
    this.hangoutSystem.off('hangoutStarted', this.onHangoutStarted, this);
    this.hangoutSystem.off('hangoutEnded', this.onHangoutEnded, this);
    this.hangoutSystem.off('activityCompleted', this.onActivityCompleted, this);

    this.removeAllListeners();
    this.mascot = null;
    this.activeBonuses = [];
    this.commentQueue = [];
  }
}
