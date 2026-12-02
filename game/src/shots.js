// The four dossier scenes behind ?shot=cover|plant|systems|grade. Each stages a real state of
// the game — beds, board, shed and purse set exactly as play could leave them — so the frame
// is the game itself at that moment, reproducible from the seed alone.

import { seasonOf } from './config.js';
import { cropById, daysNeeded } from './crops.js';
import { BUYERS } from './market.js';
import { eventOn } from './events.js';
import { computeGrade } from './grade.js';

function setBed(state, id, cropId, frac, opts = {}) {
  const bed = state.beds[id];
  const crop = cropById(cropId);
  bed.cropId = cropId;
  bed.needed = daysNeeded(crop, seasonOf(state.day));
  bed.growth = Math.min(bed.needed, Math.round(bed.needed * frac));
  bed.ready = frac >= 1;
  bed.moisture = opts.moisture ?? 2;
  bed.composted = !!opts.composted;
  bed.blighted = !!opts.blighted;
  bed.pecked = !!opts.pecked;
  bed.dryDays = 0;
}

function setMoisture(state, id, moisture) {
  state.beds[id].moisture = moisture;
}

function addOrder(state, buyerName, goodId, kg, price, deadline) {
  const buyer = BUYERS.find((b) => b.name === buyerName);
  state.ordersSpawned += 1;
  state.orders.push({
    id: state.ordersSpawned,
    buyer: buyer.name,
    shop: buyer.shop,
    goodId,
    kg,
    price,
    deadline,
  });
}

/** The cover: high summer, the can in hand, ripe beds calling, the board worth real money. */
function stageCover(state) {
  state.day = 10;
  state.weather = 'Sunny';
  state.weatherTomorrow = 'Cloudy';
  state.coins = 342;
  state.coinsEarned = 386;
  state.water = 38;
  state.compost = 7;
  state.hay = 9;
  setBed(state, 0, 'corn', 0.8, { moisture: 2 });
  setBed(state, 2, 'tomato', 0.5, { moisture: 3 });
  setBed(state, 3, 'melon', 1, { moisture: 2 });
  setBed(state, 4, 'pumpkin', 0.4, { moisture: 2 });
  setBed(state, 5, 'kale', 0.7, { moisture: 1 });
  setBed(state, 6, 'beet', 0.3, { moisture: 2 });
  setBed(state, 8, 'lettuce', 1, { moisture: 3 });
  setBed(state, 9, 'carrot', 0.6, { moisture: 2 });
  setBed(state, 11, 'tomato', 1, { moisture: 2, composted: true });
  setBed(state, 13, 'corn', 1, { moisture: 3 });
  setBed(state, 14, 'carrot', 0.6, { moisture: 1 });
  setBed(state, 15, 'lettuce', 0.5, { moisture: 2 });
  setBed(state, 16, 'tomato', 1, { moisture: 2 });
  setBed(state, 17, 'melon', 0.85, { moisture: 2 });
  setMoisture(state, 1, 2); setMoisture(state, 7, 1); setMoisture(state, 10, 3); setMoisture(state, 12, 2);
  state.trees = [{ fruit: 12 }, { fruit: 12 }, { fruit: 4 }, { fruit: 12 }, { fruit: 0 }, { fruit: 9 }];
  state.milkReady = 8;
  state.eggsReady = 12;
  state.stock = { tomato: 9, apple: 10, corn: 14 };
  state.harvestedKg = { lettuce: 12, tomato: 18, corn: 14, carrot: 10 };
  state.ordersFilled = 2;
  state.ordersSpawned = 2;
  addOrder(state, 'Tomas Reyes', 'melon', 12, 14, 15);
  addOrder(state, 'Marta Ellison', 'corn', 14, 6, 13);
  addOrder(state, 'Priya Nair', 'apple', 10, 6, 14);
  state.tool = 'water';
  return 'The can is out — one soaking grows a bed for days.';
}

/** Spring planting: the seed shelf open, fresh beds tagged with their crops and days. */
function stagePlant(state) {
  state.day = 2;
  state.weather = 'Cloudy';
  state.weatherTomorrow = 'Rain';
  state.coins = 108;
  state.water = 46;
  state.compost = 6;
  state.hay = 11;
  setBed(state, 13, 'tomato', 0, { moisture: 2 });
  setBed(state, 12, 'lettuce', 0, { moisture: 2 });
  setBed(state, 16, 'carrot', 0, { moisture: 3 });
  setBed(state, 14, 'beet', 0, { moisture: 2 });
  setBed(state, 17, 'lettuce', 0.34, { moisture: 3 });
  setBed(state, 4, 'carrot', 0.25, { moisture: 2 });
  setMoisture(state, 0, 2); setMoisture(state, 8, 1); setMoisture(state, 5, 3); setMoisture(state, 15, 2);
  state.milkReady = 4;
  state.eggsReady = 6;
  state.ordersSpawned = 0;
  addOrder(state, 'June Castellano', 'lettuce', 10, 5, 6);
  state.panel = 'seed';
  state.selectedCrop = 'tomato';
  state.tool = 'plant';
  return 'Spring: a seed in hand, rain promised tomorrow — plant the thirsty ones today.';
}

/** Autumn systems: the ledger open on the board, the shed and the shop, the day the blight came. */
function stageSystems(state) {
  state.day = 18;
  state.weather = 'Cloudy';
  state.weatherTomorrow = 'Rain';
  state.eventToday = eventOn(18);
  state.coins = 512;
  state.coinsEarned = 640;
  state.water = 22;
  state.compost = 3;
  state.hay = 6;
  state.upgrades = { scarecrow: true, drip: true };
  setBed(state, 13, 'pumpkin', 1, { moisture: 2, composted: true });
  setBed(state, 5, 'pumpkin', 1, { moisture: 1 });
  setBed(state, 14, 'kale', 1, { moisture: 2 });
  setBed(state, 16, 'beet', 1, { moisture: 2 });
  setBed(state, 4, 'pumpkin', 0.7, { moisture: 1, blighted: true });
  setBed(state, 6, 'kale', 0.5, { moisture: 2 });
  setBed(state, 15, 'carrot', 0.8, { moisture: 3 });
  setBed(state, 3, 'corn', 0.9, { moisture: 1 });
  setMoisture(state, 0, 1); setMoisture(state, 9, 2); setMoisture(state, 12, 2);
  state.trees = [{ fruit: 10 }, { fruit: 0 }, { fruit: 12 }, { fruit: 3 }, { fruit: 8 }, { fruit: 0 }];
  state.milkReady = 4;
  state.eggsReady = 9;
  state.stock = { pumpkin: 18, apple: 12, kale: 7, beet: 8, milk: 4, eggs: 9 };
  state.harvestedKg = { lettuce: 18, carrot: 20, tomato: 27, pumpkin: 18, apple: 12 };
  state.ordersFilled = 4;
  state.ordersSpawned = 4;
  addOrder(state, 'Priya Nair', 'pumpkin', 16, 9, 21);
  addOrder(state, 'Bram Okafor', 'carrot', 12, 6, 20);
  addOrder(state, 'Marta Ellison', 'beet', 8, 6, 19);
  state.log = ['Blight spores: 3 uncomposted beds lost 2 growth days.'];
  state.panel = 'ledger';
  state.tool = 'harvest';
  return 'The ledger: fill the pumpkin order, sell the kale, price the next upgrade.';
}

/** The grade: winter, the beds at rest, the reckoning panel over the snow. */
function stageGrade(state) {
  state.day = 28;
  state.weather = 'Cloudy';
  state.weatherTomorrow = 'Sunny';
  state.coins = 233;
  state.coinsEarned = 655;
  state.water = 18;
  state.compost = 4;
  state.hay = 2;
  state.harvestedKg = { lettuce: 24, carrot: 40, beet: 24, tomato: 36, kale: 21, corn: 28, melon: 12, pumpkin: 36, apple: 30 };
  state.milkTotal = 44;
  state.eggsTotal = 79;
  state.ordersFilled = 5;
  state.ordersSpawned = 9;
  state.stock = { pumpkin: 18, apple: 12, milk: 3 };
  for (const bed of state.beds) bed.moisture = 1;
  state.grade = computeGrade(state);
  state.over = true;
  return '';
}

const SCENES = { cover: stageCover, plant: stagePlant, systems: stageSystems, grade: stageGrade };

/** Stage the named scene on a fresh state; returns the toolbar hint for the frame. */
export function stageShot(name, state) {
  const scene = SCENES[name] || SCENES.cover;
  return scene(state);
}
