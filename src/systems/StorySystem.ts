import Phaser from 'phaser';
import { MascotId, getAllMascotIds } from '../data/mascots';
import {
  StoryStage,
  StoryEventId,
  StoryEvent,
  STORY_EVENTS,
  STORY_STAGE_CONFIG,
  getStoryEvent,
  getStageConfig,
  getNextStageHint,
  getAutoTriggerEventsForStage,
} from '../data/storyEvents';
import { FriendshipSystem } from './FriendshipSystem';
import { MemorySystem } from './MemorySystem';
import { StoryFlags } from './StoryFlags';
import { DialogueSystem } from './DialogueSystem';

/**
 * Serialized story system data for saving
 */
export interface SerializedStoryData {
  currentStage: StoryStage;
  triggeredEvents: StoryEventId[];
  completedEvents: StoryEventId[];
}

/**
 * Event payload for stage change
 */
export interface StageChangedPayload {
  previousStage: StoryStage;
  newStage: StoryStage;
  stageName: string;
}

/**
 * Event payload for story event trigger
 */
export interface StoryEventTriggeredPayload {
  event: StoryEvent;
  eventId: StoryEventId;
}

/**
 * StorySystem - Singleton managing main story progression
 *
 * Tracks:
 * - Current story stage (0-8)
 * - Triggered and completed story events
 * - Automatic stage advancement based on conditions
 *
 * Events emitted:
 * - stageChanged: When story stage advances
 * - storyEventTriggered: When a story event should play
 * - storyEventCompleted: When a story event finishes
 */
export class StorySystem extends Phaser.Events.EventEmitter {
  private static instance: StorySystem | null = null;

  // Current story stage
  private currentStage: StoryStage;

  // Events that have been triggered
  private triggeredEvents: Set<StoryEventId>;

  // Events that have been fully completed
  private completedEvents: Set<StoryEventId>;

  // Reference to other systems
  private friendshipSystem: FriendshipSystem;
  private memorySystem: MemorySystem;
  private storyFlags: StoryFlags;
  private dialogueSystem: DialogueSystem;

  // Pending event to trigger (set by checkStageProgress)
  private pendingEvent: StoryEvent | null = null;

  private constructor() {
    super();
    this.currentStage = StoryStage.STAGE_0;
    this.triggeredEvents = new Set();
    this.completedEvents = new Set();

    // Get system instances
    this.friendshipSystem = FriendshipSystem.getInstance();
    this.memorySystem = MemorySystem.getInstance();
    this.storyFlags = StoryFlags.getInstance();
    this.dialogueSystem = DialogueSystem.getInstance();

    // Listen for relevant events
    this.setupEventListeners();
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): StorySystem {
    if (!StorySystem.instance) {
      StorySystem.instance = new StorySystem();
    }
    return StorySystem.instance;
  }

  /**
   * Setup event listeners for automatic stage checking
   */
  private setupEventListeners(): void {
    // Check progress when friendship levels change
    this.friendshipSystem.on('levelUp', () => {
      this.checkStageProgress();
    });

    // Check progress when fragments are collected
    this.memorySystem.on('fragmentCollected', () => {
      this.checkStageProgress();
    });

    // Check progress when story flags change
    this.storyFlags.events.on('flagChanged', () => {
      this.checkStageProgress();
    });

    // Check progress when mascots are met
    this.dialogueSystem.on('flagSet', (flag: string) => {
      if (flag.startsWith('met_')) {
        this.checkStageProgress();
      }
    });
  }

  // =============================================================
  // STAGE MANAGEMENT
  // =============================================================

  /**
   * Get current story stage
   */
  public getCurrentStage(): StoryStage {
    return this.currentStage;
  }

  /**
   * Get current stage name
   */
  public getCurrentStageName(): string {
    return getStageConfig(this.currentStage).name;
  }

  /**
   * Get current stage description
   */
  public getCurrentStageDescription(): string {
    return getStageConfig(this.currentStage).description;
  }

  /**
   * Get hint for next stage
   */
  public getNextHint(): string {
    return getNextStageHint(this.currentStage);
  }

  /**
   * Check if conditions are met for stage advancement
   */
  public checkStageProgress(): boolean {
    // Don't advance past the end
    if (this.currentStage >= StoryStage.STAGE_END) {
      return false;
    }

    // Check conditions for next stage
    const nextStage = (this.currentStage + 1) as StoryStage;
    const nextConfig = STORY_STAGE_CONFIG[nextStage];

    if (!nextConfig) {
      return false;
    }

    const req = nextConfig.requirements;
    let conditionsMet = true;

    // Check mascots met count
    if (req.mascotsMetCount !== undefined) {
      const metCount = this.getMascotsMetCount();
      if (metCount < req.mascotsMetCount) {
        conditionsMet = false;
      }
    }

    // Check minimum mascot level (any mascot)
    if (req.mascotLevelMin !== undefined) {
      const hasMinLevel = this.hasMascotAtLevel(req.mascotLevelMin);
      if (!hasMinLevel) {
        conditionsMet = false;
      }
    }

    // Check all mascots at level
    if (req.mascotLevelAll !== undefined) {
      const allAtLevel = this.allMascotsAtLevel(req.mascotLevelAll);
      if (!allAtLevel) {
        conditionsMet = false;
      }
    }

    // Check fragment count
    if (req.fragmentCount !== undefined) {
      const fragmentCount = this.memorySystem.getCollectedCount();
      if (fragmentCount < req.fragmentCount) {
        conditionsMet = false;
      }
    }

    // Check required flags
    if (req.requiredFlags) {
      for (const flag of req.requiredFlags) {
        if (!this.storyFlags.hasFlag(flag)) {
          conditionsMet = false;
          break;
        }
      }
    }

    // If conditions met, advance stage
    if (conditionsMet) {
      this.advanceStage();
      return true;
    }

    return false;
  }

  /**
   * Advance to the next story stage
   */
  public advanceStage(): void {
    if (this.currentStage >= StoryStage.STAGE_END) {
      return;
    }

    const previousStage = this.currentStage;
    this.currentStage = (this.currentStage + 1) as StoryStage;

    const stageName = getStageConfig(this.currentStage).name;

    // Emit stage changed event
    const payload: StageChangedPayload = {
      previousStage,
      newStage: this.currentStage,
      stageName,
    };
    this.emit('stageChanged', payload);

    // Set story flag for the new stage
    this.storyFlags.setFlag(`story_stage_${this.currentStage}`, true);

    // Check for auto-trigger events at this stage
    this.checkAutoTriggerEvents();
  }

  /**
   * Force set a specific stage (for testing/debugging)
   */
  public setStage(stage: StoryStage): void {
    const previousStage = this.currentStage;
    this.currentStage = stage;

    const payload: StageChangedPayload = {
      previousStage,
      newStage: this.currentStage,
      stageName: getStageConfig(this.currentStage).name,
    };
    this.emit('stageChanged', payload);
  }

  // =============================================================
  // STORY EVENTS
  // =============================================================

  /**
   * Check for auto-trigger events at the current stage
   */
  private checkAutoTriggerEvents(): void {
    const autoTriggerEvents = getAutoTriggerEventsForStage(this.currentStage);

    for (const event of autoTriggerEvents) {
      // Skip already triggered events
      if (this.triggeredEvents.has(event.id)) {
        continue;
      }

      // Check event-specific conditions
      if (this.checkEventConditions(event)) {
        this.triggerStoryEvent(event.id);
        break; // Only trigger one event at a time
      }
    }
  }

  /**
   * Check if event conditions are met
   */
  private checkEventConditions(event: StoryEvent): boolean {
    const conditions = event.conditions;

    // Check stage requirement
    if (conditions.stage !== undefined && this.currentStage < conditions.stage) {
      return false;
    }

    // Check required flags
    if (conditions.requiredFlags) {
      for (const flag of conditions.requiredFlags) {
        if (!this.storyFlags.hasFlag(flag)) {
          return false;
        }
      }
    }

    // Check fragment count
    if (conditions.fragmentCount !== undefined) {
      if (this.memorySystem.getCollectedCount() < conditions.fragmentCount) {
        return false;
      }
    }

    // Check all mascots min level
    if (conditions.allMascotsMinLevel !== undefined) {
      if (!this.allMascotsAtLevel(conditions.allMascotsMinLevel)) {
        return false;
      }
    }

    // Check specific mascot level
    if (conditions.mascotLevel) {
      const level = this.friendshipSystem.getLevel(conditions.mascotLevel.mascotId);
      if (level < conditions.mascotLevel.level) {
        return false;
      }
    }

    return true;
  }

  /**
   * Trigger a story event by ID
   */
  public triggerStoryEvent(eventId: StoryEventId): boolean {
    // Check if already triggered
    if (this.triggeredEvents.has(eventId)) {
      return false;
    }

    const event = getStoryEvent(eventId);
    if (!event) {
      console.warn(`Story event not found: ${eventId}`);
      return false;
    }

    // Mark as triggered
    this.triggeredEvents.add(eventId);

    // Store as pending event
    this.pendingEvent = event;

    // Emit event for cutscene system to handle
    const payload: StoryEventTriggeredPayload = {
      event,
      eventId,
    };
    this.emit('storyEventTriggered', payload);

    return true;
  }

  /**
   * Mark a story event as completed
   */
  public completeStoryEvent(eventId: StoryEventId): void {
    const event = getStoryEvent(eventId);
    if (!event) {
      return;
    }

    // Mark as completed
    this.completedEvents.add(eventId);
    this.pendingEvent = null;

    // Set any flags defined by the event
    if (event.setFlags) {
      for (const flag of event.setFlags) {
        this.storyFlags.setFlag(flag, true);
      }
    }

    // Mark event as completed in story flags
    this.storyFlags.completeEvent(eventId);

    // Emit completion event
    this.emit('storyEventCompleted', { eventId });

    // Check if this triggers stage advancement
    this.checkStageProgress();
  }

  /**
   * Get pending event (if any)
   */
  public getPendingEvent(): StoryEvent | null {
    return this.pendingEvent;
  }

  /**
   * Check if an event has been triggered
   */
  public isEventTriggered(eventId: StoryEventId): boolean {
    return this.triggeredEvents.has(eventId);
  }

  /**
   * Check if an event has been completed
   */
  public isEventCompleted(eventId: StoryEventId): boolean {
    return this.completedEvents.has(eventId);
  }

  // =============================================================
  // HELPER METHODS
  // =============================================================

  /**
   * Get count of mascots met
   */
  private getMascotsMetCount(): number {
    let count = 0;
    for (const mascotId of getAllMascotIds()) {
      if (this.dialogueSystem.hasMetMascot(mascotId)) {
        count++;
      }
    }
    return count;
  }

  /**
   * Check if any mascot is at or above a level
   */
  private hasMascotAtLevel(level: number): boolean {
    for (const mascotId of getAllMascotIds()) {
      if (this.friendshipSystem.getLevel(mascotId) >= level) {
        return true;
      }
    }
    return false;
  }

  /**
   * Check if all mascots are at or above a level
   */
  private allMascotsAtLevel(level: number): boolean {
    for (const mascotId of getAllMascotIds()) {
      if (this.friendshipSystem.getLevel(mascotId) < level) {
        return false;
      }
    }
    return true;
  }

  /**
   * Get mascots at or above a specific level
   */
  public getMascotsAtLevel(level: number): MascotId[] {
    return getAllMascotIds().filter(
      mascotId => this.friendshipSystem.getLevel(mascotId) >= level
    );
  }

  /**
   * Get story progress percentage (0-100)
   */
  public getStoryProgress(): number {
    // Calculate based on current stage out of total stages
    const totalStages = StoryStage.STAGE_END;
    return Math.floor((this.currentStage / totalStages) * 100);
  }

  /**
   * Get detailed progress info
   */
  public getProgressInfo(): {
    stage: StoryStage;
    stageName: string;
    stageDescription: string;
    nextHint: string;
    progress: number;
    fragmentsCollected: number;
    fragmentsTotal: number;
    eventsCompleted: number;
    eventsTotal: number;
  } {
    return {
      stage: this.currentStage,
      stageName: this.getCurrentStageName(),
      stageDescription: this.getCurrentStageDescription(),
      nextHint: this.getNextHint(),
      progress: this.getStoryProgress(),
      fragmentsCollected: this.memorySystem.getCollectedCount(),
      fragmentsTotal: 12,
      eventsCompleted: this.completedEvents.size,
      eventsTotal: Object.keys(STORY_EVENTS).length,
    };
  }

  // =============================================================
  // SERIALIZATION
  // =============================================================

  /**
   * Serialize story system state for saving
   */
  public serialize(): SerializedStoryData {
    return {
      currentStage: this.currentStage,
      triggeredEvents: Array.from(this.triggeredEvents),
      completedEvents: Array.from(this.completedEvents),
    };
  }

  /**
   * Deserialize story system state from save data
   */
  public deserialize(data: SerializedStoryData): void {
    this.currentStage = data.currentStage ?? StoryStage.STAGE_0;
    this.triggeredEvents = new Set(data.triggeredEvents ?? []);
    this.completedEvents = new Set(data.completedEvents ?? []);
  }

  // =============================================================
  // CLEANUP
  // =============================================================

  /**
   * Reset story system (for new game)
   */
  public reset(): void {
    this.currentStage = StoryStage.STAGE_0;
    this.triggeredEvents.clear();
    this.completedEvents.clear();
    this.pendingEvent = null;
  }

  /**
   * Clean up
   */
  public destroy(): void {
    this.reset();
    this.removeAllListeners();
  }

  /**
   * Reset singleton (for testing)
   */
  public static reset(): void {
    if (StorySystem.instance) {
      StorySystem.instance.destroy();
      StorySystem.instance = null;
    }
  }
}
