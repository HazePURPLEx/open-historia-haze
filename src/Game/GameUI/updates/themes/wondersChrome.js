/*! Open Historia — the wonders on the way, their notice: the colours, and what is round its page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
export const SEEN_GREEN = "#7fe0a6", SEEN_NIGHT = "#050807", SEEN_PANEL = "#0e1613", SEEN_LINE = "#2c4238", SEEN_INK = "#f2f7f4", SEEN_SOFT = "#b6c6be";
export const WONDERS_CHROME = Object.freeze({
  button: { background: SEEN_GREEN, border: `1px solid ${SEEN_GREEN}`, borderRadius: "999px", color: SEEN_NIGHT },
  arrow: { background: SEEN_PANEL, border: `1px solid ${SEEN_LINE}`, borderRadius: "999px", color: SEEN_GREEN },
  dot: { on: SEEN_GREEN, off: SEEN_LINE, radius: "999px" },
  skip: { color: SEEN_SOFT },
});
