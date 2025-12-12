import Phaser from 'phaser';

/**
 * Player combat stats
 */
export interface CombatStats {
  hp: number;
  maxHP: number;
  attack: number;
  defense: number;
  knockbackResistance: number;
}

/**
 * Weapon data
 */
export interface WeaponData {
  id: string;
  name: string;
  damage: number;
  knockback: number;
  attackSpeed: number;       // Attacks per second
  range: number;             // Hitbox range
  energyCost: number;
}

/**
 * Default weapons
 */
export const WEAPONS: { [key: string]: WeaponData } = {
  fist: {
    id: 'fist',
    name: 'Fist',
    damage: 5,
    knockback: 50,
    attackSpeed: 2,
    range: 24,
    energyCost: 0,
  },
  rusty_sword: {
    id: 'rusty_sword',
    name: 'Rusty Sword',
    damage: 10,
    knockback: 100,
    attackSpeed: 1.5,
    range: 40,
    energyCost: 1,
  },
  iron_sword: {
    id: 'iron_sword',
    name: 'Iron Sword',
    damage: 20,
    knockback: 120,
    attackSpeed: 1.8,
    range: 45,
    energyCost: 1,
  },
  galaxy_sword: {
    id: 'galaxy_sword',
    name: 'Galaxy Sword',
    damage: 50,
    knockback: 150,
    attackSpeed: 2.5,
    range: 55,
    energyCost: 0,
  },
};

/**
 * Serialized combat data
 */
export interface SerializedCombatData {
  hp: number;
  maxHP: number;
  attack: number;
  defense: number;
  equippedWeaponId: string;
}

/**
 * CombatSystem - Manages player combat mechanics
 *
 * Features:
 * - Player HP (separate from energy)
 * - Weapon management
 * - Attack calculations
 * - Invincibility frames
 * - Knockback mechanics
 * - Death handling
 */
export class CombatSystem {
  private static instance: CombatSystem | null = null;

  // Player stats
  private hp: number = 100;
  private maxHP: number = 100;
  private baseAttack: number = 5;
  private baseDefense: number = 0;
  private knockbackResistance: number = 0;

  // Equipped weapon
  private equippedWeapon: WeaponData = WEAPONS.fist;

  // Combat state
  private isInvincible: boolean = false;
  private invincibilityTimer: number = 0;
  private invincibilityDuration: number = 1000;  // 1 second of i-frames

  private isAttacking: boolean = false;
  private attackTimer: number = 0;
  private lastAttackTime: number = 0;

  // Death state
  private isDead: boolean = false;

  // Event emitter
  public events: Phaser.Events.EventEmitter;

  private constructor() {
    this.events = new Phaser.Events.EventEmitter();
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): CombatSystem {
    if (!CombatSystem.instance) {
      CombatSystem.instance = new CombatSystem();
    }
    return CombatSystem.instance;
  }

  /**
   * Reset singleton (for testing)
   */
  public static resetInstance(): void {
    if (CombatSystem.instance) {
      CombatSystem.instance.destroy();
      CombatSystem.instance = null;
    }
  }

  // =============================================================
  // UPDATE
  // =============================================================

  /**
   * Update combat timers
   */
  public update(delta: number): void {
    // Update invincibility
    if (this.isInvincible) {
      this.invincibilityTimer -= delta;
      if (this.invincibilityTimer <= 0) {
        this.isInvincible = false;
        this.events.emit('invincibilityEnded');
      }
    }

    // Update attack animation timer
    if (this.isAttacking) {
      this.attackTimer -= delta;
      if (this.attackTimer <= 0) {
        this.isAttacking = false;
        this.events.emit('attackEnded');
      }
    }
  }

  // =============================================================
  // HP MANAGEMENT
  // =============================================================

  /**
   * Take damage from an enemy
   */
  public takeDamage(
    rawDamage: number,
    knockbackForce: number = 0,
    knockbackAngle: number = 0
  ): { damageTaken: number; died: boolean; knockbackX: number; knockbackY: number } {
    // Can't take damage if invincible or dead
    if (this.isInvincible || this.isDead) {
      return { damageTaken: 0, died: false, knockbackX: 0, knockbackY: 0 };
    }

    // Calculate actual damage after defense
    const damageTaken = Math.max(1, rawDamage - this.getTotalDefense());

    // Apply damage
    this.hp = Math.max(0, this.hp - damageTaken);

    // Start invincibility frames
    this.isInvincible = true;
    this.invincibilityTimer = this.invincibilityDuration;

    // Calculate knockback
    const knockbackMultiplier = Math.max(0, 1 - this.knockbackResistance);
    const knockbackX = Math.cos(knockbackAngle) * knockbackForce * knockbackMultiplier;
    const knockbackY = Math.sin(knockbackAngle) * knockbackForce * knockbackMultiplier;

    this.events.emit('damageTaken', {
      damage: damageTaken,
      rawDamage,
      currentHP: this.hp,
      maxHP: this.maxHP,
      knockbackX,
      knockbackY,
    });

    // Check for death
    if (this.hp <= 0) {
      this.die();
      return { damageTaken, died: true, knockbackX, knockbackY };
    }

    return { damageTaken, died: false, knockbackX, knockbackY };
  }

  /**
   * Heal HP
   */
  public heal(amount: number): number {
    if (this.isDead) return 0;

    const oldHP = this.hp;
    this.hp = Math.min(this.maxHP, this.hp + amount);
    const healed = this.hp - oldHP;

    if (healed > 0) {
      this.events.emit('healed', {
        amount: healed,
        currentHP: this.hp,
        maxHP: this.maxHP,
      });
    }

    return healed;
  }

  /**
   * Full heal
   */
  public fullHeal(): void {
    this.hp = this.maxHP;
    this.events.emit('healed', {
      amount: this.maxHP,
      currentHP: this.hp,
      maxHP: this.maxHP,
    });
  }

  /**
   * Set HP directly
   */
  public setHP(hp: number): void {
    this.hp = Math.max(0, Math.min(this.maxHP, hp));
    this.events.emit('hpChanged', {
      currentHP: this.hp,
      maxHP: this.maxHP,
    });
  }

  /**
   * Set max HP
   */
  public setMaxHP(maxHP: number): void {
    this.maxHP = Math.max(1, maxHP);
    this.hp = Math.min(this.hp, this.maxHP);
    this.events.emit('maxHPChanged', {
      currentHP: this.hp,
      maxHP: this.maxHP,
    });
  }

  // =============================================================
  // ATTACK
  // =============================================================

  /**
   * Check if player can attack
   */
  public canAttack(): boolean {
    if (this.isDead || this.isAttacking) return false;

    const now = Date.now();
    const attackCooldown = 1000 / this.equippedWeapon.attackSpeed;
    return now - this.lastAttackTime >= attackCooldown;
  }

  /**
   * Perform attack
   * Returns attack data for collision checking
   */
  public attack(playerX: number, playerY: number, facingAngle: number): {
    success: boolean;
    damage: number;
    knockback: number;
    range: number;
    hitboxX: number;
    hitboxY: number;
  } | null {
    if (!this.canAttack()) {
      return null;
    }

    this.lastAttackTime = Date.now();
    this.isAttacking = true;
    this.attackTimer = 200;  // Attack animation duration

    const damage = this.getTotalAttack();
    const knockback = this.equippedWeapon.knockback;
    const range = this.equippedWeapon.range;

    // Calculate hitbox position in front of player
    const hitboxX = playerX + Math.cos(facingAngle) * range;
    const hitboxY = playerY + Math.sin(facingAngle) * range;

    this.events.emit('attackStarted', {
      weapon: this.equippedWeapon,
      damage,
      knockback,
      range,
      hitboxX,
      hitboxY,
      facingAngle,
    });

    return {
      success: true,
      damage,
      knockback,
      range,
      hitboxX,
      hitboxY,
    };
  }

  /**
   * Get total attack damage
   */
  public getTotalAttack(): number {
    return this.baseAttack + this.equippedWeapon.damage;
  }

  /**
   * Get total defense
   */
  public getTotalDefense(): number {
    return this.baseDefense;
  }

  // =============================================================
  // WEAPON MANAGEMENT
  // =============================================================

  /**
   * Equip weapon by ID
   */
  public equipWeapon(weaponId: string): boolean {
    const weapon = WEAPONS[weaponId];
    if (weapon) {
      this.equippedWeapon = weapon;
      this.events.emit('weaponChanged', { weapon });
      return true;
    }
    return false;
  }

  /**
   * Get equipped weapon
   */
  public getEquippedWeapon(): WeaponData {
    return this.equippedWeapon;
  }

  /**
   * Get all available weapons
   */
  public static getAvailableWeapons(): WeaponData[] {
    return Object.values(WEAPONS);
  }

  // =============================================================
  // DEATH
  // =============================================================

  /**
   * Handle player death
   */
  private die(): void {
    this.isDead = true;
    this.events.emit('playerDied');
  }

  /**
   * Respawn player
   */
  public respawn(): void {
    this.isDead = false;
    this.hp = Math.floor(this.maxHP * 0.5);  // Respawn with 50% HP
    this.isInvincible = true;
    this.invincibilityTimer = this.invincibilityDuration * 2;  // Extra i-frames on respawn

    this.events.emit('playerRespawned', {
      currentHP: this.hp,
      maxHP: this.maxHP,
    });
  }

  /**
   * Full respawn (restore full HP)
   */
  public fullRespawn(): void {
    this.isDead = false;
    this.hp = this.maxHP;
    this.isInvincible = false;

    this.events.emit('playerRespawned', {
      currentHP: this.hp,
      maxHP: this.maxHP,
    });
  }

  // =============================================================
  // GETTERS
  // =============================================================

  /**
   * Get current HP
   */
  public getHP(): number {
    return this.hp;
  }

  /**
   * Get max HP
   */
  public getMaxHP(): number {
    return this.maxHP;
  }

  /**
   * Get HP percentage
   */
  public getHPPercent(): number {
    return this.hp / this.maxHP;
  }

  /**
   * Check if player is dead
   */
  public getIsDead(): boolean {
    return this.isDead;
  }

  /**
   * Check if player is invincible
   */
  public getIsInvincible(): boolean {
    return this.isInvincible;
  }

  /**
   * Check if player is attacking
   */
  public getIsAttacking(): boolean {
    return this.isAttacking;
  }

  /**
   * Get combat stats
   */
  public getCombatStats(): CombatStats {
    return {
      hp: this.hp,
      maxHP: this.maxHP,
      attack: this.getTotalAttack(),
      defense: this.getTotalDefense(),
      knockbackResistance: this.knockbackResistance,
    };
  }

  // =============================================================
  // STAT MODIFICATION
  // =============================================================

  /**
   * Set base attack
   */
  public setBaseAttack(attack: number): void {
    this.baseAttack = Math.max(0, attack);
  }

  /**
   * Set base defense
   */
  public setBaseDefense(defense: number): void {
    this.baseDefense = Math.max(0, defense);
  }

  /**
   * Set knockback resistance (0-1)
   */
  public setKnockbackResistance(resistance: number): void {
    this.knockbackResistance = Math.max(0, Math.min(1, resistance));
  }

  /**
   * Set invincibility duration
   */
  public setInvincibilityDuration(duration: number): void {
    this.invincibilityDuration = Math.max(0, duration);
  }

  // =============================================================
  // SERIALIZATION
  // =============================================================

  /**
   * Serialize combat data
   */
  public serialize(): SerializedCombatData {
    return {
      hp: this.hp,
      maxHP: this.maxHP,
      attack: this.baseAttack,
      defense: this.baseDefense,
      equippedWeaponId: this.equippedWeapon.id,
    };
  }

  /**
   * Deserialize combat data
   */
  public deserialize(data: SerializedCombatData): void {
    this.hp = data.hp;
    this.maxHP = data.maxHP;
    this.baseAttack = data.attack;
    this.baseDefense = data.defense;
    this.equipWeapon(data.equippedWeaponId);
    this.isDead = this.hp <= 0;
  }

  // =============================================================
  // CLEANUP
  // =============================================================

  /**
   * Destroy the system
   */
  public destroy(): void {
    this.events.removeAllListeners();
  }
}
