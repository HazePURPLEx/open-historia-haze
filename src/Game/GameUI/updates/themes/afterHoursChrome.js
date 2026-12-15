/*! Open Historia — the night-on-the-scene-screen update: the way between its banners © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As its banner is dressed (AfterHours.jsx): a room after dark, a navy night, a candle's amber and a rose heartbeat.
// Flat colours only: nothing is a gradient, nothing purple.

export const NIGHT_INK = "#0d121d";
export const NIGHT_WALL = "#161d2c";
export const NIGHT_CANDLE = "#fbbf24";
export const NIGHT_ROSE = "#fb7185";
export const NIGHT_SKY = "#7dd3fc";
export const NIGHT_PALE = "#f1f5f9";
export const NIGHT_SANS = "Inter, system-ui, sans-serif";

export const AFTER_HOURS_CHROME = Object.freeze({
  button: {
    background: NIGHT_ROSE,
    border: `1px solid ${NIGHT_ROSE}`,
    borderRadius: "999px",
    color: NIGHT_INK,
    fontFamily: NIGHT_SANS,
    fontWeight: 800,
  },
  arrow: {
    background: "rgba(251,113,133,0.08)",
    border: `1px solid ${NIGHT_ROSE}`,
    color: NIGHT_ROSE,
  },
  dot: { on: NIGHT_CANDLE, off: "rgba(251,191,36,0.28)" },
  skip: { color: NIGHT_PALE, fontFamily: NIGHT_SANS },
});
