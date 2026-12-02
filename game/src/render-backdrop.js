// The painted farm itself: four seasonal boards, one composition, the beds already
// carrying their crops in the paint. This module only loads and draws the current
// season's painting; every piece of game state is UI drawn over it by the others.

import { BACKDROP_FILES, VIEW_WIDTH, VIEW_HEIGHT, seasonOf } from './config.js';

/** Load all four paintings; resolves to { season: Image }. */
export function loadBackdrops() {
  const entries = Object.entries(BACKDROP_FILES).map(([season, src]) => new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve([season, img]);
    img.onerror = reject;
    img.src = src;
  }));
  return Promise.all(entries).then((pairs) => Object.fromEntries(pairs));
}

/** Draw the board for the state's current day, stretched over the whole view. */
export function drawBackdrop(ctx, state, backdrops) {
  const img = backdrops && backdrops[seasonOf(state.day)];
  if (img) {
    ctx.drawImage(img, 0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  } else {
    ctx.fillStyle = '#7fae4c';
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  }
  // A breath of season light so the UI sits in the same world as the paint.
  if (state.weather === 'Storm') {
    ctx.fillStyle = 'rgba(28,38,58,0.20)';
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  } else if (state.weather === 'Rain') {
    ctx.fillStyle = 'rgba(40,60,80,0.10)';
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  }
}
