/*! Open Historia — the scene screen update: the way between its banners © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As the scene screen's banner is dressed (NightTrack.jsx): rose and lamp amber on the ink of a bedroom at night, the
// heartbeat line that becomes the night's track. Pill keys, a clean sans hand. Flat colours only: nothing is a
// gradient, nothing purple.

export const NIGHT_INK = "#0e1118";
export const NIGHT_PANEL = "#171c27";
export const NIGHT_ROSE = "#fb7185";
export const NIGHT_AMBER = "#fbbf24";
export const NIGHT_SKY = "#7dd3fc";
export const NIGHT_CREAM = "#fdf2f4";
export const NIGHT_SANS = "Inter, system-ui, sans-serif";

export const NIGHT_TRACK_CHROME = Object.freeze({
  button: {
    background: NIGHT_ROSE,
    border: `1px solid ${NIGHT_ROSE}`,
    borderRadius: "999px",
    color: NIGHT_INK,
    fontFamily: NIGHT_SANS,
    fontWeight: 800,
    letterSpacing: "0.02em",
  },
  arrow: {
    background: "rgba(251,113,133,0.08)",
    border: `1px solid ${NIGHT_ROSE}`,
    color: NIGHT_ROSE,
  },
  dot: { on: NIGHT_AMBER, off: "rgba(251,191,36,0.28)" },
  skip: { color: NIGHT_CREAM, fontFamily: NIGHT_SANS },
});
