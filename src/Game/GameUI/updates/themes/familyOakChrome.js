/*! Open Historia — the family tree update: the way between its banners © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As its banner is dressed (FamilyOak.jsx): an old family oak, its leaves, and portraits in oval brass frames.
// Flat colours only: nothing is a gradient, nothing purple.

export const OAK_GROUND = "#16241c";
export const OAK_BARK = "#7a5a3a";
export const OAK_LEAF = "#3f7a4b";
export const OAK_LEAF_DARK = "#2b5a37";
export const OAK_BRASS = "#d9b55f";
export const OAK_PAPER = "#f3ead6";
export const OAK_SERIF = "Georgia, 'Times New Roman', serif";

export const OAK_CHROME = Object.freeze({
  button: {
    background: OAK_BRASS,
    border: `1px solid ${OAK_BRASS}`,
    borderRadius: "4px",
    color: OAK_GROUND,
    fontFamily: OAK_SERIF,
    fontWeight: 700,
  },
  arrow: {
    background: "rgba(217,181,95,0.08)",
    border: `1px solid ${OAK_BRASS}`,
    color: OAK_BRASS,
  },
  dot: { on: OAK_BRASS, off: "rgba(217,181,95,0.28)" },
  skip: { color: OAK_PAPER, fontFamily: OAK_SERIF },
});
