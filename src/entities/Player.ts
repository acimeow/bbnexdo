import Phaser from 'phaser';
import { ToolSystem } from '../systems/ToolSystem';

export type Direction = 'up' | 'down' | 'left' | 'right';

export class Player extends Phaser.GameObjects.Sprite {
  declare body: Phaser.Physics.Arcade.Body;
  private speed: number = 160;
  private currentDirection: Direction = 'down';
  private toolSystem: ToolSystem | null = null;
  private isUsingTool: boolean = false;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'player');

    // Add to scene
    scene.add.existing(this as any);
    scene.physics.add.existing(this as any);

    // Set up physics body
    this.body = this.body as Phaser.Physics.Arcade.Body;
    this.body.setSize(16, 16);
    this.body.setOffset(8, 24); // Offset for top-down view (centered at feet)
    this.body.setCollideWorldBounds(true);

    // Initialize animations if they exist
    this.createAnimations();
  }

  /**
   * Create walking animations for all four directions
   */
  private createAnimations(): void {
    const anims = this.scene.anims;

    // Check if animations already exist to avoid recreating them
    if (!anims.exists('idle_down')) {
      // For now, we'll create simple frame-based animations
      // In a real game, these would use sprite sheets

      // Idle states (single frame)
      anims.create({
        key: 'idle_down',
        frames: [{ key: 'player', frame: 0 }],
        frameRate: 1,
      });

      anims.create({
        key: 'idle_up',
        frames: [{ key: 'player', frame: 0 }],
        frameRate: 1,
      });

      anims.create({
        key: 'idle_left',
        frames: [{ key: 'player', frame: 0 }],
        frameRate: 1,
      });

      anims.create({
        key: 'idle_right',
        frames: [{ key: 'player', frame: 0 }],
        frameRate: 1,
      });

      // Walking animations (would normally cycle through frames)
      anims.create({
        key: 'walk_down',
        frames: [{ key: 'player', frame: 0 }],
        frameRate: 8,
        repeat: -1,
      });

      anims.create({
        key: 'walk_up',
        frames: [{ key: 'player', frame: 0 }],
        frameRate: 8,
        repeat: -1,
      });

      anims.create({
        key: 'walk_left',
        frames: [{ key: 'player', frame: 0 }],
        frameRate: 8,
        repeat: -1,
      });

      anims.create({
        key: 'walk_right',
        frames: [{ key: 'player', frame: 0 }],
        frameRate: 8,
        repeat: -1,
      });
    }

    // Start with idle animation
    this.play('idle_down');
  }

  /**
   * Set the tool system for the player
   */
  public setToolSystem(toolSystem: ToolSystem): void {
    this.toolSystem = toolSystem;

    // Listen for tool animation completion
    toolSystem.events.on('toolAnimationComplete', () => {
      this.isUsingTool = false;
    });
  }

  /**
   * Update player movement based on velocity
   * @param velocityX Horizontal velocity
   * @param velocityY Vertical velocity
   */
  public updateMovement(velocityX: number, velocityY: number): void {
    // Prevent movement during tool use
    if (this.isUsingTool) {
      this.body.setVelocity(0, 0);
      return;
    }

    // Set velocity
    this.body.setVelocity(velocityX, velocityY);

    // Normalize diagonal movement
    if (velocityX !== 0 && velocityY !== 0) {
      this.body.setVelocity(
        velocityX * Math.SQRT1_2,
        velocityY * Math.SQRT1_2
      );
    }

    // Update animation based on movement
    this.updateAnimation(velocityX, velocityY);
  }

  /**
   * Update animation based on movement direction
   */
  private updateAnimation(velocityX: number, velocityY: number): void {
    const isMoving = velocityX !== 0 || velocityY !== 0;

    if (!isMoving) {
      // Play idle animation
      this.play(`idle_${this.currentDirection}`, true);
      return;
    }

    // Determine direction (prioritize vertical movement)
    if (velocityY > 0) {
      this.currentDirection = 'down';
    } else if (velocityY < 0) {
      this.currentDirection = 'up';
    } else if (velocityX < 0) {
      this.currentDirection = 'left';
    } else if (velocityX > 0) {
      this.currentDirection = 'right';
    }

    // Play walking animation
    this.play(`walk_${this.currentDirection}`, true);
  }

  /**
   * Get the player's current facing direction
   */
  public getDirection(): Direction {
    return this.currentDirection;
  }

  /**
   * Get the player's movement speed
   */
  public getSpeed(): number {
    return this.speed;
  }

  /**
   * Set the player's movement speed
   */
  public setSpeed(speed: number): void {
    this.speed = speed;
  }

  /**
   * Stop the player's movement
   */
  public stopMovement(): void {
    this.body.setVelocity(0, 0);
    this.play(`idle_${this.currentDirection}`, true);
  }

  /**
   * Get the player's physics body
   */
  public getBody(): Phaser.Physics.Arcade.Body {
    return this.body;
  }

  /**
   * Use the currently equipped tool
   */
  public useTool(): boolean {
    if (!this.toolSystem) {
      return false;
    }

    if (this.isUsingTool) {
      return false;
    }

    // Calculate target tile based on facing direction
    const target = this.toolSystem.getTargetTile(this.x, this.y, this.currentDirection);

    // Use the tool
    const result = this.toolSystem.useTool(target.tileX, target.tileY, this.currentDirection);

    if (result.success) {
      this.isUsingTool = true;
      this.playToolAnimation();
    }

    return result.success;
  }

  /**
   * Play tool swing animation
   */
  private playToolAnimation(): void {
    // Create a simple tool swing animation
    // In the future, this can be expanded to show actual tool sprites
    const originalScale = this.scaleX;

    // Quick scale animation to simulate a swing
    this.scene.tweens.add({
      targets: this,
      scaleX: originalScale * 1.2,
      scaleY: originalScale * 1.2,
      duration: 100,
      yoyo: true,
      ease: 'Quad.easeOut',
    });

    // Play attack animation based on direction
    const animKey = `tool_${this.currentDirection}`;
    if (this.scene.anims.exists(animKey)) {
      this.play(animKey);
    }
  }

  /**
   * Check if player is using a tool
   */
  public isToolActive(): boolean {
    return this.isUsingTool;
  }

  /**
   * Set direction manually (useful for tool targeting)
   */
  public setDirection(direction: Direction): void {
    this.currentDirection = direction;
    this.play(`idle_${direction}`, true);
  }
}
