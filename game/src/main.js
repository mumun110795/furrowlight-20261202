// FURROWLIGHT — boot and frame loop. One painted farm, four seasonal backdrops, twenty-eight
// days: plant eighteen beds, carry water in the soil, feed the pen, fill the market board,
// and be graded when the frost comes. All state lives in state.js; this file only wires the
// renderers, the input and the clock together.

import { VIEW_WIDTH, VIEW_HEIGHT } from './config.js';
import { newGame } from './state.js';
import { endDay } from './day-cycle.js';
import { maybeSpawnOrder } from './market.js';
import { loadBackdrops, drawBackdrop } from './render-backdrop.js';
import { drawFieldOverlays, drawFieldTags } from './render-beds.js';
import { drawShotTags } from './render-shot-tags.js';
import { drawRain, drawPops } from './render-effects.js';
import { drawHud } from './render-hud.js';
import { drawPanels } from './render-panels.js';
import { drawGrade } from './render-grade.js';
import { attachInput, clearZones } from './input.js';
import { ensureAudio, soundFor } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = VIEW_WIDTH;
canvas.height = VIEW_HEIGHT;
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const seed = Number.parseInt(params.get('seed') || '7', 10) || 7;
const shotName = params.get('shot');

const state = newGame(seed);
let hint = 'Spring. Plant the starter packets, mind the tank, and watch the board.';
if (shotName) {
  hint = stageShot(shotName, state);
} else {
  maybeSpawnOrder(state); // the first buyer pins an order on day 1
}
const shotMode = Boolean(shotName);

function dawnHint() {
  if (state.over) return 'The frost has come — the run is graded.';
  return state.log[state.log.length - 1] || `Dawn of day ${state.day}.`;
}

attachInput(canvas, state, {
  onResult(result, kind) {
    hint = result.message;
    if (statusEl) statusEl.textContent = result.message;
    ensureAudio();
    soundFor(kind, result.ok);
  },
  onEndDay() {
    if (state.over) return;
    endDay(state);
    hint = dawnHint();
    if (statusEl) statusEl.textContent = hint;
    ensureAudio();
    soundFor('day');
  },
  onRestart() {
    const fresh = newGame(state.seed);
    for (const key of Object.keys(state)) delete state[key];
    Object.assign(state, fresh);
    maybeSpawnOrder(state);
    hint = 'A new spring. The packets are counted, the tank is full.';
  },
});

let backdrops = {};
loadBackdrops().then((loaded) => { backdrops = loaded; });

let last = performance.now();
let time = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  time += dt;
  if (!shotMode) {
    for (const pop of state.pops) pop.t += dt;
    state.pops = state.pops.filter((pop) => pop.t < 1.3);
  }
  clearZones();
  drawBackdrop(ctx, state, backdrops);
  if (shotMode) {
    // The dossier frame is one photographic painting: its beds already carry their crops
    // and its farmer is painted in, so code adds only the tags — no crops, no farmer,
    // no watering arc on top of the paint.
    drawShotTags(ctx, shotName);
  } else {
    // Live play is on the same photographic board: the board layer draws only UI —
    // moisture tints, the hover wash, click zones and tags — never plants.
    drawFieldOverlays(ctx, state);
    drawRain(ctx, state, time);
    drawFieldTags(ctx, state, time);
    drawPops(ctx, state);
  }
  drawHud(ctx, state, hint);
  drawPanels(ctx, state);
  drawGrade(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
