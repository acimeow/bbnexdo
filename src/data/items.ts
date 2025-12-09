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
