/*! Open Historia — flying your own ship, its notice: the colours, and what is round its page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
export const SHIP_LIGHT = "#a9d4f0", SHIP_NIGHT = "#06080c", SHIP_PANEL = "#10161d", SHIP_LINE = "#34424f", SHIP_INK = "#f3f6f8", SHIP_SOFT = "#bac5ce";
export const YOUR_SHIP_CHROME = Object.freeze({
  button: { background: SHIP_LIGHT, border: `1px solid ${SHIP_LIGHT}`, borderRadius: "4px", color: SHIP_NIGHT },
  arrow: { background: SHIP_PANEL, border: `1px solid ${SHIP_LINE}`, borderRadius: "4px", color: SHIP_LIGHT },
  dot: { on: SHIP_LIGHT, off: SHIP_LINE, radius: "1px" },
  skip: { color: SHIP_SOFT },
});
