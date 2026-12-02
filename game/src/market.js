// The market board: five named buyers with standing orders. An order names its buyer, the goods,
// the kilograms, the deadline and a premium price — half again the stall price — paid the moment
// the stock shed can fill it. Nine orders cross the board in a run; the board holds three at a
// time (four with the Market Cart). This is where the season's planning turns into coins.

import { CROPS, cropById, daysNeeded, priceOf, nameOf } from './crops.js';
import { seasonOf } from './config.js';
import { randInt, pick } from './rng.js';
import { orderSlots } from './upgrades.js';
import { note } from './state.js';

export const BUYERS = [
  { name: 'Marta Ellison', shop: 'Mill & Bakery', wants: ['corn', 'beet', 'carrot'] },
  { name: 'Tomas Reyes', shop: 'Market Stall', wants: ['tomato', 'melon', 'lettuce'] },
  { name: 'Priya Nair', shop: 'Preserving Kitchen', wants: ['pumpkin', 'apple', 'beet'] },
  { name: 'June Castellano', shop: 'Greens Café', wants: ['lettuce', 'kale', 'tomato'] },
  { name: 'Bram Okafor', shop: 'Cannery', wants: ['carrot', 'beet', 'pumpkin'] },
];

/** Days on which a fresh order is pinned to the board (nine across the run). */
export const ORDER_DAYS = [1, 3, 5, 8, 11, 14, 17, 20, 24];
export const ORDER_COUNT = ORDER_DAYS.length;

/** Days until a good could first reach the shed if the player started on it today. */
function daysUntilReady(state, goodId) {
  if (goodId === 'apple') return Math.max(0, 11 - state.day); // fruit sets in summer, ripe near day 11
  return daysNeeded(cropById(goodId), seasonOf(state.day));
}

/** Pin a new order to the board if a slot is free and the run still owes orders. */
export function maybeSpawnOrder(state) {
  if (state.ordersSpawned >= ORDER_COUNT) return;
  if (!ORDER_DAYS.includes(state.day)) return;
  if (state.orders.length >= orderSlots(state)) return;
  const buyer = pick(state.rng, BUYERS);
  const goodId = pick(state.rng, buyer.wants);
  const base = priceOf(goodId);
  const kg = goodId === 'apple' ? randInt(state.rng, 8, 12) : randInt(state.rng, 8, 16);
  const order = {
    id: state.ordersSpawned + 1,
    buyer: buyer.name,
    shop: buyer.shop,
    goodId,
    kg,
    price: Math.max(base + 1, Math.round(base * 1.5)), // the board pays a premium over the stall
    // The deadline always leaves room to grow the goods from a standing start.
    deadline: Math.min(28, Math.max(state.day + randInt(state.rng, 4, 6), state.day + daysUntilReady(state, goodId) + 1)),
  };
  state.orders.push(order);
  state.ordersSpawned += 1;
  note(state, `New order: ${buyer.name} wants ${kg} kg ${nameOf(goodId)} by day ${order.deadline}.`);
}

/** Drop orders whose deadline has passed; each is a small, named regret in the dawn report. */
export function expireOrders(state) {
  const kept = [];
  for (const order of state.orders) {
    if (order.deadline < state.day) {
      note(state, `${order.buyer}'s order for ${nameOf(order.goodId)} lapsed unfilled.`);
    } else kept.push(order);
  }
  state.orders = kept;
}

/** Coins an order pays if filled right now. */
export function orderPayout(order) {
  return order.kg * order.price;
}

/** What the open board is worth if every order were filled today. */
export function boardValue(state) {
  return state.orders.reduce((sum, order) => sum + orderPayout(order), 0);
}

/** The cover banner: the two most valuable orders and what filling the pair pays. */
export function boardHeadline(state) {
  if (state.orders.length === 0) return 'THE BOARD IS CLEAR — the next buyer pins an order at dawn';
  const sorted = [...state.orders].sort((a, b) => orderPayout(b) - orderPayout(a));
  const top = sorted.slice(0, 2);
  const parts = top.map((order) => `${order.buyer.split(' ')[0]}'s ${nameOf(order.goodId)} ${order.kg} kg @ ${order.price}c`);
  const total = top.reduce((sum, order) => sum + orderPayout(order), 0);
  return `TODAY'S BOARD — fill ${parts.join('  +  ')}  =  ${total}c`;
}

/** Crop lookup re-exported for panels that list order goods. */
export function goodCrop(goodId) {
  return cropById(goodId) || null;
}

export { CROPS };
