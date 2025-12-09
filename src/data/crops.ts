import { Season } from '../systems/TimeSystem';

export enum CropQuality {
  NORMAL = 'Normal',
  SILVER = 'Silver',
  GOLD = 'Gold',
  IRIDIUM = 'Iridium',
}

export interface CropData {
  id: string;
  name: string;
  seedId: string;
  season: Season;
  daysToGrow: number; // Total days to reach harvestable stage
  stages: number[]; // Days required for each growth stage
  sellPrice: number; // Base sell price at normal quality
  seedPrice: number;
  regrowDays?: number; // If set, crop regrows after harvest (multi-harvest crops)
}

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

// Crop IDs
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

// All crop definitions
export const CROPS: { [key: string]: CropData } = {
  // Spring Crops
  [CROP_IDS.PARSNIP]: {
    id: CROP_IDS.PARSNIP,
    name: 'Parsnip',
    seedId: SEED_IDS.PARSNIP,
    season: 'Spring',
    daysToGrow: 4,
    stages: [1, 1, 1, 1], // 4 stages, 1 day each
    sellPrice: 35,
    seedPrice: 20,
  },
  [CROP_IDS.POTATO]: {
    id: CROP_IDS.POTATO,
    name: 'Potato',
    seedId: SEED_IDS.POTATO,
    season: 'Spring',
    daysToGrow: 6,
    stages: [1, 2, 2, 1], // 4 stages totaling 6 days
    sellPrice: 80,
    seedPrice: 50,
  },
  [CROP_IDS.CAULIFLOWER]: {
    id: CROP_IDS.CAULIFLOWER,
    name: 'Cauliflower',
    seedId: SEED_IDS.CAULIFLOWER,
    season: 'Spring',
    daysToGrow: 12,
    stages: [2, 3, 4, 3], // 4 stages totaling 12 days
    sellPrice: 175,
    seedPrice: 80,
  },

  // Summer Crops
  [CROP_IDS.MELON]: {
    id: CROP_IDS.MELON,
    name: 'Melon',
    seedId: SEED_IDS.MELON,
    season: 'Summer',
    daysToGrow: 12,
    stages: [2, 3, 4, 3], // 4 stages totaling 12 days
    sellPrice: 250,
    seedPrice: 80,
  },
  [CROP_IDS.TOMATO]: {
    id: CROP_IDS.TOMATO,
    name: 'Tomato',
    seedId: SEED_IDS.TOMATO,
    season: 'Summer',
    daysToGrow: 11,
    stages: [2, 3, 3, 3], // 4 stages totaling 11 days
    sellPrice: 60,
    seedPrice: 50,
    regrowDays: 4, // Regrows every 4 days after first harvest
  },
  [CROP_IDS.BLUEBERRY]: {
    id: CROP_IDS.BLUEBERRY,
    name: 'Blueberry',
    seedId: SEED_IDS.BLUEBERRY,
    season: 'Summer',
    daysToGrow: 13,
    stages: [3, 3, 4, 3], // 4 stages totaling 13 days
    sellPrice: 50,
    seedPrice: 80,
    regrowDays: 4, // Regrows every 4 days after first harvest
  },

  // Autumn Crops
  [CROP_IDS.PUMPKIN]: {
    id: CROP_IDS.PUMPKIN,
    name: 'Pumpkin',
    seedId: SEED_IDS.PUMPKIN,
    season: 'Autumn',
    daysToGrow: 13,
    stages: [3, 3, 4, 3], // 4 stages totaling 13 days
    sellPrice: 320,
    seedPrice: 100,
  },
  [CROP_IDS.CORN]: {
    id: CROP_IDS.CORN,
    name: 'Corn',
    seedId: SEED_IDS.CORN,
    season: 'Autumn',
    daysToGrow: 14,
    stages: [3, 4, 4, 3], // 4 stages totaling 14 days
    sellPrice: 50,
    seedPrice: 150,
    regrowDays: 4, // Regrows every 4 days after first harvest
  },
};

// Helper functions
export function getCropData(cropId: string): CropData | undefined {
  return CROPS[cropId];
}

export function getCropDataBySeed(seedId: string): CropData | undefined {
  return Object.values(CROPS).find((crop) => crop.seedId === seedId);
}

export function getCropsBySeason(season: Season): CropData[] {
  return Object.values(CROPS).filter((crop) => crop.season === season);
}

export function calculateQualityPrice(basePrice: number, quality: CropQuality): number {
  switch (quality) {
    case CropQuality.NORMAL:
      return basePrice;
    case CropQuality.SILVER:
      return Math.floor(basePrice * 1.25);
    case CropQuality.GOLD:
      return Math.floor(basePrice * 1.5);
    case CropQuality.IRIDIUM:
      return Math.floor(basePrice * 2);
    default:
      return basePrice;
  }
}

export function calculateQuality(wateredDays: number, totalDays: number): CropQuality {
  const waterRatio = wateredDays / totalDays;

  if (waterRatio >= 0.9) {
    return CropQuality.IRIDIUM;
  } else if (waterRatio >= 0.75) {
    return CropQuality.GOLD;
  } else if (waterRatio >= 0.5) {
    return CropQuality.SILVER;
  }
  return CropQuality.NORMAL;
}
