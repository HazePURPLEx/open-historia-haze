/*! Open Historia — the Bedroom update: the way between its banners © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As the Bedroom banner is dressed (Candlelight.jsx): candle gold and rose on the dark of a room at night, round
// keys, an italic serif hand. Flat colours only: nothing is a gradient, nothing purple.

export const CANDLE_NIGHT = "#140b0f";
export const CANDLE_WINE = "#2a1119";
export const CANDLE_GOLD = "#f2b35b";
export const CANDLE_ROSE = "#e2557a";
export const CANDLE_CREAM = "#f6e7da";
export const CANDLE_SERIF = "Georgia, \"Times New Roman\", serif";

export const CANDLELIGHT_CHROME = Object.freeze({
  button: {
    background: CANDLE_ROSE,
    border: `1px solid ${CANDLE_ROSE}`,
    borderRadius: "999px",
    color: CANDLE_NIGHT,
    fontFamily: CANDLE_SERIF,
    fontStyle: "italic",
    fontWeight: 700,
    letterSpacing: "0.02em",
  },
  arrow: {
    background: "rgba(242,179,91,0.08)",
    border: `1px solid ${CANDLE_GOLD}`,
    color: CANDLE_GOLD,
  },
  dot: { on: CANDLE_ROSE, off: "rgba(226,85,122,0.3)" },
  skip: { color: CANDLE_CREAM, fontFamily: CANDLE_SERIF, fontStyle: "italic" },
});
