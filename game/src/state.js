// The whole farm as one plain state object, built fresh per run from a seed.
// Everything the renderers draw and the day cycle mutates lives here — nothing hides in the DOM.

import {
  START_COINS, START_COMPOST, START_HAY, TANK_START, COW_COUNT, HEN_COUNT,
} from './config.js';
import { BED_COUNT, TREE_COUNT } from './bed-layout.js';
import { CROPS } from './crops.js';
import { makeRng } from './rng.js';
import { rollWeather } from './weather.js';

export function newBed() {
  return {
    cropId: null,     // null = empty soil
    growth: 0,        // growth days banked toward daysNeeded
    needed: 0,        // growth days this planting requires
    moisture: 1,      // 0..3, carried between days; growth only drinks while moisture > 0
    dryDays: 0,       // consecutive dawns with no water to drink
    composted: false, // a compost dressing: +50% yield, slower drying
    ready: false,     // ripe and waiting for the harvest click
    blighted: false,  // marked by the blight event until harvested or cured
    pecked: false,    // a crow raid has taken its share: this planting yields 60%
  };
}

export function newGame(seed) {
  const rng = makeRng(seed);
  const seeds = {};
  for (const crop of CROPS) seeds[crop.id] = 0;
  seeds.lettuce = 3; // a starter bundle of seed packets in the potting shed
  seeds.carrot = 2;
  seeds.beet = 2;

  return {
    seed,
    rng,
    day: 1,
    weather: rollWeather(rng, 1),       // today's sky, rolled before the run begins
    weatherTomorrow: rollWeather(rng, 2), // the almanac's promise, shown in the HUD
    coins: START_COINS,
    coinsEarned: 0,         // lifetime gross, the grade's main ingredient
    water: TANK_START,
    compost: START_COMPOST,
    hay: START_HAY,
    beds: Array.from({ length: BED_COUNT }, () => newBed()),
    trees: Array.from({ length: TREE_COUNT }, () => ({ fruit: 0 })), // kilograms of apples ripening per tree
    milkReady: 0,           // churns waiting on the pail shelf
    eggsReady: 0,           // eggs waiting in the pen basket
    stock: {},              // harvested goods by id: crop ids, 'apple', 'milk', 'eggs'
    seedStock: seeds,       // unplanted seed packets by crop id
    upgrades: {},           // owned upgrade ids -> true
    orders: [],             // open market orders (see market.js)
    ordersFilled: 0,
    ordersSpawned: 0,
    harvestedKg: {},        // lifetime kilograms by crop id, for the grade panel
    milkTotal: 0,
    eggsTotal: 0,
    eventToday: null,       // the event resolving at today's dawn, if any
    eventTomorrow: null,    // the announced event, shown in the banner
    fairDay: false,         // market fair: stall prices +50% today
    droughtDays: 0,         // drought days remaining (no well refill)
    log: [],                // short dawn report lines, newest last
    over: false,            // true once day 28 has ended and the grade is set
    grade: null,            // filled by grade.js at the end of the run
    selectedCrop: 'lettuce',
    tool: 'plant',          // 'plant' | 'water' | 'compost' | 'harvest'
    panel: null,            // null | 'seed' | 'ledger'
    pops: [],               // floating feedback texts { x, y, text, t, colour }
  };
}

/** Add goods to the stock shed. */
export function addStock(state, id, amount) {
  state.stock[id] = (state.stock[id] || 0) + amount;
}

/** Total kilograms/units currently in the stock shed. */
export function stockTotal(state) {
  return Object.values(state.stock).reduce((sum, n) => sum + n, 0);
}

/** Note for the dawn report (kept short; the report shows the last few). */
export function note(state, text) {
  state.log.push(text);
  if (state.log.length > 6) state.log.shift();
}

/** A floating feedback pop at an art-space point. */
export function pop(state, x, y, text, colour) {
  state.pops.push({ x, y, text, t: 0, colour: colour || '#fff7d6' });
}
