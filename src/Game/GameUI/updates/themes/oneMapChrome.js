/*! Open Historia — the "One map" update: the way between its banners © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As the banner is dressed (OneMap.jsx): a plate out of an old atlas, sea green and paper, with his own gold ruled round
// what he holds. Flat colours only: nothing is a gradient, nothing purple.

export const PLATE_PAPER = "#efe6cf";
export const PLATE_INK = "#1d2a2c";
export const PLATE_SOFT = "#4f5d5b";
export const PLATE_SEA = "#2f8088";
export const PLATE_GOLD = "#ffc04a";

export const ONE_MAP_CHROME = Object.freeze({
  button: { background: PLATE_SEA, border: `1px solid ${PLATE_SEA}`, borderRadius: "3px", color: PLATE_PAPER, fontWeight: 800, letterSpacing: "0.03em" },
  arrow: { background: PLATE_INK, border: `1px solid ${PLATE_PAPER}`, borderRadius: "3px", color: PLATE_PAPER },
  dot: { on: PLATE_GOLD, off: "rgba(239,230,207,0.35)", radius: "1px" },
  skip: { color: PLATE_PAPER },
});
