import Phaser from 'phaser';
import {
  EnemyType,
  EnemyData,
  getEnemyData,
} from '../data/mining';

/**
 * Enemy state
 */
export enum EnemyState {
  IDLE = 'idle',
  PATROL = 'patrol',
  CHASE = 'chase',
  ATTACK = 'attack',
  STUNNED = 'stunned',
  DEAD = 'dead',
}

/**
 * Enemy drop when defeated
 */
export interface EnemyDrop {
  itemId: string;
  quantity: number;
}

/**
 * MineEnemy - Enemy entity in the mine
 *
 * Features:
 * - Different enemy types with unique behaviors
 * - Chase/patrol AI
 * - Contact damage
 * - Drops on defeat
 * - Flying enemies ignore obstacles
 */
export class MineEnemy extends Phaser.GameObjects.Sprite {
  // TypeScript compatibility for Phaser physics body
  declare body: Phaser.Physics.Arcade.Body;

  // Enemy properties
  public readonly enemyType: EnemyType;
  private enemyData: EnemyData;
  private currentHP: number;
  private maxHP: number;
  private difficultyMultiplier: number;

  // State
  private _state: EnemyState = EnemyState.IDLE;
  private stateTimer: number = 0;

  // Movement
  private targetX: number = 0;
  private targetY: number = 0;
  private patrolDirection: number = 1;
  private patrolTimer: number = 0;

  // Combat
  private lastAttackTime: number = 0;
  private attackCooldown: number = 1000;  // ms between attacks
  private stunTimer: number = 0;
  private stunDuration: number = 500;

  // Detection
  private detectionRange: number = 150;
  private attackRange: number = 32;

  // Ambush specific
  private isHidden: boolean = false;
  private ambushTriggered: boolean = false;

  // Event emitter
  public events: Phaser.Events.EventEmitter;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    enemyType: EnemyType,
    difficultyMultiplier: number = 1.0
  ) {
    super(scene, x, y, `enemy_${enemyType}`);

    this.enemyType = enemyType;
    this.enemyData = getEnemyData(enemyType);
    this.difficultyMultiplier = difficultyMultiplier;

    // Apply difficulty scaling
    this.maxHP = Math.floor(this.enemyData.hp * difficultyMultiplier);
    this.currentHP = this.maxHP;

    this.events = new Phaser.Events.EventEmitter();

    // Add to scene
    scene.add.existing(this);
    scene.physics.add.existing(this);

    // Configure sprite
    this.setDepth(5);
    this.setVisible(true);
    this.setAlpha(1);
    this.setTint(this.enemyData.color);

    // Configure physics body
    if (this.body) {
      this.body.setSize(24, 24);
      this.body.setOffset(4, 4);
      this.body.setCollideWorldBounds(true);

      // Flying enemies have different physics
      if (this.enemyData.isFlying) {
        this.body.setAllowGravity(false);
      }
    }

    // Initialize based on behavior
    this.initializeBehavior();
  }

  /**
   * Initialize enemy behavior
   */
  private initializeBehavior(): void {
    switch (this.enemyData.behavior) {
      case 'chase':
        this._state = EnemyState.IDLE;
        break;
      case 'patrol':
        this._state = EnemyState.PATROL;
        this.patrolTimer = 2000 + Math.random() * 2000;
        break;
      case 'ambush':
        this._state = EnemyState.IDLE;
        this.isHidden = true;
        this.setAlpha(0.3);  // Semi-transparent when hidden
        break;
    }
  }

  /**
   * Update enemy AI
   */
  public update(delta: number, playerX: number, playerY: number): void {
    if (this._state === EnemyState.DEAD) return;

    // Update state timer
    this.stateTimer += delta;

    // Handle stun
    if (this._state === EnemyState.STUNNED) {
      this.stunTimer -= delta;
      if (this.stunTimer <= 0) {
        this._state = EnemyState.IDLE;
      }
      return;
    }

    // Calculate distance to player
    const distanceToPlayer = Phaser.Math.Distance.Between(this.x, this.y, playerX, playerY);

    // Update based on behavior type
    switch (this.enemyData.behavior) {
      case 'chase':
        this.updateChase(delta, playerX, playerY, distanceToPlayer);
        break;
      case 'patrol':
        this.updatePatrol(delta, playerX, playerY, distanceToPlayer);
        break;
      case 'ambush':
        this.updateAmbush(delta, playerX, playerY, distanceToPlayer);
        break;
    }
  }

  /**
   * Update chase behavior
   */
  private updateChase(delta: number, playerX: number, playerY: number, distance: number): void {
    if (distance <= this.detectionRange) {
      this._state = EnemyState.CHASE;
      this.moveToward(playerX, playerY);
    } else {
      this._state = EnemyState.IDLE;
      this.stopMovement();
    }
  }

  /**
   * Update patrol behavior
   */
  private updatePatrol(delta: number, playerX: number, playerY: number, distance: number): void {
    if (distance <= this.detectionRange) {
      // Chase player when detected
      this._state = EnemyState.CHASE;
      this.moveToward(playerX, playerY);
    } else {
      // Patrol back and forth
      this._state = EnemyState.PATROL;
      this.patrolTimer -= delta;

      if (this.patrolTimer <= 0) {
        this.patrolDirection *= -1;
        this.patrolTimer = 2000 + Math.random() * 2000;
      }

      // Move in patrol direction
      if (this.body) {
        this.body.setVelocityX(this.enemyData.speed * this.patrolDirection * 0.5);
      }
    }
  }

  /**
   * Update ambush behavior
   */
  private updateAmbush(delta: number, playerX: number, playerY: number, distance: number): void {
    if (this.isHidden) {
      // Wait for player to get close
      if (distance <= this.detectionRange * 0.5) {
        this.triggerAmbush();
      }
    } else {
      // Chase after revealing
      if (distance <= this.detectionRange) {
        this._state = EnemyState.CHASE;
        this.moveToward(playerX, playerY);
      } else {
        this._state = EnemyState.IDLE;
        this.stopMovement();
      }
    }
  }

  /**
   * Trigger ambush reveal
   */
  private triggerAmbush(): void {
    this.isHidden = false;
    this.ambushTriggered = true;

    // Flash effect
    this.scene.tweens.add({
      targets: this,
      alpha: 1,
      duration: 200,
    });

    // Jump toward player
    if (this.body) {
      this.body.setVelocityY(-150);
    }

    this.events.emit('ambushTriggered');
  }

  /**
   * Move toward a target position
   */
  private moveToward(targetX: number, targetY: number): void {
    if (!this.body) return;

    const angle = Phaser.Math.Angle.Between(this.x, this.y, targetX, targetY);
    const speed = this.enemyData.speed;

    this.body.setVelocity(
      Math.cos(angle) * speed,
      Math.sin(angle) * speed
    );

    // Flip sprite based on direction
    this.setFlipX(targetX < this.x);
  }

  /**
   * Stop movement
   */
  private stopMovement(): void {
    if (this.body) {
      this.body.setVelocity(0, 0);
    }
  }

  /**
   * Take damage from player attack
   */
  public takeDamage(damage: number, knockbackX: number = 0, knockbackY: number = 0): {
    killed: boolean;
    drops: EnemyDrop[];
  } {
    if (this._state === EnemyState.DEAD) {
      return { killed: false, drops: [] };
    }

    this.currentHP -= damage;

    // Visual feedback
    this.flashRed();

    // Apply knockback
    if (this.body && (knockbackX !== 0 || knockbackY !== 0)) {
      this.body.setVelocity(knockbackX, knockbackY);
      this._state = EnemyState.STUNNED;
      this.stunTimer = this.stunDuration;
    }

    this.events.emit('damaged', {
      damage,
      currentHP: this.currentHP,
      maxHP: this.maxHP,
    });

    if (this.currentHP <= 0) {
      return this.die();
    }

    return { killed: false, drops: [] };
  }

  /**
   * Flash red when damaged
   */
  private flashRed(): void {
    this.setTint(0xff0000);
    this.scene.time.delayedCall(100, () => {
      if (this.active && this._state !== EnemyState.DEAD) {
        this.setTint(this.enemyData.color);
      }
    });
  }

  /**
   * Enemy death
   */
  private die(): { killed: boolean; drops: EnemyDrop[] } {
    this._state = EnemyState.DEAD;
    this.stopMovement();

    const drops = this.calculateDrops();

    this.events.emit('died', {
      enemyType: this.enemyType,
      drops,
      xpValue: Math.floor(this.enemyData.xpValue * this.difficultyMultiplier),
    });

    // Death animation
    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      scale: 0.5,
      duration: 300,
      onComplete: () => {
        this.destroy();
      },
    });

    return { killed: true, drops };
  }

  /**
   * Calculate drops on death
   */
  private calculateDrops(): EnemyDrop[] {
    const drops: EnemyDrop[] = [];

    if (Math.random() < this.enemyData.dropChance) {
      drops.push({
        itemId: this.enemyData.dropItemId,
        quantity: 1,
      });
    }

    return drops;
  }

  /**
   * Get contact damage
   */
  public getContactDamage(): number {
    return Math.floor(this.enemyData.damage * this.difficultyMultiplier);
  }

  /**
   * Get knockback force
   */
  public getKnockback(): number {
    return this.enemyData.knockback;
  }

  /**
   * Check if enemy can attack (cooldown)
   */
  public canAttack(): boolean {
    const now = Date.now();
    if (now - this.lastAttackTime >= this.attackCooldown) {
      this.lastAttackTime = now;
      return true;
    }
    return false;
  }

  /**
   * Get current HP
   */
  public getHP(): number {
    return this.currentHP;
  }

  /**
   * Get max HP
   */
  public getMaxHP(): number {
    return this.maxHP;
  }

  /**
   * Get current state
   */
  public getState(): EnemyState {
    return this._state;
  }

  /**
   * Check if enemy is alive
   */
  public isAlive(): boolean {
    return this._state !== EnemyState.DEAD;
  }

  /**
   * Check if enemy is flying
   */
  public isFlying(): boolean {
    return this.enemyData.isFlying;
  }

  /**
   * Get enemy display name
   */
  public getDisplayName(): string {
    return this.enemyData.displayName;
  }

  /**
   * Get enemy data
   */
  public getEnemyData(): EnemyData {
    return this.enemyData;
  }

  /**
   * Clean up
   */
  public destroy(fromScene?: boolean): void {
    this.events.removeAllListeners();
    super.destroy(fromScene);
  }
}
