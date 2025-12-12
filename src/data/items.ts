export enum ItemType {
  TOOL = 'TOOL',
  SEED = 'SEED',
  CROP = 'CROP',
  GIFT = 'GIFT',
  RESOURCE = 'RESOURCE',
  FISH = 'FISH',
  FOOD = 'FOOD',
  SPECIAL = 'SPECIAL',
}

export interface Item {
  id: string;
  name: string;
  type: ItemType;
  description: string;
  icon: string; // Asset key for the icon sprite
  stackable: boolean;
  maxStack: number;
  price: number;
  // Tool-specific properties
  energyCost?: number;
  waterCapacity?: number; // For watering can
}

// Tool IDs
export const TOOL_IDS = {
  HOE: 'tool_hoe',
  WATERING_CAN: 'tool_watering_can',
  SCYTHE: 'tool_scythe',
  AXE: 'tool_axe',
  PICKAXE: 'tool_pickaxe',
  FISHING_ROD: 'tool_fishing_rod',
} as const;

// Seed IDs
export const SEED_IDS = {
  PARSNIP: 'seed_parsnip',
  POTATO: 'seed_potato',
  CAULIFLOWER: 'seed_cauliflower',
  MELON: 'seed_melon',
  TOMATO: 'seed_tomato',
  BLUEBERRY: 'seed_blueberry',
  PUMPKIN: 'seed_pumpkin',
  CORN: 'seed_corn',
} as const;

// Crop IDs (harvested crops)
export const CROP_IDS = {
  PARSNIP: 'crop_parsnip',
  POTATO: 'crop_potato',
  CAULIFLOWER: 'crop_cauliflower',
  MELON: 'crop_melon',
  TOMATO: 'crop_tomato',
  BLUEBERRY: 'crop_blueberry',
  PUMPKIN: 'crop_pumpkin',
  CORN: 'crop_corn',
} as const;

// All item definitions
export const ITEMS: { [key: string]: Item } = {
  // Tools
  [TOOL_IDS.HOE]: {
    id: TOOL_IDS.HOE,
    name: 'Hoe',
    type: ItemType.TOOL,
    description: 'Used to till soil for planting crops',
    icon: 'icon_hoe',
    stackable: false,
    maxStack: 1,
    price: 50,
    energyCost: 2,
  },
  [TOOL_IDS.WATERING_CAN]: {
    id: TOOL_IDS.WATERING_CAN,
    name: 'Watering Can',
    type: ItemType.TOOL,
    description: 'Waters crops to help them grow',
    icon: 'icon_watering_can',
    stackable: false,
    maxStack: 1,
    price: 100,
    energyCost: 1,
    waterCapacity: 40,
  },
  [TOOL_IDS.SCYTHE]: {
    id: TOOL_IDS.SCYTHE,
    name: 'Scythe',
    type: ItemType.TOOL,
    description: 'Harvests crops and cuts grass',
    icon: 'icon_scythe',
    stackable: false,
    maxStack: 1,
    price: 75,
    energyCost: 1,
  },
  [TOOL_IDS.AXE]: {
    id: TOOL_IDS.AXE,
    name: 'Axe',
    type: ItemType.TOOL,
    description: 'Chops wood and breaks branches',
    icon: 'icon_axe',
    stackable: false,
    maxStack: 1,
    price: 150,
    energyCost: 4,
  },
  [TOOL_IDS.PICKAXE]: {
    id: TOOL_IDS.PICKAXE,
    name: 'Pickaxe',
    type: ItemType.TOOL,
    description: 'Breaks rocks and mines ore',
    icon: 'icon_pickaxe',
    stackable: false,
    maxStack: 1,
    price: 200,
    energyCost: 3,
  },
  [TOOL_IDS.FISHING_ROD]: {
    id: TOOL_IDS.FISHING_ROD,
    name: 'Fishing Rod',
    type: ItemType.TOOL,
    description: 'Catches fish from water',
    icon: 'icon_fishing_rod',
    stackable: false,
    maxStack: 1,
    price: 100,
    energyCost: 0, // Fishing uses different mechanics
  },

  // Seeds
  [SEED_IDS.PARSNIP]: {
    id: SEED_IDS.PARSNIP,
    name: 'Parsnip Seeds',
    type: ItemType.SEED,
    description: 'Plant these in spring. Takes 4 days to grow.',
    icon: 'icon_seed',
    stackable: true,
    maxStack: 99,
    price: 20,
  },
  [SEED_IDS.POTATO]: {
    id: SEED_IDS.POTATO,
    name: 'Potato Seeds',
    type: ItemType.SEED,
    description: 'Plant these in spring. Takes 6 days to grow.',
    icon: 'icon_seed',
    stackable: true,
    maxStack: 99,
    price: 50,
  },
  [SEED_IDS.CAULIFLOWER]: {
    id: SEED_IDS.CAULIFLOWER,
    name: 'Cauliflower Seeds',
    type: ItemType.SEED,
    description: 'Plant these in spring. Takes 12 days to grow.',
    icon: 'icon_seed',
    stackable: true,
    maxStack: 99,
    price: 80,
  },
  [SEED_IDS.MELON]: {
    id: SEED_IDS.MELON,
    name: 'Melon Seeds',
    type: ItemType.SEED,
    description: 'Plant these in summer. Takes 12 days to grow.',
    icon: 'icon_seed',
    stackable: true,
    maxStack: 99,
    price: 80,
  },
  [SEED_IDS.TOMATO]: {
    id: SEED_IDS.TOMATO,
    name: 'Tomato Seeds',
    type: ItemType.SEED,
    description: 'Plant these in summer. Produces multiple harvests.',
    icon: 'icon_seed',
    stackable: true,
    maxStack: 99,
    price: 50,
  },
  [SEED_IDS.BLUEBERRY]: {
    id: SEED_IDS.BLUEBERRY,
    name: 'Blueberry Seeds',
    type: ItemType.SEED,
    description: 'Plant these in summer. Produces multiple harvests.',
    icon: 'icon_seed',
    stackable: true,
    maxStack: 99,
    price: 80,
  },
  [SEED_IDS.PUMPKIN]: {
    id: SEED_IDS.PUMPKIN,
    name: 'Pumpkin Seeds',
    type: ItemType.SEED,
    description: 'Plant these in autumn. Takes 13 days to grow.',
    icon: 'icon_seed',
    stackable: true,
    maxStack: 99,
    price: 100,
  },
  [SEED_IDS.CORN]: {
    id: SEED_IDS.CORN,
    name: 'Corn Seeds',
    type: ItemType.SEED,
    description: 'Plant these in autumn. Produces multiple harvests.',
    icon: 'icon_seed',
    stackable: true,
    maxStack: 99,
    price: 150,
  },

  // Harvested Crops
  [CROP_IDS.PARSNIP]: {
    id: CROP_IDS.PARSNIP,
    name: 'Parsnip',
    type: ItemType.CROP,
    description: 'A spring vegetable with a mild, sweet flavor.',
    icon: 'icon_parsnip',
    stackable: true,
    maxStack: 99,
    price: 35,
  },
  [CROP_IDS.POTATO]: {
    id: CROP_IDS.POTATO,
    name: 'Potato',
    type: ItemType.CROP,
    description: 'A versatile vegetable loved by many.',
    icon: 'icon_potato',
    stackable: true,
    maxStack: 99,
    price: 80,
  },
  [CROP_IDS.CAULIFLOWER]: {
    id: CROP_IDS.CAULIFLOWER,
    name: 'Cauliflower',
    type: ItemType.CROP,
    description: 'A valuable spring crop with delicate flavor.',
    icon: 'icon_cauliflower',
    stackable: true,
    maxStack: 99,
    price: 175,
  },
  [CROP_IDS.MELON]: {
    id: CROP_IDS.MELON,
    name: 'Melon',
    type: ItemType.CROP,
    description: 'A sweet and refreshing summer fruit.',
    icon: 'icon_melon',
    stackable: true,
    maxStack: 99,
    price: 250,
  },
  [CROP_IDS.TOMATO]: {
    id: CROP_IDS.TOMATO,
    name: 'Tomato',
    type: ItemType.CROP,
    description: 'A versatile summer produce.',
    icon: 'icon_tomato',
    stackable: true,
    maxStack: 99,
    price: 60,
  },
  [CROP_IDS.BLUEBERRY]: {
    id: CROP_IDS.BLUEBERRY,
    name: 'Blueberry',
    type: ItemType.CROP,
    description: 'Small, sweet, and full of antioxidants.',
    icon: 'icon_blueberry',
    stackable: true,
    maxStack: 99,
    price: 50,
  },
  [CROP_IDS.PUMPKIN]: {
    id: CROP_IDS.PUMPKIN,
    name: 'Pumpkin',
    type: ItemType.CROP,
    description: 'A large autumn crop perfect for pies.',
    icon: 'icon_pumpkin',
    stackable: true,
    maxStack: 99,
    price: 320,
  },
  [CROP_IDS.CORN]: {
    id: CROP_IDS.CORN,
    name: 'Corn',
    type: ItemType.CROP,
    description: 'Golden ears of sweet corn.',
    icon: 'icon_corn',
    stackable: true,
    maxStack: 99,
    price: 50,
  },
};

// Helper function to get item by ID
export function getItem(itemId: string): Item | undefined {
  return ITEMS[itemId];
}

// Helper function to check if item is a tool
export function isTool(itemId: string): boolean {
  const item = getItem(itemId);
  return item?.type === ItemType.TOOL;
}

// Get all tools
export function getAllTools(): Item[] {
  return Object.values(ITEMS).filter((item) => item.type === ItemType.TOOL);
}

// Helper function to check if item is a seed
export function isSeed(itemId: string): boolean {
  const item = getItem(itemId);
  return item?.type === ItemType.SEED;
}

// Get all seeds
export function getAllSeeds(): Item[] {
  return Object.values(ITEMS).filter((item) => item.type === ItemType.SEED);
}

// Get all crops
export function getAllCrops(): Item[] {
  return Object.values(ITEMS).filter((item) => item.type === ItemType.CROP);
}
