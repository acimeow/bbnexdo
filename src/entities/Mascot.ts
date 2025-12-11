import Phaser from 'phaser';
import { MascotId, SchedulePoint, getMascotName, MascotActivity } from '../data/schedules';
import { calculateGiftPoints, GiftPreference } from '../data/mascots';
import { MapId } from '../data/maps';
import { GiftSystem, GiftResult } from '../systems/GiftSystem';
import { FriendshipSystem } from '../systems/FriendshipSystem';

/**
 * AI state for mascot behavior
 */
export enum MascotState {
  IDLE = 'IDLE',
  WALKING = 'WALKING',
  TALKING = 'TALKING',
  FOLLOWING = 'FOLLOWING',
  RECEIVING_GIFT = 'RECEIVING_GIFT',
}

/**
 * Location data for a mascot
 */
export interface MascotLocation {
  x: number;
  y: number;
  mapId: MapId;
}

/**
 * Mascot NPC entity with AI behavior
 * Extends Phaser sprite to be rendered in the game world
 */
export class Mascot extends Phaser.GameObjects.Sprite {
  // TypeScript compatibility for Phaser physics body
  declare body: Phaser.Physics.Arcade.Body;

  public readonly mascotId: MascotId;
  public readonly displayName: string;

  // Location tracking
  private _currentLocation: MascotLocation;
  private _targetLocation: { x: number; y: number } | null = null;

  // Schedule and activity
  private _currentSchedulePoint: SchedulePoint | null = null;
  private _currentActivity: MascotActivity = MascotActivity.IDLE;

  // Friendship system
  private _friendshipLevel: number = 1;
  private _friendshipPoints: number = 0;

  // AI state
  private _state: MascotState = MascotState.IDLE;
  private _isFollowing: boolean = false;

  // Movement
  private readonly moveSpeed: number = 80;
  private readonly followDistance: number = 64; // pixels
  private _path: Array<{ x: number; y: number }> = [];
  private _pathIndex: number = 0;

  // Dialogue/interaction
  private _lastInteractionTime: number = 0;
  private readonly interactionCooldown: number = 1000; // ms

  // Idle behavior
  private _idleTimer: number = 0;
  private readonly idleInterval: number = 3000; // Move every 3 seconds when idle
  private readonly idleRange: number = 2; // tiles

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    mascotId: MascotId,
    mapId: MapId
  ) {
    super(scene, x, y, `mascot_${mascotId}`);

    this.mascotId = mascotId;
    this.displayName = getMascotName(mascotId);

    // Set initial location
    this._currentLocation = { x, y, mapId };

    // Add to scene
    scene.add.existing(this);
    scene.physics.add.existing(this);

    // Configure sprite
    this.setDepth(5);
    this.setVisible(true);
    this.setAlpha(1);

    // Configure physics body
    if (this.body) {
      this.body.setSize(24, 32);
      this.body.setOffset(4, 16);
    }
  }

  /**
   * Update mascot AI and behavior
   * Called every frame
   */
  public update(delta: number): void {
    switch (this._state) {
      case MascotState.IDLE:
        this.updateIdle(delta);
        break;
      case MascotState.WALKING:
        this.updateWalking(delta);
        break;
      case MascotState.FOLLOWING:
        this.updateFollowing(delta);
        break;
      case MascotState.TALKING:
        // No movement during talking
        this.body.setVelocity(0, 0);
        break;
      case MascotState.RECEIVING_GIFT:
        // No movement during gift reaction
        this.body.setVelocity(0, 0);
        break;
    }

    // Update location tracking
    this._currentLocation.x = this.x;
    this._currentLocation.y = this.y;
  }

  /**
   * Idle behavior - small random movements
   */
  private updateIdle(delta: number): void {
    this._idleTimer += delta;

    if (this._idleTimer >= this.idleInterval) {
      this._idleTimer = 0;

      // Random chance to move
      if (Math.random() < 0.3) {
        const tileSize = 32;
        const offsetX = (Math.random() * 2 - 1) * this.idleRange * tileSize;
        const offsetY = (Math.random() * 2 - 1) * this.idleRange * tileSize;

        const targetX = this.x + offsetX;
        const targetY = this.y + offsetY;

        this.moveTo(targetX, targetY);
      }
    }

    // Stop if no target
    if (!this._targetLocation) {
      this.body.setVelocity(0, 0);
    }
  }

  /**
   * Walking behavior - move toward target
   */
  private updateWalking(_delta: number): void {
    if (!this._targetLocation) {
      this.setMascotState(MascotState.IDLE);
      return;
    }

    const distance = Phaser.Math.Distance.Between(
      this.x,
      this.y,
      this._targetLocation.x,
      this._targetLocation.y
    );

    // Reached target
    if (distance < 5) {
      this.body.setVelocity(0, 0);
      this._targetLocation = null;

      // Move to next waypoint if following a path
      if (this._path.length > 0 && this._pathIndex < this._path.length - 1) {
        this._pathIndex++;
        const nextPoint = this._path[this._pathIndex];
        this._targetLocation = { x: nextPoint.x, y: nextPoint.y };
      } else {
        this._path = [];
        this._pathIndex = 0;
        this.setMascotState(MascotState.IDLE);
      }
      return;
    }

    // Move toward target
    const angle = Phaser.Math.Angle.Between(
      this.x,
      this.y,
      this._targetLocation.x,
      this._targetLocation.y
    );

    this.body.setVelocity(
      Math.cos(angle) * this.moveSpeed,
      Math.sin(angle) * this.moveSpeed
    );
  }

  /**
   * Following behavior - stay near player
   */
  private updateFollowing(_delta: number): void {
    // This will be implemented when player reference is available
    // For now, just use walking behavior
    this.updateWalking(_delta);
  }

  /**
   * Move to a specific location
   */
  public moveTo(x: number, y: number): void {
    this._targetLocation = { x, y };
    if (this._state !== MascotState.FOLLOWING) {
      this.setMascotState(MascotState.WALKING);
    }
  }

  /**
   * Move to a waypoint path
   */
  public followPath(path: Array<{ x: number; y: number }>): void {
    if (path.length === 0) return;

    this._path = path;
    this._pathIndex = 0;
    this._targetLocation = { x: path[0].x, y: path[0].y };
    this.setMascotState(MascotState.WALKING);
  }

  /**
   * Set mascot to follow schedule point
   */
  public setSchedulePoint(point: SchedulePoint): void {
    this._currentSchedulePoint = point;
    this._currentActivity = point.activity;

    const tileSize = 32;
    const targetX = point.x * tileSize;
    const targetY = point.y * tileSize;

    // Only move if we're not already there
    const distance = Phaser.Math.Distance.Between(this.x, this.y, targetX, targetY);
    if (distance > 5) {
      this.moveTo(targetX, targetY);
    }
  }

  /**
   * Handle player interaction - triggers dialogue
   */
  public interact(): boolean {
    const now = Date.now();
    if (now - this._lastInteractionTime < this.interactionCooldown) {
      return false;
    }

    this._lastInteractionTime = now;
    this.setMascotState(MascotState.TALKING);

    // Emit event for GameScene to handle dialogue
    this.scene.events.emit('mascotInteract', {
      mascotId: this.mascotId,
      friendshipLevel: this._friendshipLevel,
      mapId: this._currentLocation.mapId,
    });

    // Listen for dialogue end to return to previous state
    const onDialogueEnd = () => {
      if (this._state === MascotState.TALKING) {
        this.setMascotState(this._isFollowing ? MascotState.FOLLOWING : MascotState.IDLE);
      }
      this.scene.events.off('dialogueEnd', onDialogueEnd);
    };

    this.scene.events.once('dialogueEnd', onDialogueEnd);

    return true;
  }

  /**
   * Receive a gift from the player
   * Uses GiftSystem for full gift logic including inventory consumption
   */
  public receiveGift(itemId: string): GiftResult {
    const giftSystem = GiftSystem.getInstance();
    const result = giftSystem.giveGift(this.mascotId, itemId);

    if (result.success) {
      // Set state to receiving gift
      this.setMascotState(MascotState.RECEIVING_GIFT);

      // Play reaction animation based on preference
      this.playGiftReaction(result.preference);

      // Sync local friendship data with FriendshipSystem
      const friendshipSystem = FriendshipSystem.getInstance();
      this._friendshipLevel = friendshipSystem.getLevel(this.mascotId);
      this._friendshipPoints = friendshipSystem.getPoints(this.mascotId);

      // Emit event with response for dialogue
      this.scene.events.emit('mascotGiftResponse', {
        mascotId: this.mascotId,
        result,
      });

      // Return to idle after animation
      this.scene.time.delayedCall(2000, () => {
        if (this._state === MascotState.RECEIVING_GIFT) {
          this.setMascotState(this._isFollowing ? MascotState.FOLLOWING : MascotState.IDLE);
        }
      });
    } else {
      // Emit event for response even on failure (already gifted, no item, etc.)
      this.scene.events.emit('mascotGiftResponse', {
        mascotId: this.mascotId,
        result,
      });
    }

    return result;
  }

  /**
   * Legacy receive gift method for backwards compatibility
   */
  public receiveGiftLegacy(itemId: string): number {
    const points = calculateGiftPoints(this.mascotId, itemId);
    this.addFriendshipPoints(points);
    return points;
  }

  /**
   * Play reaction animation based on gift preference
   */
  private playGiftReaction(preference: GiftPreference): void {
    // Emit reaction event for UI to show emote
    const emoteMap: Record<GiftPreference, string> = {
      [GiftPreference.LOVED]: 'love',
      [GiftPreference.LIKED]: 'happy',
      [GiftPreference.NEUTRAL]: 'neutral',
      [GiftPreference.DISLIKED]: 'sad',
      [GiftPreference.HATED]: 'angry',
    };

    this.scene.events.emit('mascotEmote', {
      mascotId: this.mascotId,
      emote: emoteMap[preference],
      x: this.x,
      y: this.y - 40, // Above mascot's head
    });

    // Simple bounce animation for positive reactions
    if (preference === GiftPreference.LOVED || preference === GiftPreference.LIKED) {
      this.scene.tweens.add({
        targets: this,
        y: this.y - 10,
        duration: 150,
        yoyo: true,
        repeat: 1,
        ease: 'Sine.easeOut',
      });
    }
  }

  /**
   * Check if this mascot can receive a gift today
   */
  public canReceiveGift(): boolean {
    const giftSystem = GiftSystem.getInstance();
    return giftSystem.canGiveGift(this.mascotId);
  }

  /**
   * Start following the player (hangout mode)
   */
  public startFollowing(playerX: number, playerY: number): void {
    this._isFollowing = true;
    this.setMascotState(MascotState.FOLLOWING);
    this.moveTo(playerX, playerY);
  }

  /**
   * Stop following the player
   */
  public stopFollowing(): void {
    this._isFollowing = false;
    this.setMascotState(MascotState.IDLE);
    this._targetLocation = null;
  }

  /**
   * Update following target position
   */
  public updateFollowTarget(playerX: number, playerY: number): void {
    if (!this._isFollowing) return;

    const distance = Phaser.Math.Distance.Between(this.x, this.y, playerX, playerY);

    // Only move if player is too far away
    if (distance > this.followDistance) {
      this.moveTo(playerX, playerY);
    } else {
      // Stop if close enough
      this.body.setVelocity(0, 0);
    }
  }

  /**
   * Add friendship points and check for level up
   */
  private addFriendshipPoints(points: number): void {
    this._friendshipPoints += points;

    // Check for level up (100 points per level, max level 10)
    const pointsPerLevel = 100;
    const newLevel = Math.min(10, Math.floor(this._friendshipPoints / pointsPerLevel) + 1);

    if (newLevel > this._friendshipLevel) {
      this._friendshipLevel = newLevel;
      this.scene.events.emit('friendshipLevelUp', this.mascotId, this._friendshipLevel);
    }
  }

  /**
   * Set AI state (renamed to avoid conflict with Phaser's setState)
   */
  private setMascotState(state: MascotState): void {
    this._state = state;
  }

  // Getters
  public getCurrentLocation(): MascotLocation {
    return { ...this._currentLocation };
  }

  public getCurrentActivity(): MascotActivity {
    return this._currentActivity;
  }

  public getState(): MascotState {
    return this._state;
  }

  public isFollowing(): boolean {
    return this._isFollowing;
  }

  public getFriendshipLevel(): number {
    return this._friendshipLevel;
  }

  public getFriendshipPoints(): number {
    return this._friendshipPoints;
  }

  public getCurrentSchedulePoint(): SchedulePoint | null {
    return this._currentSchedulePoint;
  }

  // Setters
  public setFriendshipLevel(level: number): void {
    this._friendshipLevel = Math.max(1, Math.min(10, level));
  }

  public setFriendshipPoints(points: number): void {
    this._friendshipPoints = Math.max(0, points);
  }

  /**
   * Teleport mascot to a new location
   */
  public teleportTo(x: number, y: number, mapId: MapId): void {
    this.x = x;
    this.y = y;
    this._currentLocation = { x, y, mapId };
    this._targetLocation = null;
    this.body.setVelocity(0, 0);
  }

  /**
   * Check if mascot is near a position
   */
  public isNearPosition(x: number, y: number, range: number = 64): boolean {
    const distance = Phaser.Math.Distance.Between(this.x, this.y, x, y);
    return distance <= range;
  }

  /**
   * Cleanup
   */
  public destroy(fromScene?: boolean): void {
    this._targetLocation = null;
    this._path = [];
    super.destroy(fromScene);
  }
}
