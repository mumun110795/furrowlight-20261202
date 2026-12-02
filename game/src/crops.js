// The eight crops of Furrowlight. Each pays off on its own schedule: quick greens for fast
// coins, slow fruit for the big autumn board. Prices are coins per kilogram at the market stall;
// a seed packet plants exactly one bed.

export const CROPS = [
  {
    id: 'lettuce', name: 'Quickleaf Lettuce', days: 3, packet: 4, yieldKg: 6, price: 3,
    best: ['Spring', 'Summer'], colour: '#8fce62', fruit: '#b7e389',
    blurb: 'Three days to money. The season opener.',
  },
  {
    id: 'carrot', name: 'Star Carrot', days: 4, packet: 6, yieldKg: 10, price: 4,
    best: ['Spring', 'Autumn'], colour: '#7fae4c', fruit: '#f08c2e',
    blurb: 'Steady roots, steady price, any cool month.',
  },
  {
    id: 'beet', name: 'Ruby Beet', days: 4, packet: 5, yieldKg: 8, price: 4,
    best: ['Spring', 'Autumn'], colour: '#6f9e52', fruit: '#b03060',
    blurb: 'Cheap seed, deep colour, cannery loves it.',
  },
  {
    id: 'tomato', name: 'Ember Tomato', days: 5, packet: 7, yieldKg: 9, price: 5,
    best: ['Summer'], colour: '#5f9e46', fruit: '#e2483d',
    blurb: 'Wants heat. The summer board pays a premium.',
  },
  {
    id: 'kale', name: 'Frost Kale', days: 5, packet: 5, yieldKg: 7, price: 5,
    best: ['Autumn'], colour: '#4d7d6a', fruit: '#7fb069',
    blurb: 'Shrugs off cold nights. An autumn banker.',
  },
  {
    id: 'corn', name: 'Golden Corn', days: 7, packet: 8, yieldKg: 14, price: 4,
    best: ['Summer'], colour: '#79a83b', fruit: '#f2c230',
    blurb: 'A week of patience, and the stalks become hay.',
  },
  {
    id: 'melon', name: 'Moonmelon', days: 8, packet: 12, yieldKg: 12, price: 9,
    best: ['Summer'], colour: '#5da24e', fruit: '#3f8f7a',
    blurb: 'The dearest seed on the shelf, the dearest fruit.',
  },
  {
    id: 'pumpkin', name: 'Sun Pumpkin', days: 9, packet: 10, yieldKg: 18, price: 6,
    best: ['Summer', 'Autumn'], colour: '#6d9c3f', fruit: '#ef7d1a',
    blurb: 'Plant by late summer or it meets the frost.',
  },
];

export const APPLE = { id: 'apple', name: 'Orchard Apples', price: 4 };
export const MILK = { id: 'milk', name: 'Milk Churns', price: 4 };
export const EGGS = { id: 'eggs', name: 'Hen Eggs', price: 2 };

const BY_ID = new Map(CROPS.map((crop) => [crop.id, crop]));

/** Crop definition by id, or undefined. */
export function cropById(id) {
  return BY_ID.get(id);
}

/** Market price per kilogram (or per unit) for any stock id: crops, apples, milk, eggs. */
export function priceOf(id) {
  if (id === APPLE.id) return APPLE.price;
  if (id === MILK.id) return MILK.price;
  if (id === EGGS.id) return EGGS.price;
  const crop = BY_ID.get(id);
  return crop ? crop.price : 0;
}

/** Display name for any stock id. */
export function nameOf(id) {
  if (id === APPLE.id) return APPLE.name;
  if (id === MILK.id) return MILK.name;
  if (id === EGGS.id) return EGGS.name;
  const crop = BY_ID.get(id);
  return crop ? crop.name : id;
}

/** Growth days a crop needs when planted in the given season: +2 out of its best seasons. */
export function daysNeeded(crop, season) {
  return crop.days + (crop.best.includes(season) ? 0 : 2);
}
