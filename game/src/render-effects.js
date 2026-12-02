// Weather and feedback drawn over the painting: rain streaks, and the little floating
// pops that answer every click (+9 kg, COMPOSTED, ...). The watering itself needs no
// drawing — the can is in the farmer's hands in the paint; the moisture tint on the bed
// and the pop in the status line carry the news.

import { ART_SCALE } from './config.js';
import { FONT_BODY } from './render-ui.js';

const s = ART_SCALE;

/** Rain or storm streaks, deterministic from the clock so a frame is reproducible. */
export function drawRain(ctx, state, time) {
  if (state.weather !== 'Rain' && state.weather !== 'Storm') return;
  const count = state.weather === 'Storm' ? 170 : 100;
  ctx.save();
  ctx.strokeStyle = 'rgba(190,220,245,0.45)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let i = 0; i < count; i += 1) {
    const speed = 520 + (i % 5) * 70;
    const fall = (time * speed + i * 389) % 920;
    const x = (i * 173) % 1300 + fall * 0.1 - 20;
    const y = fall - 50;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 3, y + 13);
  }
  ctx.stroke();
  ctx.restore();
}

/** Floating feedback pops; each lives 1.3 seconds of state time. */
export function drawPops(ctx, state) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const pop of state.pops) {
    const alpha = Math.max(0, 1 - pop.t / 1.3);
    const x = pop.x * s;
    const y = pop.y * s - pop.t * 36;
    ctx.font = `bold 15px ${FONT_BODY}`;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(30,20,10,0.65)';
    ctx.strokeText(pop.text, x, y);
    ctx.fillStyle = pop.colour;
    ctx.fillText(pop.text, x, y);
  }
  ctx.restore();
}
