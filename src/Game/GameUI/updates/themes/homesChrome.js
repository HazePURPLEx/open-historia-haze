/*! Open Historia — the homes and property update: the way between its banners © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As its banner is dressed (Homes.jsx): a terraced street at dusk, brick, slate roofs, lit windows and a green door.
// Flat colours only: nothing is a gradient, nothing purple.

export const HOMES_INK = "#1c1917";
export const HOMES_BRICK = "#b45309";
export const HOMES_SLATE = "#334155";
export const HOMES_LAMP = "#fde68a";
export const HOMES_DOOR = "#15803d";
export const HOMES_PALE = "#fafaf9";
export const HOMES_SANS = "Inter, system-ui, sans-serif";

export const HOMES_CHROME = Object.freeze({
  button: {
    background: HOMES_LAMP,
    border: `1px solid ${HOMES_LAMP}`,
    borderRadius: "999px",
    color: HOMES_INK,
    fontFamily: HOMES_SANS,
    fontWeight: 800,
  },
  arrow: {
    background: "rgba(253,230,138,0.08)",
    border: `1px solid ${HOMES_LAMP}`,
    color: HOMES_LAMP,
  },
  dot: { on: HOMES_LAMP, off: "rgba(253,230,138,0.28)" },
  skip: { color: HOMES_PALE, fontFamily: HOMES_SANS },
});
