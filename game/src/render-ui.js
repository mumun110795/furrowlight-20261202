// Small canvas drawing helpers shared by every renderer: parchment cards, pill tags with a
// pointer, weather glyphs and fitted text. One palette for the whole game — warm ink on
// parchment over the painting, gold for money, yellow for READY.

export const INK = '#2e2118';
export const INK_SOFT = 'rgba(46,33,24,0.72)';
export const PARCHMENT = 'rgba(250,243,222,0.96)';
export const PARCHMENT_DIM = 'rgba(243,234,205,0.94)';
export const WOOD = '#5a4030';
export const GOLD = '#f2b13c';
export const READY_FILL = '#ffd83d';
export const WATER_BLUE = '#57b7e8';
export const HUD_FILL = 'rgba(34,27,17,0.86)';
export const BADGE_RED = '#c0392b';

export const FONT_DISPLAY = 'Georgia, "Times New Roman", serif';
export const FONT_BODY = '"Trebuchet MS", Verdana, sans-serif';

/** A rounded rectangle path (not filled). */
export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

/** A parchment card with a soft shadow and a wood border. */
export function card(ctx, x, y, w, h, fill = PARCHMENT) {
  ctx.save();
  ctx.shadowColor = 'rgba(20,12,4,0.45)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 4;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
  roundRect(ctx, x, y, w, h, 10);
  ctx.strokeStyle = 'rgba(90,64,48,0.65)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

/**
 * A floating pill tag centred at (cx, cy) with a small pointer triangle underneath —
 * the yellow READY tags and their quieter cousins. `pulse` scales it 0..1 extra.
 */
export function tag(ctx, cx, cy, text, { fill = READY_FILL, ink = INK, font = 12, pulse = 0 } = {}) {
  ctx.save();
  ctx.font = `bold ${font}px ${FONT_BODY}`;
  const w = ctx.measureText(text).width + 16;
  const h = font + 9;
  const scale = 1 + pulse * 0.05;
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.shadowColor = 'rgba(20,12,4,0.4)';
  ctx.shadowBlur = 5;
  ctx.shadowOffsetY = 2;
  roundRect(ctx, -w / 2, -h / 2, w, h, h / 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(46,33,24,0.55)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-5, h / 2 - 1);
  ctx.lineTo(5, h / 2 - 1);
  ctx.lineTo(0, h / 2 + 6);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 0.5);
  ctx.restore();
  return w;
}

/** Draw text, shrinking the font until it fits `maxWidth`. Returns the font size used. */
export function fitText(ctx, text, x, y, maxWidth, size, { font = FONT_BODY, weight = '', align = 'left', fill = INK } = {}) {
  let s = size;
  ctx.save();
  while (s > 8) {
    ctx.font = `${weight} ${s}px ${font}`;
    if (ctx.measureText(text).width <= maxWidth) break;
    s -= 1;
  }
  ctx.font = `${weight} ${s}px ${font}`;
  ctx.fillStyle = fill;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
  ctx.restore();
  return s;
}

/** A small weather glyph at (x, y): sun, cloud, rain or storm, drawn in strokes. */
export function weatherGlyph(ctx, weather, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#f5d67b';
  ctx.fillStyle = '#f5d67b';
  ctx.lineWidth = 2;
  if (weather === 'Sunny') {
    ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 9, Math.sin(a) * 9);
      ctx.lineTo(Math.cos(a) * 13, Math.sin(a) * 13);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#e8edf2';
    ctx.beginPath();
    ctx.arc(-5, 2, 6, 0, Math.PI * 2);
    ctx.arc(3, 0, 8, 0, Math.PI * 2);
    ctx.arc(9, 3, 5, 0, Math.PI * 2);
    ctx.fill();
    if (weather === 'Rain' || weather === 'Storm') {
      ctx.strokeStyle = WATER_BLUE;
      for (let i = -1; i <= 1; i += 1) {
        ctx.beginPath();
        ctx.moveTo(i * 7, 10);
        ctx.lineTo(i * 7 - 2, 15);
        ctx.stroke();
      }
    }
    if (weather === 'Storm') {
      ctx.fillStyle = GOLD;
      ctx.beginPath();
      ctx.moveTo(2, 9); ctx.lineTo(-2, 17); ctx.lineTo(2, 17); ctx.lineTo(-1, 24); ctx.lineTo(6, 15); ctx.lineTo(3, 15);
      ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
}
