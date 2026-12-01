// Sunplot Vale tuning: every crop table, season rule and colour lives here.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the window.

export const FIELD = { width: 1280, height: 720 };

export const STEP = 1 / 60;

export const DAYS_PER_SEASON = 7;
export const SEASON_COUNT = 4;
export const TOTAL_DAYS = DAYS_PER_SEASON * SEASON_COUNT;

export const SEASONS = [
  { id: 'spring', name: 'Spring', tagline: 'Spring greens', sky: '#bfe3f2', grass: '#8fce6e', accent: '#5aa84f' },
  { id: 'summer', name: 'Summer', tagline: 'Summer fruit', sky: '#aee2ff', grass: '#7cc75e', accent: '#e8a13a' },
  { id: 'autumn', name: 'Autumn', tagline: 'Autumn roots', sky: '#f6d9a8', grass: '#a8b45e', accent: '#c96a2e' },
  { id: 'winter', name: 'Winter', tagline: 'Winter hardy kale', sky: '#dfeaf2', grass: '#b9cdb4', accent: '#5b7fa6' },
];

/** priceMult: what the season pays. growMult: how fast it grows that season. */
export const CROPS = [
  {
    id: 'radish', name: 'Ember Radish', short: 'Radish', days: 2, seedCost: 3, basePrice: 9,
    leaf: '#3f9e4d', fruit: '#e84a4a', fruitDark: '#b92e2e',
    priceMult: [1.5, 1.0, 1.2, 0.7], growMult: [1.2, 1.0, 1.0, 0.5],
  },
  {
    id: 'tomato', name: 'Sun Tomato', short: 'Tomato', days: 4, seedCost: 6, basePrice: 20,
    leaf: '#2f8f3e', fruit: '#f0562e', fruitDark: '#c23a1c',
    priceMult: [1.0, 1.6, 0.9, 0.5], growMult: [0.9, 1.25, 0.8, 0.4],
  },
  {
    id: 'pumpkin', name: 'Moon Pumpkin', short: 'Pumpkin', days: 7, seedCost: 10, basePrice: 42,
    leaf: '#4a7d3a', fruit: '#f08a1d', fruitDark: '#c96a10',
    priceMult: [0.7, 1.0, 1.6, 0.8], growMult: [0.6, 1.0, 1.2, 0.5],
  },
  {
    id: 'kale', name: 'Frost Kale', short: 'Kale', days: 5, seedCost: 7, basePrice: 26,
    leaf: '#4f8f7b', fruit: '#7fc4a8', fruitDark: '#4f8f7b',
    priceMult: [1.2, 0.8, 1.0, 1.8], growMult: [1.1, 0.7, 0.9, 1.3],
  },
];

export const TOOLS = [
  { id: 'plant', name: 'Plant', key: '1' },
  { id: 'water', name: 'Water', key: '2' },
  { id: 'harvest', name: 'Harvest', key: '3' },
  { id: 'care', name: 'Care', key: '4' },
];

export const CAN_CAPACITY = 6;
export const FERTILIZER_COST = 8;
export const START_COINS = 30;
export const START_SEEDS = [6, 4, 2, 3];
export const SEASON_GOAL = 220;

export const BED_COLS = 3;
export const BED_ROWS = 2;
export const BED_COUNT = BED_COLS * BED_ROWS;
export const BED_W = 300;
export const BED_H = 132;
export const BED_X0 = 52;
export const BED_Y0 = 196;
export const BED_DX = 322;
export const BED_DY = 168;

export const WELL = { x: 1052, y: 196, w: 150, h: 132 };

export const PALETTE = {
  backdrop: '#2e2418',
  cream: '#fff6e3',
  creamDark: '#f3e5c3',
  ink: '#3a2c1c',
  muted: '#8a755a',
  soil: '#8a5a33',
  soilDark: '#6e4525',
  soilWet: '#5b3a20',
  wood: '#a9743f',
  woodDark: '#7d5527',
  gold: '#f2b93b',
  goldDark: '#c98f1d',
  water: '#4aa3df',
  waterDark: '#2f7fc2',
  panel: '#fff6e3',
  danger: '#d94f3d',
  good: '#4f9e4d',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const BEST_KEY = 'sunplot-vale.best';
