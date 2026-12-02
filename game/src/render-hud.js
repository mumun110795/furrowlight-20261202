// The frame that never leaves the screen: title and season, today's sky and tomorrow's promise,
// coins, water, compost, hay and stock; the 28-day calendar strip with every season coloured;
// the banner (tomorrow's event, the fair, or the market board's value); the dawn report; and
// the toolbar with the watering can in hand and the day-end button.

import {
  VIEW_WIDTH, TOTAL_DAYS, TANK_CAPACITY, seasonOf, dayOfSeason, SEASONS, DAYS_PER_SEASON,
} from './config.js';
import { stockTotal } from './state.js';
import { eventBanner } from './events.js';
import { boardHeadline, boardValue } from './market.js';
import { waterCost } from './upgrades.js';
import { cropById } from './crops.js';
import {
  INK, PARCHMENT, GOLD, HUD_FILL, FONT_DISPLAY, FONT_BODY, weatherGlyph, fitText, roundRect,
} from './render-ui.js';
import { registerZone } from './input.js';

const SEASON_COLOURS = { Spring: '#9ccb6b', Summer: '#f0bd45', Autumn: '#dd8438', Winter: '#a9c8e0' };

function drawTopBar(ctx, state) {
  ctx.fillStyle = HUD_FILL;
  ctx.fillRect(0, 0, VIEW_WIDTH, 52);
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, 52, VIEW_WIDTH, 2);
  ctx.textBaseline = 'middle';

  ctx.fillStyle = GOLD;
  ctx.font = `bold 20px ${FONT_DISPLAY}`;
  ctx.textAlign = 'left';
  ctx.fillText('FURROWLIGHT', 14, 27);

  ctx.fillStyle = PARCHMENT;
  ctx.font = `14px ${FONT_BODY}`;
  const season = seasonOf(state.day);
  ctx.fillText(`${season.toUpperCase()} — Day ${dayOfSeason(state.day)} of ${DAYS_PER_SEASON} · Day ${state.day} of ${TOTAL_DAYS}`, 196, 27);

  weatherGlyph(ctx, state.weather, 512, 26, 0.95);
  ctx.fillStyle = PARCHMENT;
  ctx.font = `bold 13px ${FONT_BODY}`;
  ctx.fillText(state.weather, 532, 19);
  ctx.fillStyle = 'rgba(250,243,222,0.66)';
  ctx.font = `10.5px ${FONT_BODY}`;
  ctx.fillText(`tomorrow: ${state.weatherTomorrow || '—'}`, 532, 38);

  // Water, with its tank bar.
  ctx.fillStyle = 'rgba(250,243,222,0.66)';
  ctx.font = `9px ${FONT_BODY}`;
  ctx.fillText('WATER TANK', 648, 13);
  roundRect(ctx, 648, 20, 96, 10, 5);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fill();
  roundRect(ctx, 648, 20, Math.max(6, 96 * (state.water / TANK_CAPACITY)), 10, 5);
  ctx.fillStyle = '#57b7e8';
  ctx.fill();
  ctx.fillStyle = PARCHMENT;
  ctx.font = `10.5px ${FONT_BODY}`;
  ctx.fillText(`${state.water}/${TANK_CAPACITY} L`, 648, 42);

  const stat = (x, label, value) => {
    ctx.fillStyle = 'rgba(250,243,222,0.66)';
    ctx.font = `9px ${FONT_BODY}`;
    ctx.textAlign = 'left';
    ctx.fillText(label, x, 13);
    ctx.fillStyle = PARCHMENT;
    ctx.font = `bold 14px ${FONT_BODY}`;
    ctx.fillText(value, x, 33);
  };
  stat(772, 'COMPOST', `${state.compost} bags`);
  stat(872, 'HAY', `${state.hay} bales`);
  stat(968, 'STOCK SHED', `${stockTotal(state)} kg`);

  ctx.fillStyle = 'rgba(250,243,222,0.66)';
  ctx.font = `9px ${FONT_BODY}`;
  ctx.textAlign = 'right';
  ctx.fillText('COINS', 1266, 13);
  ctx.fillStyle = GOLD;
  ctx.font = `bold 19px ${FONT_BODY}`;
  ctx.fillText(`${state.coins}c`, 1266, 34);
  ctx.textAlign = 'left';
}

function drawCalendar(ctx, state) {
  const x0 = 8;
  const y = 56;
  const h = 20;
  const w = (VIEW_WIDTH - x0 * 2) / TOTAL_DAYS;
  for (let day = 1; day <= TOTAL_DAYS; day += 1) {
    const x = x0 + (day - 1) * w;
    const season = seasonOf(day);
    ctx.globalAlpha = day < state.day ? 0.45 : day === state.day ? 1 : 0.78;
    ctx.fillStyle = SEASON_COLOURS[season];
    roundRect(ctx, x + 1, y, w - 2, h, 4);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = INK;
    ctx.font = `${day === state.day ? 'bold ' : ''}9.5px ${FONT_BODY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const label = dayOfSeason(day) === 1 ? `${season[0]}${day}` : `${day}`;
    ctx.fillText(label, x + w / 2, y + h / 2 + 0.5);
    if (day === state.day) {
      roundRect(ctx, x + 1, y, w - 2, h, 4);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
  ctx.textAlign = 'left';
  void SEASONS;
}

function drawBanner(ctx, state) {
  let text = null;
  let fill = 'rgba(34,27,17,0.88)';
  let ink = GOLD;
  if (state.eventTomorrow) {
    text = eventBanner(state.eventTomorrow);
    fill = 'rgba(146,64,14,0.94)';
    ink = '#fff3e0';
  } else if (state.fairDay) {
    text = 'MARKET FAIR TODAY — every stall price +50%. Sell the shed, fill the board.';
    fill = 'rgba(84,110,44,0.94)';
    ink = '#f4ffd8';
  } else if (state.orders.length > 0) {
    text = `${boardHeadline(state)} · board worth ${boardValue(state)}c in all`;
  }
  if (!text) return;
  ctx.fillStyle = fill;
  ctx.fillRect(0, 78, VIEW_WIDTH, 26);
  fitText(ctx, text, 14, 91.5, VIEW_WIDTH - 28, 13, { weight: 'bold', fill: ink });
}

function drawDawnReport(ctx, state) {
  const last = state.log[state.log.length - 1];
  if (!last) return;
  ctx.save();
  ctx.font = `11.5px ${FONT_BODY}`;
  const w = Math.min(VIEW_WIDTH - 24, ctx.measureText(`Dawn report — ${last}`).width + 22);
  roundRect(ctx, 10, 762, w, 24, 12);
  ctx.fillStyle = 'rgba(34,27,17,0.78)';
  ctx.fill();
  fitText(ctx, `Dawn report — ${last}`, 21, 774.5, w - 20, 11.5, { fill: PARCHMENT });
  ctx.restore();
}

function button(ctx, x, y, w, h, label, sub, { active = false, gold = false } = {}) {
  roundRect(ctx, x, y, w, h, 8);
  ctx.fillStyle = gold ? GOLD : active ? 'rgba(242,177,60,0.28)' : 'rgba(250,243,222,0.10)';
  ctx.fill();
  ctx.strokeStyle = active || gold ? GOLD : 'rgba(250,243,222,0.4)';
  ctx.lineWidth = active || gold ? 2 : 1;
  ctx.stroke();
  ctx.fillStyle = gold ? INK : PARCHMENT;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `bold 12.5px ${FONT_BODY}`;
  ctx.fillText(label, x + w / 2, sub ? y + h / 2 - 7 : y + h / 2);
  if (sub) {
    ctx.font = `9.5px ${FONT_BODY}`;
    ctx.fillStyle = gold ? 'rgba(46,33,24,0.75)' : 'rgba(250,243,222,0.7)';
    ctx.fillText(sub, x + w / 2, y + h / 2 + 9);
  }
  ctx.textAlign = 'left';
}

function drawToolbar(ctx, state, hint) {
  ctx.fillStyle = HUD_FILL;
  ctx.fillRect(0, 795, VIEW_WIDTH, 58);
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, 795, VIEW_WIDTH, 2);
  const y = 804;
  const h = 42;
  const tools = [
    ['plant', 'PLANT', cropById(state.selectedCrop)?.name.split(' ')[1] || ''],
    ['water', 'WATER', `${waterCost(state)} L a bed`],
    ['compost', 'COMPOST', `${state.compost} bags`],
    ['harvest', 'HARVEST', 'ripe beds & trees'],
  ];
  let x = 12;
  for (const [tool, label, sub] of tools) {
    button(ctx, x, y, 108, h, label, sub, { active: state.tool === tool });
    registerZone({ kind: 'tool', tool, x, y, w: 108, h });
    x += 116;
  }
  button(ctx, x, y, 104, h, 'SEED SHELF', 'packets & prices', { active: state.panel === 'seed' });
  registerZone({ kind: 'panelSeed', x, y, w: 104, h });
  x += 112;
  button(ctx, x, y, 128, h, 'LEDGER', `${state.orders.length} orders open`, { active: state.panel === 'ledger' });
  registerZone({ kind: 'panelLedger', x, y, w: 128, h });
  x += 136;

  fitText(ctx, hint || '', x + 4, 825, 372, 11.5, { fill: 'rgba(250,243,222,0.85)' });

  const endX = VIEW_WIDTH - 150;
  button(ctx, endX, y, 138, h, state.over ? 'RUN GRADED' : 'END DAY', state.over ? '' : `day ${state.day} of ${TOTAL_DAYS}`, { gold: !state.over });
  if (!state.over) registerZone({ kind: 'endday', x: endX, y, w: 138, h });
}

/** The whole HUD: top bar, calendar, banner, dawn report and toolbar. */
export function drawHud(ctx, state, hint) {
  drawTopBar(ctx, state);
  drawCalendar(ctx, state);
  drawBanner(ctx, state);
  drawDawnReport(ctx, state);
  drawToolbar(ctx, state, hint);
}
