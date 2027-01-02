/*! Open Historia — the traits update: the way between its banners © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As its banner is dressed (BornWith.jsx): cream card, dark green ink, numbers on round counters. Flat colours only: nothing is a gradient, nothing purple.
export const BORN_CARD = "#f3ead6";
export const BORN_INK = "#1d3328";
export const BORN_LINE = "#c9b991";
export const BORN_RED = "#b8452f";
export const BORN_GREEN = "#2f7a57";
export const BORN_GOLD = "#d9a021";
export const BORN_FONT = "Georgia, 'Times New Roman', serif";

export const BORN_CHROME = Object.freeze({
  button: { background: BORN_INK, border: `1px solid ${BORN_INK}`, borderRadius: "999px", color: BORN_CARD, fontFamily: BORN_FONT, fontWeight: 700 },
  arrow: { background: BORN_CARD, border: `1px solid ${BORN_INK}`, color: BORN_INK },
  dot: { on: BORN_GOLD, off: "rgba(243,234,214,0.4)" },
  skip: { color: BORN_CARD, fontFamily: BORN_FONT },
});
