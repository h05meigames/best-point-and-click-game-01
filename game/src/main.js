// The Keeper's Lamp: boot and the one loop. The game runs in fixed 1/60 s
// steps; Mira walks, the fire flickers, and the renderer paints what is there.
//
// ?shot=start|talk|play|win stages a scene instead of running the loop, paints
// it twice and sets window.__shotReady for a screenshot.
// ?selftest=1 plays the whole puzzle through the real click handlers and writes
// the result into #test-result, so a headless browser can prove the game plays.
import { VIEW_HEIGHT, VIEW_WIDTH, WALK_SPEED } from './config.js';
import { createState, queueDialogue } from './state.js';
import { INTRO_LINES } from './story.js';
import { drawGame } from './render.js';
import { attachInput } from './input.js';
import { createSounds, ensureAudio } from './audio.js';
import { stageShot } from './shots.js';

const STEP = 1 / 60;
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const selftest = params.get('selftest') === '1';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const state = createState();
const sounds = createSounds();
const ctx = canvas.getContext('2d');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW_WIDTH, window.innerHeight / VIEW_HEIGHT);
  canvas.width = VIEW_WIDTH;
  canvas.height = VIEW_HEIGHT;
  canvas.style.width = `${Math.floor(VIEW_WIDTH * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_HEIGHT * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function stepWorld(step) {
  state.time += step;
  const mira = state.mira;
  if (mira.targetX !== null) {
    const distance = mira.targetX - mira.x;
    const move = WALK_SPEED * step;
    mira.walking = true;
    mira.phase += step * 10;
    if (Math.abs(distance) <= move) {
      mira.x = mira.targetX;
      mira.targetX = null;
      mira.walking = false;
      const action = state.pendingAction;
      state.pendingAction = null;
      if (action) {
        action();
        if (state.flags.lit) sounds.light();
        else sounds.pickup();
      }
    } else {
      mira.x += Math.sign(distance) * move;
      mira.facing = Math.sign(distance);
    }
  } else {
    mira.walking = false;
  }
}

function announce(message) {
  status.textContent = message;
}

function runShot(name) {
  stageShot(name, state);
  let painted = 0;
  function paint() {
    drawGame(ctx, state);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  attachInput(canvas, state, sounds);
  canvas.addEventListener('pointerdown', ensureAudio, { once: true });
  queueDialogue(state, INTRO_LINES);
  announce('The Keeper’s Lamp. Click a thing in the room to walk to it and use it.');
  let accumulator = 0;
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    while (accumulator >= STEP) {
      stepWorld(STEP);
      accumulator -= STEP;
    }
    drawGame(ctx, state);
  }
  requestAnimationFrame(frame);
}

// ---- scripted play-through, for headless verification only ----
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function clickAt(x, y) {
  const rect = canvas.getBoundingClientRect();
  const event = new MouseEvent('click', {
    clientX: rect.left + (x / VIEW_WIDTH) * rect.width,
    clientY: rect.top + (y / VIEW_HEIGHT) * rect.height,
    bubbles: true,
  });
  canvas.dispatchEvent(event);
}

async function settleDialogue() {
  for (let i = 0; i < 6 && state.dialogueLine; i += 1) {
    clickAt(640, 570);
    await sleep(120);
  }
}

async function runSelftest() {
  const notes = [];
  const check = (name, ok) => notes.push(`${ok ? 'PASS' : 'FAIL'} ${name}`);
  try {
    await sleep(300);
    check('intro dialogue shows', state.dialogueLine !== null);
    await settleDialogue();
    // Take the brass key.
    clickAt(188, 312);
    await sleep(2600);
    await settleDialogue();
    check('brass key in inventory', state.inventory.includes('brass-key'));
    // Open the sea chest with the key.
    clickAt(792, 500);
    await sleep(3200);
    await settleDialogue();
    check('chest open, wick taken', state.flags.chestOpen && state.inventory.includes('lantern-wick'));
    // Take the tinderbox from the mantel.
    clickAt(352, 288);
    await sleep(2200);
    await settleDialogue();
    check('tinderbox in inventory', state.inventory.includes('tinderbox'));
    // Talk to Bram: he remembers the wick.
    clickAt(548, 470);
    await sleep(2200);
    const bramLine = state.dialogueLine ? state.dialogueLine.text : '';
    await settleDialogue();
    check('Bram remembers the story', bramLine.includes('tinderbox'));
    // Fit the wick in the great lamp.
    clickAt(1000, 408);
    await sleep(2200);
    await settleDialogue();
    check('wick fitted in lamp', state.flags.wickIn && !state.inventory.includes('lantern-wick'));
    // Light the lamp with the tinderbox.
    clickAt(1000, 408);
    await sleep(2200);
    await settleDialogue();
    check('lamp lit, game won', state.flags.lit && state.flags.won && state.showBanner);
    check('brass key still held at the end', state.inventory.length === 1 && state.inventory[0] === 'brass-key');
  } catch (error) {
    notes.push(`FAIL selftest threw: ${error.message}`);
  }
  const passed = notes.filter((n) => n.startsWith('PASS')).length;
  const result = { passed, total: notes.length, notes };
  const node = document.getElementById('test-result');
  if (node) node.textContent = JSON.stringify(result);
  document.title = `SELFTEST ${passed}/${notes.length}`;
  window.__testDone = true;
}

if (shot) runShot(shot);
else if (selftest) {
  attachInput(canvas, state, sounds);
  queueDialogue(state, INTRO_LINES);
  runGameLoopOnly();
  runSelftest();
} else {
  runGame();
}

function runGameLoopOnly() {
  let accumulator = 0;
  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    while (accumulator >= STEP) {
      stepWorld(STEP);
      accumulator -= STEP;
    }
    drawGame(ctx, state);
  }
  requestAnimationFrame(frame);
}
