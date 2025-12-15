import { describe, it, expect, beforeEach } from 'vitest';
import {
  FragmentId,
  FragmentRequirementType,
  FragmentColor,
  MEMORY_FRAGMENTS,
  getFragmentData,
  getFragmentHexColor,
  getRequirementDescription,
  getAllFragmentIds,
} from '../../data/memoryFragments';
import { MascotId } from '../../data/mascots';
import { MapId } from '../../data/maps';

/**
 * Tests for MemoryFragment entity data and requirements
 *
 * Note: The actual Phaser entity rendering is difficult to test without
 * full Phaser mocking. These tests verify the data and requirement logic
 * that the entity uses.
 */
describe('MemoryFragment entity data', () => {
  describe('fragment data structure', () => {
    it('should have all required properties for each fragment', () => {
      for (const fragmentId of getAllFragmentIds()) {
        const data = getFragmentData(fragmentId);

        expect(data.id).toBe(fragmentId);
        expect(data.name).toBeDefined();
        expect(data.location).toBeDefined();
        expect(data.mapId).toBeDefined();
        expect(typeof data.tileX).toBe('number');
        expect(typeof data.tileY).toBe('number');
        expect(data.requirement).toBeDefined();
        expect(data.content).toBeDefined();
        expect(data.contentType).toBeDefined();
        expect(data.color).toBeDefined();
        expect(data.hint).toBeDefined();
      }
    });

    it('should have valid tile positions', () => {
      for (const fragmentId of getAllFragmentIds()) {
        const data = getFragmentData(fragmentId);

        expect(data.tileX).toBeGreaterThanOrEqual(0);
        expect(data.tileY).toBeGreaterThanOrEqual(0);
      }
    });

    it('should have unique positions within each map', () => {
      const positions = new Map<string, FragmentId>();

      for (const fragmentId of getAllFragmentIds()) {
        const data = getFragmentData(fragmentId);
        const key = `${data.mapId}:${data.tileX}:${data.tileY}`;

        expect(positions.has(key)).toBe(false);
        positions.set(key, fragmentId);
      }
    });
  });

  describe('fragment requirements', () => {
    describe('NONE requirement', () => {
      it('should apply to fragment 1', () => {
        const data = getFragmentData(1);
        expect(data.requirement.type).toBe(FragmentRequirementType.NONE);
      });
    });

    describe('MASCOT_LEVEL requirements', () => {
      const mascotFragments: Array<{ id: FragmentId; mascotId: MascotId }> = [
        { id: 2, mascotId: MascotId.CATBBI },
        { id: 3, mascotId: MascotId.DALRING },
        { id: 4, mascotId: MascotId.MYNGMYNG },
        { id: 5, mascotId: MascotId.HANTATPUNG },
        { id: 6, mascotId: MascotId.SAMHANI },
        { id: 7, mascotId: MascotId.WOONBABY },
      ];

      it.each(mascotFragments)(
        'should require $mascotId for fragment $id',
        ({ id, mascotId }) => {
          const data = getFragmentData(id);
          expect(data.requirement.type).toBe(FragmentRequirementType.MASCOT_LEVEL);
          expect(data.requirement.mascotId).toBe(mascotId);
          expect(data.requirement.mascotLevel).toBe(5);
        }
      );
    });

    describe('ALL_MASCOTS_LEVEL requirements', () => {
      it('should require all mascots at level 3 for fragment 8', () => {
        const data = getFragmentData(8);
        expect(data.requirement.type).toBe(FragmentRequirementType.ALL_MASCOTS_LEVEL);
        expect(data.requirement.allMascotsMinLevel).toBe(3);
      });

      it('should require all mascots at level 8 for fragment 12', () => {
        const data = getFragmentData(12);
        expect(data.requirement.type).toBe(FragmentRequirementType.ALL_MASCOTS_LEVEL);
        expect(data.requirement.allMascotsMinLevel).toBe(8);
      });
    });

    describe('FRAGMENTS_COLLECTED requirements', () => {
      it('should require 5 fragments for fragment 9', () => {
        const data = getFragmentData(9);
        expect(data.requirement.type).toBe(FragmentRequirementType.FRAGMENTS_COLLECTED);
        expect(data.requirement.fragmentCount).toBe(5);
      });

      it('should require 7 fragments for fragment 10', () => {
        const data = getFragmentData(10);
        expect(data.requirement.type).toBe(FragmentRequirementType.FRAGMENTS_COLLECTED);
        expect(data.requirement.fragmentCount).toBe(7);
      });

      it('should require 9 fragments for fragment 11', () => {
        const data = getFragmentData(11);
        expect(data.requirement.type).toBe(FragmentRequirementType.FRAGMENTS_COLLECTED);
        expect(data.requirement.fragmentCount).toBe(9);
      });
    });
  });

  describe('fragment colors', () => {
    it('should have unique colors for mascot-specific fragments', () => {
      const colors = new Set<FragmentColor>();

      for (let i = 2; i <= 7; i++) {
        const data = getFragmentData(i as FragmentId);
        expect(colors.has(data.color)).toBe(false);
        colors.add(data.color);
      }
    });

    it('should have valid hex colors', () => {
      for (const color of Object.values(FragmentColor)) {
        const hex = getFragmentHexColor(color);
        expect(hex).toBeGreaterThanOrEqual(0);
        expect(hex).toBeLessThanOrEqual(0xffffff);
      }
    });

    it('should return specific colors for known fragments', () => {
      expect(getFragmentData(1).color).toBe(FragmentColor.WHITE);
      expect(getFragmentData(12).color).toBe(FragmentColor.RAINBOW);
      expect(getFragmentData(8).color).toBe(FragmentColor.GOLD);
    });
  });

  describe('fragment content', () => {
    it('should have text content type for simple messages', () => {
      const textFragments: FragmentId[] = [1, 9, 10];
      for (const id of textFragments) {
        expect(getFragmentData(id).contentType).toBe('text');
      }
    });

    it('should have vision content type for mascot visions', () => {
      const visionFragments: FragmentId[] = [2, 3, 4, 5, 6, 7, 8];
      for (const id of visionFragments) {
        expect(getFragmentData(id).contentType).toBe('vision');
      }
    });

    it('should have flashback content type for major story reveals', () => {
      expect(getFragmentData(11).contentType).toBe('flashback');
      expect(getFragmentData(12).contentType).toBe('flashback');
    });

    it('should have meaningful content for all fragments', () => {
      for (const fragmentId of getAllFragmentIds()) {
        const data = getFragmentData(fragmentId);
        expect(data.content.length).toBeGreaterThan(20);
      }
    });
  });

  describe('fragment locations', () => {
    it('should distribute fragments across multiple maps', () => {
      const maps = new Set<MapId>();

      for (const fragmentId of getAllFragmentIds()) {
        maps.add(getFragmentData(fragmentId).mapId);
      }

      expect(maps.size).toBeGreaterThan(3);
    });

    it('should have starting fragment in Village', () => {
      expect(getFragmentData(1).mapId).toBe(MapId.VILLAGE);
    });

    it('should have final fragment in Village', () => {
      expect(getFragmentData(12).mapId).toBe(MapId.VILLAGE);
    });
  });

  describe('requirement descriptions', () => {
    it('should provide human-readable description for NONE', () => {
      const desc = getRequirementDescription({ type: FragmentRequirementType.NONE });
      expect(desc).toBe('No requirements');
    });

    it('should mention mascot name for MASCOT_LEVEL', () => {
      const desc = getRequirementDescription({
        type: FragmentRequirementType.MASCOT_LEVEL,
        mascotId: MascotId.CATBBI,
        mascotLevel: 5,
      });
      expect(desc).toContain('Catbbi');
      expect(desc).toContain('5');
    });

    it('should mention "all mascots" for ALL_MASCOTS_LEVEL', () => {
      const desc = getRequirementDescription({
        type: FragmentRequirementType.ALL_MASCOTS_LEVEL,
        allMascotsMinLevel: 3,
      });
      expect(desc.toLowerCase()).toContain('all mascots');
      expect(desc).toContain('3');
    });

    it('should mention count for FRAGMENTS_COLLECTED', () => {
      const desc = getRequirementDescription({
        type: FragmentRequirementType.FRAGMENTS_COLLECTED,
        fragmentCount: 5,
      });
      expect(desc).toContain('5');
      expect(desc.toLowerCase()).toContain('fragment');
    });
  });

  describe('fragment hints', () => {
    it('should provide helpful hints for all fragments', () => {
      for (const fragmentId of getAllFragmentIds()) {
        const data = getFragmentData(fragmentId);
        expect(data.hint.length).toBeGreaterThan(10);
      }
    });

    it('should mention requirements in hints', () => {
      // Fragment 2 hint should mention Catbbi
      expect(getFragmentData(2).hint.toLowerCase()).toContain('catbbi');

      // Fragment 9 hint should mention fragments
      expect(getFragmentData(9).hint.toLowerCase()).toContain('fragment');
    });
  });

  describe('story progression', () => {
    it('should have increasing difficulty from fragment 1 to 12', () => {
      // Fragment 1 has no requirements
      expect(getFragmentData(1).requirement.type).toBe(FragmentRequirementType.NONE);

      // Fragment 12 has the hardest requirements
      const final = getFragmentData(12);
      expect(final.requirement.type).toBe(FragmentRequirementType.ALL_MASCOTS_LEVEL);
      expect(final.requirement.allMascotsMinLevel).toBe(8);
    });

    it('should have fragment 9-11 require increasing fragment counts', () => {
      const req9 = getFragmentData(9).requirement;
      const req10 = getFragmentData(10).requirement;
      const req11 = getFragmentData(11).requirement;

      expect(req9.fragmentCount).toBeLessThan(req10.fragmentCount!);
      expect(req10.fragmentCount).toBeLessThan(req11.fragmentCount!);
    });
  });
});
