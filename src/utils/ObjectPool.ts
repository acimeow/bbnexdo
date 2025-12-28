/**
 * Object Pooling System for bbnexdo Chronicles
 *
 * Provides:
 * - Generic object pooling for any class
 * - Particle-specific pooling
 * - Automatic pool management
 * - Memory-efficient object reuse
 */

import Phaser from 'phaser';

/**
 * Interface for poolable objects
 */
export interface Poolable {
  reset(): void;
  destroy(): void;
  active: boolean;
}

/**
 * Generic Object Pool
 * Manages a pool of reusable objects to avoid garbage collection overhead
 */
export class ObjectPool<T extends Poolable> {
  private pool: T[] = [];
  private activeObjects: Set<T> = new Set();
  private factory: () => T;
  private maxSize: number;
  private growthSize: number;

  constructor(
    factory: () => T,
    initialSize: number = 10,
    maxSize: number = 100,
    growthSize: number = 10
  ) {
    this.factory = factory;
    this.maxSize = maxSize;
    this.growthSize = growthSize;

    // Pre-populate pool
    for (let i = 0; i < initialSize; i++) {
      this.pool.push(this.createObject());
    }
  }

  private createObject(): T {
    const obj = this.factory();
    obj.active = false;
    return obj;
  }

  /**
   * Get an object from the pool
   */
  public acquire(): T | null {
    let obj: T | undefined;

    if (this.pool.length > 0) {
      obj = this.pool.pop();
    } else if (this.activeObjects.size + this.pool.length < this.maxSize) {
      // Grow pool if under max size
      for (let i = 0; i < Math.min(this.growthSize, this.maxSize - this.activeObjects.size); i++) {
        this.pool.push(this.createObject());
      }
      obj = this.pool.pop();
    }

    if (obj) {
      obj.active = true;
      obj.reset();
      this.activeObjects.add(obj);
      return obj;
    }

    return null;
  }

  /**
   * Return an object to the pool
   */
  public release(obj: T): void {
    if (!this.activeObjects.has(obj)) return;

    obj.active = false;
    this.activeObjects.delete(obj);
    this.pool.push(obj);
  }

  /**
   * Release all active objects
   */
  public releaseAll(): void {
    for (const obj of this.activeObjects) {
      obj.active = false;
      this.pool.push(obj);
    }
    this.activeObjects.clear();
  }

  /**
   * Get statistics about the pool
   */
  public getStats(): { available: number; active: number; total: number; maxSize: number } {
    return {
      available: this.pool.length,
      active: this.activeObjects.size,
      total: this.pool.length + this.activeObjects.size,
      maxSize: this.maxSize
    };
  }

  /**
   * Pre-warm the pool to a specific size
   */
  public preWarm(size: number): void {
    const needed = size - (this.pool.length + this.activeObjects.size);
    for (let i = 0; i < needed && this.pool.length + this.activeObjects.size < this.maxSize; i++) {
      this.pool.push(this.createObject());
    }
  }

  /**
   * Destroy all objects and clear the pool
   */
  public destroy(): void {
    for (const obj of this.pool) {
      obj.destroy();
    }
    for (const obj of this.activeObjects) {
      obj.destroy();
    }
    this.pool = [];
    this.activeObjects.clear();
  }
}

/**
 * Simple particle for pooling
 */
export class PooledParticle implements Poolable {
  public sprite: Phaser.GameObjects.Sprite | null = null;
  public active: boolean = false;
  public velocityX: number = 0;
  public velocityY: number = 0;
  public lifetime: number = 0;
  public maxLifetime: number = 1000;
  public gravity: number = 0;
  public fadeOut: boolean = true;
  public scaleDecay: number = 0;

  constructor(scene: Phaser.Scene, texture: string = 'particle') {
    this.sprite = scene.add.sprite(0, 0, texture);
    this.sprite.setVisible(false);
    this.sprite.setDepth(500);
  }

  public reset(): void {
    this.velocityX = 0;
    this.velocityY = 0;
    this.lifetime = 0;
    this.gravity = 0;
    this.fadeOut = true;
    this.scaleDecay = 0;
    if (this.sprite) {
      this.sprite.setAlpha(1);
      this.sprite.setScale(1);
      this.sprite.setVisible(false);
    }
  }

  public spawn(x: number, y: number, config: Partial<{
    velocityX: number;
    velocityY: number;
    maxLifetime: number;
    gravity: number;
    fadeOut: boolean;
    scaleDecay: number;
    scale: number;
    tint: number;
  }> = {}): void {
    if (!this.sprite) return;

    this.sprite.setPosition(x, y);
    this.sprite.setVisible(true);
    this.velocityX = config.velocityX ?? 0;
    this.velocityY = config.velocityY ?? 0;
    this.maxLifetime = config.maxLifetime ?? 1000;
    this.gravity = config.gravity ?? 0;
    this.fadeOut = config.fadeOut ?? true;
    this.scaleDecay = config.scaleDecay ?? 0;

    if (config.scale !== undefined) {
      this.sprite.setScale(config.scale);
    }
    if (config.tint !== undefined) {
      this.sprite.setTint(config.tint);
    }
  }

  public update(delta: number): boolean {
    if (!this.active || !this.sprite) return false;

    this.lifetime += delta;

    if (this.lifetime >= this.maxLifetime) {
      return false;
    }

    // Apply physics
    this.velocityY += this.gravity * (delta / 1000);
    this.sprite.x += this.velocityX * (delta / 1000);
    this.sprite.y += this.velocityY * (delta / 1000);

    // Apply effects
    const lifeProgress = this.lifetime / this.maxLifetime;

    if (this.fadeOut) {
      this.sprite.setAlpha(1 - lifeProgress);
    }

    if (this.scaleDecay > 0) {
      const scale = this.sprite.scale * (1 - this.scaleDecay * (delta / 1000));
      this.sprite.setScale(Math.max(0.01, scale));
    }

    return true;
  }

  public destroy(): void {
    if (this.sprite) {
      this.sprite.destroy();
      this.sprite = null;
    }
  }
}

/**
 * Particle Emitter using object pooling
 */
export class PooledParticleEmitter {
  private pool: ObjectPool<PooledParticle>;
  private activeParticles: Set<PooledParticle> = new Set();

  constructor(scene: Phaser.Scene, texture: string = 'particle', poolSize: number = 50) {
    this.pool = new ObjectPool<PooledParticle>(
      () => new PooledParticle(scene, texture),
      poolSize,
      poolSize * 2,
      10
    );
  }

  /**
   * Emit a burst of particles
   */
  public emit(
    x: number,
    y: number,
    count: number,
    config: {
      speedMin?: number;
      speedMax?: number;
      angleMin?: number;
      angleMax?: number;
      lifetimeMin?: number;
      lifetimeMax?: number;
      scaleMin?: number;
      scaleMax?: number;
      gravity?: number;
      fadeOut?: boolean;
      scaleDecay?: number;
      tint?: number;
    } = {}
  ): void {
    const {
      speedMin = 50,
      speedMax = 150,
      angleMin = 0,
      angleMax = 360,
      lifetimeMin = 500,
      lifetimeMax = 1000,
      scaleMin = 0.5,
      scaleMax = 1,
      gravity = 0,
      fadeOut = true,
      scaleDecay = 0,
      tint
    } = config;

    for (let i = 0; i < count; i++) {
      const particle = this.pool.acquire();
      if (!particle) break;

      const angle = Phaser.Math.Between(angleMin, angleMax) * (Math.PI / 180);
      const speed = Phaser.Math.Between(speedMin, speedMax);

      particle.spawn(x, y, {
        velocityX: Math.cos(angle) * speed,
        velocityY: Math.sin(angle) * speed,
        maxLifetime: Phaser.Math.Between(lifetimeMin, lifetimeMax),
        gravity,
        fadeOut,
        scaleDecay,
        scale: Phaser.Math.FloatBetween(scaleMin, scaleMax),
        tint
      });

      this.activeParticles.add(particle);
    }
  }

  /**
   * Update all active particles
   */
  public update(delta: number): void {
    for (const particle of this.activeParticles) {
      if (!particle.update(delta)) {
        this.activeParticles.delete(particle);
        this.pool.release(particle);
      }
    }
  }

  /**
   * Get active particle count
   */
  public getActiveCount(): number {
    return this.activeParticles.size;
  }

  /**
   * Clear all particles
   */
  public clear(): void {
    for (const particle of this.activeParticles) {
      this.pool.release(particle);
    }
    this.activeParticles.clear();
  }

  /**
   * Destroy the emitter
   */
  public destroy(): void {
    this.clear();
    this.pool.destroy();
  }
}

/**
 * Sprite pool for frequently spawned/despawned sprites
 */
export class SpritePool {
  private pool: Phaser.GameObjects.Sprite[] = [];
  private activeSprites: Set<Phaser.GameObjects.Sprite> = new Set();
  private scene: Phaser.Scene;
  private texture: string;
  private maxSize: number;

  constructor(scene: Phaser.Scene, texture: string, initialSize: number = 10, maxSize: number = 50) {
    this.scene = scene;
    this.texture = texture;
    this.maxSize = maxSize;

    for (let i = 0; i < initialSize; i++) {
      this.pool.push(this.createSprite());
    }
  }

  private createSprite(): Phaser.GameObjects.Sprite {
    const sprite = this.scene.add.sprite(0, 0, this.texture);
    sprite.setVisible(false);
    sprite.setActive(false);
    return sprite;
  }

  public acquire(): Phaser.GameObjects.Sprite | null {
    let sprite: Phaser.GameObjects.Sprite | undefined;

    if (this.pool.length > 0) {
      sprite = this.pool.pop();
    } else if (this.activeSprites.size < this.maxSize) {
      sprite = this.createSprite();
    }

    if (sprite) {
      sprite.setVisible(true);
      sprite.setActive(true);
      sprite.setAlpha(1);
      sprite.setScale(1);
      sprite.setAngle(0);
      this.activeSprites.add(sprite);
      return sprite;
    }

    return null;
  }

  public release(sprite: Phaser.GameObjects.Sprite): void {
    if (!this.activeSprites.has(sprite)) return;

    sprite.setVisible(false);
    sprite.setActive(false);
    this.activeSprites.delete(sprite);
    this.pool.push(sprite);
  }

  public releaseAll(): void {
    for (const sprite of this.activeSprites) {
      sprite.setVisible(false);
      sprite.setActive(false);
      this.pool.push(sprite);
    }
    this.activeSprites.clear();
  }

  public getStats(): { available: number; active: number; total: number } {
    return {
      available: this.pool.length,
      active: this.activeSprites.size,
      total: this.pool.length + this.activeSprites.size
    };
  }

  public destroy(): void {
    for (const sprite of this.pool) {
      sprite.destroy();
    }
    for (const sprite of this.activeSprites) {
      sprite.destroy();
    }
    this.pool = [];
    this.activeSprites.clear();
  }
}

/**
 * Text pool for damage numbers, notifications, etc.
 */
export class TextPool {
  private pool: Phaser.GameObjects.Text[] = [];
  private activeTexts: Set<Phaser.GameObjects.Text> = new Set();
  private scene: Phaser.Scene;
  private style: Phaser.Types.GameObjects.Text.TextStyle;
  private maxSize: number;

  constructor(
    scene: Phaser.Scene,
    style: Phaser.Types.GameObjects.Text.TextStyle = {},
    initialSize: number = 10,
    maxSize: number = 30
  ) {
    this.scene = scene;
    this.style = style;
    this.maxSize = maxSize;

    for (let i = 0; i < initialSize; i++) {
      this.pool.push(this.createText());
    }
  }

  private createText(): Phaser.GameObjects.Text {
    const text = this.scene.add.text(0, 0, '', this.style);
    text.setVisible(false);
    text.setActive(false);
    return text;
  }

  public acquire(): Phaser.GameObjects.Text | null {
    let text: Phaser.GameObjects.Text | undefined;

    if (this.pool.length > 0) {
      text = this.pool.pop();
    } else if (this.activeTexts.size < this.maxSize) {
      text = this.createText();
    }

    if (text) {
      text.setVisible(true);
      text.setActive(true);
      text.setAlpha(1);
      text.setScale(1);
      this.activeTexts.add(text);
      return text;
    }

    return null;
  }

  public release(text: Phaser.GameObjects.Text): void {
    if (!this.activeTexts.has(text)) return;

    text.setVisible(false);
    text.setActive(false);
    this.activeTexts.delete(text);
    this.pool.push(text);
  }

  public releaseAll(): void {
    for (const text of this.activeTexts) {
      text.setVisible(false);
      text.setActive(false);
      this.pool.push(text);
    }
    this.activeTexts.clear();
  }

  public destroy(): void {
    for (const text of this.pool) {
      text.destroy();
    }
    for (const text of this.activeTexts) {
      text.destroy();
    }
    this.pool = [];
    this.activeTexts.clear();
  }
}

export default ObjectPool;
