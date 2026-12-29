/*! Open Historia — a fleet put on a flat canvas © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The one map (zoom/shipsOn.js) and the Political map (FleetsOver.jsx) both lay his ships on with this: the pictures are ships/pictures.js's, who is where
// is formation.js's. Pure but for the canvas it is given.
import { seatOn } from "./formation.js";

// What each fleet's own colour is written in, on something dark.
export const FLEET_INKS = Object.freeze({ gold: "240,205,139", red: "242,150,138", blue: "156,195,245", green: "159,216,164", white: "244,241,234", orange: "242,179,124", teal: "143,220,216", brown: "214,178,142" });
export const inkOf = (colour) => FLEET_INKS[colour] || FLEET_INKS.gold;

// `seats` with the leader at x, y; `long`: a Cruiser from end to end, in pixels; `seconds`: for the flames and a slow drift, or null where nothing may move; `design`: his own for them.
// Gives what it covers, [left, top, right, bottom], or null where the ships can't be drawn: then whoever asked draws a light.
export const drawFleet = (g, ships, seats, { x, y, way = 0, up = 35, nose = 0, long = 40, burn = 1, seconds = null, ratio = 1, alpha = 1, design = null }) => {
  if (!ships || !seats.length) return null;
  const box = [Infinity, Infinity, -Infinity, -Infinity], still = seconds === null;
  g.globalAlpha = alpha;
  for (const [n, one] of seats.map((seat, n) => ({ ...seat, n, ...seatOn(seat, way, up) })).sort((a, b) => a.near - b.near).entries()) {
    const size = ships.sizeOf(one.kind) * long * (1 + Math.max(-0.35, Math.min(0.35, one.near * 0.045))), picture = ships.picture(one.kind, { way, up, nose, long: size, burn, flick: still ? 0 : Math.floor(seconds * 11 + one.n * 1.7), ratio, design });
    if (!picture) { g.globalAlpha = 1; return null; }
    const drift = still || long < 30 ? 0 : Math.sin(seconds * 0.8 + one.n * 1.9) * long * 0.018, side = size * picture.share, px = x + one.x * long, py = y + one.y * long + drift;
    g.drawImage(picture.canvas, px - side / 2, py - side / 2, side, side);
    const half = size / 2; box[0] = Math.min(box[0], px - half); box[1] = Math.min(box[1], py - half * 0.4); box[2] = Math.max(box[2], px + half); box[3] = Math.max(box[3], py + half * 0.4);
    if (n > 60) break;
  }
  g.globalAlpha = 1;
  return box;
};

// The same `seats` as small marks, a dart for each ship, `size` pixels long and `apart` pixels from one another: what stands for ships beside a world, which are far too small there to be seen.
// `ink`: "r,g,b"; `burn`: how much of a trail each has. Gives what they cover, as drawFleet.
export const drawMarks = (g, seats, { x, y, way = 0, up = 35, size = 11, apart = 12, ink = FLEET_INKS.gold, burn = 0, alpha = 1 }) => {
  const RAD = Math.PI / 180, ahead = [Math.cos(way * RAD), -Math.sin(way * RAD) * Math.sin(up * RAD)], turn = Math.atan2(ahead[1], ahead[0]), box = [Infinity, Infinity, -Infinity, -Infinity];
  for (const seat of seats.slice(0, 60)) {
    const one = seatOn(seat, way, up), px = x + one.x * apart, py = y + one.y * apart, long = size * (seat.kind === "flagship" ? 1.35 : 1); box[0] = Math.min(box[0], px - long); box[1] = Math.min(box[1], py - long); box[2] = Math.max(box[2], px + long); box[3] = Math.max(box[3], py + long);
    g.save(); g.translate(px, py); g.rotate(turn); if (burn > 0) { g.globalAlpha = alpha * burn * 0.5; g.strokeStyle = `rgb(${ink})`; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-long * 0.4, 0); g.lineTo(-long * 1.7, 0); g.stroke(); }
    g.globalAlpha = alpha; g.beginPath(); g.moveTo(long * 0.62, 0); g.lineTo(-long * 0.48, -long * 0.42); g.lineTo(-long * 0.24, 0); g.lineTo(-long * 0.48, long * 0.42); g.closePath(); g.lineWidth = 2.6; g.lineJoin = "round"; g.strokeStyle = "rgba(7,9,12,.8)"; g.stroke(); g.fillStyle = `rgb(${ink})`; g.fill(); g.restore();
  }
  g.globalAlpha = 1; return seats.length ? box : null;
};
