/*! Open Historia — Rostra reworked: the way between its banners © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As the banner is dressed (ContactSheet.jsx): a photographer's contact sheet, black film with its amber edge print and
// the red pencil that picks the one to post. Nothing a gradient, nothing purple.

export const SHEET_FILM = "#141312";
export const SHEET_STRIP = "#070707";
export const SHEET_EDGE = "#ffb02e";
export const SHEET_PENCIL = "#ff4b3a";
export const SHEET_PRINT = "#f3f1ec";
export const SHEET_SOFT = "rgba(243,241,236,0.74)";
export const SHEET_FACE = "\"Helvetica Neue\", Helvetica, Arial, system-ui, sans-serif";
export const SHEET_STAMP = "\"Arial Narrow\", \"Roboto Condensed\", \"Helvetica Neue\", Arial, sans-serif";

export const CONTACT_SHEET_CHROME = Object.freeze({
  button: {
    background: SHEET_EDGE,
    border: `1px solid ${SHEET_EDGE}`,
    borderRadius: "3px",
    color: SHEET_STRIP,
    fontFamily: SHEET_FACE,
    fontWeight: 800,
  },
  arrow: {
    background: SHEET_STRIP,
    border: `1px solid ${SHEET_EDGE}`,
    borderRadius: "3px",
    color: SHEET_EDGE,
  },
  dot: { on: SHEET_PENCIL, off: "rgba(243,241,236,0.28)", radius: "999px" },
  skip: { color: SHEET_SOFT, fontFamily: SHEET_FACE },
});
