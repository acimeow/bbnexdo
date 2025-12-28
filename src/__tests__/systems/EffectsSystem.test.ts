import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import '../setup';
import { EffectsSystem } from '../../systems/EffectsSystem';
import { ParticleType } from '../../effects/Particles';

describe('EffectsSystem', () => {
  let effectsSystem: EffectsSystem;
  let mockScene: any;

  beforeEach(() => {
    // Reset singleton
    EffectsSystem.resetInstance();

    // Create mock scene
    mockScene = {
      add: {
        circle: vi.fn(() => ({
          setDepth: vi.fn().mockReturnThis(),
          setStrokeStyle: vi.fn().mockReturnThis(),
          destroy: vi.fn(),
        })),
        rectangle: vi.fn(() => ({
          setDepth: vi.fn().mockReturnThis(),
          destroy: vi.fn(),
        })),
        triangle: vi.fn(() => ({
          setDepth: vi.fn().mockReturnThis(),
          destroy: vi.fn(),
        })),
        text: vi.fn(() => ({
          setOrigin: vi.fn().mockReturnThis(),
          setDepth: vi.fn().mockReturnThis(),
          destroy: vi.fn(),
        })),
        graphics: vi.fn(() => ({
          setDepth: vi.fn().mockReturnThis(),
          setScrollFactor: vi.fn().mockReturnThis(),
          fillStyle: vi.fn().mockReturnThis(),
          fillRect: vi.fn().mockReturnThis(),
          destroy: vi.fn(),
        })),
      },
      tweens: {
        add: vi.fn((config) => {
          // Simulate immediate completion for testing
          if (config.onComplete) {
            setTimeout(() => config.onComplete(), 0);
          }
          return { stop: vi.fn() };
        }),
      },
      cameras: {
        main: {
          width: 800,
          height: 600,
          flash: vi.fn(),
          shake: vi.fn(),
          fadeIn: vi.fn(),
          fadeOut: vi.fn(),
        },
      },
      time: {
        delayedCall: vi.fn((delay, callback) => {
          setTimeout(callback, 0);
          return { destroy: vi.fn() };
        }),
      },
    };

    effectsSystem = EffectsSystem.getInstance();
    effectsSystem.initialize(mockScene);
  });

  afterEach(() => {
    effectsSystem.destroy();
    EffectsSystem.resetInstance();
  });

  describe('Singleton pattern', () => {
    it('should return same instance on multiple getInstance calls', () => {
      const instance1 = EffectsSystem.getInstance();
      const instance2 = EffectsSystem.getInstance();
      expect(instance1).toBe(instance2);
    });

    it('should create new instance after resetInstance', () => {
      const instance1 = EffectsSystem.getInstance();
      EffectsSystem.resetInstance();
      const instance2 = EffectsSystem.getInstance();
      expect(instance1).not.toBe(instance2);
    });
  });

  describe('initialize', () => {
    it('should set scene reference', () => {
      expect(effectsSystem.getScene()).toBe(mockScene);
    });

    it('should be initialized after calling initialize', () => {
      expect(effectsSystem.isInitialized()).toBe(true);
    });

    it('should not be initialized before calling initialize', () => {
      EffectsSystem.resetInstance();
      const newSystem = EffectsSystem.getInstance();
      expect(newSystem.isInitialized()).toBe(false);
    });
  });

  describe('spawnParticles', () => {
    it('should create particles at specified location', () => {
      effectsSystem.spawnParticles(ParticleType.SPARKLE, 100, 200);

      // Should create circle particles for SPARKLE type
      expect(mockScene.add.circle).toHaveBeenCalled();
    });

    it('should create rectangle particles for appropriate types', () => {
      effectsSystem.spawnParticles(ParticleType.MINING, 100, 200);

      expect(mockScene.add.rectangle).toHaveBeenCalled();
    });

    it('should emit particlesSpawned event', () => {
      const listener = vi.fn();
      effectsSystem.events.on('particlesSpawned', listener);

      effectsSystem.spawnParticles(ParticleType.DUST, 50, 75);

      expect(listener).toHaveBeenCalledWith(
        expect.objectContaining({
          type: ParticleType.DUST,
          x: 50,
          y: 75,
        })
      );
    });

    it('should apply config overrides', () => {
      effectsSystem.spawnParticles(ParticleType.SPARKLE, 100, 200, { count: 5 });

      // Should be called 5 times (once per particle)
      expect(mockScene.add.circle).toHaveBeenCalledTimes(5);
    });

    it('should not spawn if not initialized', () => {
      EffectsSystem.resetInstance();
      const uninitializedSystem = EffectsSystem.getInstance();

      uninitializedSystem.spawnParticles(ParticleType.SPARKLE, 100, 200);

      expect(mockScene.add.circle).not.toHaveBeenCalled();
    });

    it('should add tween animation to particles', () => {
      effectsSystem.spawnParticles(ParticleType.DUST, 100, 200);

      expect(mockScene.tweens.add).toHaveBeenCalled();
    });
  });

  describe('screenFlash', () => {
    it('should call camera flash with correct parameters', () => {
      effectsSystem.screenFlash(0xffffff, 100);

      expect(mockScene.cameras.main.flash).toHaveBeenCalledWith(100, 255, 255, 255);
    });

    it('should emit screenFlash event', () => {
      const listener = vi.fn();
      effectsSystem.events.on('screenFlash', listener);

      effectsSystem.screenFlash(0xff0000, 200);

      expect(listener).toHaveBeenCalledWith({ color: 0xff0000, duration: 200 });
    });

    it('should use default white color', () => {
      effectsSystem.screenFlash();

      expect(mockScene.cameras.main.flash).toHaveBeenCalledWith(100, 255, 255, 255);
    });

    it('should not flash if not initialized', () => {
      EffectsSystem.resetInstance();
      const uninitializedSystem = EffectsSystem.getInstance();

      uninitializedSystem.screenFlash(0xffffff, 100);

      expect(mockScene.cameras.main.flash).not.toHaveBeenCalled();
    });
  });

  describe('screenShake', () => {
    it('should call camera shake with correct parameters', () => {
      effectsSystem.screenShake(0.02, 150);

      expect(mockScene.cameras.main.shake).toHaveBeenCalledWith(150, 0.02);
    });

    it('should emit screenShake event', () => {
      const listener = vi.fn();
      effectsSystem.events.on('screenShake', listener);

      effectsSystem.screenShake(0.01, 100);

      expect(listener).toHaveBeenCalledWith({ intensity: 0.01, duration: 100 });
    });

    it('should use default values', () => {
      effectsSystem.screenShake();

      expect(mockScene.cameras.main.shake).toHaveBeenCalledWith(100, 0.01);
    });
  });

  describe('fadeIn', () => {
    it('should call camera fadeIn', async () => {
      await effectsSystem.fadeIn(500, 0x000000);

      expect(mockScene.cameras.main.fadeIn).toHaveBeenCalledWith(500, 0, 0, 0);
    });

    it('should emit fadeInComplete event', async () => {
      const listener = vi.fn();
      effectsSystem.events.on('fadeInComplete', listener);

      await effectsSystem.fadeIn(500);

      expect(listener).toHaveBeenCalled();
    });

    it('should return a promise', () => {
      const result = effectsSystem.fadeIn(500);
      expect(result).toBeInstanceOf(Promise);
    });
  });

  describe('fadeOut', () => {
    it('should call camera fadeOut', async () => {
      await effectsSystem.fadeOut(500, 0x000000);

      expect(mockScene.cameras.main.fadeOut).toHaveBeenCalledWith(500, 0, 0, 0);
    });

    it('should emit fadeOutComplete event', async () => {
      const listener = vi.fn();
      effectsSystem.events.on('fadeOutComplete', listener);

      await effectsSystem.fadeOut(500);

      expect(listener).toHaveBeenCalled();
    });
  });

  describe('createFloatingText', () => {
    it('should create text at specified position', () => {
      effectsSystem.createFloatingText(100, 200, 'Test', { color: '#ffffff' });

      expect(mockScene.add.text).toHaveBeenCalledWith(
        100,
        200,
        'Test',
        expect.objectContaining({
          color: '#ffffff',
        })
      );
    });

    it('should emit floatingTextCreated event', () => {
      const listener = vi.fn();
      effectsSystem.events.on('floatingTextCreated', listener);

      effectsSystem.createFloatingText(50, 75, 'Hello');

      expect(listener).toHaveBeenCalledWith({ x: 50, y: 75, text: 'Hello' });
    });

    it('should add floating animation', () => {
      effectsSystem.createFloatingText(100, 200, 'Test');

      expect(mockScene.tweens.add).toHaveBeenCalled();
    });

    it('should use default config values', () => {
      effectsSystem.createFloatingText(100, 200, 'Test');

      expect(mockScene.add.text).toHaveBeenCalledWith(
        100,
        200,
        'Test',
        expect.objectContaining({
          fontSize: '16px',
          color: '#ffffff',
        })
      );
    });
  });

  describe('createDamageNumber', () => {
    it('should create white text for normal damage', () => {
      effectsSystem.createDamageNumber(100, 200, 25, false);

      expect(mockScene.add.text).toHaveBeenCalledWith(
        100,
        200,
        '25',
        expect.objectContaining({
          color: '#ffffff',
          fontSize: '18px',
        })
      );
    });

    it('should create red text for critical damage', () => {
      effectsSystem.createDamageNumber(100, 200, 50, true);

      expect(mockScene.add.text).toHaveBeenCalledWith(
        100,
        200,
        '50!',
        expect.objectContaining({
          color: '#ff0000',
          fontSize: '24px',
        })
      );
    });

    it('should shake screen on critical hit', () => {
      effectsSystem.createDamageNumber(100, 200, 50, true);

      expect(mockScene.cameras.main.shake).toHaveBeenCalled();
    });
  });

  describe('createXPText', () => {
    it('should create green XP text', () => {
      effectsSystem.createXPText(100, 200, 100);

      expect(mockScene.add.text).toHaveBeenCalledWith(
        100,
        200,
        '+100 XP',
        expect.objectContaining({
          color: '#00ff00',
        })
      );
    });
  });

  describe('createMoneyText', () => {
    it('should create gold text for positive money', () => {
      effectsSystem.createMoneyText(100, 200, 500);

      expect(mockScene.add.text).toHaveBeenCalledWith(
        100,
        200,
        '+500G',
        expect.objectContaining({
          color: '#ffd700',
        })
      );
    });

    it('should create red text for negative money', () => {
      effectsSystem.createMoneyText(100, 200, -100);

      expect(mockScene.add.text).toHaveBeenCalledWith(
        100,
        200,
        '-100G',
        expect.objectContaining({
          color: '#ff6b6b',
        })
      );
    });
  });

  describe('createRipple', () => {
    it('should create circle at specified position', () => {
      effectsSystem.createRipple(100, 200);

      expect(mockScene.add.circle).toHaveBeenCalledWith(100, 200, 5, expect.any(Number), expect.any(Number));
    });

    it('should animate ripple expansion', () => {
      effectsSystem.createRipple(100, 200);

      expect(mockScene.tweens.add).toHaveBeenCalledWith(
        expect.objectContaining({
          scale: 3,
          alpha: 0,
        })
      );
    });
  });

  describe('createBurst', () => {
    it('should create multiple expanding rings', () => {
      effectsSystem.createBurst(100, 200);

      // Should create 3 rings
      expect(mockScene.add.circle).toHaveBeenCalledTimes(3);
    });
  });

  describe('createPulse', () => {
    it('should create circle with stroke', () => {
      effectsSystem.createPulse(100, 200, 20, 0xffffff);

      expect(mockScene.add.circle).toHaveBeenCalled();
    });

    it('should animate pulse expansion', () => {
      effectsSystem.createPulse(100, 200);

      expect(mockScene.tweens.add).toHaveBeenCalled();
    });
  });

  describe('createDustTrail', () => {
    it('should spawn dust particles at offset position', () => {
      const spawnSpy = vi.spyOn(effectsSystem, 'spawnParticles');

      effectsSystem.createDustTrail(100, 200);

      expect(spawnSpy).toHaveBeenCalledWith(
        ParticleType.DUST,
        100,
        216, // y + 16
        expect.anything()
      );
    });
  });

  describe('cleanup', () => {
    it('should destroy all active particles', () => {
      effectsSystem.spawnParticles(ParticleType.SPARKLE, 100, 200, { count: 3 });

      effectsSystem.cleanupVisuals();

      expect(effectsSystem.getScene()).toBeNull();
    });

    it('should clear scene reference', () => {
      effectsSystem.cleanupVisuals();

      expect(effectsSystem.getScene()).toBeNull();
    });

    it('should reset initialized state', () => {
      effectsSystem.cleanupVisuals();

      expect(effectsSystem.isInitialized()).toBe(false);
    });
  });

  describe('destroy', () => {
    it('should clean up visuals', () => {
      const cleanupSpy = vi.spyOn(effectsSystem, 'cleanupVisuals');

      effectsSystem.destroy();

      expect(cleanupSpy).toHaveBeenCalled();
    });

    it('should remove all event listeners', () => {
      const listener = vi.fn();
      effectsSystem.events.on('particlesSpawned', listener);

      effectsSystem.destroy();

      // Event listener should be removed
      effectsSystem.events.emit('particlesSpawned', {});
      expect(listener).not.toHaveBeenCalled();
    });
  });
});
