// The season's three trials and one gift, fixed on the calendar so a player can plan around
// them — each is announced a day ahead in the banner, with its counter written out in plain words.
// Every event has a priced counter in the upgrade shop, so the banner is a real decision.

export const EVENT_SCHEDULE = [
  { day: 5, id: 'fair', name: 'Market Fair Day' },
  { day: 6, id: 'crows', name: 'Crow Raid at Dawn' },
  { day: 12, id: 'drought', name: 'Drought — the Well Runs Low' },
  { day: 18, id: 'blight', name: 'Blight Spores on the Wind' },
  { day: 22, id: 'frost', name: 'First Frost Tonight' },
];

const BY_DAY = new Map(EVENT_SCHEDULE.map((event) => [event.day, event]));

/** The event resolving at dawn on `day`, or null. */
export function eventOn(day) {
  return BY_DAY.get(day) || null;
}

/** Banner text for an announced event: what it will do, and the counter that answers it. */
export function eventBanner(event) {
  switch (event.id) {
    case 'fair':
      return 'TOMORROW — MARKET FAIR: every stall price +50% for one day. Harvest tonight, sell at dawn.';
    case 'crows':
      return 'TOMORROW — CROW RAID: crows take 40% of your ripest bed at dawn. Counter: a Scarecrow (45c) — or harvest that bed today.';
    case 'drought':
      return 'TOMORROW — DROUGHT: no well water for 2 days and beds dry faster. Counter: a Deep Well Pump (80c), or fill the tank today.';
    case 'blight':
      return 'TOMORROW — BLIGHT: uncomposted crops lose 2 growth days at dawn. Counter: dress beds with compost today, or own the Compost Tea Kit (55c).';
    case 'frost':
      return 'TONIGHT — FIRST FROST: winter begins tomorrow and every growing bed is lost. Harvest everything ripe today; stored goods and the pen carry winter.';
    default:
      return event.name;
  }
}

/** One-line summary of an event that has just resolved, for the dawn report. */
export function eventResult(id, detail) {
  return detail;
}
