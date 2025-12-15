import Phaser from 'phaser';

/**
 * Flag value types for story tracking
 */
export type FlagValue = boolean | number | string;

/**
 * Serialized story flags for saving
 */
export interface SerializedStoryFlags {
  flags: Record<string, FlagValue>;
  completedEvents: string[];
  secretsFound: string[];
  choicesMade: Record<string, string>;
}

/**
 * StoryFlags - Singleton system for tracking story progress
 *
 * Tracks:
 * - General story flags (boolean, number, string values)
 * - Completed events
 * - Player choices made during cutscenes
 * - Secrets found
 *
 * All data is persistent across saves.
 */
export class StoryFlags {
  private static instance: StoryFlags | null = null;

  // Core storage
  private flags: Map<string, FlagValue>;
  private completedEvents: Set<string>;
  private secretsFound: Set<string>;
  private choicesMade: Map<string, string>; // eventId -> choiceId

  // Event emitter
  public events: Phaser.Events.EventEmitter;

  private constructor() {
    this.flags = new Map();
    this.completedEvents = new Set();
    this.secretsFound = new Set();
    this.choicesMade = new Map();
    this.events = new Phaser.Events.EventEmitter();
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): StoryFlags {
    if (!StoryFlags.instance) {
      StoryFlags.instance = new StoryFlags();
    }
    return StoryFlags.instance;
  }

  // =============================================================
  // FLAG MANAGEMENT
  // =============================================================

  /**
   * Set a story flag
   */
  public setFlag(flag: string, value: FlagValue): void {
    const oldValue = this.flags.get(flag);
    this.flags.set(flag, value);

    this.events.emit('flagChanged', { flag, value, oldValue });
  }

  /**
   * Get a story flag value
   */
  public getFlag(flag: string): FlagValue | undefined {
    return this.flags.get(flag);
  }

  /**
   * Check if a flag exists and is truthy
   */
  public hasFlag(flag: string): boolean {
    const value = this.flags.get(flag);
    return value !== undefined && value !== false && value !== 0 && value !== '';
  }

  /**
   * Check if flag equals specific value
   */
  public isFlagValue(flag: string, value: FlagValue): boolean {
    return this.flags.get(flag) === value;
  }

  /**
   * Get flag as boolean (defaults to false)
   */
  public getFlagBool(flag: string): boolean {
    return !!this.flags.get(flag);
  }

  /**
   * Get flag as number (defaults to 0)
   */
  public getFlagNumber(flag: string): number {
    const value = this.flags.get(flag);
    if (typeof value === 'number') return value;
    if (typeof value === 'string') return parseFloat(value) || 0;
    return value ? 1 : 0;
  }

  /**
   * Get flag as string (defaults to '')
   */
  public getFlagString(flag: string): string {
    const value = this.flags.get(flag);
    if (value === undefined) return '';
    return String(value);
  }

  /**
   * Increment a numeric flag
   */
  public incrementFlag(flag: string, amount: number = 1): number {
    const current = this.getFlagNumber(flag);
    const newValue = current + amount;
    this.setFlag(flag, newValue);
    return newValue;
  }

  /**
   * Delete a flag
   */
  public deleteFlag(flag: string): void {
    const oldValue = this.flags.get(flag);
    this.flags.delete(flag);
    this.events.emit('flagDeleted', { flag, oldValue });
  }

  /**
   * Get all flags
   */
  public getAllFlags(): Map<string, FlagValue> {
    return new Map(this.flags);
  }

  // =============================================================
  // EVENT COMPLETION
  // =============================================================

  /**
   * Mark an event as completed
   */
  public completeEvent(eventId: string): void {
    if (!this.completedEvents.has(eventId)) {
      this.completedEvents.add(eventId);
      this.events.emit('eventCompleted', eventId);
    }
  }

  /**
   * Check if event is completed
   */
  public isEventCompleted(eventId: string): boolean {
    return this.completedEvents.has(eventId);
  }

  /**
   * Get all completed events
   */
  public getCompletedEvents(): string[] {
    return Array.from(this.completedEvents);
  }

  /**
   * Get number of completed events
   */
  public getCompletedEventCount(): number {
    return this.completedEvents.size;
  }

  // =============================================================
  // SECRETS
  // =============================================================

  /**
   * Mark a secret as found
   */
  public findSecret(secretId: string): void {
    if (!this.secretsFound.has(secretId)) {
      this.secretsFound.add(secretId);
      this.events.emit('secretFound', secretId);
    }
  }

  /**
   * Check if secret was found
   */
  public hasFoundSecret(secretId: string): boolean {
    return this.secretsFound.has(secretId);
  }

  /**
   * Get all found secrets
   */
  public getFoundSecrets(): string[] {
    return Array.from(this.secretsFound);
  }

  /**
   * Get number of secrets found
   */
  public getSecretCount(): number {
    return this.secretsFound.size;
  }

  // =============================================================
  // PLAYER CHOICES
  // =============================================================

  /**
   * Record a player choice made during a cutscene
   */
  public recordChoice(eventId: string, choiceId: string): void {
    this.choicesMade.set(eventId, choiceId);
    this.events.emit('choiceMade', { eventId, choiceId });
  }

  /**
   * Get choice made for an event
   */
  public getChoice(eventId: string): string | undefined {
    return this.choicesMade.get(eventId);
  }

  /**
   * Check if a specific choice was made
   */
  public madeChoice(eventId: string, choiceId: string): boolean {
    return this.choicesMade.get(eventId) === choiceId;
  }

  /**
   * Get all choices made
   */
  public getAllChoices(): Map<string, string> {
    return new Map(this.choicesMade);
  }

  // =============================================================
  // CONDITIONAL CHECKS
  // =============================================================

  /**
   * Check multiple conditions at once
   * Returns true only if ALL conditions are met
   */
  public checkConditions(conditions: {
    flags?: Record<string, FlagValue>;
    events?: string[];
    secrets?: string[];
    choices?: Record<string, string>;
  }): boolean {
    // Check required flags
    if (conditions.flags) {
      for (const [flag, value] of Object.entries(conditions.flags)) {
        if (!this.isFlagValue(flag, value)) {
          return false;
        }
      }
    }

    // Check required events
    if (conditions.events) {
      for (const eventId of conditions.events) {
        if (!this.isEventCompleted(eventId)) {
          return false;
        }
      }
    }

    // Check required secrets
    if (conditions.secrets) {
      for (const secretId of conditions.secrets) {
        if (!this.hasFoundSecret(secretId)) {
          return false;
        }
      }
    }

    // Check required choices
    if (conditions.choices) {
      for (const [eventId, choiceId] of Object.entries(conditions.choices)) {
        if (!this.madeChoice(eventId, choiceId)) {
          return false;
        }
      }
    }

    return true;
  }

  // =============================================================
  // SERIALIZATION
  // =============================================================

  /**
   * Serialize all story flags for saving
   */
  public serialize(): SerializedStoryFlags {
    const flags: Record<string, FlagValue> = {};
    this.flags.forEach((value, key) => {
      flags[key] = value;
    });

    const choicesMade: Record<string, string> = {};
    this.choicesMade.forEach((value, key) => {
      choicesMade[key] = value;
    });

    return {
      flags,
      completedEvents: Array.from(this.completedEvents),
      secretsFound: Array.from(this.secretsFound),
      choicesMade,
    };
  }

  /**
   * Deserialize and restore story flags
   */
  public deserialize(data: SerializedStoryFlags): void {
    // Clear existing data
    this.flags.clear();
    this.completedEvents.clear();
    this.secretsFound.clear();
    this.choicesMade.clear();

    // Restore flags
    if (data.flags) {
      for (const [key, value] of Object.entries(data.flags)) {
        this.flags.set(key, value);
      }
    }

    // Restore completed events
    if (data.completedEvents) {
      for (const eventId of data.completedEvents) {
        this.completedEvents.add(eventId);
      }
    }

    // Restore secrets
    if (data.secretsFound) {
      for (const secretId of data.secretsFound) {
        this.secretsFound.add(secretId);
      }
    }

    // Restore choices
    if (data.choicesMade) {
      for (const [eventId, choiceId] of Object.entries(data.choicesMade)) {
        this.choicesMade.set(eventId, choiceId);
      }
    }

    this.events.emit('dataRestored');
  }

  // =============================================================
  // CLEANUP
  // =============================================================

  /**
   * Clear all story data
   */
  public clear(): void {
    this.flags.clear();
    this.completedEvents.clear();
    this.secretsFound.clear();
    this.choicesMade.clear();
    this.events.emit('dataCleared');
  }

  /**
   * Clean up
   */
  public destroy(): void {
    this.clear();
    this.events.removeAllListeners();
  }

  /**
   * Reset singleton (for testing)
   */
  public static reset(): void {
    if (StoryFlags.instance) {
      StoryFlags.instance.destroy();
      StoryFlags.instance = null;
    }
  }
}
