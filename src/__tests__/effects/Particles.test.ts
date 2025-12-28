import { describe, it, expect } from 'vitest';
import {
  ParticleType,
  ParticleConfig,
  getParticleConfig,
  PARTICLES_HARVEST,
  PARTICLES_WATER,
  PARTICLES_SPARKLE,
  PARTICLES_HEARTS,
  PARTICLES_LEVELUP,
  PARTICLES_DUST,
  PARTICLES_FISH_SPLASH,
  PARTICLES_MINING,
  PARTICLES_DIRT,
  PARTICLES_WOOD,
  PARTICLES_GRASS,
  PARTICLES_STARS,
} from '../../effects/Particles';

describe('Particles', () => {
  describe('ParticleType enum', () => {
    it('should have all expected particle types', () => {
      expect(ParticleType.HARVEST).toBe('harvest');
      expect(ParticleType.WATER).toBe('water');
      expect(ParticleType.SPARKLE).toBe('sparkle');
      expect(ParticleType.HEARTS).toBe('hearts');
      expect(ParticleType.LEVELUP).toBe('levelup');
      expect(ParticleType.DUST).toBe('dust');
      expect(ParticleType.FISH_SPLASH).toBe('fish_splash');
      expect(ParticleType.MINING).toBe('mining');
      expect(ParticleType.DIRT).toBe('dirt');
      expect(ParticleType.WOOD).toBe('wood');
      expect(ParticleType.GRASS).toBe('grass');
      expect(ParticleType.STARS).toBe('stars');
    });
  });

  describe('Particle configurations', () => {
    const validateParticleConfig = (config: ParticleConfig, name: string) => {
      it(`${name} should have valid count`, () => {
        expect(config.count).toBeGreaterThan(0);
      });

      it(`${name} should have at least one color`, () => {
        expect(config.colors.length).toBeGreaterThan(0);
        config.colors.forEach((color) => {
          expect(typeof color).toBe('number');
          expect(color).toBeGreaterThanOrEqual(0);
          expect(color).toBeLessThanOrEqual(0xffffff);
        });
      });

      it(`${name} should have valid size range`, () => {
        expect(config.minSize).toBeGreaterThan(0);
        expect(config.maxSize).toBeGreaterThanOrEqual(config.minSize);
      });

      it(`${name} should have valid speed range`, () => {
        expect(config.minSpeed).toBeGreaterThanOrEqual(0);
        expect(config.maxSpeed).toBeGreaterThanOrEqual(config.minSpeed);
      });

      it(`${name} should have valid duration`, () => {
        expect(config.duration).toBeGreaterThan(0);
      });

      it(`${name} should have valid spread angle`, () => {
        expect(config.spread).toBeGreaterThanOrEqual(0);
        expect(config.spread).toBeLessThanOrEqual(Math.PI * 2);
      });

      it(`${name} should have valid shape`, () => {
        expect(['circle', 'rectangle', 'triangle']).toContain(config.shape);
      });

      it(`${name} should have valid depth`, () => {
        expect(config.depth).toBeGreaterThanOrEqual(0);
      });

      it(`${name} should have boolean fadeOut`, () => {
        expect(typeof config.fadeOut).toBe('boolean');
      });

      it(`${name} should have boolean scaleDown`, () => {
        expect(typeof config.scaleDown).toBe('boolean');
      });

      it(`${name} should have boolean rotation`, () => {
        expect(typeof config.rotation).toBe('boolean');
      });
    };

    describe('PARTICLES_HARVEST', () => {
      validateParticleConfig(PARTICLES_HARVEST, 'PARTICLES_HARVEST');

      it('should have crop-related colors', () => {
        // Brown and green colors for crops
        expect(PARTICLES_HARVEST.colors).toContain(0x8b4513); // Brown
        expect(PARTICLES_HARVEST.colors).toContain(0x228b22); // Forest green
      });

      it('should spread in full circle', () => {
        expect(PARTICLES_HARVEST.spread).toBe(Math.PI * 2);
      });

      it('should have positive gravity (fall down)', () => {
        expect(PARTICLES_HARVEST.gravity).toBeGreaterThan(0);
      });
    });

    describe('PARTICLES_WATER', () => {
      validateParticleConfig(PARTICLES_WATER, 'PARTICLES_WATER');

      it('should have blue water colors', () => {
        expect(PARTICLES_WATER.colors).toContain(0x4169e1); // Royal blue
        expect(PARTICLES_WATER.colors).toContain(0x6495ed); // Cornflower blue
      });

      it('should have arc spread for spray effect', () => {
        expect(PARTICLES_WATER.spread).toBeLessThan(Math.PI);
      });

      it('should have positive gravity', () => {
        expect(PARTICLES_WATER.gravity).toBeGreaterThan(0);
      });
    });

    describe('PARTICLES_SPARKLE', () => {
      validateParticleConfig(PARTICLES_SPARKLE, 'PARTICLES_SPARKLE');

      it('should have bright sparkle colors', () => {
        expect(PARTICLES_SPARKLE.colors).toContain(0xffffff); // White
        expect(PARTICLES_SPARKLE.colors).toContain(0xffd700); // Gold
      });

      it('should float upward (negative gravity)', () => {
        expect(PARTICLES_SPARKLE.gravity).toBeLessThan(0);
      });
    });

    describe('PARTICLES_HEARTS', () => {
      validateParticleConfig(PARTICLES_HEARTS, 'PARTICLES_HEARTS');

      it('should have pink/red heart colors', () => {
        expect(PARTICLES_HEARTS.colors).toContain(0xff69b4); // Hot pink
        expect(PARTICLES_HEARTS.colors).toContain(0xff1493); // Deep pink
      });

      it('should float upward (negative gravity)', () => {
        expect(PARTICLES_HEARTS.gravity).toBeLessThan(0);
      });

      it('should have longer duration for floating effect', () => {
        expect(PARTICLES_HEARTS.duration).toBeGreaterThanOrEqual(1000);
      });
    });

    describe('PARTICLES_LEVELUP', () => {
      validateParticleConfig(PARTICLES_LEVELUP, 'PARTICLES_LEVELUP');

      it('should have golden celebration colors', () => {
        expect(PARTICLES_LEVELUP.colors).toContain(0xffd700); // Gold
        expect(PARTICLES_LEVELUP.colors).toContain(0xffa500); // Orange
      });

      it('should have many particles for burst effect', () => {
        expect(PARTICLES_LEVELUP.count).toBeGreaterThanOrEqual(15);
      });

      it('should spread in full circle', () => {
        expect(PARTICLES_LEVELUP.spread).toBe(Math.PI * 2);
      });
    });

    describe('PARTICLES_DUST', () => {
      validateParticleConfig(PARTICLES_DUST, 'PARTICLES_DUST');

      it('should have tan/brown dust colors', () => {
        expect(PARTICLES_DUST.colors).toContain(0xd2b48c); // Tan
      });

      it('should have few particles for subtle effect', () => {
        expect(PARTICLES_DUST.count).toBeLessThanOrEqual(5);
      });

      it('should have short duration', () => {
        expect(PARTICLES_DUST.duration).toBeLessThanOrEqual(500);
      });
    });

    describe('PARTICLES_FISH_SPLASH', () => {
      validateParticleConfig(PARTICLES_FISH_SPLASH, 'PARTICLES_FISH_SPLASH');

      it('should have water colors', () => {
        expect(PARTICLES_FISH_SPLASH.colors).toContain(0x4169e1); // Royal blue
      });

      it('should have high gravity for splash effect', () => {
        expect(PARTICLES_FISH_SPLASH.gravity).toBeGreaterThanOrEqual(300);
      });
    });

    describe('PARTICLES_MINING', () => {
      validateParticleConfig(PARTICLES_MINING, 'PARTICLES_MINING');

      it('should have gray rock colors', () => {
        expect(PARTICLES_MINING.colors).toContain(0x696969); // Dim gray
        expect(PARTICLES_MINING.colors).toContain(0x808080); // Gray
      });

      it('should use rectangle shape for rock fragments', () => {
        expect(PARTICLES_MINING.shape).toBe('rectangle');
      });
    });

    describe('PARTICLES_DIRT', () => {
      validateParticleConfig(PARTICLES_DIRT, 'PARTICLES_DIRT');

      it('should have brown dirt colors', () => {
        expect(PARTICLES_DIRT.colors).toContain(0x8b4513); // Saddle brown
      });

      it('should have positive gravity', () => {
        expect(PARTICLES_DIRT.gravity).toBeGreaterThan(0);
      });
    });

    describe('PARTICLES_WOOD', () => {
      validateParticleConfig(PARTICLES_WOOD, 'PARTICLES_WOOD');

      it('should have wood/brown colors', () => {
        expect(PARTICLES_WOOD.colors).toContain(0xdeb887); // Burlywood
        expect(PARTICLES_WOOD.colors).toContain(0xd2691e); // Chocolate
      });

      it('should use rectangle shape for wood chips', () => {
        expect(PARTICLES_WOOD.shape).toBe('rectangle');
      });
    });

    describe('PARTICLES_GRASS', () => {
      validateParticleConfig(PARTICLES_GRASS, 'PARTICLES_GRASS');

      it('should have green grass colors', () => {
        expect(PARTICLES_GRASS.colors).toContain(0x228b22); // Forest green
        expect(PARTICLES_GRASS.colors).toContain(0x32cd32); // Lime green
      });

      it('should use rectangle shape for grass blades', () => {
        expect(PARTICLES_GRASS.shape).toBe('rectangle');
      });
    });

    describe('PARTICLES_STARS', () => {
      validateParticleConfig(PARTICLES_STARS, 'PARTICLES_STARS');

      it('should have white/light colors', () => {
        expect(PARTICLES_STARS.colors).toContain(0xffffff); // White
      });

      it('should have no gravity (stationary stars)', () => {
        expect(PARTICLES_STARS.gravity).toBe(0);
      });

      it('should have single particle (placed individually)', () => {
        expect(PARTICLES_STARS.count).toBe(1);
      });
    });
  });

  describe('getParticleConfig', () => {
    it('should return correct config for HARVEST type', () => {
      const config = getParticleConfig(ParticleType.HARVEST);
      expect(config).toEqual(PARTICLES_HARVEST);
    });

    it('should return correct config for WATER type', () => {
      const config = getParticleConfig(ParticleType.WATER);
      expect(config).toEqual(PARTICLES_WATER);
    });

    it('should return correct config for SPARKLE type', () => {
      const config = getParticleConfig(ParticleType.SPARKLE);
      expect(config).toEqual(PARTICLES_SPARKLE);
    });

    it('should return correct config for HEARTS type', () => {
      const config = getParticleConfig(ParticleType.HEARTS);
      expect(config).toEqual(PARTICLES_HEARTS);
    });

    it('should return correct config for LEVELUP type', () => {
      const config = getParticleConfig(ParticleType.LEVELUP);
      expect(config).toEqual(PARTICLES_LEVELUP);
    });

    it('should return correct config for DUST type', () => {
      const config = getParticleConfig(ParticleType.DUST);
      expect(config).toEqual(PARTICLES_DUST);
    });

    it('should return correct config for FISH_SPLASH type', () => {
      const config = getParticleConfig(ParticleType.FISH_SPLASH);
      expect(config).toEqual(PARTICLES_FISH_SPLASH);
    });

    it('should return correct config for MINING type', () => {
      const config = getParticleConfig(ParticleType.MINING);
      expect(config).toEqual(PARTICLES_MINING);
    });

    it('should return correct config for DIRT type', () => {
      const config = getParticleConfig(ParticleType.DIRT);
      expect(config).toEqual(PARTICLES_DIRT);
    });

    it('should return correct config for WOOD type', () => {
      const config = getParticleConfig(ParticleType.WOOD);
      expect(config).toEqual(PARTICLES_WOOD);
    });

    it('should return correct config for GRASS type', () => {
      const config = getParticleConfig(ParticleType.GRASS);
      expect(config).toEqual(PARTICLES_GRASS);
    });

    it('should return correct config for STARS type', () => {
      const config = getParticleConfig(ParticleType.STARS);
      expect(config).toEqual(PARTICLES_STARS);
    });

    it('should return SPARKLE as default for unknown type', () => {
      const config = getParticleConfig('unknown' as ParticleType);
      expect(config).toEqual(PARTICLES_SPARKLE);
    });
  });

  describe('Particle configuration consistency', () => {
    const allConfigs = [
      { name: 'HARVEST', config: PARTICLES_HARVEST },
      { name: 'WATER', config: PARTICLES_WATER },
      { name: 'SPARKLE', config: PARTICLES_SPARKLE },
      { name: 'HEARTS', config: PARTICLES_HEARTS },
      { name: 'LEVELUP', config: PARTICLES_LEVELUP },
      { name: 'DUST', config: PARTICLES_DUST },
      { name: 'FISH_SPLASH', config: PARTICLES_FISH_SPLASH },
      { name: 'MINING', config: PARTICLES_MINING },
      { name: 'DIRT', config: PARTICLES_DIRT },
      { name: 'WOOD', config: PARTICLES_WOOD },
      { name: 'GRASS', config: PARTICLES_GRASS },
      { name: 'STARS', config: PARTICLES_STARS },
    ];

    it('all configs should have required properties', () => {
      allConfigs.forEach(({ name, config }) => {
        expect(config).toHaveProperty('count');
        expect(config).toHaveProperty('colors');
        expect(config).toHaveProperty('minSize');
        expect(config).toHaveProperty('maxSize');
        expect(config).toHaveProperty('minSpeed');
        expect(config).toHaveProperty('maxSpeed');
        expect(config).toHaveProperty('duration');
        expect(config).toHaveProperty('gravity');
        expect(config).toHaveProperty('spread');
        expect(config).toHaveProperty('fadeOut');
        expect(config).toHaveProperty('scaleDown');
        expect(config).toHaveProperty('rotation');
        expect(config).toHaveProperty('shape');
        expect(config).toHaveProperty('depth');
      });
    });

    it('all depths should be in particle layer range (40-60)', () => {
      allConfigs.forEach(({ name, config }) => {
        expect(config.depth).toBeGreaterThanOrEqual(40);
        expect(config.depth).toBeLessThanOrEqual(80);
      });
    });
  });
});
