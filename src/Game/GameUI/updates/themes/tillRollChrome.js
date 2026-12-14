/*! Open Historia — the businesses update: the way between its banners © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As the businesses banner is dressed (TillRoll.jsx): a shop's till at closing, the receipt paper, its ink, the green
// of money in and the red of money out. Square keys like a till's, a mono hand. Flat colours only: nothing is a
// gradient, nothing purple.

export const TILL_COUNTER = "#11181c";
export const TILL_PANEL = "#1a2328";
export const TILL_PAPER = "#f4efe2";
export const TILL_INK = "#1f2933";
export const TILL_GREEN = "#22c55e";
export const TILL_RED = "#ef4444";
export const TILL_AMBER = "#f59e0b";
export const TILL_MONO = "'JetBrains Mono', 'SFMono-Regular', Menlo, Consolas, monospace";
export const TILL_SANS = "Inter, system-ui, sans-serif";

export const TILL_ROLL_CHROME = Object.freeze({
  button: {
    background: TILL_GREEN,
    border: `1px solid ${TILL_GREEN}`,
    borderRadius: "6px",
    color: TILL_COUNTER,
    fontFamily: TILL_MONO,
    fontWeight: 800,
    letterSpacing: "0.04em",
  },
  arrow: {
    background: "rgba(34,197,94,0.08)",
    border: `1px solid ${TILL_GREEN}`,
    color: TILL_GREEN,
  },
  dot: { on: TILL_AMBER, off: "rgba(245,158,11,0.28)" },
  skip: { color: TILL_PAPER, fontFamily: TILL_SANS },
});
