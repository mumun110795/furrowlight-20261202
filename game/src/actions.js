// Every verb the player has, as small functions over the state. Each returns { ok, message }:
// the message is spoken in the status line and shown as the hint under the toolbar, so a refused
// action always says why. Rendering never happens here; feedback pops are queued on the state.

import { seasonOf, HAY_PRICE, MILK_CAP, EGG_CAP } from './config.js';
import { cropById, daysNeeded, nameOf, priceOf } from './crops.js';
import { layoutFor, bedCentre } from './bed-layout.js';
import { addStock, pop } from './state.js';
import { waterCost, compostYieldMult, priceMult, upgradeById } from './upgrades.js';
import { orderPayout } from './market.js';

const ok = (message) => ({ ok: true, message });
const no = (message) => ({ ok: false, message });

/** The centre of a sim bed on the current season's painting, for feedback pops. */
const centreOf = (state, bedId) => bedCentre(layoutFor(seasonOf(state.day)).beds[bedId]);

/** Plant the selected crop in a bed: one seed packet, soil moisture carries over. */
export function plantBed(state, bedId) {
  const bed = state.beds[bedId];
  if (seasonOf(state.day) === 'Winter') return no('The beds rest in winter — sell stock and tend the pen.');
  if (bed.cropId) return no('That bed is already planted. Harvest or wait for it to ripen.');
  const crop = cropById(state.selectedCrop);
  if (!crop) return no('Pick a seed first.');
  if ((state.seedStock[crop.id] || 0) < 1) return no(`No ${crop.name} packets left — buy more in the seed menu (M).`);
  state.seedStock[crop.id] -= 1;
  bed.cropId = crop.id;
  bed.growth = 0;
  bed.needed = Math.max(2, daysNeeded(crop, seasonOf(state.day)) - (state.upgrades.cloche ? 1 : 0));
  bed.ready = false;
  bed.blighted = false;
  bed.pecked = false;
  const [x, y] = centreOf(state, bedId);
  pop(state, x, y, crop.name.split(' ')[1] || crop.name, '#d9f2b0');
  return ok(`${crop.name} planted — ripe in ${bed.needed} watered days.`);
}

/** Soak a bed to full moisture from the rain tank. */
export function waterBed(state, bedId) {
  const bed = state.beds[bedId];
  const cost = waterCost(state);
  if (state.water < cost) return no(`The tank holds ${state.water} L — watering needs ${cost} L. Rain and dawns refill it.`);
  if (bed.moisture >= 3) return no('That bed is already soaked through.');
  state.water -= cost;
  bed.moisture = 3;
  const [x, y] = centreOf(state, bedId);
  pop(state, x, y, 'SOAKED', '#bfe0f2');
  return ok(`Watered for ${cost} L — the soil will carry it for days.`);
}

/** Dress a bed with one bag of compost: +50% yield (+75% with tea) and slower drying. */
export function compostBed(state, bedId) {
  const bed = state.beds[bedId];
  if (state.compost < 1) return no('No compost left — harvests return a bag, and the pen gives manure.');
  if (bed.composted) return no('That bed is already dressed with compost.');
  state.compost -= 1;
  bed.composted = true;
  const [x, y] = centreOf(state, bedId);
  pop(state, x, y, 'COMPOSTED', '#e8c98a');
  return ok('Compost dressed in — yield up, drying slowed, blight cannot touch it.');
}

/** Harvest a ripe bed into the stock shed; the stalks and roots come back as compost (and hay for corn). */
export function harvestBed(state, bedId) {
  const bed = state.beds[bedId];
  if (!bed.cropId) return no('Nothing grows there yet.');
  if (!bed.ready) {
    const left = bed.needed - bed.growth;
    return no(`Not ripe — ${left} more watered ${left === 1 ? 'day' : 'days'} to go.`);
  }
  const crop = cropById(bed.cropId);
  let kg = crop.yieldKg;
  if (bed.composted) kg = Math.round(kg * compostYieldMult(state));
  if (bed.pecked) kg = Math.round(kg * 0.6);
  addStock(state, crop.id, kg);
  state.harvestedKg[crop.id] = (state.harvestedKg[crop.id] || 0) + kg;
  state.compost += 1; // crop waste goes straight on the heap
  if (crop.id === 'corn') state.hay += 2; // corn stalks are winter feed
  const [x, y] = centreOf(state, bedId);
  pop(state, x, y, `+${kg} kg ${crop.name.split(' ')[1] || crop.name}`, '#ffe066');
  bed.cropId = null;
  bed.growth = 0;
  bed.ready = false;
  bed.composted = false;
  bed.blighted = false;
  bed.pecked = false;
  return ok(`Harvested ${kg} kg of ${crop.name}. The waste went on the compost heap.`);
}

/** Pick a tree's apples once at least 8 kg hang ripe. */
export function harvestTree(state, treeId) {
  const tree = state.trees[treeId];
  const season = seasonOf(state.day);
  if (season === 'Spring') return no('Blossom only — the bees are still deciding. Fruit sets in summer.');
  if (tree.fruit < 8) return no(tree.fruit > 0 ? `Still ripening — ${tree.fruit} kg so far, pick at 8 kg.` : 'No fruit on this tree yet.');
  const kg = tree.fruit;
  tree.fruit = 0;
  addStock(state, 'apple', kg);
  state.harvestedKg.apple = (state.harvestedKg.apple || 0) + kg;
  return ok(`Picked ${kg} kg of orchard apples.`);
}

/** Empty the pail shelf and the egg basket into the stock shed. */
export function collectPen(state) {
  if (state.milkReady === 0 && state.eggsReady === 0) return no('Nothing waiting — the pen produces at dawn, if it was fed.');
  const milk = state.milkReady;
  const eggs = state.eggsReady;
  if (milk > 0) { addStock(state, 'milk', milk); state.milkTotal += milk; }
  if (eggs > 0) { addStock(state, 'eggs', eggs); state.eggsTotal += eggs; }
  state.milkReady = 0;
  state.eggsReady = 0;
  return ok(`Collected ${milk} milk churns and ${eggs} eggs into the shed.`);
}

/** Buy one seed packet of a crop. */
export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (!crop) return no('Unknown seed.');
  if (state.coins < crop.packet) return no(`${crop.name} packets cost ${crop.packet}c — the purse holds ${state.coins}c.`);
  state.coins -= crop.packet;
  state.seedStock[cropId] = (state.seedStock[cropId] || 0) + 1;
  return ok(`Bought a ${crop.name} packet (${crop.packet}c). ${state.seedStock[cropId]} in the shed.`);
}

/** Buy one bale of hay for the pen. */
export function buyHay(state) {
  if (state.coins < HAY_PRICE) return no(`A hay bale costs ${HAY_PRICE}c — the purse holds ${state.coins}c.`);
  state.coins -= HAY_PRICE;
  state.hay += 1;
  return ok(`Bought a hay bale (${HAY_PRICE}c). The pen eats 3 a day.`);
}

/** Buy an upgrade, once, at its printed price. */
export function buyUpgrade(state, upgradeId) {
  const upgrade = upgradeById(upgradeId);
  if (!upgrade) return no('Unknown upgrade.');
  if (state.upgrades[upgradeId]) return no(`${upgrade.name} is already fitted.`);
  if (state.coins < upgrade.price) return no(`${upgrade.name} costs ${upgrade.price}c — the purse holds ${state.coins}c.`);
  state.coins -= upgrade.price;
  state.upgrades[upgradeId] = true;
  return ok(`${upgrade.name} fitted — ${upgrade.effect}.`);
}

/** Sell the shed's whole stock of one good at the stall price (cart and fair day included). */
export function sellStock(state, goodId) {
  const amount = state.stock[goodId] || 0;
  if (amount <= 0) return no(`No ${nameOf(goodId)} in the shed.`);
  const paid = Math.round(amount * priceOf(goodId) * priceMult(state));
  state.stock[goodId] = 0;
  state.coins += paid;
  state.coinsEarned += paid;
  return ok(`Sold ${amount} of ${nameOf(goodId)} for ${paid}c.`);
}

/** Fill a market order from the shed at its premium price. */
export function fillOrder(state, orderId) {
  const index = state.orders.findIndex((order) => order.id === orderId);
  if (index < 0) return no('That order has left the board.');
  const order = state.orders[index];
  if ((state.stock[order.goodId] || 0) < order.kg) {
    return no(`${order.buyer} wants ${order.kg} kg of ${nameOf(order.goodId)} — the shed holds ${state.stock[order.goodId] || 0} kg.`);
  }
  state.stock[order.goodId] -= order.kg;
  const paid = orderPayout(order);
  state.coins += paid;
  state.coinsEarned += paid;
  state.ordersFilled += 1;
  state.orders.splice(index, 1);
  return ok(`Filled ${order.buyer}'s order — ${paid}c, and a name made at ${order.shop}.`);
}

export { MILK_CAP, EGG_CAP };
