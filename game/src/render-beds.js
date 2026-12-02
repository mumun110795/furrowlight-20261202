// The board layer over the painting. The painted beds ARE the crops now — this module draws
// no plants at all. What code still owes the player is pure UI, clipped to each bed's quad
// on this season's painting: the soil-moisture tint (the farm's memory, readable at a
// glance), a soft hover wash on the bed under the pointer, the click zones themselves, and
// the floating tags — every occupied bed labelled with its crop and the days it still
// needs, flipping to a READY tag with the kilograms it will yield.

import { ART_SCALE, seasonOf } from './config.js';
import { layoutFor, bedTagAnchor } from './bed-layout.js';
import { cropById } from './crops.js';
import { compostYieldMult } from './upgrades.js';
import { tag, BADGE_RED } from './render-ui.js';
import { registerZone } from './input.js';

const s = ART_SCALE;
const view = ([x, y]) => [x * s, y * s];

function drawQuadPath(ctx, quad) {
  const [a, b, c, d] = quad.map(view);
  ctx.beginPath();
  ctx.moveTo(a[0], a[1]);
  ctx.lineTo(b[0], b[1]);
  ctx.lineTo(c[0], c[1]);
  ctx.lineTo(d[0], d[1]);
  ctx.closePath();
}

/** A quad scaled toward its own centre — layered copies fake a feathered edge. */
function scaledQuad(quad, f) {
  const cx = (quad[0][0] + quad[1][0] + quad[2][0] + quad[3][0]) / 4;
  const cy = (quad[0][1] + quad[1][1] + quad[2][1] + quad[3][1]) / 4;
  return quad.map(([x, y]) => [cx + (x - cx) * f, cy + (y - cy) * f]);
}

/** A fill melted into the painted soil: three layered copies of the quad, swelling past
 *  the edge at low alpha, so no hard vector outline ever frames the bed. */
function washQuad(ctx, quad, fill) {
  for (const [f, a] of [[1.05, 0.35], [1.0, 0.6], [0.93, 0.85]]) {
    drawQuadPath(ctx, scaledQuad(quad, f));
    ctx.globalAlpha = a;
    ctx.fillStyle = fill;
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function moistureTint(moisture) {
  if (moisture <= 0) return 'rgba(226,205,155,0.28)'; // parched dust
  if (moisture === 1) return 'rgba(70,45,20,0.10)';
  if (moisture === 2) return 'rgba(50,30,12,0.20)';
  return 'rgba(35,20,8,0.32)'; // soaked through
}

function quadBBox(quad) {
  const pts = quad.map(view);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
}

/** What a ripe bed will actually yield, with compost and crow shares counted. */
export function readyYield(state, bed) {
  const crop = cropById(bed.cropId);
  if (!crop) return 0;
  let kg = crop.yieldKg;
  if (bed.composted) kg *= compostYieldMult(state);
  if (bed.pecked) kg *= 0.6;
  return Math.round(kg);
}

/** Board overlays and click zones for this season's painting: bed moisture tints, the
 *  hover wash, tree zones and the pen zone. Tags are drawn later, over the weather. */
export function drawFieldOverlays(ctx, state) {
  const layout = layoutFor(seasonOf(state.day));
  for (const bedLayout of layout.beds) {
    const bed = state.beds[bedLayout.id];
    washQuad(ctx, bedLayout.quad, moistureTint(bed.moisture));
    if (state.hover && state.hover.kind === 'bed' && state.hover.id === bedLayout.id) {
      // The bed under the pointer lifts a little out of the paint: a warm breath of
      // light, feathered the same way as the moisture tint, never an outline.
      washQuad(ctx, bedLayout.quad, 'rgba(255,242,196,0.20)');
    }
    registerZone({ kind: 'bed', id: bedLayout.id, ...quadBBox(bedLayout.quad) });
  }
  for (const tree of layout.trees) {
    const cx = tree.x * s;
    const cy = tree.y * s;
    const r = tree.r * s;
    if (state.hover && state.hover.kind === 'tree' && state.hover.id === tree.id) {
      const glow = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r * 1.05);
      glow.addColorStop(0, 'rgba(255,242,196,0.20)');
      glow.addColorStop(1, 'rgba(255,242,196,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.05, 0, Math.PI * 2);
      ctx.fill();
    }
    registerZone({ kind: 'tree', id: tree.id, x: cx - r, y: cy - r, w: r * 2, h: r * 2 });
  }
  const pen = layout.pen;
  registerZone({
    kind: 'pen',
    x: pen.x0 * s, y: pen.y0 * s, w: (pen.x1 - pen.x0) * s, h: (pen.y1 - pen.y0) * s,
  });
}

const shortName = (crop) => crop.name.split(' ')[1] || crop.name;

/** Every floating tag on the field: beds first, then trees, then the pen. A bed's state
 *  lives here, in words — the painting underneath never changes. */
export function drawFieldTags(ctx, state, time) {
  const layout = layoutFor(seasonOf(state.day));
  for (const bedLayout of layout.beds) {
    const bed = state.beds[bedLayout.id];
    if (!bed.cropId) continue;
    const crop = cropById(bed.cropId);
    const [ax, ay] = view(bedTagAnchor(bedLayout));
    const pulse = 0.5 + 0.5 * Math.sin(time * 3 + bedLayout.id * 1.3);
    if (bed.ready) {
      tag(ctx, ax, ay - 8, `READY · ${shortName(crop)} ${readyYield(state, bed)} kg`, { pulse });
    } else if (bed.moisture <= 0) {
      tag(ctx, ax, ay - 8, 'DRY — WATER ME', { fill: BADGE_RED, ink: '#fff5f0', font: 11 });
    } else if (bed.pecked) {
      tag(ctx, ax, ay - 8, 'CROW-PECKED −40%', { fill: '#e8dcc3', font: 10 });
    } else {
      tag(ctx, ax, ay - 8, `${shortName(crop).toUpperCase()} · ${bed.needed - bed.growth}d`, { fill: 'rgba(250,243,222,0.92)', font: 11 });
    }
  }
  for (const tree of layout.trees) {
    const fruit = state.trees[tree.id].fruit;
    if (fruit >= 8) {
      tag(ctx, tree.x * s, (tree.y - tree.r - 14) * s, `APPLES READY · ${fruit} kg`, { font: 11 });
    }
  }
  const pen = layout.pen;
  const penX = pen.tagX * s;
  let penY = pen.tagY * s;
  if (state.milkReady > 0) {
    tag(ctx, penX, penY, `MILK READY · ${state.milkReady} churns`, { font: 11 });
    penY += 26;
  }
  if (state.eggsReady > 0) {
    tag(ctx, penX, penY, `EGGS READY · ${state.eggsReady}`, { font: 11 });
    penY += 26;
  }
  if (state.hay < 3 && state.milkReady === 0 && state.eggsReady === 0) {
    tag(ctx, penX, penY, `HAY LOW · ${state.hay} left`, { fill: BADGE_RED, ink: '#fff5f0', font: 11 });
  }
}
