/*! Open Historia — the Turf and Gangs update: the way between its banners © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As the banner is dressed (TheStreets.jsx): a back room's green baize, brass and card. Flat colours only.
export const STREETS_BAIZE = "#12241d";
export const STREETS_DARK = "#0d1814";
export const STREETS_BRASS = "#d6a54b";
export const STREETS_CARD = "#efe6d2";
export const STREETS_SOFT = "rgba(239,230,210,0.74)";
export const STREETS_FACE = "\"Rockwell\", \"Roboto Slab\", Georgia, serif";

export const THE_STREETS_CHROME = Object.freeze({
  button: { background: STREETS_BRASS, border: `1px solid ${STREETS_BRASS}`, borderRadius: "4px", color: STREETS_DARK, fontFamily: STREETS_FACE, fontWeight: 800 },
  arrow: { background: "rgba(214,165,75,0.1)", border: `1px solid ${STREETS_BRASS}`, borderRadius: "4px", color: STREETS_BRASS },
  dot: { on: STREETS_BRASS, off: "rgba(239,230,210,0.25)", radius: "50%" },
  skip: { color: STREETS_SOFT, fontFamily: STREETS_FACE },
});
