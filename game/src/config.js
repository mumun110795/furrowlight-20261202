// FURROWLIGHT configuration: canvas geometry, the calendar and the farm's starting purse.
// The painted backdrops are 1920x1280; the game renders at 1280x853 and scales art space by ART_SCALE.

export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 853;
export const ART_WIDTH = 1920;
export const ART_HEIGHT = 1280;
export const ART_SCALE = VIEW_WIDTH / ART_WIDTH;

export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const DAYS_PER_SEASON = 7;
export const TOTAL_DAYS = SEASONS.length * DAYS_PER_SEASON; // 28

export const START_COINS = 120;
export const START_COMPOST = 6;
export const START_HAY = 12;

export const TANK_CAPACITY = 60;
export const TANK_START = 40;
export const WELL_REFILL = 24;        // litres drawn from the well each dawn
export const WELL_REFILL_PUMPED = 40; // with the Deep Well Pump upgrade
export const WATER_PER_BED = 4;       // litres to soak one bed by hand
export const WATER_PER_BED_DRIP = 2;  // with Drip Lines fitted
export const MOISTURE_MAX = 3;

export const COW_COUNT = 4;
export const HEN_COUNT = 6;
export const HAY_PER_DAY = 3;         // the pen eats three bales a day, cows and hens together
export const HAY_PRICE = 4;
export const MILK_PRICE = 4;          // coins per churn
export const EGG_PRICE = 2;           // coins per egg
export const MILK_CAP = 12;           // churns the pail shelf holds before it must be collected
export const EGG_CAP = 18;

// The four boards of the game: one photographic painting per season, its beds already
// carrying their crops in the paint itself. Live play and the dossier frames alike are
// played on these — code draws only UI over them (HUD, banner, tags, panels).
export const BACKDROP_FILES = {
  Spring: './assets/farm-spring-state.jpg',
  Summer: './assets/farm-summer-state.jpg',
  Autumn: './assets/farm-autumn-state.jpg',
  Winter: './assets/farm-winter-state.jpg',
};

/** Season name for a 1-based day of the run. */
export function seasonOf(day) {
  return SEASONS[Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON))];
}

/** Day within its season, 1..7. */
export function dayOfSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}
