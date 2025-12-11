import Phaser from 'phaser';
import { MapId, SpawnPointId, TransitionType, TransitionZoneData } from '../data/maps';

/**
 * TransitionZone - Invisible trigger area for map transitions
 * Extends Phaser.GameObjects.Zone for overlap detection
 */
export class TransitionZone extends Phaser.GameObjects.Zone {
  private targetMapId: MapId;
  private targetSpawnId: SpawnPointId;
  private transitionType: TransitionType;
  private label?: string;
  private promptText?: Phaser.GameObjects.Text;
  private isPlayerNearby: boolean = false;

  // Event emitter
  public events: Phaser.Events.EventEmitter;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    width: number,
    height: number,
    data: TransitionZoneData
  ) {
    super(scene, x, y, width, height);

    this.targetMapId = data.targetMapId;
    this.targetSpawnId = data.targetSpawnId;
    this.transitionType = data.type;
    this.label = data.label;
    this.events = new Phaser.Events.EventEmitter();

    // Add to scene
    scene.add.existing(this);
    scene.physics.add.existing(this);

    // Create prompt for DOOR type
    if (this.transitionType === TransitionType.DOOR && this.label) {
      this.createPrompt();
    }
  }

  /**
   * Create interaction prompt text
   */
  private createPrompt(): void {
    this.promptText = this.scene.add.text(this.x, this.y - 20, `Press E: ${this.label}`, {
      fontSize: '14px',
      color: '#ffffff',
      backgroundColor: '#000000',
      padding: { x: 6, y: 4 },
    });
    this.promptText.setOrigin(0.5);
    this.promptText.setDepth(100);
    this.promptText.setScrollFactor(1); // Follow world, not camera
    this.promptText.setVisible(false);
  }

  /**
   * Update prompt visibility based on player proximity
   */
  public updateProximity(playerX: number, playerY: number, nearbyRange: number = 40): void {
    if (!this.promptText) return;

    const distance = Phaser.Math.Distance.Between(this.x, this.y, playerX, playerY);
    const wasNearby = this.isPlayerNearby;
    this.isPlayerNearby = distance <= nearbyRange;

    if (this.isPlayerNearby !== wasNearby) {
      this.promptText.setVisible(this.isPlayerNearby);

      if (this.isPlayerNearby) {
        this.events.emit('playerEnterRange');
      } else {
        this.events.emit('playerExitRange');
      }
    }
  }

  /**
   * Check if player overlaps this zone
   */
  public checkOverlap(playerX: number, playerY: number): boolean {
    const bounds = this.getBounds();
    return bounds.contains(playerX, playerY);
  }

  /**
   * Get transition data
   */
  public getTransitionData(): { targetMapId: MapId; targetSpawnId: SpawnPointId; type: TransitionType } {
    return {
      targetMapId: this.targetMapId,
      targetSpawnId: this.targetSpawnId,
      type: this.transitionType,
    };
  }

  /**
   * Check if player can trigger transition
   */
  public canTrigger(playerX: number, playerY: number, interactionPressed: boolean): boolean {
    const overlapping = this.checkOverlap(playerX, playerY);

    if (this.transitionType === TransitionType.WALK) {
      return overlapping;
    } else if (this.transitionType === TransitionType.DOOR) {
      return overlapping && this.isPlayerNearby && interactionPressed;
    }

    return false;
  }

  /**
   * Get target map ID
   */
  public getTargetMapId(): MapId {
    return this.targetMapId;
  }

  /**
   * Get target spawn ID
   */
  public getTargetSpawnId(): SpawnPointId {
    return this.targetSpawnId;
  }

  /**
   * Get transition type
   */
  public getTransitionType(): TransitionType {
    return this.transitionType;
  }

  /**
   * Check if player is nearby (for DOOR prompts)
   */
  public isNearby(): boolean {
    return this.isPlayerNearby;
  }

  /**
   * Clean up
   */
  public destroy(fromScene?: boolean): void {
    if (this.promptText) {
      this.promptText.destroy();
    }
    this.events.removeAllListeners();
    super.destroy(fromScene);
  }
}
