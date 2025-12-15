import Phaser from 'phaser';
import {
  FragmentId,
  MemoryFragmentData,
  FragmentRequirementType,
  getAllFragmentIds,
  getFragmentData,
  getTotalFragmentCount,
} from '../data/memoryFragments';
import { MascotId } from '../data/mascots';
import { FriendshipSystem } from './FriendshipSystem';
import { StoryFlags } from './StoryFlags';

/**
 * Serialized memory system data for saving
 */
export interface SerializedMemoryData {
  collectedFragments: FragmentId[];
  viewedFragments: FragmentId[];
  storyProgress: number; // 0-100 percentage
}

/**
 * Memory flashback data for cutscene display
 */
export interface MemoryFlashback {
  fragmentId: FragmentId;
  name: string;
  content: string;
  contentType: 'text' | 'vision' | 'flashback';
}

/**
 * MemorySystem - Singleton managing memory fragment collection
 *
 * Tracks:
 * - Collected fragments
 * - Viewed fragments (for replay)
 * - Story progress
 * - Requirements checking
 *
 * Events emitted:
 * - fragmentCollected: When a new fragment is collected
 * - allFragmentsCollected: When all 12 fragments are collected
 * - storyProgressUpdated: When story progress changes
 */
export class MemorySystem extends Phaser.Events.EventEmitter {
  private static instance: MemorySystem | null = null;

  // Collected fragments (Set for O(1) lookup)
  private collectedFragments: Set<FragmentId>;
  // Fragments that have been viewed (for "new" indicator)
  private viewedFragments: Set<FragmentId>;

  private constructor() {
    super();
    this.collectedFragments = new Set();
    this.viewedFragments = new Set();
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): MemorySystem {
    if (!MemorySystem.instance) {
      MemorySystem.instance = new MemorySystem();
    }
    return MemorySystem.instance;
  }

  // =============================================================
  // COLLECTION MANAGEMENT
  // =============================================================

  /**
   * Collect a fragment
   */
  public collectFragment(fragmentId: FragmentId): boolean {
    if (this.collectedFragments.has(fragmentId)) {
      return false; // Already collected
    }

    this.collectedFragments.add(fragmentId);

    // Emit event
    const fragmentData = getFragmentData(fragmentId);
    this.emit('fragmentCollected', {
      fragmentId,
      fragmentData,
      totalCollected: this.collectedFragments.size,
      totalFragments: getTotalFragmentCount(),
    });

    // Check for all fragments collected
    if (this.collectedFragments.size === getTotalFragmentCount()) {
      this.emit('allFragmentsCollected');

      // Set story flag for true ending
      const storyFlags = StoryFlags.getInstance();
      storyFlags.setFlag('all_fragments_collected', true);
      storyFlags.completeEvent('memory_complete');
    }

    // Update story progress
    this.emit('storyProgressUpdated', this.getStoryProgress());

    return true;
  }

  /**
   * Check if a fragment is collected
   */
  public isFragmentCollected(fragmentId: FragmentId): boolean {
    return this.collectedFragments.has(fragmentId);
  }

  /**
   * Get all collected fragment IDs
   */
  public getCollectedFragmentIds(): FragmentId[] {
    return Array.from(this.collectedFragments);
  }

  /**
   * Get count of collected fragments
   */
  public getCollectedCount(): number {
    return this.collectedFragments.size;
  }

  /**
   * Get all collected fragment data
   */
  public getCollectedFragments(): MemoryFragmentData[] {
    return Array.from(this.collectedFragments).map(id => getFragmentData(id));
  }

  // =============================================================
  // VIEWED FRAGMENTS (for "new" indicator)
  // =============================================================

  /**
   * Mark a fragment as viewed
   */
  public markFragmentViewed(fragmentId: FragmentId): void {
    this.viewedFragments.add(fragmentId);
  }

  /**
   * Check if fragment has been viewed
   */
  public isFragmentViewed(fragmentId: FragmentId): boolean {
    return this.viewedFragments.has(fragmentId);
  }

  /**
   * Check if there are any unviewed collected fragments
   */
  public hasUnviewedFragments(): boolean {
    for (const fragmentId of this.collectedFragments) {
      if (!this.viewedFragments.has(fragmentId)) {
        return true;
      }
    }
    return false;
  }

  /**
   * Get count of unviewed fragments
   */
  public getUnviewedCount(): number {
    let count = 0;
    for (const fragmentId of this.collectedFragments) {
      if (!this.viewedFragments.has(fragmentId)) {
        count++;
      }
    }
    return count;
  }

  // =============================================================
  // REQUIREMENTS CHECKING
  // =============================================================

  /**
   * Check if requirements are met for a specific fragment
   */
  public checkFragmentRequirements(fragmentId: FragmentId): boolean {
    const fragmentData = getFragmentData(fragmentId);
    const req = fragmentData.requirement;
    const friendshipSystem = FriendshipSystem.getInstance();
    const storyFlags = StoryFlags.getInstance();

    switch (req.type) {
      case FragmentRequirementType.NONE:
        return true;

      case FragmentRequirementType.MASCOT_LEVEL:
        if (req.mascotId && req.mascotLevel) {
          return friendshipSystem.getLevel(req.mascotId) >= req.mascotLevel;
        }
        return false;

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
          return allMascots.every(
            id => friendshipSystem.getLevel(id) >= req.allMascotsMinLevel!
          );
        }
        return false;

      case FragmentRequirementType.FRAGMENTS_COLLECTED:
        if (req.fragmentCount) {
          return this.collectedFragments.size >= req.fragmentCount;
        }
        return false;

      case FragmentRequirementType.STORY_FLAG:
        if (req.storyFlag) {
          return storyFlags.hasFlag(req.storyFlag);
        }
        return false;

      default:
        return false;
    }
  }

  /**
   * Get requirements checker object for MemoryFragment entity
   */
  public getRequirementsChecker(): {
    getMascotLevel: (mascotId: MascotId) => number;
    getFragmentCount: () => number;
    hasStoryFlag: (flag: string) => boolean;
  } {
    const friendshipSystem = FriendshipSystem.getInstance();
    const storyFlags = StoryFlags.getInstance();

    return {
      getMascotLevel: (mascotId: MascotId) => friendshipSystem.getLevel(mascotId),
      getFragmentCount: () => this.collectedFragments.size,
      hasStoryFlag: (flag: string) => storyFlags.hasFlag(flag),
    };
  }

  // =============================================================
  // STORY PROGRESS
  // =============================================================

  /**
   * Get overall story progress (0-100)
   */
  public getStoryProgress(): number {
    return Math.floor((this.collectedFragments.size / getTotalFragmentCount()) * 100);
  }

  /**
   * Check if story is complete
   */
  public isStoryComplete(): boolean {
    return this.collectedFragments.size === getTotalFragmentCount();
  }

  /**
   * Get story milestone
   */
  public getStoryMilestone(): string {
    const count = this.collectedFragments.size;

    if (count === 0) return 'The journey begins...';
    if (count < 3) return 'Glimpses of the past';
    if (count < 6) return 'The Guardians awaken';
    if (count < 9) return 'Truth emerges';
    if (count < 11) return 'The final pieces';
    if (count === 11) return 'One fragment remains...';
    return 'The truth revealed';
  }

  // =============================================================
  // MEMORY FLASHBACK
  // =============================================================

  /**
   * Get flashback data for displaying a collected fragment
   */
  public getFlashbackData(fragmentId: FragmentId): MemoryFlashback | null {
    if (!this.collectedFragments.has(fragmentId)) {
      return null;
    }

    const data = getFragmentData(fragmentId);
    return {
      fragmentId: data.id,
      name: data.name,
      content: data.content,
      contentType: data.contentType,
    };
  }

  /**
   * Get all available flashbacks
   */
  public getAllFlashbacks(): MemoryFlashback[] {
    return Array.from(this.collectedFragments).map(id => {
      const data = getFragmentData(id);
      return {
        fragmentId: data.id,
        name: data.name,
        content: data.content,
        contentType: data.contentType,
      };
    });
  }

  // =============================================================
  // UNCOLLECTED FRAGMENT INFO
  // =============================================================

  /**
   * Get hints for uncollected fragments
   */
  public getUncollectedHints(): Array<{ fragmentId: FragmentId; hint: string; requirementsMet: boolean }> {
    const uncollected: Array<{ fragmentId: FragmentId; hint: string; requirementsMet: boolean }> = [];

    for (const fragmentId of getAllFragmentIds()) {
      if (!this.collectedFragments.has(fragmentId)) {
        const data = getFragmentData(fragmentId);
        uncollected.push({
          fragmentId,
          hint: data.hint,
          requirementsMet: this.checkFragmentRequirements(fragmentId),
        });
      }
    }

    return uncollected;
  }

  /**
   * Get next available fragment (lowest ID that meets requirements)
   */
  public getNextAvailableFragment(): FragmentId | null {
    for (const fragmentId of getAllFragmentIds()) {
      if (!this.collectedFragments.has(fragmentId) && this.checkFragmentRequirements(fragmentId)) {
        return fragmentId;
      }
    }
    return null;
  }

  // =============================================================
  // SERIALIZATION
  // =============================================================

  /**
   * Serialize for saving
   */
  public serialize(): SerializedMemoryData {
    return {
      collectedFragments: Array.from(this.collectedFragments),
      viewedFragments: Array.from(this.viewedFragments),
      storyProgress: this.getStoryProgress(),
    };
  }

  /**
   * Deserialize from save data
   */
  public deserialize(data: SerializedMemoryData): void {
    this.collectedFragments.clear();
    this.viewedFragments.clear();

    if (data.collectedFragments) {
      for (const fragmentId of data.collectedFragments) {
        this.collectedFragments.add(fragmentId as FragmentId);
      }
    }

    if (data.viewedFragments) {
      for (const fragmentId of data.viewedFragments) {
        this.viewedFragments.add(fragmentId as FragmentId);
      }
    }

    this.emit('dataRestored');
  }

  // =============================================================
  // CLEANUP
  // =============================================================

  /**
   * Reset all data
   */
  public reset(): void {
    this.collectedFragments.clear();
    this.viewedFragments.clear();
    this.emit('dataCleared');
  }

  /**
   * Destroy and cleanup
   */
  public destroy(): void {
    this.reset();
    this.removeAllListeners();
  }

  /**
   * Reset singleton (for testing)
   */
  public static reset(): void {
    if (MemorySystem.instance) {
      MemorySystem.instance.destroy();
      MemorySystem.instance = null;
    }
  }
}
