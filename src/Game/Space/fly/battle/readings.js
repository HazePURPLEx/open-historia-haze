/*! Open Historia: what he must see at a glance in a battle, drawn round his own ship © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For marks.js, on the same canvas: his shield and hull as two arcs beside his ship, with how ready he is to dodge under them; where each hit came from; who is after him out of the picture; and,
// for the one he has chosen, where he must aim. Out of what scene.js `frame` tells.
const RED = "#ff7a5c", BLUE = "#7fb2dd", GOLD = "#dba94c", AMBER = "#f2b84b", DARK = "rgb(4 8 12 / 62%)", TURN = Math.PI * 2;
/** The colour of a hull with so much of it left: the same here and in the panel (battle.css). */
export const hullTint = (much) => (much < 0.25 ? RED : much < 0.5 ? AMBER : "#dde3e8");

const arc = (pen, x, y, r, from, to, tint, wide) => { pen.strokeStyle = tint; pen.lineWidth = wide; pen.beginPath(); pen.arc(x, y, r, Math.min(from, to), Math.max(from, to)); pen.stroke(); };
// The middle of it all: his ship, or the middle of the picture where he sits in it.
const middleOf = ({ you, eyes = 0 }, w, h) => (eyes > 0.5 || !you?.at.front ? [w / 2, h * 0.5] : [Math.max(w * 0.3, Math.min(w * 0.7, you.at.x)), Math.max(h * 0.35, Math.min(h * 0.72, you.at.y))]);

// Shield to the left, hull to the right, each full from the bottom up.
const HALF = 0.62;
export const drawGauges = (pen, told, { w, h, calm }) => {
  const { you, dodge = 1, seconds = 0 } = told; if (!you || you.down) return; const [x, y] = middleOf(told, w, h), r = Math.max(92, Math.min(w, h) * 0.235), beat = calm ? 1 : 0.55 + 0.45 * Math.abs(Math.sin(seconds * 5)); pen.save(); pen.lineCap = "round";
  for (const [much, side, tint, low] of [[you.shield, -1, BLUE, 0.02], [you.hull, 1, hullTint(you.hull), 0.25]]) {
    const foot = side > 0 ? HALF : Math.PI - HALF, head = side > 0 ? -HALF : Math.PI + HALF, bad = much < low; arc(pen, x, y, r, foot, head, DARK, 9); pen.globalAlpha = bad ? 0.35 * beat : 0.2; arc(pen, x, y, r, foot, head, bad ? RED : tint, 5); pen.globalAlpha = bad ? beat : 0.95; if (much > 0.01) arc(pen, x, y, r, foot, foot + (head - foot) * much, tint, 5); pen.globalAlpha = 1;
  }
  // (How ready he is to dodge: a short bar under his ship, gold once he can.)
  const wide = 46, at = y + r * 0.56; pen.fillStyle = DARK; pen.fillRect(x - wide / 2 - 2, at - 2, wide + 4, 7); pen.fillStyle = dodge >= 1 ? GOLD : "#7d7666"; pen.fillRect(x - wide / 2, at, wide * dodge, 3); pen.restore();
};

// Where hits came from: an arc on that side, blue where his shield took it and red where his hull did, thicker for a hard one. What comes from behind is at the bottom, with a second arc outside it.
const LASTS = 1.3;
export const drawHits = (pen, told, { w, h }) => {
  const [x, y] = middleOf(told, w, h), r = Math.max(112, Math.min(w, h) * 0.285); pen.save(); pen.lineCap = "butt";
  for (const { to: [a, b, deep], age, hull, much } of told.hits || []) { if (age > LASTS) continue; const way = Math.atan2(b + deep * 0.75, a), wide = 0.2 + Math.min(0.22, much * 0.01); pen.globalAlpha = (1 - age / LASTS) ** 0.7; arc(pen, x, y, r, way - wide, way + wide, hull ? RED : BLUE, hull ? 8 : 6); if (deep > 0.5) arc(pen, x, y, r + 12, way - wide * 0.7, way + wide * 0.7, hull ? RED : BLUE, 3); }
  pen.restore();
};

// Who comes for him and isn't in the picture: a small arrowhead at the edge of an oval, for each of the nearest of them, brighter the nearer.
export const drawThreats = (pen, { marks }, { w, h }) => {
  const out = marks.filter((one) => one.foe && one.after && !one.leaves && !one.chosen && !(one.front && one.x > 0 && one.x < w && one.y > 0 && one.y < h)).sort((a, b) => a.far - b.far).slice(0, 5); pen.save(); pen.fillStyle = RED;
  for (const { to: [a, b], deep, far } of out) { const way = Math.atan2(b + Math.max(0, deep) * 0.75, a), dx = Math.cos(way), dy = Math.sin(way), x = w / 2 + dx * w * 0.36, y = h / 2 + dy * h * 0.39; pen.globalAlpha = Math.max(0.4, 1 - far / 2600); pen.beginPath(); pen.moveTo(x + dx * 9, y + dy * 9); pen.lineTo(x - dy * 9 - dx * 5, y + dx * 9 - dy * 5); pen.lineTo(x - dx, y - dy); pen.lineTo(x + dy * 9 - dx * 5, y - dx * 9 - dy * 5); pen.fill(); }
  pen.restore();
};

// Where to aim at the one he has chosen, so that the shot and the ship come together: a ring with a thin line back to the ship; filled while his pointer is on it or on the ship.
export const drawLead = (pen, aim, one) => {
  if (!aim) return; const { x, y, on } = aim, long = Math.hypot(one.x - x, one.y - y); pen.save(); pen.strokeStyle = GOLD; if (long > one.r + 8) { pen.globalAlpha = 0.55; pen.lineWidth = 1.25; pen.beginPath(); pen.moveTo(x + ((one.x - x) / long) * 7, y + ((one.y - y) / long) * 7); pen.lineTo(one.x - ((one.x - x) / long) * one.r * 0.6, one.y - ((one.y - y) / long) * one.r * 0.6); pen.stroke(); }
  pen.globalAlpha = 1; pen.lineWidth = 4; pen.strokeStyle = DARK; pen.beginPath(); pen.arc(x, y, 7, 0, TURN); pen.stroke(); pen.lineWidth = 2; pen.strokeStyle = GOLD; pen.beginPath(); pen.arc(x, y, 7, 0, TURN); pen.stroke(); if (on) { pen.fillStyle = GOLD; pen.beginPath(); pen.arc(x, y, 4, 0, TURN); pen.fill(); } pen.restore();
};
/** "Behind you: 2", under his ship, while anybody is. */
export const drawBehind = (pen, told, { w, h, said }) => { if (!told.behind || !said) return; const [x, y] = middleOf(told, w, h), at = y + Math.max(92, Math.min(w, h) * 0.235) * 0.56 + 25, wide = pen.measureText(said).width; pen.fillStyle = "rgb(8 12 16 / 72%)"; pen.beginPath(); pen.roundRect(x - wide / 2 - 7, at - 15, wide + 14, 21, 5); pen.fill(); pen.fillStyle = RED; pen.fillText(said, x, at); };

