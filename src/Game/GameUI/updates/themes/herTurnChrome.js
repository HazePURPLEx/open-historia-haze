/*! Open Historia — the her-own-turn update: the way between its banners © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As its banner is dressed (HerTurn.jsx): two hearts taking turns on a dark teal evening, coral for her, sea-glass for
// him, a lamp's warm white. Flat colours only: nothing is a gradient, nothing purple.

export const TURN_INK = "#0a1416";
export const TURN_WALL = "#112326";
export const TURN_CORAL = "#fb7c6b";
export const TURN_GLASS = "#5eead4";
export const TURN_LAMP = "#fef3c7";
export const TURN_PALE = "#f1f5f9";
export const TURN_SANS = "Inter, system-ui, sans-serif";

export const HER_TURN_CHROME = Object.freeze({
  button: {
    background: TURN_CORAL,
    border: `1px solid ${TURN_CORAL}`,
    borderRadius: "999px",
    color: TURN_INK,
    fontFamily: TURN_SANS,
    fontWeight: 800,
  },
  arrow: {
    background: "rgba(94,234,212,0.08)",
    border: `1px solid ${TURN_GLASS}`,
    color: TURN_GLASS,
  },
  dot: { on: TURN_CORAL, off: "rgba(251,124,107,0.28)" },
  skip: { color: TURN_PALE, fontFamily: TURN_SANS },
});
