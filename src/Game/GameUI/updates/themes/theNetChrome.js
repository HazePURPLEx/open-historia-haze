/*! Open Historia — the Net's update: the way between its banners © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As its banners are dressed (TheNet.jsx): the Net's own map, land in points of light on a black sea, and gold for what is his.
// Flat colours only: nothing is a gradient, nothing purple.

export const NET_SEA = "#04080b";
export const NET_PANEL = "#0a1418";
export const NET_LINE = "#1f6f72";
export const NET_GLOW = "#7fd6d8";
export const NET_PALE = "#dfeeee";
export const NET_INK = "#171003";
export const NET_HIS = "#ffc83d";

export const THE_NET_CHROME = Object.freeze({
  button: { background: NET_HIS, border: `1px solid ${NET_HIS}`, borderRadius: "3px", boxShadow: "none", color: NET_INK, fontWeight: 800 },
  arrow: { background: NET_PANEL, border: `1px solid ${NET_LINE}`, borderRadius: "3px", color: NET_HIS },
  dot: { on: NET_HIS, off: "rgba(127,214,216,0.35)", radius: "1px" },
  skip: { color: NET_GLOW },
});
