import { MascotId } from './mascots';
import {
  CutsceneStep,
  CutsceneStepType,
  DialogueStep,
  FadeStep,
  WaitStep,
  ShakeCameraStep,
  SetFlagStep,
} from '../systems/CutsceneSystem';

/**
 * Story stage identifiers
 * Each stage represents a major milestone in the main story progression
 */
export enum StoryStage {
  STAGE_0 = 0, // Just arrived, haven't met anyone
  STAGE_1 = 1, // Met all 6 mascots
  STAGE_2 = 2, // At least one mascot Level 5+
  STAGE_3 = 3, // First memory fragment found
  STAGE_4 = 4, // All mascots Level 5+, multiple fragments
  STAGE_5 = 5, // Flashback 8 viewed (revelation)
  STAGE_6 = 6, // Flashback 11 viewed (The Fracture)
  STAGE_7 = 7, // Ready for ending (12 fragments, all Level 8+)
  STAGE_END = 8, // Ending triggered
}

/**
 * Story event IDs
 */
export enum StoryEventId {
  THE_GATHERING = 'the_gathering',
  FIRST_DREAM = 'first_dream',
  THE_TRUTH_EMERGES = 'the_truth_emerges',
  THE_FINAL_NIGHT = 'the_final_night',
}

/**
 * Trigger conditions for a story event
 */
export interface StoryEventConditions {
  // Required story stage
  stage?: StoryStage;
  // Requires specific mascots to be on same map
  mascotsOnSameMap?: MascotId[];
  // Time of day requirement
  timeOfDay?: 'morning' | 'afternoon' | 'evening' | 'night';
  // Required story flags
  requiredFlags?: string[];
  // Required fragment count
  fragmentCount?: number;
  // Required minimum friendship level for all mascots
  allMascotsMinLevel?: number;
  // Specific mascot level requirement
  mascotLevel?: { mascotId: MascotId; level: number };
}

/**
 * Story event definition
 */
export interface StoryEvent {
  id: StoryEventId;
  title: string;
  description: string;
  stage: StoryStage;
  conditions: StoryEventConditions;
  steps: CutsceneStep[];
  setFlags?: string[];
  skippable?: boolean;
  autoTrigger?: boolean; // Triggers automatically when conditions met
}

// =============================================================
// HELPER FUNCTIONS FOR CREATING STEPS
// =============================================================

/**
 * Create a narration step (no speaker portrait)
 */
function narration(text: string, autoAdvance?: number): DialogueStep {
  return {
    type: CutsceneStepType.DIALOGUE,
    speaker: '',
    text,
    autoAdvance,
  };
}

/**
 * Create a dialogue step with speaker
 */
function dialogue(
  speaker: string,
  text: string,
  speakerId?: MascotId | 'player',
  emotion?: string
): DialogueStep {
  return {
    type: CutsceneStepType.DIALOGUE,
    speaker,
    speakerId,
    text,
    emotion,
  };
}

/**
 * Create a fade step
 */
function fade(
  direction: 'in' | 'out',
  duration: number,
  color?: { r: number; g: number; b: number }
): FadeStep {
  return {
    type: CutsceneStepType.FADE,
    direction,
    duration,
    color,
  };
}

/**
 * Create a wait step
 */
function wait(duration: number): WaitStep {
  return {
    type: CutsceneStepType.WAIT,
    duration,
  };
}

/**
 * Create a camera shake step
 */
function shake(duration: number, intensity?: number): ShakeCameraStep {
  return {
    type: CutsceneStepType.SHAKE_CAMERA,
    duration,
    intensity,
  };
}

/**
 * Create a set flag step
 */
function setFlag(flag: string, value: boolean | string | number): SetFlagStep {
  return {
    type: CutsceneStepType.SET_FLAG,
    flag,
    value,
  };
}

// =============================================================
// STAGE 1 EVENT: "The Gathering"
// Trigger: First time player has met all 6 mascots
// =============================================================

const THE_GATHERING_EVENT: StoryEvent = {
  id: StoryEventId.THE_GATHERING,
  title: 'The Gathering',
  description: 'All six mascots feel a strange connection when meeting together.',
  stage: StoryStage.STAGE_1,
  conditions: {
    stage: StoryStage.STAGE_1,
    requiredFlags: ['met_catbbi', 'met_dalring', 'met_myngmyng', 'met_hantatpung', 'met_samhani', 'met_woonbaby'],
  },
  autoTrigger: true,
  skippable: true,
  steps: [
    // Scene begins with a mysterious atmosphere
    fade('out', 800, { r: 255, g: 255, b: 255 }),
    wait(500),
    fade('in', 1000, { r: 255, g: 255, b: 255 }),

    narration('A strange feeling washes over you...'),
    wait(300),
    narration('As if the world itself has taken notice.'),

    // The mascots each feel something
    dialogue('Catbbi', '*stops mid-sentence* Did you feel that?', MascotId.CATBBI, 'surprised'),
    dialogue('Dalring', '*looks up nervously* Something... familiar?', MascotId.DALRING, 'curious'),
    dialogue('MyngMyng', 'Whoa! My fur is all tingly!', MascotId.MYNGMYNG, 'excited'),
    dialogue('Hantatpung', '*removes sunglasses briefly* ...Interesting.', MascotId.HANTATPUNG, 'thoughtful'),
    dialogue('Samhani', '*giggles* The stars are humming...', MascotId.SAMHANI, 'dreamy'),
    dialogue('Woonbaby', '*places hand on heart* We... we\'re all here.', MascotId.WOONBABY, 'emotional'),

    wait(500),

    // They look at each other in confusion
    dialogue('Catbbi', 'Why does this feel so... significant?', MascotId.CATBBI, 'confused'),
    dialogue('Dalring', 'I don\'t know, but... I\'m glad you\'re all here.', MascotId.DALRING, 'warm'),
    dialogue('MyngMyng', 'Group hug time? GROUP HUG TIME!', MascotId.MYNGMYNG, 'happy'),

    wait(300),

    narration('The six mascots share a moment of inexplicable connection.'),
    narration('Something ancient stirs, just beneath the surface of memory...'),

    fade('out', 1000),
    wait(500),

    setFlag('gathering_complete', true),
    setFlag('story_stage_1_complete', true),
  ],
  setFlags: ['gathering_complete', 'story_stage_1_complete'],
};

// =============================================================
// STAGE 3 EVENT: "First Dream"
// Trigger: Night after first fragment collected
// =============================================================

const FIRST_DREAM_EVENT: StoryEvent = {
  id: StoryEventId.FIRST_DREAM,
  title: 'First Dream',
  description: 'The player has a mysterious dream of six lights.',
  stage: StoryStage.STAGE_3,
  conditions: {
    stage: StoryStage.STAGE_3,
    fragmentCount: 1,
    timeOfDay: 'night',
  },
  autoTrigger: true,
  skippable: true,
  steps: [
    // Dream sequence begins
    fade('out', 1500, { r: 0, g: 0, b: 50 }),
    wait(1000),

    narration('You fall into a deep sleep...'),

    fade('in', 2000, { r: 0, g: 0, b: 50 }),
    wait(500),

    narration('In the darkness, you see six points of light.'),
    wait(300),
    narration('They circle around you, gentle and warm.'),

    // The lights speak
    narration('*A chorus of voices, familiar yet distant*'),
    wait(200),
    narration('"We remember..."'),
    wait(300),
    narration('"We forgot..."'),
    wait(300),
    narration('"Help us find what was lost..."'),

    shake(500, 0.01),

    narration('The lights pulse brighter for a moment...'),

    // Each light flickers with a different emotion
    narration('An orange light flickers with protective warmth.'),
    narration('A brown light glows with patient wisdom.'),
    narration('A gray light dances with unbridled joy.'),
    narration('A dark light shimmers with hidden depths.'),
    narration('A green light sparkles with wonder.'),
    narration('A white light radiates with pure love.'),

    wait(500),

    narration('"Find the fragments..."'),
    narration('"Remember with us..."'),

    // Dream ends
    fade('out', 2000, { r: 0, g: 0, b: 0 }),
    wait(1000),

    narration('You wake with tears in your eyes.'),
    narration('But you don\'t know why.'),

    fade('in', 1000),

    setFlag('first_dream_viewed', true),
    setFlag('story_stage_3_complete', true),
  ],
  setFlags: ['first_dream_viewed', 'story_stage_3_complete'],
};

// =============================================================
// STAGE 5 EVENT: "The Truth Emerges"
// Trigger: After viewing Flashback 8 (The Perfect Harmony)
// =============================================================

const THE_TRUTH_EMERGES_EVENT: StoryEvent = {
  id: StoryEventId.THE_TRUTH_EMERGES,
  title: 'The Truth Emerges',
  description: 'All mascots begin to have memories and talk about the strange visions.',
  stage: StoryStage.STAGE_5,
  conditions: {
    stage: StoryStage.STAGE_5,
    requiredFlags: ['flashback_8_viewed'],
  },
  autoTrigger: true,
  skippable: false,
  steps: [
    // Scene: The village square, all mascots gathered
    fade('out', 500),
    wait(300),
    fade('in', 800),

    narration('Word spreads quickly. The mascots gather in the village square.'),
    wait(300),

    dialogue('Catbbi', '*pacing nervously* I had the strangest dream last night...', MascotId.CATBBI, 'troubled'),
    dialogue('Dalring', 'You too? I saw... I saw myself in robes of starlight.', MascotId.DALRING, 'amazed'),
    dialogue('MyngMyng', 'I was HUGE! And I made suns come back to life!', MascotId.MYNGMYNG, 'excited'),
    dialogue('Hantatpung', 'I saw through a thousand eyes... across infinite worlds.', MascotId.HANTATPUNG, 'serious'),
    dialogue('Samhani', '*trembling* Dreams becoming real... bridges between worlds...', MascotId.SAMHANI, 'emotional'),
    dialogue('Woonbaby', '*tears forming* We were connected. All of us. By golden threads of love.', MascotId.WOONBABY, 'tearful'),

    wait(500),

    // They turn to the player
    dialogue('Catbbi', '*looks at player* You\'ve been finding those... fragments.', MascotId.CATBBI, 'questioning'),
    dialogue('Dalring', 'Each one we find... more memories return.', MascotId.DALRING, 'thoughtful'),
    dialogue('MyngMyng', 'Are we... were we... something MORE?', MascotId.MYNGMYNG, 'confused'),

    shake(300, 0.005),

    dialogue('Hantatpung', 'The pattern is clear. We were Guardians.', MascotId.HANTATPUNG, 'certain'),
    dialogue('Samhani', 'But why would we forget something like that?', MascotId.SAMHANI, 'wondering'),
    dialogue('Woonbaby', '*sobbing* Something terrible must have happened!', MascotId.WOONBABY, 'crying'),

    wait(300),

    dialogue('Catbbi', '*takes a deep breath* We need more answers.', MascotId.CATBBI, 'determined'),
    dialogue('Dalring', 'The fragments... there must be more.', MascotId.DALRING, 'resolved'),
    dialogue('MyngMyng', 'Then let\'s find them! TOGETHER!', MascotId.MYNGMYNG, 'pumped'),

    // They all look at the player
    narration('All six mascots look at you with hope in their eyes.'),
    dialogue('Woonbaby', 'Will you help us remember... who we really are?', MascotId.WOONBABY, 'hopeful'),

    wait(500),

    fade('out', 1000),
    wait(500),

    setFlag('truth_emerges_complete', true),
    setFlag('story_stage_5_complete', true),
    setFlag('mascots_seeking_memories', true),
  ],
  setFlags: ['truth_emerges_complete', 'story_stage_5_complete', 'mascots_seeking_memories'],
};

// =============================================================
// STAGE 7 EVENT: "The Final Night"
// Trigger: All conditions met for true ending
// =============================================================

const THE_FINAL_NIGHT_EVENT: StoryEvent = {
  id: StoryEventId.THE_FINAL_NIGHT,
  title: 'The Final Night',
  description: 'All mascots are summoned to the shrine for the final revelation.',
  stage: StoryStage.STAGE_7,
  conditions: {
    stage: StoryStage.STAGE_7,
    fragmentCount: 12,
    allMascotsMinLevel: 8,
    requiredFlags: ['flashback_11_viewed'],
    timeOfDay: 'night',
  },
  autoTrigger: true,
  skippable: false,
  steps: [
    // Scene: Night falls, a mysterious energy fills the air
    fade('out', 1000, { r: 50, g: 30, b: 80 }),
    wait(500),

    narration('As night falls, the air crackles with ancient energy.'),
    narration('You feel a pull toward the village shrine.'),

    fade('in', 1500, { r: 50, g: 30, b: 80 }),

    shake(500, 0.01),

    narration('The memory fragments in your possession begin to glow.'),
    narration('Twelve lights orbit around you, creating a brilliant aurora.'),

    wait(500),

    // The mascots arrive one by one
    dialogue('Catbbi', '*arrives breathlessly* The dreams... they called us here.', MascotId.CATBBI, 'awed'),
    dialogue('Dalring', '*stumbling forward* I couldn\'t stay away if I tried.', MascotId.DALRING, 'compelled'),
    dialogue('MyngMyng', '*running up* Something BIG is happening! I can feel it!', MascotId.MYNGMYNG, 'energetic'),
    dialogue('Hantatpung', '*walking calmly* The time has come.', MascotId.HANTATPUNG, 'solemn'),
    dialogue('Samhani', '*floating gently* The dreams and reality... they\'re becoming one.', MascotId.SAMHANI, 'transcendent'),
    dialogue('Woonbaby', '*crying happy tears* We\'re all here. We\'re finally all here!', MascotId.WOONBABY, 'overjoyed'),

    wait(500),

    // The fragments react to their presence
    shake(1000, 0.02),

    narration('The twelve fragments float upward, forming a perfect circle.'),
    narration('Ancient symbols appear beneath your feet.'),
    narration('The barrier between past and present begins to thin.'),

    dialogue('Dalring', '*eyes widening* The final fragment... it\'s here.', MascotId.DALRING, 'realization'),
    dialogue('Catbbi', 'All our memories... they\'re about to return.', MascotId.CATBBI, 'fearful'),
    dialogue('Samhani', 'Are we ready to know the truth?', MascotId.SAMHANI, 'questioning'),
    dialogue('Hantatpung', 'We\'ve come too far to turn back now.', MascotId.HANTATPUNG, 'determined'),
    dialogue('MyngMyng', '*gulps* Even if it\'s scary... I want to know!', MascotId.MYNGMYNG, 'brave'),
    dialogue('Woonbaby', 'Together. Whatever happens, we face it together.', MascotId.WOONBABY, 'resolved'),

    wait(300),

    // They all look at the player for the final step
    narration('Six pairs of eyes turn to you.'),
    narration('They\'re ready. The question is... are you?'),

    fade('out', 2000, { r: 255, g: 255, b: 255 }),
    wait(1000),

    setFlag('final_night_complete', true),
    setFlag('story_stage_7_complete', true),
    setFlag('ready_for_ending', true),
  ],
  setFlags: ['final_night_complete', 'story_stage_7_complete', 'ready_for_ending'],
};

// =============================================================
// STORY EVENTS REGISTRY
// =============================================================

/**
 * All story events indexed by ID
 */
export const STORY_EVENTS: Record<StoryEventId, StoryEvent> = {
  [StoryEventId.THE_GATHERING]: THE_GATHERING_EVENT,
  [StoryEventId.FIRST_DREAM]: FIRST_DREAM_EVENT,
  [StoryEventId.THE_TRUTH_EMERGES]: THE_TRUTH_EMERGES_EVENT,
  [StoryEventId.THE_FINAL_NIGHT]: THE_FINAL_NIGHT_EVENT,
};

/**
 * Get story event by ID
 */
export function getStoryEvent(eventId: StoryEventId): StoryEvent {
  return STORY_EVENTS[eventId];
}

/**
 * Get all story event IDs
 */
export function getAllStoryEventIds(): StoryEventId[] {
  return Object.values(StoryEventId);
}

/**
 * Get story events for a specific stage
 */
export function getEventsForStage(stage: StoryStage): StoryEvent[] {
  return Object.values(STORY_EVENTS).filter(event => event.stage === stage);
}

/**
 * Get auto-trigger events for a stage
 */
export function getAutoTriggerEventsForStage(stage: StoryStage): StoryEvent[] {
  return Object.values(STORY_EVENTS).filter(
    event => event.stage === stage && event.autoTrigger
  );
}

// =============================================================
// STORY STAGE CONFIGURATION
// =============================================================

/**
 * Configuration for each story stage
 */
export interface StoryStageConfig {
  stage: StoryStage;
  name: string;
  description: string;
  hint: string;
  requirements: {
    mascotsMetCount?: number;
    mascotLevelMin?: number;
    mascotLevelAll?: number;
    fragmentCount?: number;
    requiredFlags?: string[];
  };
}

/**
 * All story stage configurations
 */
export const STORY_STAGE_CONFIG: Record<StoryStage, StoryStageConfig> = {
  [StoryStage.STAGE_0]: {
    stage: StoryStage.STAGE_0,
    name: 'New Arrival',
    description: 'You have just arrived in Nexdo. The world awaits exploration.',
    hint: 'Explore the village and meet the locals.',
    requirements: {},
  },

  [StoryStage.STAGE_1]: {
    stage: StoryStage.STAGE_1,
    name: 'The Six',
    description: 'You have met all six mascots.',
    hint: 'Build friendships with everyone you\'ve met.',
    requirements: {
      mascotsMetCount: 6,
    },
  },

  [StoryStage.STAGE_2]: {
    stage: StoryStage.STAGE_2,
    name: 'Growing Bonds',
    description: 'One of the mascots has become a close friend.',
    hint: 'Continue building your friendship. Keep talking, giving gifts.',
    requirements: {
      mascotLevelMin: 5,
    },
  },

  [StoryStage.STAGE_3]: {
    stage: StoryStage.STAGE_3,
    name: 'Fragments of Memory',
    description: 'You have found your first memory fragment.',
    hint: 'Seek out more fragments. They appear in meaningful places.',
    requirements: {
      fragmentCount: 1,
    },
  },

  [StoryStage.STAGE_4]: {
    stage: StoryStage.STAGE_4,
    name: 'Deep Connections',
    description: 'All mascots have become close friends, and you\'ve found several fragments.',
    hint: 'The fragments reveal more with stronger friendships.',
    requirements: {
      mascotLevelAll: 5,
      fragmentCount: 5,
    },
  },

  [StoryStage.STAGE_5]: {
    stage: StoryStage.STAGE_5,
    name: 'The Revelation',
    description: 'The truth about the mascots\' past begins to emerge.',
    hint: 'The mascots are having strange dreams. Keep searching for answers.',
    requirements: {
      requiredFlags: ['flashback_8_viewed'],
    },
  },

  [StoryStage.STAGE_6]: {
    stage: StoryStage.STAGE_6,
    name: 'The Fracture',
    description: 'You have witnessed the truth of what happened long ago.',
    hint: 'The full picture is almost complete. Find the remaining fragments.',
    requirements: {
      requiredFlags: ['flashback_11_viewed'],
    },
  },

  [StoryStage.STAGE_7]: {
    stage: StoryStage.STAGE_7,
    name: 'Ready for the Ending',
    description: 'All fragments gathered. All friendships maxed. The time has come.',
    hint: 'Visit the shrine at night when you\'re ready.',
    requirements: {
      mascotLevelAll: 8,
      fragmentCount: 12,
      requiredFlags: ['flashback_11_viewed'],
    },
  },

  [StoryStage.STAGE_END]: {
    stage: StoryStage.STAGE_END,
    name: 'The Choice',
    description: 'You have made the final decision.',
    hint: 'Thank you for playing.',
    requirements: {
      requiredFlags: ['game_completed'],
    },
  },
};

/**
 * Get stage configuration
 */
export function getStageConfig(stage: StoryStage): StoryStageConfig {
  return STORY_STAGE_CONFIG[stage];
}

/**
 * Get next stage hint text
 */
export function getNextStageHint(currentStage: StoryStage): string {
  const nextStage = currentStage + 1;
  if (nextStage > StoryStage.STAGE_END) {
    return 'You have completed the story.';
  }
  return STORY_STAGE_CONFIG[nextStage as StoryStage].hint;
}

/**
 * Get current stage description
 */
export function getCurrentStageDescription(stage: StoryStage): string {
  return STORY_STAGE_CONFIG[stage].description;
}
