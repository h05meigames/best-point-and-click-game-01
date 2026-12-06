# The Keeper's Lamp — a point-and-click tale

[![Pot $100](https://img.shields.io/badge/pot-%24100-gold)](https://make.fun/competitions/best-point-and-click-game-20261206-2000)
[![Deadline 8 Dec 2026 03:00 WIB](https://img.shields.io/badge/deadline-8%20Dec%202026%2003%3A00%20WIB-blue)](https://make.fun/competitions/best-point-and-click-game-20261206-2000)
[![Entry free](https://img.shields.io/badge/entry-free-brightgreen)](https://make.fun/competitions/best-point-and-click-game-20261206-2000)

An original point-and-click adventure game, built for the
[Make the best point and click game](https://make.fun/competitions/best-point-and-click-game-20261206-2000)
bounty on [make.fun](https://make.fun/r/0ene8b3q).

## The story

One dark night on Gull Rock, the great lamp has gone out — and the fishing
boats are coming home. Mira, the lighthouse keeper's apprentice, must relight
it before the boats reach the rocks: take the brass key from its hook, open
the old sea chest for a fresh wick, borrow Bram's tinderbox from the mantel,
and light the lamp while the old keeper watches and remembers everything
you've already done.

## How to play

- **Click** a thing in the cottage to walk Mira over and use it. The cursor
  turns into a hand over anything usable, and a gold glint marks every
  hotspot.
- **Talk** to Bram — his hints change as the story moves, and he repeats
  himself (shorter) if you ask twice.
- **Inventory** lives in the satchel strip at the bottom: click an item to
  hold it ready, then click something in the room to use it on.
- **Keyboard:** `1–5` select a satchel item, arrow keys walk, `Esc` closes a
  dialogue line, `R` restarts after the lamp is lit.

## The puzzle, in order

1. Take the **Brass Key** from the hook by the door.
2. Open the **Sea Chest** with the key and take the **Lantern Wick**.
3. Take the **Tinderbox** from the mantel above the fireplace.
4. Fit the wick in the **Great Lamp**, then light it with the tinderbox.

The lamp only lights when the wick is fitted *and* the tinderbox is in hand —
the puzzle is solved from the story, not by combining everything with
everything.

## Running it

```sh
node serve.ts        # serves game/ on http://localhost:8080
```

`game/` is plain static files: `game/index.html` opens in desktop Chrome and
plays with no network request — every sound is synthesised with WebAudio and
every picture is drawn by the game's own canvas code. `?shot=start|talk|play|win`
stages a scene for a screenshot; `?selftest=1` plays the whole puzzle through
the real click handlers and reports the result.

## Layout

- `game/src/main.js` — boot and the one loop
- `game/src/config.js` — layout, palette and the hotspot table
- `game/src/state.js` — the game state and its small helpers
- `game/src/story.js` — every word: Bram's memory and the task list
- `game/src/puzzle.js` — what each hotspot does, and item use
- `game/src/render.js` — the painter: cottage, sea, characters, dialogue
- `game/src/input.js` — mouse and keyboard
- `game/src/audio.js` — synthesised sounds, no sound files
- `game/src/shots.js` — the staged scenes behind `?shot=`
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `/output/dossier.json`

## License

MIT — see [LICENSE](LICENSE).
