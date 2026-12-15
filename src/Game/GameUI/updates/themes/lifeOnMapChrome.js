/*! Open Historia — the "You, on the map" update: the way between its banners © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As the banner is dressed (LifeOnMap.jsx): a city's streets at night in ink and slate, and you in warm amber, as the
// map draws you (Map/LifeLayers.jsx). Flat colours only: nothing is a gradient, nothing purple.

export const NIGHT_INK = "#10141a";
export const NIGHT_STREET = "#1a2029";
export const NIGHT_RIVER = "#14202c";
export const NIGHT_WHITE = "#f4efe4";
export const YOU_AMBER = "#f2c14e";
export const NIGHT_SOFT = "rgba(244,239,228,0.72)";

export const LIFE_ON_MAP_CHROME = Object.freeze({
  button: {
    background: YOU_AMBER,
    border: `1px solid ${YOU_AMBER}`,
    borderRadius: "999px",
    color: NIGHT_INK,
    fontWeight: 800,
    letterSpacing: "0.02em",
  },
  arrow: {
    background: "rgba(242,193,78,0.08)",
    border: `1px solid ${YOU_AMBER}`,
    borderRadius: "999px",
    color: YOU_AMBER,
  },
  dot: { on: YOU_AMBER, off: "rgba(244,239,228,0.25)", radius: "999px" },
  skip: { color: NIGHT_WHITE },
});
