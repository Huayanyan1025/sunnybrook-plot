// Screenshot scenes behind ?shot=start|play|harvest|end. Each one plays
// the real rules forward from a fresh garden for a fixed number of steps,
// steered by a simple autopilot (plant every bed, water the dry ones,
// harvest the ripe ones, clear weeds and pests), so the frame is what a
// real game looks like and the same seed always gives the same frame.

import { CROPS, STEP } from './config.js';
import { applyTool, buySeedPack, clearBed, harvestBed, isRipe, plantSeed, stepWorld, waterBed } from './world.js';

const START_SECONDS = 4;
const PLAY_SECONDS = 30;
const HARVEST_SECONDS = 55;
const END_LIMIT_SECONDS = 600;

function autopilotTick(state) {
  state.beds.forEach((bed, i) => {
    if (bed.weed || bed.pest) clearBed(state, i);
    if (isRipe(bed)) harvestBed(state, i);
  });
  state.beds.forEach((bed, i) => {
    if (bed.crop === null) {
      state.selectedCrop = i % CROPS.length;
      if (state.seeds[state.selectedCrop] <= 0) buySeedPack(state);
      plantSeed(state, i);
    } else if (bed.moisture < 40) {
      waterBed(state, i);
    }
  });
}

function runFor(state, seconds) {
  const steps = Math.round(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    if (i % 30 === 0) autopilotTick(state);
    stepWorld(state, STEP);
    if (state.over) break;
  }
}

export function stageShot(state, shot) {
  if (shot === 'start') {
    runFor(state, START_SECONDS);
    return 'play';
  }
  if (shot === 'play') {
    runFor(state, PLAY_SECONDS);
    return 'play';
  }
  if (shot === 'harvest') {
    runFor(state, HARVEST_SECONDS);
    return 'play';
  }
  if (shot === 'end') {
    runFor(state, END_LIMIT_SECONDS);
    return 'over';
  }
  return 'play';
}
