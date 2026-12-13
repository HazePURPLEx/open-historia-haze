/*! Open Historia — the Ventures update: the way between its banners © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As the Ventures banner is dressed (Ventures.jsx): a creator's studio at night, a black desk lit by a red REC light,
// numbers in a monitor's mono, growth in signal green. Flat colours only: nothing is a gradient, nothing purple.

export const STUDIO_BLACK = "#0f1215";
export const STUDIO_DESK = "#171b20";
export const STUDIO_SCREEN = "#0a0d10";
export const STUDIO_WHITE = "#eef2f5";
export const STUDIO_RED = "#ef4444";
export const STUDIO_GREEN = "#4ade80";
export const STUDIO_AMBER = "#fbbf24";
export const STUDIO_MONO = "\"JetBrains Mono\", \"SFMono-Regular\", Consolas, \"Liberation Mono\", monospace";

export const VENTURES_CHROME = Object.freeze({
  button: {
    background: STUDIO_RED,
    border: `1px solid ${STUDIO_RED}`,
    borderRadius: "6px",
    boxShadow: "0 0 0 3px rgba(239,68,68,0.18)",
    color: STUDIO_WHITE,
    fontWeight: 800,
    letterSpacing: "0.04em",
    textTransform: "uppercase",
  },
  arrow: {
    background: "rgba(239,68,68,0.08)",
    border: `1px solid ${STUDIO_RED}`,
    borderRadius: "6px",
    color: STUDIO_RED,
  },
  dot: { on: STUDIO_RED, off: "rgba(238,242,245,0.25)", radius: "999px" },
  skip: { color: STUDIO_WHITE, fontFamily: STUDIO_MONO },
});
