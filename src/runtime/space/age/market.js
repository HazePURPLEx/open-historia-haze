/*! Open Historia — what the Earth pays for all that comes down from space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// So much a month sells at its full price. Past that the price falls the more he sells: four times as much brings three times the money, a hundred
// times as much nineteen. There is no most: more always brings more, and nothing is ever turned away. How each number was come to:
// docs/integration/space-age/numbers.md, played with scripts/space-age/play-money.mjs. Pure.
export const MARKET = Object.freeze({
  trade: 1e8, // all his Freighters together
  goods: 2e8, // all his colonies together
  galaxy: 2e9, // all the regions of the galaxy together
  andromeda: 2e9, // and all those of Andromeda
  power: 1.46e8, // each country by itself: its first power station
});
// What so much of it (`full`, at its full price) brings; and what part of the full price that is.
export const sold = (full, kind) => (full > MARKET[kind] ? MARKET[kind] * (2 * Math.sqrt(full / MARKET[kind]) - 1) : Math.max(0, full));
export const shareSold = (full, kind) => (full > 0 ? sold(full, kind) / full : 1);
