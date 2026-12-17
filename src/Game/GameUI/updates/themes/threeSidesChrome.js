/*! Open Historia — the Three Sides of Him update: the way between its banners © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As the banner is dressed (ThreeSides.jsx): black card stock, bone ink and a stamped red. Flat colours only.

export const SIDES_BLACK = "#100e0d";
export const SIDES_CARD = "#1a1715";
export const SIDES_BONE = "#f1e9dc";
export const SIDES_SOFT = "rgba(241,233,220,0.68)";
export const SIDES_RED = "#e5484d";
export const SIDES_FACE = "\"Arial Narrow\", \"Helvetica Neue\", Arial, sans-serif";

export const THREE_SIDES_CHROME = Object.freeze({
  button: { background: SIDES_RED, border: `1px solid ${SIDES_RED}`, borderRadius: "2px", color: "#180708", fontFamily: SIDES_FACE, fontWeight: 800, letterSpacing: "0.06em" },
  arrow: { background: "rgba(229,72,77,0.1)", border: `1px solid ${SIDES_RED}`, borderRadius: "2px", color: SIDES_RED },
  dot: { on: SIDES_RED, off: "rgba(241,233,220,0.25)", radius: "1px" },
  skip: { color: SIDES_SOFT, fontFamily: SIDES_FACE },
});
