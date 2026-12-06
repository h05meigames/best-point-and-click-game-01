// The Keeper's Lamp: the whole game state in one plain object, and the small
// helpers that read and change it. Nothing here draws or listens; render.js and
// puzzle.js take a state and do their jobs with it.
import { VIEW_WIDTH } from './config.js';

export function createState() {
  return {
    // Mira, the player character, walks the floor line.
    mira: { x: 236, targetX: null, facing: 1, walking: false, phase: 0 },
    // What the player has done: the puzzle's memory.
    flags: {
      hasKey: false,
      chestOpen: false,
      hasWick: false,
      wickIn: false,
      hasTinder: false,
      lit: false,
      won: false,
    },
    // Inventory, in the order things were picked up; at most five slots are shown.
    inventory: [],
    selected: null,
    // Dialogue: lines waiting to be shown, and the one on screen now.
    dialogueQueue: [],
    dialogueLine: null,
    // The hotspot Mira is walking to use, fired when she arrives.
    pendingAction: null,
    // The hotspot under the mouse, for the cursor ring and label.
    hover: null,
    // How often Bram has been talked to at each stage of the story.
    bramTalks: {},
    // The win banner, shown once the lamp is lit.
    showBanner: false,
    time: 0,
  };
}

/** The story stage, 0 to 4: what Bram remembers and what the task list ticks. */
export function storyStage(state) {
  const f = state.flags;
  if (f.lit) return 4;
  if (f.wickIn) return 3;
  if (f.hasWick) return 2;
  if (f.hasKey) return 1;
  return 0;
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function addItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function removeItem(state, id) {
  state.inventory = state.inventory.filter((held) => held !== id);
  if (state.selected === id) state.selected = null;
}

/** Put lines on screen, one at a time; returns whether anything was queued. */
export function queueDialogue(state, lines) {
  for (const line of lines) state.dialogueQueue.push(line);
  if (!state.dialogueLine && state.dialogueQueue.length > 0) {
    state.dialogueLine = state.dialogueQueue.shift();
  }
  return lines.length > 0;
}

/** Advance the dialogue box; true when a line is still showing afterwards. */
export function advanceDialogue(state) {
  if (state.dialogueQueue.length > 0) {
    state.dialogueLine = state.dialogueQueue.shift();
    return true;
  }
  state.dialogueLine = null;
  return false;
}

export function resetState(state) {
  const fresh = createState();
  for (const key of Object.keys(fresh)) state[key] = fresh[key];
  state.mira.x = 236;
  return state;
}

export { VIEW_WIDTH };
