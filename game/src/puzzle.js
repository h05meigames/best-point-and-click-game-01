// The Keeper's Lamp: what happens when Mira reaches a hotspot, and what happens
// when the player uses an inventory item on one. The puzzle is solved from the
// story, in order: key, then chest, then wick, then spark — never by trying
// everything on everything.
import { addItem, hasItem, queueDialogue, removeItem } from './state.js';
import { bramLines, WIN_LINES } from './story.js';

function say(state, speaker, text) {
  queueDialogue(state, [{ speaker, text }]);
}

/** Use the selected inventory item (or the right one, unselected) on a hotspot. */
export function useItemOn(state, itemId, hotspotId) {
  const f = state.flags;
  if (itemId === 'brass-key' && hotspotId === 'chest') return actOn(state, 'chest');
  if (itemId === 'lantern-wick' && hotspotId === 'lamp') return actOn(state, 'lamp');
  if (itemId === 'tinderbox' && hotspotId === 'lamp') return actOn(state, 'lamp');
  const names = { 'brass-key': 'The brass key', 'lantern-wick': 'The wick', tinderbox: 'The tinderbox' };
  say(state, 'Mira', `${names[itemId] ?? 'That'} doesn’t belong there.`);
  return false;
}

/** The default action for a hotspot Mira has walked to. Returns true if it did something. */
export function actOn(state, hotspotId) {
  const f = state.flags;
  switch (hotspotId) {
    case 'key-hook': {
      if (f.hasKey) {
        say(state, 'Mira', 'The hook hangs empty. The key is with me now.');
        return true;
      }
      f.hasKey = true;
      addItem(state, 'brass-key');
      say(state, 'Mira', 'The brass key — still warm from the hook. The sea chest, next.');
      return true;
    }
    case 'chest': {
      if (!f.hasKey) {
        say(state, 'Mira', 'Locked tight. The brass key by the door must fit it.');
        return true;
      }
      if (f.chestOpen) {
        say(state, 'Mira', 'Empty now — just the smell of salt and old rope.');
        return true;
      }
      f.chestOpen = true;
      f.hasWick = true;
      addItem(state, 'lantern-wick');
      say(state, 'Mira', 'Inside: a fresh lantern wick, oiled and ready. Now the lamp needs a spark.');
      return true;
    }
    case 'mantel': {
      if (f.hasTinder) {
        say(state, 'Mira', 'The mantel, bare but for dust and Bram’s pipe.');
        return true;
      }
      f.hasTinder = true;
      addItem(state, 'tinderbox');
      say(state, 'Mira', 'Bram’s tinderbox. Flint, steel, and a pinch of courage.');
      return true;
    }
    case 'bram': {
      queueDialogue(state, bramLines(state));
      return true;
    }
    case 'lamp': {
      if (f.lit) {
        say(state, 'Mira', 'She burns bright and steady. Gull Rock is awake again.');
        return true;
      }
      if (!f.wickIn) {
        if (hasItem(state, 'lantern-wick')) {
          f.wickIn = true;
          f.hasWick = false;
          removeItem(state, 'lantern-wick');
          say(state, 'Mira', 'The wick slides in like it was made for this lamp. Now — a spark.');
          return true;
        }
        say(state, 'Mira', 'The great lamp. Its wick is burnt to a stub. The sea chest may hold a fresh one.');
        return true;
      }
      if (!hasItem(state, 'tinderbox')) {
        say(state, 'Mira', 'The wick’s in. Now I need a spark — Bram’s tinderbox, on the mantel.');
        return true;
      }
      f.lit = true;
      f.won = true;
      state.showBanner = true;
      removeItem(state, 'tinderbox');
      queueDialogue(state, WIN_LINES);
      return true;
    }
    case 'window': {
      say(
        state,
        'Mira',
        f.lit
          ? 'Out there the beam sweeps the black water — and somewhere, the boats turn for home.'
          : 'The sea is black as ink. Somewhere out there, the boats are waiting for our light.',
      );
      return true;
    }
    case 'rug': {
      say(state, 'Mira', 'Bram’s rug. Older than me, and twice as stubborn.');
      return true;
    }
    default:
      return false;
  }
}
