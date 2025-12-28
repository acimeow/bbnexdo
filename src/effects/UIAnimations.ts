import Phaser from 'phaser';

/**
 * UIAnimations - Reusable animation utilities for UI elements
 *
 * Provides consistent animation effects across all UI components:
 * - Button hover/click effects
 * - Menu open/close animations
 * - Item grab/drop effects
 * - Typewriter text effect
 * - Panel slide animations
 */

// =============================================================
// BUTTON EFFECTS
// =============================================================

/**
 * Add hover effect to a game object
 */
export function addHoverEffect(
  scene: Phaser.Scene,
  target: Phaser.GameObjects.GameObject & { setScale: Function; setAlpha?: Function },
  options?: {
    scaleAmount?: number;
    duration?: number;
  }
): void {
  const { scaleAmount = 1.05, duration = 100 } = options || {};

  if (!target.input) {
    (target as any).setInteractive();
  }

  const originalScaleX = (target as any).scaleX || 1;
  const originalScaleY = (target as any).scaleY || 1;

  target.on('pointerover', () => {
    scene.tweens.add({
      targets: target,
      scaleX: originalScaleX * scaleAmount,
      scaleY: originalScaleY * scaleAmount,
      duration,
      ease: 'Back.easeOut',
    });
  });

  target.on('pointerout', () => {
    scene.tweens.add({
      targets: target,
      scaleX: originalScaleX,
      scaleY: originalScaleY,
      duration,
      ease: 'Back.easeOut',
    });
  });
}

/**
 * Add click effect to a game object
 */
export function addClickEffect(
  scene: Phaser.Scene,
  target: Phaser.GameObjects.GameObject & { setScale: Function },
  onClick?: () => void,
  options?: {
    clickScale?: number;
    duration?: number;
  }
): void {
  const { clickScale = 0.95, duration = 50 } = options || {};

  if (!target.input) {
    (target as any).setInteractive();
  }

  const originalScaleX = (target as any).scaleX || 1;
  const originalScaleY = (target as any).scaleY || 1;

  target.on('pointerdown', () => {
    scene.tweens.add({
      targets: target,
      scaleX: originalScaleX * clickScale,
      scaleY: originalScaleY * clickScale,
      duration,
      yoyo: true,
      ease: 'Quad.easeOut',
      onComplete: () => {
        if (onClick) onClick();
      },
    });
  });
}

/**
 * Add both hover and click effects to a button
 */
export function addButtonEffects(
  scene: Phaser.Scene,
  target: Phaser.GameObjects.GameObject & { setScale: Function },
  onClick?: () => void
): void {
  addHoverEffect(scene, target);
  addClickEffect(scene, target, onClick);
}

// =============================================================
// MENU ANIMATIONS
// =============================================================

/**
 * Animate menu opening (fade + scale)
 */
export function animateMenuOpen(
  scene: Phaser.Scene,
  container: Phaser.GameObjects.Container,
  options?: {
    duration?: number;
    fromScale?: number;
  }
): Promise<void> {
  const { duration = 200, fromScale = 0.9 } = options || {};

  return new Promise((resolve) => {
    container.setAlpha(0);
    container.setScale(fromScale);
    container.setVisible(true);

    scene.tweens.add({
      targets: container,
      alpha: 1,
      scaleX: 1,
      scaleY: 1,
      duration,
      ease: 'Back.easeOut',
      onComplete: () => resolve(),
    });
  });
}

/**
 * Animate menu closing (fade + scale)
 */
export function animateMenuClose(
  scene: Phaser.Scene,
  container: Phaser.GameObjects.Container,
  options?: {
    duration?: number;
    toScale?: number;
    hideOnComplete?: boolean;
  }
): Promise<void> {
  const { duration = 150, toScale = 0.9, hideOnComplete = true } = options || {};

  return new Promise((resolve) => {
    scene.tweens.add({
      targets: container,
      alpha: 0,
      scaleX: toScale,
      scaleY: toScale,
      duration,
      ease: 'Quad.easeIn',
      onComplete: () => {
        if (hideOnComplete) {
          container.setVisible(false);
        }
        resolve();
      },
    });
  });
}

/**
 * Slide menu in from a direction
 */
export function slideMenuIn(
  scene: Phaser.Scene,
  container: Phaser.GameObjects.Container,
  from: 'left' | 'right' | 'top' | 'bottom',
  options?: {
    duration?: number;
    targetX?: number;
    targetY?: number;
  }
): Promise<void> {
  const { duration = 300 } = options || {};
  const { width, height } = scene.cameras.main;

  // Calculate start position
  let startX = container.x;
  let startY = container.y;
  const targetX = options?.targetX ?? container.x;
  const targetY = options?.targetY ?? container.y;

  switch (from) {
    case 'left':
      startX = -width / 2;
      break;
    case 'right':
      startX = width * 1.5;
      break;
    case 'top':
      startY = -height / 2;
      break;
    case 'bottom':
      startY = height * 1.5;
      break;
  }

  return new Promise((resolve) => {
    container.setPosition(startX, startY);
    container.setAlpha(0);
    container.setVisible(true);

    scene.tweens.add({
      targets: container,
      x: targetX,
      y: targetY,
      alpha: 1,
      duration,
      ease: 'Back.easeOut',
      onComplete: () => resolve(),
    });
  });
}

/**
 * Slide menu out to a direction
 */
export function slideMenuOut(
  scene: Phaser.Scene,
  container: Phaser.GameObjects.Container,
  to: 'left' | 'right' | 'top' | 'bottom',
  options?: {
    duration?: number;
    hideOnComplete?: boolean;
  }
): Promise<void> {
  const { duration = 200, hideOnComplete = true } = options || {};
  const { width, height } = scene.cameras.main;

  // Calculate end position
  let endX = container.x;
  let endY = container.y;

  switch (to) {
    case 'left':
      endX = -width / 2;
      break;
    case 'right':
      endX = width * 1.5;
      break;
    case 'top':
      endY = -height / 2;
      break;
    case 'bottom':
      endY = height * 1.5;
      break;
  }

  return new Promise((resolve) => {
    scene.tweens.add({
      targets: container,
      x: endX,
      y: endY,
      alpha: 0,
      duration,
      ease: 'Quad.easeIn',
      onComplete: () => {
        if (hideOnComplete) {
          container.setVisible(false);
        }
        resolve();
      },
    });
  });
}

// =============================================================
// ITEM EFFECTS
// =============================================================

/**
 * Animate item pickup (float up from origin)
 */
export function animateItemPickup(
  scene: Phaser.Scene,
  target: Phaser.GameObjects.GameObject & { setPosition: Function; setAlpha: Function; setScale: Function },
  startX: number,
  startY: number,
  endX: number,
  endY: number,
  options?: {
    duration?: number;
    onComplete?: () => void;
  }
): void {
  const { duration = 400, onComplete } = options || {};

  target.setPosition(startX, startY);
  target.setAlpha(1);
  target.setScale(0.5);

  scene.tweens.add({
    targets: target,
    x: endX,
    y: endY,
    scale: 1,
    duration,
    ease: 'Back.easeOut',
    onComplete: () => {
      if (onComplete) onComplete();
    },
  });
}

/**
 * Animate item drop (bounce effect)
 */
export function animateItemDrop(
  scene: Phaser.Scene,
  target: Phaser.GameObjects.GameObject & { y: number },
  options?: {
    bounceHeight?: number;
    duration?: number;
  }
): void {
  const { bounceHeight = 10, duration = 200 } = options || {};
  const startY = target.y;

  scene.tweens.add({
    targets: target,
    y: startY - bounceHeight,
    duration: duration / 2,
    ease: 'Quad.easeOut',
    yoyo: true,
  });
}

/**
 * Animate item shake (error/invalid action)
 */
export function animateItemShake(
  scene: Phaser.Scene,
  target: Phaser.GameObjects.GameObject & { x: number },
  options?: {
    intensity?: number;
    duration?: number;
  }
): void {
  const { intensity = 5, duration = 50 } = options || {};
  const startX = target.x;

  scene.tweens.add({
    targets: target,
    x: startX + intensity,
    duration,
    yoyo: true,
    repeat: 2,
    ease: 'Quad.easeInOut',
    onComplete: () => {
      (target as any).x = startX;
    },
  });
}

// =============================================================
// TEXT EFFECTS
// =============================================================

/**
 * Typewriter effect for text
 */
export function typewriterText(
  scene: Phaser.Scene,
  textObject: Phaser.GameObjects.Text,
  fullText: string,
  options?: {
    speed?: number; // ms per character
    onComplete?: () => void;
    sound?: string;
  }
): { stop: () => void } {
  const { speed = 30, onComplete, sound } = options || {};

  let currentIndex = 0;
  textObject.setText('');

  const timer = scene.time.addEvent({
    delay: speed,
    callback: () => {
      if (currentIndex < fullText.length) {
        textObject.setText(fullText.substring(0, currentIndex + 1));
        currentIndex++;

        // Play sound for non-space characters
        if (sound && fullText[currentIndex - 1] !== ' ') {
          // scene.sound.play(sound, { volume: 0.1 });
        }
      } else {
        timer.destroy();
        if (onComplete) onComplete();
      }
    },
    loop: true,
  });

  return {
    stop: () => {
      timer.destroy();
      textObject.setText(fullText);
      if (onComplete) onComplete();
    },
  };
}

/**
 * Fade in text with slight rise
 */
export function fadeInText(
  scene: Phaser.Scene,
  textObject: Phaser.GameObjects.Text,
  options?: {
    duration?: number;
    riseAmount?: number;
  }
): Promise<void> {
  const { duration = 300, riseAmount = 10 } = options || {};
  const targetY = textObject.y;

  return new Promise((resolve) => {
    textObject.setAlpha(0);
    textObject.setY(targetY + riseAmount);

    scene.tweens.add({
      targets: textObject,
      alpha: 1,
      y: targetY,
      duration,
      ease: 'Quad.easeOut',
      onComplete: () => resolve(),
    });
  });
}

// =============================================================
// NOTIFICATION EFFECTS
// =============================================================

/**
 * Create a toast notification
 */
export function showToast(
  scene: Phaser.Scene,
  message: string,
  options?: {
    x?: number;
    y?: number;
    duration?: number;
    backgroundColor?: number;
    textColor?: string;
    fontSize?: number;
  }
): void {
  const {
    x = scene.cameras.main.width / 2,
    y = 100,
    duration = 2000,
    backgroundColor = 0x333333,
    textColor = '#ffffff',
    fontSize = 16,
  } = options || {};

  // Create container
  const container = scene.add.container(x, y - 50);
  container.setScrollFactor(0);
  container.setDepth(3000);
  container.setAlpha(0);

  // Create background
  const text = scene.add.text(0, 0, message, {
    fontSize: `${fontSize}px`,
    color: textColor,
  });
  text.setOrigin(0.5);

  const padding = 20;
  const background = scene.add.rectangle(
    0,
    0,
    text.width + padding * 2,
    text.height + padding,
    backgroundColor,
    0.9
  );
  background.setStrokeStyle(2, 0x666666);

  container.add([background, text]);

  // Animate in
  scene.tweens.add({
    targets: container,
    y: y,
    alpha: 1,
    duration: 200,
    ease: 'Back.easeOut',
  });

  // Animate out after duration
  scene.time.delayedCall(duration, () => {
    scene.tweens.add({
      targets: container,
      y: y - 30,
      alpha: 0,
      duration: 200,
      ease: 'Quad.easeIn',
      onComplete: () => {
        container.destroy();
      },
    });
  });
}

// =============================================================
// SPECIAL EFFECTS
// =============================================================

/**
 * Create a pulsing glow effect
 */
export function addPulseGlow(
  scene: Phaser.Scene,
  target: Phaser.GameObjects.GameObject,
  options?: {
    color?: number;
    size?: number;
    duration?: number;
  }
): Phaser.GameObjects.Graphics {
  const { color = 0xffffff, size = 10, duration = 1000 } = options || {};

  const glow = scene.add.graphics();
  glow.setDepth((target as any).depth - 1);

  const updateGlow = (alpha: number) => {
    glow.clear();
    glow.fillStyle(color, alpha * 0.3);
    glow.fillCircle((target as any).x, (target as any).y, size + 5);
    glow.fillStyle(color, alpha * 0.2);
    glow.fillCircle((target as any).x, (target as any).y, size + 10);
  };

  const pulseValue = { alpha: 0 };

  scene.tweens.add({
    targets: pulseValue,
    alpha: 1,
    duration,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.easeInOut',
    onUpdate: () => {
      updateGlow(pulseValue.alpha);
    },
  });

  return glow;
}

/**
 * Create a spotlight highlight effect
 */
export function highlightElement(
  scene: Phaser.Scene,
  target: Phaser.GameObjects.GameObject & { x: number; y: number },
  options?: {
    color?: number;
    size?: number;
    duration?: number;
  }
): { remove: () => void } {
  const { color = 0xffff00, size = 40, duration = 2000 } = options || {};

  const highlight = scene.add.graphics();
  highlight.setScrollFactor(0);
  highlight.setDepth((target as any).depth + 100);

  // Draw pulsing circle
  let tweenValue = { scale: 1, alpha: 0.5 };

  const tween = scene.tweens.add({
    targets: tweenValue,
    scale: 1.2,
    alpha: 0.2,
    duration: duration / 2,
    yoyo: true,
    repeat: -1,
    onUpdate: () => {
      highlight.clear();
      highlight.lineStyle(3, color, tweenValue.alpha);
      highlight.strokeCircle(target.x, target.y, size * tweenValue.scale);
    },
  });

  return {
    remove: () => {
      tween.stop();
      highlight.destroy();
    },
  };
}
