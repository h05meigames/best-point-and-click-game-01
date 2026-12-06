// The Keeper's Lamp: every word in the game. Bram, the old keeper, remembers
// what Mira has already done, so his lines change with the story stage; Mira's
// own lines come from the puzzle, not from a walkthrough.
import { storyStage } from './state.js';

export const INTRO_LINES = [
  { speaker: 'Bram', text: 'The great lamp’s gone dark, Mira — and the boats come home tonight.' },
  { speaker: 'Mira', text: 'Then I’d best be the keeper tonight. Key, wick, spark — I’ll find them all.' },
];

export const WIN_LINES = [
  { speaker: 'Bram', text: 'There she burns! Gull Rock shines again. You did it, keeper.' },
  { speaker: 'Mira', text: 'The boats will see us now. The light is lit — the boats are coming home.' },
];

/** Bram's talk line for the current stage; repeats get shorter, he is old and busy. */
export function bramLines(state) {
  const stage = storyStage(state);
  const count = (state.bramTalks[stage] ?? 0) + 1;
  state.bramTalks[stage] = count;
  if (count > 1) {
    const repeats = [
      'Yes? The lamp, Mira — the lamp.',
      'The lamp first, the stories after.',
      'Go on, then. The sea won’t wait for either of us.',
      'You did it, keeper. Let it burn.',
    ];
    return [{ speaker: 'Bram', text: repeats[Math.min(stage, repeats.length - 1)] }];
  }
  const first = [
    'The lamp’s gone dark, Mira. Key’s on the hook by the door — the chest holds a fresh wick.',
    'The chest, girl. The key you hold opens it.',
    'My tinderbox is on the mantel. Mind the flame — and mind the cat, there is no cat, only the flame.',
    'Light it, Mira. The boats are out there in the dark.',
    'You did it, keeper. Gull Rock shines again.',
  ];
  return [{ speaker: 'Bram', text: first[stage] }];
}

/** The task list in the corner, ticked as the story moves. */
export function taskList(state) {
  const f = state.flags;
  return [
    { done: f.hasKey, text: 'Take the brass key' },
    { done: f.chestOpen, text: 'Open the sea chest' },
    { done: f.wickIn, text: 'Fit a fresh wick' },
    { done: f.lit, text: 'Light the great lamp' },
  ];
}
