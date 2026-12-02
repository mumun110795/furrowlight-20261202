// The dossier frames' only field layer: the floating tags, re-anchored to the state
// paintings. In shot mode the scene is a single photographic painting whose beds already
// carry their crops — the summer frame even paints the farmer mid-watering — so code draws
// no plants, no farmer and no water there. What remains is exactly what code draws over any
// painting: the HUD, the banner, these tags, and the panels, in the same words and numbers
// the staged state earns in live play (see shots.js and render-beds.js's tag texts).

import { VIEW_WIDTH, VIEW_HEIGHT } from './config.js';
import { tag } from './render-ui.js';

const READY = { font: 12 };                            // the yellow READY bed pills
const SMALL = { font: 11 };                            // orchard and pen tags
const FRESH = { fill: 'rgba(250,243,222,0.92)', font: 11 }; // just-planted bed tags

// [x, y] are fractions of the view; the pill centres there and its pointer lands on the
// painted feature below it. Positions were tuned against the state paintings themselves.
const SHOT_TAGS = {
  // Summer, day 10: ripe beds in the paint, the farmer already watering the tomatoes.
  cover: [
    [0.10, 0.40, 'APPLES READY · 12 kg', SMALL],
    [0.30, 0.34, 'APPLES READY · 12 kg', SMALL],
    [0.47, 0.31, 'APPLES READY · 9 kg', SMALL],
    [0.52, 0.40, 'READY · Corn 14 kg', READY],
    [0.72, 0.45, 'READY · Moonmelon 12 kg', READY],
    [0.47, 0.58, 'READY · Tomato 14 kg', READY],
    [0.245, 0.66, 'READY · Lettuce 6 kg', READY],
    [0.76, 0.685, 'MILK READY · 8 churns', SMALL],
    [0.76, 0.716, 'EGGS READY · 12', SMALL],
  ],
  // Spring, day 2: fresh plantings tagged with their days over the sprout beds.
  plant: [
    [0.315, 0.53, 'TOMATO · 7d', FRESH],
    [0.40, 0.60, 'BEET · 4d', FRESH],
    [0.54, 0.56, 'CARROT · 4d', FRESH],
    [0.78, 0.655, 'MILK READY · 4 churns', SMALL],
    [0.78, 0.686, 'EGGS READY · 6', SMALL],
  ],
  // Autumn, day 18: the ledger covers the right side, so the field tags stay left.
  systems: [
    [0.10, 0.33, 'APPLES READY · 12 kg', SMALL],
    [0.28, 0.335, 'APPLES READY · 10 kg', SMALL],
    [0.24, 0.52, 'READY · Beet 8 kg', READY],
    [0.35, 0.715, 'READY · Kale 7 kg', READY],
    [0.13, 0.74, 'READY · Pumpkin 27 kg', READY],
  ],
  // Winter, day 28: the reckoning panel carries the frame; the resting field needs no tags.
  grade: [],
};

/** Draw the staged frame's tags over its state painting. */
export function drawShotTags(ctx, shotName) {
  const list = SHOT_TAGS[shotName];
  if (!list) return;
  for (const [fx, fy, text, opts] of list) {
    tag(ctx, fx * VIEW_WIDTH, fy * VIEW_HEIGHT, text, opts);
  }
}
