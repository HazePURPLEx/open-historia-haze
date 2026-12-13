/*! Open Historia — the Week Planner update: the way between its banners © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As the Week Planner banner is dressed (WeekPlanner.jsx): a wall planner, warm paper on deep ink, sticky notes in
// yellow, coral, mint and sky, keys like a planner's tabs. Flat colours only: nothing is a gradient, nothing purple.

export const PLANNER_INK = "#141d29";
export const PLANNER_BOARD = "#1c2838";
export const PLANNER_PAPER = "#f4efe2";
export const PLANNER_YELLOW = "#fcd34d";
export const PLANNER_CORAL = "#fb923c";
export const PLANNER_MINT = "#6ee7b7";
export const PLANNER_SKY = "#7dd3fc";
export const PLANNER_HAND = "\"Segoe Print\", \"Bradley Hand\", \"Comic Sans MS\", cursive";

export const WEEK_PLANNER_CHROME = Object.freeze({
  button: {
    background: PLANNER_YELLOW,
    border: `1px solid ${PLANNER_YELLOW}`,
    borderRadius: "4px",
    boxShadow: "2px 3px 0 rgba(0,0,0,0.35)",
    color: PLANNER_INK,
    fontWeight: 800,
    letterSpacing: "0.02em",
  },
  arrow: {
    background: "rgba(252,211,77,0.08)",
    border: `1px solid ${PLANNER_YELLOW}`,
    borderRadius: "4px",
    color: PLANNER_YELLOW,
  },
  dot: { on: PLANNER_YELLOW, off: "rgba(252,211,77,0.3)", radius: "2px" },
  skip: { color: PLANNER_PAPER, fontFamily: PLANNER_HAND },
});
