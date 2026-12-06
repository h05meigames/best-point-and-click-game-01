// The Keeper's Lamp: the painter. Everything on screen is drawn here from the
// state with plain canvas shapes — the cottage, the dusk sea through the window,
// Mira and Bram, the hotspot glints, the dialogue box and the inventory strip.
// No image file is loaded anywhere; the whole scene is the code.
import { FLOOR_Y, HOTSPOTS, ITEMS, PALETTE, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { taskList } from './story.js';

const INVENTORY_Y = 648;
const SLOT = 64;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function plankWall(ctx) {
  const grad = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  grad.addColorStop(0, PALETTE.wall);
  grad.addColorStop(1, PALETTE.wallDark);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_WIDTH, FLOOR_Y);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = 70; y < FLOOR_Y; y += 70) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_WIDTH, y);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,220,150,0.06)';
  for (let x = 90; x < VIEW_WIDTH; x += 180) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, FLOOR_Y);
    ctx.stroke();
  }
}

function floorBoards(ctx) {
  const grad = ctx.createLinearGradient(0, FLOOR_Y, 0, VIEW_HEIGHT);
  grad.addColorStop(0, PALETTE.floor);
  grad.addColorStop(1, PALETTE.floorDark);
  ctx.fillStyle = grad;
  ctx.fillRect(0, FLOOR_Y, VIEW_WIDTH, VIEW_HEIGHT - FLOOR_Y);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  for (let y = FLOOR_Y + 28; y < VIEW_HEIGHT; y += 28) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_WIDTH, y);
    ctx.stroke();
  }
}

function drawWindow(ctx, state) {
  const x = 760;
  const y = 80;
  const w = 420;
  const h = 360;
  // Dusk sky, sea and the lighthouse on its rock, seen from the cottage.
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#2c3a63');
  sky.addColorStop(0.55, '#c96f3f');
  sky.addColorStop(0.72, '#e8a54b');
  sky.addColorStop(1, '#274b63');
  ctx.fillStyle = sky;
  ctx.fillRect(x + 8, y + 8, w - 16, h - 16);
  ctx.fillStyle = '#f7ead0';
  for (const [sx, sy, r] of [[820, 130, 2], [900, 110, 1.5], [1080, 120, 2], [1130, 170, 1.5], [850, 180, 1.5]]) {
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#e8a54b';
  ctx.beginPath();
  ctx.arc(1120, 330, 26, 0, Math.PI * 2);
  ctx.fill();
  // Sea.
  ctx.fillStyle = '#274b63';
  ctx.fillRect(x + 8, y + 250, w - 16, h - 258);
  ctx.strokeStyle = 'rgba(247,234,208,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i += 1) {
    const wy = y + 268 + i * 26;
    ctx.beginPath();
    ctx.moveTo(x + 20 + i * 12, wy);
    ctx.quadraticCurveTo(x + 120, wy - 5, x + 220, wy);
    ctx.quadraticCurveTo(x + 320, wy + 5, x + w - 24, wy);
    ctx.stroke();
  }
  // The lighthouse on its rock, dark against the sunset.
  ctx.fillStyle = '#1d2b4a';
  ctx.beginPath();
  ctx.moveTo(1000, y + 250);
  ctx.lineTo(1030, y + 190);
  ctx.lineTo(1080, y + 190);
  ctx.lineTo(1110, y + 250);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(1042, y + 150, 26, 44);
  ctx.fillStyle = state.flags.lit ? '#ffe9a8' : '#3a2c1c';
  ctx.fillRect(1046, y + 156, 18, 16);
  if (state.flags.lit) {
    const beam = ctx.createLinearGradient(1068, y + 164, 1180, y + 164);
    beam.addColorStop(0, 'rgba(255,233,168,0.85)');
    beam.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(1068, y + 158);
    ctx.lineTo(1180, y + 130);
    ctx.lineTo(1180, y + 196);
    ctx.lineTo(1068, y + 172);
    ctx.closePath();
    ctx.fill();
  }
  // Window frame and crossbars.
  ctx.strokeStyle = '#3a2413';
  ctx.lineWidth = 14;
  ctx.strokeRect(x, y, w, h);
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 4;
  ctx.strokeRect(x + 7, y + 7, w - 14, h - 14);
}

function drawDoor(ctx, state) {
  const x = 40;
  const y = 200;
  const w = 120;
  const h = FLOOR_Y - y;
  ctx.fillStyle = '#4a2f1a';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#2e1c0e';
  ctx.lineWidth = 3;
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 8, y + (h / 4) * i);
    ctx.lineTo(x + w - 8, y + (h / 4) * i);
    ctx.stroke();
  }
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath();
  ctx.arc(x + w - 22, y + h / 2, 7, 0, Math.PI * 2);
  ctx.fill();
  // The brass key on its hook, until Mira takes it.
  ctx.strokeStyle = '#2e1c0e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(188, 292);
  ctx.lineTo(188, 306);
  ctx.stroke();
  if (!state.flags.hasKey) drawItemIcon(ctx, 'brass-key', 188, 318, 1);
}

function drawFireplace(ctx, state) {
  const x = 240;
  const y = 320;
  const w = 230;
  ctx.fillStyle = '#5a5148';
  ctx.fillRect(x, y, w, FLOOR_Y - y);
  ctx.fillStyle = '#3d3630';
  ctx.fillRect(x + 40, y + 70, w - 80, FLOOR_Y - y - 70);
  // Fire, flickering with the clock.
  const flick = Math.sin(state.time * 6) * 4 + Math.sin(state.time * 11) * 2;
  const fire = ctx.createRadialGradient(x + w / 2, y + 170, 6, x + w / 2, y + 170, 62 + flick);
  fire.addColorStop(0, 'rgba(255,214,120,0.95)');
  fire.addColorStop(0.5, 'rgba(230,120,40,0.75)');
  fire.addColorStop(1, 'rgba(230,120,40,0)');
  ctx.fillStyle = fire;
  ctx.beginPath();
  ctx.arc(x + w / 2, y + 170, 62 + flick, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8862a';
  ctx.beginPath();
  ctx.moveTo(x + w / 2 - 22, y + 190);
  ctx.quadraticCurveTo(x + w / 2 - 8, y + 130 + flick, x + w / 2, y + 118 + flick);
  ctx.quadraticCurveTo(x + w / 2 + 8, y + 130 + flick, x + w / 2 + 22, y + 190);
  ctx.closePath();
  ctx.fill();
  // Mantel shelf and the tinderbox on it.
  ctx.fillStyle = '#3a2413';
  ctx.fillRect(x - 14, y - 18, w + 28, 18);
  if (!state.flags.hasTinder) drawItemIcon(ctx, 'tinderbox', 352, 288, 1);
  // A small framed picture of a boat, for warmth.
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(420, 210, 44, 34);
  ctx.fillStyle = '#274b63';
  ctx.fillRect(425, 215, 34, 24);
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath();
  ctx.moveTo(430, 236);
  ctx.lineTo(440, 220);
  ctx.lineTo(450, 236);
  ctx.closePath();
  ctx.fill();
}

function drawChest(ctx, state) {
  const x = 700;
  const y = 480;
  const w = 184;
  const h = 80;
  ctx.fillStyle = '#4a2f1a';
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.fillStyle = '#6b4423';
  roundRect(ctx, x + 6, y + 6, w - 12, h / 2 - 6, 8);
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 6);
  ctx.lineTo(x + w / 2, y + h - 6);
  ctx.stroke();
  ctx.fillStyle = '#c9a86a';
  ctx.fillRect(x + w / 2 - 12, y + h / 2 - 8, 24, 16);
  if (state.flags.chestOpen) {
    // Lid swung open on its back hinge, gold light spilling from inside.
    ctx.fillStyle = '#7a4e28';
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 6);
    ctx.lineTo(x + 34, y - 52);
    ctx.lineTo(x + w - 34, y - 52);
    ctx.lineTo(x + w - 8, y + 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 3;
    ctx.stroke();
    const glow = ctx.createRadialGradient(x + w / 2, y + 8, 4, x + w / 2, y + 8, 52);
    glow.addColorStop(0, 'rgba(255,220,130,0.85)');
    glow.addColorStop(1, 'rgba(255,220,130,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + 10, 70, 22, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTableAndLamp(ctx, state) {
  const x = 880;
  const y = 470;
  const w = 240;
  // Table.
  ctx.fillStyle = '#3a2413';
  ctx.fillRect(x, y, w, 16);
  ctx.fillRect(x + 14, y + 16, 14, FLOOR_Y - y - 16);
  ctx.fillRect(x + w - 28, y + 16, 14, FLOOR_Y - y - 16);
  // The great lamp: brass, with a glass chimney.
  const lx = 1000;
  const ly = y;
  ctx.fillStyle = '#8a6a2a';
  ctx.beginPath();
  ctx.ellipse(lx, ly, 34, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(lx - 8, ly - 52, 16, 52);
  ctx.fillStyle = 'rgba(200,230,240,0.35)';
  ctx.beginPath();
  ctx.moveTo(lx - 16, ly - 52);
  ctx.lineTo(lx - 10, ly - 96);
  ctx.lineTo(lx + 10, ly - 96);
  ctx.lineTo(lx + 16, ly - 52);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a6a2a';
  ctx.fillRect(lx - 12, ly - 104, 24, 10);
  if (state.flags.wickIn) {
    ctx.strokeStyle = '#2e1c0e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lx, ly - 52);
    ctx.lineTo(lx, ly - 66);
    ctx.stroke();
  }
  if (state.flags.lit) {
    const glow = ctx.createRadialGradient(lx, ly - 70, 8, lx, ly - 70, 190);
    glow.addColorStop(0, 'rgba(255,233,168,0.9)');
    glow.addColorStop(0.4, 'rgba(255,200,90,0.35)');
    glow.addColorStop(1, 'rgba(255,200,90,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lx, ly - 70, 190, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.ellipse(lx, ly - 66, 7, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    // The beam out of the window.
    const beam = ctx.createLinearGradient(lx, ly - 80, 1180, ly - 80);
    beam.addColorStop(0, 'rgba(255,233,168,0.5)');
    beam.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(lx, ly - 92);
    ctx.lineTo(1180, ly - 130);
    ctx.lineTo(1180, ly - 40);
    ctx.lineTo(lx, ly - 58);
    ctx.closePath();
    ctx.fill();
  }
  // A book and a mug, so the table feels lived in.
  ctx.fillStyle = '#7a2e2e';
  ctx.fillRect(x + 16, y - 12, 44, 12);
  ctx.fillStyle = '#f7ead0';
  ctx.fillRect(x + 16, y - 12, 44, 3);
  ctx.fillStyle = '#2e6f6a';
  ctx.fillRect(x + w - 52, y - 18, 22, 18);
}

function drawBram(ctx, state) {
  const x = 548;
  const y = 470;
  // Armchair.
  ctx.fillStyle = '#5a2e2e';
  roundRect(ctx, x - 58, y - 40, 116, 96, 16);
  ctx.fill();
  ctx.fillStyle = '#6e3838';
  roundRect(ctx, x - 58, y - 96, 116, 66, 14);
  ctx.fill();
  // Bram: brown coat, grey beard, cap, hands on his knees.
  ctx.fillStyle = '#4a3520';
  roundRect(ctx, x - 26, y - 52, 52, 62, 14);
  ctx.fill();
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(x, y - 66, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8d8d8';
  ctx.beginPath();
  ctx.moveTo(x - 18, y - 60);
  ctx.quadraticCurveTo(x, y - 34, x + 18, y - 60);
  ctx.quadraticCurveTo(x, y - 44, x - 18, y - 60);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a2c1c';
  ctx.beginPath();
  ctx.arc(x, y - 82, 20, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 22, y - 84, 44, 6);
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.arc(x - 7, y - 68, 2, 0, Math.PI * 2);
  ctx.arc(x + 7, y - 68, 2, 0, Math.PI * 2);
  ctx.fill();
  // Pipe smoke, curling.
  const sway = Math.sin(state.time * 2) * 3;
  ctx.strokeStyle = 'rgba(247,234,208,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 22, y - 58);
  ctx.quadraticCurveTo(x + 30 + sway, y - 80, x + 24, y - 100);
  ctx.quadraticCurveTo(x + 18 + sway, y - 118, x + 24, y - 132);
  ctx.stroke();
}

function drawMira(ctx, state) {
  const m = state.mira;
  const x = m.x;
  const y = 560;
  const bob = m.walking ? Math.sin(m.phase) * 3 : Math.sin(state.time * 2) * 1;
  const legSwing = m.walking ? Math.sin(m.phase) * 10 : 0;
  const dir = m.facing;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(dir * 1.4, 1.4);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 2 - bob, 30, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Boots and legs.
  ctx.strokeStyle = '#2e1c0e';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -34);
  ctx.lineTo(-6 + legSwing, 0);
  ctx.moveTo(6, -34);
  ctx.lineTo(6 - legSwing, 0);
  ctx.stroke();
  // Teal coat.
  ctx.fillStyle = PALETTE.teal;
  ctx.beginPath();
  ctx.moveTo(-16, -78);
  ctx.quadraticCurveTo(0, -88, 16, -78);
  ctx.lineTo(20, -30);
  ctx.quadraticCurveTo(0, -22, -20, -30);
  ctx.closePath();
  ctx.fill();
  // Red scarf, fluttering.
  ctx.fillStyle = '#b03a2e';
  ctx.fillRect(-14, -82, 28, 8);
  ctx.beginPath();
  ctx.moveTo(10, -78);
  ctx.quadraticCurveTo(26 + Math.sin(state.time * 3) * 3, -74, 30, -66);
  ctx.lineTo(24, -62);
  ctx.quadraticCurveTo(14, -70, 8, -72);
  ctx.closePath();
  ctx.fill();
  // Head, hair bun, face.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -96, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e1c0e';
  ctx.beginPath();
  ctx.arc(-2, -100, 15, Math.PI * 0.95, Math.PI * 1.95);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-10, -112, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.arc(6, -97, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // Arm reaching toward what she faces.
  ctx.strokeStyle = PALETTE.teal;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(8, -70);
  ctx.lineTo(20, -58);
  ctx.stroke();
  ctx.restore();
}

function drawRug(ctx) {
  ctx.fillStyle = '#7a2e2e';
  ctx.beginPath();
  ctx.ellipse(640, 640, 150, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(640, 640, 120, 18, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawGlint(ctx, x, y, time, seed) {
  const pulse = 0.6 + 0.4 * Math.sin(time * 3 + seed);
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.moveTo(0, -11);
  ctx.quadraticCurveTo(2, -2, 11, 0);
  ctx.quadraticCurveTo(2, 2, 0, 11);
  ctx.quadraticCurveTo(-2, 2, -11, 0);
  ctx.quadraticCurveTo(-2, -2, 0, -11);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawItemIcon(ctx, id, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (id === 'brass-key') {
    ctx.strokeStyle = '#e8c25a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-4, -4, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(2, 2);
    ctx.lineTo(12, 12);
    ctx.moveTo(8, 8);
    ctx.lineTo(12, 4);
    ctx.moveTo(11, 11);
    ctx.lineTo(15, 7);
    ctx.stroke();
  } else if (id === 'lantern-wick') {
    ctx.strokeStyle = '#f7ead0';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-10, 10);
    ctx.quadraticCurveTo(0, -12, 10, 8);
    ctx.stroke();
    ctx.strokeStyle = '#8a6a2a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-12, 12);
    ctx.lineTo(12, 12);
    ctx.stroke();
  } else if (id === 'tinderbox') {
    ctx.fillStyle = '#6b4423';
    roundRect(ctx, -13, -8, 26, 16, 3);
    ctx.fill();
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 2;
    ctx.strokeRect(-13, -8, 26, 16);
    ctx.fillStyle = '#e8c25a';
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(5, -4);
    ctx.lineTo(-5, -4);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawHotspotMarks(ctx, state) {
  for (const spot of HOTSPOTS) {
    const hidden =
      (spot.id === 'key-hook' && state.flags.hasKey) ||
      (spot.id === 'mantel' && state.flags.hasTinder);
    // Bram's glint floats above his head, not on his chest.
    const glintY = spot.id === 'bram' ? spot.y - 110 : spot.y - 30;
    if (!hidden) drawGlint(ctx, spot.x, glintY, state.time, spot.x);
    if (state.hover === spot.id) {
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(spot.x, spot.y, spot.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(36,26,18,0.9)';
      ctx.font = 'bold 17px Georgia, serif';
      const label = spot.label;
      const w = ctx.measureText(label).width + 24;
      roundRect(ctx, spot.x - w / 2, spot.y - spot.radius - 34, w, 26, 6);
      ctx.fill();
      ctx.fillStyle = PALETTE.gold;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, spot.x, spot.y - spot.radius - 20);
    }
  }
}

function drawObjective(ctx, state) {
  const tasks = taskList(state);
  ctx.fillStyle = 'rgba(36,26,18,0.82)';
  roundRect(ctx, 16, 14, 300, 30 + tasks.length * 24 + 10, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Tonight’s task', 30, 30);
  ctx.font = '15px Georgia, serif';
  tasks.forEach((task, i) => {
    ctx.fillStyle = task.done ? '#9ec98a' : PALETTE.cream;
    ctx.fillText(`${task.done ? '✓' : '○'}  ${task.text}`, 30, 56 + i * 24);
  });
}

function drawDialogue(ctx, state) {
  const line = state.dialogueLine;
  if (!line) return;
  const x = 240;
  const y = 516;
  const w = 800;
  const h = 108;
  ctx.fillStyle = 'rgba(20,16,28,0.92)';
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 10);
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(line.speaker, x + 20, y + 28);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '19px Georgia, serif';
  wrapText(ctx, line.text, x + 20, y + 58, w - 40, 26);
  ctx.fillStyle = 'rgba(247,234,208,0.6)';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('click to continue ▸', x + w - 16, y + h - 12);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, cy);
}

function drawInventory(ctx, state) {
  ctx.fillStyle = '#2e1c0e';
  ctx.fillRect(0, INVENTORY_Y, VIEW_WIDTH, VIEW_HEIGHT - INVENTORY_Y);
  ctx.fillStyle = '#4a2f1a';
  ctx.fillRect(0, INVENTORY_Y, VIEW_WIDTH, 4);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Satchel', 24, INVENTORY_Y + 36);
  for (let i = 0; i < 5; i += 1) {
    const sx = 120 + i * 76;
    const sy = INVENTORY_Y + 8;
    ctx.fillStyle = state.selected === state.inventory[i] ? '#5a3a1a' : '#241a12';
    roundRect(ctx, sx, sy, SLOT, SLOT - 8, 8);
    ctx.fill();
    ctx.strokeStyle = state.selected === state.inventory[i] ? PALETTE.gold : '#6b4a2f';
    ctx.lineWidth = 2;
    roundRect(ctx, sx, sy, SLOT, SLOT - 8, 8);
    ctx.stroke();
    const id = state.inventory[i];
    if (id) {
      drawItemIcon(ctx, id, sx + SLOT / 2, sy + 26, 1.4);
      ctx.fillStyle = PALETTE.cream;
      ctx.font = '12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[id].name, sx + SLOT / 2, sy + SLOT - 14);
    }
  }
  const selected = state.selected ? ITEMS[state.selected] : null;
  ctx.fillStyle = selected ? PALETTE.gold : 'rgba(247,234,208,0.55)';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(
    selected ? `${selected.name} — ${selected.blurb}` : 'Click a thing in the room to pick it up; click it here to hold it ready.',
    540,
    INVENTORY_Y + 36,
  );
}

function drawBanner(ctx, state) {
  if (!state.showBanner) return;
  ctx.fillStyle = 'rgba(20,16,28,0.75)';
  ctx.fillRect(0, 150, VIEW_WIDTH, 96);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('The light is lit!', VIEW_WIDTH / 2, 186);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '20px Georgia, serif';
  ctx.fillText('The boats are coming home. — Press R to play again.', VIEW_WIDTH / 2, 222);
}

function drawTitle(ctx, state) {
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('The Keeper’s Lamp', VIEW_WIDTH / 2, 44);
  ctx.fillStyle = 'rgba(247,234,208,0.75)';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText('a point-and-click tale of one dark night on Gull Rock', VIEW_WIDTH / 2, 66);
}

/** Paint one frame of the game. `time` is seconds since the page loaded. */
export function drawGame(ctx, state) {
  ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  plankWall(ctx);
  floorBoards(ctx);
  drawWindow(ctx, state);
  drawDoor(ctx, state);
  drawFireplace(ctx, state);
  drawChest(ctx, state);
  drawTableAndLamp(ctx, state);
  drawRug(ctx);
  drawBram(ctx, state);
  drawMira(ctx, state);
  drawHotspotMarks(ctx, state);
  drawTitle(ctx, state);
  drawObjective(ctx, state);
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
  drawBanner(ctx, state);
}
