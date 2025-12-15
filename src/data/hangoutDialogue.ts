import { MascotId } from './mascots';

/**
 * Types of comments mascots can make during hangouts
 */
export enum HangoutCommentType {
  START = 'START', // When hangout begins
  END_GREAT = 'END_GREAT', // Great hangout (5+ activities)
  END_GOOD = 'END_GOOD', // Good hangout (2-4 activities)
  END_SHORT = 'END_SHORT', // Short hangout (0-1 activities)
  FARMING = 'FARMING', // During farming
  MINING = 'MINING', // During mining
  FISHING = 'FISHING', // During fishing
  EXPLORING = 'EXPLORING', // While exploring
  EATING = 'EATING', // During meals
  TALKING = 'TALKING', // Heart-to-heart talks
  IDLE = 'IDLE', // Random idle comments
}

/**
 * Dialogue lines for each mascot by comment type
 */
type MascotDialogue = Record<HangoutCommentType, string[]>;

/**
 * All hangout dialogue organized by mascot and comment type
 */
export const HANGOUT_DIALOGUE: Record<MascotId, MascotDialogue> = {
  // =========================================================
  // CATBBI - Guardian of Order (Organized, caring underneath)
  // =========================================================
  [MascotId.CATBBI]: {
    [HangoutCommentType.START]: [
      "Alright, let's make this hangout efficient. I have a schedule to keep.",
      "I suppose spending time together could be... productive.",
      "Fine, but we're doing things properly. No shortcuts.",
      "Let's go. And try to keep up with my pace.",
      "*adjusts collar* Ready when you are.",
    ],
    [HangoutCommentType.END_GREAT]: [
      "That was... surprisingly enjoyable. We make a good team.",
      "I'll admit it - today was actually fun. Don't tell anyone I said that.",
      "Efficient AND enjoyable. My kind of day.",
      "We should do this again. Same time next week? I'll pencil you in.",
      "*small smile* You're not so bad to hang out with.",
    ],
    [HangoutCommentType.END_GOOD]: [
      "A satisfactory outing. Thank you for your company.",
      "That was nice. Perhaps we can do more next time.",
      "Not bad. You're getting better at this whole 'friend' thing.",
      "I enjoyed myself. More than I expected to, honestly.",
      "Until next time. ...Take care of yourself.",
    ],
    [HangoutCommentType.END_SHORT]: [
      "Oh, leaving already? I suppose you have things to do.",
      "That was brief. Did I do something wrong?",
      "Hmph. Fine. See you around then.",
      "I... was hoping we'd spend more time together. Never mind.",
      "*looks away* Well, goodbye then.",
    ],
    [HangoutCommentType.FARMING]: [
      "These rows are uneven. Here, let me organize them properly.",
      "If you water in a systematic pattern, you'll save time.",
      "Look at these crops flourishing under proper care!",
      "I've arranged everything by growth stage. You're welcome.",
      "A well-maintained farm reflects a well-maintained mind.",
    ],
    [HangoutCommentType.MINING]: [
      "Watch your swing. Efficiency is key in mining.",
      "I've catalogued the ore deposits. Follow my lead.",
      "Keep the workspace tidy - even underground.",
      "Those crystals need to be sorted by type and quality.",
      "Mining requires patience and precision. Like everything else.",
    ],
    [HangoutCommentType.FISHING]: [
      "Your technique is sloppy. Here, let me show you.",
      "Fishing requires patience. Something I've had to learn.",
      "I've organized your tackle box. It was a mess.",
      "The fish are biting on the left side. I've been watching.",
      "This is... surprisingly peaceful. Don't ruin it.",
    ],
    [HangoutCommentType.EXPLORING]: [
      "Stay close. I've mapped out the safest routes.",
      "Notice how everything has its place in nature.",
      "We should catalog these plants for future reference.",
      "The ecosystem here is remarkably organized.",
      "Follow me. I know a spot that's worth seeing.",
    ],
    [HangoutCommentType.EATING]: [
      "I've arranged the food by nutritional value. Eat the vegetables first.",
      "This meal is... acceptable. The presentation could be better.",
      "*carefully cuts food into equal portions*",
      "Eating together is... nice. Don't make it weird.",
      "I made a schedule for our meal. We're running 3 minutes behind.",
    ],
    [HangoutCommentType.TALKING]: [
      "I don't usually talk about feelings. But with you, it's... easier.",
      "Thank you for understanding me. Not everyone does.",
      "I care about you. There, I said it. Now let's move on.",
      "Beneath this organized exterior is... also organized. But also feelings.",
      "You're important to me. That's all I'll say about it.",
    ],
    [HangoutCommentType.IDLE]: [
      "Are you going to just stand there? We could be doing something productive.",
      "*organizing nearby items*",
      "I have seventeen things on my to-do list. Just saying.",
      "The weather is nice. I suppose.",
      "Don't think I'm not enjoying this. I just... process things differently.",
    ],
  },

  // =========================================================
  // DALRING - Guardian of Growth (Shy, loves donuts)
  // =========================================================
  [MascotId.DALRING]: {
    [HangoutCommentType.START]: [
      "O-oh! You want to hang out with me? R-really?",
      "*nervous tail wag* This is exciting!",
      "I brought some donuts to share... if you want some.",
      "Let's have a nice, quiet day together.",
      "I'm so happy you asked! Where should we go?",
    ],
    [HangoutCommentType.END_GREAT]: [
      "That was the best day ever! Can we do this again soon?",
      "I had so much fun! Thank you for everything!",
      "*happy wiggle* Best hangout ever!",
      "I'll remember this day forever. You're amazing.",
      "My heart is so full right now. Thank you, friend.",
    ],
    [HangoutCommentType.END_GOOD]: [
      "That was really nice. I'm glad we did this.",
      "Thank you for spending time with me!",
      "I had fun! Even though I was nervous at first...",
      "*small smile* See you next time?",
      "That was lovely. I feel so relaxed now.",
    ],
    [HangoutCommentType.END_SHORT]: [
      "Oh... okay. Maybe next time we can stay longer?",
      "A-already? I was just getting comfortable...",
      "*droopy ears* I understand. You're busy.",
      "That's okay! I'm just happy we spent any time together.",
      "Short but sweet! Like a donut. I-I'll miss you though.",
    ],
    [HangoutCommentType.FARMING]: [
      "I love watching things grow! It's like magic!",
      "Here, let me help water these. Plants are my friends too!",
      "*gently pats soil* Grow big and strong, little ones.",
      "Farming is so peaceful. I could do this all day.",
      "Look! This sprout is reaching for the sun. So cute!",
    ],
    [HangoutCommentType.MINING]: [
      "The caves are scary... but I feel safe with you.",
      "*stays very close* Is that noise normal?",
      "Oh! A shiny rock! Can I keep it?",
      "Mining is hard work, but we make a good team!",
      "These crystals are beautiful in the light...",
    ],
    [HangoutCommentType.FISHING]: [
      "Fishing is so relaxing! I love the sound of water.",
      "*whispers* I think there's a big one down there!",
      "Being by the water reminds me of home...",
      "Can we have a fish-themed donut party later?",
      "Patience is important in fishing. Like in friendship!",
    ],
    [HangoutCommentType.EXPLORING]: [
      "Wow! I've never seen this part of the island before!",
      "L-let me hold onto your arm. Just in case.",
      "Everything is so beautiful out here!",
      "I found a flower! It matches your energy.",
      "*gasp* Look at that view! Worth every step.",
    ],
    [HangoutCommentType.EATING]: [
      "Food tastes better when you share it with a friend!",
      "*happy munching* These donuts are amazing!",
      "I made something special for us. I hope you like it...",
      "Eating together is my favorite activity!",
      "*offers donut* This one's for you. Extra sprinkles!",
    ],
    [HangoutCommentType.TALKING]: [
      "I'm usually too shy to share, but... you make me feel safe.",
      "Thank you for listening to me. It means everything.",
      "I've never had a friend like you before.",
      "Sometimes I feel invisible... but not with you.",
      "*teary-eyed* I'm just really happy right now.",
    ],
    [HangoutCommentType.IDLE]: [
      "This is nice. Just being together.",
      "*softly humming*",
      "Do you think there are donuts in heaven?",
      "I'm having a good time. Are you?",
      "*happy sigh* Perfect day.",
    ],
  },

  // =========================================================
  // MYNGMYNG - Guardian of Spirit (Outgoing, jokes)
  // =========================================================
  [MascotId.MYNGMYNG]: {
    [HangoutCommentType.START]: [
      "WOOHOO! Adventure time! Let's goooo!",
      "Best decision you've made all day! Trust me!",
      "Finally! I was getting bored waiting for you!",
      "Alright, buddy! Time to make some memories!",
      "The party starts NOW! ...We ARE the party!",
    ],
    [HangoutCommentType.END_GREAT]: [
      "EPIC day! We need to do this EVERY day!",
      "That was LEGENDARY! High five! ...Higher! HIGHER!",
      "Best. Hangout. EVER. No debate!",
      "My face hurts from smiling so much. Worth it!",
      "We should write a book about today. Call it 'Awesome: The Day.'",
    ],
    [HangoutCommentType.END_GOOD]: [
      "Good times, good times! Let's do it again soon!",
      "That was fun! But I know we can top it next time!",
      "Solid hangout! I'd give it 8 out of 10 tail wags!",
      "Thanks for hanging! You're cool, you know that?",
      "Until next time! Keep being awesome!",
    ],
    [HangoutCommentType.END_SHORT]: [
      "Wait, that's it? We were just getting started!",
      "Aww, already? But I had so many jokes prepared!",
      "Short and sweet, I guess. Like me! ...Wait, I'm tall.",
      "Okay okay, I get it. Go be responsible or whatever.",
      "*dramatic sigh* Fine. But you owe me a longer hangout!",
    ],
    [HangoutCommentType.FARMING]: [
      "Let's see who can plant more! Ready, set, GO!",
      "I call these crops 'Team Effort!' ...Because we're a team!",
      "Farming joke: What do you call a sleeping dinosaur? A dino-snore! ...Get it?",
      "These veggies are gonna be JACKED!",
      "Watch this speed watering! *splashes self* ...Nailed it.",
    ],
    [HangoutCommentType.MINING]: [
      "TIME TO ROCK! Get it? Because mining? ...I'll see myself out.",
      "I bet there's treasure down here! I can FEEL it!",
      "Mining with a friend is MUCH better than alone!",
      "I found something! Oh wait, that's just a rock. BUT A COOL ROCK!",
      "We're basically treasure hunters! Where's my hat?",
    ],
    [HangoutCommentType.FISHING]: [
      "First one to catch a fish wins... uh... bragging rights!",
      "Why don't fish do well in school? They're always below C-level! HAHA!",
      "I'm gonna catch the BIGGEST fish! For my ego!",
      "The fish can sense my winning energy. They're intimidated.",
      "FISH FIGHT! ...Wait, that came out wrong.",
    ],
    [HangoutCommentType.EXPLORING]: [
      "Adventure awaits! And snacks! I brought snacks!",
      "What's behind that tree? Let's find out! CHARGE!",
      "I love exploring! New places, new friends, new jokes!",
      "According to my calculations... we're lost! EXCITING!",
      "Every path leads somewhere cool. That's science!",
    ],
    [HangoutCommentType.EATING]: [
      "FOOD! The real reason I suggested hanging out!",
      "Why did the cookie go to the doctor? It felt crummy! *ba dum tss*",
      "*inhales food* What? I was hungry!",
      "Eating is my cardio. Lifting food to mouth. Very strenuous.",
      "Best part of any day: snack time. Undebatable.",
    ],
    [HangoutCommentType.TALKING]: [
      "Real talk? You're one of my favorite people. Don't let it go to your head!",
      "Sometimes I joke to hide how much I care. ...Don't tell anyone.",
      "Having someone who gets my humor means everything.",
      "Beneath the jokes is a wolf who really values this friendship.",
      "I'm being serious for once: thank you for being you.",
    ],
    [HangoutCommentType.IDLE]: [
      "So a priest, a rabbi, and a mushroom walk into a bar...",
      "Bored? IMPOSSIBLE when I'm around!",
      "*makes random sound effects*",
      "Want to hear a joke? Too bad, you're getting one anyway!",
      "I'm thinking about thinking. Very philosophical.",
    ],
  },

  // =========================================================
  // HANTATPUNG - Guardian of Wisdom (Mysterious, pranks)
  // =========================================================
  [MascotId.HANTATPUNG]: {
    [HangoutCommentType.START]: [
      "*adjusts sunglasses* ...Let's see what trouble we can find.",
      "Interesting. You chose wisely.",
      "I had a feeling you'd want to hang out today.",
      "...Cool. Follow me. I know some spots.",
      "*cryptic smile* Today will be... memorable.",
    ],
    [HangoutCommentType.END_GREAT]: [
      "...That was actually fun. You exceeded my expectations.",
      "*rare genuine smile* We should do this again.",
      "Not bad. For a mortal. ...That's a compliment.",
      "I documented everything with my camera. For memories.",
      "Today was... significant. Remember that.",
    ],
    [HangoutCommentType.END_GOOD]: [
      "Satisfactory. I enjoyed our time.",
      "*nods* Until next time, friend.",
      "The photos from today will turn out nicely.",
      "You're more interesting than most. That's rare.",
      "...Thanks. For today.",
    ],
    [HangoutCommentType.END_SHORT]: [
      "Hmm. Shorter than I predicted.",
      "...Okay. I have things to do anyway.",
      "*shrugs* Mysterious things await elsewhere.",
      "The universe has other plans, it seems.",
      "Brief encounters can be meaningful too.",
    ],
    [HangoutCommentType.FARMING]: [
      "The earth holds many secrets. Let's uncover some.",
      "*finds hidden seedling* ...Interesting. This shouldn't be here.",
      "I sense good energy in this soil.",
      "Plants respond to intention. Focus yours.",
      "There's a pattern to growth. Most miss it.",
    ],
    [HangoutCommentType.MINING]: [
      "The caves whisper to those who listen.",
      "*finds hidden passage* ...I knew this was here.",
      "Every stone has a story. Can you hear them?",
      "The rarest gems hide in the darkest corners.",
      "I have a map. It's in my head. Trust me.",
    ],
    [HangoutCommentType.FISHING]: [
      "*stares at water mysteriously* ...They're watching us.",
      "Fish are wiser than people think. Like cats.",
      "I once caught a fish that knew my name. ...Maybe.",
      "The water reflects more than images.",
      "Patience. The best things come to those who wait.",
    ],
    [HangoutCommentType.EXPLORING]: [
      "This way. There's something you need to see.",
      "*finds hidden path* Most people walk right past this.",
      "The jungle knows we're here. It's curious.",
      "I've photographed things in these woods that would surprise you.",
      "Every explorer leaves footprints. Make yours meaningful.",
    ],
    [HangoutCommentType.EATING]: [
      "*takes mysterious bite* ...Adequate.",
      "Food tastes different when shared. More... real.",
      "I know a recipe that's older than this island.",
      "*secretly slips extra food onto your plate*",
      "Eating in silence can be its own conversation.",
    ],
    [HangoutCommentType.TALKING]: [
      "I don't show my true self to many. Consider yourself lucky.",
      "Beneath the sunglasses is just another cat who cares too much.",
      "Words are just the surface. You understand the depths.",
      "I've taken thousands of photos. The ones of us are my favorites.",
      "...I trust you. That's not something I say lightly.",
    ],
    [HangoutCommentType.IDLE]: [
      "*takes photo of you* ...For my collection.",
      "The wind changed. Something interesting is coming.",
      "*disappears and reappears behind you* ...Boo.",
      "I was just thinking about the nature of reality. Normal stuff.",
      "*adjusts sunglasses knowingly*",
    ],
  },

  // =========================================================
  // SAMHANI - Guardian of Wonder (Unpredictable, loves fish)
  // =========================================================
  [MascotId.SAMHANI]: {
    [HangoutCommentType.START]: [
      "FISH! I mean... hi! Yes! Hanging out!",
      "*antenna twitch* I sense adventure!",
      "My calculations predict 94.7% chance of fun today!",
      "Greetings, friend-human! Let's do the hangout!",
      "Ooh! Ooh! What are we doing? I'm excited!",
    ],
    [HangoutCommentType.END_GREAT]: [
      "BEST DAY! In my top 47 favorite days EVER!",
      "My heart feels like it's glowing! Is that normal?",
      "We should do this 847 more times! I counted!",
      "Today was scientifically proven to be AMAZING!",
      "*happy alien noises* THANK YOU FRIEND!",
    ],
    [HangoutCommentType.END_GOOD]: [
      "Fun times! My brain is happy!",
      "Good hangout! A+ would recommend!",
      "I learned 12 new things about friendship today!",
      "That was nice! Like finding a new type of fish!",
      "See you next time! I'll be here! Or there! Somewhere!",
    ],
    [HangoutCommentType.END_SHORT]: [
      "Oh! Already? Time moves strangely here...",
      "Brief but meaningful! Like a shooting star!",
      "Okay! I'll just talk to my fish until next time!",
      "That's okay! Quality over quantity, right? ...Right?",
      "*confused antenna wiggle* But we just started!",
    ],
    [HangoutCommentType.FARMING]: [
      "Do you think plants dream? I think about this often.",
      "Look! This vegetable looks like a fish! ...Everything looks like fish to me.",
      "I'll sing to the plants! *makes weird alien sounds*",
      "Farming is like taking care of green fish!",
      "The soil here contains 47 different minerals! I tested it!",
    ],
    [HangoutCommentType.MINING]: [
      "Underground fish! ...Wait, those are rocks.",
      "I found a crystal that hums! Can you hear it?",
      "The rocks here are 2 million years old! I asked them!",
      "Mining is like archaeology but with more bonking!",
      "Ooh! This ore is the same color as my favorite fish!",
    ],
    [HangoutCommentType.FISHING]: [
      "FISH! MY FRIENDS! I mean... let's catch them respectfully!",
      "I can communicate with fish! They say 'blub blub!'",
      "Every fish has a unique personality! This one is shy!",
      "The rare ones are hiding! I can sense their energy!",
      "Fishing is like making new friends! Wet friends!",
    ],
    [HangoutCommentType.EXPLORING]: [
      "New places! New things! Maybe NEW FISH!",
      "*points at random direction* I feel something that way!",
      "Everything here is so DIFFERENT! I love it!",
      "I've mapped this area in my brain! It's very accurate! ...Mostly!",
      "Adventure is the second-best thing! First is fish!",
    ],
    [HangoutCommentType.EATING]: [
      "Food is like fuel for friendship!",
      "Is this edible? *eats inedible thing* ...Not recommended.",
      "On my planet, we photosynthesize. But this is fun too!",
      "Mmm! This tastes like the color purple!",
      "*offering strange alien snack* Want to try?",
    ],
    [HangoutCommentType.TALKING]: [
      "I've observed 847 species. Humans are my favorite.",
      "On my home planet, I had no friends like you.",
      "Sometimes being different is lonely. But not with you.",
      "You understand me even when I don't make sense. That's rare.",
      "*antenna glow* My emotions are showing again. That means happy.",
    ],
    [HangoutCommentType.IDLE]: [
      "*staring at something invisible* ...Fascinating.",
      "Did you know fish can feel emotions? I relate.",
      "I'm thinking about the universe. It's very big!",
      "*makes random alien noise*",
      "What if we're all just fish in a cosmic pond?",
    ],
  },

  // =========================================================
  // WOONBABY - Guardian of Connection (Emotional, youngest)
  // =========================================================
  [MascotId.WOONBABY]: {
    [HangoutCommentType.START]: [
      "YAY! You want to hang out! I'm SO HAPPY!",
      "*bouncing excitedly* Best day ever! Best day EVER!",
      "I made friendship bracelets for us! Here!",
      "Omigosh omigosh omigosh let's GO!",
      "I've been waiting all day for this moment!",
    ],
    [HangoutCommentType.END_GREAT]: [
      "*tears of joy* This was the BEST DAY OF MY LIFE!",
      "I'm gonna tell everyone about how amazing you are!",
      "Can we do this every day? PLEASE?",
      "My heart is SO full! I love you! I mean- as a friend!",
      "*big hug* Thank you thank you THANK YOU!",
    ],
    [HangoutCommentType.END_GOOD]: [
      "*happy sniffles* That was so nice!",
      "I had so much fun! You're the BEST!",
      "Promise we'll do this again? PROMISE?",
      "I'm gonna remember this forever and ever!",
      "*gives goodbye hug* See you soon, best friend!",
    ],
    [HangoutCommentType.END_SHORT]: [
      "W-wait! Already? *lip trembles*",
      "Okay... *trying not to cry* I understand...",
      "But I wanted to do so much more together!",
      "*sad but understanding* Take care of yourself, okay?",
      "Even short time together is precious! *sniff*",
    ],
    [HangoutCommentType.FARMING]: [
      "Look at us! Farm friends! FARM FRIENDS!",
      "*talks to plants* Grow big so my friend is happy!",
      "I'll water everything with EXTRA love!",
      "Farming together is SO much better than alone!",
      "Every plant is a baby! We're plant parents!",
    ],
    [HangoutCommentType.MINING]: [
      "Stay close! The caves are scary but WE'RE TOGETHER!",
      "*shaky but brave* I can do this! With you!",
      "Ooh! A sparkly rock! For you! Because you're sparkly!",
      "Mining is hard but friendship makes it easier!",
      "*hums nervously but happily*",
    ],
    [HangoutCommentType.FISHING]: [
      "The fish are cute! But not as cute as you!",
      "*quietly cheering* You can do it, fishies! ...Wait.",
      "Fishing is so peaceful! I love peaceful things!",
      "If we catch a fish, can we name it?",
      "The water is so pretty! Like your personality!",
    ],
    [HangoutCommentType.EXPLORING]: [
      "ADVENTURE! With my FAVORITE PERSON!",
      "*holds your hand* Don't worry, I'll protect you! Or you protect me! EITHER WAY!",
      "Look at all the beautiful things! Like friendship!",
      "Every step with you is the best step!",
      "We're explorers! Best friend explorers!",
    ],
    [HangoutCommentType.EATING]: [
      "Food tastes 100 times better with friends!",
      "*happy eating noises* SO GOOD!",
      "I made this with love! All my love! Which is a lot!",
      "Sharing food is sharing happiness!",
      "*offers biggest piece* You deserve the best part!",
    ],
    [HangoutCommentType.TALKING]: [
      "*crying* I just love being your friend SO MUCH!",
      "You make me feel like I matter. That's everything.",
      "I know I'm emotional but... you make me feel safe.",
      "Promise you'll always be my friend? Forever ever?",
      "I've never felt this connected to anyone before. *sniff*",
    ],
    [HangoutCommentType.IDLE]: [
      "*just looking at you happily*",
      "I'm so glad you exist.",
      "*humming a happy tune*",
      "Want a hug? I want a hug. Can we hug?",
      "Being with you is my favorite thing!",
    ],
  },
};

/**
 * Get a random hangout comment for a mascot
 * @param mascotId - The mascot ID
 * @param commentType - The type of comment needed
 * @returns A random comment string or null if not found
 */
export function getHangoutComment(mascotId: MascotId, commentType: HangoutCommentType): string | null {
  const mascotDialogue = HANGOUT_DIALOGUE[mascotId];
  if (!mascotDialogue) return null;

  const comments = mascotDialogue[commentType];
  if (!comments || comments.length === 0) return null;

  const randomIndex = Math.floor(Math.random() * comments.length);
  return comments[randomIndex];
}

/**
 * Get all comments for a mascot and comment type
 * @param mascotId - The mascot ID
 * @param commentType - The type of comment
 * @returns Array of all comments of that type
 */
export function getAllHangoutComments(mascotId: MascotId, commentType: HangoutCommentType): string[] {
  const mascotDialogue = HANGOUT_DIALOGUE[mascotId];
  if (!mascotDialogue) return [];

  return mascotDialogue[commentType] || [];
}

/**
 * Get total number of dialogue lines for a mascot
 */
export function getMascotDialogueCount(mascotId: MascotId): number {
  const mascotDialogue = HANGOUT_DIALOGUE[mascotId];
  if (!mascotDialogue) return 0;

  let count = 0;
  for (const type of Object.values(HangoutCommentType)) {
    count += mascotDialogue[type]?.length || 0;
  }
  return count;
}
