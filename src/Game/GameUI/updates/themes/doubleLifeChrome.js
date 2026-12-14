/*! Open Historia — the cash and identities update: the way between its banners © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As the cash and identities banner is dressed (DoubleLife.jsx): a street at night under one lamp, wet tarmac, the
// lamp's sodium amber, the dull green of banknotes and the red brick of the walls. Flat colours only: nothing is a
// gradient, nothing purple.

export const NIGHT_TARMAC = "#0e1113";
export const NIGHT_WALL = "#1a1f22";
export const NIGHT_BRICK = "#7a3b2e";
export const NIGHT_LAMP = "#f5b301";
export const NIGHT_NOTE = "#8fbf9a";
export const NIGHT_CHALK = "#ece8df";
export const NIGHT_SANS = "Inter, system-ui, sans-serif";
export const NIGHT_SERIF = "Georgia, 'Times New Roman', serif";

export const DOUBLE_LIFE_CHROME = Object.freeze({
  button: {
    background: NIGHT_LAMP,
    border: `1px solid ${NIGHT_LAMP}`,
    borderRadius: "999px",
    color: NIGHT_TARMAC,
    fontFamily: NIGHT_SANS,
    fontWeight: 800,
  },
  arrow: {
    background: "rgba(245,179,1,0.08)",
    border: `1px solid ${NIGHT_LAMP}`,
    color: NIGHT_LAMP,
  },
  dot: { on: NIGHT_NOTE, off: "rgba(143,191,154,0.28)" },
  skip: { color: NIGHT_CHALK, fontFamily: NIGHT_SANS },
});
