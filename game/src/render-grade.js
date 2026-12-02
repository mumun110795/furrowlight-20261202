// The winter reckoning panel, drawn over the snow backdrop when the run ends: the grade in a
// gold ring, the score broken into the exact lines that made it, the harvest by crop, what the
// shed still holds, and the farm's whole census in one line — the content frame of the dossier.

import { VIEW_WIDTH, VIEW_HEIGHT, COW_COUNT, HEN_COUNT, TOTAL_DAYS } from './config.js';
import { CROPS, nameOf } from './crops.js';
import { BED_COUNT, TREE_COUNT } from './bed-layout.js';
import { UPGRADES } from './upgrades.js';
import { GRADE_BANDS, nextBand } from './grade.js';
import { card, fitText, INK, INK_SOFT, GOLD, FONT_DISPLAY, FONT_BODY, roundRect } from './render-ui.js';
import { registerZone } from './input.js';

export function drawGrade(ctx, state) {
  if (!state.over || !state.grade) return;
  const grade = state.grade;
  ctx.fillStyle = 'rgba(18,14,6,0.45)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

  const w = 680;
  const h = 566;
  const x = (VIEW_WIDTH - w) / 2;
  const y = 118;
  card(ctx, x, y, w, h);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = INK;
  ctx.font = `bold 25px ${FONT_DISPLAY}`;
  ctx.fillText("WINTER'S RECKONING", VIEW_WIDTH / 2, y + 34);
  ctx.font = `12px ${FONT_BODY}`;
  ctx.fillStyle = INK_SOFT;
  ctx.fillText('Twenty-eight days on one painted farm, weighed and graded', VIEW_WIDTH / 2, y + 58);

  // The grade ring.
  const ringX = x + 92;
  const ringY = y + 138;
  ctx.beginPath();
  ctx.arc(ringX, ringY, 52, 0, Math.PI * 2);
  ctx.fillStyle = '#fdf6da';
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = GOLD;
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = `bold 58px ${FONT_DISPLAY}`;
  ctx.fillText(grade.letter, ringX, ringY + 3);

  // The score, line by line, exactly as grade.js adds it.
  const lines = [
    ['Coins earned at the stall and the board', `${state.coinsEarned}c`],
    ['Harvest brought in', `${grade.totalKg} kg  (+${grade.totalKg * 2})`],
    ['Orders filled for named buyers', `${state.ordersFilled} of ${grade.ordersTotal}  (+${state.ordersFilled * 40})`],
    ['Milk and eggs from the pen', `${state.milkTotal} churns · ${state.eggsTotal} eggs  (+${state.milkTotal * 3 + state.eggsTotal})`],
  ];
  ctx.textAlign = 'left';
  let ly = y + 92;
  for (const [label, value] of lines) {
    ctx.fillStyle = INK;
    ctx.font = `13.5px ${FONT_BODY}`;
    ctx.fillText(label, x + 176, ly);
    ctx.textAlign = 'right';
    ctx.font = `bold 13.5px ${FONT_BODY}`;
    ctx.fillText(value, x + w - 28, ly);
    ctx.textAlign = 'left';
    ly += 24;
  }
  ctx.font = `bold 16px ${FONT_BODY}`;
  ctx.fillStyle = INK;
  ctx.fillText('SCORE', x + 176, ly + 4);
  ctx.textAlign = 'right';
  ctx.fillText(`${grade.score}`, x + w - 28, ly + 4);
  ctx.textAlign = 'left';
  const next = nextBand(grade.letter);
  ctx.font = `11.5px ${FONT_BODY}`;
  ctx.fillStyle = INK_SOFT;
  const bandText = next
    ? `Grade ${next.letter} at ${next.min} — ${next.min - grade.score} points away · bands: ${GRADE_BANDS.map((b) => `${b.letter} ${b.min}+`).join(' · ')}`
    : 'The highest grade the valley gives.';
  fitText(ctx, bandText, x + 176, ly + 26, w - 204, 11.5, { fill: INK_SOFT });

  // The harvest by crop, two columns.
  const harvested = Object.entries(state.harvestedKg).filter(([, kg]) => kg > 0);
  ctx.fillStyle = INK;
  ctx.font = `bold 13.5px ${FONT_DISPLAY}`;
  ctx.fillText('THE HARVEST, BY CROP', x + 28, y + 236);
  let hy = y + 262;
  harvested.forEach(([id, kg], i) => {
    const colX = i % 2 === 0 ? x + 28 : x + w / 2 + 12;
    if (i % 2 === 0 && i > 0) hy += 21;
    ctx.fillStyle = INK;
    ctx.font = `12.5px ${FONT_BODY}`;
    ctx.fillText(`${nameOf(id)} — ${kg} kg`, colX, hy);
  });
  if (harvested.length === 0) {
    ctx.fillStyle = INK_SOFT;
    ctx.font = `12.5px ${FONT_BODY}`;
    ctx.fillText('Nothing was harvested. The valley keeps its counsel.', x + 28, hy);
  }

  // What the shed still holds at the frost.
  const shed = Object.entries(state.stock).filter(([, n]) => n > 0)
    .map(([id, n]) => `${nameOf(id)} × ${n}`).join(' · ') || 'bare shelves';
  const shedY = y + 262 + Math.ceil(Math.max(1, harvested.length) / 2) * 21 + 18;
  ctx.fillStyle = INK;
  ctx.font = `bold 13.5px ${FONT_DISPLAY}`;
  ctx.fillText('IN THE SHED AT THE FROST', x + 28, shedY);
  fitText(ctx, `${shed} · compost ${state.compost} bags · hay ${state.hay} bales · purse ${state.coins}c`, x + 28, shedY + 22, w - 56, 12.5, {});

  // The census line: everything the farm holds, counted.
  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.font = `bold 13px ${FONT_BODY}`;
  ctx.fillText(
    `${CROPS.length} crops · ${BED_COUNT} beds · ${TREE_COUNT} apple trees · ${COW_COUNT} cows · ${HEN_COUNT} hens · ${grade.ordersTotal} market orders · ${UPGRADES.length} upgrades · 4 seasons · ${TOTAL_DAYS} days`,
    VIEW_WIDTH / 2, y + h - 74,
  );

  const bw = 190;
  const bx = VIEW_WIDTH / 2 - bw / 2;
  const by = y + h - 56;
  roundRect(ctx, bx, by, bw, 38, 8);
  ctx.fillStyle = GOLD;
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = `bold 14px ${FONT_BODY}`;
  ctx.fillText('PLANT AGAIN', VIEW_WIDTH / 2, by + 20);
  registerZone({ kind: 'restart', x: bx, y: by, w: bw, h: 38 });
  ctx.textAlign = 'left';
}
