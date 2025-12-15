import Phaser from 'phaser';
import {
  FragmentId,
  MemoryFragmentData,
  FragmentRequirement,
  FragmentRequirementType,
  getFragmentHexColor,
  getRequirementDescription,
} from '../data/memoryFragments';
import { MascotId } from '../data/mascots';

/**
 * MemoryFragment entity - Glowing collectible crystal
 *
 * A floating, pulsing crystal that can be collected when requirements are met.
 * Each fragment reveals part of the game's story when collected.
 */
export class MemoryFragment extends Phaser.GameObjects.Container {
  public readonly fragmentId: FragmentId;
  public readonly fragmentData: MemoryFragmentData;

  // Visual elements
  private crystal!: Phaser.GameObjects.Sprite;
  private glowEffect!: Phaser.GameObjects.Graphics;
  private pulseEffect!: Phaser.GameObjects.Graphics;
  private floatTween?: Phaser.Tweens.Tween;
  private pulseTween?: Phaser.Tweens.Tween;
  private glowTween?: Phaser.Tweens.Tween;

  // State
  private _collected: boolean = false;
  private _requirementsMet: boolean = false;
  private isPlayerNear: boolean = false;
  private interactPrompt?: Phaser.GameObjects.Container;

  // Configuration
  private readonly baseColor: number;
  private readonly interactionRange: number = 48; // pixels
  private readonly floatAmplitude: number = 4;
  private readonly floatDuration: number = 2000;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    fragmentData: MemoryFragmentData
  ) {
    super(scene, x, y);

    this.fragmentId = fragmentData.id;
    this.fragmentData = fragmentData;
    this.baseColor = getFragmentHexColor(fragmentData.color);

    // Add to scene
    scene.add.existing(this);

    // Create visual elements
    this.createVisuals();
    this.startAnimations();

    // Set depth
    this.setDepth(6);
  }

  /**
   * Create visual elements for the fragment
   */
  private createVisuals(): void {
    // Outer glow effect
    this.glowEffect = this.scene.add.graphics();
    this.updateGlowEffect(1);
    this.add(this.glowEffect);

    // Pulsing ring effect
    this.pulseEffect = this.scene.add.graphics();
    this.updatePulseEffect(0);
    this.add(this.pulseEffect);

    // Crystal sprite
    const textureKey = `fragment_${this.fragmentId}`;
    if (this.scene.textures.exists(textureKey)) {
      this.crystal = this.scene.add.sprite(0, 0, textureKey);
    } else {
      // Fallback to generic fragment texture
      this.crystal = this.scene.add.sprite(0, 0, 'fragment_generic');
    }
    this.crystal.setOrigin(0.5, 0.5);
    this.add(this.crystal);
  }

  /**
   * Update glow effect
   */
  private updateGlowEffect(alpha: number): void {
    this.glowEffect.clear();

    // Outer glow (larger, more transparent)
    this.glowEffect.fillStyle(this.baseColor, 0.15 * alpha);
    this.glowEffect.fillCircle(0, 0, 24);

    // Inner glow
    this.glowEffect.fillStyle(this.baseColor, 0.3 * alpha);
    this.glowEffect.fillCircle(0, 0, 16);

    // Core glow
    this.glowEffect.fillStyle(0xffffff, 0.2 * alpha);
    this.glowEffect.fillCircle(0, 0, 8);
  }

  /**
   * Update pulse effect (expanding ring)
   */
  private updatePulseEffect(scale: number): void {
    this.pulseEffect.clear();

    if (scale > 0) {
      const radius = 12 + scale * 20;
      const alpha = Math.max(0, 0.4 - scale * 0.4);
      this.pulseEffect.lineStyle(2, this.baseColor, alpha);
      this.pulseEffect.strokeCircle(0, 0, radius);
    }
  }

  /**
   * Start floating and pulsing animations
   */
  private startAnimations(): void {
    // Floating animation
    this.floatTween = this.scene.tweens.add({
      targets: this.crystal,
      y: -this.floatAmplitude,
      duration: this.floatDuration,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Glow pulsing animation
    this.glowTween = this.scene.tweens.add({
      targets: { alpha: 1 },
      alpha: 0.5,
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
      onUpdate: (tween) => {
        const value = tween.getValue();
        this.updateGlowEffect(value);
      },
    });

    // Pulse ring animation
    this.pulseTween = this.scene.tweens.add({
      targets: { scale: 0 },
      scale: 1,
      duration: 2000,
      repeat: -1,
      ease: 'Quad.easeOut',
      onUpdate: (tween) => {
        const value = tween.getValue();
        this.updatePulseEffect(value);
      },
    });
  }

  /**
   * Stop animations
   */
  private stopAnimations(): void {
    if (this.floatTween) {
      this.floatTween.stop();
      this.floatTween = undefined;
    }
    if (this.pulseTween) {
      this.pulseTween.stop();
      this.pulseTween = undefined;
    }
    if (this.glowTween) {
      this.glowTween.stop();
      this.glowTween = undefined;
    }
  }

  /**
   * Update proximity to player
   */
  public updateProximity(playerX: number, playerY: number): void {
    const distance = Phaser.Math.Distance.Between(this.x, this.y, playerX, playerY);
    const wasNear = this.isPlayerNear;
    this.isPlayerNear = distance <= this.interactionRange;

    if (this.isPlayerNear && !wasNear) {
      this.onPlayerEnterRange();
    } else if (!this.isPlayerNear && wasNear) {
      this.onPlayerExitRange();
    }
  }

  /**
   * Called when player enters interaction range
   */
  private onPlayerEnterRange(): void {
    if (this._collected) return;

    // Show interact prompt
    this.showInteractPrompt();

    // Emit event
    this.scene.events.emit('fragmentPlayerEnterRange', this.fragmentId);
  }

  /**
   * Called when player exits interaction range
   */
  private onPlayerExitRange(): void {
    // Hide interact prompt
    this.hideInteractPrompt();

    // Emit event
    this.scene.events.emit('fragmentPlayerExitRange', this.fragmentId);
  }

  /**
   * Show interaction prompt
   */
  private showInteractPrompt(): void {
    if (this.interactPrompt) return;

    this.interactPrompt = this.scene.add.container(0, -30);

    // Background
    const bg = this.scene.add.rectangle(0, 0, 80, 24, 0x000000, 0.7);
    bg.setStrokeStyle(1, this.baseColor);

    // Text
    const text = this.scene.add.text(0, 0, this._requirementsMet ? 'Press E' : 'Locked', {
      fontSize: '12px',
      color: this._requirementsMet ? '#ffffff' : '#ff6b6b',
    });
    text.setOrigin(0.5, 0.5);

    this.interactPrompt.add([bg, text]);
    this.add(this.interactPrompt);

    // Fade in
    this.interactPrompt.setAlpha(0);
    this.scene.tweens.add({
      targets: this.interactPrompt,
      alpha: 1,
      duration: 200,
    });
  }

  /**
   * Hide interaction prompt
   */
  private hideInteractPrompt(): void {
    if (!this.interactPrompt) return;

    this.scene.tweens.add({
      targets: this.interactPrompt,
      alpha: 0,
      duration: 150,
      onComplete: () => {
        if (this.interactPrompt) {
          this.interactPrompt.destroy();
          this.interactPrompt = undefined;
        }
      },
    });
  }

  /**
   * Attempt to collect this fragment
   * Returns true if collection was successful
   */
  public tryCollect(): boolean {
    if (this._collected) return false;
    if (!this.isPlayerNear) return false;
    if (!this._requirementsMet) {
      // Show requirements not met message
      this.scene.events.emit('fragmentRequirementsNotMet', {
        fragmentId: this.fragmentId,
        requirement: this.fragmentData.requirement,
        description: getRequirementDescription(this.fragmentData.requirement),
      });
      return false;
    }

    // Collect the fragment
    this.collect();
    return true;
  }

  /**
   * Collect the fragment with animation
   */
  private collect(): void {
    this._collected = true;

    // Hide prompt
    this.hideInteractPrompt();

    // Stop normal animations
    this.stopAnimations();

    // Play collection animation
    this.scene.tweens.add({
      targets: this.crystal,
      scale: 1.5,
      alpha: 0,
      duration: 500,
      ease: 'Quad.easeOut',
    });

    this.scene.tweens.add({
      targets: this.glowEffect,
      alpha: 0,
      duration: 500,
      ease: 'Quad.easeOut',
    });

    this.scene.tweens.add({
      targets: this.pulseEffect,
      alpha: 0,
      duration: 500,
      ease: 'Quad.easeOut',
    });

    // Create collection particles
    this.createCollectionParticles();

    // Emit collection event after animation
    this.scene.time.delayedCall(500, () => {
      this.scene.events.emit('fragmentCollected', {
        fragmentId: this.fragmentId,
        fragmentData: this.fragmentData,
      });

      // Hide self
      this.setVisible(false);
    });
  }

  /**
   * Create particle effect for collection
   */
  private createCollectionParticles(): void {
    // Create sparkle particles manually
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const particle = this.scene.add.circle(
        this.x,
        this.y,
        3,
        this.baseColor,
        1
      );
      particle.setDepth(7);

      this.scene.tweens.add({
        targets: particle,
        x: this.x + Math.cos(angle) * 40,
        y: this.y + Math.sin(angle) * 40,
        alpha: 0,
        scale: 0,
        duration: 600,
        ease: 'Quad.easeOut',
        onComplete: () => particle.destroy(),
      });
    }
  }

  /**
   * Check if requirements are met
   */
  public checkRequirements(checkData: {
    getMascotLevel: (mascotId: MascotId) => number;
    getFragmentCount: () => number;
    hasStoryFlag: (flag: string) => boolean;
  }): boolean {
    const req = this.fragmentData.requirement;

    switch (req.type) {
      case FragmentRequirementType.NONE:
        this._requirementsMet = true;
        break;

      case FragmentRequirementType.MASCOT_LEVEL:
        if (req.mascotId && req.mascotLevel) {
          const level = checkData.getMascotLevel(req.mascotId);
          this._requirementsMet = level >= req.mascotLevel;
        }
        break;

      case FragmentRequirementType.ALL_MASCOTS_LEVEL:
        if (req.allMascotsMinLevel) {
          const allMascots: MascotId[] = [
            MascotId.CATBBI,
            MascotId.DALRING,
            MascotId.MYNGMYNG,
            MascotId.HANTATPUNG,
            MascotId.SAMHANI,
            MascotId.WOONBABY,
          ];
          this._requirementsMet = allMascots.every(
            id => checkData.getMascotLevel(id) >= req.allMascotsMinLevel!
          );
        }
        break;

      case FragmentRequirementType.FRAGMENTS_COLLECTED:
        if (req.fragmentCount) {
          this._requirementsMet = checkData.getFragmentCount() >= req.fragmentCount;
        }
        break;

      case FragmentRequirementType.STORY_FLAG:
        if (req.storyFlag) {
          this._requirementsMet = checkData.hasStoryFlag(req.storyFlag);
        }
        break;

      default:
        this._requirementsMet = false;
    }

    // Update prompt if visible
    if (this.interactPrompt) {
      const text = this.interactPrompt.getAt(1) as Phaser.GameObjects.Text;
      if (text) {
        text.setText(this._requirementsMet ? 'Press E' : 'Locked');
        text.setColor(this._requirementsMet ? '#ffffff' : '#ff6b6b');
      }
    }

    return this._requirementsMet;
  }

  /**
   * Set collected state (for loading saved data)
   */
  public setCollected(collected: boolean): void {
    this._collected = collected;
    if (collected) {
      this.setVisible(false);
      this.stopAnimations();
    }
  }

  /**
   * Check if player is near
   */
  public isNearPlayer(): boolean {
    return this.isPlayerNear;
  }

  /**
   * Check if collected
   */
  public isCollected(): boolean {
    return this._collected;
  }

  /**
   * Check if requirements are met
   */
  public areRequirementsMet(): boolean {
    return this._requirementsMet;
  }

  /**
   * Get requirement data
   */
  public getRequirement(): FragmentRequirement {
    return this.fragmentData.requirement;
  }

  /**
   * Cleanup
   */
  public destroy(fromScene?: boolean): void {
    this.stopAnimations();
    if (this.interactPrompt) {
      this.interactPrompt.destroy();
    }
    super.destroy(fromScene);
  }
}
