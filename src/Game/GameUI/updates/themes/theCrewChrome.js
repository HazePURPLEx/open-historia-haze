/*! Open Historia — the crew of your ship, its notice: the colours, and what is round its page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
export const CREW_LAMP = "#f0b36a", CREW_DARK = "#0d0c0b", CREW_PANEL = "#1a1815", CREW_LINE = "#5a3526", CREW_INK = "#f6f1e9", CREW_SOFT = "#c9c0b3";
export const THE_CREW_CHROME = Object.freeze({
  button: { background: CREW_LAMP, border: `1px solid ${CREW_LAMP}`, borderRadius: "10px", color: CREW_DARK },
  arrow: { background: CREW_PANEL, border: `1px solid ${CREW_LINE}`, borderRadius: "10px", color: CREW_LAMP },
  dot: { on: CREW_LAMP, off: CREW_LINE, radius: "3px" },
  skip: { color: CREW_SOFT },
});
