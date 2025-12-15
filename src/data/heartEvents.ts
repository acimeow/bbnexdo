import { HeartEvent } from '../systems/HeartEventTrigger';
import { CutsceneStepType } from '../systems/CutsceneSystem';
import { MascotId } from './mascots';
import { MapId } from './maps';
import { TimeOfDay } from './seasons';

/**
 * Heart Event IDs
 */
export enum HeartEventId {
  CATBBI_BENEATH_SURFACE = 'catbbi_beneath_the_perfect_surface',
  DALRING_SECRET_GARDEN = 'dalring_the_secret_garden',
  MYNGMYNG_BEHIND_LAUGHTER = 'myngmyng_behind_the_laughter',
  HANTATPUNG_CAMERA_SEES = 'hantatpung_what_the_camera_sees',
  SAMHANI_SPACE_BETWEEN = 'samhani_the_space_between',
  WOONBABY_HEART_CONNECTS = 'woonbaby_the_heart_that_connects',
}

/**
 * Story flag keys for heart events
 */
export const HEART_EVENT_FLAGS = {
  CATBBI_VULNERABLE_DIALOGUE: 'catbbi_vulnerable_dialogue_unlocked',
  CATBBI_CHOSE_NOT_PERFECT: 'catbbi_chose_not_perfect',
  CATBBI_CHOSE_HELP_CLEAN: 'catbbi_chose_help_clean',
  CATBBI_CHOSE_SIT_QUIETLY: 'catbbi_chose_sit_quietly',
  DALRING_SECRET_GARDEN_ACCESS: 'dalring_secret_garden_access',
  DALRING_CHOSE_TEND_TOGETHER: 'dalring_chose_tend_together',
  MYNGMYNG_SERIOUS_DIALOGUE: 'myngmyng_serious_dialogue_unlocked',
  MYNGMYNG_CHOSE_STILL_HERE: 'myngmyng_chose_still_here',
  HANTATPUNG_REMOVES_SUNGLASSES: 'hantatpung_removes_sunglasses',
  SAMHANI_DREAM_REALM_HINT: 'samhani_dream_realm_hint',
  SAMHANI_CHOSE_BEAUTIFUL: 'samhani_chose_beautiful',
  WOONBABY_HEART_SHRINE_MEDITATION: 'woonbaby_heart_shrine_meditation',
};

// =============================================================================
// CATBBI HEART EVENT - "Beneath the Perfect Surface"
// Trigger: Enter Catbbi's apartment, 10 AM - 4 PM, Level 4+
// =============================================================================

export const CATBBI_HEART_EVENT: HeartEvent = {
  id: HeartEventId.CATBBI_BENEATH_SURFACE,
  conditions: {
    mascotId: MascotId.CATBBI,
    friendshipLevel: 4,
    location: {
      mapId: MapId.NEXDO_CITY,
      tileArea: { x: 12, y: 18, width: 8, height: 6 }, // Catbbi's apartment area
    },
    time: {
      hours: { min: 10, max: 16 }, // 10 AM - 4 PM
    },
  },
  cutscene: {
    id: `${HeartEventId.CATBBI_BENEATH_SURFACE}_cutscene`,
    title: 'Beneath the Perfect Surface',
    steps: [
      // Scene setup - fade in to messy apartment
      {
        type: CutsceneStepType.FADE,
        direction: 'out',
        duration: 500,
        color: { r: 0, g: 0, b: 0 },
      },
      {
        type: CutsceneStepType.WAIT,
        duration: 300,
      },
      {
        type: CutsceneStepType.FADE,
        direction: 'in',
        duration: 800,
        color: { r: 0, g: 0, b: 0 },
      },
      // Shocking reveal - the neat freak's apartment is a mess
      {
        type: CutsceneStepType.EMOTE,
        target: 'player',
        emote: 'shock',
        duration: 1500,
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Catbbi',
        speakerId: MascotId.CATBBI,
        text: '...Oh. You\'re here.',
        emotion: 'sad',
        side: 'right',
      },
      {
        type: CutsceneStepType.WAIT,
        duration: 500,
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Catbbi',
        speakerId: MascotId.CATBBI,
        text: 'I... couldn\'t do it today. Couldn\'t organize.',
        emotion: 'vulnerable',
        side: 'right',
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Catbbi',
        speakerId: MascotId.CATBBI,
        text: 'There\'s something inside me that screams when things are messy.',
        emotion: 'pained',
        side: 'right',
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Catbbi',
        speakerId: MascotId.CATBBI,
        text: 'But today... I\'m the mess. How do you organize yourself?',
        emotion: 'questioning',
        side: 'right',
      },
      // Player choice
      {
        type: CutsceneStepType.CHOICE,
        prompt: 'What do you say?',
        choices: [
          {
            id: 'not_perfect',
            text: 'You don\'t have to be perfect.',
            nextStepId: 'emotional_response',
            consequence: {
              flags: { [HEART_EVENT_FLAGS.CATBBI_CHOSE_NOT_PERFECT]: true },
            },
          },
          {
            id: 'help_clean',
            text: 'Want me to help clean?',
            nextStepId: 'practical_response',
            consequence: {
              flags: { [HEART_EVENT_FLAGS.CATBBI_CHOSE_HELP_CLEAN]: true },
            },
          },
          {
            id: 'sit_quietly',
            text: '[Sit quietly next to him]',
            nextStepId: 'emotional_response',
            consequence: {
              flags: { [HEART_EVENT_FLAGS.CATBBI_CHOSE_SIT_QUIETLY]: true },
            },
          },
        ],
      },
      // Emotional response branch (for choices A and C)
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Catbbi',
        speakerId: MascotId.CATBBI,
        text: '*tears up* That\'s... the first time anyone\'s said that.',
        emotion: 'tearful',
        side: 'right',
        id: 'emotional_response',
      },
      {
        type: CutsceneStepType.WAIT,
        duration: 800,
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Catbbi',
        speakerId: MascotId.CATBBI,
        text: 'Everyone expects me to have it all together. The organized one. The responsible one.',
        emotion: 'vulnerable',
        side: 'right',
        id: 'continue_dialogue',
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Catbbi',
        speakerId: MascotId.CATBBI,
        text: 'Thank you. For seeing me messy and not leaving.',
        emotion: 'grateful',
        side: 'right',
      },
      // Memory flash
      {
        type: CutsceneStepType.SHAKE_CAMERA,
        duration: 300,
        intensity: 0.005,
      },
      {
        type: CutsceneStepType.FADE,
        direction: 'out',
        duration: 400,
        color: { r: 255, g: 255, b: 255 },
      },
      {
        type: CutsceneStepType.WAIT,
        duration: 600,
      },
      {
        type: CutsceneStepType.FADE,
        direction: 'in',
        duration: 400,
        color: { r: 255, g: 255, b: 255 },
      },
      {
        type: CutsceneStepType.EMOTE,
        target: MascotId.CATBBI,
        emote: 'question',
        duration: 1000,
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Catbbi',
        speakerId: MascotId.CATBBI,
        text: 'Did you see that? Like a memory... but not mine. Or... maybe it was?',
        emotion: 'confused',
        side: 'right',
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Catbbi',
        speakerId: MascotId.CATBBI,
        text: 'Strange... I feel like I\'ve known you for much longer than I have.',
        emotion: 'thoughtful',
        side: 'right',
      },
      // Fade out
      {
        type: CutsceneStepType.FADE,
        direction: 'out',
        duration: 1000,
        color: { r: 0, g: 0, b: 0 },
      },
      // Set flags for unlocking vulnerable dialogue
      {
        type: CutsceneStepType.SET_FLAG,
        flag: HEART_EVENT_FLAGS.CATBBI_VULNERABLE_DIALOGUE,
        value: true,
      },
    ],
    rewards: {
      friendship: { [MascotId.CATBBI]: 3 }, // +300 points (3 levels worth)
      flags: { [HEART_EVENT_FLAGS.CATBBI_VULNERABLE_DIALOGUE]: true },
    },
    skippable: false,
  },
  priority: 10,
};

// Practical response branch (inserted separately for choice B)
const CATBBI_PRACTICAL_RESPONSE: HeartEvent = {
  ...CATBBI_HEART_EVENT,
  cutscene: {
    ...CATBBI_HEART_EVENT.cutscene,
    steps: [
      ...CATBBI_HEART_EVENT.cutscene.steps.slice(0, 10), // Up to the choice
      // Practical response for "help clean"
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Catbbi',
        speakerId: MascotId.CATBBI,
        text: '*small laugh* Always so practical. I... I\'d like that, actually.',
        emotion: 'touched',
        side: 'right',
        id: 'practical_response',
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Catbbi',
        speakerId: MascotId.CATBBI,
        text: 'Not because I need it clean. But because... you\'d be here with me.',
        emotion: 'vulnerable',
        side: 'right',
      },
      ...CATBBI_HEART_EVENT.cutscene.steps.slice(14), // Continue from "Thank you"
    ],
  },
};

// =============================================================================
// DALRING HEART EVENT - "The Secret Garden"
// Trigger: Shelly Island garden area, 6 PM, Level 4+
// =============================================================================

export const DALRING_HEART_EVENT: HeartEvent = {
  id: HeartEventId.DALRING_SECRET_GARDEN,
  conditions: {
    mascotId: MascotId.DALRING,
    friendshipLevel: 4,
    location: {
      mapId: MapId.SHELLY_ISLAND,
      tileArea: { x: 18, y: 12, width: 6, height: 6 }, // Secret garden area
    },
    time: {
      hours: { min: 17, max: 19 }, // Around 6 PM (5-7 PM range)
    },
  },
  cutscene: {
    id: `${HeartEventId.DALRING_SECRET_GARDEN}_cutscene`,
    title: 'The Secret Garden',
    steps: [
      // Dalring tending flowers, doesn't notice player
      {
        type: CutsceneStepType.FADE,
        direction: 'out',
        duration: 300,
        color: { r: 0, g: 0, b: 0 },
      },
      {
        type: CutsceneStepType.WAIT,
        duration: 200,
      },
      {
        type: CutsceneStepType.FADE,
        direction: 'in',
        duration: 600,
        color: { r: 0, g: 0, b: 0 },
      },
      {
        type: CutsceneStepType.EMOTE,
        target: MascotId.DALRING,
        emote: 'heart',
        duration: 1500,
      },
      {
        type: CutsceneStepType.WAIT,
        duration: 1000,
      },
      // Player approaches
      {
        type: CutsceneStepType.EMOTE,
        target: MascotId.DALRING,
        emote: 'surprise',
        duration: 800,
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Dalring',
        speakerId: MascotId.DALRING,
        text: 'Oh! *startled* How long were you...?',
        emotion: 'embarrassed',
        side: 'right',
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Dalring',
        speakerId: MascotId.DALRING,
        text: 'This is my secret place. Nobody else comes here.',
        emotion: 'shy',
        side: 'right',
      },
      {
        type: CutsceneStepType.WAIT,
        duration: 400,
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Dalring',
        speakerId: MascotId.DALRING,
        text: 'When I\'m here... I feel like I can grow too. Does that make sense?',
        emotion: 'thoughtful',
        side: 'right',
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Dalring',
        speakerId: MascotId.DALRING,
        text: 'Here, I want to show you something.',
        emotion: 'hopeful',
        side: 'right',
      },
      // Reveal the sapling
      {
        type: CutsceneStepType.WAIT,
        duration: 600,
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Dalring',
        speakerId: MascotId.DALRING,
        text: 'I planted this the day I moved here. Alone.',
        emotion: 'melancholy',
        side: 'right',
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Dalring',
        speakerId: MascotId.DALRING,
        text: 'It was so small then. Just like how I felt.',
        emotion: 'vulnerable',
        side: 'right',
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Dalring',
        speakerId: MascotId.DALRING,
        text: 'But maybe... it doesn\'t have to grow alone anymore?',
        emotion: 'hopeful',
        side: 'right',
      },
      // Player choice
      {
        type: CutsceneStepType.CHOICE,
        prompt: 'What do you say?',
        choices: [
          {
            id: 'tend_together',
            text: 'We can tend it together.',
            consequence: {
              flags: { [HEART_EVENT_FLAGS.DALRING_CHOSE_TEND_TOGETHER]: true },
              friendship: { [MascotId.DALRING]: 1 }, // Extra friendship for this choice
            },
          },
          {
            id: 'beautiful',
            text: 'It\'s beautiful.',
            consequence: {},
          },
        ],
      },
      // Plant glows
      {
        type: CutsceneStepType.WAIT,
        duration: 500,
      },
      {
        type: CutsceneStepType.SHAKE_CAMERA,
        duration: 200,
        intensity: 0.003,
      },
      {
        type: CutsceneStepType.EMOTE,
        target: MascotId.DALRING,
        emote: 'sparkle',
        duration: 1500,
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Dalring',
        speakerId: MascotId.DALRING,
        text: '*genuine smile* ...Thank you.',
        emotion: 'happy',
        side: 'right',
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Dalring',
        speakerId: MascotId.DALRING,
        text: 'I\'ve never shown anyone this place before. It feels right that it\'s you.',
        emotion: 'warm',
        side: 'right',
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Dalring',
        speakerId: MascotId.DALRING,
        text: 'You can come here anytime. It\'s... our garden now.',
        emotion: 'happy',
        side: 'right',
      },
      // Fade out
      {
        type: CutsceneStepType.FADE,
        direction: 'out',
        duration: 1000,
        color: { r: 0, g: 0, b: 0 },
      },
      // Set garden access flag
      {
        type: CutsceneStepType.SET_FLAG,
        flag: HEART_EVENT_FLAGS.DALRING_SECRET_GARDEN_ACCESS,
        value: true,
      },
    ],
    rewards: {
      friendship: { [MascotId.DALRING]: 3 },
      flags: { [HEART_EVENT_FLAGS.DALRING_SECRET_GARDEN_ACCESS]: true },
    },
    skippable: false,
  },
  priority: 10,
};

// =============================================================================
// MYNGMYNG HEART EVENT - "Behind the Laughter"
// Trigger: NexDo City rooftop, 10 PM, Level 4+
// =============================================================================

export const MYNGMYNG_HEART_EVENT: HeartEvent = {
  id: HeartEventId.MYNGMYNG_BEHIND_LAUGHTER,
  conditions: {
    mascotId: MascotId.MYNGMYNG,
    friendshipLevel: 4,
    location: {
      mapId: MapId.NEXDO_CITY,
      tileArea: { x: 22, y: 22, width: 8, height: 8 }, // Rooftop area
    },
    time: {
      hours: { min: 21, max: 23 }, // Around 10 PM
    },
  },
  cutscene: {
    id: `${HeartEventId.MYNGMYNG_BEHIND_LAUGHTER}_cutscene`,
    title: 'Behind the Laughter',
    steps: [
      // MyngMyng sitting alone, unusually quiet
      {
        type: CutsceneStepType.FADE,
        direction: 'out',
        duration: 300,
        color: { r: 0, g: 0, b: 0 },
      },
      {
        type: CutsceneStepType.WAIT,
        duration: 200,
      },
      {
        type: CutsceneStepType.FADE,
        direction: 'in',
        duration: 800,
        color: { r: 10, g: 10, b: 30 }, // Night sky tint
      },
      {
        type: CutsceneStepType.WAIT,
        duration: 1000,
      },
      // Player climbs up
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'MyngMyng',
        speakerId: MascotId.MYNGMYNG,
        text: 'Oh, hey. *forced enthusiasm* What\'s up?',
        emotion: 'fake_happy',
        side: 'right',
      },
      {
        type: CutsceneStepType.WAIT,
        duration: 800,
      },
      {
        type: CutsceneStepType.EMOTE,
        target: MascotId.MYNGMYNG,
        emote: 'sweat',
        duration: 1000,
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'MyngMyng',
        speakerId: MascotId.MYNGMYNG,
        text: '...You can tell, huh?',
        emotion: 'caught',
        side: 'right',
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'MyngMyng',
        speakerId: MascotId.MYNGMYNG,
        text: 'Sometimes I wonder... if I stopped being fun, would anyone still want to be around me?',
        emotion: 'vulnerable',
        side: 'right',
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'MyngMyng',
        speakerId: MascotId.MYNGMYNG,
        text: 'I make everyone laugh so they don\'t see the other stuff.',
        emotion: 'sad',
        side: 'right',
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'MyngMyng',
        speakerId: MascotId.MYNGMYNG,
        text: 'The doubt. The fear that I\'m... not enough on my own.',
        emotion: 'vulnerable',
        side: 'right',
      },
      // Player choice
      {
        type: CutsceneStepType.CHOICE,
        prompt: 'What do you say?',
        choices: [
          {
            id: 'still_here',
            text: 'I\'d still be here.',
            consequence: {
              flags: { [HEART_EVENT_FLAGS.MYNGMYNG_CHOSE_STILL_HERE]: true },
              friendship: { [MascotId.MYNGMYNG]: 1 },
            },
          },
          {
            id: 'what_stuff',
            text: 'What other stuff?',
            consequence: {},
          },
        ],
      },
      {
        type: CutsceneStepType.EMOTE,
        target: MascotId.MYNGMYNG,
        emote: 'surprise',
        duration: 800,
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'MyngMyng',
        speakerId: MascotId.MYNGMYNG,
        text: '...Really?',
        emotion: 'hopeful',
        side: 'right',
      },
      {
        type: CutsceneStepType.WAIT,
        duration: 600,
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'MyngMyng',
        speakerId: MascotId.MYNGMYNG,
        text: 'I don\'t know who I am when I\'m not the fun one.',
        emotion: 'thoughtful',
        side: 'right',
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'MyngMyng',
        speakerId: MascotId.MYNGMYNG,
        text: '*deep breath* But maybe... I can figure that out. With you.',
        emotion: 'determined',
        side: 'right',
      },
      // Genuine laugh
      {
        type: CutsceneStepType.WAIT,
        duration: 500,
      },
      {
        type: CutsceneStepType.EMOTE,
        target: MascotId.MYNGMYNG,
        emote: 'happy',
        duration: 1200,
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'MyngMyng',
        speakerId: MascotId.MYNGMYNG,
        text: '*laughs - genuine this time* Look at me getting all serious. But... thanks. For staying.',
        emotion: 'genuine_happy',
        side: 'right',
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'MyngMyng',
        speakerId: MascotId.MYNGMYNG,
        text: 'The stars are pretty nice up here, huh? Maybe we can just... sit. No jokes. Just us.',
        emotion: 'peaceful',
        side: 'right',
      },
      // Fade out
      {
        type: CutsceneStepType.FADE,
        direction: 'out',
        duration: 1200,
        color: { r: 0, g: 0, b: 0 },
      },
      // Set serious dialogue flag
      {
        type: CutsceneStepType.SET_FLAG,
        flag: HEART_EVENT_FLAGS.MYNGMYNG_SERIOUS_DIALOGUE,
        value: true,
      },
    ],
    rewards: {
      friendship: { [MascotId.MYNGMYNG]: 3 },
      flags: { [HEART_EVENT_FLAGS.MYNGMYNG_SERIOUS_DIALOGUE]: true },
    },
    skippable: false,
  },
  priority: 10,
};

// =============================================================================
// HANTATPUNG HEART EVENT - "What the Camera Sees"
// Trigger: Misty Jungle treehouse, midnight, Level 4+
// =============================================================================

export const HANTATPUNG_HEART_EVENT: HeartEvent = {
  id: HeartEventId.HANTATPUNG_CAMERA_SEES,
  conditions: {
    mascotId: MascotId.HANTATPUNG,
    friendshipLevel: 4,
    location: {
      mapId: MapId.MISTY_JUNGLE,
      tileArea: { x: 28, y: 18, width: 6, height: 6 }, // Treehouse area
    },
    time: {
      hours: { min: 0, max: 2 }, // Midnight to 2 AM
    },
  },
  cutscene: {
    id: `${HeartEventId.HANTATPUNG_CAMERA_SEES}_cutscene`,
    title: 'What the Camera Sees',
    steps: [
      // Darkroom atmosphere
      {
        type: CutsceneStepType.FADE,
        direction: 'out',
        duration: 300,
        color: { r: 0, g: 0, b: 0 },
      },
      {
        type: CutsceneStepType.WAIT,
        duration: 200,
      },
      {
        type: CutsceneStepType.FADE,
        direction: 'in',
        duration: 1000,
        color: { r: 80, g: 20, b: 20 }, // Red darkroom light
      },
      // Hantatpung developing photos
      {
        type: CutsceneStepType.WAIT,
        duration: 800,
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Hantatpung',
        speakerId: MascotId.HANTATPUNG,
        text: '...You found me.',
        emotion: 'neutral',
        side: 'right',
      },
      {
        type: CutsceneStepType.WAIT,
        duration: 600,
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Hantatpung',
        speakerId: MascotId.HANTATPUNG,
        text: 'Look at this.',
        emotion: 'serious',
        side: 'right',
      },
      // Shows old photo
      {
        type: CutsceneStepType.SHAKE_CAMERA,
        duration: 200,
        intensity: 0.003,
      },
      {
        type: CutsceneStepType.EMOTE,
        target: 'player',
        emote: 'surprise',
        duration: 1000,
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Hantatpung',
        speakerId: MascotId.HANTATPUNG,
        text: 'I didn\'t take this. But I have it. Why do I have it?',
        emotion: 'confused',
        side: 'right',
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Hantatpung',
        speakerId: MascotId.HANTATPUNG,
        text: 'Six of us. Together. In a place I\'ve never seen... but feels familiar.',
        emotion: 'thoughtful',
        side: 'right',
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Hantatpung',
        speakerId: MascotId.HANTATPUNG,
        text: 'This camera... it doesn\'t photograph what IS. It photographs what\'s TRUE.',
        emotion: 'mysterious',
        side: 'right',
      },
      {
        type: CutsceneStepType.WAIT,
        duration: 800,
      },
      // Removes sunglasses - huge moment
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Hantatpung',
        speakerId: MascotId.HANTATPUNG,
        text: '...',
        emotion: 'hesitant',
        side: 'right',
      },
      {
        type: CutsceneStepType.EMOTE,
        target: MascotId.HANTATPUNG,
        emote: 'serious',
        duration: 1500,
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Hantatpung',
        speakerId: MascotId.HANTATPUNG,
        text: 'My eyes... they see too much. Past. Future. Possible.',
        emotion: 'vulnerable',
        side: 'right',
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Hantatpung',
        speakerId: MascotId.HANTATPUNG,
        text: 'It\'s overwhelming. That\'s why I hide them.',
        emotion: 'pained',
        side: 'right',
      },
      {
        type: CutsceneStepType.WAIT,
        duration: 500,
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Hantatpung',
        speakerId: MascotId.HANTATPUNG,
        text: 'But with you... I can just see now. Just this moment.',
        emotion: 'peaceful',
        side: 'right',
      },
      // Memory flash
      {
        type: CutsceneStepType.SHAKE_CAMERA,
        duration: 400,
        intensity: 0.008,
      },
      {
        type: CutsceneStepType.FADE,
        direction: 'out',
        duration: 300,
        color: { r: 255, g: 255, b: 255 },
      },
      {
        type: CutsceneStepType.WAIT,
        duration: 800,
      },
      {
        type: CutsceneStepType.FADE,
        direction: 'in',
        duration: 400,
        color: { r: 255, g: 255, b: 255 },
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Hantatpung',
        speakerId: MascotId.HANTATPUNG,
        text: 'You saw it too. The flash. We\'re connected to something... bigger.',
        emotion: 'knowing',
        side: 'right',
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Hantatpung',
        speakerId: MascotId.HANTATPUNG,
        text: 'Keep this photo. When you\'re ready to know more... you\'ll find me.',
        emotion: 'cryptic',
        side: 'right',
      },
      // Fade out
      {
        type: CutsceneStepType.FADE,
        direction: 'out',
        duration: 1200,
        color: { r: 0, g: 0, b: 0 },
      },
      // Set sunglasses flag
      {
        type: CutsceneStepType.SET_FLAG,
        flag: HEART_EVENT_FLAGS.HANTATPUNG_REMOVES_SUNGLASSES,
        value: true,
      },
    ],
    rewards: {
      friendship: { [MascotId.HANTATPUNG]: 3 },
      flags: { [HEART_EVENT_FLAGS.HANTATPUNG_REMOVES_SUNGLASSES]: true },
      items: [{ itemId: 'mysterious_photo', quantity: 1 }],
    },
    skippable: false,
  },
  priority: 10,
};

// =============================================================================
// SAMHANI HEART EVENT - "The Space Between"
// Trigger: Anywhere, random trigger after midnight, Level 4+
// =============================================================================

export const SAMHANI_HEART_EVENT: HeartEvent = {
  id: HeartEventId.SAMHANI_SPACE_BETWEEN,
  conditions: {
    mascotId: MascotId.SAMHANI,
    friendshipLevel: 4,
    time: {
      hours: { min: 0, max: 4 }, // After midnight
    },
    probability: 0.3, // 30% chance when conditions met
  },
  cutscene: {
    id: `${HeartEventId.SAMHANI_SPACE_BETWEEN}_cutscene`,
    title: 'The Space Between',
    steps: [
      // Screen glitches
      {
        type: CutsceneStepType.SHAKE_CAMERA,
        duration: 500,
        intensity: 0.015,
      },
      {
        type: CutsceneStepType.FADE,
        direction: 'out',
        duration: 200,
        color: { r: 100, g: 255, b: 150 }, // Alien green
      },
      {
        type: CutsceneStepType.WAIT,
        duration: 100,
      },
      {
        type: CutsceneStepType.FADE,
        direction: 'in',
        duration: 200,
        color: { r: 100, g: 255, b: 150 },
      },
      // Samhani appears glowing
      {
        type: CutsceneStepType.EMOTE,
        target: MascotId.SAMHANI,
        emote: 'glow',
        duration: 2000,
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Samhani',
        speakerId: MascotId.SAMHANI,
        text: 'Friend! Samhani has something to show!',
        emotion: 'excited',
        side: 'right',
      },
      // Transport to Dream Realm
      {
        type: CutsceneStepType.FADE,
        direction: 'out',
        duration: 1500,
        color: { r: 150, g: 100, b: 255 }, // Purple dream color
      },
      {
        type: CutsceneStepType.WAIT,
        duration: 1000,
      },
      {
        type: CutsceneStepType.FADE,
        direction: 'in',
        duration: 1500,
        color: { r: 150, g: 100, b: 255 },
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Samhani',
        speakerId: MascotId.SAMHANI,
        text: 'This is where Samhani is FROM. The in-between.',
        emotion: 'wonder',
        side: 'right',
      },
      // Floating islands, impossible geometry
      {
        type: CutsceneStepType.EMOTE,
        target: 'player',
        emote: 'amazed',
        duration: 1500,
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Samhani',
        speakerId: MascotId.SAMHANI,
        text: 'Not space-sky. Not dream-sleep. The between-place.',
        emotion: 'explaining',
        side: 'right',
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Samhani',
        speakerId: MascotId.SAMHANI,
        text: 'Where thoughts become real-things. Where time is... optional.',
        emotion: 'mysterious',
        side: 'right',
      },
      {
        type: CutsceneStepType.WAIT,
        duration: 600,
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Samhani',
        speakerId: MascotId.SAMHANI,
        text: 'Samhani was alone here. For long-long time.',
        emotion: 'sad',
        side: 'right',
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Samhani',
        speakerId: MascotId.SAMHANI,
        text: 'Floating. Watching. Waiting for... something.',
        emotion: 'lonely',
        side: 'right',
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Samhani',
        speakerId: MascotId.SAMHANI,
        text: 'Then felt... PULL. To you-friends. To NexDo.',
        emotion: 'hopeful',
        side: 'right',
      },
      // Player choice
      {
        type: CutsceneStepType.CHOICE,
        prompt: 'What do you say?',
        choices: [
          {
            id: 'beautiful',
            text: 'It\'s beautiful here.',
            consequence: {
              flags: { [HEART_EVENT_FLAGS.SAMHANI_CHOSE_BEAUTIFUL]: true },
            },
          },
          {
            id: 'not_alone',
            text: 'You\'re not alone anymore.',
            consequence: {
              friendship: { [MascotId.SAMHANI]: 1 },
            },
          },
        ],
      },
      {
        type: CutsceneStepType.EMOTE,
        target: MascotId.SAMHANI,
        emote: 'glow_bright',
        duration: 2000,
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Samhani',
        speakerId: MascotId.SAMHANI,
        text: '*antennae glow bright* Samhani knows! Best feeling!',
        emotion: 'joyful',
        side: 'right',
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Samhani',
        speakerId: MascotId.SAMHANI,
        text: 'Friend makes Samhani feel... home. Even in between-place!',
        emotion: 'happy',
        side: 'right',
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Samhani',
        speakerId: MascotId.SAMHANI,
        text: 'Samhani will show friend how to visit. When time is right-time.',
        emotion: 'promising',
        side: 'right',
      },
      // Return to normal world
      {
        type: CutsceneStepType.FADE,
        direction: 'out',
        duration: 1500,
        color: { r: 150, g: 100, b: 255 },
      },
      {
        type: CutsceneStepType.SHAKE_CAMERA,
        duration: 300,
        intensity: 0.01,
      },
      {
        type: CutsceneStepType.WAIT,
        duration: 500,
      },
      {
        type: CutsceneStepType.FADE,
        direction: 'in',
        duration: 1000,
        color: { r: 0, g: 0, b: 0 },
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Samhani',
        speakerId: MascotId.SAMHANI,
        text: 'Back-back! But Samhani remembers. Friend remembers too?',
        emotion: 'hopeful',
        side: 'right',
      },
      // Fade out
      {
        type: CutsceneStepType.FADE,
        direction: 'out',
        duration: 1000,
        color: { r: 0, g: 0, b: 0 },
      },
      // Set dream realm hint flag
      {
        type: CutsceneStepType.SET_FLAG,
        flag: HEART_EVENT_FLAGS.SAMHANI_DREAM_REALM_HINT,
        value: true,
      },
    ],
    rewards: {
      friendship: { [MascotId.SAMHANI]: 3 },
      flags: { [HEART_EVENT_FLAGS.SAMHANI_DREAM_REALM_HINT]: true },
    },
    skippable: false,
  },
  priority: 15, // Higher priority since it's a random event
};

// =============================================================================
// WOONBABY HEART EVENT - "The Heart That Connects"
// Trigger: Snowman Kingdom Heart Shrine, any time, Level 4+
// =============================================================================

export const WOONBABY_HEART_EVENT: HeartEvent = {
  id: HeartEventId.WOONBABY_HEART_CONNECTS,
  conditions: {
    mascotId: MascotId.WOONBABY,
    friendshipLevel: 4,
    location: {
      mapId: MapId.SNOWMAN_KINGDOM,
      tileArea: { x: 22, y: 18, width: 8, height: 8 }, // Heart Shrine area
    },
  },
  cutscene: {
    id: `${HeartEventId.WOONBABY_HEART_CONNECTS}_cutscene`,
    title: 'The Heart That Connects',
    steps: [
      // Woonbaby at shrine, heart glowing
      {
        type: CutsceneStepType.FADE,
        direction: 'out',
        duration: 300,
        color: { r: 0, g: 0, b: 0 },
      },
      {
        type: CutsceneStepType.WAIT,
        duration: 200,
      },
      {
        type: CutsceneStepType.FADE,
        direction: 'in',
        duration: 800,
        color: { r: 230, g: 240, b: 255 }, // Cool snowy tint
      },
      {
        type: CutsceneStepType.EMOTE,
        target: MascotId.WOONBABY,
        emote: 'heart_glow',
        duration: 2000,
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Woonbaby',
        speakerId: MascotId.WOONBABY,
        text: 'Oh! Friend! Woonbaby was just...',
        emotion: 'surprised',
        side: 'right',
      },
      {
        type: CutsceneStepType.WAIT,
        duration: 400,
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Woonbaby',
        speakerId: MascotId.WOONBABY,
        text: 'Woonbaby comes here to feel everyone.',
        emotion: 'gentle',
        side: 'right',
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Woonbaby',
        speakerId: MascotId.WOONBABY,
        text: 'All the connections. All the hearts. Woonbaby can feel them all.',
        emotion: 'warm',
        side: 'right',
      },
      // Player feels warmth
      {
        type: CutsceneStepType.SHAKE_CAMERA,
        duration: 200,
        intensity: 0.002,
      },
      {
        type: CutsceneStepType.EMOTE,
        target: 'player',
        emote: 'warm',
        duration: 1500,
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Woonbaby',
        speakerId: MascotId.WOONBABY,
        text: 'But sometimes... it\'s heavy. Feeling everyone\'s sadness too.',
        emotion: 'sad',
        side: 'right',
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Woonbaby',
        speakerId: MascotId.WOONBABY,
        text: 'The others think Woonbaby is just the baby. Just simple.',
        emotion: 'frustrated',
        side: 'right',
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Woonbaby',
        speakerId: MascotId.WOONBABY,
        text: 'But Woonbaby carries ALL the feelings!',
        emotion: 'intense',
        side: 'right',
      },
      {
        type: CutsceneStepType.WAIT,
        duration: 800,
      },
      // Woonbaby tears up but smiles
      {
        type: CutsceneStepType.EMOTE,
        target: MascotId.WOONBABY,
        emote: 'tears',
        duration: 1200,
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Woonbaby',
        speakerId: MascotId.WOONBABY,
        text: 'It\'s okay though. Because Woonbaby also feels all the LOVE.',
        emotion: 'tearful_smile',
        side: 'right',
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Woonbaby',
        speakerId: MascotId.WOONBABY,
        text: 'Every kind word. Every warm hug. Every time someone thinks of a friend.',
        emotion: 'happy',
        side: 'right',
      },
      // Both hearts glow
      {
        type: CutsceneStepType.SHAKE_CAMERA,
        duration: 300,
        intensity: 0.003,
      },
      {
        type: CutsceneStepType.EMOTE,
        target: MascotId.WOONBABY,
        emote: 'heart_bright',
        duration: 2000,
      },
      {
        type: CutsceneStepType.EMOTE,
        target: 'player',
        emote: 'heart_glow',
        duration: 2000,
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Woonbaby',
        speakerId: MascotId.WOONBABY,
        text: 'Like right now! Friend\'s heart is so warm!',
        emotion: 'joyful',
        side: 'right',
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Woonbaby',
        speakerId: MascotId.WOONBABY,
        text: 'Woonbaby can feel how much friend cares about everyone. About us.',
        emotion: 'touched',
        side: 'right',
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Woonbaby',
        speakerId: MascotId.WOONBABY,
        text: 'Friend should come here sometimes. Woonbaby will teach meditation-heart!',
        emotion: 'excited',
        side: 'right',
      },
      {
        type: CutsceneStepType.DIALOGUE,
        speaker: 'Woonbaby',
        speakerId: MascotId.WOONBABY,
        text: 'To feel connected. Even when alone. Okay?',
        emotion: 'hopeful',
        side: 'right',
      },
      // Fade out
      {
        type: CutsceneStepType.FADE,
        direction: 'out',
        duration: 1200,
        color: { r: 255, g: 200, b: 200 }, // Warm pink fade
      },
      // Set heart shrine meditation flag
      {
        type: CutsceneStepType.SET_FLAG,
        flag: HEART_EVENT_FLAGS.WOONBABY_HEART_SHRINE_MEDITATION,
        value: true,
      },
    ],
    rewards: {
      friendship: { [MascotId.WOONBABY]: 3 },
      flags: { [HEART_EVENT_FLAGS.WOONBABY_HEART_SHRINE_MEDITATION]: true },
    },
    skippable: false,
  },
  priority: 10,
};

// =============================================================================
// ALL HEART EVENTS COLLECTION
// =============================================================================

/**
 * All heart events indexed by ID
 */
export const HEART_EVENTS: Record<HeartEventId, HeartEvent> = {
  [HeartEventId.CATBBI_BENEATH_SURFACE]: CATBBI_HEART_EVENT,
  [HeartEventId.DALRING_SECRET_GARDEN]: DALRING_HEART_EVENT,
  [HeartEventId.MYNGMYNG_BEHIND_LAUGHTER]: MYNGMYNG_HEART_EVENT,
  [HeartEventId.HANTATPUNG_CAMERA_SEES]: HANTATPUNG_HEART_EVENT,
  [HeartEventId.SAMHANI_SPACE_BETWEEN]: SAMHANI_HEART_EVENT,
  [HeartEventId.WOONBABY_HEART_CONNECTS]: WOONBABY_HEART_EVENT,
};

/**
 * Get all heart events as array
 */
export function getAllHeartEvents(): HeartEvent[] {
  return Object.values(HEART_EVENTS);
}

/**
 * Get heart event by ID
 */
export function getHeartEvent(eventId: HeartEventId): HeartEvent | undefined {
  return HEART_EVENTS[eventId];
}

/**
 * Get heart events for a specific mascot
 */
export function getHeartEventsForMascot(mascotId: MascotId): HeartEvent[] {
  return Object.values(HEART_EVENTS).filter(
    event => event.conditions.mascotId === mascotId
  );
}

/**
 * Get heart event by mascot and friendship level
 */
export function getHeartEventByLevel(
  mascotId: MascotId,
  friendshipLevel: number
): HeartEvent | undefined {
  return Object.values(HEART_EVENTS).find(
    event =>
      event.conditions.mascotId === mascotId &&
      event.conditions.friendshipLevel === friendshipLevel
  );
}
