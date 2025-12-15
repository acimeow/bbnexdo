import { CutsceneStep, CutsceneStepType } from '../systems/CutsceneSystem';
import { MascotId } from './mascots';

/**
 * Ending IDs
 */
export enum EndingId {
  RETURN_TO_DUTY = 'ending_a_return_to_duty',
  STAY_AS_WE_ARE = 'ending_b_stay_as_we_are',
  TRUE_HARMONY = 'ending_c_true_harmony',
}

/**
 * Choice IDs for the final choice
 */
export enum FinalChoiceId {
  RESTORE_POWERS = 'restore_powers',
  STAY_MORTAL = 'stay_mortal',
  TRUE_HARMONY = 'true_harmony',
}

/**
 * Ending data structure
 */
export interface EndingData {
  id: EndingId;
  title: string;
  subtitle: string;
  description: string;
  unlockRequirements: {
    allMascotsLevel?: number;
    fragmentsCollected?: number;
    requiredFlags?: string[];
  };
  steps: CutsceneStep[];
  creditsMusic: string;
  epilogueText: string[];
}

/**
 * Requirements to access the final choice scene
 */
export const FINAL_CHOICE_REQUIREMENTS = {
  allMascotsLevel: 8,
  fragmentsCollected: 12,
  requiredFlags: ['ready_for_ending'],
};

/**
 * True Harmony ending requirements (best ending)
 */
export const TRUE_HARMONY_REQUIREMENTS = {
  allMascotsLevel: 10,
  fragmentsCollected: 12,
};

/**
 * The common start for all endings - THE FINAL CHOICE
 */
export const FINAL_CHOICE_START: CutsceneStep[] = [
  // Scene setting
  { type: CutsceneStepType.FADE, direction: 'out', duration: 1000 },
  { type: CutsceneStepType.WAIT, duration: 500 },
  { type: CutsceneStepType.FADE, direction: 'in', duration: 1500 },

  // Six mascots at the shrine
  {
    type: CutsceneStepType.DIALOGUE,
    speaker: '',
    text: '*The six mascots stand in a circle at the ancient shrine, their forms shimmering with remembered power.*',
  },
  {
    type: CutsceneStepType.DIALOGUE,
    speaker: 'Catbbi',
    speakerId: MascotId.CATBBI,
    text: 'We remember now. All of it.',
    emotion: 'serious',
  },
  {
    type: CutsceneStepType.DIALOGUE,
    speaker: 'Dalring',
    speakerId: MascotId.DALRING,
    text: 'The Guardian Realm... our duties... the protection we provided.',
    emotion: 'thoughtful',
  },
  {
    type: CutsceneStepType.DIALOGUE,
    speaker: 'MyngMyng',
    speakerId: MascotId.MYNGMYNG,
    text: 'We chose to forget. To become mortal. To learn what we were missing.',
    emotion: 'reflective',
  },

  { type: CutsceneStepType.SHAKE_CAMERA, duration: 500, intensity: 0.005 },

  {
    type: CutsceneStepType.DIALOGUE,
    speaker: 'Hantatpung',
    speakerId: MascotId.HANTATPUNG,
    text: 'And now... the Guardian Realm calls. Without our protection, the cosmic balance weakens.',
    emotion: 'concerned',
  },
  {
    type: CutsceneStepType.DIALOGUE,
    speaker: 'Samhani',
    speakerId: MascotId.SAMHANI,
    text: "But we've also learned something precious here... Haven't we?",
    emotion: 'hopeful',
  },
  {
    type: CutsceneStepType.DIALOGUE,
    speaker: 'Woonbaby',
    speakerId: MascotId.WOONBABY,
    text: 'Friendship. True connection. Choosing each other not from duty, but from love.',
    emotion: 'touched',
  },

  // They turn to the player
  {
    type: CutsceneStepType.DIALOGUE,
    speaker: 'Catbbi',
    speakerId: MascotId.CATBBI,
    text: 'You... you helped us remember. You brought us together.',
    emotion: 'grateful',
  },
  {
    type: CutsceneStepType.DIALOGUE,
    speaker: 'All Six',
    text: 'What should we do?',
    emotion: 'questioning',
  },
];

/**
 * ENDING A: Return to Duty
 * The Guardians restore their powers and return to protecting the cosmos,
 * but must leave the mortal world behind.
 */
export const ENDING_A_RETURN_TO_DUTY: EndingData = {
  id: EndingId.RETURN_TO_DUTY,
  title: 'Return to Duty',
  subtitle: 'The Guardians Rise Again',
  description: 'The six Guardians restore their cosmic powers and return to protecting the universe.',
  unlockRequirements: {
    allMascotsLevel: 8,
    fragmentsCollected: 12,
  },
  creditsMusic: 'credits_bittersweet',
  epilogueText: [
    'The six Guardians ascended to the Guardian Realm once more.',
    'Their cosmic duties resumed, protecting the universe from the eternal void.',
    "But in the quiet moments between stars, they remember...",
    "A small world. A kind friend. And the warmth of true connection.",
    "'We will never forget what we learned,' they whisper across the cosmos.",
    "And sometimes, on the clearest nights, you can see six stars that weren't there before.",
    "Watching over you.",
    "Always.",
  ],
  steps: [
    // Player chooses to restore powers
    {
      type: CutsceneStepType.DIALOGUE,
      speaker: 'Player',
      speakerId: 'player',
      text: 'The universe needs you. You should return to your duty.',
    },

    { type: CutsceneStepType.WAIT, duration: 500 },

    {
      type: CutsceneStepType.DIALOGUE,
      speaker: 'Catbbi',
      speakerId: MascotId.CATBBI,
      text: '...You\'re right. We were Guardians first.',
      emotion: 'determined',
    },
    {
      type: CutsceneStepType.DIALOGUE,
      speaker: 'Dalring',
      speakerId: MascotId.DALRING,
      text: 'But leaving this place... leaving you...',
      emotion: 'sad',
    },

    // The transformation begins
    { type: CutsceneStepType.FADE, direction: 'out', duration: 500, color: { r: 255, g: 255, b: 255 } },
    { type: CutsceneStepType.SHAKE_CAMERA, duration: 1000, intensity: 0.01 },
    { type: CutsceneStepType.WAIT, duration: 1000 },
    { type: CutsceneStepType.FADE, direction: 'in', duration: 1000, color: { r: 255, g: 255, b: 255 } },

    {
      type: CutsceneStepType.DIALOGUE,
      speaker: '',
      text: '*The six mascots rise into the air, their forms beginning to glow with ancient power.*',
    },
    {
      type: CutsceneStepType.DIALOGUE,
      speaker: 'MyngMyng',
      speakerId: MascotId.MYNGMYNG,
      text: 'Thank you... for everything.',
      emotion: 'grateful',
    },
    {
      type: CutsceneStepType.DIALOGUE,
      speaker: 'Hantatpung',
      speakerId: MascotId.HANTATPUNG,
      text: 'What we learned here... it will make us better Guardians.',
      emotion: 'wise',
    },
    {
      type: CutsceneStepType.DIALOGUE,
      speaker: 'Samhani',
      speakerId: MascotId.SAMHANI,
      text: 'We\'ll watch over this world. Over you. Always.',
      emotion: 'loving',
    },
    {
      type: CutsceneStepType.DIALOGUE,
      speaker: 'Woonbaby',
      speakerId: MascotId.WOONBABY,
      text: 'Goodbye... dear friend.',
      emotion: 'tearful',
    },

    // Final ascension
    { type: CutsceneStepType.FADE, direction: 'out', duration: 2000, color: { r: 255, g: 215, b: 0 } },
    {
      type: CutsceneStepType.DIALOGUE,
      speaker: 'All Six',
      text: 'We chose duty. But we will always carry our friendship in our hearts.',
    },

    // Set ending flag
    { type: CutsceneStepType.SET_FLAG, flag: 'ending_a_complete', value: true },
    { type: CutsceneStepType.SET_FLAG, flag: 'game_completed', value: true },
  ],
};

/**
 * ENDING B: Stay As We Are
 * The Guardians choose to remain mortal, keeping their friendships
 * but leaving the cosmos unprotected.
 */
export const ENDING_B_STAY_AS_WE_ARE: EndingData = {
  id: EndingId.STAY_AS_WE_ARE,
  title: 'Stay As We Are',
  subtitle: 'Friendship Forever',
  description: 'The six Guardians choose to remain mortal, cherishing their bonds of friendship.',
  unlockRequirements: {
    allMascotsLevel: 8,
    fragmentsCollected: 12,
  },
  creditsMusic: 'credits_happy',
  epilogueText: [
    'The six mascots chose to remain in the mortal world.',
    "Their cosmic powers faded, but their bonds grew stronger.",
    "They continued living in Nexdo, building lives full of joy and connection.",
    "The Guardian Realm fell silent, but the world kept spinning.",
    "And in the center of it all, seven friends who chose each other.",
    "Not from duty. Not from destiny.",
    "But from love.",
    "Sometimes, the greatest power is simply... being there for each other.",
  ],
  steps: [
    // Player chooses to stay mortal
    {
      type: CutsceneStepType.DIALOGUE,
      speaker: 'Player',
      speakerId: 'player',
      text: "You've already given so much. Stay here. Stay with me.",
    },

    { type: CutsceneStepType.WAIT, duration: 500 },

    {
      type: CutsceneStepType.DIALOGUE,
      speaker: 'Woonbaby',
      speakerId: MascotId.WOONBABY,
      text: '...Really? You want us to stay?',
      emotion: 'surprised',
    },
    {
      type: CutsceneStepType.DIALOGUE,
      speaker: 'Samhani',
      speakerId: MascotId.SAMHANI,
      text: 'But the cosmos... the protection...',
      emotion: 'uncertain',
    },
    {
      type: CutsceneStepType.DIALOGUE,
      speaker: 'MyngMyng',
      speakerId: MascotId.MYNGMYNG,
      text: 'Maybe... maybe the universe will find another way.',
      emotion: 'hopeful',
    },

    // The decision
    {
      type: CutsceneStepType.DIALOGUE,
      speaker: 'Catbbi',
      speakerId: MascotId.CATBBI,
      text: 'We spent eons protecting everything... but never truly living.',
      emotion: 'reflective',
    },
    {
      type: CutsceneStepType.DIALOGUE,
      speaker: 'Dalring',
      speakerId: MascotId.DALRING,
      text: "Here, we've grown. We've changed. We've loved.",
      emotion: 'warm',
    },
    {
      type: CutsceneStepType.DIALOGUE,
      speaker: 'Hantatpung',
      speakerId: MascotId.HANTATPUNG,
      text: 'The future is uncertain... but when has it not been?',
      emotion: 'accepting',
    },

    // They gather together
    { type: CutsceneStepType.FADE, direction: 'out', duration: 500, color: { r: 255, g: 182, b: 193 } },
    { type: CutsceneStepType.WAIT, duration: 500 },
    { type: CutsceneStepType.FADE, direction: 'in', duration: 1000, color: { r: 255, g: 182, b: 193 } },

    {
      type: CutsceneStepType.DIALOGUE,
      speaker: '',
      text: '*The shimmer of cosmic power fades from the mascots, but their smiles grow brighter.*',
    },
    {
      type: CutsceneStepType.DIALOGUE,
      speaker: 'All Six',
      text: "We choose to stay. We choose each other. We choose... friendship.",
    },

    // Group hug scene
    {
      type: CutsceneStepType.DIALOGUE,
      speaker: '',
      text: '*The seven of you embrace, a warm glow surrounding you all.*',
    },
    {
      type: CutsceneStepType.DIALOGUE,
      speaker: 'Woonbaby',
      speakerId: MascotId.WOONBABY,
      text: "Let's make every day count!",
      emotion: 'joyful',
    },

    // Set ending flag
    { type: CutsceneStepType.SET_FLAG, flag: 'ending_b_complete', value: true },
    { type: CutsceneStepType.SET_FLAG, flag: 'game_completed', value: true },
  ],
};

/**
 * ENDING C: True Harmony (BEST ENDING)
 * The Guardians discover a way to maintain both their cosmic duties
 * and their mortal connections.
 */
export const ENDING_C_TRUE_HARMONY: EndingData = {
  id: EndingId.TRUE_HARMONY,
  title: 'True Harmony',
  subtitle: 'The Best of Both Worlds',
  description: 'The deepest bonds unlock a new possibility: Guardians who can exist in both realms.',
  unlockRequirements: {
    allMascotsLevel: 10,
    fragmentsCollected: 12,
  },
  creditsMusic: 'credits_triumphant',
  epilogueText: [
    "Something miraculous happened that day.",
    "The bonds you forged with the Guardians created something entirely new.",
    "A bridge between the mortal realm and the cosmic plane.",
    "The six Guardians now exist in both worlds simultaneously.",
    "They protect the cosmos as they always did...",
    "But they also live among us, laughing, loving, being friends.",
    "You changed the very nature of their existence.",
    "Because you showed them that duty and love aren't opposites.",
    "They're two parts of the same whole.",
    "And when you stand at the shrine on quiet evenings...",
    "Six voices whisper across the stars:",
    "'Thank you for teaching us what it means to truly live.'",
    "",
    "THE TRUE ENDING",
  ],
  steps: [
    // The true harmony option appears
    {
      type: CutsceneStepType.DIALOGUE,
      speaker: '',
      text: '*A brilliant rainbow light suddenly pulses from within the circle.*',
    },

    { type: CutsceneStepType.SHAKE_CAMERA, duration: 800, intensity: 0.008 },

    {
      type: CutsceneStepType.DIALOGUE,
      speaker: 'Catbbi',
      speakerId: MascotId.CATBBI,
      text: 'What... what is this?!',
      emotion: 'shocked',
    },
    {
      type: CutsceneStepType.DIALOGUE,
      speaker: 'Hantatpung',
      speakerId: MascotId.HANTATPUNG,
      text: 'I see it now... Your bonds with us... they\'ve created something new.',
      emotion: 'amazed',
    },

    // The revelation
    {
      type: CutsceneStepType.DIALOGUE,
      speaker: 'Dalring',
      speakerId: MascotId.DALRING,
      text: 'We thought it was either-or. Duty or friendship.',
      emotion: 'realizing',
    },
    {
      type: CutsceneStepType.DIALOGUE,
      speaker: 'MyngMyng',
      speakerId: MascotId.MYNGMYNG,
      text: "But true harmony isn't about choosing one over the other!",
      emotion: 'excited',
    },
    {
      type: CutsceneStepType.DIALOGUE,
      speaker: 'Samhani',
      speakerId: MascotId.SAMHANI,
      text: "It's about... integrating both. Being whole.",
      emotion: 'awed',
    },

    // The transformation
    { type: CutsceneStepType.FADE, direction: 'out', duration: 800, color: { r: 255, g: 255, b: 255 } },
    { type: CutsceneStepType.SHAKE_CAMERA, duration: 1500, intensity: 0.015 },
    { type: CutsceneStepType.WAIT, duration: 1500 },
    { type: CutsceneStepType.FADE, direction: 'in', duration: 1500, color: { r: 255, g: 255, b: 255 } },

    {
      type: CutsceneStepType.DIALOGUE,
      speaker: '',
      text: '*The six mascots transform, becoming beings of pure light that somehow still look like your friends.*',
    },
    {
      type: CutsceneStepType.DIALOGUE,
      speaker: 'Woonbaby',
      speakerId: MascotId.WOONBABY,
      text: "We can feel it! The Guardian Realm... and this world... they're both part of us now!",
      emotion: 'ecstatic',
    },

    // The new reality
    {
      type: CutsceneStepType.DIALOGUE,
      speaker: 'Catbbi',
      speakerId: MascotId.CATBBI,
      text: 'We can be Guardians AND friends.',
      emotion: 'joyful',
    },
    {
      type: CutsceneStepType.DIALOGUE,
      speaker: 'Dalring',
      speakerId: MascotId.DALRING,
      text: 'Protect the cosmos AND live here with you.',
      emotion: 'happy',
    },
    {
      type: CutsceneStepType.DIALOGUE,
      speaker: 'MyngMyng',
      speakerId: MascotId.MYNGMYNG,
      text: "This is what we were always meant to be. What we couldn't see before.",
      emotion: 'peaceful',
    },
    {
      type: CutsceneStepType.DIALOGUE,
      speaker: 'Hantatpung',
      speakerId: MascotId.HANTATPUNG,
      text: 'True wisdom comes from living, not just observing.',
      emotion: 'wise',
    },
    {
      type: CutsceneStepType.DIALOGUE,
      speaker: 'Samhani',
      speakerId: MascotId.SAMHANI,
      text: 'And true power comes from connection.',
      emotion: 'serene',
    },
    {
      type: CutsceneStepType.DIALOGUE,
      speaker: 'Woonbaby',
      speakerId: MascotId.WOONBABY,
      text: 'You gave us this gift. YOU showed us the way.',
      emotion: 'grateful',
    },

    // Final scene
    {
      type: CutsceneStepType.DIALOGUE,
      speaker: 'All Six',
      text: 'Thank you... partner. Friend. Family.',
    },

    { type: CutsceneStepType.FADE, direction: 'out', duration: 500, color: { r: 255, g: 215, b: 0 } },
    { type: CutsceneStepType.WAIT, duration: 500 },
    { type: CutsceneStepType.FADE, direction: 'in', duration: 1000 },

    {
      type: CutsceneStepType.DIALOGUE,
      speaker: '',
      text: '*The light settles. Six friends stand before you, mortal and cosmic all at once.*',
    },
    {
      type: CutsceneStepType.DIALOGUE,
      speaker: '',
      text: '*They smile at you - not as ancient Guardians, not just as cute mascots, but as your truest friends.*',
    },
    {
      type: CutsceneStepType.DIALOGUE,
      speaker: 'All Six',
      text: "Let's go home. Together.",
    },

    // Set ending flag
    { type: CutsceneStepType.SET_FLAG, flag: 'ending_c_complete', value: true },
    { type: CutsceneStepType.SET_FLAG, flag: 'true_ending_complete', value: true },
    { type: CutsceneStepType.SET_FLAG, flag: 'game_completed', value: true },
  ],
};

/**
 * All endings mapped by ID
 */
export const ENDINGS: Record<EndingId, EndingData> = {
  [EndingId.RETURN_TO_DUTY]: ENDING_A_RETURN_TO_DUTY,
  [EndingId.STAY_AS_WE_ARE]: ENDING_B_STAY_AS_WE_ARE,
  [EndingId.TRUE_HARMONY]: ENDING_C_TRUE_HARMONY,
};

/**
 * Get ending data by ID
 */
export function getEndingData(endingId: EndingId): EndingData {
  return ENDINGS[endingId];
}

/**
 * Get all ending IDs
 */
export function getAllEndingIds(): EndingId[] {
  return Object.values(EndingId);
}

/**
 * Check if player qualifies for True Harmony ending
 */
export function canUnlockTrueHarmony(allMascotsLevel: number, fragmentsCollected: number): boolean {
  return (
    allMascotsLevel >= TRUE_HARMONY_REQUIREMENTS.allMascotsLevel &&
    fragmentsCollected >= TRUE_HARMONY_REQUIREMENTS.fragmentsCollected
  );
}

/**
 * Check if player can access final choice scene
 */
export function canAccessFinalChoice(
  allMascotsLevel: number,
  fragmentsCollected: number,
  hasFlag: (flag: string) => boolean
): boolean {
  return (
    allMascotsLevel >= FINAL_CHOICE_REQUIREMENTS.allMascotsLevel &&
    fragmentsCollected >= FINAL_CHOICE_REQUIREMENTS.fragmentsCollected &&
    FINAL_CHOICE_REQUIREMENTS.requiredFlags.every(flag => hasFlag(flag))
  );
}

/**
 * Get available choices for the final choice scene
 */
export function getFinalChoices(canAccessTrueHarmony: boolean): Array<{
  id: FinalChoiceId;
  text: string;
  endingId: EndingId;
}> {
  const choices = [
    {
      id: FinalChoiceId.RESTORE_POWERS,
      text: 'The universe needs you. Return to your duty as Guardians.',
      endingId: EndingId.RETURN_TO_DUTY,
    },
    {
      id: FinalChoiceId.STAY_MORTAL,
      text: 'Stay here. Stay with me. Choose friendship over duty.',
      endingId: EndingId.STAY_AS_WE_ARE,
    },
  ];

  if (canAccessTrueHarmony) {
    choices.push({
      id: FinalChoiceId.TRUE_HARMONY,
      text: "Why choose? Let your bonds create something new - True Harmony.",
      endingId: EndingId.TRUE_HARMONY,
    });
  }

  return choices;
}
