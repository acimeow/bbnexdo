import { describe, it, expect } from 'vitest';
import {
  FragmentId,
  FragmentRequirementType,
  FragmentColor,
  MEMORY_FRAGMENTS,
  getFragmentData,
  getAllFragmentIds,
  getFragmentsInMap,
  getFragmentAtPosition,
  getTotalFragmentCount,
  getFragmentHexColor,
  getRequirementDescription,
} from '../../data/memoryFragments';
import { MapId } from '../../data/maps';
import { MascotId } from '../../data/mascots';

describe('Memory Fragments Data', () => {
  describe('MEMORY_FRAGMENTS', () => {
    it('should have exactly 12 fragments', () => {
      const fragmentIds = Object.keys(MEMORY_FRAGMENTS);
      expect(fragmentIds).toHaveLength(12);
    });

    it('should have fragments with IDs 1-12', () => {
      for (let i = 1; i <= 12; i++) {
        expect(MEMORY_FRAGMENTS[i as FragmentId]).toBeDefined();
      }
    });

    it('should have unique names for each fragment', () => {
      const names = Object.values(MEMORY_FRAGMENTS).map(f => f.name);
      const uniqueNames = new Set(names);
      expect(uniqueNames.size).toBe(12);
    });

    it('should have valid map IDs for all fragments', () => {
      for (const fragment of Object.values(MEMORY_FRAGMENTS)) {
        expect(Object.values(MapId)).toContain(fragment.mapId);
      }
    });

    it('should have valid content types', () => {
      const validTypes = ['text', 'vision', 'flashback'];
      for (const fragment of Object.values(MEMORY_FRAGMENTS)) {
        expect(validTypes).toContain(fragment.contentType);
      }
    });

    it('should have non-empty content for all fragments', () => {
      for (const fragment of Object.values(MEMORY_FRAGMENTS)) {
        expect(fragment.content.length).toBeGreaterThan(0);
      }
    });

    it('should have non-empty hints for all fragments', () => {
      for (const fragment of Object.values(MEMORY_FRAGMENTS)) {
        expect(fragment.hint.length).toBeGreaterThan(0);
      }
    });

    it('should have valid colors for all fragments', () => {
      for (const fragment of Object.values(MEMORY_FRAGMENTS)) {
        expect(Object.values(FragmentColor)).toContain(fragment.color);
      }
    });
  });

  describe('Fragment 1 - The Beginning', () => {
    it('should have no requirements', () => {
      const fragment = MEMORY_FRAGMENTS[1];
      expect(fragment.name).toBe('The Beginning');
      expect(fragment.requirement.type).toBe(FragmentRequirementType.NONE);
      expect(fragment.mapId).toBe(MapId.VILLAGE);
    });
  });

  describe('Mascot-specific fragments (2-7)', () => {
    const mascotFragments: Array<{ id: FragmentId; mascotId: MascotId; level: number }> = [
      { id: 2, mascotId: MascotId.CATBBI, level: 5 },
      { id: 3, mascotId: MascotId.DALRING, level: 5 },
      { id: 4, mascotId: MascotId.MYNGMYNG, level: 5 },
      { id: 5, mascotId: MascotId.HANTATPUNG, level: 5 },
      { id: 6, mascotId: MascotId.SAMHANI, level: 5 },
      { id: 7, mascotId: MascotId.WOONBABY, level: 5 },
    ];

    it.each(mascotFragments)(
      'should require mascot level 5 for fragment $id',
      ({ id, mascotId, level }) => {
        const fragment = MEMORY_FRAGMENTS[id];
        expect(fragment.requirement.type).toBe(FragmentRequirementType.MASCOT_LEVEL);
        expect(fragment.requirement.mascotId).toBe(mascotId);
        expect(fragment.requirement.mascotLevel).toBe(level);
      }
    );
  });

  describe('Fragment 8 - The Perfect Harmony', () => {
    it('should require all mascots at level 3', () => {
      const fragment = MEMORY_FRAGMENTS[8];
      expect(fragment.name).toBe('The Perfect Harmony');
      expect(fragment.requirement.type).toBe(FragmentRequirementType.ALL_MASCOTS_LEVEL);
      expect(fragment.requirement.allMascotsMinLevel).toBe(3);
    });
  });

  describe('Fragment collection requirements (9-11)', () => {
    const collectionFragments: Array<{ id: FragmentId; count: number }> = [
      { id: 9, count: 5 },
      { id: 10, count: 7 },
      { id: 11, count: 9 },
    ];

    it.each(collectionFragments)(
      'should require $count fragments for fragment $id',
      ({ id, count }) => {
        const fragment = MEMORY_FRAGMENTS[id];
        expect(fragment.requirement.type).toBe(FragmentRequirementType.FRAGMENTS_COLLECTED);
        expect(fragment.requirement.fragmentCount).toBe(count);
      }
    );
  });

  describe('Fragment 12 - The Choice', () => {
    it('should require all mascots at level 8', () => {
      const fragment = MEMORY_FRAGMENTS[12];
      expect(fragment.name).toBe('The Choice');
      expect(fragment.requirement.type).toBe(FragmentRequirementType.ALL_MASCOTS_LEVEL);
      expect(fragment.requirement.allMascotsMinLevel).toBe(8);
      expect(fragment.color).toBe(FragmentColor.RAINBOW);
    });
  });

  describe('getFragmentData', () => {
    it('should return fragment data by ID', () => {
      const fragment = getFragmentData(1);
      expect(fragment).toBeDefined();
      expect(fragment.id).toBe(1);
      expect(fragment.name).toBe('The Beginning');
    });

    it('should return correct data for all fragment IDs', () => {
      for (let i = 1; i <= 12; i++) {
        const fragment = getFragmentData(i as FragmentId);
        expect(fragment.id).toBe(i);
      }
    });
  });

  describe('getAllFragmentIds', () => {
    it('should return all 12 fragment IDs', () => {
      const ids = getAllFragmentIds();
      expect(ids).toHaveLength(12);
      expect(ids).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    });
  });

  describe('getFragmentsInMap', () => {
    it('should return fragments in Village', () => {
      const fragments = getFragmentsInMap(MapId.VILLAGE);
      expect(fragments.length).toBeGreaterThan(0);
      expect(fragments.every(f => f.mapId === MapId.VILLAGE)).toBe(true);
    });

    it('should return fragments in Nexdo City', () => {
      const fragments = getFragmentsInMap(MapId.NEXDO_CITY);
      expect(fragments.length).toBeGreaterThan(0);
      expect(fragments.every(f => f.mapId === MapId.NEXDO_CITY)).toBe(true);
    });

    it('should return empty array for map with no fragments', () => {
      const fragments = getFragmentsInMap(MapId.MINE);
      expect(fragments).toHaveLength(0);
    });
  });

  describe('getFragmentAtPosition', () => {
    it('should return fragment at correct position', () => {
      const fragment1 = MEMORY_FRAGMENTS[1];
      const found = getFragmentAtPosition(fragment1.mapId, fragment1.tileX, fragment1.tileY);
      expect(found).toBeDefined();
      expect(found?.id).toBe(1);
    });

    it('should return undefined for invalid position', () => {
      const found = getFragmentAtPosition(MapId.VILLAGE, 999, 999);
      expect(found).toBeUndefined();
    });
  });

  describe('getTotalFragmentCount', () => {
    it('should return 12', () => {
      expect(getTotalFragmentCount()).toBe(12);
    });
  });

  describe('getFragmentHexColor', () => {
    it('should return correct hex color for WHITE', () => {
      expect(getFragmentHexColor(FragmentColor.WHITE)).toBe(0xffffff);
    });

    it('should return correct hex color for GOLD', () => {
      expect(getFragmentHexColor(FragmentColor.GOLD)).toBe(0xffd700);
    });

    it('should return correct hex color for RAINBOW', () => {
      expect(getFragmentHexColor(FragmentColor.RAINBOW)).toBe(0xff69b4);
    });

    it('should return white for unknown color', () => {
      expect(getFragmentHexColor('unknown' as FragmentColor)).toBe(0xffffff);
    });

    it('should return valid hex colors for all fragment colors', () => {
      for (const color of Object.values(FragmentColor)) {
        const hexColor = getFragmentHexColor(color);
        expect(hexColor).toBeGreaterThanOrEqual(0);
        expect(hexColor).toBeLessThanOrEqual(0xffffff);
      }
    });
  });

  describe('getRequirementDescription', () => {
    it('should describe NONE requirement', () => {
      const desc = getRequirementDescription({ type: FragmentRequirementType.NONE });
      expect(desc).toBe('No requirements');
    });

    it('should describe MASCOT_LEVEL requirement', () => {
      const desc = getRequirementDescription({
        type: FragmentRequirementType.MASCOT_LEVEL,
        mascotId: MascotId.CATBBI,
        mascotLevel: 5,
      });
      expect(desc).toContain('Catbbi');
      expect(desc).toContain('5');
    });

    it('should describe ALL_MASCOTS_LEVEL requirement', () => {
      const desc = getRequirementDescription({
        type: FragmentRequirementType.ALL_MASCOTS_LEVEL,
        allMascotsMinLevel: 3,
      });
      expect(desc).toContain('all mascots');
      expect(desc).toContain('3');
    });

    it('should describe FRAGMENTS_COLLECTED requirement', () => {
      const desc = getRequirementDescription({
        type: FragmentRequirementType.FRAGMENTS_COLLECTED,
        fragmentCount: 5,
      });
      expect(desc).toContain('5');
      expect(desc).toContain('fragment');
    });

    it('should describe STORY_FLAG requirement', () => {
      const desc = getRequirementDescription({
        type: FragmentRequirementType.STORY_FLAG,
        storyFlag: 'test_flag',
      });
      expect(desc).toContain('test_flag');
    });
  });

  describe('Fragment content types', () => {
    it('should have text content type for simple messages', () => {
      expect(MEMORY_FRAGMENTS[1].contentType).toBe('text');
      expect(MEMORY_FRAGMENTS[9].contentType).toBe('text');
      expect(MEMORY_FRAGMENTS[10].contentType).toBe('text');
    });

    it('should have vision content type for mascot visions', () => {
      expect(MEMORY_FRAGMENTS[2].contentType).toBe('vision');
      expect(MEMORY_FRAGMENTS[3].contentType).toBe('vision');
      expect(MEMORY_FRAGMENTS[4].contentType).toBe('vision');
      expect(MEMORY_FRAGMENTS[5].contentType).toBe('vision');
      expect(MEMORY_FRAGMENTS[6].contentType).toBe('vision');
      expect(MEMORY_FRAGMENTS[7].contentType).toBe('vision');
      expect(MEMORY_FRAGMENTS[8].contentType).toBe('vision');
    });

    it('should have flashback content type for major story fragments', () => {
      expect(MEMORY_FRAGMENTS[11].contentType).toBe('flashback');
      expect(MEMORY_FRAGMENTS[12].contentType).toBe('flashback');
    });
  });

  describe('Fragment locations', () => {
    it('should have multiple fragments in Village', () => {
      const villageFragments = Object.values(MEMORY_FRAGMENTS).filter(
        f => f.mapId === MapId.VILLAGE
      );
      expect(villageFragments.length).toBeGreaterThanOrEqual(2);
    });

    it('should have fragments in Nexdo City', () => {
      const cityFragments = Object.values(MEMORY_FRAGMENTS).filter(
        f => f.mapId === MapId.NEXDO_CITY
      );
      expect(cityFragments.length).toBeGreaterThanOrEqual(2);
    });

    it('should have fragment in Shelly Island', () => {
      const islandFragments = Object.values(MEMORY_FRAGMENTS).filter(
        f => f.mapId === MapId.SHELLY_ISLAND
      );
      expect(islandFragments.length).toBeGreaterThanOrEqual(1);
    });

    it('should have fragment in Misty Jungle', () => {
      const jungleFragments = Object.values(MEMORY_FRAGMENTS).filter(
        f => f.mapId === MapId.MISTY_JUNGLE
      );
      expect(jungleFragments.length).toBeGreaterThanOrEqual(1);
    });

    it('should have fragment in Snowman Kingdom', () => {
      const snowmanFragments = Object.values(MEMORY_FRAGMENTS).filter(
        f => f.mapId === MapId.SNOWMAN_KINGDOM
      );
      expect(snowmanFragments.length).toBeGreaterThanOrEqual(1);
    });
  });
});
