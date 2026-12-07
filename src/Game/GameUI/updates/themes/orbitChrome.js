/*! Open Historia — Into Orbit: the way between its banners © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As the space banner is dressed (Orbit.jsx): mission control at night, the
// deep blue of space over the Earth's limb, cold white lettering, and the amber
// of a launch's flame for what is pressed.

export const ORBIT_NIGHT = "#08111f";
export const ORBIT_DEEP = "#0d1a2e";
export const ORBIT_WHITE = "#eaf1fb";
export const ORBIT_WHITE_SOFT = "rgba(234,241,251,0.76)";
export const ORBIT_FLAME = "#f4a53a";
export const ORBIT_SIGNAL = "#5fd3e6";
export const ORBIT_FACE = "\"Eurostile\", \"Bahnschrift\", \"Segoe UI\", \"Roboto Condensed\", \"Arial Narrow\", sans-serif";

export const ORBIT_CHROME = Object.freeze({
  button: {
    background: ORBIT_FLAME,
    border: `1px solid ${ORBIT_FLAME}`,
    borderRadius: "999px",
    color: ORBIT_NIGHT,
    fontFamily: ORBIT_FACE,
    fontWeight: 700,
    letterSpacing: "0.12em",
    textTransform: "uppercase",
  },
  arrow: {
    background: "rgba(95,211,230,0.08)",
    border: `1px solid ${ORBIT_SIGNAL}`,
    borderRadius: "999px",
    color: ORBIT_WHITE,
  },
  dot: { on: ORBIT_FLAME, off: "rgba(234,241,251,0.28)", radius: "999px" },
  skip: { color: ORBIT_WHITE, fontFamily: ORBIT_FACE, letterSpacing: "0.1em" },
});
