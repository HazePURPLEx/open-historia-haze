/*! Open Historia — The Arsenal: the way between its banners © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As the arsenal's banner is dressed (Arsenal.jsx): a proving ground in the
// desert at dusk, sand and stencilled lettering, and the signal orange of a
// range's markers for what is pressed.

export const ARSENAL_DUSK = "#18262b";
export const ARSENAL_SAND = "#e3d3a8";
export const ARSENAL_SAND_SOFT = "rgba(227,211,168,0.76)";
export const ARSENAL_SIGNAL = "#ef6a2c";
export const ARSENAL_FACE = "\"Stencil\", \"Bahnschrift Condensed\", \"Bahnschrift\", \"DIN Condensed\", \"Arial Narrow\", sans-serif";

export const ARSENAL_CHROME = Object.freeze({
  button: {
    background: ARSENAL_SIGNAL,
    border: `1px solid ${ARSENAL_SIGNAL}`,
    borderRadius: "2px",
    color: ARSENAL_DUSK,
    fontFamily: ARSENAL_FACE,
    fontWeight: 700,
    letterSpacing: "0.1em",
    textTransform: "uppercase",
  },
  arrow: {
    background: "rgba(227,211,168,0.06)",
    border: `1px solid ${ARSENAL_SAND}`,
    borderRadius: "2px",
    color: ARSENAL_SAND,
  },
  dot: { on: ARSENAL_SIGNAL, off: "rgba(227,211,168,0.3)", radius: "1px" },
  skip: { color: ARSENAL_SAND, fontFamily: ARSENAL_FACE, letterSpacing: "0.08em" },
});
