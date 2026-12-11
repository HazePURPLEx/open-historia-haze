/*! Open Historia — the routines update: the way between its banners © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As the routines banner is dressed (Routines.jsx): a planner at dawn, lime ticks and sunrise orange on deep teal,
// square keys like a planner's tabs. Flat colours only: nothing is a gradient, nothing purple.

export const ROUTINE_GROUND = "#0d1c1c";
export const ROUTINE_PAPER = "#f1eee4";
export const ROUTINE_LIME = "#a3e635";
export const ROUTINE_SUN = "#f59e42";
export const ROUTINE_INK = "#0b1414";
export const ROUTINE_MONO = "\"SFMono-Regular\", Consolas, \"Liberation Mono\", Menlo, monospace";

export const ROUTINES_CHROME = Object.freeze({
  button: {
    background: ROUTINE_LIME,
    border: `1px solid ${ROUTINE_LIME}`,
    borderRadius: "6px",
    color: ROUTINE_INK,
    fontFamily: ROUTINE_MONO,
    fontWeight: 700,
    letterSpacing: "0.04em",
    textTransform: "uppercase",
  },
  arrow: {
    background: "rgba(163,230,53,0.08)",
    border: `1px solid ${ROUTINE_LIME}`,
    borderRadius: "6px",
    color: ROUTINE_LIME,
  },
  dot: { on: ROUTINE_LIME, off: "rgba(163,230,53,0.3)", radius: "2px" },
  skip: { color: ROUTINE_PAPER, fontFamily: ROUTINE_MONO, letterSpacing: "0.04em" },
});
