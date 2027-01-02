/*! Open Historia — rivals in space, their notice: the colours, and what is round its page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
export const FLAG_RED = "#e2604a", FLAG_SKY = "#0b0f14", FLAG_PANEL = "#171d24", FLAG_LINE = "#3c4854", FLAG_INK = "#f4f1ea", FLAG_SOFT = "#bcc4cb";
export const RIVAL_FLAGS_CHROME = Object.freeze({
  button: { background: FLAG_RED, border: `1px solid ${FLAG_RED}`, borderRadius: "4px", color: FLAG_SKY },
  arrow: { background: FLAG_PANEL, border: `1px solid ${FLAG_LINE}`, borderRadius: "4px", color: FLAG_RED },
  dot: { on: FLAG_RED, off: FLAG_LINE, radius: "0px" },
  skip: { color: FLAG_SOFT },
});
