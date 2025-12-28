/**
 * Particle effect configurations for visual polish
 * Uses manual particle creation pattern (circles/primitives with tweens)
 */

export enum ParticleType {
  HARVEST = 'harvest',
  WATER = 'water',
  SPARKLE = 'sparkle',
  HEARTS = 'hearts',
  LEVELUP = 'levelup',
  DUST = 'dust',
  FISH_SPLASH = 'fish_splash',
  MINING = 'mining',
  DIRT = 'dirt',
  WOOD = 'wood',
  GRASS = 'grass',
  STARS = 'stars',
}

export interface ParticleConfig {
  count: number;
  colors: number[];
  minSize: number;
  maxSize: number;
  minSpeed: number;
  maxSpeed: number;
  duration: number;
  gravity: number;
  spread: number; // Angle spread in radians
  fadeOut: boolean;
  scaleDown: boolean;
  rotation: boolean;
  shape: 'circle' | 'rectangle' | 'triangle';
  depth: number;
}

/**
 * Harvest particles - crop bits flying outward
 */
export const PARTICLES_HARVEST: ParticleConfig = {
  count: 8,
  colors: [0x8b4513, 0x228b22, 0x90ee90, 0xffd700],
  minSize: 3,
  maxSize: 6,
  minSpeed: 80,
  maxSpeed: 150,
  duration: 600,
  gravity: 200,
  spread: Math.PI * 2, // Full circle
  fadeOut: true,
  scaleDown: true,
  rotation: true,
  shape: 'circle',
  depth: 50,
};

/**
 * Water droplets - for watering can
 */
export const PARTICLES_WATER: ParticleConfig = {
  count: 12,
  colors: [0x4169e1, 0x6495ed, 0x87ceeb, 0xadd8e6],
  minSize: 2,
  maxSize: 5,
  minSpeed: 60,
  maxSpeed: 120,
  duration: 500,
  gravity: 300,
  spread: Math.PI / 3, // 60 degree arc
  fadeOut: true,
  scaleDown: true,
  rotation: false,
  shape: 'circle',
  depth: 50,
};

/**
 * Magic sparkles - for special effects
 */
export const PARTICLES_SPARKLE: ParticleConfig = {
  count: 15,
  colors: [0xffffff, 0xffd700, 0xfffacd, 0xffffe0],
  minSize: 2,
  maxSize: 5,
  minSpeed: 40,
  maxSpeed: 80,
  duration: 800,
  gravity: -50, // Float upward
  spread: Math.PI * 2,
  fadeOut: true,
  scaleDown: true,
  rotation: true,
  shape: 'circle',
  depth: 55,
};

/**
 * Heart particles - for friendship/love
 */
export const PARTICLES_HEARTS: ParticleConfig = {
  count: 6,
  colors: [0xff69b4, 0xff1493, 0xffb6c1, 0xffc0cb],
  minSize: 6,
  maxSize: 10,
  minSpeed: 30,
  maxSpeed: 60,
  duration: 1000,
  gravity: -80, // Float upward
  spread: Math.PI / 2, // Upward arc
  fadeOut: true,
  scaleDown: false,
  rotation: false,
  shape: 'circle', // Will be styled as hearts
  depth: 55,
};

/**
 * Level up burst - golden rays
 */
export const PARTICLES_LEVELUP: ParticleConfig = {
  count: 20,
  colors: [0xffd700, 0xffa500, 0xffff00, 0xfffacd],
  minSize: 3,
  maxSize: 8,
  minSpeed: 100,
  maxSpeed: 200,
  duration: 1000,
  gravity: -20,
  spread: Math.PI * 2,
  fadeOut: true,
  scaleDown: true,
  rotation: true,
  shape: 'rectangle',
  depth: 60,
};

/**
 * Walking dust puffs
 */
export const PARTICLES_DUST: ParticleConfig = {
  count: 3,
  colors: [0xd2b48c, 0xc4a96c, 0xbdb76b],
  minSize: 4,
  maxSize: 8,
  minSpeed: 20,
  maxSpeed: 40,
  duration: 400,
  gravity: -30, // Slight rise
  spread: Math.PI / 4,
  fadeOut: true,
  scaleDown: true,
  rotation: false,
  shape: 'circle',
  depth: 45,
};

/**
 * Fish splash - water droplets
 */
export const PARTICLES_FISH_SPLASH: ParticleConfig = {
  count: 10,
  colors: [0x4169e1, 0x6495ed, 0xffffff],
  minSize: 3,
  maxSize: 7,
  minSpeed: 100,
  maxSpeed: 180,
  duration: 600,
  gravity: 400,
  spread: Math.PI, // Upper half circle
  fadeOut: true,
  scaleDown: true,
  rotation: false,
  shape: 'circle',
  depth: 50,
};

/**
 * Mining rock fragments
 */
export const PARTICLES_MINING: ParticleConfig = {
  count: 8,
  colors: [0x696969, 0x808080, 0xa9a9a9, 0xc0c0c0],
  minSize: 3,
  maxSize: 7,
  minSpeed: 80,
  maxSpeed: 160,
  duration: 500,
  gravity: 350,
  spread: Math.PI * 0.8,
  fadeOut: true,
  scaleDown: true,
  rotation: true,
  shape: 'rectangle',
  depth: 50,
};

/**
 * Dirt particles - for hoe use
 */
export const PARTICLES_DIRT: ParticleConfig = {
  count: 6,
  colors: [0x8b4513, 0xa0522d, 0x6b4423],
  minSize: 3,
  maxSize: 6,
  minSpeed: 60,
  maxSpeed: 120,
  duration: 500,
  gravity: 300,
  spread: Math.PI * 0.6,
  fadeOut: true,
  scaleDown: true,
  rotation: true,
  shape: 'circle',
  depth: 50,
};

/**
 * Wood chip particles - for axe use
 */
export const PARTICLES_WOOD: ParticleConfig = {
  count: 8,
  colors: [0xdeb887, 0xd2691e, 0x8b4513, 0xa0522d],
  minSize: 3,
  maxSize: 6,
  minSpeed: 80,
  maxSpeed: 150,
  duration: 500,
  gravity: 280,
  spread: Math.PI * 0.7,
  fadeOut: true,
  scaleDown: true,
  rotation: true,
  shape: 'rectangle',
  depth: 50,
};

/**
 * Grass particles - for scythe use
 */
export const PARTICLES_GRASS: ParticleConfig = {
  count: 6,
  colors: [0x228b22, 0x32cd32, 0x90ee90, 0x7cfc00],
  minSize: 3,
  maxSize: 5,
  minSpeed: 50,
  maxSpeed: 100,
  duration: 600,
  gravity: 150,
  spread: Math.PI * 0.8,
  fadeOut: true,
  scaleDown: true,
  rotation: true,
  shape: 'rectangle',
  depth: 50,
};

/**
 * Star particles - for night sky
 */
export const PARTICLES_STARS: ParticleConfig = {
  count: 1,
  colors: [0xffffff, 0xfffacd, 0xffefd5],
  minSize: 1,
  maxSize: 3,
  minSpeed: 0,
  maxSpeed: 0,
  duration: 2000,
  gravity: 0,
  spread: 0,
  fadeOut: true,
  scaleDown: false,
  rotation: false,
  shape: 'circle',
  depth: 75,
};

/**
 * Get particle config by type
 */
export function getParticleConfig(type: ParticleType): ParticleConfig {
  switch (type) {
    case ParticleType.HARVEST:
      return PARTICLES_HARVEST;
    case ParticleType.WATER:
      return PARTICLES_WATER;
    case ParticleType.SPARKLE:
      return PARTICLES_SPARKLE;
    case ParticleType.HEARTS:
      return PARTICLES_HEARTS;
    case ParticleType.LEVELUP:
      return PARTICLES_LEVELUP;
    case ParticleType.DUST:
      return PARTICLES_DUST;
    case ParticleType.FISH_SPLASH:
      return PARTICLES_FISH_SPLASH;
    case ParticleType.MINING:
      return PARTICLES_MINING;
    case ParticleType.DIRT:
      return PARTICLES_DIRT;
    case ParticleType.WOOD:
      return PARTICLES_WOOD;
    case ParticleType.GRASS:
      return PARTICLES_GRASS;
    case ParticleType.STARS:
      return PARTICLES_STARS;
    default:
      return PARTICLES_SPARKLE;
  }
}
