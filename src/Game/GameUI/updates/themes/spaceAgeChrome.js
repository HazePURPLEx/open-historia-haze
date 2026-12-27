/*! Open Historia — the space age's notice: its colours, and what is round its pages © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
export const AGE_GOLD = "#d6a54b", AGE_NIGHT = "#08090b", AGE_PANEL = "#13171b", AGE_LINE = "#3a424b", AGE_INK = "#f4f1ea", AGE_PALE = "#dcd8cf", AGE_SOFT = "#b9c0c7";
export const SPACE_AGE_CHROME = Object.freeze({
  button: { background: AGE_GOLD, border: `1px solid ${AGE_GOLD}`, borderRadius: "999px", color: AGE_NIGHT },
  arrow: { background: AGE_PANEL, border: `1px solid ${AGE_LINE}`, borderRadius: "999px", color: AGE_GOLD },
  dot: { on: AGE_GOLD, off: AGE_LINE, radius: "999px" },
  skip: { color: AGE_SOFT },
});
