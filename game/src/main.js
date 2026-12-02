// Sunnybrook Plot: boot and the one loop. Input is read every frame, the
// garden advances in fixed 1/60 s steps, and the renderer paints what is
// there. The game moves between four screens: title, play, paused and over.
//
// ?seed=N fixes the weeds and pests. ?shot=start|play|harvest|end (with
// &seed=N) stages that scene instead of running the loop, paints it twice
// and sets window.__shotReady for a screenshot.

import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { applyTool, buySeedPack, createWorld, updateWorld } from './world.js';
import { ACTION_CONFIRM, ACTION_PAUSE, ACTION_RESTART, createInput } from './input.js';
import { bedRects, createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, seedCardRects } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off: the best score then lasts this visit only.
  }
}

world.best = readBest();
let screen = SCREEN_TITLE;
let last = performance.now();
let accumulator = 0;

function announce() {
  status.textContent = `Score ${world.score}, coins ${world.coins}, day ${world.day} of ${world.totalDays}, ${world.lives} lives, water ${Math.round(world.water)}.`;
}

function startGame() {
  if (screen === SCREEN_TITLE || screen === SCREEN_OVER) {
    if (screen === SCREEN_OVER) {
      const fresh = createWorld(createRandom(seed));
      Object.assign(world, fresh);
      world.best = readBest();
    }
    screen = SCREEN_PLAY;
    announce();
  }
}

function onClick(x, y) {
  if (screen === SCREEN_TITLE || screen === SCREEN_OVER) { startGame(); return; }
  if (screen !== SCREEN_PLAY) return;
  const cards = seedCardRects();
  for (let i = 0; i < cards.length; i += 1) {
    const rect = cards[i];
    if (x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height) {
      world.selectedCrop = i;
      world.tool = 'seed';
      return;
    }
  }
  const rects = bedRects();
  for (let i = 0; i < rects.length; i += 1) {
    const rect = rects[i];
    if (x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height) {
      applyTool(world, i);
      announce();
      return;
    }
  }
}

createInput(canvas, {
  onSeedSelect(index) { world.selectedCrop = index; world.tool = 'seed'; },
  onTool(tool) { world.tool = tool; },
  onBuy() { buySeedPack(world); announce(); },
  onClick,
  onAction(action) {
    if (action === ACTION_CONFIRM) startGame();
    else if (action === ACTION_PAUSE && screen === SCREEN_PLAY) screen = SCREEN_PAUSED;
    else if (action === ACTION_PAUSE && screen === SCREEN_PAUSED) screen = SCREEN_PLAY;
    else if (action === ACTION_RESTART && screen === SCREEN_OVER) startGame();
  },
});

if (shot) {
  screen = stageShot(world, shot);
  if (world.over && world.score > world.best) saveBest(world.score);
  renderer.render(world, screen);
  renderer.render(world, screen);
  window.__shotReady = true;
} else {
  function frame(now) {
    const elapsed = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;
    if (screen === SCREEN_PLAY) {
      accumulator += elapsed;
      while (accumulator >= STEP) {
        updateWorld(world, STEP);
        accumulator -= STEP;
        if (world.over) {
          screen = SCREEN_OVER;
          if (world.score > world.best) saveBest(world.score);
          announce();
          break;
        }
      }
    }
    renderer.render(world, screen);
    requestAnimationFrame(frame);
  }
  renderer.render(world, screen);
  requestAnimationFrame(frame);
}
