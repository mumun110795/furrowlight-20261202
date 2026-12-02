// The two working panels. The Seed Shelf (left): every crop with its days, yield, price, best
// seasons and the packets in hand — the planting decision on one card. The Farm Ledger (right):
// the market board with named buyers and deadlines, the stock shed with live sell values, and
// the upgrade shop with each problem and its priced answer side by side.

import { VIEW_WIDTH, seasonOf, HAY_PRICE } from './config.js';
import { CROPS, nameOf, priceOf } from './crops.js';
import { UPGRADES, priceMult, dripProjection } from './upgrades.js';
import { orderPayout } from './market.js';
import { card, fitText, INK, INK_SOFT, GOLD, FONT_BODY, FONT_DISPLAY, roundRect } from './render-ui.js';
import { registerZone } from './input.js';

function closeButton(ctx, x, y) {
  roundRect(ctx, x, y, 24, 24, 6);
  ctx.fillStyle = 'rgba(46,33,24,0.08)';
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = `bold 14px ${FONT_BODY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('×', x + 12, y + 12.5);
  ctx.textAlign = 'left';
  registerZone({ kind: 'closePanel', x, y, w: 24, h: 24 });
}

function smallButton(ctx, x, y, w, h, label, enabled) {
  roundRect(ctx, x, y, w, h, 6);
  ctx.fillStyle = enabled ? GOLD : 'rgba(46,33,24,0.14)';
  ctx.fill();
  ctx.fillStyle = enabled ? INK : INK_SOFT;
  ctx.font = `bold 11px ${FONT_BODY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 0.5);
  ctx.textAlign = 'left';
}

/** The seed shelf: one row per crop, click to take the seed in hand, buy packets at the right. */
export function drawSeedPanel(ctx, state) {
  if (state.panel !== 'seed') return;
  const x = 10;
  const y = 112;
  const w = 322;
  const rowH = 50;
  const h = 44 + CROPS.length * rowH + 30;
  card(ctx, x, y, w, h);
  ctx.fillStyle = INK;
  ctx.font = `bold 15px ${FONT_DISPLAY}`;
  ctx.textBaseline = 'middle';
  ctx.fillText('SEED SHELF', x + 14, y + 22);
  ctx.font = `10.5px ${FONT_BODY}`;
  ctx.fillStyle = INK_SOFT;
  ctx.fillText('one packet plants one bed', x + 118, y + 22.5);
  closeButton(ctx, x + w - 34, y + 10);

  const season = seasonOf(state.day);
  CROPS.forEach((crop, i) => {
    const ry = y + 44 + i * rowH;
    const selected = state.selectedCrop === crop.id;
    if (selected) {
      roundRect(ctx, x + 6, ry + 2, w - 12, rowH - 4, 7);
      ctx.fillStyle = 'rgba(242,177,60,0.25)';
      ctx.fill();
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(x + 22, ry + 17, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.font = `bold 13px ${FONT_BODY}`;
    ctx.fillText(crop.name, x + 36, ry + 16);
    const offSeason = !crop.best.includes(season);
    ctx.fillStyle = INK_SOFT;
    ctx.font = `10.5px ${FONT_BODY}`;
    ctx.fillText(
      `${crop.days + (offSeason ? 2 : 0)} days · ${crop.yieldKg} kg · ${crop.price}c/kg · best ${crop.best.join('/')}${offSeason ? ' (+2d now)' : ''}`,
      x + 36, ry + 34,
    );
    const stock = state.seedStock[crop.id] || 0;
    ctx.fillStyle = INK;
    ctx.font = `bold 12px ${FONT_BODY}`;
    ctx.textAlign = 'right';
    ctx.fillText(`×${stock}`, x + w - 76, ry + 16);
    ctx.textAlign = 'left';
    smallButton(ctx, x + w - 66, ry + 6, 56, 22, `+ ${crop.packet}c`, state.coins >= crop.packet);
    registerZone({ kind: 'seedBuy', cropId: crop.id, x: x + w - 66, y: ry + 6, w: 56, h: 22 });
    registerZone({ kind: 'seedSelect', cropId: crop.id, x: x + 6, y: ry + 2, w: w - 84, h: rowH - 4 });
  });
  ctx.fillStyle = INK_SOFT;
  ctx.font = `10.5px ${FONT_BODY}`;
  ctx.fillText('Keys 1–8 take a seed in hand · click an empty bed to plant it', x + 14, y + h - 15);
}

function sectionTitle(ctx, x, y, text) {
  ctx.fillStyle = INK;
  ctx.font = `bold 13.5px ${FONT_DISPLAY}`;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

/** The farm ledger: market board, stock shed and upgrade shop on one tall card. */
export function drawLedger(ctx, state) {
  if (state.panel !== 'ledger') return;
  const w = 362;
  const x = VIEW_WIDTH - w - 10;
  const y = 112;
  const orderRows = Math.max(1, state.orders.length);
  const stockIds = Object.keys(state.stock).filter((id) => state.stock[id] > 0);
  const h = 40 + 22 + orderRows * 38 + 16 + 22 + Math.max(1, Math.min(6, stockIds.length)) * 23 + 28 + 22 + UPGRADES.length * 42 + 12;
  card(ctx, x, y, w, h);
  ctx.fillStyle = INK;
  ctx.font = `bold 15px ${FONT_DISPLAY}`;
  ctx.textBaseline = 'middle';
  ctx.fillText('FARM LEDGER', x + 14, y + 21);
  closeButton(ctx, x + w - 34, y + 9);

  let cy = y + 44;
  sectionTitle(ctx, x + 14, cy, `MARKET BOARD — ${state.orders.length} open · ${state.ordersFilled}/9 filled`);
  cy += 16;
  if (state.orders.length === 0) {
    ctx.fillStyle = INK_SOFT;
    ctx.font = `11.5px ${FONT_BODY}`;
    ctx.fillText('No open orders — the next buyer pins one at dawn.', x + 14, cy + 12);
    cy += 24;
  }
  for (const order of state.orders) {
    const canFill = (state.stock[order.goodId] || 0) >= order.kg;
    ctx.fillStyle = INK;
    ctx.font = `bold 12px ${FONT_BODY}`;
    ctx.fillText(`${order.buyer} — ${order.shop}`, x + 14, cy + 9);
    ctx.fillStyle = INK_SOFT;
    ctx.font = `11px ${FONT_BODY}`;
    const held = state.stock[order.goodId] || 0;
    ctx.fillText(`${order.kg} kg ${nameOf(order.goodId)} @ ${order.price}c · by day ${order.deadline}${canFill ? '' : ` · shed holds ${held} kg`}`, x + 14, cy + 26);
    smallButton(ctx, x + w - 92, cy + 6, 80, 26, `FILL ${orderPayout(order)}c`, canFill);
    registerZone({ kind: 'orderFill', orderId: order.id, x: x + w - 92, y: cy + 6, w: 80, h: 26 });
    cy += 38;
  }

  cy += 6;
  sectionTitle(ctx, x + 14, cy, `STOCK SHED — stall prices${state.upgrades.cart ? ' +20%' : ''}${state.fairDay ? ' · FAIR +50%' : ''}`);
  cy += 14;
  if (stockIds.length === 0) {
    ctx.fillStyle = INK_SOFT;
    ctx.font = `11.5px ${FONT_BODY}`;
    ctx.fillText('The shed is empty — harvest a ripe bed.', x + 14, cy + 10);
    cy += 22;
  }
  for (const id of stockIds.slice(0, 6)) {
    const amount = state.stock[id];
    const value = Math.round(amount * priceOf(id) * priceMult(state));
    ctx.fillStyle = INK;
    ctx.font = `12px ${FONT_BODY}`;
    ctx.fillText(`${nameOf(id)} × ${amount}`, x + 14, cy + 11);
    smallButton(ctx, x + w - 92, cy, 80, 22, `SELL ${value}c`, true);
    registerZone({ kind: 'sellGood', goodId: id, x: x + w - 92, y: cy, w: 80, h: 22 });
    cy += 23;
  }
  ctx.fillStyle = INK;
  ctx.font = `12px ${FONT_BODY}`;
  ctx.fillText(`Hay bales × ${state.hay} — the pen eats 3 a day`, x + 14, cy + 12);
  smallButton(ctx, x + w - 92, cy + 1, 80, 22, `BUY ${HAY_PRICE}c`, state.coins >= HAY_PRICE);
  registerZone({ kind: 'buyHay', x: x + w - 92, y: cy + 1, w: 80, h: 22 });
  cy += 30;

  sectionTitle(ctx, x + 14, cy, 'UPGRADES — fitted once, working all run');
  cy += 14;
  for (const upgrade of UPGRADES) {
    const owned = state.upgrades[upgrade.id];
    ctx.fillStyle = INK;
    ctx.font = `bold 12px ${FONT_BODY}`;
    ctx.fillText(upgrade.name, x + 14, cy + 9);
    ctx.font = `bold 11.5px ${FONT_BODY}`;
    ctx.textAlign = 'right';
    ctx.fillStyle = owned ? '#4d7d2a' : INK;
    ctx.fillText(owned ? 'OWNED' : `${upgrade.price}c`, x + w - 14, cy + 9);
    ctx.textAlign = 'left';
    ctx.fillStyle = INK_SOFT;
    const effect = upgrade.id === 'drip' && !owned
      ? `${upgrade.effect} (≈${dripProjection(state)} L saved by winter at this pace)`
      : upgrade.effect;
    fitText(ctx, owned ? effect : upgrade.problem, x + 14, cy + 24, w - 28, 10.5, { fill: INK_SOFT });
    if (!owned) fitText(ctx, `→ ${effect}`, x + 14, cy + 36, w - 28, 10.5, { fill: INK_SOFT });
    if (!owned) registerZone({ kind: 'upgradeBuy', upgradeId: upgrade.id, x: x + 6, y: cy, w: w - 12, h: 42 });
    cy += 42;
  }
}

/** Whichever panel is open, if any. */
export function drawPanels(ctx, state) {
  drawSeedPanel(ctx, state);
  drawLedger(ctx, state);
}
