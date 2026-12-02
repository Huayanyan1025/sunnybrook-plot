// Keyboard and mouse for Sunnybrook Plot. Keys 1-4 pick a seed, W waters,
// H harvests, X clears weeds and pests, B buys a seed pack, P pauses,
// Enter starts, R restarts after the season ends. Clicking a bed applies
// the current tool; clicking a seed card picks that seed.

import { CROPS } from './config.js';
import { TOOL_HARVEST, TOOL_SEED, TOOL_WATER, TOOL_WEED } from './world.js';

export const ACTION_CONFIRM = 'confirm';
export const ACTION_PAUSE = 'pause';
export const ACTION_RESTART = 'restart';

export function createInput(canvas, handlers) {
  const pressed = new Set();
  const state = { mouseX: 0, mouseY: 0, mouseDown: false };

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return { x: (event.clientX - rect.left) * scaleX, y: (event.clientY - rect.top) * scaleY };
  }

  function onKeyDown(event) {
    const key = event.key.toLowerCase();
    if (pressed.has(key)) return;
    pressed.add(key);
    if (key >= '1' && key <= String(CROPS.length)) {
      handlers.onSeedSelect(Number(key) - 1);
      return;
    }
    if (key === 'w') { handlers.onTool(TOOL_WATER); return; }
    if (key === 'h') { handlers.onTool(TOOL_HARVEST); return; }
    if (key === 'x') { handlers.onTool(TOOL_WEED); return; }
    if (key === 's') { handlers.onTool(TOOL_SEED); return; }
    if (key === 'b') { handlers.onBuy(); return; }
    if (key === 'p' || key === 'escape') { handlers.onAction(ACTION_PAUSE); return; }
    if (key === 'enter' || key === ' ') { handlers.onAction(ACTION_CONFIRM); return; }
    if (key === 'r') { handlers.onAction(ACTION_RESTART); return; }
  }

  function onKeyUp(event) {
    pressed.delete(event.key.toLowerCase());
  }

  function onPointerDown(event) {
    const point = canvasPoint(event);
    state.mouseX = point.x;
    state.mouseY = point.y;
    state.mouseDown = true;
    handlers.onClick(point.x, point.y);
  }

  function onPointerMove(event) {
    const point = canvasPoint(event);
    state.mouseX = point.x;
    state.mouseY = point.y;
  }

  function onPointerUp() {
    state.mouseDown = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  return state;
}
