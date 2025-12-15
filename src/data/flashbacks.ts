import { MascotId } from './mascots';
import { FragmentId } from './memoryFragments';
import {
  CutsceneStep,
  CutsceneStepType,
  DialogueStep,
  FadeStep,
  WaitStep,
  ShakeCameraStep,
  SetFlagStep,
  ChoiceStep,
} from '../systems/CutsceneSystem';

/**
 * Flashback content types
 */
export enum FlashbackType {
  VISION = 'VISION', // Short mascot memory
  FLASHBACK = 'FLASHBACK', // Full playable sequence
}

/**
 * Flashback definition
 */
export interface Flashback {
  id: string;
  fragmentId: FragmentId;
  title: string;
  type: FlashbackType;
  steps: CutsceneStep[];
  duration?: number; // Estimated duration in ms
  skippable?: boolean;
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

/**
 * Create a choice step
 */
function choice(prompt: string, choices: ChoiceStep['choices']): ChoiceStep {
  return {
    type: CutsceneStepType.CHOICE,
    prompt,
    choices,
  };
}

// =============================================================
// FLASHBACK 8: THE PERFECT HARMONY
// Guardian Council Reveal
// =============================================================

const FLASHBACK_8: Flashback = {
  id: 'flashback_8',
  fragmentId: 8,
  title: 'The Perfect Harmony',
  type: FlashbackType.FLASHBACK,
  skippable: true,
  steps: [
    // Scene 1: The Council Chambers
    fade('out', 500, { r: 255, g: 255, b: 255 }),
    wait(300),
    fade('in', 1000, { r: 255, g: 255, b: 255 }),

    narration('Long ago, in the age before memory...'),
    wait(500),
    narration('Six Guardians watched over the world of Nexdo.'),
    wait(500),
    narration('Each was bound to an element of the world...'),
    wait(500),
    narration('Together, they maintained the balance of all things.'),

    // Guardian introductions
    fade('out', 300),
    wait(200),
    fade('in', 500),

    dialogue(
      'Catbbi',
      '*purrs softly* The warmth of hearth and home flows through me.',
      MascotId.CATBBI,
      'peaceful'
    ),
    narration('Catbbi, Guardian of Warmth and Comfort.'),

    dialogue(
      'Dalring',
      '*adjusts spectacles* Knowledge is the foundation of wisdom.',
      MascotId.DALRING,
      'thoughtful'
    ),
    narration('Dalring, Guardian of Knowledge and Truth.'),

    dialogue(
      'Myngmyng',
      '*spins joyfully* Every day is a gift to celebrate!',
      MascotId.MYNGMYNG,
      'happy'
    ),
    narration('Myngmyng, Guardian of Joy and Celebration.'),

    dialogue(
      'Hantatpung',
      '*flexes* The wild places call to those brave enough to answer.',
      MascotId.HANTATPUNG,
      'confident'
    ),
    narration('Hantatpung, Guardian of Adventure and Courage.'),

    dialogue(
      'Samhani',
      '*giggles* Dreams are the seeds of tomorrow...',
      MascotId.SAMHANI,
      'dreamy'
    ),
    narration('Samhani, Guardian of Dreams and Wonder.'),

    dialogue(
      'Woonbaby',
      '*nods solemnly* In stillness, we find our strength.',
      MascotId.WOONBABY,
      'calm'
    ),
    narration('Woonbaby, Guardian of Peace and Serenity.'),

    // The Council in session
    fade('out', 300),
    wait(200),
    fade('in', 500),

    narration('The six gathered in the Crystal Council...'),
    narration('Their powers united, the world flourished in perfect harmony.'),

    dialogue('Catbbi', 'The villages prosper. Families gather by warm fires.', MascotId.CATBBI),
    dialogue('Dalring', 'The great libraries overflow with wisdom.', MascotId.DALRING),
    dialogue('Myngmyng', 'Festivals light up every corner of the land!', MascotId.MYNGMYNG),
    dialogue('Hantatpung', 'The wild places teem with life and wonder.', MascotId.HANTATPUNG),
    dialogue('Samhani', 'Children dream beautiful dreams...', MascotId.SAMHANI),
    dialogue('Woonbaby', 'And peace reigns in every heart.', MascotId.WOONBABY),

    // Foreshadowing
    wait(500),
    narration('But even in perfection, shadows waited...'),
    narration('For nothing lasts forever.'),

    fade('out', 1000, { r: 0, g: 0, b: 0 }),
    wait(500),

    setFlag('flashback_8_viewed', true),
  ],
};

// =============================================================
// FLASHBACK 11: THE FRACTURE
// World Shattering, Mascots Choose to Save
// =============================================================

const FLASHBACK_11: Flashback = {
  id: 'flashback_11',
  fragmentId: 11,
  title: 'The Fracture',
  type: FlashbackType.FLASHBACK,
  skippable: true,
  steps: [
    // Scene 1: The darkness arrives
    fade('out', 500, { r: 0, g: 0, b: 0 }),
    wait(300),
    fade('in', 800),

    narration('The darkness came without warning.'),
    shake(500, 0.005),
    narration('From the void between worlds, it crept...'),
    shake(800, 0.01),
    narration('Consuming everything it touched.'),

    // The world begins to fracture
    fade('out', 200, { r: 50, g: 0, b: 50 }),
    fade('in', 400, { r: 50, g: 0, b: 50 }),

    dialogue('Dalring', 'The ancient texts warned of this... the Unmaking!', MascotId.DALRING, 'alarmed'),
    dialogue('Catbbi', 'The villages... the families... we must protect them!', MascotId.CATBBI, 'worried'),
    shake(1000, 0.015),
    dialogue('Myngmyng', 'The festivals have gone dark... No one is celebrating...', MascotId.MYNGMYNG, 'sad'),

    narration('Reality itself began to tear apart.'),
    shake(1500, 0.02),

    dialogue('Hantatpung', 'We fight! We cannot let this darkness win!', MascotId.HANTATPUNG, 'determined'),
    dialogue('Woonbaby', 'Even I cannot find peace in this chaos...', MascotId.WOONBABY, 'troubled'),
    dialogue('Samhani', 'The dreams... they\'re becoming nightmares...', MascotId.SAMHANI, 'scared'),

    // The decision
    fade('out', 300),
    wait(200),
    fade('in', 500),

    narration('The Guardians gathered one final time.'),
    dialogue('Dalring', 'There is only one way to stop the Unmaking.', MascotId.DALRING, 'serious'),
    dialogue('Dalring', 'We must use our combined essence to seal the fractures.', MascotId.DALRING),
    dialogue('Catbbi', 'But that would mean...', MascotId.CATBBI, 'worried'),
    dialogue('Dalring', 'Yes. We would lose our divine forms. Our memories. Our powers.', MascotId.DALRING),

    wait(500),

    dialogue('Hantatpung', '*steps forward* I\'ll do it. For the world.', MascotId.HANTATPUNG, 'determined'),
    dialogue('Myngmyng', 'If it means people can celebrate again... me too!', MascotId.MYNGMYNG, 'brave'),
    dialogue('Samhani', 'For the children\'s dreams...', MascotId.SAMHANI, 'resolved'),
    dialogue('Woonbaby', 'For lasting peace.', MascotId.WOONBABY, 'calm'),
    dialogue('Catbbi', 'For warm homes and loving families.', MascotId.CATBBI, 'loving'),
    dialogue('Dalring', 'Then let us begin. Together, as we have always been.', MascotId.DALRING, 'proud'),

    // The sacrifice
    fade('out', 500, { r: 255, g: 255, b: 255 }),
    shake(2000, 0.03),
    wait(1000),

    narration('The Guardians released their power into the world...'),
    narration('Sealing the fractures with their very essence.'),
    narration('The darkness was pushed back...'),
    narration('But at a terrible cost.'),

    fade('in', 1000),

    narration('When the light faded, six small creatures remained...'),
    narration('No longer Guardians. No longer divine.'),
    narration('Just simple beings, with no memory of what they once were.'),

    wait(500),

    narration('But deep within them, the Guardian spark still flickered...'),
    narration('Waiting for someone to help them remember.'),

    fade('out', 1500, { r: 0, g: 0, b: 0 }),
    wait(500),

    setFlag('flashback_11_viewed', true),
    setFlag('guardian_sacrifice_known', true),
  ],
};

// =============================================================
// FLASHBACK 12: THE CHOICE
// Final Ending Sequence with Player Choice
// =============================================================

const FLASHBACK_12: Flashback = {
  id: 'flashback_12',
  fragmentId: 12,
  title: 'The Choice',
  type: FlashbackType.FLASHBACK,
  skippable: false, // Final flashback cannot be skipped
  steps: [
    // Scene 1: The awakening
    fade('out', 500, { r: 255, g: 255, b: 255 }),
    wait(500),
    fade('in', 1000, { r: 255, g: 255, b: 255 }),

    narration('You have gathered all the memory fragments.'),
    narration('The truth is now fully restored.'),

    wait(500),

    narration('The mascots stand before you, their Guardian forms shimmering...'),
    narration('They remember everything now.'),

    // Each Guardian speaks
    dialogue('Catbbi', '*tears in eyes* We remember... who we truly are.', MascotId.CATBBI, 'emotional'),
    dialogue('Dalring', 'The memories... they\'ve returned. All of them.', MascotId.DALRING, 'amazed'),
    dialogue('Myngmyng', 'We were Guardians! We saved the world!', MascotId.MYNGMYNG, 'excited'),
    dialogue('Hantatpung', 'And you... you helped us remember.', MascotId.HANTATPUNG, 'grateful'),
    dialogue('Samhani', 'The dreams showed me this day would come...', MascotId.SAMHANI, 'knowing'),
    dialogue('Woonbaby', 'There is a choice before us now.', MascotId.WOONBABY, 'serious'),

    // The revelation
    fade('out', 300),
    wait(200),
    fade('in', 500),

    dialogue('Dalring', 'With all fragments gathered, we can reclaim our full power.', MascotId.DALRING),
    dialogue('Dalring', 'We could become true Guardians once more.', MascotId.DALRING),
    dialogue('Catbbi', 'But... if we do that...', MascotId.CATBBI, 'worried'),
    dialogue('Woonbaby', 'We would have to leave this world behind.', MascotId.WOONBABY),
    dialogue('Woonbaby', 'Guardians cannot walk among mortals.', MascotId.WOONBABY),

    wait(500),

    dialogue('Myngmyng', 'No more festivals with everyone? No more cake?!', MascotId.MYNGMYNG, 'sad'),
    dialogue('Hantatpung', 'No more adventures in the jungle...', MascotId.HANTATPUNG, 'thoughtful'),
    dialogue('Samhani', 'No more playing with the children...', MascotId.SAMHANI, 'wistful'),
    dialogue('Catbbi', 'No more warm evenings by the fire...', MascotId.CATBBI, 'tearful'),

    // The choice
    wait(500),

    dialogue('Dalring', 'The choice is not ours alone to make.', MascotId.DALRING),
    dialogue('Dalring', 'You brought us here, dear friend.', MascotId.DALRING, 'warm'),
    dialogue('Dalring', 'What would you have us do?', MascotId.DALRING),

    // Player choice
    choice('What should the Guardians do?', [
      {
        id: 'restore_guardians',
        text: 'Restore your Guardian forms - the world needs protectors',
        nextStepId: 'guardian_ending',
        consequence: {
          flags: {
            ending_choice: 'guardian',
            guardians_restored: true,
          },
        },
      },
      {
        id: 'stay_mortal',
        text: 'Stay as you are - your friends need you here',
        nextStepId: 'mortal_ending',
        consequence: {
          flags: {
            ending_choice: 'mortal',
            guardians_stayed: true,
          },
        },
      },
    ]),

    // Guardian Ending Branch
    {
      type: CutsceneStepType.DIALOGUE,
      speaker: '',
      text: '* GUARDIAN ENDING *',
      id: 'guardian_ending',
    } as DialogueStep & { id: string },

    fade('out', 500, { r: 255, g: 255, b: 255 }),
    shake(1500, 0.02),
    wait(1000),
    fade('in', 1000, { r: 255, g: 255, b: 255 }),

    narration('Light engulfs the six mascots...'),
    narration('Their forms grow, shimmer, transform...'),

    dialogue('Catbbi', 'Thank you... for everything.', MascotId.CATBBI, 'grateful'),
    dialogue('Dalring', 'We will watch over this world. Always.', MascotId.DALRING, 'noble'),
    dialogue('Myngmyng', 'We\'ll make sure everyone can celebrate! Forever!', MascotId.MYNGMYNG, 'joyful'),
    dialogue('Hantatpung', 'The wild places will always be protected.', MascotId.HANTATPUNG, 'proud'),
    dialogue('Samhani', 'Sweet dreams will come to all children...', MascotId.SAMHANI, 'loving'),
    dialogue('Woonbaby', 'And peace shall reign eternal.', MascotId.WOONBABY, 'serene'),

    narration('The Guardians ascend, their divine forms restored.'),
    narration('They become one with the world itself...'),
    narration('Invisible, but ever-present. Protecting. Guiding.'),

    wait(500),

    narration('And though you can no longer see them...'),
    narration('When you feel warmth on a cold day...'),
    narration('When knowledge comes in a moment of need...'),
    narration('When joy fills your heart unexpectedly...'),
    narration('When courage rises in the face of fear...'),
    narration('When dreams bring comfort...'),
    narration('When peace settles over your soul...'),
    narration('You will know the Guardians are with you.'),

    fade('out', 2000, { r: 255, g: 255, b: 255 }),
    wait(500),

    narration('THE END'),
    wait(1000),
    narration('Thank you for playing bbnexdo Chronicles.'),

    setFlag('game_completed', true),
    setFlag('guardian_ending_achieved', true),

    {
      type: CutsceneStepType.DIALOGUE,
      speaker: '',
      text: '',
      id: 'ending_complete',
    } as DialogueStep & { id: string },

    // Mortal Ending Branch
    {
      type: CutsceneStepType.DIALOGUE,
      speaker: '',
      text: '* MORTAL ENDING *',
      id: 'mortal_ending',
    } as DialogueStep & { id: string },

    wait(300),

    dialogue('Catbbi', '*relieved sigh* You want us to stay?', MascotId.CATBBI, 'hopeful'),
    dialogue('Myngmyng', 'REALLY?! We can keep having parties together?!', MascotId.MYNGMYNG, 'overjoyed'),
    dialogue('Hantatpung', '*grins* I was hoping you\'d say that.', MascotId.HANTATPUNG, 'happy'),
    dialogue('Samhani', '*hugs* Thank you, thank you, thank you!', MascotId.SAMHANI, 'ecstatic'),
    dialogue('Woonbaby', '*small smile* This brings me great peace.', MascotId.WOONBABY, 'content'),
    dialogue('Dalring', 'Then we shall remain. Not as Guardians...', MascotId.DALRING, 'wise'),
    dialogue('Dalring', 'But as friends. As family.', MascotId.DALRING, 'warm'),

    fade('out', 300, { r: 255, g: 200, b: 150 }),
    wait(200),
    fade('in', 500, { r: 255, g: 200, b: 150 }),

    narration('The fragments\' power fades gently into the earth...'),
    narration('The divine essence becoming part of the world itself.'),
    narration('The land grows a little more vibrant.'),
    narration('The air a little more sweet.'),

    dialogue('Catbbi', 'The village feels warmer somehow.', MascotId.CATBBI, 'peaceful'),
    dialogue('Dalring', 'Our essence has blessed this land.', MascotId.DALRING, 'thoughtful'),
    dialogue('Dalring', 'We may not be Guardians, but our love remains.', MascotId.DALRING),

    wait(500),

    dialogue('Myngmyng', 'So... what do we do now?', MascotId.MYNGMYNG, 'curious'),
    dialogue('Hantatpung', '*laughs* Whatever we want! That\'s the beauty of it!', MascotId.HANTATPUNG),
    dialogue('Samhani', 'I want to play games... and take naps... and eat snacks!', MascotId.SAMHANI),
    dialogue('Woonbaby', 'And simply... be together.', MascotId.WOONBABY),
    dialogue('Catbbi', '*nuzzles close* That sounds perfect.', MascotId.CATBBI),

    narration('And so the six mascots remained in the mortal world...'),
    narration('No longer Guardians, but something perhaps more precious.'),
    narration('True friends. A family.'),
    narration('Living, laughing, loving together.'),

    wait(500),

    narration('The world didn\'t need distant protectors.'),
    narration('It needed hearts that cared.'),
    narration('And in that village, in that life...'),
    narration('Everyone found exactly what they needed.'),

    fade('out', 2000, { r: 255, g: 220, b: 180 }),
    wait(500),

    narration('THE END'),
    wait(1000),
    narration('Thank you for playing bbnexdo Chronicles.'),

    setFlag('game_completed', true),
    setFlag('mortal_ending_achieved', true),
  ],
};

// =============================================================
// FLASHBACK REGISTRY
// =============================================================

/**
 * All flashbacks indexed by fragment ID
 */
export const FLASHBACKS: Record<number, Flashback> = {
  8: FLASHBACK_8,
  11: FLASHBACK_11,
  12: FLASHBACK_12,
};

/**
 * Get flashback data for a fragment
 */
export function getFlashback(fragmentId: FragmentId): Flashback | undefined {
  return FLASHBACKS[fragmentId];
}

/**
 * Check if a fragment has a full flashback sequence
 */
export function hasFlashback(fragmentId: FragmentId): boolean {
  return fragmentId in FLASHBACKS;
}

/**
 * Get all flashback IDs
 */
export function getAllFlashbackIds(): FragmentId[] {
  return Object.keys(FLASHBACKS).map(Number) as FragmentId[];
}

/**
 * Get flashback by ID string
 */
export function getFlashbackById(flashbackId: string): Flashback | undefined {
  return Object.values(FLASHBACKS).find((f) => f.id === flashbackId);
}
