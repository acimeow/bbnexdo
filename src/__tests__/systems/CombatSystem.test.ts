import { describe, it, expect, beforeEach, vi } from 'vitest';
import '../setup';

import {
  CombatSystem,
  WEAPONS,
  WeaponData,
} from '../../systems/CombatSystem';

describe('CombatSystem', () => {
  let combatSystem: CombatSystem;

  beforeEach(() => {
    CombatSystem.resetInstance();
    combatSystem = CombatSystem.getInstance();
  });

  describe('Singleton Pattern', () => {
    it('should return same instance', () => {
      const instance1 = CombatSystem.getInstance();
      const instance2 = CombatSystem.getInstance();
      expect(instance1).toBe(instance2);
    });

    it('should reset instance properly', () => {
      const instance1 = CombatSystem.getInstance();
      CombatSystem.resetInstance();
      const instance2 = CombatSystem.getInstance();
      expect(instance1).not.toBe(instance2);
    });
  });

  describe('Initial State', () => {
    it('should have 100 HP by default', () => {
      expect(combatSystem.getHP()).toBe(100);
      expect(combatSystem.getMaxHP()).toBe(100);
    });

    it('should have 100% HP', () => {
      expect(combatSystem.getHPPercent()).toBe(1);
    });

    it('should not be dead', () => {
      expect(combatSystem.getIsDead()).toBe(false);
    });

    it('should not be invincible', () => {
      expect(combatSystem.getIsInvincible()).toBe(false);
    });

    it('should not be attacking', () => {
      expect(combatSystem.getIsAttacking()).toBe(false);
    });

    it('should have fist equipped by default', () => {
      expect(combatSystem.getEquippedWeapon().id).toBe('fist');
    });
  });

  describe('WEAPONS', () => {
    it('should have 4 weapons defined', () => {
      expect(Object.keys(WEAPONS)).toHaveLength(4);
      expect(WEAPONS.fist).toBeDefined();
      expect(WEAPONS.rusty_sword).toBeDefined();
      expect(WEAPONS.iron_sword).toBeDefined();
      expect(WEAPONS.galaxy_sword).toBeDefined();
    });

    it('should have increasing damage for better weapons', () => {
      expect(WEAPONS.fist.damage).toBeLessThan(WEAPONS.rusty_sword.damage);
      expect(WEAPONS.rusty_sword.damage).toBeLessThan(WEAPONS.iron_sword.damage);
      expect(WEAPONS.iron_sword.damage).toBeLessThan(WEAPONS.galaxy_sword.damage);
    });

    it('should have valid weapon data structure', () => {
      for (const weapon of Object.values(WEAPONS)) {
        expect(weapon.id).toBeDefined();
        expect(weapon.name).toBeDefined();
        expect(weapon.damage).toBeGreaterThanOrEqual(0);
        expect(weapon.knockback).toBeGreaterThanOrEqual(0);
        expect(weapon.attackSpeed).toBeGreaterThan(0);
        expect(weapon.range).toBeGreaterThan(0);
        expect(weapon.energyCost).toBeGreaterThanOrEqual(0);
      }
    });
  });

  describe('getAvailableWeapons', () => {
    it('should return all weapons', () => {
      const weapons = CombatSystem.getAvailableWeapons();
      expect(weapons).toHaveLength(4);
    });

    it('should return weapon data objects', () => {
      const weapons = CombatSystem.getAvailableWeapons();
      expect(weapons[0]).toHaveProperty('id');
      expect(weapons[0]).toHaveProperty('damage');
    });
  });

  describe('HP Management', () => {
    describe('takeDamage', () => {
      it('should reduce HP', () => {
        const result = combatSystem.takeDamage(20);

        expect(combatSystem.getHP()).toBe(80);
        expect(result.damageTaken).toBe(20);
        expect(result.died).toBe(false);
      });

      it('should apply defense reduction', () => {
        combatSystem.setBaseDefense(5);
        const result = combatSystem.takeDamage(20);

        expect(result.damageTaken).toBe(15);
        expect(combatSystem.getHP()).toBe(85);
      });

      it('should deal minimum 1 damage', () => {
        combatSystem.setBaseDefense(100);
        const result = combatSystem.takeDamage(5);

        expect(result.damageTaken).toBe(1);
      });

      it('should not go below 0 HP', () => {
        combatSystem.takeDamage(150);
        expect(combatSystem.getHP()).toBe(0);
      });

      it('should trigger invincibility frames', () => {
        combatSystem.takeDamage(10);
        expect(combatSystem.getIsInvincible()).toBe(true);
      });

      it('should not take damage while invincible', () => {
        combatSystem.takeDamage(10);
        const result = combatSystem.takeDamage(50);

        expect(result.damageTaken).toBe(0);
        expect(combatSystem.getHP()).toBe(90);
      });

      it('should not take damage when dead', () => {
        combatSystem.takeDamage(100);
        const result = combatSystem.takeDamage(50);

        expect(result.damageTaken).toBe(0);
      });

      it('should emit damageTaken event', () => {
        const callback = vi.fn();
        combatSystem.events.on('damageTaken', callback);

        combatSystem.takeDamage(15);

        expect(callback).toHaveBeenCalledWith(expect.objectContaining({
          damage: 15,
          rawDamage: 15,
          currentHP: 85,
          maxHP: 100,
        }));
      });

      it('should calculate knockback', () => {
        const result = combatSystem.takeDamage(10, 100, Math.PI / 4);

        expect(result.knockbackX).toBeCloseTo(100 * Math.cos(Math.PI / 4));
        expect(result.knockbackY).toBeCloseTo(100 * Math.sin(Math.PI / 4));
      });

      it('should apply knockback resistance', () => {
        combatSystem.setKnockbackResistance(0.5);
        const result = combatSystem.takeDamage(10, 100, 0);

        expect(result.knockbackX).toBe(50);
      });

      it('should return died=true when HP reaches 0', () => {
        const result = combatSystem.takeDamage(100);

        expect(result.died).toBe(true);
        expect(combatSystem.getIsDead()).toBe(true);
      });
    });

    describe('heal', () => {
      it('should restore HP', () => {
        combatSystem.setHP(50);
        const healed = combatSystem.heal(30);

        expect(combatSystem.getHP()).toBe(80);
        expect(healed).toBe(30);
      });

      it('should not exceed max HP', () => {
        combatSystem.setHP(90);
        const healed = combatSystem.heal(50);

        expect(combatSystem.getHP()).toBe(100);
        expect(healed).toBe(10);
      });

      it('should not heal when dead', () => {
        combatSystem.takeDamage(100);
        const healed = combatSystem.heal(50);

        expect(healed).toBe(0);
        expect(combatSystem.getHP()).toBe(0);
      });

      it('should emit healed event', () => {
        const callback = vi.fn();
        combatSystem.events.on('healed', callback);

        combatSystem.setHP(50);
        combatSystem.heal(20);

        expect(callback).toHaveBeenCalledWith(expect.objectContaining({
          amount: 20,
          currentHP: 70,
          maxHP: 100,
        }));
      });

      it('should not emit healed event when no healing done', () => {
        const callback = vi.fn();
        combatSystem.events.on('healed', callback);

        combatSystem.heal(50); // Already at max HP

        expect(callback).not.toHaveBeenCalled();
      });
    });

    describe('fullHeal', () => {
      it('should restore HP to max', () => {
        combatSystem.setHP(10);
        combatSystem.fullHeal();

        expect(combatSystem.getHP()).toBe(100);
      });

      it('should emit healed event', () => {
        const callback = vi.fn();
        combatSystem.events.on('healed', callback);

        combatSystem.setHP(50);
        combatSystem.fullHeal();

        expect(callback).toHaveBeenCalledWith(expect.objectContaining({
          currentHP: 100,
          maxHP: 100,
        }));
      });
    });

    describe('setHP', () => {
      it('should set HP directly', () => {
        combatSystem.setHP(75);
        expect(combatSystem.getHP()).toBe(75);
      });

      it('should clamp to valid range', () => {
        combatSystem.setHP(-10);
        expect(combatSystem.getHP()).toBe(0);

        combatSystem.setHP(200);
        expect(combatSystem.getHP()).toBe(100);
      });

      it('should emit hpChanged event', () => {
        const callback = vi.fn();
        combatSystem.events.on('hpChanged', callback);

        combatSystem.setHP(60);

        expect(callback).toHaveBeenCalledWith({
          currentHP: 60,
          maxHP: 100,
        });
      });
    });

    describe('setMaxHP', () => {
      it('should update max HP', () => {
        combatSystem.setMaxHP(150);
        expect(combatSystem.getMaxHP()).toBe(150);
      });

      it('should not go below 1', () => {
        combatSystem.setMaxHP(0);
        expect(combatSystem.getMaxHP()).toBe(1);
      });

      it('should reduce current HP if exceeds new max', () => {
        combatSystem.setMaxHP(50);
        expect(combatSystem.getHP()).toBe(50);
      });

      it('should emit maxHPChanged event', () => {
        const callback = vi.fn();
        combatSystem.events.on('maxHPChanged', callback);

        combatSystem.setMaxHP(120);

        expect(callback).toHaveBeenCalledWith({
          currentHP: 100,
          maxHP: 120,
        });
      });
    });
  });

  describe('Attack System', () => {
    describe('canAttack', () => {
      it('should be able to attack initially', () => {
        expect(combatSystem.canAttack()).toBe(true);
      });

      it('should not attack when dead', () => {
        combatSystem.takeDamage(100);
        expect(combatSystem.canAttack()).toBe(false);
      });

      it('should not attack while attacking', () => {
        combatSystem.attack(0, 0, 0);
        expect(combatSystem.canAttack()).toBe(false);
      });
    });

    describe('attack', () => {
      it('should return attack data', () => {
        const result = combatSystem.attack(100, 100, 0);

        expect(result).not.toBeNull();
        expect(result!.success).toBe(true);
        expect(result!.damage).toBeGreaterThan(0);
        expect(result!.knockback).toBeGreaterThanOrEqual(0);
        expect(result!.range).toBeGreaterThan(0);
      });

      it('should calculate hitbox position based on facing', () => {
        const weapon = combatSystem.getEquippedWeapon();
        const result = combatSystem.attack(100, 100, 0);

        expect(result!.hitboxX).toBe(100 + weapon.range);
        expect(result!.hitboxY).toBe(100);
      });

      it('should set attacking state', () => {
        combatSystem.attack(0, 0, 0);
        expect(combatSystem.getIsAttacking()).toBe(true);
      });

      it('should return null when cannot attack', () => {
        combatSystem.takeDamage(100);
        const result = combatSystem.attack(0, 0, 0);

        expect(result).toBeNull();
      });

      it('should emit attackStarted event', () => {
        const callback = vi.fn();
        combatSystem.events.on('attackStarted', callback);

        combatSystem.attack(50, 50, Math.PI);

        expect(callback).toHaveBeenCalledWith(expect.objectContaining({
          weapon: expect.any(Object),
          damage: expect.any(Number),
          knockback: expect.any(Number),
          range: expect.any(Number),
          facingAngle: Math.PI,
        }));
      });

      it('should include weapon damage in total attack', () => {
        combatSystem.equipWeapon('galaxy_sword');
        const result = combatSystem.attack(0, 0, 0);

        expect(result!.damage).toBe(combatSystem.getTotalAttack());
      });
    });

    describe('getTotalAttack', () => {
      it('should combine base attack with weapon damage', () => {
        const baseAttack = 5; // Default base attack
        const fistDamage = WEAPONS.fist.damage;

        expect(combatSystem.getTotalAttack()).toBe(baseAttack + fistDamage);
      });

      it('should update with weapon change', () => {
        const initialAttack = combatSystem.getTotalAttack();

        combatSystem.equipWeapon('galaxy_sword');
        const newAttack = combatSystem.getTotalAttack();

        expect(newAttack).toBeGreaterThan(initialAttack);
      });
    });

    describe('getTotalDefense', () => {
      it('should return base defense', () => {
        expect(combatSystem.getTotalDefense()).toBe(0);

        combatSystem.setBaseDefense(10);
        expect(combatSystem.getTotalDefense()).toBe(10);
      });
    });
  });

  describe('Weapon Management', () => {
    describe('equipWeapon', () => {
      it('should equip valid weapon', () => {
        const result = combatSystem.equipWeapon('iron_sword');

        expect(result).toBe(true);
        expect(combatSystem.getEquippedWeapon().id).toBe('iron_sword');
      });

      it('should return false for invalid weapon', () => {
        const result = combatSystem.equipWeapon('nonexistent');

        expect(result).toBe(false);
        expect(combatSystem.getEquippedWeapon().id).toBe('fist');
      });

      it('should emit weaponChanged event', () => {
        const callback = vi.fn();
        combatSystem.events.on('weaponChanged', callback);

        combatSystem.equipWeapon('rusty_sword');

        expect(callback).toHaveBeenCalledWith({
          weapon: WEAPONS.rusty_sword,
        });
      });
    });

    describe('getEquippedWeapon', () => {
      it('should return current weapon data', () => {
        combatSystem.equipWeapon('iron_sword');
        const weapon = combatSystem.getEquippedWeapon();

        expect(weapon).toEqual(WEAPONS.iron_sword);
      });
    });
  });

  describe('Death and Respawn', () => {
    it('should emit playerDied event on death', () => {
      const callback = vi.fn();
      combatSystem.events.on('playerDied', callback);

      combatSystem.takeDamage(100);

      expect(callback).toHaveBeenCalledTimes(1);
    });

    describe('respawn', () => {
      beforeEach(() => {
        combatSystem.takeDamage(100);
      });

      it('should restore to 50% HP', () => {
        combatSystem.respawn();

        expect(combatSystem.getHP()).toBe(50);
        expect(combatSystem.getIsDead()).toBe(false);
      });

      it('should grant extended invincibility', () => {
        combatSystem.respawn();
        expect(combatSystem.getIsInvincible()).toBe(true);
      });

      it('should emit playerRespawned event', () => {
        const callback = vi.fn();
        combatSystem.events.on('playerRespawned', callback);

        combatSystem.respawn();

        expect(callback).toHaveBeenCalledWith({
          currentHP: 50,
          maxHP: 100,
        });
      });
    });

    describe('fullRespawn', () => {
      beforeEach(() => {
        combatSystem.takeDamage(100);
      });

      it('should restore to full HP', () => {
        combatSystem.fullRespawn();

        expect(combatSystem.getHP()).toBe(100);
        expect(combatSystem.getIsDead()).toBe(false);
      });

      it('should not grant invincibility', () => {
        combatSystem.fullRespawn();
        expect(combatSystem.getIsInvincible()).toBe(false);
      });

      it('should emit playerRespawned event', () => {
        const callback = vi.fn();
        combatSystem.events.on('playerRespawned', callback);

        combatSystem.fullRespawn();

        expect(callback).toHaveBeenCalledWith({
          currentHP: 100,
          maxHP: 100,
        });
      });
    });
  });

  describe('update', () => {
    it('should end invincibility after duration', () => {
      combatSystem.takeDamage(10);
      expect(combatSystem.getIsInvincible()).toBe(true);

      // Simulate 1 second passing (default invincibility is 1000ms)
      combatSystem.update(1000);

      expect(combatSystem.getIsInvincible()).toBe(false);
    });

    it('should emit invincibilityEnded event', () => {
      const callback = vi.fn();
      combatSystem.events.on('invincibilityEnded', callback);

      combatSystem.takeDamage(10);
      combatSystem.update(1000);

      expect(callback).toHaveBeenCalledTimes(1);
    });

    it('should end attack animation after duration', () => {
      combatSystem.attack(0, 0, 0);
      expect(combatSystem.getIsAttacking()).toBe(true);

      // Attack animation is 200ms
      combatSystem.update(200);

      expect(combatSystem.getIsAttacking()).toBe(false);
    });

    it('should emit attackEnded event', () => {
      const callback = vi.fn();
      combatSystem.events.on('attackEnded', callback);

      combatSystem.attack(0, 0, 0);
      combatSystem.update(200);

      expect(callback).toHaveBeenCalledTimes(1);
    });

    it('should handle partial time updates', () => {
      combatSystem.takeDamage(10);

      combatSystem.update(500); // Half way
      expect(combatSystem.getIsInvincible()).toBe(true);

      combatSystem.update(500); // Full duration
      expect(combatSystem.getIsInvincible()).toBe(false);
    });
  });

  describe('Stat Modification', () => {
    describe('setBaseAttack', () => {
      it('should update base attack', () => {
        combatSystem.setBaseAttack(20);
        expect(combatSystem.getTotalAttack()).toBe(20 + WEAPONS.fist.damage);
      });

      it('should not go below 0', () => {
        combatSystem.setBaseAttack(-10);
        expect(combatSystem.getTotalAttack()).toBe(0 + WEAPONS.fist.damage);
      });
    });

    describe('setBaseDefense', () => {
      it('should update base defense', () => {
        combatSystem.setBaseDefense(15);
        expect(combatSystem.getTotalDefense()).toBe(15);
      });

      it('should not go below 0', () => {
        combatSystem.setBaseDefense(-5);
        expect(combatSystem.getTotalDefense()).toBe(0);
      });
    });

    describe('setKnockbackResistance', () => {
      it('should update knockback resistance', () => {
        combatSystem.setKnockbackResistance(0.5);
        const result = combatSystem.takeDamage(10, 100, 0);

        expect(result.knockbackX).toBe(50);
      });

      it('should clamp between 0 and 1', () => {
        combatSystem.setKnockbackResistance(2);
        let result = combatSystem.takeDamage(10, 100, 0);
        expect(result.knockbackX).toBe(0); // Full resistance

        CombatSystem.resetInstance();
        combatSystem = CombatSystem.getInstance();

        combatSystem.setKnockbackResistance(-1);
        result = combatSystem.takeDamage(10, 100, 0);
        expect(result.knockbackX).toBe(100); // No resistance
      });
    });

    describe('setInvincibilityDuration', () => {
      it('should update invincibility duration', () => {
        combatSystem.setInvincibilityDuration(500);
        combatSystem.takeDamage(10);

        combatSystem.update(500);
        expect(combatSystem.getIsInvincible()).toBe(false);
      });

      it('should not go below 0', () => {
        combatSystem.setInvincibilityDuration(-100);
        combatSystem.takeDamage(10);

        combatSystem.update(0);
        expect(combatSystem.getIsInvincible()).toBe(false);
      });
    });
  });

  describe('getCombatStats', () => {
    it('should return all combat stats', () => {
      combatSystem.setHP(80);
      combatSystem.setBaseAttack(10);
      combatSystem.setBaseDefense(5);
      combatSystem.setKnockbackResistance(0.3);

      const stats = combatSystem.getCombatStats();

      expect(stats.hp).toBe(80);
      expect(stats.maxHP).toBe(100);
      expect(stats.attack).toBe(10 + WEAPONS.fist.damage);
      expect(stats.defense).toBe(5);
      expect(stats.knockbackResistance).toBe(0.3);
    });
  });

  describe('Serialization', () => {
    it('should serialize combat data', () => {
      combatSystem.setHP(75);
      combatSystem.setMaxHP(120);
      combatSystem.setBaseAttack(15);
      combatSystem.setBaseDefense(8);
      combatSystem.equipWeapon('iron_sword');

      const data = combatSystem.serialize();

      expect(data.hp).toBe(75);
      expect(data.maxHP).toBe(120);
      expect(data.attack).toBe(15);
      expect(data.defense).toBe(8);
      expect(data.equippedWeaponId).toBe('iron_sword');
    });

    it('should deserialize combat data', () => {
      const data = {
        hp: 60,
        maxHP: 150,
        attack: 20,
        defense: 10,
        equippedWeaponId: 'galaxy_sword',
      };

      combatSystem.deserialize(data);

      expect(combatSystem.getHP()).toBe(60);
      expect(combatSystem.getMaxHP()).toBe(150);
      expect(combatSystem.getTotalAttack()).toBe(20 + WEAPONS.galaxy_sword.damage);
      expect(combatSystem.getTotalDefense()).toBe(10);
      expect(combatSystem.getEquippedWeapon().id).toBe('galaxy_sword');
    });

    it('should set dead state based on HP', () => {
      const deadData = {
        hp: 0,
        maxHP: 100,
        attack: 5,
        defense: 0,
        equippedWeaponId: 'fist',
      };

      combatSystem.deserialize(deadData);
      expect(combatSystem.getIsDead()).toBe(true);

      CombatSystem.resetInstance();
      combatSystem = CombatSystem.getInstance();

      const aliveData = {
        hp: 50,
        maxHP: 100,
        attack: 5,
        defense: 0,
        equippedWeaponId: 'fist',
      };

      combatSystem.deserialize(aliveData);
      expect(combatSystem.getIsDead()).toBe(false);
    });
  });

  describe('destroy', () => {
    it('should remove all event listeners', () => {
      const callback = vi.fn();
      combatSystem.events.on('damageTaken', callback);

      combatSystem.destroy();
      combatSystem.events.emit('damageTaken', {});

      expect(callback).not.toHaveBeenCalled();
    });
  });
});
