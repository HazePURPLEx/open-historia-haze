/*! Open Historia — the ten bars update: the way between its banners © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As the banner is dressed (WallChart.jsx): a training chart pinned to a wall, cream paper, dark ink and a red pencil. Flat colours only.
export const CHART_PAPER = "#f3ead6";
export const CHART_CARD = "#fbf6e9";
export const CHART_INK = "#26231d";
export const CHART_SOFT = "#5f584b";
export const CHART_RED = "#b3341f";
export const CHART_LINE = "#d3c6a6";
export const CHART_FACE = "\"Trebuchet MS\", \"Gill Sans\", Figtree, sans-serif";

export const WALL_CHART_CHROME = Object.freeze({
  button: { background: CHART_RED, border: `1px solid ${CHART_RED}`, borderRadius: "3px", color: CHART_CARD, fontFamily: CHART_FACE, fontWeight: 800 },
  arrow: { background: CHART_PAPER, border: `1px solid ${CHART_RED}`, borderRadius: "3px", color: CHART_RED },
  dot: { on: CHART_RED, off: "rgba(243,234,214,0.3)", radius: "2px" },
  skip: { color: CHART_PAPER, fontFamily: CHART_FACE },
});
