// The end of a day, in the order the farm feels it: crops drink and grow overnight, dawn
// brings the promised weather, the well, the pen and the board — and the day's event lands.
// Soil moisture is the memory of the farm: it is spent by growth, dried by sun, restored by
// rain and the watering can, and it carries across days and seasons until winter rests the beds.

import { TOTAL_DAYS, TANK_CAPACITY, HAY_PER_DAY, COW_COUNT, HEN_COUNT, MILK_CAP, EGG_CAP, seasonOf } from './config.js';
import { evaporation, soakFloor, skyWater, rollWeather } from './weather.js';
import { eventOn } from './events.js';
import { owns, wellRefill } from './upgrades.js';
import { cropById } from './crops.js';
import { maybeSpawnOrder, expireOrders } from './market.js';
import { note } from './state.js';
import { computeGrade } from './grade.js';

/** Overnight: planted beds drink their moisture and turn it into growth. */
function overnightGrowth(state) {
  const drying = evaporation(state.weather);
  for (const bed of state.beds) {
    if (!bed.cropId) {
      bed.moisture = Math.max(0, bed.moisture - drying);
      continue;
    }
    if (!bed.ready) {
      if (bed.moisture > 0) {
        bed.growth += 1;
        bed.dryDays = 0;
        if (bed.growth >= bed.needed) bed.ready = true;
      } else {
        bed.dryDays += 1;
      }
    }
    const loss = bed.composted ? Math.max(0, drying - 1) : drying;
    bed.moisture = Math.max(0, bed.moisture - loss);
  }
}

/** The dawn event lands: fair, crows, drought, blight or the first frost. */
function dawnEvent(state) {
  const event = eventOn(state.day);
  state.eventToday = event;
  state.eventTomorrow = eventOn(state.day + 1);
  if (!event) return;
  if (event.id === 'fair') {
    state.fairDay = true;
    note(state, 'Market Fair today — every stall price is up by half.');
  }
  if (event.id === 'crows') {
    if (owns(state, 'scarecrow')) {
      note(state, 'Crows came at dawn — and left hungry. The scarecrow earned its keep.');
    } else {
      let target = null;
      let best = -1;
      for (const bed of state.beds) {
        if (!bed.cropId || bed.pecked) continue;
        const crop = cropById(bed.cropId);
        const value = (bed.ready ? 2 : 1) * crop.yieldKg * (bed.growth / bed.needed);
        if (value > best) { best = value; target = bed; }
      }
      if (target) {
        target.pecked = true;
        note(state, `Crows took their share of the ${cropById(target.cropId).name} — that bed yields 40% less.`);
      }
    }
  }
  if (event.id === 'drought') {
    state.droughtDays = 2;
    note(state, 'Drought: the well gives nothing for two dawns (a pump still draws half).');
  }
  if (event.id === 'blight') {
    let hurt = 0;
    let cured = 0;
    for (const bed of state.beds) {
      if (!bed.cropId) continue;
      if (bed.composted) {
        if (owns(state, 'tea')) { bed.growth += 1; cured += 1; if (bed.growth >= bed.needed) bed.ready = true; }
      } else {
        bed.growth = Math.max(0, bed.growth - 2);
        bed.blighted = true;
        hurt += 1;
      }
    }
    note(state, `Blight spores: ${hurt} uncomposted beds lost 2 growth days${cured ? `; tea pushed ${cured} dressed beds a day ahead` : ''}.`);
  }
  if (event.id === 'frost') {
    let lost = 0;
    for (const bed of state.beds) {
      if (bed.cropId) {
        lost += 1;
        bed.cropId = null;
        bed.growth = 0;
        bed.ready = false;
        bed.composted = false;
        bed.blighted = false;
        bed.pecked = false;
      }
    }
    note(state, lost > 0 ? `First frost: ${lost} growing beds were lost. The beds rest until spring.` : 'First frost: the beds were already bare. Winter is for the shed and the pen.');
  }
}

/** Dawn water: the promised sky arrives, then the well (drought permitting). */
function dawnWater(state) {
  state.weather = state.weatherTomorrow || state.weather;
  const floor = soakFloor(state.weather);
  if (floor > 0) {
    for (const bed of state.beds) bed.moisture = Math.max(bed.moisture, floor);
  }
  state.water = Math.min(TANK_CAPACITY, state.water + skyWater(state.weather));
  const drought = state.droughtDays > 0;
  state.water = Math.min(TANK_CAPACITY, state.water + wellRefill(state, drought));
  if (state.droughtDays > 0) state.droughtDays -= 1;
  state.weatherTomorrow = rollWeather(state.rng, Math.min(TOTAL_DAYS, state.day + 1));
}

/** Dawn at the pen: fed animals produce; the manure fork adds to the heap every other dawn. */
function dawnAnimals(state) {
  if (state.hay >= HAY_PER_DAY) {
    state.hay -= HAY_PER_DAY;
    state.milkReady = Math.min(MILK_CAP, state.milkReady + COW_COUNT);
    state.eggsReady = Math.min(EGG_CAP, state.eggsReady + HEN_COUNT);
    if (state.day % 2 === 0) {
      state.compost += 1;
      note(state, 'Manure forked onto the compost heap (+1 compost).');
    }
  } else {
    note(state, 'The pen went hungry — no milk or eggs today. Buy hay or harvest corn.');
  }
}

/** Dawn in the orchard: summer sets fruit, winter drops whatever was left hanging. */
function dawnOrchard(state) {
  const season = seasonOf(state.day);
  if (season === 'Summer') {
    for (const tree of state.trees) tree.fruit = Math.min(12, tree.fruit + 3);
  }
  if (season === 'Winter') {
    for (const tree of state.trees) tree.fruit = 0;
  }
}

/** End the current day and run the whole dawn. On day 28 this settles the run instead. */
export function endDay(state) {
  if (state.over) return;
  if (state.day >= TOTAL_DAYS) {
    state.grade = computeGrade(state);
    state.over = true;
    return;
  }
  overnightGrowth(state);
  state.day += 1;
  state.fairDay = false;
  dawnEvent(state);
  dawnWater(state);
  dawnAnimals(state);
  dawnOrchard(state);
  expireOrders(state);
  maybeSpawnOrder(state);
}
