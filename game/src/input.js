// Pointer and keyboard input. Renderers register clickable zones as they draw (beds, trees,
// panels, buttons); this module keeps the registry, hit-tests it topmost-first, and turns a
// click into the matching action. It never draws and never decides rules — actions.js does.

import { VIEW_WIDTH, VIEW_HEIGHT } from './config.js';
import {
  plantBed, waterBed, compostBed, harvestBed, harvestTree, collectPen,
  buySeed, buyHay, buyUpgrade, sellStock, fillOrder,
} from './actions.js';
import { CROPS } from './crops.js';

let zones = [];

/** Called by renderers while drawing; zones later in the frame sit on top. */
export function registerZone(zone) {
  zones.push(zone);
}

/** Called once per frame before drawing begins. */
export function clearZones() {
  zones = [];
}

function zoneAt(x, y) {
  for (let i = zones.length - 1; i >= 0; i -= 1) {
    const z = zones[i];
    if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) return z;
  }
  return null;
}

const TOOL_MESSAGES = {
  plant: 'Seed in hand — pick a packet in the seed shelf, then click an empty bed.',
  water: 'Watering can in hand — click a bed to soak it. Moisture carries for days.',
  compost: 'Compost fork in hand — click a bed to dress it: +50% yield, slower drying, no blight.',
  harvest: 'Harvest basket in hand — click a ripe bed, a laden tree, or the pen.',
};

/** Wire pointer and keyboard to the state. Hooks: onResult(result, kind), onEndDay(), onRestart(). */
export function attachInput(canvas, state, hooks) {
  const toView = (event) => {
    const rect = canvas.getBoundingClientRect();
    return [
      (event.clientX - rect.left) * (VIEW_WIDTH / rect.width),
      (event.clientY - rect.top) * (VIEW_HEIGHT / rect.height),
    ];
  };

  canvas.addEventListener('pointermove', (event) => {
    const [x, y] = toView(event);
    const zone = zoneAt(x, y);
    state.hover = zone && (zone.kind === 'bed' || zone.kind === 'tree') ? { kind: zone.kind, id: zone.id } : null;
  });

  canvas.addEventListener('pointerdown', (event) => {
    const [x, y] = toView(event);
    const zone = zoneAt(x, y);
    if (!zone) return;
    dispatch(state, zone, hooks);
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') { state.panel = null; return; }
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      hooks.onEndDay();
      return;
    }
    const tools = { w: 'water', c: 'compost', h: 'harvest', p: 'plant' };
    const lower = event.key.toLowerCase();
    if (tools[lower]) {
      state.tool = tools[lower];
      hooks.onResult({ ok: true, message: TOOL_MESSAGES[state.tool] }, 'tool');
      return;
    }
    if (lower === 'm') { state.panel = state.panel === 'ledger' ? null : 'ledger'; return; }
    if (lower === 's') { state.panel = state.panel === 'seed' ? null : 'seed'; return; }
    const digit = Number.parseInt(event.key, 10);
    if (digit >= 1 && digit <= CROPS.length) {
      state.selectedCrop = CROPS[digit - 1].id;
      state.tool = 'plant';
      hooks.onResult({ ok: true, message: `${CROPS[digit - 1].name} in hand — click an empty bed to plant.` }, 'tool');
    }
  });
}

function dispatch(state, zone, hooks) {
  const done = (result, kind) => hooks.onResult(result, kind);
  switch (zone.kind) {
    case 'bed': {
      const bed = state.beds[zone.id];
      if (bed.ready) { done(harvestBed(state, zone.id), 'harvest'); return; }
      if (state.tool === 'water') { done(waterBed(state, zone.id), 'water'); return; }
      if (state.tool === 'compost') { done(compostBed(state, zone.id), 'compost'); return; }
      if (state.tool === 'harvest') { done(harvestBed(state, zone.id), 'harvest'); return; }
      done(plantBed(state, zone.id), 'plant');
      return;
    }
    case 'tree': done(harvestTree(state, zone.id), 'harvest'); return;
    case 'pen': done(collectPen(state), 'collect'); return;
    case 'tool':
      state.tool = zone.tool;
      done({ ok: true, message: TOOL_MESSAGES[zone.tool] }, 'tool');
      return;
    case 'panelSeed': state.panel = state.panel === 'seed' ? null : 'seed'; return;
    case 'panelLedger': state.panel = state.panel === 'ledger' ? null : 'ledger'; return;
    case 'closePanel': state.panel = null; return;
    case 'seedSelect':
      state.selectedCrop = zone.cropId;
      state.tool = 'plant';
      done({ ok: true, message: TOOL_MESSAGES.plant }, 'tool');
      return;
    case 'seedBuy': done(buySeed(state, zone.cropId), 'coin'); return;
    case 'orderFill': done(fillOrder(state, zone.orderId), 'coin'); return;
    case 'sellGood': done(sellStock(state, zone.goodId), 'coin'); return;
    case 'buyHay': done(buyHay(state), 'coin'); return;
    case 'upgradeBuy': done(buyUpgrade(state, zone.upgradeId), 'coin'); return;
    case 'endday': hooks.onEndDay(); return;
    case 'restart': hooks.onRestart(); return;
    default:
  }
}
