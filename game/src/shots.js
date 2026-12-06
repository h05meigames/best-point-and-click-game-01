// The Keeper's Lamp: the staged scenes behind ?shot=start|talk|play|win.
// Each one sets the real game state to a moment a player can reach — the same
// state the live game holds there — then the renderer paints it, so a screenshot
// is a real render of the game's own code, never a mock-up.
import { addItem, queueDialogue } from './state.js';
import { INTRO_LINES, WIN_LINES, bramLines } from './story.js';

/**
 * Set `state` to the named scene and return the dialogue the shot should show.
 * start: the opening, Bram's first line. talk: mid-game at the chest, Bram
 * remembering the key. play: the cover — wick fitted, lamp waiting for a spark,
 * inventory holding two things. win: the lamp lit, the banner up.
 */
export function stageShot(name, state) {
  const f = state.flags;
  if (name === 'talk') {
    f.hasKey = true;
    f.chestOpen = true;
    f.hasWick = true;
    addItem(state, 'brass-key');
    addItem(state, 'lantern-wick');
    state.mira.x = 640;
    state.mira.facing = 1;
    state.hover = 'bram';
    queueDialogue(state, bramLines(state));
    return;
  }
  if (name === 'play') {
    f.hasKey = true;
    f.chestOpen = true;
    f.wickIn = true;
    f.hasTinder = true;
    addItem(state, 'brass-key');
    addItem(state, 'tinderbox');
    state.mira.x = 660;
    state.mira.facing = 1;
    state.hover = 'lamp';
    queueDialogue(state, [
      { speaker: 'Bram', text: 'Light it, Mira. The boats are out there in the dark.' },
    ]);
    return;
  }
  if (name === 'win') {
    f.hasKey = true;
    f.chestOpen = true;
    f.wickIn = true;
    f.hasTinder = true;
    f.lit = true;
    f.won = true;
    state.showBanner = true;
    addItem(state, 'brass-key');
    addItem(state, 'tinderbox');
    state.mira.x = 920;
    state.mira.facing = 1;
    return;
  }
  // start, and anything else: the opening.
  state.mira.x = 236;
  state.mira.facing = 1;
  queueDialogue(state, INTRO_LINES);
}
