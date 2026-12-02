// Sunnybrook Plot: every tuning number and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it
// to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

export const BEST_KEY = 'sunnybrook-plot-best';

/** One in-game day, in real seconds, and days per season. */
export const DAY_SECONDS = 45;
export const DAYS_PER_SEASON = 3;
export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const SEASON_COLOURS = ['#7ec850', '#f2b705', '#e07b39', '#7fb3d5'];
export const SEASON_SKY = ['#bfe8a8', '#ffe9a8', '#f7c98b', '#cfe4f2'];

export const LIVES = 3;
export const WATER_MAX = 120;
export const WATER_PER_BED = 6;
export const WATER_REFILL_PER_DAY = 80;

/** Beds: 4 columns by 3 rows, laid out by the renderer. */
export const BEDS = { cols: 4, rows: 3 };

/** Crops, in seed-menu order. growthSeconds is ripe time at full moisture. */
export const CROPS = [
  { id: 'carrot', name: 'Carrot', colour: '#e8710a', leaf: '#3f9e3f', stages: 3, growthSeconds: 9, coins: 6, seedCost: 2, season: 0, startSeeds: 6 },
  { id: 'tomato', name: 'Tomato', colour: '#d92b2b', leaf: '#2f7d32', stages: 4, growthSeconds: 16, coins: 14, seedCost: 4, season: 1, startSeeds: 5 },
  { id: 'pumpkin', name: 'Pumpkin', colour: '#ef8f1a', leaf: '#2f7d32', stages: 5, growthSeconds: 28, coins: 30, seedCost: 8, season: 2, startSeeds: 3 },
  { id: 'sunflower', name: 'Sunflower', colour: '#f2c200', leaf: '#3f7d2f', stages: 4, growthSeconds: 14, coins: 12, seedCost: 3, season: 1, startSeeds: 5 },
];

export const SEED_PACK_COST = 5;
export const SEED_PACK_COUNT = 3;

/** Weeds and pests: how often they appear, how long they can be left. */
export const WEED = { firstAfterSeconds: 14, intervalSeconds: 11, wiltAfterSeconds: 18 };
export const PEST = { firstAfterSeconds: 22, intervalSeconds: 17, damageAfterSeconds: 15 };

export const MOISTURE_DECAY_PER_SECOND = 1.0;
export const WILT_SECONDS = 20;
