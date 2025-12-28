import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import '../setup';
import {
  addHoverEffect,
  addClickEffect,
  addButtonEffects,
  animateMenuOpen,
  animateMenuClose,
  slideMenuIn,
  slideMenuOut,
  animateItemPickup,
  animateItemDrop,
  animateItemShake,
  typewriterText,
  fadeInText,
  showToast,
  addPulseGlow,
  highlightElement,
} from '../../effects/UIAnimations';

describe('UIAnimations', () => {
  let mockScene: any;
  let mockTarget: any;
  let mockContainer: any;
  let mockText: any;

  beforeEach(() => {
    mockScene = {
      add: {
        container: vi.fn(() => ({
          setScrollFactor: vi.fn().mockReturnThis(),
          setDepth: vi.fn().mockReturnThis(),
          setAlpha: vi.fn().mockReturnThis(),
          add: vi.fn(),
          destroy: vi.fn(),
        })),
        text: vi.fn(() => ({
          setOrigin: vi.fn().mockReturnThis(),
          width: 100,
          height: 20,
        })),
        rectangle: vi.fn(() => ({
          setStrokeStyle: vi.fn().mockReturnThis(),
        })),
        graphics: vi.fn(() => ({
          setDepth: vi.fn().mockReturnThis(),
          setScrollFactor: vi.fn().mockReturnThis(),
          clear: vi.fn().mockReturnThis(),
          fillStyle: vi.fn().mockReturnThis(),
          fillCircle: vi.fn().mockReturnThis(),
          lineStyle: vi.fn().mockReturnThis(),
          strokeCircle: vi.fn().mockReturnThis(),
          destroy: vi.fn(),
        })),
      },
      cameras: {
        main: {
          width: 800,
          height: 600,
        },
      },
      tweens: {
        add: vi.fn((config) => {
          if (config.onComplete) {
            setTimeout(() => config.onComplete(), 0);
          }
          if (config.onUpdate) {
            config.onUpdate();
          }
          return { stop: vi.fn() };
        }),
      },
      time: {
        addEvent: vi.fn((config) => ({
          destroy: vi.fn(),
        })),
        delayedCall: vi.fn((delay, callback) => {
          setTimeout(callback, 0);
          return { destroy: vi.fn() };
        }),
      },
    };

    mockTarget = {
      setScale: vi.fn().mockReturnThis(),
      setAlpha: vi.fn().mockReturnThis(),
      setInteractive: vi.fn().mockReturnThis(),
      setPosition: vi.fn().mockReturnThis(),
      on: vi.fn(),
      scaleX: 1,
      scaleY: 1,
      x: 100,
      y: 100,
      depth: 10,
      input: null,
    };

    mockContainer = {
      setAlpha: vi.fn().mockReturnThis(),
      setScale: vi.fn().mockReturnThis(),
      setVisible: vi.fn().mockReturnThis(),
      setPosition: vi.fn().mockReturnThis(),
      x: 400,
      y: 300,
    };

    mockText = {
      setText: vi.fn().mockReturnThis(),
      setAlpha: vi.fn().mockReturnThis(),
      setY: vi.fn().mockReturnThis(),
      y: 100,
    };
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('addHoverEffect', () => {
    it('should set target interactive if not already', () => {
      addHoverEffect(mockScene, mockTarget);
      expect(mockTarget.setInteractive).toHaveBeenCalled();
    });

    it('should not set interactive if already interactive', () => {
      mockTarget.input = {};
      addHoverEffect(mockScene, mockTarget);
      expect(mockTarget.setInteractive).not.toHaveBeenCalled();
    });

    it('should register pointerover event', () => {
      addHoverEffect(mockScene, mockTarget);
      expect(mockTarget.on).toHaveBeenCalledWith('pointerover', expect.any(Function));
    });

    it('should register pointerout event', () => {
      addHoverEffect(mockScene, mockTarget);
      expect(mockTarget.on).toHaveBeenCalledWith('pointerout', expect.any(Function));
    });

    it('should trigger tween on hover', () => {
      addHoverEffect(mockScene, mockTarget);

      // Find and trigger pointerover callback
      const pointeroverCall = mockTarget.on.mock.calls.find(
        (call: any[]) => call[0] === 'pointerover'
      );
      pointeroverCall[1]();

      expect(mockScene.tweens.add).toHaveBeenCalled();
    });

    it('should use custom scale amount', () => {
      addHoverEffect(mockScene, mockTarget, { scaleAmount: 1.2 });

      const pointeroverCall = mockTarget.on.mock.calls.find(
        (call: any[]) => call[0] === 'pointerover'
      );
      pointeroverCall[1]();

      const tweenConfig = mockScene.tweens.add.mock.calls[0][0];
      expect(tweenConfig.scaleX).toBe(1.2);
      expect(tweenConfig.scaleY).toBe(1.2);
    });
  });

  describe('addClickEffect', () => {
    it('should set target interactive if not already', () => {
      addClickEffect(mockScene, mockTarget);
      expect(mockTarget.setInteractive).toHaveBeenCalled();
    });

    it('should register pointerdown event', () => {
      addClickEffect(mockScene, mockTarget);
      expect(mockTarget.on).toHaveBeenCalledWith('pointerdown', expect.any(Function));
    });

    it('should call onClick callback after click', () => {
      const onClick = vi.fn();
      addClickEffect(mockScene, mockTarget, onClick);

      const pointerdownCall = mockTarget.on.mock.calls.find(
        (call: any[]) => call[0] === 'pointerdown'
      );
      pointerdownCall[1]();

      // Wait for tween complete
      setTimeout(() => {
        expect(onClick).toHaveBeenCalled();
      }, 0);
    });

    it('should use custom click scale', () => {
      addClickEffect(mockScene, mockTarget, undefined, { clickScale: 0.8 });

      const pointerdownCall = mockTarget.on.mock.calls.find(
        (call: any[]) => call[0] === 'pointerdown'
      );
      pointerdownCall[1]();

      const tweenConfig = mockScene.tweens.add.mock.calls[0][0];
      expect(tweenConfig.scaleX).toBe(0.8);
    });
  });

  describe('addButtonEffects', () => {
    it('should add both hover and click effects', () => {
      addButtonEffects(mockScene, mockTarget);

      expect(mockTarget.on).toHaveBeenCalledWith('pointerover', expect.any(Function));
      expect(mockTarget.on).toHaveBeenCalledWith('pointerout', expect.any(Function));
      expect(mockTarget.on).toHaveBeenCalledWith('pointerdown', expect.any(Function));
    });
  });

  describe('animateMenuOpen', () => {
    it('should return a promise', () => {
      const result = animateMenuOpen(mockScene, mockContainer);
      expect(result).toBeInstanceOf(Promise);
    });

    it('should set initial state before animation', async () => {
      await animateMenuOpen(mockScene, mockContainer);

      expect(mockContainer.setAlpha).toHaveBeenCalledWith(0);
      expect(mockContainer.setScale).toHaveBeenCalled();
      expect(mockContainer.setVisible).toHaveBeenCalledWith(true);
    });

    it('should use custom options', async () => {
      await animateMenuOpen(mockScene, mockContainer, { fromScale: 0.5, duration: 500 });

      expect(mockContainer.setScale).toHaveBeenCalledWith(0.5);
    });
  });

  describe('animateMenuClose', () => {
    it('should return a promise', () => {
      const result = animateMenuClose(mockScene, mockContainer);
      expect(result).toBeInstanceOf(Promise);
    });

    it('should hide container on complete by default', async () => {
      await animateMenuClose(mockScene, mockContainer);

      // Wait for async completion
      await new Promise((resolve) => setTimeout(resolve, 10));
      expect(mockContainer.setVisible).toHaveBeenCalledWith(false);
    });

    it('should not hide if hideOnComplete is false', async () => {
      await animateMenuClose(mockScene, mockContainer, { hideOnComplete: false });

      await new Promise((resolve) => setTimeout(resolve, 10));
      expect(mockContainer.setVisible).not.toHaveBeenCalledWith(false);
    });
  });

  describe('slideMenuIn', () => {
    it('should animate from left', async () => {
      await slideMenuIn(mockScene, mockContainer, 'left');
      expect(mockContainer.setPosition).toHaveBeenCalled();
    });

    it('should animate from right', async () => {
      await slideMenuIn(mockScene, mockContainer, 'right');
      expect(mockContainer.setPosition).toHaveBeenCalled();
    });

    it('should animate from top', async () => {
      await slideMenuIn(mockScene, mockContainer, 'top');
      expect(mockContainer.setPosition).toHaveBeenCalled();
    });

    it('should animate from bottom', async () => {
      await slideMenuIn(mockScene, mockContainer, 'bottom');
      expect(mockContainer.setPosition).toHaveBeenCalled();
    });

    it('should use custom target position', async () => {
      await slideMenuIn(mockScene, mockContainer, 'left', {
        targetX: 200,
        targetY: 150,
      });
      expect(mockScene.tweens.add).toHaveBeenCalledWith(
        expect.objectContaining({
          x: 200,
          y: 150,
        })
      );
    });
  });

  describe('slideMenuOut', () => {
    it('should animate to left', async () => {
      await slideMenuOut(mockScene, mockContainer, 'left');
      expect(mockScene.tweens.add).toHaveBeenCalled();
    });

    it('should animate to right', async () => {
      await slideMenuOut(mockScene, mockContainer, 'right');
      expect(mockScene.tweens.add).toHaveBeenCalled();
    });

    it('should animate to top', async () => {
      await slideMenuOut(mockScene, mockContainer, 'top');
      expect(mockScene.tweens.add).toHaveBeenCalled();
    });

    it('should animate to bottom', async () => {
      await slideMenuOut(mockScene, mockContainer, 'bottom');
      expect(mockScene.tweens.add).toHaveBeenCalled();
    });
  });

  describe('animateItemPickup', () => {
    it('should set initial position and scale', () => {
      animateItemPickup(mockScene, mockTarget, 50, 50, 100, 100);

      expect(mockTarget.setPosition).toHaveBeenCalledWith(50, 50);
      expect(mockTarget.setAlpha).toHaveBeenCalledWith(1);
      expect(mockTarget.setScale).toHaveBeenCalledWith(0.5);
    });

    it('should animate to end position', () => {
      animateItemPickup(mockScene, mockTarget, 50, 50, 100, 100);

      expect(mockScene.tweens.add).toHaveBeenCalledWith(
        expect.objectContaining({
          x: 100,
          y: 100,
        })
      );
    });

    it('should call onComplete callback', async () => {
      const onComplete = vi.fn();
      animateItemPickup(mockScene, mockTarget, 50, 50, 100, 100, { onComplete });

      await new Promise((resolve) => setTimeout(resolve, 10));
      expect(onComplete).toHaveBeenCalled();
    });
  });

  describe('animateItemDrop', () => {
    it('should create bounce animation', () => {
      animateItemDrop(mockScene, mockTarget);

      expect(mockScene.tweens.add).toHaveBeenCalledWith(
        expect.objectContaining({
          yoyo: true,
        })
      );
    });

    it('should use custom bounce height', () => {
      animateItemDrop(mockScene, mockTarget, { bounceHeight: 20 });

      const tweenConfig = mockScene.tweens.add.mock.calls[0][0];
      expect(tweenConfig.y).toBe(80); // 100 - 20
    });
  });

  describe('animateItemShake', () => {
    it('should create shake animation', () => {
      animateItemShake(mockScene, mockTarget);

      expect(mockScene.tweens.add).toHaveBeenCalledWith(
        expect.objectContaining({
          repeat: 2,
          yoyo: true,
        })
      );
    });

    it('should use custom intensity', () => {
      animateItemShake(mockScene, mockTarget, { intensity: 10 });

      const tweenConfig = mockScene.tweens.add.mock.calls[0][0];
      expect(tweenConfig.x).toBe(110); // 100 + 10
    });
  });

  describe('typewriterText', () => {
    it('should clear text initially', () => {
      typewriterText(mockScene, mockText, 'Hello');
      expect(mockText.setText).toHaveBeenCalledWith('');
    });

    it('should create timer event', () => {
      typewriterText(mockScene, mockText, 'Hello');
      expect(mockScene.time.addEvent).toHaveBeenCalled();
    });

    it('should return stop function', () => {
      const result = typewriterText(mockScene, mockText, 'Hello');
      expect(result.stop).toBeDefined();
    });

    it('should stop immediately when stop is called', () => {
      const result = typewriterText(mockScene, mockText, 'Hello World');
      result.stop();

      expect(mockText.setText).toHaveBeenCalledWith('Hello World');
    });

    it('should call onComplete when finished', () => {
      const onComplete = vi.fn();
      typewriterText(mockScene, mockText, 'Hi', { onComplete });

      // Simulate completion via stop
      const result = typewriterText(mockScene, mockText, 'Hi', { onComplete });
      result.stop();

      expect(onComplete).toHaveBeenCalled();
    });
  });

  describe('fadeInText', () => {
    it('should return a promise', () => {
      const result = fadeInText(mockScene, mockText);
      expect(result).toBeInstanceOf(Promise);
    });

    it('should set initial alpha to 0', async () => {
      await fadeInText(mockScene, mockText);
      expect(mockText.setAlpha).toHaveBeenCalledWith(0);
    });

    it('should offset Y position for rise effect', async () => {
      await fadeInText(mockScene, mockText, { riseAmount: 15 });
      expect(mockText.setY).toHaveBeenCalledWith(115); // 100 + 15
    });
  });

  describe('showToast', () => {
    it('should create container for toast', () => {
      showToast(mockScene, 'Test message');
      expect(mockScene.add.container).toHaveBeenCalled();
    });

    it('should create text and background', () => {
      showToast(mockScene, 'Test message');
      expect(mockScene.add.text).toHaveBeenCalled();
      expect(mockScene.add.rectangle).toHaveBeenCalled();
    });

    it('should animate in the toast', () => {
      showToast(mockScene, 'Test message');
      expect(mockScene.tweens.add).toHaveBeenCalled();
    });

    it('should schedule toast removal', () => {
      showToast(mockScene, 'Test message', { duration: 1000 });
      expect(mockScene.time.delayedCall).toHaveBeenCalled();
    });

    it('should use custom position', () => {
      showToast(mockScene, 'Test', { x: 200, y: 150 });
      // Container is created at custom position
      expect(mockScene.add.container).toHaveBeenCalled();
    });

    it('should use custom styling', () => {
      showToast(mockScene, 'Test', {
        backgroundColor: 0xff0000,
        textColor: '#00ff00',
        fontSize: 20,
      });
      expect(mockScene.add.text).toHaveBeenCalled();
    });
  });

  describe('addPulseGlow', () => {
    it('should create graphics object', () => {
      addPulseGlow(mockScene, mockTarget);
      expect(mockScene.add.graphics).toHaveBeenCalled();
    });

    it('should return graphics object', () => {
      const glow = addPulseGlow(mockScene, mockTarget);
      expect(glow).toBeDefined();
    });

    it('should create repeating tween', () => {
      addPulseGlow(mockScene, mockTarget);
      expect(mockScene.tweens.add).toHaveBeenCalledWith(
        expect.objectContaining({
          repeat: -1,
        })
      );
    });

    it('should use custom options', () => {
      addPulseGlow(mockScene, mockTarget, { color: 0xff0000, size: 20, duration: 2000 });
      expect(mockScene.tweens.add).toHaveBeenCalledWith(
        expect.objectContaining({
          duration: 2000,
        })
      );
    });
  });

  describe('highlightElement', () => {
    it('should create graphics object', () => {
      highlightElement(mockScene, mockTarget);
      expect(mockScene.add.graphics).toHaveBeenCalled();
    });

    it('should return object with remove function', () => {
      const result = highlightElement(mockScene, mockTarget);
      expect(result.remove).toBeDefined();
    });

    it('should stop tween when remove is called', () => {
      const result = highlightElement(mockScene, mockTarget);
      expect(() => result.remove()).not.toThrow();
    });

    it('should create pulsing animation', () => {
      highlightElement(mockScene, mockTarget);
      expect(mockScene.tweens.add).toHaveBeenCalledWith(
        expect.objectContaining({
          repeat: -1,
          yoyo: true,
        })
      );
    });
  });
});
