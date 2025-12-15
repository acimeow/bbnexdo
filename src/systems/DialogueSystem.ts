import Phaser from 'phaser';
import { MascotId } from '../data/mascots';
import { MapId } from '../data/maps';
import {
  Dialogue,
  selectDialogue,
} from '../data/dialogue';
import { StoryStage } from '../data/storyEvents';
import { FriendshipSystem } from './FriendshipSystem';
import { EventBus, GameEvent } from './EventBus';
import { StoryFlags } from './StoryFlags';

/**
 * Dialogue System - Singleton manager for NPC dialogues
 * Handles dialogue selection, progression, and choice handling
 */
export class DialogueSystem extends Phaser.Events.EventEmitter {
  private static instance: DialogueSystem | null = null;

  private currentDialogue: Dialogue | null = null;
  private currentLineIndex: number = 0;
  private storyFlags: Set<string> = new Set();
  private firstMeetingFlags: Set<MascotId> = new Set();

  private constructor() {
    super();
  }

  /**
   * Get singleton instance
   */
  public static getInstance(): DialogueSystem {
    if (!DialogueSystem.instance) {
      DialogueSystem.instance = new DialogueSystem();
    }
    return DialogueSystem.instance;
  }

  /**
   * Start a dialogue with a mascot
   * @param mascotId - The mascot to talk to
   * @param context - Context for dialogue selection (friendship, time, location, etc.)
   */
  public startDialogue(
    mascotId: MascotId,
    context: {
      friendship: number;
      hour: number;
      mapId: MapId;
      storyStage?: StoryStage;
    }
  ): boolean {
    // Check if this is the first meeting
    const isFirstMeeting = !this.firstMeetingFlags.has(mascotId);

    // Get story flags instance for flag checking
    const storyFlagsSystem = StoryFlags.getInstance();

    // Select appropriate dialogue
    const dialogue = selectDialogue(mascotId, {
      ...context,
      hasFlag: (flag: string) => this.storyFlags.has(flag) || storyFlagsSystem.hasFlag(flag),
      isFirstMeeting,
      storyStage: context.storyStage,
    });

    if (!dialogue) {
      console.warn(`No dialogue found for ${mascotId}`);
      return false;
    }

    // Mark as met if first meeting
    if (isFirstMeeting && dialogue.setFlag) {
      this.firstMeetingFlags.add(mascotId);
    }

    // Award friendship points for talking (first time each day = +10 points)
    const friendshipSystem = FriendshipSystem.getInstance();
    const eventBus = EventBus.getInstance();
    const isFirstTimeToday = !friendshipSystem.hasTalkedToday(mascotId);
    const pointsAwarded = friendshipSystem.recordTalk(mascotId);

    // Emit dialogue started event
    eventBus.publish(GameEvent.DIALOGUE_STARTED, { mascotId });

    // Emit talked to mascot event
    eventBus.emitTalkedToMascot({
      mascotId,
      isFirstTimeToday,
      pointsAwarded,
    });

    // Set current dialogue
    this.currentDialogue = dialogue;
    this.currentLineIndex = 0;

    // Show first line
    this.showCurrentLine();

    return true;
  }

  /**
   * Show the current dialogue line
   */
  private showCurrentLine(): void {
    if (!this.currentDialogue) return;

    const line = this.currentDialogue.lines[this.currentLineIndex];
    if (!line) return;

    // Emit event to UI
    this.emit('showLine', {
      speaker: line.speaker,
      text: line.text,
      portrait: line.portrait || this.getMascotPortraitKey(),
      isLastLine: this.currentLineIndex >= this.currentDialogue.lines.length - 1,
      hasChoices: this.hasChoices(),
    });
  }

  /**
   * Get portrait key for current mascot
   */
  private getMascotPortraitKey(): string {
    if (!this.currentDialogue) return '';
    return `portrait_${this.currentDialogue.mascotId}`;
  }

  /**
   * Advance to the next dialogue line
   * @returns true if advanced, false if dialogue ended
   */
  public advanceDialogue(): boolean {
    if (!this.currentDialogue) return false;

    // Check if we're at the last line
    if (this.currentLineIndex >= this.currentDialogue.lines.length - 1) {
      // Check if there are choices
      if (this.hasChoices()) {
        // Show choices
        this.emit('showChoices', this.currentDialogue.choices);
        return true;
      } else {
        // End dialogue
        this.endDialogue();
        return false;
      }
    }

    // Advance to next line
    this.currentLineIndex++;
    this.showCurrentLine();
    return true;
  }

  /**
   * Handle a dialogue choice selection
   * @param choiceIndex - Index of the choice selected
   */
  public handleChoice(choiceIndex: number): void {
    if (!this.currentDialogue || !this.currentDialogue.choices) return;

    const choice = this.currentDialogue.choices[choiceIndex];
    if (!choice) return;

    // Set flag if dialogue has one
    if (this.currentDialogue.setFlag) {
      this.setStoryFlag(this.currentDialogue.setFlag);
    }

    // If choice leads to another dialogue, start it
    // For now, just end the dialogue
    // (Future: could chain dialogues based on nextDialogueId)
    this.endDialogue();
  }

  /**
   * End the current dialogue
   */
  public endDialogue(): void {
    if (!this.currentDialogue) return;

    const mascotId = this.currentDialogue.mascotId;

    // Set story flag if defined
    if (this.currentDialogue.setFlag) {
      this.setStoryFlag(this.currentDialogue.setFlag);
    }

    // Clear current dialogue
    this.currentDialogue = null;
    this.currentLineIndex = 0;

    // Emit end event
    this.emit('dialogueEnd');

    // Emit to global event bus
    const eventBus = EventBus.getInstance();
    eventBus.publish(GameEvent.DIALOGUE_ENDED, { mascotId });
  }

  /**
   * Check if current dialogue has choices
   */
  public hasChoices(): boolean {
    return !!(
      this.currentDialogue &&
      this.currentDialogue.choices &&
      this.currentDialogue.choices.length > 0
    );
  }

  /**
   * Check if dialogue is currently active
   */
  public isDialogueActive(): boolean {
    return this.currentDialogue !== null;
  }

  /**
   * Get current dialogue info
   */
  public getCurrentDialogue(): Dialogue | null {
    return this.currentDialogue;
  }

  /**
   * Get current line index
   */
  public getCurrentLineIndex(): number {
    return this.currentLineIndex;
  }

  /**
   * Set a story flag
   */
  public setStoryFlag(flag: string): void {
    this.storyFlags.add(flag);
    this.emit('flagSet', flag);
  }

  /**
   * Check if a story flag is set
   */
  public hasStoryFlag(flag: string): boolean {
    return this.storyFlags.has(flag);
  }

  /**
   * Check if player has met a mascot before
   */
  public hasMetMascot(mascotId: MascotId): boolean {
    return this.firstMeetingFlags.has(mascotId);
  }

  /**
   * Manually set a mascot as met (for testing/loading saves)
   */
  public setMascotMet(mascotId: MascotId): void {
    this.firstMeetingFlags.add(mascotId);
    this.emit('flagSet', `met_${mascotId}`);
  }

  /**
   * Serialize dialogue system state for saving
   */
  public serialize(): {
    flags: string[];
    metMascots: MascotId[];
  } {
    return {
      flags: Array.from(this.storyFlags),
      metMascots: Array.from(this.firstMeetingFlags),
    };
  }

  /**
   * Deserialize dialogue system state from save data
   */
  public deserialize(data: { flags?: string[]; metMascots?: MascotId[] }): void {
    if (data.flags) {
      this.storyFlags = new Set(data.flags);
    }
    if (data.metMascots) {
      this.firstMeetingFlags = new Set(data.metMascots);
    }
  }

  /**
   * Reset dialogue system (for testing or new game)
   */
  public reset(): void {
    this.currentDialogue = null;
    this.currentLineIndex = 0;
    this.storyFlags.clear();
    this.firstMeetingFlags.clear();
  }

  /**
   * Destroy dialogue system
   */
  public destroy(): void {
    this.reset();
    this.removeAllListeners();
    DialogueSystem.instance = null;
  }

  /**
   * Reset singleton (for testing)
   */
  public static reset(): void {
    if (DialogueSystem.instance) {
      DialogueSystem.instance.destroy();
      DialogueSystem.instance = null;
    }
  }
}
