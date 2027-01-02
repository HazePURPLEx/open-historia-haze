/*! Open Historia — the update of people's own plans: the way between its banners © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As its banner is dressed (RedString.jsx): a wall of pinned cards, and the red string between them.
// Flat colours only: nothing is a gradient, nothing purple.

export const STRING_WALL = "#2b3a39";
export const STRING_WALL_LINE = "#334645";
export const STRING_RED = "#e0523d";
export const STRING_CARD = "#f2efe6";
export const STRING_INK = "#1e2827";
export const STRING_FONT = "'Figtree', 'Segoe UI', sans-serif";

export const STRING_CHROME = Object.freeze({
  button: { background: STRING_RED, border: `1px solid ${STRING_RED}`, borderRadius: "3px", color: "#1a0d0a", fontFamily: STRING_FONT, fontWeight: 800 },
  arrow: { background: "rgba(242,239,230,0.06)", border: "1px solid rgba(242,239,230,0.5)", color: STRING_CARD },
  dot: { on: STRING_RED, off: "rgba(242,239,230,0.28)" },
  skip: { color: STRING_CARD, fontFamily: STRING_FONT },
});
