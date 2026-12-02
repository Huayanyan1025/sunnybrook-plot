// Sunnybrook Plot: the garden itself. No drawing here, only rules.
// A bed holds one crop (or nothing), a moisture level, a weed and a pest.
// Crops grow only while the soil is damp; dry soil wilts them. Weeds drink
// the moisture; pests eat the crop. Harvest a ripe crop for coins, double
// when it is that crop's favourite season.

import {
  BEDS, CROPS, DAY_SECONDS, DAYS_PER_SEASON, LIVES, MOISTURE_DECAY_PER_SECOND,
  PEST, SEED_PACK_COST, SEED_PACK_COUNT, SEASONS, STEP, WATER_MAX,
  WATER_PER_BED, WATER_REFILL_PER_DAY, WEED, WILT_SECONDS,
} from './config.js';

export const EVENT_HARVEST = 'harvest';
export const EVENT_OVER = 'over';
export const EVENT_SEASON = 'season';
export const EVENT_DAY = 'day';

export const TOOL_SEED = 'seed';
export const TOOL_WATER = 'water';
export const TOOL_HARVEST = 'harvest';
export const TOOL_WEED = 'weed';

export function bedCount() {
  return BEDS.cols * BEDS.rows;
}

export function createWorld(random) {
  const beds = [];
  for (let i = 0; i < bedCount(); i += 1) {
    beds.push({ crop: null, growth: 0, moisture: 55, weed: false, weedAge: 0, pest: false, pestAge: 0, wilt: 0 });
  }
  return {
    random,
    beds,
    seeds: CROPS.map((crop) => crop.startSeeds),
    selectedCrop: 0,
    tool: TOOL_SEED,
    coins: 10,
    score: 0,
    harvests: 0,
    planted: 0,
    watered: 0,
    weeded: 0,
    lives: LIVES,
    water: WATER_MAX,
    day: 1,
    dayTime: 0,
    seasonIndex: 0,
    seasonDay: 1,
    totalDays: DAYS_PER_SEASON * SEASONS.length,
    over: false,
    won: false,
    message: '',
    messageAge: 0,
    weedTimer: WEED.firstAfterSeconds,
    pestTimer: PEST.firstAfterSeconds,
    elapsed: 0,
  };
}

export function seasonName(state) {
  return SEASONS[Math.min(state.seasonIndex, SEASONS.length - 1)];
}

// Note: a crop is an index, and index 0 (Carrot) is falsy, so every
// occupancy test here must compare against null, never use truthiness.
export function isRipe(bed) {
  if (bed.crop === null || bed.crop === undefined) return false;
  return bed.growth >= CROPS[bed.crop].growthSeconds;
}

export function growthStage(bed) {
  if (bed.crop === null || bed.crop === undefined) return 0;
  const crop = CROPS[bed.crop];
  const fraction = Math.min(1, bed.growth / crop.growthSeconds);
  return Math.min(crop.stages - 1, Math.floor(fraction * crop.stages));
}

export function seasonBonus(state, cropIndex) {
  return CROPS[cropIndex].season === state.seasonIndex ? 2 : 1;
}

export function harvestValue(state, cropIndex) {
  return CROPS[cropIndex].coins * seasonBonus(state, cropIndex);
}

function setMessage(state, text) {
  state.message = text;
  state.messageAge = 0;
}

export function plantSeed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || bed.crop !== null) return false;
  const cropIndex = state.selectedCrop;
  if (state.seeds[cropIndex] <= 0) {
    setMessage(state, `No ${CROPS[cropIndex].name} seeds left - buy a pack (B)`);
    return false;
  }
  state.seeds[cropIndex] -= 1;
  bed.crop = cropIndex;
  bed.growth = 0;
  bed.moisture = Math.max(bed.moisture, 60);
  bed.wilt = 0;
  state.planted += 1;
  setMessage(state, `Planted ${CROPS[cropIndex].name}`);
  return true;
}

export function waterBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed) return false;
  if (state.water < WATER_PER_BED) {
    setMessage(state, 'Water tank empty - wait for the next day');
    return false;
  }
  state.water -= WATER_PER_BED;
  bed.moisture = 100;
  bed.wilt = 0;
  state.watered += 1;
  setMessage(state, 'Watered the bed');
  return true;
}

export function harvestBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !isRipe(bed)) return 0;
  const value = harvestValue(state, bed.crop);
  const name = CROPS[bed.crop].name;
  const bonus = seasonBonus(state, bed.crop) === 2;
  state.coins += value;
  state.score += value;
  state.harvests += 1;
  bed.crop = null;
  bed.growth = 0;
  bed.moisture = 50;
  setMessage(state, `Harvested ${name} +${value} coins${bonus ? ' (season bonus!)' : ''}`);
  return value;
}

export function clearBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed) return false;
  let cleared = false;
  if (bed.weed) { bed.weed = false; bed.weedAge = 0; state.weeded += 1; cleared = true; }
  if (bed.pest) { bed.pest = false; bed.pestAge = 0; cleared = true; }
  if (cleared) setMessage(state, 'Cleared the bed');
  return cleared;
}

export function buySeedPack(state) {
  if (state.coins < SEED_PACK_COST) {
    setMessage(state, 'Not enough coins for a seed pack');
    return false;
  }
  state.coins -= SEED_PACK_COST;
  state.seeds[state.selectedCrop] += SEED_PACK_COUNT;
  setMessage(state, `Bought ${SEED_PACK_COUNT} ${CROPS[state.selectedCrop].name} seeds`);
  return true;
}

export function applyTool(state, bedIndex) {
  if (state.over) return false;
  if (state.tool === TOOL_SEED) return plantSeed(state, bedIndex);
  if (state.tool === TOOL_WATER) return waterBed(state, bedIndex);
  if (state.tool === TOOL_HARVEST) return harvestBed(state, bedIndex) > 0;
  if (state.tool === TOOL_WEED) return clearBed(state, bedIndex);
  return false;
}

function endDay(state, events) {
  state.day += 1;
  state.dayTime = 0;
  state.water = Math.min(WATER_MAX, state.water + WATER_REFILL_PER_DAY);
  events.push(EVENT_DAY);
  if (state.day > state.totalDays) {
    state.over = true;
    state.won = state.lives > 0;
    events.push(EVENT_OVER);
    return;
  }
  state.seasonDay += 1;
  if (state.seasonDay > DAYS_PER_SEASON) {
    state.seasonDay = 1;
    state.seasonIndex += 1;
    events.push(EVENT_SEASON);
    setMessage(state, `A new season: ${seasonName(state)}`);
  }
}

function loseLife(state, why) {
  state.lives -= 1;
  setMessage(state, why);
  if (state.lives <= 0) {
    state.over = true;
    state.won = false;
  }
}

export function updateWorld(state, dt) {
  const events = [];
  if (state.over) return events;
  state.elapsed += dt;
  state.dayTime += dt;
  state.messageAge += dt;
  if (state.messageAge > 4) state.message = '';

  for (const bed of state.beds) {
    bed.moisture = Math.max(0, bed.moisture - MOISTURE_DECAY_PER_SECOND * dt);
    if (bed.weed) {
      bed.weedAge += dt;
      bed.moisture = Math.max(0, bed.moisture - 6 * dt);
      if (bed.weedAge > WEED.wiltAfterSeconds && bed.crop !== null) {
        bed.crop = null; bed.growth = 0; bed.weed = false; bed.weedAge = 0;
        loseLife(state, 'A weed choked a crop - a life lost');
      }
    }
    if (bed.pest) {
      bed.pestAge += dt;
      if (bed.pestAge > PEST.damageAfterSeconds && bed.crop !== null) {
        bed.crop = null; bed.growth = 0; bed.pest = false; bed.pestAge = 0;
        loseLife(state, 'Pests ate a crop - a life lost');
      }
    }
    if (bed.crop !== null) {
      if (bed.moisture > 20) {
        bed.growth += dt;
        bed.wilt = 0;
      } else {
        bed.wilt += dt;
        if (bed.wilt > WILT_SECONDS) {
          bed.crop = null; bed.growth = 0; bed.wilt = 0;
          loseLife(state, 'A crop wilted in dry soil - a life lost');
        }
      }
    }
    if (state.over) break;
  }
  if (state.over) { events.push(EVENT_OVER); return events; }

  state.weedTimer -= dt;
  if (state.weedTimer <= 0) {
    state.weedTimer = WEED.intervalSeconds;
    const empty = state.beds.map((bed, i) => i).filter((i) => !state.beds[i].weed);
    if (empty.length > 0) {
      const pick = empty[state.random.int(0, empty.length - 1)];
      state.beds[pick].weed = true;
      state.beds[pick].weedAge = 0;
    }
  }
  state.pestTimer -= dt;
  if (state.pestTimer <= 0) {
    state.pestTimer = PEST.intervalSeconds;
    const planted = state.beds.map((bed, i) => i).filter((i) => state.beds[i].crop !== null && !state.beds[i].pest);
    if (planted.length > 0) {
      const pick = planted[state.random.int(0, planted.length - 1)];
      state.beds[pick].pest = true;
      state.beds[pick].pestAge = 0;
    }
  }

  if (state.dayTime >= DAY_SECONDS) endDay(state, events);
  return events;
}

/** Advance the world by whole fixed steps, the way the game loop does. */
export function stepWorld(state, seconds) {
  const steps = Math.round(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    updateWorld(state, STEP);
    if (state.over) break;
  }
}
