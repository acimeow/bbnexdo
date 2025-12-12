import { MapId } from './maps';

/**
 * Shop IDs
 */
export enum ShopId {
  VILLAGE_GENERAL_STORE = 'village_general_store',
  NEXDO_BAKERY = 'nexdo_bakery',
  NEXDO_AQUARIUM_SHOP = 'nexdo_aquarium_shop',
  NEXDO_ACCESSORIES = 'nexdo_accessories',
  SNOWMAN_GIFTS = 'snowman_gifts',
}

/**
 * Shop item entry - represents an item available in a shop
 */
export interface ShopItemEntry {
  itemId: string;
  basePrice: number; // Price to buy (sell price is calculated from item.price * buyMultiplier)
  stock: number; // -1 means infinite stock
  unlockCondition?: string; // Optional condition to unlock this item
}

/**
 * Shop dialogue options
 */
export interface ShopDialogue {
  greeting: string;
  buying: string;
  selling: string;
  noMoney: string;
  thanks: string;
  regularCustomer?: string; // Special dialogue for frequent customers
}

/**
 * Shop data structure
 */
export interface ShopData {
  id: ShopId;
  name: string;
  description: string;
  location: MapId;
  shopkeeperId?: string; // NPC ID for the shopkeeper
  inventory: ShopItemEntry[];
  buyMultiplier: number; // Multiplier for sell price (e.g., 1.0 = 100% of item's base price)
  dialogue: ShopDialogue;
  openHour: number; // Shop opens at this hour (24h format)
  closeHour: number; // Shop closes at this hour
  closedDays?: string[]; // Days shop is closed (e.g., ['Sunday'])
}

/**
 * All shop definitions
 */
export const SHOPS: { [key in ShopId]: ShopData } = {
  // ============================================================
  // VILLAGE GENERAL STORE
  // The main shop for farming supplies
  // ============================================================
  [ShopId.VILLAGE_GENERAL_STORE]: {
    id: ShopId.VILLAGE_GENERAL_STORE,
    name: 'Village General Store',
    description: 'Your one-stop shop for farming supplies and seeds.',
    location: MapId.VILLAGE,
    shopkeeperId: 'shopkeeper_pierre',
    buyMultiplier: 1.0,
    openHour: 9,
    closeHour: 17,
    dialogue: {
      greeting: "Welcome to the Village General Store! Need any farming supplies?",
      buying: "Let me know what you'd like to buy.",
      selling: "I can take those off your hands for a fair price.",
      noMoney: "Looks like you're a bit short on funds. Come back when you have more gold!",
      thanks: "Thank you for your purchase! Happy farming!",
      regularCustomer: "Good to see you again! Your usual seeds?",
    },
    inventory: [
      // Spring Seeds
      { itemId: 'seed_parsnip', basePrice: 20, stock: -1 },
      { itemId: 'seed_potato', basePrice: 50, stock: -1 },
      { itemId: 'seed_cauliflower', basePrice: 80, stock: -1 },
      // Summer Seeds
      { itemId: 'seed_melon', basePrice: 80, stock: -1 },
      { itemId: 'seed_tomato', basePrice: 50, stock: -1 },
      { itemId: 'seed_blueberry', basePrice: 80, stock: -1 },
      // Autumn Seeds
      { itemId: 'seed_pumpkin', basePrice: 100, stock: -1 },
      { itemId: 'seed_corn', basePrice: 150, stock: -1 },
      // Tools (limited stock, only if not owned)
      { itemId: 'tool_hoe', basePrice: 50, stock: 1, unlockCondition: 'tool_not_owned' },
      { itemId: 'tool_watering_can', basePrice: 100, stock: 1, unlockCondition: 'tool_not_owned' },
      { itemId: 'tool_scythe', basePrice: 75, stock: 1, unlockCondition: 'tool_not_owned' },
      { itemId: 'tool_axe', basePrice: 150, stock: 1, unlockCondition: 'tool_not_owned' },
      { itemId: 'tool_pickaxe', basePrice: 200, stock: 1, unlockCondition: 'tool_not_owned' },
      { itemId: 'tool_fishing_rod', basePrice: 100, stock: 1, unlockCondition: 'tool_not_owned' },
      // Supplies
      { itemId: 'fertilizer_basic', basePrice: 100, stock: 20 },
      { itemId: 'fertilizer_quality', basePrice: 250, stock: 10 },
      { itemId: 'sprinkler_basic', basePrice: 500, stock: 5 },
      { itemId: 'sprinkler_quality', basePrice: 1000, stock: 3 },
    ],
  },

  // ============================================================
  // NEXDO BAKERY
  // Food and recipes for the city
  // ============================================================
  [ShopId.NEXDO_BAKERY]: {
    id: ShopId.NEXDO_BAKERY,
    name: "NexDo Bakery",
    description: 'Fresh baked goods and cooking recipes.',
    location: MapId.NEXDO_CITY,
    shopkeeperId: 'shopkeeper_baker',
    buyMultiplier: 0.8, // Sells goods at 80% of their value
    openHour: 6,
    closeHour: 20,
    dialogue: {
      greeting: "Welcome to the bakery! Everything's fresh from the oven!",
      buying: "What delicious treats can I get for you?",
      selling: "I can buy some ingredients from you if you have any.",
      noMoney: "Sorry, but these treats aren't free! Come back when you have gold.",
      thanks: "Enjoy your treats! Come back anytime!",
      regularCustomer: "My favorite customer! I saved something special for you!",
    },
    inventory: [
      // Baked Goods
      { itemId: 'food_bread', basePrice: 50, stock: 10 },
      { itemId: 'food_donut', basePrice: 80, stock: 8 },
      { itemId: 'food_croissant', basePrice: 100, stock: 6 },
      { itemId: 'food_cake_slice', basePrice: 150, stock: 4 },
      { itemId: 'food_cookie', basePrice: 30, stock: 20 },
      { itemId: 'food_muffin', basePrice: 60, stock: 12 },
      // Recipes
      { itemId: 'recipe_bread', basePrice: 200, stock: 1 },
      { itemId: 'recipe_cake', basePrice: 500, stock: 1 },
      { itemId: 'recipe_pie', basePrice: 300, stock: 1 },
      { itemId: 'recipe_cookies', basePrice: 150, stock: 1 },
    ],
  },

  // ============================================================
  // NEXDO AQUARIUM SHOP
  // Fish supplies and rare fish
  // ============================================================
  [ShopId.NEXDO_AQUARIUM_SHOP]: {
    id: ShopId.NEXDO_AQUARIUM_SHOP,
    name: "Samhani's Aquarium Shop",
    description: 'Everything for fish enthusiasts!',
    location: MapId.NEXDO_CITY,
    shopkeeperId: 'samhani',
    buyMultiplier: 1.2, // Buys fish at 120% value
    openHour: 10,
    closeHour: 18,
    closedDays: ['Sunday'],
    dialogue: {
      greeting: "Welcome to my aquarium shop! I have the finest fish supplies!",
      buying: "Looking for tanks, food, or maybe a rare fish?",
      selling: "Ooh, did you catch some fish? I'll pay top dollar for quality specimens!",
      noMoney: "These rare items are quite expensive. Come back when you can afford them!",
      thanks: "Thank you! Take good care of your aquatic friends!",
      regularCustomer: "A fellow fish lover! I have some rare imports just for you!",
    },
    inventory: [
      // Fish Tanks
      { itemId: 'tank_small', basePrice: 200, stock: 5 },
      { itemId: 'tank_medium', basePrice: 500, stock: 3 },
      { itemId: 'tank_large', basePrice: 1000, stock: 2 },
      { itemId: 'tank_deluxe', basePrice: 2500, stock: 1 },
      // Fish Food
      { itemId: 'fish_food_basic', basePrice: 25, stock: -1 },
      { itemId: 'fish_food_premium', basePrice: 75, stock: 20 },
      // Decorations
      { itemId: 'deco_coral', basePrice: 150, stock: 10 },
      { itemId: 'deco_castle', basePrice: 300, stock: 5 },
      { itemId: 'deco_plants', basePrice: 100, stock: 15 },
      { itemId: 'deco_treasure', basePrice: 200, stock: 8 },
      // Rare Fish (limited stock)
      { itemId: 'fish_rare_golden', basePrice: 2000, stock: 1 },
      { itemId: 'fish_rare_rainbow', basePrice: 3000, stock: 1 },
      { itemId: 'fish_rare_ghost', basePrice: 5000, stock: 1 },
    ],
  },

  // ============================================================
  // NEXDO ACCESSORIES
  // Gifts and cosmetic items
  // ============================================================
  [ShopId.NEXDO_ACCESSORIES]: {
    id: ShopId.NEXDO_ACCESSORIES,
    name: 'Trendy Accessories',
    description: 'The latest fashion and perfect gifts!',
    location: MapId.NEXDO_CITY,
    shopkeeperId: 'shopkeeper_fashion',
    buyMultiplier: 0.6, // Only buys accessories at 60% value
    openHour: 11,
    closeHour: 21,
    dialogue: {
      greeting: "Darling, welcome to Trendy Accessories! Looking fabulous today!",
      buying: "See anything that catches your eye? Everything here is top quality!",
      selling: "Hmm, I only deal in the finest goods. Let me see what you have...",
      noMoney: "Fashion isn't cheap, sweetie. Come back when you have the gold!",
      thanks: "You're going to look amazing! Thank you for shopping with us!",
      regularCustomer: "VIP customer alert! I have exclusive pieces just for you!",
    },
    inventory: [
      // Sunglasses
      { itemId: 'gift_sunglasses_cool', basePrice: 200, stock: 5 },
      { itemId: 'gift_sunglasses_heart', basePrice: 250, stock: 5 },
      { itemId: 'gift_sunglasses_star', basePrice: 300, stock: 3 },
      // Hats
      { itemId: 'gift_hat_baseball', basePrice: 150, stock: 8 },
      { itemId: 'gift_hat_straw', basePrice: 200, stock: 6 },
      { itemId: 'gift_hat_fancy', basePrice: 500, stock: 2 },
      // Jewelry
      { itemId: 'gift_necklace_pearl', basePrice: 400, stock: 4 },
      { itemId: 'gift_bracelet_charm', basePrice: 300, stock: 6 },
      { itemId: 'gift_ring_friendship', basePrice: 350, stock: 5 },
      // Bags
      { itemId: 'gift_bag_designer', basePrice: 800, stock: 2 },
      { itemId: 'gift_bag_tote', basePrice: 250, stock: 8 },
      // Special
      { itemId: 'gift_bouquet_roses', basePrice: 100, stock: 10 },
      { itemId: 'gift_bouquet_mixed', basePrice: 75, stock: 15 },
      { itemId: 'gift_chocolate_box', basePrice: 120, stock: 12 },
    ],
  },

  // ============================================================
  // SNOWMAN GIFTS
  // Winter items and sentimental gifts
  // ============================================================
  [ShopId.SNOWMAN_GIFTS]: {
    id: ShopId.SNOWMAN_GIFTS,
    name: 'Snowman Gift Shop',
    description: 'Warm gifts from the coldest kingdom!',
    location: MapId.SNOWMAN_KINGDOM,
    shopkeeperId: 'shopkeeper_snowman',
    buyMultiplier: 1.0,
    openHour: 8,
    closeHour: 22, // Open late for evening shoppers
    dialogue: {
      greeting: "Ho ho! Welcome to the coziest shop in the kingdom!",
      buying: "We have the warmest gifts despite the cold!",
      selling: "I'd love to see what treasures you've brought from the outside!",
      noMoney: "The cold doesn't make things free, friend! Come back with gold!",
      thanks: "Stay warm out there! Thank you for visiting!",
      regularCustomer: "My warmest friend returns! Hot cocoa while you shop?",
    },
    inventory: [
      // Winter Wear
      { itemId: 'gift_scarf_wool', basePrice: 180, stock: 10 },
      { itemId: 'gift_scarf_silk', basePrice: 300, stock: 5 },
      { itemId: 'gift_mittens_cozy', basePrice: 150, stock: 12 },
      { itemId: 'gift_mittens_fancy', basePrice: 250, stock: 6 },
      { itemId: 'gift_earmuffs', basePrice: 100, stock: 15 },
      { itemId: 'gift_beanie', basePrice: 120, stock: 10 },
      // Sentimental Items
      { itemId: 'gift_card_handmade', basePrice: 25, stock: -1 },
      { itemId: 'gift_card_musical', basePrice: 50, stock: 20 },
      { itemId: 'gift_snowglobe', basePrice: 200, stock: 8 },
      { itemId: 'gift_photo_frame', basePrice: 75, stock: 15 },
      { itemId: 'gift_music_box', basePrice: 350, stock: 4 },
      // Crafting Supplies
      { itemId: 'supply_yarn_basic', basePrice: 30, stock: -1 },
      { itemId: 'supply_yarn_premium', basePrice: 80, stock: 20 },
      { itemId: 'supply_fabric', basePrice: 50, stock: 30 },
      { itemId: 'supply_ribbon', basePrice: 15, stock: -1 },
      { itemId: 'supply_glitter', basePrice: 20, stock: -1 },
      // Hot Drinks
      { itemId: 'food_hot_cocoa', basePrice: 40, stock: -1 },
      { itemId: 'food_hot_cider', basePrice: 50, stock: 20 },
    ],
  },
};

// ============================================================
// Helper Functions
// ============================================================

/**
 * Get shop data by ID
 */
export function getShopData(shopId: ShopId): ShopData | undefined {
  return SHOPS[shopId];
}

/**
 * Get all shops
 */
export function getAllShops(): ShopData[] {
  return Object.values(SHOPS);
}

/**
 * Get shops by location
 */
export function getShopsByLocation(mapId: MapId): ShopData[] {
  return Object.values(SHOPS).filter(shop => shop.location === mapId);
}

/**
 * Get shop by shopkeeper ID
 */
export function getShopByShopkeeper(shopkeeperId: string): ShopData | undefined {
  return Object.values(SHOPS).find(shop => shop.shopkeeperId === shopkeeperId);
}

/**
 * Check if shop is open at given hour
 */
export function isShopOpen(shopId: ShopId, hour: number, day?: string): boolean {
  const shop = getShopData(shopId);
  if (!shop) return false;

  // Check if closed on this day
  if (day && shop.closedDays?.includes(day)) {
    return false;
  }

  // Check hour
  return hour >= shop.openHour && hour < shop.closeHour;
}

/**
 * Get shop item by item ID
 */
export function getShopItem(shopId: ShopId, itemId: string): ShopItemEntry | undefined {
  const shop = getShopData(shopId);
  return shop?.inventory.find(item => item.itemId === itemId);
}

/**
 * Calculate sell price for an item at a shop
 */
export function calculateSellPrice(shopId: ShopId, baseItemPrice: number): number {
  const shop = getShopData(shopId);
  if (!shop) return 0;
  return Math.floor(baseItemPrice * shop.buyMultiplier);
}

/**
 * Get all shop IDs
 */
export function getAllShopIds(): ShopId[] {
  return Object.values(ShopId);
}
