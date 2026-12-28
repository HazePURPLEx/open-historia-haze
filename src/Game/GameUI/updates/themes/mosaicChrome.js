/*! Open Historia — the religions update: the way between its banners © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As its banner is dressed (Mosaic.jsx): a floor of small stone tiles in many colours, set in pale mortar.
// Flat colours only: nothing is a gradient, nothing purple.

export const MOSAIC_GROUND = "#20282a";
export const MOSAIC_MORTAR = "#313b3d";
export const MOSAIC_SAND = "#ecd9b0";
export const MOSAIC_PALE = "#f6f3ec";
export const MOSAIC_FONT = "Georgia, 'Times New Roman', serif";

export const MOSAIC_CHROME = Object.freeze({
  button: {
    background: MOSAIC_SAND,
    border: `1px solid ${MOSAIC_SAND}`,
    borderRadius: "4px",
    color: MOSAIC_GROUND,
    fontFamily: MOSAIC_FONT,
    fontWeight: 700,
  },
  arrow: {
    background: "rgba(236,217,176,0.08)",
    border: `1px solid ${MOSAIC_SAND}`,
    color: MOSAIC_SAND,
  },
  dot: { on: MOSAIC_SAND, off: "rgba(236,217,176,0.28)" },
  skip: { color: MOSAIC_PALE, fontFamily: MOSAIC_FONT },
});
