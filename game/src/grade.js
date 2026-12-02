// The winter reckoning. A run is graded on what it actually did: coins earned at the stall and
// the board, kilograms brought in, orders filled for named buyers, and the pen's quiet totals.
// The thresholds are printed on the grade panel itself, so the grade is a rule, not a mood.

import { ORDER_COUNT } from './market.js';

export const GRADE_BANDS = [
  { letter: 'S', min: 1900 },
  { letter: 'A', min: 1350 },
  { letter: 'B', min: 900 },
  { letter: 'C', min: 550 },
  { letter: 'D', min: 0 },
];

/** Score and letter for a finished run. */
export function computeGrade(state) {
  const totalKg = Object.values(state.harvestedKg).reduce((sum, n) => sum + n, 0);
  const score = state.coinsEarned
    + totalKg * 2
    + state.ordersFilled * 40
    + state.milkTotal * 3
    + state.eggsTotal;
  const band = GRADE_BANDS.find((b) => score >= b.min) || GRADE_BANDS[GRADE_BANDS.length - 1];
  return {
    letter: band.letter,
    score,
    totalKg,
    ordersTotal: ORDER_COUNT,
  };
}

/** The next band above a letter and the points still needed, for the panel's "next grade" line. */
export function nextBand(letter) {
  const index = GRADE_BANDS.findIndex((b) => b.letter === letter);
  return index > 0 ? GRADE_BANDS[index - 1] : null;
}
