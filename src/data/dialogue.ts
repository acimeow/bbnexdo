import { MascotId } from './mascots';
import { MapId } from './maps';
import { StoryStage } from './storyEvents';

// Re-export MascotId for convenience
export { MascotId };

/**
 * Dialogue system data structures
 */

export interface DialogueLine {
  speaker: string; // Mascot name or 'Player'
  text: string;
  portrait?: string; // Portrait key for this line
}

export interface DialogueChoice {
  text: string; // Choice button text
  nextDialogueId?: string; // Next dialogue to show (null = end)
  requiredFriendship?: number; // Only show if friendship >= this
}

export interface DialogueConditions {
  friendship?: { min?: number; max?: number };
  timeOfDay?: ('morning' | 'afternoon' | 'evening' | 'night')[];
  location?: MapId[];
  flag?: string; // Story flag requirement
  flags?: string[]; // Multiple flags required (all must be true)
  isFirstMeeting?: boolean;
  storyStage?: { min?: StoryStage; max?: StoryStage }; // Story stage requirement
}

export interface Dialogue {
  id: string;
  mascotId: MascotId;
  lines: DialogueLine[];
  choices?: DialogueChoice[];
  conditions?: DialogueConditions;
  priority?: number; // Higher = checked first (default 0)
  setFlag?: string; // Story flag to set after viewing
}

/**
 * Time of day categories
 */
export function getTimeOfDay(hour: number): 'morning' | 'afternoon' | 'evening' | 'night' {
  if (hour >= 6 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 18) return 'afternoon';
  if (hour >= 18 && hour < 22) return 'evening';
  return 'night';
}

/**
 * CATBBI DIALOGUES - Guardian of Order
 * Personality: Formal, caring, occasionally stern
 */
const CATBBI_DIALOGUES: Dialogue[] = [
  // First meeting
  {
    id: 'catbbi_first_meeting',
    mascotId: MascotId.CATBBI,
    conditions: { isFirstMeeting: true },
    priority: 100,
    setFlag: 'met_catbbi',
    lines: [
      { speaker: 'Catbbi', text: 'Good day. I am Catbbi, Guardian of Order.' },
      { speaker: 'Catbbi', text: 'I maintain the balance and structure of our community.' },
      { speaker: 'Catbbi', text: 'Please ensure you follow proper protocols. This village thrives on organization.' },
      { speaker: 'Catbbi', text: 'Should you need guidance, you may approach me during my office hours.' },
    ],
  },

  // Low friendship (1-3) - Random lines
  {
    id: 'catbbi_low_1',
    mascotId: MascotId.CATBBI,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Catbbi', text: 'Please maintain proper spacing when speaking to me. Personal boundaries are important.' },
    ],
  },
  {
    id: 'catbbi_low_2',
    mascotId: MascotId.CATBBI,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Catbbi', text: 'Have you checked the community bulletin board? All important notices are posted there.' },
    ],
  },
  {
    id: 'catbbi_low_3',
    mascotId: MascotId.CATBBI,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Catbbi', text: 'I observe you have been... somewhat disorganized in your farm layout.' },
      { speaker: 'Catbbi', text: 'Proper planning prevents poor performance. Consider restructuring.' },
    ],
  },
  {
    id: 'catbbi_low_4',
    mascotId: MascotId.CATBBI,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Catbbi', text: 'Punctuality is a virtue. I trust you are managing your time effectively?' },
    ],
  },
  {
    id: 'catbbi_low_5',
    mascotId: MascotId.CATBBI,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Catbbi', text: 'The village operates on a strict schedule. Please do not disrupt established routines.' },
    ],
  },
  {
    id: 'catbbi_low_6',
    mascotId: MascotId.CATBBI,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Catbbi', text: 'I do not engage in small talk. State your business or excuse yourself.' },
    ],
  },
  {
    id: 'catbbi_low_7',
    mascotId: MascotId.CATBBI,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Catbbi', text: 'Hmm. Your work ethic shows... potential. Continue your efforts.' },
    ],
  },
  {
    id: 'catbbi_low_8',
    mascotId: MascotId.CATBBI,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Catbbi', text: 'I must return to my duties. This community requires constant attention.' },
    ],
  },
  {
    id: 'catbbi_low_9',
    mascotId: MascotId.CATBBI,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Catbbi', text: 'Rules exist for a reason. I expect you to respect them.' },
    ],
  },
  {
    id: 'catbbi_low_10',
    mascotId: MascotId.CATBBI,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Catbbi', text: 'If everyone did things properly, my job would be much easier. Unfortunately...' },
    ],
  },

  // Medium friendship (4-6)
  {
    id: 'catbbi_med_1',
    mascotId: MascotId.CATBBI,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Catbbi', text: 'You have been showing commendable improvement in your organization.' },
      { speaker: 'Catbbi', text: 'I... appreciate your efforts. Keep it up.' },
    ],
  },
  {
    id: 'catbbi_med_2',
    mascotId: MascotId.CATBBI,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Catbbi', text: 'Between you and me, sometimes I wish others would follow the rules as well as you do.' },
    ],
  },
  {
    id: 'catbbi_med_3',
    mascotId: MascotId.CATBBI,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Catbbi', text: 'I noticed your farm is looking quite structured. This pleases me.' },
      { speaker: 'Catbbi', text: 'Perhaps you understand the value of order after all.' },
    ],
  },
  {
    id: 'catbbi_med_4',
    mascotId: MascotId.CATBBI,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Catbbi', text: 'You may call me Catbbi, if you wish. No need for formalities... at this point.' },
    ],
  },
  {
    id: 'catbbi_med_5',
    mascotId: MascotId.CATBBI,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Catbbi', text: 'I find your presence... less disruptive than others. You may visit more often.' },
    ],
  },
  {
    id: 'catbbi_med_6',
    mascotId: MascotId.CATBBI,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Catbbi', text: 'The cafe makes excellent tea. I go there at precisely 8 AM every day.' },
      { speaker: 'Catbbi', text: 'Consistency is important, you see.' },
    ],
  },
  {
    id: 'catbbi_med_7',
    mascotId: MascotId.CATBBI,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Catbbi', text: 'I must confess, managing this community can be... exhausting at times.' },
      { speaker: 'Catbbi', text: 'But someone must ensure everything runs smoothly.' },
    ],
  },
  {
    id: 'catbbi_med_8',
    mascotId: MascotId.CATBBI,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Catbbi', text: 'You are developing into a responsible member of our community. Well done.' },
    ],
  },
  {
    id: 'catbbi_med_9',
    mascotId: MascotId.CATBBI,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Catbbi', text: 'I have been observing your interactions with others. You conduct yourself well.' },
    ],
  },
  {
    id: 'catbbi_med_10',
    mascotId: MascotId.CATBBI,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Catbbi', text: 'Perhaps later we could discuss community planning together. Your input may be valuable.' },
    ],
  },

  // High friendship (7-10)
  {
    id: 'catbbi_high_1',
    mascotId: MascotId.CATBBI,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Catbbi', text: 'I must admit, I look forward to your visits now.' },
      { speaker: 'Catbbi', text: 'You have become... a dear friend. Do not tell the others I said that.' },
    ],
  },
  {
    id: 'catbbi_high_2',
    mascotId: MascotId.CATBBI,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Catbbi', text: 'Between us, I do not actually enjoy being stern all the time.' },
      { speaker: 'Catbbi', text: 'But someone must maintain order. It is a burden I bear willingly.' },
    ],
  },
  {
    id: 'catbbi_high_3',
    mascotId: MascotId.CATBBI,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Catbbi', text: 'You know, when I first arrived here, I was quite lonely.' },
      { speaker: 'Catbbi', text: 'Thank you for seeing past my formality. Your friendship means more than you know.' },
    ],
  },
  {
    id: 'catbbi_high_4',
    mascotId: MascotId.CATBBI,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Catbbi', text: 'I have a confession: I sometimes rearrange my desk when I am stressed.' },
      { speaker: 'Catbbi', text: 'Organization calms me. Odd, is it not?' },
    ],
  },
  {
    id: 'catbbi_high_5',
    mascotId: MascotId.CATBBI,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Catbbi', text: 'I trust you completely now. If you ever need help, come to me immediately.' },
    ],
  },
  {
    id: 'catbbi_high_6',
    mascotId: MascotId.CATBBI,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Catbbi', text: 'My ears perk up when I hear your footsteps approaching. Is that strange?' },
    ],
  },
  {
    id: 'catbbi_high_7',
    mascotId: MascotId.CATBBI,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Catbbi', text: 'Perhaps tomorrow we could take tea together? As friends, not as... formalities.' },
    ],
  },
  {
    id: 'catbbi_high_8',
    mascotId: MascotId.CATBBI,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Catbbi', text: 'You have taught me that order and warmth can coexist. Thank you.' },
    ],
  },
  {
    id: 'catbbi_high_9',
    mascotId: MascotId.CATBBI,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Catbbi', text: 'I may be formal with others, but with you... I can simply be myself.' },
    ],
  },
  {
    id: 'catbbi_high_10',
    mascotId: MascotId.CATBBI,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Catbbi', text: 'In all my years maintaining order, I never thought I would find such a dear companion.' },
      { speaker: 'Catbbi', text: 'You are special to me.' },
    ],
  },

  // Location-specific: Nexdo City
  {
    id: 'catbbi_nexdo_1',
    mascotId: MascotId.CATBBI,
    conditions: { location: [MapId.NEXDO_CITY] },
    lines: [
      { speaker: 'Catbbi', text: 'Nexdo City is quite well-organized. I appreciate the urban planning here.' },
    ],
  },
  {
    id: 'catbbi_nexdo_2',
    mascotId: MascotId.CATBBI,
    conditions: { location: [MapId.NEXDO_CITY] },
    lines: [
      { speaker: 'Catbbi', text: 'The city operates like clockwork. Everyone knows their role and performs it well.' },
    ],
  },
  {
    id: 'catbbi_nexdo_3',
    mascotId: MascotId.CATBBI,
    conditions: { location: [MapId.NEXDO_CITY], friendship: { min: 4 } },
    lines: [
      { speaker: 'Catbbi', text: 'I live here in the city. My office is always tidy, of course.' },
    ],
  },
  {
    id: 'catbbi_nexdo_4',
    mascotId: MascotId.CATBBI,
    conditions: { location: [MapId.NEXDO_CITY] },
    lines: [
      { speaker: 'Catbbi', text: 'The cafe on this street serves tea at exactly the right temperature. Remarkable.' },
    ],
  },
  {
    id: 'catbbi_nexdo_5',
    mascotId: MascotId.CATBBI,
    conditions: { location: [MapId.NEXDO_CITY], friendship: { min: 7 } },
    lines: [
      { speaker: 'Catbbi', text: 'Would you like to see my office? I keep it immaculate. You would appreciate it.' },
    ],
  },

  // Location-specific: Village
  {
    id: 'catbbi_village_1',
    mascotId: MascotId.CATBBI,
    conditions: { location: [MapId.VILLAGE] },
    lines: [
      { speaker: 'Catbbi', text: 'The village could benefit from better organization. I have submitted several proposals.' },
    ],
  },
  {
    id: 'catbbi_village_2',
    mascotId: MascotId.CATBBI,
    conditions: { location: [MapId.VILLAGE] },
    lines: [
      { speaker: 'Catbbi', text: 'I visit the community center regularly to ensure events run smoothly.' },
    ],
  },
  {
    id: 'catbbi_village_3',
    mascotId: MascotId.CATBBI,
    conditions: { location: [MapId.VILLAGE], friendship: { min: 4 } },
    lines: [
      { speaker: 'Catbbi', text: 'The villagers are warm-hearted, even if they are... somewhat disorganized.' },
    ],
  },
  {
    id: 'catbbi_village_4',
    mascotId: MascotId.CATBBI,
    conditions: { location: [MapId.VILLAGE] },
    lines: [
      { speaker: 'Catbbi', text: 'I come here to check on community projects. Structure is needed everywhere.' },
    ],
  },
  {
    id: 'catbbi_village_5',
    mascotId: MascotId.CATBBI,
    conditions: { location: [MapId.VILLAGE], friendship: { min: 7 } },
    lines: [
      { speaker: 'Catbbi', text: 'Despite the chaos, this village has charm. I have grown fond of it.' },
    ],
  },

  // Time-specific: Morning
  {
    id: 'catbbi_morning_1',
    mascotId: MascotId.CATBBI,
    conditions: { timeOfDay: ['morning'] },
    lines: [
      { speaker: 'Catbbi', text: 'Good morning. I have already completed my morning routine.' },
    ],
  },
  {
    id: 'catbbi_morning_2',
    mascotId: MascotId.CATBBI,
    conditions: { timeOfDay: ['morning'], friendship: { min: 5 } },
    lines: [
      { speaker: 'Catbbi', text: 'Morning is my favorite time. Everything is fresh and orderly.' },
    ],
  },

  // Time-specific: Afternoon
  {
    id: 'catbbi_afternoon_1',
    mascotId: MascotId.CATBBI,
    conditions: { timeOfDay: ['afternoon'] },
    lines: [
      { speaker: 'Catbbi', text: 'Good afternoon. I trust your day is proceeding as planned?' },
    ],
  },
  {
    id: 'catbbi_afternoon_2',
    mascotId: MascotId.CATBBI,
    conditions: { timeOfDay: ['afternoon'] },
    lines: [
      { speaker: 'Catbbi', text: 'This is typically when I handle administrative tasks.' },
    ],
  },

  // Time-specific: Evening
  {
    id: 'catbbi_evening_1',
    mascotId: MascotId.CATBBI,
    conditions: { timeOfDay: ['evening'] },
    lines: [
      { speaker: 'Catbbi', text: 'Good evening. I will be concluding my duties soon.' },
    ],
  },
  {
    id: 'catbbi_evening_2',
    mascotId: MascotId.CATBBI,
    conditions: { timeOfDay: ['evening'], friendship: { min: 6 } },
    lines: [
      { speaker: 'Catbbi', text: 'Evenings are pleasant. The day\'s tasks are complete, and I can finally relax.' },
    ],
  },

  // Time-specific: Night
  {
    id: 'catbbi_night_1',
    mascotId: MascotId.CATBBI,
    conditions: { timeOfDay: ['night'] },
    lines: [
      { speaker: 'Catbbi', text: 'It is quite late. I should be retiring soon. Was there something urgent?' },
    ],
  },
  {
    id: 'catbbi_night_2',
    mascotId: MascotId.CATBBI,
    conditions: { timeOfDay: ['night'], friendship: { min: 7 } },
    lines: [
      { speaker: 'Catbbi', text: 'Up late as well? We could keep each other company for a moment.' },
    ],
  },
];

/**
 * DALRING DIALOGUES - Guardian of Growth
 * Personality: Shy, uses "um..." and "...", loves donuts
 */
const DALRING_DIALOGUES: Dialogue[] = [
  // First meeting
  {
    id: 'dalring_first_meeting',
    mascotId: MascotId.DALRING,
    conditions: { isFirstMeeting: true },
    priority: 100,
    setFlag: 'met_dalring',
    lines: [
      { speaker: 'Dalring', text: 'Oh! Um... hello there...' },
      { speaker: 'Dalring', text: 'I\'m Dalring... Guardian of Growth...' },
      { speaker: 'Dalring', text: 'I... I tend to the gardens here... if you ever need help with plants...' },
      { speaker: 'Dalring', text: '...I should go now. Nice to meet you...' },
    ],
  },

  // Low friendship (1-3)
  {
    id: 'dalring_low_1',
    mascotId: MascotId.DALRING,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Dalring', text: 'Um... hi...' },
    ],
  },
  {
    id: 'dalring_low_2',
    mascotId: MascotId.DALRING,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Dalring', text: '...' },
      { speaker: 'Dalring', text: 'Sorry, I\'m not good at... talking...' },
    ],
  },
  {
    id: 'dalring_low_3',
    mascotId: MascotId.DALRING,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Dalring', text: 'The plants are... doing well today...' },
    ],
  },
  {
    id: 'dalring_low_4',
    mascotId: MascotId.DALRING,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Dalring', text: 'Um... did you need something...?' },
    ],
  },
  {
    id: 'dalring_low_5',
    mascotId: MascotId.DALRING,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Dalring', text: 'I prefer... quiet places...' },
      { speaker: 'Dalring', text: 'Too many people make me nervous...' },
    ],
  },
  {
    id: 'dalring_low_6',
    mascotId: MascotId.DALRING,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Dalring', text: '...I should get back to work...' },
    ],
  },
  {
    id: 'dalring_low_7',
    mascotId: MascotId.DALRING,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Dalring', text: 'The bakery makes... really good donuts...' },
      { speaker: 'Dalring', text: 'Um, not that I go there often or anything...' },
    ],
  },
  {
    id: 'dalring_low_8',
    mascotId: MascotId.DALRING,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Dalring', text: '...' },
    ],
  },
  {
    id: 'dalring_low_9',
    mascotId: MascotId.DALRING,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Dalring', text: 'Your farm is... um... nice...' },
    ],
  },
  {
    id: 'dalring_low_10',
    mascotId: MascotId.DALRING,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Dalring', text: 'S-sorry... I need to go...' },
    ],
  },

  // Medium friendship (4-6)
  {
    id: 'dalring_med_1',
    mascotId: MascotId.DALRING,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Dalring', text: 'Oh, it\'s you! Um... I mean... hi...' },
      { speaker: 'Dalring', text: 'I don\'t mind when you visit...' },
    ],
  },
  {
    id: 'dalring_med_2',
    mascotId: MascotId.DALRING,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Dalring', text: 'I was thinking... maybe you\'d like to see my garden sometime...?' },
      { speaker: 'Dalring', text: 'Only if you want to, of course!' },
    ],
  },
  {
    id: 'dalring_med_3',
    mascotId: MascotId.DALRING,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Dalring', text: 'You\'re... actually pretty easy to talk to...' },
      { speaker: 'Dalring', text: 'Not like the others who make me feel... nervous...' },
    ],
  },
  {
    id: 'dalring_med_4',
    mascotId: MascotId.DALRING,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Dalring', text: 'I get donuts from the bakery every morning...' },
      { speaker: 'Dalring', text: 'The baker is nice... she doesn\'t talk too much...' },
    ],
  },
  {
    id: 'dalring_med_5',
    mascotId: MascotId.DALRING,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Dalring', text: 'Fishing is relaxing... just me and the water...' },
      { speaker: 'Dalring', text: 'Want to come fishing with me sometime...?' },
    ],
  },
  {
    id: 'dalring_med_6',
    mascotId: MascotId.DALRING,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Dalring', text: 'I\'m glad we\'re... um... friends now...' },
    ],
  },
  {
    id: 'dalring_med_7',
    mascotId: MascotId.DALRING,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Dalring', text: 'Plants don\'t judge you... they just grow if you treat them right...' },
      { speaker: 'Dalring', text: 'I wish people were that simple...' },
    ],
  },
  {
    id: 'dalring_med_8',
    mascotId: MascotId.DALRING,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Dalring', text: 'You make me feel... less shy... thank you...' },
    ],
  },
  {
    id: 'dalring_med_9',
    mascotId: MascotId.DALRING,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Dalring', text: 'The sunset from the pier is beautiful... we could watch it together...?' },
    ],
  },
  {
    id: 'dalring_med_10',
    mascotId: MascotId.DALRING,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Dalring', text: 'I saved you a donut... if you want it...' },
    ],
  },

  // High friendship (7-10)
  {
    id: 'dalring_high_1',
    mascotId: MascotId.DALRING,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Dalring', text: 'I look forward to seeing you every day...' },
      { speaker: 'Dalring', text: 'You\'re my best friend... I hope that\'s okay to say...' },
    ],
  },
  {
    id: 'dalring_high_2',
    mascotId: MascotId.DALRING,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Dalring', text: 'I used to be so alone... hiding in my garden...' },
      { speaker: 'Dalring', text: 'But now I have you... and I\'m not scared anymore...' },
    ],
  },
  {
    id: 'dalring_high_3',
    mascotId: MascotId.DALRING,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Dalring', text: 'Can I tell you a secret? I practice talking to you... when you\'re not around...' },
      { speaker: 'Dalring', text: 'So I don\'t mess up when we meet... is that weird...?' },
    ],
  },
  {
    id: 'dalring_high_4',
    mascotId: MascotId.DALRING,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Dalring', text: 'I got you your favorite donut today!' },
      { speaker: 'Dalring', text: 'I remembered which one you liked...' },
    ],
  },
  {
    id: 'dalring_high_5',
    mascotId: MascotId.DALRING,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Dalring', text: 'When I\'m with you... I don\'t stutter as much... have you noticed...?' },
    ],
  },
  {
    id: 'dalring_high_6',
    mascotId: MascotId.DALRING,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Dalring', text: 'The plants grow better when you\'re around... or maybe I just take better care of them...' },
      { speaker: 'Dalring', text: 'Because I\'m happy when you\'re here...' },
    ],
  },
  {
    id: 'dalring_high_7',
    mascotId: MascotId.DALRING,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Dalring', text: 'I made you something... it\'s a flower crown from my garden...' },
      { speaker: 'Dalring', text: 'I hope you like it...' },
    ],
  },
  {
    id: 'dalring_high_8',
    mascotId: MascotId.DALRING,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Dalring', text: 'Thank you for being patient with me... for not making me feel bad about being shy...' },
    ],
  },
  {
    id: 'dalring_high_9',
    mascotId: MascotId.DALRING,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Dalring', text: 'You mean everything to me... I just wanted you to know...' },
    ],
  },
  {
    id: 'dalring_high_10',
    mascotId: MascotId.DALRING,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Dalring', text: 'I love you... as a friend! I mean... unless... no, forget I said anything...' },
    ],
  },

  // Location-specific: Shelly Island
  {
    id: 'dalring_shelly_1',
    mascotId: MascotId.DALRING,
    conditions: { location: [MapId.SHELLY_ISLAND] },
    lines: [
      { speaker: 'Dalring', text: 'This is where I live... it\'s quiet here...' },
    ],
  },
  {
    id: 'dalring_shelly_2',
    mascotId: MascotId.DALRING,
    conditions: { location: [MapId.SHELLY_ISLAND] },
    lines: [
      { speaker: 'Dalring', text: 'My garden is just over there... um... want to see it...?' },
    ],
  },
  {
    id: 'dalring_shelly_3',
    mascotId: MascotId.DALRING,
    conditions: { location: [MapId.SHELLY_ISLAND], friendship: { min: 5 } },
    lines: [
      { speaker: 'Dalring', text: 'The pier is my favorite spot... I fish there every day...' },
    ],
  },
  {
    id: 'dalring_shelly_4',
    mascotId: MascotId.DALRING,
    conditions: { location: [MapId.SHELLY_ISLAND] },
    lines: [
      { speaker: 'Dalring', text: 'The sound of waves is... soothing...' },
    ],
  },
  {
    id: 'dalring_shelly_5',
    mascotId: MascotId.DALRING,
    conditions: { location: [MapId.SHELLY_ISLAND], friendship: { min: 7 } },
    lines: [
      { speaker: 'Dalring', text: 'This island feels like home... especially when you\'re here with me...' },
    ],
  },

  // Location-specific: Nexdo City
  {
    id: 'dalring_nexdo_1',
    mascotId: MascotId.DALRING,
    conditions: { location: [MapId.NEXDO_CITY] },
    lines: [
      { speaker: 'Dalring', text: 'The city is... a bit loud for me...' },
      { speaker: 'Dalring', text: 'But the bakery is here... so I come every morning...' },
    ],
  },
  {
    id: 'dalring_nexdo_2',
    mascotId: MascotId.DALRING,
    conditions: { location: [MapId.NEXDO_CITY] },
    lines: [
      { speaker: 'Dalring', text: 'Too many people... I don\'t like crowds...' },
    ],
  },
  {
    id: 'dalring_nexdo_3',
    mascotId: MascotId.DALRING,
    conditions: { location: [MapId.NEXDO_CITY], friendship: { min: 4 } },
    lines: [
      { speaker: 'Dalring', text: 'Want to get donuts together...? We could share...' },
    ],
  },
  {
    id: 'dalring_nexdo_4',
    mascotId: MascotId.DALRING,
    conditions: { location: [MapId.NEXDO_CITY] },
    lines: [
      { speaker: 'Dalring', text: 'I should... head back home soon...' },
    ],
  },
  {
    id: 'dalring_nexdo_5',
    mascotId: MascotId.DALRING,
    conditions: { location: [MapId.NEXDO_CITY], friendship: { min: 7 } },
    lines: [
      { speaker: 'Dalring', text: 'The city isn\'t so bad... when you\'re with me...' },
    ],
  },

  // Time-specific: Morning
  {
    id: 'dalring_morning_1',
    mascotId: MascotId.DALRING,
    conditions: { timeOfDay: ['morning'] },
    lines: [
      { speaker: 'Dalring', text: 'Good morning... I just got back from the bakery...' },
    ],
  },
  {
    id: 'dalring_morning_2',
    mascotId: MascotId.DALRING,
    conditions: { timeOfDay: ['morning'], friendship: { min: 5 } },
    lines: [
      { speaker: 'Dalring', text: 'Morning is nice... everything is peaceful...' },
    ],
  },

  // Time-specific: Afternoon
  {
    id: 'dalring_afternoon_1',
    mascotId: MascotId.DALRING,
    conditions: { timeOfDay: ['afternoon'] },
    lines: [
      { speaker: 'Dalring', text: 'Usually I take a nap around now... um... was there something you needed...?' },
    ],
  },
  {
    id: 'dalring_afternoon_2',
    mascotId: MascotId.DALRING,
    conditions: { timeOfDay: ['afternoon'], friendship: { min: 6 } },
    lines: [
      { speaker: 'Dalring', text: 'Want to nap together...? I mean... in separate spots! Obviously...' },
    ],
  },

  // Time-specific: Evening
  {
    id: 'dalring_evening_1',
    mascotId: MascotId.DALRING,
    conditions: { timeOfDay: ['evening'] },
    lines: [
      { speaker: 'Dalring', text: 'The sunset is really pretty right now...' },
    ],
  },
  {
    id: 'dalring_evening_2',
    mascotId: MascotId.DALRING,
    conditions: { timeOfDay: ['evening'], friendship: { min: 7 } },
    lines: [
      { speaker: 'Dalring', text: 'I was hoping I\'d see you before bed...' },
    ],
  },

  // Time-specific: Night
  {
    id: 'dalring_night_1',
    mascotId: MascotId.DALRING,
    conditions: { timeOfDay: ['night'] },
    lines: [
      { speaker: 'Dalring', text: 'It\'s late... I should be sleeping...' },
    ],
  },
  {
    id: 'dalring_night_2',
    mascotId: MascotId.DALRING,
    conditions: { timeOfDay: ['night'], friendship: { min: 7 } },
    lines: [
      { speaker: 'Dalring', text: 'Can\'t sleep either...? We could... talk for a bit...' },
    ],
  },
];

/**
 * MYNGMYNG DIALOGUES - Guardian of Spirit
 * Personality: Excited! Lots of energy! "Yo!" "C'mon!"
 */
const MYNGMYNG_DIALOGUES: Dialogue[] = [
  // First meeting
  {
    id: 'myngmyng_first_meeting',
    mascotId: MascotId.MYNGMYNG,
    conditions: { isFirstMeeting: true },
    priority: 100,
    setFlag: 'met_myngmyng',
    lines: [
      { speaker: 'MyngMyng', text: 'Yo! New face! What\'s up!' },
      { speaker: 'MyngMyng', text: 'I\'m MyngMyng, Guardian of Spirit! Nice to meet ya!' },
      { speaker: 'MyngMyng', text: 'You look like fun! We should totally hang out sometime!' },
      { speaker: 'MyngMyng', text: 'Catch ya later! C\'mon, let\'s go!' },
    ],
  },

  // Low friendship (1-3)
  {
    id: 'myngmyng_low_1',
    mascotId: MascotId.MYNGMYNG,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'MyngMyng', text: 'Hey hey! What\'s happening!' },
    ],
  },
  {
    id: 'myngmyng_low_2',
    mascotId: MascotId.MYNGMYNG,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'MyngMyng', text: 'Yo! Seen anything cool today?' },
    ],
  },
  {
    id: 'myngmyng_low_3',
    mascotId: MascotId.MYNGMYNG,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'MyngMyng', text: 'Wanna race? C\'mon, it\'ll be fun!' },
    ],
  },
  {
    id: 'myngmyng_low_4',
    mascotId: MascotId.MYNGMYNG,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'MyngMyng', text: 'I\'m always running around! Gotta stay active!' },
    ],
  },
  {
    id: 'myngmyng_low_5',
    mascotId: MascotId.MYNGMYNG,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'MyngMyng', text: 'Sports are the best! You play anything?' },
    ],
  },
  {
    id: 'myngmyng_low_6',
    mascotId: MascotId.MYNGMYNG,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'MyngMyng', text: 'Can\'t talk long! Got places to be! Later!' },
    ],
  },
  {
    id: 'myngmyng_low_7',
    mascotId: MascotId.MYNGMYNG,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'MyngMyng', text: 'Everyone\'s always so serious! Gotta lighten up!' },
    ],
  },
  {
    id: 'myngmyng_low_8',
    mascotId: MascotId.MYNGMYNG,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'MyngMyng', text: 'Yo! Quick question - you\'re pretty fast, right?' },
    ],
  },
  {
    id: 'myngmyng_low_9',
    mascotId: MascotId.MYNGMYNG,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'MyngMyng', text: 'Energy! That\'s what life\'s all about!' },
    ],
  },
  {
    id: 'myngmyng_low_10',
    mascotId: MascotId.MYNGMYNG,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'MyngMyng', text: 'You seem cool! We should hang out more!' },
    ],
  },

  // Medium friendship (4-6)
  {
    id: 'myngmyng_med_1',
    mascotId: MascotId.MYNGMYNG,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'MyngMyng', text: 'There you are! I was looking for you!' },
      { speaker: 'MyngMyng', text: 'Wanna go on an adventure? C\'mon c\'mon!' },
    ],
  },
  {
    id: 'myngmyng_med_2',
    mascotId: MascotId.MYNGMYNG,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'MyngMyng', text: 'You\'re one of my favorite people now! For real!' },
    ],
  },
  {
    id: 'myngmyng_med_3',
    mascotId: MascotId.MYNGMYNG,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'MyngMyng', text: 'I get so excited when I see you! Like SUPER excited!' },
    ],
  },
  {
    id: 'myngmyng_med_4',
    mascotId: MascotId.MYNGMYNG,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'MyngMyng', text: 'We should start a club! Just you and me! What do ya say?' },
    ],
  },
  {
    id: 'myngmyng_med_5',
    mascotId: MascotId.MYNGMYNG,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'MyngMyng', text: 'Dude, you totally get me! Not everyone does!' },
    ],
  },
  {
    id: 'myngmyng_med_6',
    mascotId: MascotId.MYNGMYNG,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'MyngMyng', text: 'I taught myself to backflip! Wanna see? Actually, wait, maybe not here...' },
    ],
  },
  {
    id: 'myngmyng_med_7',
    mascotId: MascotId.MYNGMYNG,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'MyngMyng', text: 'Hey, I got you this cool rock! It reminded me of you!' },
    ],
  },
  {
    id: 'myngmyng_med_8',
    mascotId: MascotId.MYNGMYNG,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'MyngMyng', text: 'You bring out the best in me! Keep being awesome!' },
    ],
  },
  {
    id: 'myngmyng_med_9',
    mascotId: MascotId.MYNGMYNG,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'MyngMyng', text: 'Friendship is about being there! And I\'m ALWAYS here for you!' },
    ],
  },
  {
    id: 'myngmyng_med_10',
    mascotId: MascotId.MYNGMYNG,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'MyngMyng', text: 'We should have our own secret handshake! Yeah!' },
    ],
  },

  // High friendship (7-10)
  {
    id: 'myngmyng_high_1',
    mascotId: MascotId.MYNGMYNG,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'MyngMyng', text: 'You\'re not just my friend - you\'re my BEST friend!' },
      { speaker: 'MyngMyng', text: 'I mean it! Nobody else gets me like you do!' },
    ],
  },
  {
    id: 'myngmyng_high_2',
    mascotId: MascotId.MYNGMYNG,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'MyngMyng', text: 'Sometimes I get too excited and scare people away...' },
      { speaker: 'MyngMyng', text: 'But you never run! You stay! That means everything to me!' },
    ],
  },
  {
    id: 'myngmyng_high_3',
    mascotId: MascotId.MYNGMYNG,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'MyngMyng', text: 'I wake up every day thinking "I hope I see them today!"' },
      { speaker: 'MyngMyng', text: 'And then I DO! It\'s the best!' },
    ],
  },
  {
    id: 'myngmyng_high_4',
    mascotId: MascotId.MYNGMYNG,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'MyngMyng', text: 'We\'re gonna be friends FOREVER! I decided!' },
    ],
  },
  {
    id: 'myngmyng_high_5',
    mascotId: MascotId.MYNGMYNG,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'MyngMyng', text: 'You make me wanna be a better Guardian! For real!' },
    ],
  },
  {
    id: 'myngmyng_high_6',
    mascotId: MascotId.MYNGMYNG,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'MyngMyng', text: 'I made us matching friendship bracelets! Here!' },
      { speaker: 'MyngMyng', text: 'Now everyone will know we\'re best buds!' },
    ],
  },
  {
    id: 'myngmyng_high_7',
    mascotId: MascotId.MYNGMYNG,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'MyngMyng', text: 'If anyone messes with you, they mess with ME! Got it?' },
    ],
  },
  {
    id: 'myngmyng_high_8',
    mascotId: MascotId.MYNGMYNG,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'MyngMyng', text: 'Thanks for accepting all of me - the loud parts AND the quiet parts!' },
    ],
  },
  {
    id: 'myngmyng_high_9',
    mascotId: MascotId.MYNGMYNG,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'MyngMyng', text: 'You\'re my person! My number one! My ride or die!' },
    ],
  },
  {
    id: 'myngmyng_high_10',
    mascotId: MascotId.MYNGMYNG,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'MyngMyng', text: 'I love you so much! As a friend! The BEST kind of love!' },
    ],
  },

  // Location: Village
  {
    id: 'myngmyng_village_1',
    mascotId: MascotId.MYNGMYNG,
    conditions: { location: [MapId.VILLAGE] },
    lines: [
      { speaker: 'MyngMyng', text: 'The village is great! So many people to meet!' },
    ],
  },
  {
    id: 'myngmyng_village_2',
    mascotId: MascotId.MYNGMYNG,
    conditions: { location: [MapId.VILLAGE] },
    lines: [
      { speaker: 'MyngMyng', text: 'This is where all the action is! Love it here!' },
    ],
  },
  {
    id: 'myngmyng_village_3',
    mascotId: MascotId.MYNGMYNG,
    conditions: { location: [MapId.VILLAGE], friendship: { min: 5 } },
    lines: [
      { speaker: 'MyngMyng', text: 'Let\'s check out the community center! They have sports stuff!' },
    ],
  },
  {
    id: 'myngmyng_village_4',
    mascotId: MascotId.MYNGMYNG,
    conditions: { location: [MapId.VILLAGE] },
    lines: [
      { speaker: 'MyngMyng', text: 'Everyone here is so friendly! Except Catbbi sometimes...' },
    ],
  },
  {
    id: 'myngmyng_village_5',
    mascotId: MascotId.MYNGMYNG,
    conditions: { location: [MapId.VILLAGE], friendship: { min: 7 } },
    lines: [
      { speaker: 'MyngMyng', text: 'This village feels like home because you\'re here!' },
    ],
  },

  // Location: Nexdo City
  {
    id: 'myngmyng_nexdo_1',
    mascotId: MascotId.MYNGMYNG,
    conditions: { location: [MapId.NEXDO_CITY] },
    lines: [
      { speaker: 'MyngMyng', text: 'The city! So much energy here! I love it!' },
    ],
  },
  {
    id: 'myngmyng_nexdo_2',
    mascotId: MascotId.MYNGMYNG,
    conditions: { location: [MapId.NEXDO_CITY] },
    lines: [
      { speaker: 'MyngMyng', text: 'Wanna grab lunch? There\'s a great cafe!' },
    ],
  },
  {
    id: 'myngmyng_nexdo_3',
    mascotId: MascotId.MYNGMYNG,
    conditions: { location: [MapId.NEXDO_CITY], friendship: { min: 4 } },
    lines: [
      { speaker: 'MyngMyng', text: 'City life is fast-paced! Just how I like it!' },
    ],
  },
  {
    id: 'myngmyng_nexdo_4',
    mascotId: MascotId.MYNGMYNG,
    conditions: { location: [MapId.NEXDO_CITY] },
    lines: [
      { speaker: 'MyngMyng', text: 'So many people to meet here! Come on!' },
    ],
  },
  {
    id: 'myngmyng_nexdo_5',
    mascotId: MascotId.MYNGMYNG,
    conditions: { location: [MapId.NEXDO_CITY], friendship: { min: 7 } },
    lines: [
      { speaker: 'MyngMyng', text: 'The city\'s cool, but it\'s better with you!' },
    ],
  },

  // Time: Morning
  {
    id: 'myngmyng_morning_1',
    mascotId: MascotId.MYNGMYNG,
    conditions: { timeOfDay: ['morning'] },
    lines: [
      { speaker: 'MyngMyng', text: 'Morning! Time to start the day with energy!' },
    ],
  },
  {
    id: 'myngmyng_morning_2',
    mascotId: MascotId.MYNGMYNG,
    conditions: { timeOfDay: ['morning'], friendship: { min: 5 } },
    lines: [
      { speaker: 'MyngMyng', text: 'Just finished my morning run! Feeling GREAT!' },
    ],
  },

  // Time: Afternoon
  {
    id: 'myngmyng_afternoon_1',
    mascotId: MascotId.MYNGMYNG,
    conditions: { timeOfDay: ['afternoon'] },
    lines: [
      { speaker: 'MyngMyng', text: 'Afternoon! Perfect time for adventures!' },
    ],
  },
  {
    id: 'myngmyng_afternoon_2',
    mascotId: MascotId.MYNGMYNG,
    conditions: { timeOfDay: ['afternoon'], friendship: { min: 6 } },
    lines: [
      { speaker: 'MyngMyng', text: 'Let\'s do something fun! The day\'s still young!' },
    ],
  },

  // Time: Evening
  {
    id: 'myngmyng_evening_1',
    mascotId: MascotId.MYNGMYNG,
    conditions: { timeOfDay: ['evening'] },
    lines: [
      { speaker: 'MyngMyng', text: 'Evening! Still got energy to burn!' },
    ],
  },
  {
    id: 'myngmyng_evening_2',
    mascotId: MascotId.MYNGMYNG,
    conditions: { timeOfDay: ['evening'], friendship: { min: 7 } },
    lines: [
      { speaker: 'MyngMyng', text: 'Best time of day! Let\'s hang out!' },
    ],
  },

  // Time: Night
  {
    id: 'myngmyng_night_1',
    mascotId: MascotId.MYNGMYNG,
    conditions: { timeOfDay: ['night'] },
    lines: [
      { speaker: 'MyngMyng', text: 'Finally tired... time to crash...' },
    ],
  },
  {
    id: 'myngmyng_night_2',
    mascotId: MascotId.MYNGMYNG,
    conditions: { timeOfDay: ['night'], friendship: { min: 7 } },
    lines: [
      { speaker: 'MyngMyng', text: 'Can\'t sleep... wanna stay up and talk?' },
    ],
  },
];

/**
 * HANTATPUNG DIALOGUES - Guardian of Wisdom
 * Personality: Cool, brief, "..." meaningful silences
 */
const HANTATPUNG_DIALOGUES: Dialogue[] = [
  // First meeting
  {
    id: 'hantatpung_first_meeting',
    mascotId: MascotId.HANTATPUNG,
    conditions: { isFirstMeeting: true },
    priority: 100,
    setFlag: 'met_hantatpung',
    lines: [
      { speaker: 'Hantatpung', text: '...' },
      { speaker: 'Hantatpung', text: 'Hantatpung. Guardian of Wisdom.' },
      { speaker: 'Hantatpung', text: 'Stay cool.' },
    ],
  },

  // Low friendship (1-3)
  {
    id: 'hantatpung_low_1',
    mascotId: MascotId.HANTATPUNG,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Hantatpung', text: '...' },
    ],
  },
  {
    id: 'hantatpung_low_2',
    mascotId: MascotId.HANTATPUNG,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Hantatpung', text: 'Yo.' },
    ],
  },
  {
    id: 'hantatpung_low_3',
    mascotId: MascotId.HANTATPUNG,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Hantatpung', text: 'Cool.' },
    ],
  },
  {
    id: 'hantatpung_low_4',
    mascotId: MascotId.HANTATPUNG,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Hantatpung', text: 'Photography is my thing.' },
    ],
  },
  {
    id: 'hantatpung_low_5',
    mascotId: MascotId.HANTATPUNG,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Hantatpung', text: 'Night is better than day.' },
    ],
  },
  {
    id: 'hantatpung_low_6',
    mascotId: MascotId.HANTATPUNG,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Hantatpung', text: '... Later.' },
    ],
  },
  {
    id: 'hantatpung_low_7',
    mascotId: MascotId.HANTATPUNG,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Hantatpung', text: 'Don\'t need much sleep.' },
    ],
  },
  {
    id: 'hantatpung_low_8',
    mascotId: MascotId.HANTATPUNG,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Hantatpung', text: 'Sunglasses. Always.' },
    ],
  },
  {
    id: 'hantatpung_low_9',
    mascotId: MascotId.HANTATPUNG,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Hantatpung', text: 'Wisdom comes from silence.' },
    ],
  },
  {
    id: 'hantatpung_low_10',
    mascotId: MascotId.HANTATPUNG,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Hantatpung', text: '... You\'re alright.' },
    ],
  },

  // Medium friendship (4-6)
  {
    id: 'hantatpung_med_1',
    mascotId: MascotId.HANTATPUNG,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Hantatpung', text: '...' },
      { speaker: 'Hantatpung', text: 'Been thinking about you.' },
    ],
  },
  {
    id: 'hantatpung_med_2',
    mascotId: MascotId.HANTATPUNG,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Hantatpung', text: 'You\'re different. In a good way.' },
    ],
  },
  {
    id: 'hantatpung_med_3',
    mascotId: MascotId.HANTATPUNG,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Hantatpung', text: 'Want to see my photos?' },
      { speaker: 'Hantatpung', text: '... Maybe later.' },
    ],
  },
  {
    id: 'hantatpung_med_4',
    mascotId: MascotId.HANTATPUNG,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Hantatpung', text: 'You get me. Not many do.' },
    ],
  },
  {
    id: 'hantatpung_med_5',
    mascotId: MascotId.HANTATPUNG,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Hantatpung', text: 'Midnight photography. You should join.' },
    ],
  },
  {
    id: 'hantatpung_med_6',
    mascotId: MascotId.HANTATPUNG,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Hantatpung', text: 'I don\'t talk much. But I listen.' },
    ],
  },
  {
    id: 'hantatpung_med_7',
    mascotId: MascotId.HANTATPUNG,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Hantatpung', text: 'Coffee. Black. That\'s how I like it.' },
    ],
  },
  {
    id: 'hantatpung_med_8',
    mascotId: MascotId.HANTATPUNG,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Hantatpung', text: 'Your energy\'s... calming somehow.' },
    ],
  },
  {
    id: 'hantatpung_med_9',
    mascotId: MascotId.HANTATPUNG,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Hantatpung', text: 'Stick around. I like having you here.' },
    ],
  },
  {
    id: 'hantatpung_med_10',
    mascotId: MascotId.HANTATPUNG,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Hantatpung', text: '... Thanks for understanding.' },
    ],
  },

  // High friendship (7-10)
  {
    id: 'hantatpung_high_1',
    mascotId: MascotId.HANTATPUNG,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Hantatpung', text: 'You\'re my closest friend now.' },
      { speaker: 'Hantatpung', text: '... That means a lot to me.' },
    ],
  },
  {
    id: 'hantatpung_high_2',
    mascotId: MascotId.HANTATPUNG,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Hantatpung', text: 'I took this photo for you.' },
      { speaker: 'Hantatpung', text: 'Captured the moment we met. Remember?' },
    ],
  },
  {
    id: 'hantatpung_high_3',
    mascotId: MascotId.HANTATPUNG,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Hantatpung', text: 'People think I\'m cold. But you see past that.' },
      { speaker: 'Hantatpung', text: 'Thank you.' },
    ],
  },
  {
    id: 'hantatpung_high_4',
    mascotId: MascotId.HANTATPUNG,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Hantatpung', text: 'Wanna go stargazing tonight?' },
      { speaker: 'Hantatpung', text: 'Just us. It\'ll be perfect.' },
    ],
  },
  {
    id: 'hantatpung_high_5',
    mascotId: MascotId.HANTATPUNG,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Hantatpung', text: 'I\'m not good with words. But...' },
      { speaker: 'Hantatpung', text: 'You mean everything to me.' },
    ],
  },
  {
    id: 'hantatpung_high_6',
    mascotId: MascotId.HANTATPUNG,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Hantatpung', text: 'Take my sunglasses. Trust me.' },
      { speaker: 'Hantatpung', text: '... You look cool.' },
    ],
  },
  {
    id: 'hantatpung_high_7',
    mascotId: MascotId.HANTATPUNG,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Hantatpung', text: 'I wrote you a haiku.' },
      { speaker: 'Hantatpung', text: '"Midnight friend appears / Silence speaks louder than words / You complete my soul"' },
    ],
  },
  {
    id: 'hantatpung_high_8',
    mascotId: MascotId.HANTATPUNG,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Hantatpung', text: 'When I\'m with you, I don\'t need to pretend.' },
      { speaker: 'Hantatpung', text: 'I can just... be.' },
    ],
  },
  {
    id: 'hantatpung_high_9',
    mascotId: MascotId.HANTATPUNG,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Hantatpung', text: 'Best friend. Forever.' },
      { speaker: 'Hantatpung', text: '... No take backs.' },
    ],
  },
  {
    id: 'hantatpung_high_10',
    mascotId: MascotId.HANTATPUNG,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Hantatpung', text: '...' },
      { speaker: 'Hantatpung', text: '*removes sunglasses*' },
      { speaker: 'Hantatpung', text: 'I love you. As a friend. Always.' },
    ],
  },

  // Location: Misty Jungle
  {
    id: 'hantatpung_jungle_1',
    mascotId: MascotId.HANTATPUNG,
    conditions: { location: [MapId.MISTY_JUNGLE] },
    lines: [
      { speaker: 'Hantatpung', text: 'My home. The mist is perfect for photos.' },
    ],
  },
  {
    id: 'hantatpung_jungle_2',
    mascotId: MascotId.HANTATPUNG,
    conditions: { location: [MapId.MISTY_JUNGLE] },
    lines: [
      { speaker: 'Hantatpung', text: 'Quiet here. I like it.' },
    ],
  },
  {
    id: 'hantatpung_jungle_3',
    mascotId: MascotId.HANTATPUNG,
    conditions: { location: [MapId.MISTY_JUNGLE], friendship: { min: 5 } },
    lines: [
      { speaker: 'Hantatpung', text: 'Want a tour? I know all the secret spots.' },
    ],
  },
  {
    id: 'hantatpung_jungle_4',
    mascotId: MascotId.HANTATPUNG,
    conditions: { location: [MapId.MISTY_JUNGLE] },
    lines: [
      { speaker: 'Hantatpung', text: 'The jungle speaks. You just have to listen.' },
    ],
  },
  {
    id: 'hantatpung_jungle_5',
    mascotId: MascotId.HANTATPUNG,
    conditions: { location: [MapId.MISTY_JUNGLE], friendship: { min: 7 } },
    lines: [
      { speaker: 'Hantatpung', text: 'This place feels even better with you here.' },
    ],
  },

  // Location: Village
  {
    id: 'hantatpung_village_1',
    mascotId: MascotId.HANTATPUNG,
    conditions: { location: [MapId.VILLAGE] },
    lines: [
      { speaker: 'Hantatpung', text: 'Too loud. But I come anyway.' },
    ],
  },
  {
    id: 'hantatpung_village_2',
    mascotId: MascotId.HANTATPUNG,
    conditions: { location: [MapId.VILLAGE] },
    lines: [
      { speaker: 'Hantatpung', text: 'Evening crowds are interesting to photograph.' },
    ],
  },
  {
    id: 'hantatpung_village_3',
    mascotId: MascotId.HANTATPUNG,
    conditions: { location: [MapId.VILLAGE], friendship: { min: 4 } },
    lines: [
      { speaker: 'Hantatpung', text: 'I come here to see you. Worth the noise.' },
    ],
  },
  {
    id: 'hantatpung_village_4',
    mascotId: MascotId.HANTATPUNG,
    conditions: { location: [MapId.VILLAGE] },
    lines: [
      { speaker: 'Hantatpung', text: 'Heading back to the jungle soon.' },
    ],
  },
  {
    id: 'hantatpung_village_5',
    mascotId: MascotId.HANTATPUNG,
    conditions: { location: [MapId.VILLAGE], friendship: { min: 7 } },
    lines: [
      { speaker: 'Hantatpung', text: 'Any place is good. If you\'re there.' },
    ],
  },

  // Time: Morning
  {
    id: 'hantatpung_morning_1',
    mascotId: MascotId.HANTATPUNG,
    conditions: { timeOfDay: ['morning'] },
    lines: [
      { speaker: 'Hantatpung', text: 'Morning. Not my best time.' },
    ],
  },
  {
    id: 'hantatpung_morning_2',
    mascotId: MascotId.HANTATPUNG,
    conditions: { timeOfDay: ['morning'], friendship: { min: 5 } },
    lines: [
      { speaker: 'Hantatpung', text: 'You make mornings bearable.' },
    ],
  },

  // Time: Afternoon
  {
    id: 'hantatpung_afternoon_1',
    mascotId: MascotId.HANTATPUNG,
    conditions: { timeOfDay: ['afternoon'] },
    lines: [
      { speaker: 'Hantatpung', text: 'Afternoon light. Good for photography.' },
    ],
  },
  {
    id: 'hantatpung_afternoon_2',
    mascotId: MascotId.HANTATPUNG,
    conditions: { timeOfDay: ['afternoon'] },
    lines: [
      { speaker: 'Hantatpung', text: 'Working on my portfolio.' },
    ],
  },

  // Time: Evening
  {
    id: 'hantatpung_evening_1',
    mascotId: MascotId.HANTATPUNG,
    conditions: { timeOfDay: ['evening'] },
    lines: [
      { speaker: 'Hantatpung', text: 'Finally. My time.' },
    ],
  },
  {
    id: 'hantatpung_evening_2',
    mascotId: MascotId.HANTATPUNG,
    conditions: { timeOfDay: ['evening'], friendship: { min: 7 } },
    lines: [
      { speaker: 'Hantatpung', text: 'Perfect evening. Even better with you.' },
    ],
  },

  // Time: Night
  {
    id: 'hantatpung_night_1',
    mascotId: MascotId.HANTATPUNG,
    conditions: { timeOfDay: ['night'] },
    lines: [
      { speaker: 'Hantatpung', text: 'Night owl. Always.' },
    ],
  },
  {
    id: 'hantatpung_night_2',
    mascotId: MascotId.HANTATPUNG,
    conditions: { timeOfDay: ['night'], friendship: { min: 7 } },
    lines: [
      { speaker: 'Hantatpung', text: 'Midnight. Just us. Perfect.' },
    ],
  },
];

/**
 * SAMHANI DIALOGUES - Guardian of Wonder
 * Personality: Quirky grammar, "Samhani thinks...", "*sparkle*"
 */
const SAMHANI_DIALOGUES: Dialogue[] = [
  // First meeting
  {
    id: 'samhani_first_meeting',
    mascotId: MascotId.SAMHANI,
    conditions: { isFirstMeeting: true },
    priority: 100,
    setFlag: 'met_samhani',
    lines: [
      { speaker: 'Samhani', text: '*sparkle* New friend detected!' },
      { speaker: 'Samhani', text: 'Samhani is Guardian of Wonder! From stars above!' },
      { speaker: 'Samhani', text: 'You have interesting energy... Samhani likes!' },
      { speaker: 'Samhani', text: 'We shall be great friends, yes? *twinkle*' },
    ],
  },

  // Low friendship (1-3)
  {
    id: 'samhani_low_1',
    mascotId: MascotId.SAMHANI,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Samhani', text: 'Samhani observes you... curious human!' },
    ],
  },
  {
    id: 'samhani_low_2',
    mascotId: MascotId.SAMHANI,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Samhani', text: 'Fish is best! You agree, yes?' },
    ],
  },
  {
    id: 'samhani_low_3',
    mascotId: MascotId.SAMHANI,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Samhani', text: 'Earth customs confuse Samhani sometimes... but interesting!' },
    ],
  },
  {
    id: 'samhani_low_4',
    mascotId: MascotId.SAMHANI,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Samhani', text: 'Your planet has many wonders! Samhani explores!' },
    ],
  },
  {
    id: 'samhani_low_5',
    mascotId: MascotId.SAMHANI,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Samhani', text: '*floats slightly* Gravity is fun!' },
    ],
  },
  {
    id: 'samhani_low_6',
    mascotId: MascotId.SAMHANI,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Samhani', text: 'Samhani must go now... stars call!' },
    ],
  },
  {
    id: 'samhani_low_7',
    mascotId: MascotId.SAMHANI,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Samhani', text: 'You have seen shooting star? Samhani makes wishes!' },
    ],
  },
  {
    id: 'samhani_low_8',
    mascotId: MascotId.SAMHANI,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Samhani', text: 'Samhani thinks your aura is... intriguing color!' },
    ],
  },
  {
    id: 'samhani_low_9',
    mascotId: MascotId.SAMHANI,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Samhani', text: '*sparkle* Ocean is magical! Samhani loves swimming!' },
    ],
  },
  {
    id: 'samhani_low_10',
    mascotId: MascotId.SAMHANI,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Samhani', text: 'Human friend! Samhani greets you!' },
    ],
  },

  // Medium friendship (4-6)
  {
    id: 'samhani_med_1',
    mascotId: MascotId.SAMHANI,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Samhani', text: 'You return! Samhani is happy! *sparkle sparkle*' },
      { speaker: 'Samhani', text: 'We are becoming good friends, Samhani thinks!' },
    ],
  },
  {
    id: 'samhani_med_2',
    mascotId: MascotId.SAMHANI,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Samhani', text: 'Samhani will share secret... loves Earth very much!' },
      { speaker: 'Samhani', text: 'Because of friends like you!' },
    ],
  },
  {
    id: 'samhani_med_3',
    mascotId: MascotId.SAMHANI,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Samhani', text: 'Samhani caught fish for you! Fresh from ocean!' },
    ],
  },
  {
    id: 'samhani_med_4',
    mascotId: MascotId.SAMHANI,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Samhani', text: 'You understand Samhani\'s words! Many do not!' },
    ],
  },
  {
    id: 'samhani_med_5',
    mascotId: MascotId.SAMHANI,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Samhani', text: '*twinkles* Samhani wants to show you underwater kingdom!' },
      { speaker: 'Samhani', text: 'When you ready, yes?' },
    ],
  },
  {
    id: 'samhani_med_6',
    mascotId: MascotId.SAMHANI,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Samhani', text: 'Samhani thinks about you... even in stars!' },
    ],
  },
  {
    id: 'samhani_med_7',
    mascotId: MascotId.SAMHANI,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Samhani', text: 'Earth has seasons! Samhani finds this wonderful!' },
      { speaker: 'Samhani', text: 'Change is beautiful thing!' },
    ],
  },
  {
    id: 'samhani_med_8',
    mascotId: MascotId.SAMHANI,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Samhani', text: 'You make Samhani feel welcome here! Thank you!' },
    ],
  },
  {
    id: 'samhani_med_9',
    mascotId: MascotId.SAMHANI,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Samhani', text: 'Samhani is learning Earth words from you!' },
      { speaker: 'Samhani', text: 'Best teacher!' },
    ],
  },
  {
    id: 'samhani_med_10',
    mascotId: MascotId.SAMHANI,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Samhani', text: '*glows softly* Friend makes Samhani heart warm!' },
    ],
  },

  // High friendship (7-10)
  {
    id: 'samhani_high_1',
    mascotId: MascotId.SAMHANI,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Samhani', text: 'You are Samhani\'s most precious Earth friend!' },
      { speaker: 'Samhani', text: '*sparkle sparkle sparkle* Heart is so full!' },
    ],
  },
  {
    id: 'samhani_high_2',
    mascotId: MascotId.SAMHANI,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Samhani', text: 'Samhani came from stars... lonely at first...' },
      { speaker: 'Samhani', text: 'But you showed Samhani what friendship means!' },
    ],
  },
  {
    id: 'samhani_high_3',
    mascotId: MascotId.SAMHANI,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Samhani', text: 'Samhani makes gift for you! Star fragment! *hands over glowing crystal*' },
      { speaker: 'Samhani', text: 'Piece of home... now yours!' },
    ],
  },
  {
    id: 'samhani_high_4',
    mascotId: MascotId.SAMHANI,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Samhani', text: 'When Samhani sees you, whole world sparkles!' },
      { speaker: 'Samhani', text: 'Is this what they call "best friend"?' },
    ],
  },
  {
    id: 'samhani_high_5',
    mascotId: MascotId.SAMHANI,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Samhani', text: 'Samhani will protect you! With cosmic power! *strikes pose*' },
    ],
  },
  {
    id: 'samhani_high_6',
    mascotId: MascotId.SAMHANI,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Samhani', text: 'You taught Samhani so much about Earth...' },
      { speaker: 'Samhani', text: 'But most important lesson... love!' },
    ],
  },
  {
    id: 'samhani_high_7',
    mascotId: MascotId.SAMHANI,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Samhani', text: '*glows brightly* Samhani\'s heart connects to yours!' },
      { speaker: 'Samhani', text: 'Can feel it! *sparkle*' },
    ],
  },
  {
    id: 'samhani_high_8',
    mascotId: MascotId.SAMHANI,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Samhani', text: 'If Samhani returns to stars someday... will take memories of you!' },
      { speaker: 'Samhani', text: 'Forever treasured!' },
    ],
  },
  {
    id: 'samhani_high_9',
    mascotId: MascotId.SAMHANI,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Samhani', text: 'Thank you for accepting Samhani... strange alien and all!' },
    ],
  },
  {
    id: 'samhani_high_10',
    mascotId: MascotId.SAMHANI,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Samhani', text: '*ultimate sparkle* Samhani loves you! Forever friend!' },
      { speaker: 'Samhani', text: 'In all galaxies, you are special!' },
    ],
  },

  // Location: Underwater Kingdom
  {
    id: 'samhani_underwater_1',
    mascotId: MascotId.SAMHANI,
    conditions: { location: [MapId.UNDERWATER_KINGDOM] },
    lines: [
      { speaker: 'Samhani', text: 'Welcome to Samhani\'s home! *sparkle*' },
      { speaker: 'Samhani', text: 'Is beautiful, yes?' },
    ],
  },
  {
    id: 'samhani_underwater_2',
    mascotId: MascotId.SAMHANI,
    conditions: { location: [MapId.UNDERWATER_KINGDOM] },
    lines: [
      { speaker: 'Samhani', text: 'Fish friends everywhere! Come meet!' },
    ],
  },
  {
    id: 'samhani_underwater_3',
    mascotId: MascotId.SAMHANI,
    conditions: { location: [MapId.UNDERWATER_KINGDOM], friendship: { min: 5 } },
    lines: [
      { speaker: 'Samhani', text: 'Samhani is honored you visit underwater home!' },
    ],
  },
  {
    id: 'samhani_underwater_4',
    mascotId: MascotId.SAMHANI,
    conditions: { location: [MapId.UNDERWATER_KINGDOM] },
    lines: [
      { speaker: 'Samhani', text: 'Water is like space... peaceful and vast!' },
    ],
  },
  {
    id: 'samhani_underwater_5',
    mascotId: MascotId.SAMHANI,
    conditions: { location: [MapId.UNDERWATER_KINGDOM], friendship: { min: 7 } },
    lines: [
      { speaker: 'Samhani', text: 'This kingdom feels more like home... when you here!' },
    ],
  },

  // Location: Shelly Island
  {
    id: 'samhani_shelly_1',
    mascotId: MascotId.SAMHANI,
    conditions: { location: [MapId.SHELLY_ISLAND] },
    lines: [
      { speaker: 'Samhani', text: 'Island has best fish! Samhani catches many!' },
    ],
  },
  {
    id: 'samhani_shelly_2',
    mascotId: MascotId.SAMHANI,
    conditions: { location: [MapId.SHELLY_ISLAND] },
    lines: [
      { speaker: 'Samhani', text: 'Beach is nice! Sand is interesting texture!' },
    ],
  },
  {
    id: 'samhani_shelly_3',
    mascotId: MascotId.SAMHANI,
    conditions: { location: [MapId.SHELLY_ISLAND], friendship: { min: 4 } },
    lines: [
      { speaker: 'Samhani', text: 'Want to swim together? Samhani shows cool tricks!' },
    ],
  },
  {
    id: 'samhani_shelly_4',
    mascotId: MascotId.SAMHANI,
    conditions: { location: [MapId.SHELLY_ISLAND] },
    lines: [
      { speaker: 'Samhani', text: 'Shells are like tiny treasures! Samhani collects!' },
    ],
  },
  {
    id: 'samhani_shelly_5',
    mascotId: MascotId.SAMHANI,
    conditions: { location: [MapId.SHELLY_ISLAND], friendship: { min: 7 } },
    lines: [
      { speaker: 'Samhani', text: 'This is Samhani\'s favorite Earth place... with favorite person!' },
    ],
  },

  // Time: Morning
  {
    id: 'samhani_morning_1',
    mascotId: MascotId.SAMHANI,
    conditions: { timeOfDay: ['morning'] },
    lines: [
      { speaker: 'Samhani', text: 'Morning sun is like small star! *twinkle*' },
    ],
  },
  {
    id: 'samhani_morning_2',
    mascotId: MascotId.SAMHANI,
    conditions: { timeOfDay: ['morning'], friendship: { min: 5 } },
    lines: [
      { speaker: 'Samhani', text: 'Samhani caught breakfast fish! Very fresh!' },
    ],
  },

  // Time: Afternoon
  {
    id: 'samhani_afternoon_1',
    mascotId: MascotId.SAMHANI,
    conditions: { timeOfDay: ['afternoon'] },
    lines: [
      { speaker: 'Samhani', text: 'Good time for swimming! Water is warm!' },
    ],
  },
  {
    id: 'samhani_afternoon_2',
    mascotId: MascotId.SAMHANI,
    conditions: { timeOfDay: ['afternoon'], friendship: { min: 6 } },
    lines: [
      { speaker: 'Samhani', text: 'Afternoon is adventure time! Come explore!' },
    ],
  },

  // Time: Evening
  {
    id: 'samhani_evening_1',
    mascotId: MascotId.SAMHANI,
    conditions: { timeOfDay: ['evening'] },
    lines: [
      { speaker: 'Samhani', text: 'Evening sky has pretty colors! Reminds Samhani of home!' },
    ],
  },
  {
    id: 'samhani_evening_2',
    mascotId: MascotId.SAMHANI,
    conditions: { timeOfDay: ['evening'], friendship: { min: 7 } },
    lines: [
      { speaker: 'Samhani', text: 'Samhani loves sunset watching... especially with you!' },
    ],
  },

  // Time: Night
  {
    id: 'samhani_night_1',
    mascotId: MascotId.SAMHANI,
    conditions: { timeOfDay: ['night'] },
    lines: [
      { speaker: 'Samhani', text: 'Stars are out! Samhani feels close to home! *sparkle*' },
    ],
  },
  {
    id: 'samhani_night_2',
    mascotId: MascotId.SAMHANI,
    conditions: { timeOfDay: ['night'], friendship: { min: 7 } },
    lines: [
      { speaker: 'Samhani', text: 'Look! That star is where Samhani from! See it twinkle?' },
    ],
  },
];

/**
 * WOONBABY DIALOGUES - Guardian of Connection
 * Personality: LOUD, "Heart says...", refers to self in third person
 */
const WOONBABY_DIALOGUES: Dialogue[] = [
  // First meeting
  {
    id: 'woonbaby_first_meeting',
    mascotId: MascotId.WOONBABY,
    conditions: { isFirstMeeting: true },
    priority: 100,
    setFlag: 'met_woonbaby',
    lines: [
      { speaker: 'Woonbaby', text: 'HELLO NEW FRIEND! WOONBABY SEES YOU!' },
      { speaker: 'Woonbaby', text: 'WOONBABY IS GUARDIAN OF CONNECTION! WOONBABY BRINGS HEARTS TOGETHER!' },
      { speaker: 'Woonbaby', text: 'WOONBABY\'S HEART SAYS WE WILL BE GREAT FRIENDS!' },
      { speaker: 'Woonbaby', text: 'COME VISIT WOONBABY ANYTIME! DOOR ALWAYS OPEN!' },
    ],
  },

  // Low friendship (1-3)
  {
    id: 'woonbaby_low_1',
    mascotId: MascotId.WOONBABY,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Woonbaby', text: 'WOONBABY GREETS YOU! HELLO HELLO!' },
    ],
  },
  {
    id: 'woonbaby_low_2',
    mascotId: MascotId.WOONBABY,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Woonbaby', text: 'WOONBABY LOVES MAKING FRIENDS! YOU ARE FRIEND!' },
    ],
  },
  {
    id: 'woonbaby_low_3',
    mascotId: MascotId.WOONBABY,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Woonbaby', text: 'COLD IS NICE! WOONBABY LIKES SNOW!' },
    ],
  },
  {
    id: 'woonbaby_low_4',
    mascotId: MascotId.WOONBABY,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Woonbaby', text: 'WOONBABY\'S HEART IS BIG! HAS ROOM FOR EVERYONE!' },
    ],
  },
  {
    id: 'woonbaby_low_5',
    mascotId: MascotId.WOONBABY,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Woonbaby', text: 'WHAT DOES YOUR HEART SAY TODAY?' },
    ],
  },
  {
    id: 'woonbaby_low_6',
    mascotId: MascotId.WOONBABY,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Woonbaby', text: 'WOONBABY MUST GO NOW! MANY FRIENDS TO VISIT!' },
    ],
  },
  {
    id: 'woonbaby_low_7',
    mascotId: MascotId.WOONBABY,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Woonbaby', text: 'HUGS MAKE EVERYTHING BETTER! WOONBABY KNOWS THIS!' },
    ],
  },
  {
    id: 'woonbaby_low_8',
    mascotId: MascotId.WOONBABY,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Woonbaby', text: 'SNOWMAN KINGDOM IS WOONBABY\'S HOME! VERY COZY!' },
    ],
  },
  {
    id: 'woonbaby_low_9',
    mascotId: MascotId.WOONBABY,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Woonbaby', text: 'WOONBABY THINKS YOU HAVE GOOD ENERGY!' },
    ],
  },
  {
    id: 'woonbaby_low_10',
    mascotId: MascotId.WOONBABY,
    conditions: { friendship: { min: 1, max: 3 } },
    lines: [
      { speaker: 'Woonbaby', text: 'LOVE IS MOST IMPORTANT THING! WOONBABY BELIEVES!' },
    ],
  },

  // Medium friendship (4-6)
  {
    id: 'woonbaby_med_1',
    mascotId: MascotId.WOONBABY,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Woonbaby', text: 'FRIEND IS HERE! WOONBABY IS SO HAPPY!' },
      { speaker: 'Woonbaby', text: 'HEART BEATS FASTER WHEN YOU ARRIVE!' },
    ],
  },
  {
    id: 'woonbaby_med_2',
    mascotId: MascotId.WOONBABY,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Woonbaby', text: 'WOONBABY MAKES SPECIAL HOT COCOA FOR YOU!' },
      { speaker: 'Woonbaby', text: 'EXTRA MARSHMALLOWS!' },
    ],
  },
  {
    id: 'woonbaby_med_3',
    mascotId: MascotId.WOONBABY,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Woonbaby', text: 'YOU UNDERSTAND WOONBABY! NOT EVERYONE DOES!' },
    ],
  },
  {
    id: 'woonbaby_med_4',
    mascotId: MascotId.WOONBABY,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Woonbaby', text: 'WOONBABY\'S HEART SAYS WE ARE BECOMING CLOSE!' },
    ],
  },
  {
    id: 'woonbaby_med_5',
    mascotId: MascotId.WOONBABY,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Woonbaby', text: 'WANT TO BUILD SNOW FRIEND TOGETHER? WILL BE FUN!' },
    ],
  },
  {
    id: 'woonbaby_med_6',
    mascotId: MascotId.WOONBABY,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Woonbaby', text: 'WOONBABY THINKS ABOUT YOU OFTEN! WONDERS HOW YOU ARE!' },
    ],
  },
  {
    id: 'woonbaby_med_7',
    mascotId: MascotId.WOONBABY,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Woonbaby', text: 'YOU MAKE WOONBABY FEEL WARM INSIDE! EVEN IN SNOW!' },
    ],
  },
  {
    id: 'woonbaby_med_8',
    mascotId: MascotId.WOONBABY,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Woonbaby', text: 'WOONBABY TRUSTS YOU! THAT IS BIG DEAL!' },
    ],
  },
  {
    id: 'woonbaby_med_9',
    mascotId: MascotId.WOONBABY,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Woonbaby', text: 'FRIENDSHIP IS BEAUTIFUL! LIKE FRESH SNOWFALL!' },
    ],
  },
  {
    id: 'woonbaby_med_10',
    mascotId: MascotId.WOONBABY,
    conditions: { friendship: { min: 4, max: 6 } },
    lines: [
      { speaker: 'Woonbaby', text: 'WOONBABY MADE YOU SCARF! RED LIKE HEART!' },
    ],
  },

  // High friendship (7-10)
  {
    id: 'woonbaby_high_1',
    mascotId: MascotId.WOONBABY,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Woonbaby', text: 'YOU ARE WOONBABY\'S MOST SPECIAL FRIEND!' },
      { speaker: 'Woonbaby', text: 'HEART IS OVERFLOWING WITH LOVE!' },
    ],
  },
  {
    id: 'woonbaby_high_2',
    mascotId: MascotId.WOONBABY,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Woonbaby', text: 'WOONBABY WAS LONELY BEFORE... COLD INSIDE AND OUT...' },
      { speaker: 'Woonbaby', text: 'BUT YOU MELTED WOONBABY\'S ICY HEART! NOW WARM!' },
    ],
  },
  {
    id: 'woonbaby_high_3',
    mascotId: MascotId.WOONBABY,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Woonbaby', text: 'WOONBABY\'S HEART BEATS ONLY FOR YOU NOW!' },
      { speaker: 'Woonbaby', text: 'IS THAT STRANGE? WOONBABY DOESN\'T CARE!' },
    ],
  },
  {
    id: 'woonbaby_high_4',
    mascotId: MascotId.WOONBABY,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Woonbaby', text: 'BEST FRIEND FOREVER! WOONBABY PROMISES!' },
      { speaker: 'Woonbaby', text: 'EVEN IF WOONBABY MELTS, HEART WILL REMEMBER!' },
    ],
  },
  {
    id: 'woonbaby_high_5',
    mascotId: MascotId.WOONBABY,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Woonbaby', text: 'WOONBABY WOULD CROSS THOUSAND SNOWSTORMS FOR YOU!' },
    ],
  },
  {
    id: 'woonbaby_high_6',
    mascotId: MascotId.WOONBABY,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Woonbaby', text: 'YOU TAUGHT WOONBABY WHAT TRUE CONNECTION MEANS!' },
      { speaker: 'Woonbaby', text: 'WOONBABY IS BETTER GUARDIAN BECAUSE OF YOU!' },
    ],
  },
  {
    id: 'woonbaby_high_7',
    mascotId: MascotId.WOONBABY,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Woonbaby', text: 'HERE! WOONBABY\'S SPECIAL HEART! *offers glowing red heart*' },
      { speaker: 'Woonbaby', text: 'IS PIECE OF WOONBABY\'S SOUL! KEEP SAFE!' },
    ],
  },
  {
    id: 'woonbaby_high_8',
    mascotId: MascotId.WOONBABY,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Woonbaby', text: 'THANK YOU FOR ACCEPTING WOONBABY! LOUD VOICE AND ALL!' },
    ],
  },
  {
    id: 'woonbaby_high_9',
    mascotId: MascotId.WOONBABY,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Woonbaby', text: 'WOONBABY LOVES YOU SO MUCH! MORE THAN SNOW LOVES WINTER!' },
    ],
  },
  {
    id: 'woonbaby_high_10',
    mascotId: MascotId.WOONBABY,
    conditions: { friendship: { min: 7 } },
    lines: [
      { speaker: 'Woonbaby', text: 'YOU AND WOONBABY! CONNECTED FOREVER!' },
      { speaker: 'Woonbaby', text: 'NOTHING CAN BREAK THIS BOND! HEART SAYS SO!' },
    ],
  },

  // Location: Snowman Kingdom
  {
    id: 'woonbaby_snowman_1',
    mascotId: MascotId.WOONBABY,
    conditions: { location: [MapId.SNOWMAN_KINGDOM] },
    lines: [
      { speaker: 'Woonbaby', text: 'WELCOME TO WOONBABY\'S KINGDOM! ISN\'T IT BEAUTIFUL?' },
    ],
  },
  {
    id: 'woonbaby_snowman_2',
    mascotId: MascotId.WOONBABY,
    conditions: { location: [MapId.SNOWMAN_KINGDOM] },
    lines: [
      { speaker: 'Woonbaby', text: 'SNOW IS PERFECT! MAKES EVERYTHING PEACEFUL!' },
    ],
  },
  {
    id: 'woonbaby_snowman_3',
    mascotId: MascotId.WOONBABY,
    conditions: { location: [MapId.SNOWMAN_KINGDOM], friendship: { min: 5 } },
    lines: [
      { speaker: 'Woonbaby', text: 'WOONBABY IS HONORED YOU VISIT HOME!' },
      { speaker: 'Woonbaby', text: 'STAY AS LONG AS YOU WANT!' },
    ],
  },
  {
    id: 'woonbaby_snowman_4',
    mascotId: MascotId.WOONBABY,
    conditions: { location: [MapId.SNOWMAN_KINGDOM] },
    lines: [
      { speaker: 'Woonbaby', text: 'ALL SNOWMEN HERE ARE WOONBABY\'S FRIENDS!' },
    ],
  },
  {
    id: 'woonbaby_snowman_5',
    mascotId: MascotId.WOONBABY,
    conditions: { location: [MapId.SNOWMAN_KINGDOM], friendship: { min: 7 } },
    lines: [
      { speaker: 'Woonbaby', text: 'THIS PLACE FEELS LIKE TRUE HOME... WHEN YOU\'RE HERE!' },
    ],
  },

  // Location: Village
  {
    id: 'woonbaby_village_1',
    mascotId: MascotId.WOONBABY,
    conditions: { location: [MapId.VILLAGE] },
    lines: [
      { speaker: 'Woonbaby', text: 'VILLAGE IS WARM! NOT USED TO IT! BUT NICE!' },
    ],
  },
  {
    id: 'woonbaby_village_2',
    mascotId: MascotId.WOONBABY,
    conditions: { location: [MapId.VILLAGE] },
    lines: [
      { speaker: 'Woonbaby', text: 'SO MANY PEOPLE! WOONBABY WANTS TO HUG EVERYONE!' },
    ],
  },
  {
    id: 'woonbaby_village_3',
    mascotId: MascotId.WOONBABY,
    conditions: { location: [MapId.VILLAGE], friendship: { min: 4 } },
    lines: [
      { speaker: 'Woonbaby', text: 'WOONBABY COMES TO VILLAGE TO SEE YOU!' },
    ],
  },
  {
    id: 'woonbaby_village_4',
    mascotId: MascotId.WOONBABY,
    conditions: { location: [MapId.VILLAGE] },
    lines: [
      { speaker: 'Woonbaby', text: 'EVERYONE HERE HAS WARM HEARTS! WOONBABY CAN FEEL!' },
    ],
  },
  {
    id: 'woonbaby_village_5',
    mascotId: MascotId.WOONBABY,
    conditions: { location: [MapId.VILLAGE], friendship: { min: 7 } },
    lines: [
      { speaker: 'Woonbaby', text: 'VILLAGE IS NICE! BUT ANYWHERE IS NICE WITH YOU!' },
    ],
  },

  // Time: Morning
  {
    id: 'woonbaby_morning_1',
    mascotId: MascotId.WOONBABY,
    conditions: { timeOfDay: ['morning'] },
    lines: [
      { speaker: 'Woonbaby', text: 'GOOD MORNING! WOONBABY IS READY FOR NEW DAY!' },
    ],
  },
  {
    id: 'woonbaby_morning_2',
    mascotId: MascotId.WOONBABY,
    conditions: { timeOfDay: ['morning'], friendship: { min: 5 } },
    lines: [
      { speaker: 'Woonbaby', text: 'MORNINGS ARE BETTER WHEN FRIEND IS HERE!' },
    ],
  },

  // Time: Afternoon
  {
    id: 'woonbaby_afternoon_1',
    mascotId: MascotId.WOONBABY,
    conditions: { timeOfDay: ['afternoon'] },
    lines: [
      { speaker: 'Woonbaby', text: 'AFTERNOON! TIME TO SPREAD LOVE!' },
    ],
  },
  {
    id: 'woonbaby_afternoon_2',
    mascotId: MascotId.WOONBABY,
    conditions: { timeOfDay: ['afternoon'], friendship: { min: 6 } },
    lines: [
      { speaker: 'Woonbaby', text: 'WANT TO HELP WOONBABY DELIVER HUGS?' },
    ],
  },

  // Time: Evening
  {
    id: 'woonbaby_evening_1',
    mascotId: MascotId.WOONBABY,
    conditions: { timeOfDay: ['evening'] },
    lines: [
      { speaker: 'Woonbaby', text: 'EVENING! DAY IS ENDING! WOONBABY HAD FUN!' },
    ],
  },
  {
    id: 'woonbaby_evening_2',
    mascotId: MascotId.WOONBABY,
    conditions: { timeOfDay: ['evening'], friendship: { min: 7 } },
    lines: [
      { speaker: 'Woonbaby', text: 'BEST PART OF DAY WAS SEEING YOU!' },
    ],
  },

  // Time: Night
  {
    id: 'woonbaby_night_1',
    mascotId: MascotId.WOONBABY,
    conditions: { timeOfDay: ['night'] },
    lines: [
      { speaker: 'Woonbaby', text: 'NIGHT TIME! SNOW GLOWS IN MOONLIGHT!' },
    ],
  },
  {
    id: 'woonbaby_night_2',
    mascotId: MascotId.WOONBABY,
    conditions: { timeOfDay: ['night'], friendship: { min: 7 } },
    lines: [
      { speaker: 'Woonbaby', text: 'WOONBABY CAN\'T SLEEP! TOO EXCITED ABOUT TOMORROW!' },
      { speaker: 'Woonbaby', text: 'BECAUSE WILL SEE YOU AGAIN!' },
    ],
  },
];

// =============================================================
// STORY-AWARE DIALOGUES
// These dialogues trigger based on story progression
// =============================================================

/**
 * Story dialogues that reference main story events and progression
 */
const STORY_DIALOGUES: Dialogue[] = [
  // ============ STAGE 3: After first fragment found ============
  {
    id: 'catbbi_stage3_memory',
    mascotId: MascotId.CATBBI,
    conditions: { storyStage: { min: StoryStage.STAGE_3 }, flag: 'first_dream_viewed' },
    priority: 50,
    lines: [
      { speaker: 'Catbbi', text: '*rubs eyes* I had the strangest dream last night...' },
      { speaker: 'Catbbi', text: 'Six lights circling... it felt so familiar somehow.' },
      { speaker: 'Catbbi', text: 'Have you... have you been dreaming too?' },
    ],
  },
  {
    id: 'dalring_stage3_memory',
    mascotId: MascotId.DALRING,
    conditions: { storyStage: { min: StoryStage.STAGE_3 }, flag: 'first_dream_viewed' },
    priority: 50,
    lines: [
      { speaker: 'Dalring', text: 'Um... have you noticed anything... strange lately?' },
      { speaker: 'Dalring', text: 'I keep finding myself staring at old things...' },
      { speaker: 'Dalring', text: 'Like I\'m trying to remember something I never knew.' },
    ],
  },
  {
    id: 'myngmyng_stage3_memory',
    mascotId: MascotId.MYNGMYNG,
    conditions: { storyStage: { min: StoryStage.STAGE_3 }, flag: 'first_dream_viewed' },
    priority: 50,
    lines: [
      { speaker: 'MyngMyng', text: 'Yo! Something weird is happening!' },
      { speaker: 'MyngMyng', text: 'I had this dream where I was HUGE and glowing!' },
      { speaker: 'MyngMyng', text: 'It was... actually kind of awesome?' },
    ],
  },
  {
    id: 'hantatpung_stage3_memory',
    mascotId: MascotId.HANTATPUNG,
    conditions: { storyStage: { min: StoryStage.STAGE_3 }, flag: 'first_dream_viewed' },
    priority: 50,
    lines: [
      { speaker: 'Hantatpung', text: '*removes sunglasses* You\'ve been finding things.' },
      { speaker: 'Hantatpung', text: 'Fragments of something. I can sense it.' },
      { speaker: 'Hantatpung', text: 'Keep looking. The truth is out there.' },
    ],
  },
  {
    id: 'samhani_stage3_memory',
    mascotId: MascotId.SAMHANI,
    conditions: { storyStage: { min: StoryStage.STAGE_3 }, flag: 'first_dream_viewed' },
    priority: 50,
    lines: [
      { speaker: 'Samhani', text: '*dreamy smile* The dreams are changing...' },
      { speaker: 'Samhani', text: 'I see bridges between worlds... and you\'re walking on them.' },
      { speaker: 'Samhani', text: 'Keep finding the shiny things. They\'re important.' },
    ],
  },
  {
    id: 'woonbaby_stage3_memory',
    mascotId: MascotId.WOONBABY,
    conditions: { storyStage: { min: StoryStage.STAGE_3 }, flag: 'first_dream_viewed' },
    priority: 50,
    lines: [
      { speaker: 'Woonbaby', text: '*sniffles* Something is happening...' },
      { speaker: 'Woonbaby', text: 'I feel... connected to everyone. More than usual.' },
      { speaker: 'Woonbaby', text: 'We all have a purpose. I can feel it in my heart.' },
    ],
  },

  // ============ STAGE 5: After Truth Emerges ============
  {
    id: 'catbbi_stage5_revelation',
    mascotId: MascotId.CATBBI,
    conditions: { storyStage: { min: StoryStage.STAGE_5 }, flag: 'truth_emerges_complete' },
    priority: 60,
    lines: [
      { speaker: 'Catbbi', text: 'Guardian of Order... that was my title.' },
      { speaker: 'Catbbi', text: 'I remember arranging stars. Keeping balance.' },
      { speaker: 'Catbbi', text: '*voice wavering* Why would we give that up?' },
      { speaker: 'Catbbi', text: 'There must have been a reason. Find more fragments, please.' },
    ],
  },
  {
    id: 'dalring_stage5_revelation',
    mascotId: MascotId.DALRING,
    conditions: { storyStage: { min: StoryStage.STAGE_5 }, flag: 'truth_emerges_complete' },
    priority: 60,
    lines: [
      { speaker: 'Dalring', text: 'I was... Guardian of Growth. Patience and nurturing.' },
      { speaker: 'Dalring', text: 'Seeds becoming suns... I remember that.' },
      { speaker: 'Dalring', text: 'But something happened. Something that made us choose to forget.' },
      { speaker: 'Dalring', text: 'Whatever it was... it must have been terrible.' },
    ],
  },
  {
    id: 'myngmyng_stage5_revelation',
    mascotId: MascotId.MYNGMYNG,
    conditions: { storyStage: { min: StoryStage.STAGE_5 }, flag: 'truth_emerges_complete' },
    priority: 60,
    lines: [
      { speaker: 'MyngMyng', text: 'DUDE! I was the Guardian of Spirit!' },
      { speaker: 'MyngMyng', text: 'I could make dead stars come back to life!' },
      { speaker: 'MyngMyng', text: '...Why did we give that up? That sounds AWESOME!' },
      { speaker: 'MyngMyng', text: 'We need answers. Keep digging, okay?' },
    ],
  },
  {
    id: 'hantatpung_stage5_revelation',
    mascotId: MascotId.HANTATPUNG,
    conditions: { storyStage: { min: StoryStage.STAGE_5 }, flag: 'truth_emerges_complete' },
    priority: 60,
    lines: [
      { speaker: 'Hantatpung', text: 'Guardian of Wisdom. I could see all possibilities.' },
      { speaker: 'Hantatpung', text: 'Now I understand the weight I feel.' },
      { speaker: 'Hantatpung', text: 'We chose to forget. And I think I\'m starting to remember why.' },
      { speaker: 'Hantatpung', text: 'The fragments will reveal everything. Keep searching.' },
    ],
  },
  {
    id: 'samhani_stage5_revelation',
    mascotId: MascotId.SAMHANI,
    conditions: { storyStage: { min: StoryStage.STAGE_5 }, flag: 'truth_emerges_complete' },
    priority: 60,
    lines: [
      { speaker: 'Samhani', text: '*eyes wide* Guardian of Wonder...' },
      { speaker: 'Samhani', text: 'I built bridges between dreams and reality.' },
      { speaker: 'Samhani', text: 'I can almost... almost see what happened.' },
      { speaker: 'Samhani', text: 'The fragments are calling to each other. Find them all.' },
    ],
  },
  {
    id: 'woonbaby_stage5_revelation',
    mascotId: MascotId.WOONBABY,
    conditions: { storyStage: { min: StoryStage.STAGE_5 }, flag: 'truth_emerges_complete' },
    priority: 60,
    lines: [
      { speaker: 'Woonbaby', text: '*crying softly* Guardian of Connection...' },
      { speaker: 'Woonbaby', text: 'Golden threads binding all life together. That was me.' },
      { speaker: 'Woonbaby', text: 'And we... we gave it all up. For a reason.' },
      { speaker: 'Woonbaby', text: 'I need to know why. Please, keep searching.' },
    ],
  },

  // ============ STAGE 6: After The Fracture ============
  {
    id: 'catbbi_stage6_fracture',
    mascotId: MascotId.CATBBI,
    conditions: { storyStage: { min: StoryStage.STAGE_6 }, flag: 'flashback_11_viewed' },
    priority: 70,
    lines: [
      { speaker: 'Catbbi', text: '*shaking* The Fracture... we sacrificed everything.' },
      { speaker: 'Catbbi', text: 'To save the world from darkness.' },
      { speaker: 'Catbbi', text: 'We gave up our power, our memories...' },
      { speaker: 'Catbbi', text: 'But something is still missing. The final piece.' },
    ],
  },
  {
    id: 'dalring_stage6_fracture',
    mascotId: MascotId.DALRING,
    conditions: { storyStage: { min: StoryStage.STAGE_6 }, flag: 'flashback_11_viewed' },
    priority: 70,
    lines: [
      { speaker: 'Dalring', text: 'The Unmaking... it was consuming everything.' },
      { speaker: 'Dalring', text: 'We had no choice but to seal it with our essence.' },
      { speaker: 'Dalring', text: 'But why do I feel like there\'s more to the story?' },
      { speaker: 'Dalring', text: 'The last fragment... it must hold the answer.' },
    ],
  },
  {
    id: 'myngmyng_stage6_fracture',
    mascotId: MascotId.MYNGMYNG,
    conditions: { storyStage: { min: StoryStage.STAGE_6 }, flag: 'flashback_11_viewed' },
    priority: 70,
    lines: [
      { speaker: 'MyngMyng', text: '*unusually quiet* We saved everyone...' },
      { speaker: 'MyngMyng', text: 'Gave up being cosmic super beings to save the world.' },
      { speaker: 'MyngMyng', text: 'That\'s... that\'s actually pretty cool of us.' },
      { speaker: 'MyngMyng', text: 'But what happens now? When we remember everything?' },
    ],
  },
  {
    id: 'hantatpung_stage6_fracture',
    mascotId: MascotId.HANTATPUNG,
    conditions: { storyStage: { min: StoryStage.STAGE_6 }, flag: 'flashback_11_viewed' },
    priority: 70,
    lines: [
      { speaker: 'Hantatpung', text: 'I foresaw this moment, once upon a time.' },
      { speaker: 'Hantatpung', text: 'The day someone would help us remember.' },
      { speaker: 'Hantatpung', text: 'The final fragment will force a choice.' },
      { speaker: 'Hantatpung', text: 'Be ready for what comes next.' },
    ],
  },
  {
    id: 'samhani_stage6_fracture',
    mascotId: MascotId.SAMHANI,
    conditions: { storyStage: { min: StoryStage.STAGE_6 }, flag: 'flashback_11_viewed' },
    priority: 70,
    lines: [
      { speaker: 'Samhani', text: '*trembling* We chose to become mortal...' },
      { speaker: 'Samhani', text: 'To learn what it means to truly love without duty.' },
      { speaker: 'Samhani', text: 'And you... you\'ve helped us find it.' },
      { speaker: 'Samhani', text: 'One more fragment. Then we decide our future.' },
    ],
  },
  {
    id: 'woonbaby_stage6_fracture',
    mascotId: MascotId.WOONBABY,
    conditions: { storyStage: { min: StoryStage.STAGE_6 }, flag: 'flashback_11_viewed' },
    priority: 70,
    lines: [
      { speaker: 'Woonbaby', text: '*wiping tears* We sacrificed everything...' },
      { speaker: 'Woonbaby', text: 'Not because we had to. Because we CHOSE to.' },
      { speaker: 'Woonbaby', text: 'And now... now we have to choose again.' },
      { speaker: 'Woonbaby', text: 'Whatever you decide... we trust you.' },
    ],
  },

  // ============ STAGE 7: Ready for Ending ============
  {
    id: 'catbbi_stage7_ready',
    mascotId: MascotId.CATBBI,
    conditions: { storyStage: { min: StoryStage.STAGE_7 }, flag: 'ready_for_ending' },
    priority: 80,
    lines: [
      { speaker: 'Catbbi', text: 'All the fragments... they\'re calling us.' },
      { speaker: 'Catbbi', text: 'Visit the shrine when you\'re ready.' },
      { speaker: 'Catbbi', text: 'We\'ll all be there. To make the final choice.' },
    ],
  },
  {
    id: 'dalring_stage7_ready',
    mascotId: MascotId.DALRING,
    conditions: { storyStage: { min: StoryStage.STAGE_7 }, flag: 'ready_for_ending' },
    priority: 80,
    lines: [
      { speaker: 'Dalring', text: 'The time has come. All memories restored.' },
      { speaker: 'Dalring', text: 'Head to the shrine at night when you\'re ready.' },
      { speaker: 'Dalring', text: 'We\'ll face whatever comes... together.' },
    ],
  },
  {
    id: 'myngmyng_stage7_ready',
    mascotId: MascotId.MYNGMYNG,
    conditions: { storyStage: { min: StoryStage.STAGE_7 }, flag: 'ready_for_ending' },
    priority: 80,
    lines: [
      { speaker: 'MyngMyng', text: 'This is it! The big finale!' },
      { speaker: 'MyngMyng', text: 'Shrine. Night. Epic conclusion!' },
      { speaker: 'MyngMyng', text: 'I\'m actually kind of nervous... but let\'s do this!' },
    ],
  },
  {
    id: 'hantatpung_stage7_ready',
    mascotId: MascotId.HANTATPUNG,
    conditions: { storyStage: { min: StoryStage.STAGE_7 }, flag: 'ready_for_ending' },
    priority: 80,
    lines: [
      { speaker: 'Hantatpung', text: 'The final moment approaches.' },
      { speaker: 'Hantatpung', text: 'The shrine, at midnight, under the stars.' },
      { speaker: 'Hantatpung', text: 'All paths lead to this point. Choose wisely.' },
    ],
  },
  {
    id: 'samhani_stage7_ready',
    mascotId: MascotId.SAMHANI,
    conditions: { storyStage: { min: StoryStage.STAGE_7 }, flag: 'ready_for_ending' },
    priority: 80,
    lines: [
      { speaker: 'Samhani', text: '*eyes glowing softly* Dreams and reality merge...' },
      { speaker: 'Samhani', text: 'The shrine calls to us all. At night.' },
      { speaker: 'Samhani', text: 'Whatever you choose... it will be beautiful.' },
    ],
  },
  {
    id: 'woonbaby_stage7_ready',
    mascotId: MascotId.WOONBABY,
    conditions: { storyStage: { min: StoryStage.STAGE_7 }, flag: 'ready_for_ending' },
    priority: 80,
    lines: [
      { speaker: 'Woonbaby', text: '*hopeful smile* It\'s time.' },
      { speaker: 'Woonbaby', text: 'The shrine awaits us. All of us.' },
      { speaker: 'Woonbaby', text: 'No matter what happens... thank you. For everything.' },
    ],
  },

  // ============ Hint dialogues about fragments ============
  {
    id: 'catbbi_hint_fragment',
    mascotId: MascotId.CATBBI,
    conditions: { storyStage: { min: StoryStage.STAGE_1, max: StoryStage.STAGE_2 }, friendship: { min: 4 } },
    priority: 40,
    lines: [
      { speaker: 'Catbbi', text: 'Have you visited the village shrine?' },
      { speaker: 'Catbbi', text: 'There\'s something... strange there. I can\'t explain it.' },
    ],
  },
  {
    id: 'dalring_hint_fragment',
    mascotId: MascotId.DALRING,
    conditions: { storyStage: { min: StoryStage.STAGE_1, max: StoryStage.STAGE_2 }, friendship: { min: 4 } },
    priority: 40,
    lines: [
      { speaker: 'Dalring', text: 'I keep finding myself at the shrine...' },
      { speaker: 'Dalring', text: 'There\'s something glowing there. Did you see it?' },
    ],
  },
  {
    id: 'samhani_hint_fragment',
    mascotId: MascotId.SAMHANI,
    conditions: { storyStage: { min: StoryStage.STAGE_1, max: StoryStage.STAGE_2 }, friendship: { min: 4 } },
    priority: 40,
    lines: [
      { speaker: 'Samhani', text: '*whispering* The light at the shrine calls to you...' },
      { speaker: 'Samhani', text: 'Touch it. See what happens...' },
    ],
  },
];

// Export all dialogues
export const ALL_DIALOGUES: Dialogue[] = [
  ...CATBBI_DIALOGUES,
  ...DALRING_DIALOGUES,
  ...MYNGMYNG_DIALOGUES,
  ...HANTATPUNG_DIALOGUES,
  ...SAMHANI_DIALOGUES,
  ...WOONBABY_DIALOGUES,
  ...STORY_DIALOGUES,
];

/**
 * Helper function to get all dialogues for a specific mascot
 */
export function getDialoguesForMascot(mascotId: MascotId): Dialogue[] {
  return ALL_DIALOGUES.filter(d => d.mascotId === mascotId);
}

/**
 * Helper function to check if dialogue conditions are met
 */
export function meetsConditions(
  dialogue: Dialogue,
  context: {
    friendship: number;
    hour: number;
    mapId: MapId;
    hasFlag?: (flag: string) => boolean;
    isFirstMeeting?: boolean;
    storyStage?: StoryStage;
  }
): boolean {
  if (!dialogue.conditions) return true;

  const cond = dialogue.conditions;

  // Check first meeting
  if (cond.isFirstMeeting !== undefined && cond.isFirstMeeting !== context.isFirstMeeting) {
    return false;
  }

  // Check friendship
  if (cond.friendship) {
    if (cond.friendship.min !== undefined && context.friendship < cond.friendship.min) {
      return false;
    }
    if (cond.friendship.max !== undefined && context.friendship > cond.friendship.max) {
      return false;
    }
  }

  // Check time of day
  if (cond.timeOfDay && cond.timeOfDay.length > 0) {
    const currentTime = getTimeOfDay(context.hour);
    if (!cond.timeOfDay.includes(currentTime)) {
      return false;
    }
  }

  // Check location
  if (cond.location && cond.location.length > 0) {
    if (!cond.location.includes(context.mapId)) {
      return false;
    }
  }

  // Check single flag
  if (cond.flag && context.hasFlag) {
    if (!context.hasFlag(cond.flag)) {
      return false;
    }
  }

  // Check multiple flags (all must be true)
  if (cond.flags && cond.flags.length > 0 && context.hasFlag) {
    for (const flag of cond.flags) {
      if (!context.hasFlag(flag)) {
        return false;
      }
    }
  }

  // Check story stage
  if (cond.storyStage && context.storyStage !== undefined) {
    if (cond.storyStage.min !== undefined && context.storyStage < cond.storyStage.min) {
      return false;
    }
    if (cond.storyStage.max !== undefined && context.storyStage > cond.storyStage.max) {
      return false;
    }
  }

  return true;
}

/**
 * Select random dialogue from matching options
 */
export function selectDialogue(
  mascotId: MascotId,
  context: {
    friendship: number;
    hour: number;
    mapId: MapId;
    hasFlag?: (flag: string) => boolean;
    isFirstMeeting?: boolean;
    storyStage?: StoryStage;
  }
): Dialogue | null {
  const mascotDialogues = getDialoguesForMascot(mascotId);
  const matching = mascotDialogues.filter(d => meetsConditions(d, context));

  if (matching.length === 0) return null;

  // Sort by priority (higher = more important)
  matching.sort((a, b) => (b.priority || 0) - (a.priority || 0));

  // Return highest priority, or random if tied
  const highestPriority = matching[0].priority || 0;
  const topMatches = matching.filter(d => (d.priority || 0) === highestPriority);

  return topMatches[Math.floor(Math.random() * topMatches.length)];
}
