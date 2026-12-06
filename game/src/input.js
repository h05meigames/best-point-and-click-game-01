// The Keeper's Lamp: mouse and keyboard. A click on the dialogue box advances
// the line; a click on the inventory selects an item; a click on a hotspot walks
// Mira there and then uses it; a click on the floor just walks. Hovering a
// hotspot shows its ring and label and turns the cursor into a hand.
import { HOTSPOTS, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { actOn, useItemOn } from './puzzle.js';
import { advanceDialogue, hasItem } from './state.js';

const INVENTORY_Y = 648;

function toGameCoords(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_HEIGHT,
  };
}

function inventorySlotAt(x, y) {
  if (y < INVENTORY_Y) return -1;
  for (let i = 0; i < 5; i += 1) {
    const sx = 120 + i * 76;
    if (x >= sx && x <= sx + 64 && y >= INVENTORY_Y + 8 && y <= INVENTORY_Y + 64) return i;
  }
  return -1;
}

function hotspotAt(x, y) {
  let best = null;
  let bestDistance = Infinity;
  for (const spot of HOTSPOTS) {
    const dx = x - spot.x;
    const dy = y - spot.y;
    const distance = Math.hypot(dx, dy);
    if (distance <= spot.radius && distance < bestDistance) {
      best = spot;
      bestDistance = distance;
    }
  }
  return best;
}

function dialogueBoxAt(x, y) {
  return x >= 240 && x <= 1040 && y >= 516 && y <= 624;
}

/** Walk Mira to `x`, then run `action` when she arrives. */
export function walkToUse(state, x, action) {
  const mira = state.mira;
  mira.targetX = Math.max(60, Math.min(VIEW_WIDTH - 60, x));
  mira.facing = mira.targetX >= mira.x ? 1 : -1;
  state.pendingAction = action;
}

export function attachInput(canvas, state, sounds) {
  function onMove(event) {
    const { x, y } = toGameCoords(canvas, event);
    const spot = hotspotAt(x, y);
    const slot = inventorySlotAt(x, y);
    state.hover = spot ? spot.id : null;
    canvas.style.cursor =
      spot || slot >= 0 || (state.dialogueLine && dialogueBoxAt(x, y)) ? 'pointer' : 'default';
  }

  function onClick(event) {
    const { x, y } = toGameCoords(canvas, event);
    sounds.unlock();
    if (state.dialogueLine) {
      advanceDialogue(state);
      return;
    }
    const slot = inventorySlotAt(x, y);
    if (slot >= 0) {
      const id = state.inventory[slot];
      if (id) state.selected = state.selected === id ? null : id;
      return;
    }
    const spot = hotspotAt(x, y);
    if (spot) {
      const useSelected = state.selected && hasItem(state, state.selected);
      walkToUse(state, spot.standX, () => {
        if (useSelected) {
          const item = state.selected;
          state.selected = null;
          useItemOn(state, item, spot.id);
        } else {
          actOn(state, spot.id);
        }
      });
      return;
    }
    // Anywhere else on the floor: just walk there.
    if (y >= 560) {
      walkToUse(state, x, null);
    }
  }

  function onKey(event) {
    if (event.key === 'Escape' && state.dialogueLine) {
      advanceDialogue(state);
      return;
    }
    if (event.key >= '1' && event.key <= '5') {
      const id = state.inventory[Number(event.key) - 1];
      if (id) state.selected = state.selected === id ? null : id;
      return;
    }
    if ((event.key === 'r' || event.key === 'R') && state.flags.won) {
      window.location.reload();
      return;
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      const step = event.key === 'ArrowLeft' ? -70 : 70;
      walkToUse(state, state.mira.x + step, null);
    }
  }

  canvas.addEventListener('mousemove', onMove);
  canvas.addEventListener('click', onClick);
  window.addEventListener('keydown', onKey);
  return { onMove, onClick, onKey };
}

// Exported for the scripted self-test, which drives the same handlers.
export const __test = { toGameCoords, hotspotAt, inventorySlotAt, dialogueBoxAt };
