import { MascotId, getMascotName } from './mascots';

/**
 * Hangout request message with responses
 */
export interface HangoutRequest {
  text: string;
  responses: string[];
}

/**
 * Birthday reminder message with responses
 */
export interface BirthdayReminder {
  text: string;
  responses: string[];
}

/**
 * Event announcement message with responses
 */
export interface EventAnnouncement {
  text: string;
  responses: string[];
}

/**
 * Hangout request templates per mascot - Themed to their personality
 */
export const HANGOUT_REQUESTS: Record<MascotId, HangoutRequest[]> = {
  // CATBBI - Organization/cleaning themed (ORGANIZED personality)
  [MascotId.CATBBI]: [
    {
      text: "Hey, I'm reorganizing my schedule today and I have a slot open. Want to hang out and help me clean the community center?",
      responses: ["Sure, sounds productive!", "Maybe another time..."],
    },
    {
      text: "I noticed your farm could use some organizing. I could come over and we could work on it together. Interested?",
      responses: ["That would be helpful!", "I'll manage on my own."],
    },
    {
      text: "The weather looks perfect for some outdoor work. Care to join me for a walk around town? I like keeping an eye on things.",
      responses: ["Let's go!", "Not today."],
    },
    {
      text: "I'm making my rounds to check on everyone. You're on my list. Want to spend some time together?",
      responses: ["I'd love that!", "I'm busy right now."],
    },
    {
      text: "Free today? I know a nice spot where we can sit and... well, just be. Even I need a break sometimes.",
      responses: ["Sounds nice!", "Rain check?"],
    },
  ],

  // DALRING - Shy fishing/baking themed (SHY personality)
  [MascotId.DALRING]: [
    {
      text: "U-um... I was wondering if maybe... you'd like to go fishing with me today? Only if you want to, of course!",
      responses: ["I'd love to!", "Maybe later..."],
    },
    {
      text: "I made too many donuts again... W-would you like to come over and help me eat them? Please?",
      responses: ["Donuts? Yes please!", "I'm not hungry right now."],
    },
    {
      text: "The fish are really active today at my favorite spot. I-if you're not busy, we could... hang out there?",
      responses: ["Let's go fishing!", "Another time perhaps."],
    },
    {
      text: "I found a quiet place by the water... It's really peaceful. Would you... um... want to see it with me?",
      responses: ["Show me!", "I have other plans."],
    },
    {
      text: "O-oh! I saw you from my window. I was about to bake something. Want to join me? I could use the company...",
      responses: ["That sounds fun!", "Sorry, I can't today."],
    },
  ],

  // MYNGMYNG - Energetic exploring/mining themed (OUTGOING personality)
  [MascotId.MYNGMYNG]: [
    {
      text: "HEY! Wanna go explore the mines with me? I heard there's cool stuff down there! HAHA let's GO!",
      responses: ["Let's do it!", "Maybe later, too loud..."],
    },
    {
      text: "Dude! I found this AMAZING trail yesterday. We gotta check it out together! You in?!",
      responses: ["Sounds exciting!", "Not right now."],
    },
    {
      text: "I'm SO bored sitting around. Let's hang out and do something FUN! What do you say?",
      responses: ["I'm down!", "I need some quiet time."],
    },
    {
      text: "HAHA okay okay, hear me out - what if we went rock climbing today? No? Just hanging out? That works too!",
      responses: ["Let's hang!", "I'll pass this time."],
    },
    {
      text: "Yo! Perfect timing! I was just thinking about you. Want to grab some food and chat? My treat!",
      responses: ["Sure, I'm hungry!", "Maybe another day."],
    },
  ],

  // HANTATPUNG - Mysterious/photo themed (MYSTERIOUS personality)
  [MascotId.HANTATPUNG]: [
    {
      text: "...The light is perfect today. I'm going out to take photos. Care to join me?",
      responses: ["I'll come along.", "Not my thing."],
    },
    {
      text: "I found something... interesting. Want to see? Bring snacks.",
      responses: ["Intriguing... I'm in.", "I'll skip this one."],
    },
    {
      text: "...Free today? I know a spot no one else knows about. Could be fun.",
      responses: ["Show me this spot.", "I'm good, thanks."],
    },
    {
      text: "The shadows look good today. Perfect for... hanging out. You coming?",
      responses: ["Sounds cool.", "Too mysterious for me."],
    },
    {
      text: "I need a photography subject. You'll do. Come with me if you want.",
      responses: ["I'm honored!", "Find someone else."],
    },
  ],

  // SAMHANI - Fish/sparkle themed (UNPREDICTABLE personality)
  [MascotId.SAMHANI]: [
    {
      text: "The fish are calling to me today! My antenna is tingling. Want to go see them with me?",
      responses: ["That sounds fun!", "Fish aren't my thing."],
    },
    {
      text: "I discovered a shiny thing! Very sparkly. Come look at it with me? Please?",
      responses: ["I love shiny things!", "Maybe later."],
    },
    {
      text: "Human! I mean... friend! The underwater currents feel interesting today. Shall we investigate?",
      responses: ["Let's investigate!", "I'll stay on land."],
    },
    {
      text: "My antenna detected unusual energy today. It might be friendship energy. Want to hang out and test this theory?",
      responses: ["For science!", "Too weird for me."],
    },
    {
      text: "I need to feed my fish collection. It's... a lot of fish. Company would be nice while I do it.",
      responses: ["I love fish!", "That's a lot of fish..."],
    },
  ],

  // WOONBABY - Enthusiastic friendship themed (EMOTIONAL personality)
  [MascotId.WOONBABY]: [
    {
      text: "FRIEND!! I missed you SO much!! Can we PLEASE hang out today?! I have so much to tell you!!",
      responses: ["Of course!", "Maybe calm down first..."],
    },
    {
      text: "It's been SO LONG since we spent time together! (It's been one day but still!) Let's hang out!!",
      responses: ["Let's do it!", "I need some space."],
    },
    {
      text: "I made you something! It's a friendship craft! Come over and I'll show you! PLEASE?!",
      responses: ["Aww, I'm coming!", "Later maybe?"],
    },
    {
      text: "The snow is PERFECT today for building snowpeople!! Will you build one with me?! PLEASE PLEASE PLEASE!!",
      responses: ["Sounds fun!", "It's too cold..."],
    },
    {
      text: "I was thinking about how great our friendship is and now I'm emotional... Can we hang out? I need a hug!",
      responses: ["Hugs incoming!", "Give me a moment."],
    },
  ],
};

/**
 * Birthday reminder templates per mascot
 */
export const BIRTHDAY_REMINDERS: Record<MascotId, BirthdayReminder[]> = {
  [MascotId.CATBBI]: [
    {
      text: "Just a reminder - it's my birthday today. I've organized a small gathering if you'd like to attend.",
      responses: ["Happy Birthday!", "I'll try to stop by."],
    },
    {
      text: "I don't usually make a big deal of these things, but... it's my birthday. No pressure though.",
      responses: ["Happy Birthday, Catbbi!", "Thanks for letting me know."],
    },
  ],
  [MascotId.DALRING]: [
    {
      text: "O-oh, um... it's my birthday today. I made donuts for everyone. If you want some, that is...",
      responses: ["Happy Birthday!", "I'll come for donuts!"],
    },
    {
      text: "Today is... my special day. I-I'd really like it if you could visit me. No pressure!",
      responses: ["Happy Birthday, Dalring!", "I'll be there!"],
    },
  ],
  [MascotId.MYNGMYNG]: [
    {
      text: "YO IT'S MY BIRTHDAY!! PARTY AT MY PLACE!! You HAVE to come! HAHA!",
      responses: ["HAPPY BIRTHDAY!", "Party time!"],
    },
    {
      text: "GUESS WHAT DAY IT IS?! MY BIRTHDAY BABY!! Let's celebrate TOGETHER!",
      responses: ["Let's party!", "Happy Birthday, MyngMyng!"],
    },
  ],
  [MascotId.HANTATPUNG]: [
    {
      text: "...It's my birthday. Don't make it weird. But you can visit if you want.",
      responses: ["Happy Birthday!", "I'll stop by."],
    },
    {
      text: "Another year older. Another year... wiser? Anyway, come by if you're free today.",
      responses: ["Happy Birthday, Hantatpung!", "See you later."],
    },
  ],
  [MascotId.SAMHANI]: [
    {
      text: "The stars have aligned! It is the anniversary of my arrival day! Will you celebrate with me?",
      responses: ["Happy Birthday!", "What a special day!"],
    },
    {
      text: "Today marks another orbit around your sun since my existence began! Join me in celebration?",
      responses: ["Happy Birthday, Samhani!", "I'll be there!"],
    },
  ],
  [MascotId.WOONBABY]: [
    {
      text: "IT'S MY BIRTHDAY!! I'M SO HAPPY!! PLEASE COME CELEBRATE WITH ME!! *happy crying*",
      responses: ["HAPPY BIRTHDAY!", "Aww, don't cry!"],
    },
    {
      text: "BEST DAY EVER!! IT'S MY BIRTHDAY!! I need ALL my friends there!! That means YOU!!",
      responses: ["Happy Birthday, Woonbaby!", "Wouldn't miss it!"],
    },
  ],
};

/**
 * Event announcement templates per mascot
 */
export const EVENT_ANNOUNCEMENTS: Record<MascotId, EventAnnouncement[]> = {
  [MascotId.CATBBI]: [
    {
      text: "There's a town meeting scheduled for today. I've organized the agenda. You should attend.",
      responses: ["I'll be there.", "Thanks for the heads up."],
    },
  ],
  [MascotId.DALRING]: [
    {
      text: "U-um... there's a fishing tournament today. I-I'm entering. Maybe you could watch?",
      responses: ["Good luck!", "I'll cheer for you!"],
    },
  ],
  [MascotId.MYNGMYNG]: [
    {
      text: "BIG NEWS! There's a festival happening TODAY! We GOTTA go! It's gonna be EPIC!",
      responses: ["Let's go!", "Sounds fun!"],
    },
  ],
  [MascotId.HANTATPUNG]: [
    {
      text: "...Something interesting is happening in town today. Worth checking out.",
      responses: ["I'm intrigued.", "Tell me more."],
    },
  ],
  [MascotId.SAMHANI]: [
    {
      text: "The celestial energy is strong today! A special event is occurring! We must observe!",
      responses: ["Exciting!", "What kind of event?"],
    },
  ],
  [MascotId.WOONBABY]: [
    {
      text: "THERE'S A SPECIAL EVENT TODAY!! I'M SO EXCITED!! LET'S GO TOGETHER!!",
      responses: ["Let's go!", "So much enthusiasm!"],
    },
  ],
};

/**
 * Get a random hangout request for a mascot
 * @param mascotId - The mascot to get a request from
 * @returns Random hangout request or null if none available
 */
export function getRandomHangoutRequest(mascotId: MascotId): HangoutRequest | null {
  const requests = HANGOUT_REQUESTS[mascotId];
  if (!requests || requests.length === 0) return null;

  const index = Math.floor(Math.random() * requests.length);
  return requests[index];
}

/**
 * Get all hangout requests for a mascot
 * @param mascotId - The mascot to get requests from
 * @returns Array of hangout requests
 */
export function getAllHangoutRequests(mascotId: MascotId): HangoutRequest[] {
  return HANGOUT_REQUESTS[mascotId] || [];
}

/**
 * Get a random birthday reminder for a mascot
 * @param mascotId - The mascot to get a reminder from
 * @returns Random birthday reminder or null if none available
 */
export function getRandomBirthdayReminder(mascotId: MascotId): BirthdayReminder | null {
  const reminders = BIRTHDAY_REMINDERS[mascotId];
  if (!reminders || reminders.length === 0) return null;

  const index = Math.floor(Math.random() * reminders.length);
  return reminders[index];
}

/**
 * Get all birthday reminders for a mascot
 * @param mascotId - The mascot to get reminders from
 * @returns Array of birthday reminders
 */
export function getAllBirthdayReminders(mascotId: MascotId): BirthdayReminder[] {
  return BIRTHDAY_REMINDERS[mascotId] || [];
}

/**
 * Get a random event announcement for a mascot
 * @param mascotId - The mascot to get an announcement from
 * @returns Random event announcement or null if none available
 */
export function getRandomEventAnnouncement(mascotId: MascotId): EventAnnouncement | null {
  const announcements = EVENT_ANNOUNCEMENTS[mascotId];
  if (!announcements || announcements.length === 0) return null;

  const index = Math.floor(Math.random() * announcements.length);
  return announcements[index];
}

/**
 * Get all event announcements for a mascot
 * @param mascotId - The mascot to get announcements from
 * @returns Array of event announcements
 */
export function getAllEventAnnouncements(mascotId: MascotId): EventAnnouncement[] {
  return EVENT_ANNOUNCEMENTS[mascotId] || [];
}

/**
 * Get formatted sender name for message display
 * @param mascotId - The mascot ID
 * @returns Formatted name string
 */
export function getFormattedSender(mascotId: MascotId): string {
  return getMascotName(mascotId);
}

/**
 * Get total request count for a mascot (all types)
 * @param mascotId - The mascot to count
 * @returns Total number of request/announcement templates
 */
export function getTotalRequestCount(mascotId: MascotId): number {
  const hangouts = HANGOUT_REQUESTS[mascotId]?.length || 0;
  const birthdays = BIRTHDAY_REMINDERS[mascotId]?.length || 0;
  const events = EVENT_ANNOUNCEMENTS[mascotId]?.length || 0;
  return hangouts + birthdays + events;
}
