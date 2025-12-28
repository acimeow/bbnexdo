/**
 * Audio data definitions for music and sound effects
 *
 * Free/Royalty-free music sources:
 * - OpenGameArt.org: https://opengameart.org/content/platformer-game-music-pack
 * - FreeMusicArchive: https://freemusicarchive.org/
 * - Incompetech (Kevin MacLeod): https://incompetech.com/music/
 * - PlayOnLoop: https://www.playonloop.com/
 *
 * Free SFX sources:
 * - Freesound.org: https://freesound.org/
 * - OpenGameArt.org: https://opengameart.org/
 * - Mixkit: https://mixkit.co/free-sound-effects/
 * - ZapSplat: https://www.zapsplat.com/
 */

import { MapId } from './maps';
import { Season } from './seasons';

// ============================================================
// Music Track IDs
// ============================================================
export enum MusicTrackId {
  // Menu & General
  TITLE = 'music_title',
  CREDITS = 'music_credits',

  // Region Themes
  VILLAGE = 'music_village',
  NEXDO_CITY = 'music_nexdo_city',
  SHELLY_ISLAND = 'music_shelly_island',
  MISTY_JUNGLE = 'music_misty_jungle',
  SNOWMAN_KINGDOM = 'music_snowman_kingdom',
  UNDERWATER_KINGDOM = 'music_underwater_kingdom',
  MINE = 'music_mine',

  // Time-based Variants
  NIGHT = 'music_night',
  MORNING = 'music_morning',

  // Event Music
  HEART_EVENT = 'music_heart_event',
  CUTSCENE = 'music_cutscene',
  FLASHBACK = 'music_flashback',
  ENDING = 'music_ending',
  ENDING_TRUE = 'music_ending_true',

  // Activity Music
  FISHING = 'music_fishing',
  COMBAT = 'music_combat',
  SHOP = 'music_shop',

  // Seasonal Variants
  SPRING = 'music_spring',
  SUMMER = 'music_summer',
  AUTUMN = 'music_autumn',
  WINTER = 'music_winter',
}

// ============================================================
// Sound Effect IDs
// ============================================================
export enum SFXId {
  // Movement & Actions
  FOOTSTEP_GRASS = 'sfx_footstep_grass',
  FOOTSTEP_STONE = 'sfx_footstep_stone',
  FOOTSTEP_SAND = 'sfx_footstep_sand',
  FOOTSTEP_SNOW = 'sfx_footstep_snow',
  FOOTSTEP_WATER = 'sfx_footstep_water',
  FOOTSTEP_WOOD = 'sfx_footstep_wood',

  // Tool Sounds
  TOOL_HOE = 'sfx_tool_hoe',
  TOOL_WATERING = 'sfx_tool_watering',
  TOOL_SCYTHE = 'sfx_tool_scythe',
  TOOL_AXE = 'sfx_tool_axe',
  TOOL_PICKAXE = 'sfx_tool_pickaxe',
  TOOL_FISHING_ROD = 'sfx_tool_fishing_rod',

  // Farming Sounds
  PLANT_SEED = 'sfx_plant_seed',
  HARVEST_CROP = 'sfx_harvest_crop',
  CROP_GROW = 'sfx_crop_grow',

  // Item Sounds
  ITEM_PICKUP = 'sfx_item_pickup',
  ITEM_DROP = 'sfx_item_drop',
  ITEM_SELL = 'sfx_item_sell',
  MONEY_COIN = 'sfx_money_coin',
  MONEY_REGISTER = 'sfx_money_register',

  // UI Sounds
  MENU_OPEN = 'sfx_menu_open',
  MENU_CLOSE = 'sfx_menu_close',
  MENU_SELECT = 'sfx_menu_select',
  MENU_HOVER = 'sfx_menu_hover',
  MENU_ERROR = 'sfx_menu_error',
  MENU_CONFIRM = 'sfx_menu_confirm',
  MENU_CANCEL = 'sfx_menu_cancel',

  // Dialogue Sounds
  DIALOGUE_BLIP = 'sfx_dialogue_blip',
  DIALOGUE_BLIP_LOW = 'sfx_dialogue_blip_low',
  DIALOGUE_BLIP_HIGH = 'sfx_dialogue_blip_high',
  DIALOGUE_NEXT = 'sfx_dialogue_next',
  DIALOGUE_CHOICE = 'sfx_dialogue_choice',

  // Fishing Sounds
  FISH_CAST = 'sfx_fish_cast',
  FISH_SPLASH = 'sfx_fish_splash',
  FISH_BITE = 'sfx_fish_bite',
  FISH_REEL = 'sfx_fish_reel',
  FISH_CATCH = 'sfx_fish_catch',
  FISH_ESCAPE = 'sfx_fish_escape',

  // Mining Sounds
  MINE_HIT = 'sfx_mine_hit',
  MINE_BREAK = 'sfx_mine_break',
  MINE_ORE_FOUND = 'sfx_mine_ore_found',
  MINE_GEM_FOUND = 'sfx_mine_gem_found',
  MINE_LADDER = 'sfx_mine_ladder',

  // Combat Sounds
  COMBAT_ATTACK = 'sfx_combat_attack',
  COMBAT_HIT = 'sfx_combat_hit',
  COMBAT_MISS = 'sfx_combat_miss',
  COMBAT_ENEMY_HURT = 'sfx_combat_enemy_hurt',
  COMBAT_ENEMY_DEATH = 'sfx_combat_enemy_death',
  COMBAT_PLAYER_HURT = 'sfx_combat_player_hurt',

  // Progression Sounds
  LEVEL_UP = 'sfx_level_up',
  FRIENDSHIP_UP = 'sfx_friendship_up',
  ACHIEVEMENT = 'sfx_achievement',
  UNLOCK = 'sfx_unlock',
  FRAGMENT_COLLECT = 'sfx_fragment_collect',

  // Environment Sounds
  DOOR_OPEN = 'sfx_door_open',
  DOOR_CLOSE = 'sfx_door_close',
  CHEST_OPEN = 'sfx_chest_open',
  WATER_SPLASH = 'sfx_water_splash',
  BELL = 'sfx_bell',
  CLOCK_TICK = 'sfx_clock_tick',

  // Notification Sounds
  NOTIFY_SUCCESS = 'sfx_notify_success',
  NOTIFY_WARNING = 'sfx_notify_warning',
  NOTIFY_ERROR = 'sfx_notify_error',
  NOTIFY_MESSAGE = 'sfx_notify_message',

  // Save System
  SAVE_START = 'sfx_save_start',
  SAVE_COMPLETE = 'sfx_save_complete',

  // Weather Effects (ambient)
  RAIN_LIGHT = 'sfx_rain_light',
  RAIN_HEAVY = 'sfx_rain_heavy',
  THUNDER = 'sfx_thunder',
  WIND = 'sfx_wind',
}

// ============================================================
// Music Track Data
// ============================================================
export interface MusicTrackData {
  id: MusicTrackId;
  name: string;
  path: string;
  loop: boolean;
  volume: number; // Default volume (0-1)
  fadeIn?: number; // Fade in duration in ms
  fadeOut?: number; // Fade out duration in ms
  bpm?: number; // Beats per minute (for rhythm sync)
}

export const MUSIC_TRACKS: Record<MusicTrackId, MusicTrackData> = {
  // Menu & General
  [MusicTrackId.TITLE]: {
    id: MusicTrackId.TITLE,
    name: 'Title Theme',
    path: 'assets/audio/music/title.mp3',
    loop: true,
    volume: 0.7,
    fadeIn: 500,
  },
  [MusicTrackId.CREDITS]: {
    id: MusicTrackId.CREDITS,
    name: 'Credits Theme',
    path: 'assets/audio/music/credits.mp3',
    loop: false,
    volume: 0.8,
    fadeIn: 1000,
  },

  // Region Themes
  [MusicTrackId.VILLAGE]: {
    id: MusicTrackId.VILLAGE,
    name: 'Village Theme',
    path: 'assets/audio/music/village.mp3',
    loop: true,
    volume: 0.5,
    fadeIn: 1000,
    fadeOut: 500,
  },
  [MusicTrackId.NEXDO_CITY]: {
    id: MusicTrackId.NEXDO_CITY,
    name: 'Nexdo City Theme',
    path: 'assets/audio/music/nexdo_city.mp3',
    loop: true,
    volume: 0.5,
    fadeIn: 1000,
    fadeOut: 500,
    bpm: 120,
  },
  [MusicTrackId.SHELLY_ISLAND]: {
    id: MusicTrackId.SHELLY_ISLAND,
    name: 'Shelly Island Theme',
    path: 'assets/audio/music/shelly_island.mp3',
    loop: true,
    volume: 0.5,
    fadeIn: 1000,
    fadeOut: 500,
  },
  [MusicTrackId.MISTY_JUNGLE]: {
    id: MusicTrackId.MISTY_JUNGLE,
    name: 'Misty Jungle Theme',
    path: 'assets/audio/music/misty_jungle.mp3',
    loop: true,
    volume: 0.5,
    fadeIn: 1000,
    fadeOut: 500,
  },
  [MusicTrackId.SNOWMAN_KINGDOM]: {
    id: MusicTrackId.SNOWMAN_KINGDOM,
    name: 'Snowman Kingdom Theme',
    path: 'assets/audio/music/snowman_kingdom.mp3',
    loop: true,
    volume: 0.5,
    fadeIn: 1000,
    fadeOut: 500,
  },
  [MusicTrackId.UNDERWATER_KINGDOM]: {
    id: MusicTrackId.UNDERWATER_KINGDOM,
    name: 'Underwater Kingdom Theme',
    path: 'assets/audio/music/underwater_kingdom.mp3',
    loop: true,
    volume: 0.5,
    fadeIn: 1000,
    fadeOut: 500,
  },
  [MusicTrackId.MINE]: {
    id: MusicTrackId.MINE,
    name: 'Mine Theme',
    path: 'assets/audio/music/mine.mp3',
    loop: true,
    volume: 0.4,
    fadeIn: 500,
    fadeOut: 500,
  },

  // Time-based Variants
  [MusicTrackId.NIGHT]: {
    id: MusicTrackId.NIGHT,
    name: 'Night Theme',
    path: 'assets/audio/music/night.mp3',
    loop: true,
    volume: 0.4,
    fadeIn: 2000,
    fadeOut: 2000,
  },
  [MusicTrackId.MORNING]: {
    id: MusicTrackId.MORNING,
    name: 'Morning Theme',
    path: 'assets/audio/music/morning.mp3',
    loop: true,
    volume: 0.5,
    fadeIn: 2000,
    fadeOut: 2000,
  },

  // Event Music
  [MusicTrackId.HEART_EVENT]: {
    id: MusicTrackId.HEART_EVENT,
    name: 'Heart Event Theme',
    path: 'assets/audio/music/heart_event.mp3',
    loop: true,
    volume: 0.6,
    fadeIn: 500,
    fadeOut: 500,
  },
  [MusicTrackId.CUTSCENE]: {
    id: MusicTrackId.CUTSCENE,
    name: 'Cutscene Theme',
    path: 'assets/audio/music/cutscene.mp3',
    loop: true,
    volume: 0.6,
    fadeIn: 500,
  },
  [MusicTrackId.FLASHBACK]: {
    id: MusicTrackId.FLASHBACK,
    name: 'Flashback Theme',
    path: 'assets/audio/music/flashback.mp3',
    loop: true,
    volume: 0.5,
    fadeIn: 1000,
  },
  [MusicTrackId.ENDING]: {
    id: MusicTrackId.ENDING,
    name: 'Ending Theme',
    path: 'assets/audio/music/ending.mp3',
    loop: false,
    volume: 0.7,
    fadeIn: 1000,
  },
  [MusicTrackId.ENDING_TRUE]: {
    id: MusicTrackId.ENDING_TRUE,
    name: 'True Ending Theme',
    path: 'assets/audio/music/ending_true.mp3',
    loop: false,
    volume: 0.8,
    fadeIn: 1000,
  },

  // Activity Music
  [MusicTrackId.FISHING]: {
    id: MusicTrackId.FISHING,
    name: 'Fishing Theme',
    path: 'assets/audio/music/fishing.mp3',
    loop: true,
    volume: 0.4,
    fadeIn: 500,
    fadeOut: 500,
  },
  [MusicTrackId.COMBAT]: {
    id: MusicTrackId.COMBAT,
    name: 'Combat Theme',
    path: 'assets/audio/music/combat.mp3',
    loop: true,
    volume: 0.6,
    fadeIn: 200,
    fadeOut: 500,
    bpm: 140,
  },
  [MusicTrackId.SHOP]: {
    id: MusicTrackId.SHOP,
    name: 'Shop Theme',
    path: 'assets/audio/music/shop.mp3',
    loop: true,
    volume: 0.5,
    fadeIn: 500,
  },

  // Seasonal Variants
  [MusicTrackId.SPRING]: {
    id: MusicTrackId.SPRING,
    name: 'Spring Theme',
    path: 'assets/audio/music/spring.mp3',
    loop: true,
    volume: 0.5,
    fadeIn: 2000,
  },
  [MusicTrackId.SUMMER]: {
    id: MusicTrackId.SUMMER,
    name: 'Summer Theme',
    path: 'assets/audio/music/summer.mp3',
    loop: true,
    volume: 0.5,
    fadeIn: 2000,
  },
  [MusicTrackId.AUTUMN]: {
    id: MusicTrackId.AUTUMN,
    name: 'Autumn Theme',
    path: 'assets/audio/music/autumn.mp3',
    loop: true,
    volume: 0.5,
    fadeIn: 2000,
  },
  [MusicTrackId.WINTER]: {
    id: MusicTrackId.WINTER,
    name: 'Winter Theme',
    path: 'assets/audio/music/winter.mp3',
    loop: true,
    volume: 0.5,
    fadeIn: 2000,
  },
};

// ============================================================
// Sound Effect Data
// ============================================================
export interface SFXData {
  id: SFXId;
  name: string;
  path: string;
  volume: number; // Default volume (0-1)
  pitchVariation?: number; // Random pitch variation (+/- percentage)
  cooldown?: number; // Minimum time between plays in ms
  maxInstances?: number; // Max simultaneous instances
}

export const SFX: Record<SFXId, SFXData> = {
  // Movement Footsteps
  [SFXId.FOOTSTEP_GRASS]: {
    id: SFXId.FOOTSTEP_GRASS,
    name: 'Footstep Grass',
    path: 'assets/audio/sfx/footstep_grass.mp3',
    volume: 0.3,
    pitchVariation: 0.1,
    cooldown: 200,
    maxInstances: 2,
  },
  [SFXId.FOOTSTEP_STONE]: {
    id: SFXId.FOOTSTEP_STONE,
    name: 'Footstep Stone',
    path: 'assets/audio/sfx/footstep_stone.mp3',
    volume: 0.4,
    pitchVariation: 0.1,
    cooldown: 200,
    maxInstances: 2,
  },
  [SFXId.FOOTSTEP_SAND]: {
    id: SFXId.FOOTSTEP_SAND,
    name: 'Footstep Sand',
    path: 'assets/audio/sfx/footstep_sand.mp3',
    volume: 0.25,
    pitchVariation: 0.15,
    cooldown: 200,
    maxInstances: 2,
  },
  [SFXId.FOOTSTEP_SNOW]: {
    id: SFXId.FOOTSTEP_SNOW,
    name: 'Footstep Snow',
    path: 'assets/audio/sfx/footstep_snow.mp3',
    volume: 0.3,
    pitchVariation: 0.1,
    cooldown: 200,
    maxInstances: 2,
  },
  [SFXId.FOOTSTEP_WATER]: {
    id: SFXId.FOOTSTEP_WATER,
    name: 'Footstep Water',
    path: 'assets/audio/sfx/footstep_water.mp3',
    volume: 0.35,
    pitchVariation: 0.15,
    cooldown: 200,
    maxInstances: 2,
  },
  [SFXId.FOOTSTEP_WOOD]: {
    id: SFXId.FOOTSTEP_WOOD,
    name: 'Footstep Wood',
    path: 'assets/audio/sfx/footstep_wood.mp3',
    volume: 0.35,
    pitchVariation: 0.1,
    cooldown: 200,
    maxInstances: 2,
  },

  // Tool Sounds
  [SFXId.TOOL_HOE]: {
    id: SFXId.TOOL_HOE,
    name: 'Hoe Tilling',
    path: 'assets/audio/sfx/tool_hoe.mp3',
    volume: 0.5,
    pitchVariation: 0.05,
  },
  [SFXId.TOOL_WATERING]: {
    id: SFXId.TOOL_WATERING,
    name: 'Watering Can',
    path: 'assets/audio/sfx/tool_watering.mp3',
    volume: 0.4,
    pitchVariation: 0.05,
  },
  [SFXId.TOOL_SCYTHE]: {
    id: SFXId.TOOL_SCYTHE,
    name: 'Scythe Swing',
    path: 'assets/audio/sfx/tool_scythe.mp3',
    volume: 0.5,
    pitchVariation: 0.05,
  },
  [SFXId.TOOL_AXE]: {
    id: SFXId.TOOL_AXE,
    name: 'Axe Chop',
    path: 'assets/audio/sfx/tool_axe.mp3',
    volume: 0.6,
    pitchVariation: 0.05,
  },
  [SFXId.TOOL_PICKAXE]: {
    id: SFXId.TOOL_PICKAXE,
    name: 'Pickaxe Hit',
    path: 'assets/audio/sfx/tool_pickaxe.mp3',
    volume: 0.6,
    pitchVariation: 0.05,
  },
  [SFXId.TOOL_FISHING_ROD]: {
    id: SFXId.TOOL_FISHING_ROD,
    name: 'Fishing Rod Cast',
    path: 'assets/audio/sfx/tool_fishing_rod.mp3',
    volume: 0.4,
  },

  // Farming Sounds
  [SFXId.PLANT_SEED]: {
    id: SFXId.PLANT_SEED,
    name: 'Plant Seed',
    path: 'assets/audio/sfx/plant_seed.mp3',
    volume: 0.4,
    pitchVariation: 0.1,
  },
  [SFXId.HARVEST_CROP]: {
    id: SFXId.HARVEST_CROP,
    name: 'Harvest Crop',
    path: 'assets/audio/sfx/harvest_crop.mp3',
    volume: 0.5,
    pitchVariation: 0.1,
  },
  [SFXId.CROP_GROW]: {
    id: SFXId.CROP_GROW,
    name: 'Crop Growth',
    path: 'assets/audio/sfx/crop_grow.mp3',
    volume: 0.3,
  },

  // Item Sounds
  [SFXId.ITEM_PICKUP]: {
    id: SFXId.ITEM_PICKUP,
    name: 'Item Pickup',
    path: 'assets/audio/sfx/item_pickup.mp3',
    volume: 0.5,
    pitchVariation: 0.1,
  },
  [SFXId.ITEM_DROP]: {
    id: SFXId.ITEM_DROP,
    name: 'Item Drop',
    path: 'assets/audio/sfx/item_drop.mp3',
    volume: 0.4,
  },
  [SFXId.ITEM_SELL]: {
    id: SFXId.ITEM_SELL,
    name: 'Item Sell',
    path: 'assets/audio/sfx/item_sell.mp3',
    volume: 0.5,
  },
  [SFXId.MONEY_COIN]: {
    id: SFXId.MONEY_COIN,
    name: 'Coin Sound',
    path: 'assets/audio/sfx/money_coin.mp3',
    volume: 0.5,
    pitchVariation: 0.15,
    maxInstances: 5,
  },
  [SFXId.MONEY_REGISTER]: {
    id: SFXId.MONEY_REGISTER,
    name: 'Cash Register',
    path: 'assets/audio/sfx/money_register.mp3',
    volume: 0.6,
  },

  // UI Sounds
  [SFXId.MENU_OPEN]: {
    id: SFXId.MENU_OPEN,
    name: 'Menu Open',
    path: 'assets/audio/sfx/menu_open.mp3',
    volume: 0.5,
  },
  [SFXId.MENU_CLOSE]: {
    id: SFXId.MENU_CLOSE,
    name: 'Menu Close',
    path: 'assets/audio/sfx/menu_close.mp3',
    volume: 0.4,
  },
  [SFXId.MENU_SELECT]: {
    id: SFXId.MENU_SELECT,
    name: 'Menu Select',
    path: 'assets/audio/sfx/menu_select.mp3',
    volume: 0.5,
  },
  [SFXId.MENU_HOVER]: {
    id: SFXId.MENU_HOVER,
    name: 'Menu Hover',
    path: 'assets/audio/sfx/menu_hover.mp3',
    volume: 0.25,
    cooldown: 50,
  },
  [SFXId.MENU_ERROR]: {
    id: SFXId.MENU_ERROR,
    name: 'Menu Error',
    path: 'assets/audio/sfx/menu_error.mp3',
    volume: 0.5,
  },
  [SFXId.MENU_CONFIRM]: {
    id: SFXId.MENU_CONFIRM,
    name: 'Menu Confirm',
    path: 'assets/audio/sfx/menu_confirm.mp3',
    volume: 0.5,
  },
  [SFXId.MENU_CANCEL]: {
    id: SFXId.MENU_CANCEL,
    name: 'Menu Cancel',
    path: 'assets/audio/sfx/menu_cancel.mp3',
    volume: 0.4,
  },

  // Dialogue Sounds
  [SFXId.DIALOGUE_BLIP]: {
    id: SFXId.DIALOGUE_BLIP,
    name: 'Dialogue Blip',
    path: 'assets/audio/sfx/dialogue_blip.mp3',
    volume: 0.3,
    pitchVariation: 0.1,
    cooldown: 30,
    maxInstances: 3,
  },
  [SFXId.DIALOGUE_BLIP_LOW]: {
    id: SFXId.DIALOGUE_BLIP_LOW,
    name: 'Dialogue Blip Low',
    path: 'assets/audio/sfx/dialogue_blip_low.mp3',
    volume: 0.3,
    pitchVariation: 0.05,
    cooldown: 30,
    maxInstances: 3,
  },
  [SFXId.DIALOGUE_BLIP_HIGH]: {
    id: SFXId.DIALOGUE_BLIP_HIGH,
    name: 'Dialogue Blip High',
    path: 'assets/audio/sfx/dialogue_blip_high.mp3',
    volume: 0.3,
    pitchVariation: 0.05,
    cooldown: 30,
    maxInstances: 3,
  },
  [SFXId.DIALOGUE_NEXT]: {
    id: SFXId.DIALOGUE_NEXT,
    name: 'Dialogue Next',
    path: 'assets/audio/sfx/dialogue_next.mp3',
    volume: 0.4,
  },
  [SFXId.DIALOGUE_CHOICE]: {
    id: SFXId.DIALOGUE_CHOICE,
    name: 'Dialogue Choice',
    path: 'assets/audio/sfx/dialogue_choice.mp3',
    volume: 0.5,
  },

  // Fishing Sounds
  [SFXId.FISH_CAST]: {
    id: SFXId.FISH_CAST,
    name: 'Fishing Cast',
    path: 'assets/audio/sfx/fish_cast.mp3',
    volume: 0.5,
  },
  [SFXId.FISH_SPLASH]: {
    id: SFXId.FISH_SPLASH,
    name: 'Fish Splash',
    path: 'assets/audio/sfx/fish_splash.mp3',
    volume: 0.5,
    pitchVariation: 0.1,
  },
  [SFXId.FISH_BITE]: {
    id: SFXId.FISH_BITE,
    name: 'Fish Bite',
    path: 'assets/audio/sfx/fish_bite.mp3',
    volume: 0.6,
  },
  [SFXId.FISH_REEL]: {
    id: SFXId.FISH_REEL,
    name: 'Fishing Reel',
    path: 'assets/audio/sfx/fish_reel.mp3',
    volume: 0.4,
    maxInstances: 1,
  },
  [SFXId.FISH_CATCH]: {
    id: SFXId.FISH_CATCH,
    name: 'Fish Caught',
    path: 'assets/audio/sfx/fish_catch.mp3',
    volume: 0.7,
  },
  [SFXId.FISH_ESCAPE]: {
    id: SFXId.FISH_ESCAPE,
    name: 'Fish Escaped',
    path: 'assets/audio/sfx/fish_escape.mp3',
    volume: 0.5,
  },

  // Mining Sounds
  [SFXId.MINE_HIT]: {
    id: SFXId.MINE_HIT,
    name: 'Mine Hit',
    path: 'assets/audio/sfx/mine_hit.mp3',
    volume: 0.5,
    pitchVariation: 0.1,
    cooldown: 100,
  },
  [SFXId.MINE_BREAK]: {
    id: SFXId.MINE_BREAK,
    name: 'Rock Break',
    path: 'assets/audio/sfx/mine_break.mp3',
    volume: 0.6,
    pitchVariation: 0.1,
  },
  [SFXId.MINE_ORE_FOUND]: {
    id: SFXId.MINE_ORE_FOUND,
    name: 'Ore Found',
    path: 'assets/audio/sfx/mine_ore_found.mp3',
    volume: 0.6,
  },
  [SFXId.MINE_GEM_FOUND]: {
    id: SFXId.MINE_GEM_FOUND,
    name: 'Gem Found',
    path: 'assets/audio/sfx/mine_gem_found.mp3',
    volume: 0.7,
  },
  [SFXId.MINE_LADDER]: {
    id: SFXId.MINE_LADDER,
    name: 'Ladder Sound',
    path: 'assets/audio/sfx/mine_ladder.mp3',
    volume: 0.4,
  },

  // Combat Sounds
  [SFXId.COMBAT_ATTACK]: {
    id: SFXId.COMBAT_ATTACK,
    name: 'Attack',
    path: 'assets/audio/sfx/combat_attack.mp3',
    volume: 0.6,
    pitchVariation: 0.1,
  },
  [SFXId.COMBAT_HIT]: {
    id: SFXId.COMBAT_HIT,
    name: 'Hit',
    path: 'assets/audio/sfx/combat_hit.mp3',
    volume: 0.6,
    pitchVariation: 0.1,
  },
  [SFXId.COMBAT_MISS]: {
    id: SFXId.COMBAT_MISS,
    name: 'Miss',
    path: 'assets/audio/sfx/combat_miss.mp3',
    volume: 0.4,
  },
  [SFXId.COMBAT_ENEMY_HURT]: {
    id: SFXId.COMBAT_ENEMY_HURT,
    name: 'Enemy Hurt',
    path: 'assets/audio/sfx/combat_enemy_hurt.mp3',
    volume: 0.5,
    pitchVariation: 0.15,
  },
  [SFXId.COMBAT_ENEMY_DEATH]: {
    id: SFXId.COMBAT_ENEMY_DEATH,
    name: 'Enemy Death',
    path: 'assets/audio/sfx/combat_enemy_death.mp3',
    volume: 0.6,
  },
  [SFXId.COMBAT_PLAYER_HURT]: {
    id: SFXId.COMBAT_PLAYER_HURT,
    name: 'Player Hurt',
    path: 'assets/audio/sfx/combat_player_hurt.mp3',
    volume: 0.6,
  },

  // Progression Sounds
  [SFXId.LEVEL_UP]: {
    id: SFXId.LEVEL_UP,
    name: 'Level Up',
    path: 'assets/audio/sfx/level_up.mp3',
    volume: 0.7,
  },
  [SFXId.FRIENDSHIP_UP]: {
    id: SFXId.FRIENDSHIP_UP,
    name: 'Friendship Up',
    path: 'assets/audio/sfx/friendship_up.mp3',
    volume: 0.6,
  },
  [SFXId.ACHIEVEMENT]: {
    id: SFXId.ACHIEVEMENT,
    name: 'Achievement',
    path: 'assets/audio/sfx/achievement.mp3',
    volume: 0.7,
  },
  [SFXId.UNLOCK]: {
    id: SFXId.UNLOCK,
    name: 'Unlock',
    path: 'assets/audio/sfx/unlock.mp3',
    volume: 0.6,
  },
  [SFXId.FRAGMENT_COLLECT]: {
    id: SFXId.FRAGMENT_COLLECT,
    name: 'Fragment Collect',
    path: 'assets/audio/sfx/fragment_collect.mp3',
    volume: 0.7,
  },

  // Environment Sounds
  [SFXId.DOOR_OPEN]: {
    id: SFXId.DOOR_OPEN,
    name: 'Door Open',
    path: 'assets/audio/sfx/door_open.mp3',
    volume: 0.5,
  },
  [SFXId.DOOR_CLOSE]: {
    id: SFXId.DOOR_CLOSE,
    name: 'Door Close',
    path: 'assets/audio/sfx/door_close.mp3',
    volume: 0.4,
  },
  [SFXId.CHEST_OPEN]: {
    id: SFXId.CHEST_OPEN,
    name: 'Chest Open',
    path: 'assets/audio/sfx/chest_open.mp3',
    volume: 0.5,
  },
  [SFXId.WATER_SPLASH]: {
    id: SFXId.WATER_SPLASH,
    name: 'Water Splash',
    path: 'assets/audio/sfx/water_splash.mp3',
    volume: 0.5,
    pitchVariation: 0.1,
  },
  [SFXId.BELL]: {
    id: SFXId.BELL,
    name: 'Bell',
    path: 'assets/audio/sfx/bell.mp3',
    volume: 0.5,
  },
  [SFXId.CLOCK_TICK]: {
    id: SFXId.CLOCK_TICK,
    name: 'Clock Tick',
    path: 'assets/audio/sfx/clock_tick.mp3',
    volume: 0.3,
    cooldown: 500,
  },

  // Notification Sounds
  [SFXId.NOTIFY_SUCCESS]: {
    id: SFXId.NOTIFY_SUCCESS,
    name: 'Notify Success',
    path: 'assets/audio/sfx/notify_success.mp3',
    volume: 0.5,
  },
  [SFXId.NOTIFY_WARNING]: {
    id: SFXId.NOTIFY_WARNING,
    name: 'Notify Warning',
    path: 'assets/audio/sfx/notify_warning.mp3',
    volume: 0.5,
  },
  [SFXId.NOTIFY_ERROR]: {
    id: SFXId.NOTIFY_ERROR,
    name: 'Notify Error',
    path: 'assets/audio/sfx/notify_error.mp3',
    volume: 0.5,
  },
  [SFXId.NOTIFY_MESSAGE]: {
    id: SFXId.NOTIFY_MESSAGE,
    name: 'Notify Message',
    path: 'assets/audio/sfx/notify_message.mp3',
    volume: 0.5,
  },

  // Save System
  [SFXId.SAVE_START]: {
    id: SFXId.SAVE_START,
    name: 'Save Start',
    path: 'assets/audio/sfx/save_start.mp3',
    volume: 0.4,
  },
  [SFXId.SAVE_COMPLETE]: {
    id: SFXId.SAVE_COMPLETE,
    name: 'Save Complete',
    path: 'assets/audio/sfx/save_complete.mp3',
    volume: 0.5,
  },

  // Weather Effects
  [SFXId.RAIN_LIGHT]: {
    id: SFXId.RAIN_LIGHT,
    name: 'Light Rain',
    path: 'assets/audio/sfx/rain_light.mp3',
    volume: 0.3,
    maxInstances: 1,
  },
  [SFXId.RAIN_HEAVY]: {
    id: SFXId.RAIN_HEAVY,
    name: 'Heavy Rain',
    path: 'assets/audio/sfx/rain_heavy.mp3',
    volume: 0.4,
    maxInstances: 1,
  },
  [SFXId.THUNDER]: {
    id: SFXId.THUNDER,
    name: 'Thunder',
    path: 'assets/audio/sfx/thunder.mp3',
    volume: 0.7,
    pitchVariation: 0.1,
  },
  [SFXId.WIND]: {
    id: SFXId.WIND,
    name: 'Wind',
    path: 'assets/audio/sfx/wind.mp3',
    volume: 0.3,
    maxInstances: 1,
  },
};

// ============================================================
// Region to Music Mapping
// ============================================================
export const REGION_MUSIC: Record<MapId, MusicTrackId> = {
  [MapId.VILLAGE]: MusicTrackId.VILLAGE,
  [MapId.NEXDO_CITY]: MusicTrackId.NEXDO_CITY,
  [MapId.SHELLY_ISLAND]: MusicTrackId.SHELLY_ISLAND,
  [MapId.MISTY_JUNGLE]: MusicTrackId.MISTY_JUNGLE,
  [MapId.SNOWMAN_KINGDOM]: MusicTrackId.SNOWMAN_KINGDOM,
  [MapId.UNDERWATER_KINGDOM]: MusicTrackId.UNDERWATER_KINGDOM,
  [MapId.MINE]: MusicTrackId.MINE,

  // Interiors use parent region music
  [MapId.NEXDO_CITY_GENERAL_STORE]: MusicTrackId.SHOP,
  [MapId.SHELLY_ISLAND_DALRING_HUT]: MusicTrackId.SHELLY_ISLAND,
  [MapId.MISTY_JUNGLE_TREEHOUSE]: MusicTrackId.MISTY_JUNGLE,
  [MapId.SNOWMAN_KINGDOM_ICE_PALACE]: MusicTrackId.SNOWMAN_KINGDOM,
  [MapId.UNDERWATER_KINGDOM_CORAL_PALACE]: MusicTrackId.UNDERWATER_KINGDOM,
};

// ============================================================
// Season to Music Mapping (optional overlay)
// ============================================================
export const SEASON_MUSIC: Record<Season, MusicTrackId | null> = {
  [Season.SPRING]: MusicTrackId.SPRING,
  [Season.SUMMER]: MusicTrackId.SUMMER,
  [Season.AUTUMN]: MusicTrackId.AUTUMN,
  [Season.WINTER]: MusicTrackId.WINTER,
  [Season.MYSTIC]: null, // Use region music
  [Season.DREAM]: null, // Use region music
};

// ============================================================
// Tool to SFX Mapping
// ============================================================
export const TOOL_SFX: Record<string, SFXId> = {
  tool_hoe: SFXId.TOOL_HOE,
  tool_watering_can: SFXId.TOOL_WATERING,
  tool_scythe: SFXId.TOOL_SCYTHE,
  tool_axe: SFXId.TOOL_AXE,
  tool_pickaxe: SFXId.TOOL_PICKAXE,
  tool_fishing_rod: SFXId.TOOL_FISHING_ROD,
};

// ============================================================
// Helper Functions
// ============================================================

/**
 * Get music track data by ID
 */
export function getMusicTrack(trackId: MusicTrackId): MusicTrackData | undefined {
  return MUSIC_TRACKS[trackId];
}

/**
 * Get SFX data by ID
 */
export function getSFX(sfxId: SFXId): SFXData | undefined {
  return SFX[sfxId];
}

/**
 * Get region music for a map
 */
export function getRegionMusic(mapId: MapId): MusicTrackId {
  return REGION_MUSIC[mapId] || MusicTrackId.VILLAGE;
}

/**
 * Get all music track IDs for preloading
 */
export function getAllMusicTrackIds(): MusicTrackId[] {
  return Object.values(MusicTrackId);
}

/**
 * Get all SFX IDs for preloading
 */
export function getAllSFXIds(): SFXId[] {
  return Object.values(SFXId);
}

/**
 * Get tool SFX for a tool ID
 */
export function getToolSFX(toolId: string): SFXId | undefined {
  return TOOL_SFX[toolId];
}
