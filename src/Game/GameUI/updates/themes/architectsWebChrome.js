/*! Open Historia — the Architect's web update: the way between its banners © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As its banner is dressed (ArchitectsWeb.jsx): an architect's blueprint, white lines on blue paper, a brass pin where somebody is his. Flat
// colours only: nothing is a gradient, nothing purple.
export const DRAFT_PAPER = "#12405a";
export const DRAFT_DEEP = "#0e3349";
export const DRAFT_LINE = "#dcecf3";
export const DRAFT_SOFT = "#a9c9d8";
export const DRAFT_BRASS = "#f2c14e";
export const DRAFT_HAND = "\"Architects Daughter\", \"Segoe Print\", \"Bradley Hand\", Figtree, system-ui, sans-serif";

export const ARCHITECTS_WEB_CHROME = Object.freeze({
  button: { background: DRAFT_BRASS, border: `1px solid ${DRAFT_BRASS}`, borderRadius: "0", color: "#1c2a10", fontWeight: 800, letterSpacing: "0.03em" },
  arrow: { background: DRAFT_DEEP, border: `1px dashed ${DRAFT_LINE}`, borderRadius: "0", color: DRAFT_LINE },
  dot: { on: DRAFT_BRASS, off: "rgba(220,236,243,0.35)", radius: "0" },
  skip: { color: DRAFT_SOFT },
});
