/*! Open Historia — the phone update: the way between its banners © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As the phone banner is dressed (Phone.jsx): a phone's lock screen at night, sky-blue taps and notification red on
// near black, round keys like a phone's. Flat colours only: nothing is a gradient, nothing purple.

export const PHONE_GROUND = "#0a0d12";
export const PHONE_GLASS = "#141a23";
export const PHONE_SKY = "#38bdf8";
export const PHONE_RED = "#ff3b30";
export const PHONE_INK = "#f1f5f9";
export const PHONE_SOFT = "rgba(241,245,249,0.72)";

export const PHONE_CHROME = Object.freeze({
  button: {
    background: PHONE_SKY,
    border: `1px solid ${PHONE_SKY}`,
    borderRadius: "999px",
    color: "#04121b",
    fontWeight: 800,
  },
  arrow: {
    background: "rgba(56,189,248,0.1)",
    border: `1px solid ${PHONE_SKY}`,
    borderRadius: "999px",
    color: PHONE_SKY,
  },
  dot: { on: PHONE_SKY, off: "rgba(56,189,248,0.3)", radius: "999px" },
  skip: { color: PHONE_SOFT },
});
