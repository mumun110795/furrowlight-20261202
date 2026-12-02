// Weather: rolled a day ahead so the almanac in the HUD can promise tomorrow's sky.
// Rain is free water, sun is fast drying, a storm fills the tank but batters one ripe bed.

import { randInt } from './rng.js';
import { seasonOf } from './config.js';

const TABLES = {
  Spring: ['Sunny', 'Sunny', 'Cloudy', 'Cloudy', 'Rain', 'Rain', 'Sunny', 'Storm'],
  Summer: ['Sunny', 'Sunny', 'Sunny', 'Cloudy', 'Sunny', 'Rain', 'Storm', 'Sunny'],
  Autumn: ['Cloudy', 'Sunny', 'Cloudy', 'Rain', 'Cloudy', 'Sunny', 'Storm', 'Rain'],
  Winter: ['Cloudy', 'Cloudy', 'Sunny', 'Rain', 'Cloudy', 'Storm', 'Sunny', 'Cloudy'],
};

/** Roll one day's weather for the season containing `day`. */
export function rollWeather(rng, day) {
  const table = TABLES[seasonOf(day)];
  return table[randInt(rng, 0, table.length - 1)];
}

/** How much moisture a bed loses overnight under this sky (before compost and drip adjustments). */
export function evaporation(weather) {
  if (weather === 'Sunny') return 2;
  if (weather === 'Cloudy') return 1;
  return 0; // rain and storm soak instead of drying
}

/** Tank litres a sky delivers overnight. */
export function skyWater(weather) {
  if (weather === 'Rain') return 15;
  if (weather === 'Storm') return 25;
  return 0;
}

/** Moisture floor rain sets on every bed (storm soaks to the brim). */
export function soakFloor(weather) {
  if (weather === 'Rain') return 2;
  if (weather === 'Storm') return 3;
  return 0;
}

/** Short spoken form for the HUD and the status line. */
export function weatherWord(weather) {
  return { Sunny: 'Sunny', Cloudy: 'Cloudy', Rain: 'Rain', Storm: 'Storm' }[weather] || weather;
}
