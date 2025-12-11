import { MascotId, GiftPreference } from './mascots';

/**
 * Gift response dialogue data
 * Each mascot has unique responses for each gift preference level
 */
export interface GiftResponse {
  text: string;
  emote?: string; // Optional emote/animation key
}

/**
 * All gift responses organized by mascot and preference
 */
export const GIFT_RESPONSES: Record<MascotId, Record<GiftPreference, GiftResponse>> = {
  [MascotId.CATBBI]: {
    [GiftPreference.LOVED]: {
      text: "Oh! This is exactly what I needed. You know me well. *happy*",
      emote: 'love',
    },
    [GiftPreference.LIKED]: {
      text: "Thank you, this is quite thoughtful.",
      emote: 'happy',
    },
    [GiftPreference.NEUTRAL]: {
      text: "Hmm, thank you. I'll find a place for it.",
      emote: 'neutral',
    },
    [GiftPreference.DISLIKED]: {
      text: "I... see. Thank you for thinking of me.",
      emote: 'disappointed',
    },
    [GiftPreference.HATED]: {
      text: "*twitch* I... appreciate the gesture. *forces smile*",
      emote: 'angry',
    },
  },

  [MascotId.DALRING]: {
    [GiftPreference.LOVED]: {
      text: "Is this... for me? *eyes light up* It's perfect! *hugs donut*",
      emote: 'love',
    },
    [GiftPreference.LIKED]: {
      text: "Oh! Um, thank you... this is really nice...",
      emote: 'happy',
    },
    [GiftPreference.NEUTRAL]: {
      text: "Thanks... I'll take care of it.",
      emote: 'neutral',
    },
    [GiftPreference.DISLIKED]: {
      text: "Oh... um... that's... thanks...",
      emote: 'sad',
    },
    [GiftPreference.HATED]: {
      text: "Oh... um... *tries to smile* ...thanks?",
      emote: 'sad',
    },
  },

  [MascotId.MYNGMYNG]: {
    [GiftPreference.LOVED]: {
      text: "DUDE! You remembered! This means so much! *bear hug*",
      emote: 'love',
    },
    [GiftPreference.LIKED]: {
      text: "Hey, nice! Thanks buddy!",
      emote: 'happy',
    },
    [GiftPreference.NEUTRAL]: {
      text: "Oh cool, thanks!",
      emote: 'neutral',
    },
    [GiftPreference.DISLIKED]: {
      text: "Uh... I mean, thanks I guess?",
      emote: 'confused',
    },
    [GiftPreference.HATED]: {
      text: "Uh... okay? You know what, it's the thought that counts... right?",
      emote: 'disappointed',
    },
  },

  [MascotId.HANTATPUNG]: {
    [GiftPreference.LOVED]: {
      text: "*adjusts sunglasses* ...Not bad. Actually, this is perfect. *slight smile*",
      emote: 'love',
    },
    [GiftPreference.LIKED]: {
      text: "Hmm. Acceptable. *takes it coolly*",
      emote: 'happy',
    },
    [GiftPreference.NEUTRAL]: {
      text: "... *nods*",
      emote: 'neutral',
    },
    [GiftPreference.DISLIKED]: {
      text: "... *raises eyebrow*",
      emote: 'disappointed',
    },
    [GiftPreference.HATED]: {
      text: "... *stares* ...Really?",
      emote: 'angry',
    },
  },

  [MascotId.SAMHANI]: {
    [GiftPreference.LOVED]: {
      text: "OOO! VERY SPARKLE! Samhani loves! Best friend! *antennae wiggle*",
      emote: 'love',
    },
    [GiftPreference.LIKED]: {
      text: "Sparkle-good! Samhani happy!",
      emote: 'happy',
    },
    [GiftPreference.NEUTRAL]: {
      text: "*tilts head* Samhani will study this.",
      emote: 'neutral',
    },
    [GiftPreference.DISLIKED]: {
      text: "Hmm... Samhani not sure about this one...",
      emote: 'confused',
    },
    [GiftPreference.HATED]: {
      text: "This is... normal-boring. *antennae droop*",
      emote: 'sad',
    },
  },

  [MascotId.WOONBABY]: {
    [GiftPreference.LOVED]: {
      text: "FOR WOONBABY?! HEART IS SO FULL! *glows* BEST FRIEND!",
      emote: 'love',
    },
    [GiftPreference.LIKED]: {
      text: "Woonbaby's heart says thank you!",
      emote: 'happy',
    },
    [GiftPreference.NEUTRAL]: {
      text: "Thank you, friend! Woonbaby appreciates!",
      emote: 'neutral',
    },
    [GiftPreference.DISLIKED]: {
      text: "Oh... Woonbaby will treasure this anyway...",
      emote: 'sad',
    },
    [GiftPreference.HATED]: {
      text: "Oh... *heart dims slightly* ...Woonbaby still grateful...",
      emote: 'sad',
    },
  },
};

/**
 * Birthday-specific responses (used when giving gift on mascot's birthday)
 */
export const BIRTHDAY_GIFT_RESPONSES: Record<MascotId, GiftResponse> = {
  [MascotId.CATBBI]: {
    text: "You remembered my birthday? ...Thank you. This means more than you know.",
    emote: 'love',
  },
  [MascotId.DALRING]: {
    text: "A birthday gift?! F-for me?! *tears up* This is the best day ever!",
    emote: 'love',
  },
  [MascotId.MYNGMYNG]: {
    text: "BIRTHDAY GIFT! You're the BEST! Let's party!",
    emote: 'love',
  },
  [MascotId.HANTATPUNG]: {
    text: "*removes sunglasses* ...You remembered. *genuine smile* Thank you.",
    emote: 'love',
  },
  [MascotId.SAMHANI]: {
    text: "BIRTHDAY SPARKLE! Samhani's special day gift! Friend is BEST friend!",
    emote: 'love',
  },
  [MascotId.WOONBABY]: {
    text: "BIRTHDAY PRESENT! WOONBABY'S HEART IS EXPLODING WITH JOY! *glows intensely*",
    emote: 'love',
  },
};

/**
 * Response when player has already given a gift today
 */
export const ALREADY_GIFTED_RESPONSES: Record<MascotId, string> = {
  [MascotId.CATBBI]: "You've already given me something today. That's quite enough.",
  [MascotId.DALRING]: "O-oh, you already gave me something... I couldn't take more...",
  [MascotId.MYNGMYNG]: "Whoa, you already hooked me up today! Save some for tomorrow!",
  [MascotId.HANTATPUNG]: "...*shakes head* One per day.",
  [MascotId.SAMHANI]: "Samhani already received sparkle-gift today! Tomorrow, yes?",
  [MascotId.WOONBABY]: "Woonbaby already got a gift! Don't want to be greedy!",
};

/**
 * Get gift response for a mascot based on preference
 */
export function getGiftResponse(mascotId: MascotId, preference: GiftPreference): GiftResponse {
  return GIFT_RESPONSES[mascotId][preference];
}

/**
 * Get birthday gift response
 */
export function getBirthdayGiftResponse(mascotId: MascotId): GiftResponse {
  return BIRTHDAY_GIFT_RESPONSES[mascotId];
}

/**
 * Get already gifted response
 */
export function getAlreadyGiftedResponse(mascotId: MascotId): string {
  return ALREADY_GIFTED_RESPONSES[mascotId];
}
