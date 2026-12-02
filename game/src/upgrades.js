// The six upgrades of Furrowlight, each a priced answer to a named problem, each sold with its
// numbers shown before and after. The shop panel computes the after figures live from the farm
// as it stands, so the trade-off on screen is the trade-off in the rules — the code paths in
// actions.js and day-cycle.js read the same helpers below.

import { WATER_PER_BED, WATER_PER_BED_DRIP, WELL_REFILL, WELL_REFILL_PUMPED } from './config.js';

export const UPGRADES = [
  {
    id: 'scarecrow', name: 'Scarecrow', price: 45,
    problem: 'Crow raids take 40% of the ripest bed',
    effect: 'Crows take 0% — raids end with an empty sky',
  },
  {
    id: 'drip', name: 'Drip Lines', price: 70,
    problem: `Watering a bed costs ${WATER_PER_BED} L from the tank`,
    effect: `Watering a bed costs ${WATER_PER_BED_DRIP} L — every tank waters twice the beds`,
  },
  {
    id: 'pump', name: 'Deep Well Pump', price: 80,
    problem: `The well gives ${WELL_REFILL} L each dawn, and nothing in a drought`,
    effect: `The well gives ${WELL_REFILL_PUMPED} L a dawn, and still ${Math.floor(WELL_REFILL_PUMPED / 2)} L in a drought`,
  },
  {
    id: 'tea', name: 'Compost Tea Kit', price: 55,
    problem: 'A compost dressing lifts yield by 50%',
    effect: 'Dressed beds yield +75%, and tea cures blight overnight',
  },
  {
    id: 'cloche', name: 'Glass Cloche Set', price: 65,
    problem: 'Crops grow one day for every watered day',
    effect: 'Every crop needs 1 fewer growth day (min 2) under glass',
  },
  {
    id: 'cart', name: 'Market Cart', price: 50,
    problem: 'Stall prices are the printed price, orders come three at a time',
    effect: 'All stall prices +20%, and the board holds one more order',
  },
];

const BY_ID = new Map(UPGRADES.map((upgrade) => [upgrade.id, upgrade]));

export function upgradeById(id) {
  return BY_ID.get(id);
}

export function owns(state, id) {
  return state.upgrades[id] === true;
}

/** Litres one watering costs on this farm today. */
export function waterCost(state) {
  return owns(state, 'drip') ? WATER_PER_BED_DRIP : WATER_PER_BED;
}

/** Litres the well delivers at dawn (drought-aware). */
export function wellRefill(state, drought) {
  if (drought) return owns(state, 'pump') ? Math.floor(WELL_REFILL_PUMPED / 2) : 0;
  return owns(state, 'pump') ? WELL_REFILL_PUMPED : WELL_REFILL;
}

/** Yield multiplier for a compost-dressed bed. */
export function compostYieldMult(state) {
  return owns(state, 'tea') ? 1.75 : 1.5;
}

/** Stall price multiplier (market cart, and the fair day on top). */
export function priceMult(state) {
  return (owns(state, 'cart') ? 1.2 : 1) * (state.fairDay ? 1.5 : 1);
}

/** How many market orders the board can hold at once. */
export function orderSlots(state) {
  return owns(state, 'cart') ? 4 : 3;
}

/** Projected season water saving of Drip Lines, from the beds watered so far pace: shown in the shop. */
export function dripProjection(state) {
  const planted = state.beds.filter((bed) => bed.cropId).length;
  const daysLeft = 29 - state.day;
  const waterings = Math.max(1, Math.round(planted * daysLeft * 0.5));
  return waterings * (WATER_PER_BED - WATER_PER_BED_DRIP);
}
