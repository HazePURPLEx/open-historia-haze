/*! Open Historia — what is written over the picture of a battle © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Drawn on a canvas of its own over scene.js's, out of what its `frame` tells: { marks, you, from, ready }. While he flies: whom he aims at, whoever is near, how the large ships of both sides
// do, and which way to what he can't see. From above: every ship as a sign, whom he has picked, and where each goes. `pen`: the canvas's; `large`: how large its letters are, in pixels.
import { KINDS } from "../../../../runtime/space/battleKinds.js";
import { aboveSaid } from "../../../../runtime/space/weapons.js";
import { drawBehind, drawGauges, drawHits, drawLead, drawThreats } from "./readings.js";

export const GOLD = "#dba94c", RED = "#ff7a5c", BLUE = "#7fb2dd", INK = "#f1f4f6";
export const lengthOf = (metres) => (metres < 995 ? `${Math.round(metres / 10) * 10} m` : `${(metres / 1000).toFixed(1)} km`);

const corners = (pen, x, y, r, tint, wide, high = r) => { const k = Math.max(0.5, 1 - 16 / r), kh = Math.max(0.5, 1 - 16 / high); pen.strokeStyle = tint; pen.lineWidth = wide; pen.beginPath(); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pen.moveTo(x + a * r, y + b * high * kh); pen.lineTo(x + a * r, y + b * high); pen.lineTo(x + a * r * k, y + b * high); } pen.stroke(); };
const bar = (pen, x, y, wide, much, tint) => { pen.fillStyle = "rgb(0 0 0 / 60%)"; pen.fillRect(x - wide / 2 - 1, y - 1, wide + 2, 5); pen.fillStyle = tint; pen.fillRect(x - wide / 2, y, wide * Math.max(0, much), 3); };
export const written = (pen, said, x, y, tint) => { const wide = pen.measureText(said).width; pen.fillStyle = "rgb(8 12 16 / 72%)"; pen.beginPath(); pen.roundRect(x - wide / 2 - 6, y - 15, wide + 12, 21, 5); pen.fill(); pen.fillStyle = tint; pen.fillText(said, x, y); };
// (Towards what is out of the picture: on an oval round the middle, clear of the panels in the corners.)
export const arrow = (pen, [x, y], said, tint, w, h) => { const far = Math.hypot(x, y) || 1, dx = x / far, dy = y / far, px = w / 2 + dx * w * 0.3, py = h / 2 + dy * h * 0.33; pen.fillStyle = tint; pen.beginPath(); pen.moveTo(px + dx * 12, py + dy * 12); pen.lineTo(px - dy * 8 - dx * 4, py + dx * 8 - dy * 4); pen.lineTo(px + dy * 8 - dx * 4, py - dx * 8 - dy * 4); pen.fill(); written(pen, said, px - dx * 34, py - dy * 24 + 5, tint); };
/** Wipes it, and sets the letters. */
export const clearMarks = (pen, w, h, large = 14) => { pen.clearRect(0, 0, w, h); pen.font = `600 ${large}px Figtree, system-ui, sans-serif`; pen.textAlign = "center"; };

/** While he flies. `slug`: his gun is one that takes a moment to load again; `arms`: his fitted weapons (../arsenal/inBattle.js weaponsTold); `calm`: nothing blinks; `behind`: how it is said that somebody is behind him. */
// The parts of the ship he goes for: a gold point on each that still works, a grey cross where one is gone. What it is stands beside those near his pointer.
export const PART_SAID = { engines: "Engines", shield: "Shield", gun: "Gun", bays: "Hangar bays" };
const markParts = (pen, { marks }, { x, y }) => {
  for (const { parts, wide } of marks) if (wide > 50) for (const it of parts || []) {
    if (!it.front) continue; pen.lineWidth = 2; pen.beginPath(); if (it.out) { pen.strokeStyle = "rgb(180 190 200 / 60%)"; pen.moveTo(it.x - 4, it.y - 4); pen.lineTo(it.x + 4, it.y + 4); pen.moveTo(it.x + 4, it.y - 4); pen.lineTo(it.x - 4, it.y + 4); pen.stroke(); continue; }
    pen.strokeStyle = GOLD; pen.moveTo(it.x, it.y - 6); pen.lineTo(it.x + 6, it.y); pen.lineTo(it.x, it.y + 6); pen.lineTo(it.x - 6, it.y); pen.closePath(); pen.stroke(); if (Math.hypot(it.x - x, it.y - y) < 34) written(pen, PART_SAID[it.key], it.x, it.y - 14, INK);
  }
};
// How many he sees framed at most, small ones and large ones, and how near in metres a large one must be for that; and how near a small one has a dot.
const FRAMED = Object.freeze({ small: 4, large: 2, within: 9000, dots: 7000 });
const sign = (pen, one, tint) => { pen.fillStyle = tint; pen.beginPath(); if (one.big) { const y = one.y - Math.min(60, Math.max(7, one.wide * 0.35)); pen.moveTo(one.x - 4, y - 5); pen.lineTo(one.x + 4, y - 5); pen.lineTo(one.x, y); } else pen.arc(one.x, one.y, 1.5, 0, 7); pen.fill(); };
export const markFlying = (pen, told, { pointer, w, h, slug = false, arms = null, calm = false, behind = "" }) => {
  markParts(pen, told, { x: ((pointer.x + 1) / 2) * w, y: ((1 - pointer.y) / 2) * h });
  const { marks, ready } = told; drawGauges(pen, told, { w, h, calm });
  // (Only what matters to him has a frame: the one he has chosen, the one he points at, those who are after him, the ship that leads the others, and the large ones nearest to him. Everybody else is a small sign, and far small ships have none.)
  const foes = marks.filter((one) => one.foe && !one.leaves), by = (a, b) => a.far - b.far, near = new Set([...foes.filter((one) => !one.big && one.after).sort(by).slice(0, FRAMED.small), ...foes.filter((one) => one.big && one.front && one.far < FRAMED.within).sort(by).slice(0, FRAMED.large)].map((one) => one.id)); let aimed = null, chosen = null;
  for (const one of marks) {
    if (!one.front || one.x < -50 || one.x > w + 50 || one.y < -50 || one.y > h + 50) continue; const fits = (v) => Math.min(220, Math.max(one.big ? 14 : 9, v * 1.1)), r = fits(one.big ? one.broad : one.wide), high = one.big ? fits(one.high) : r;
    if (!one.foe) { if (one.big && one.hull < 0.5) bar(pen, one.x, one.y + high + 7, 30, one.hull, BLUE); else if (one.big ? one.far > FRAMED.within : one.far < FRAMED.dots) sign(pen, one, BLUE); continue; }
    if (one.chosen) { chosen = { ...one, r, high }; continue; } if (one.aimed) { aimed = { ...one, r, high }; continue; }
    if (one.big && (one.lead || near.has(one.id))) { corners(pen, one.x, one.y, r, RED, one.lead ? 2 : 1.25, high); if (one.lead) written(pen, KINDS[one.kind].name, one.x, one.y + high + 18, RED); bar(pen, one.x, one.y + high + (one.lead ? 24 : 7), 46, one.hull, RED); } else if (near.has(one.id)) corners(pen, one.x, one.y, r, RED, 1.25); else if (one.big || one.far < FRAMED.dots) sign(pen, one, RED);
  }
  // (What he aims at, and the one he has chosen, over all the others: its name above it where his own ship would be in the way.)
  if (aimed) corners(pen, aimed.x, aimed.y, aimed.r, GOLD, 1.5, aimed.high);
  if (chosen) drawLead(pen, told.lead, chosen);
  if (chosen) { const { x, y, r, high } = chosen, low = y + high + 40 < h * 0.6 || y - high < 60, top = low ? y + high + 20 : y - high - 24; corners(pen, x, y, r, GOLD, 2, high); const said = aboveSaid(chosen.above); written(pen, `${KINDS[chosen.kind].name}, ${lengthOf(chosen.far)}${said ? `, ${said}` : ""}${chosen.big && chosen.shield <= 0 ? ", shield down on this side" : ""}`, x, top, GOLD); if (chosen.shield > 0) bar(pen, x, top + 9, 60, chosen.shield, BLUE); bar(pen, x, top + (chosen.shield > 0 ? 15 : 9), 60, chosen.hull, INK); }
  const lead = foes.find((one) => one.lead), seen = (one) => one.front && one.x > 0 && one.x < w && one.y > 0 && one.y < h; if (lead?.big && !lead.chosen && !seen(lead)) arrow(pen, lead.to, KINDS[lead.kind].name, RED, w, h);
  // (The one he has chosen is always pointed out, in gold, however it lies.)
  const goal = marks.find((one) => one.chosen); if (goal && !seen(goal)) arrow(pen, goal.to, `${KINDS[goal.kind].name}, ${lengthOf(goal.far)}`, GOLD, w, h);
  drawThreats(pen, told, { w, h }); drawHits(pen, told, { w, h }); drawBehind(pen, told, { w, h, said: behind });
  const x = ((pointer.x + 1) / 2) * w, y = ((1 - pointer.y) / 2) * h, on = marks.some((one) => one.aimed), ring = () => { pen.beginPath(); pen.arc(x, y, 11, 0, Math.PI * 2); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { pen.moveTo(x + a * 11, y + b * 11); pen.lineTo(x + a * 17, y + b * 17); } pen.stroke(); }; pen.strokeStyle = "rgb(0 0 0 / 55%)"; pen.lineWidth = 4; ring(); pen.strokeStyle = on ? GOLD : INK; pen.lineWidth = 1.75; ring(); pen.fillStyle = on ? GOLD : INK; pen.beginPath(); pen.arc(x, y, 1.75, 0, Math.PI * 2); pen.fill();
  // (Whoever has a missile of the swarm coming: a turned square round it; and how far the rail gun is charged, round the pointer.)
  if (arms?.marks.length) for (const one of marks) { if (!one.front || !arms.marks.includes(one.id)) continue; const r = Math.min(120, Math.max(16, one.wide * 1.3)); pen.strokeStyle = GOLD; pen.lineWidth = 2; pen.beginPath(); pen.moveTo(one.x, one.y - r); pen.lineTo(one.x + r, one.y); pen.lineTo(one.x, one.y + r); pen.lineTo(one.x - r, one.y); pen.closePath(); pen.stroke(); }
  if (arms?.charge > 0) { pen.strokeStyle = arms.charge >= 1 ? GOLD : "#8fbfff"; pen.lineWidth = 3; pen.beginPath(); pen.arc(x, y, 29, -Math.PI / 2, -Math.PI / 2 + arms.charge * Math.PI * 2); pen.stroke(); }
  if (slug && ready < 1) { pen.strokeStyle = "#8fbfff"; pen.lineWidth = 3; pen.beginPath(); pen.arc(x, y, 23, -Math.PI / 2, -Math.PI / 2 + ready * Math.PI * 2); pen.stroke(); }
};
/** From above. `picked`: the ids of those he has picked; `box`: { x, y, to } while he drags one. */
export const markAbove = (pen, { marks, you }, { picked, box }) => {
  const at = new Map(marks.map((one) => [one.id, one])), sign = (one, tint) => { const r = one.lead ? 12 : one.big ? 9 : 4; pen.fillStyle = tint; pen.beginPath(); if (one.big) { pen.moveTo(one.x, one.y - r); pen.lineTo(one.x + r, one.y); pen.lineTo(one.x, one.y + r); pen.lineTo(one.x - r, one.y); } else pen.arc(one.x, one.y, r, 0, 7); pen.fill(); };
  // (Where names would lie over one another, only the first is written: the one that leads, then the others.)
  const names = [], free = (one) => { if (names.some(([x, y]) => Math.abs(x - one.x) < 66 && Math.abs(y - one.y) < 24)) return false; names.push([one.x, one.y]); return true; };
  for (const one of [...marks].sort((x, y) => y.lead - x.lead)) {
    const tint = one.foe ? RED : BLUE; if (!one.foe && one.order) { const to = one.order.do === "attack" ? at.get(one.order.on) : null; if (to) { pen.strokeStyle = GOLD; pen.lineWidth = 1; pen.beginPath(); pen.moveTo(one.x, one.y); pen.lineTo(to.x, to.y); pen.stroke(); } }
    sign(one, tint); if (picked.includes(one.id)) { pen.strokeStyle = GOLD; pen.lineWidth = 2; pen.beginPath(); pen.arc(one.x, one.y, one.big ? 16 : 9, 0, 7); pen.stroke(); } if (one.big && free(one)) { written(pen, KINDS[one.kind].name, one.x, one.y + 29, tint); bar(pen, one.x, one.y + 38, 40, one.hull, tint); }
  }
  if (you && !you.down) { pen.fillStyle = INK; pen.beginPath(); pen.arc(you.at.x, you.at.y, 6, 0, 7); pen.fill(); pen.fillText("You", you.at.x, you.at.y + 22); }
  if (box) { pen.strokeStyle = GOLD; pen.lineWidth = 1; pen.strokeRect(Math.min(box.x, box.to.x), Math.min(box.y, box.to.y), Math.abs(box.to.x - box.x), Math.abs(box.to.y - box.y)); }
};
// What drifts about for him to take (crates.js): each a small sign in the colour of its light. Only the nearest has its name written, or the one he points at (`pointer`); once the fight is over (`won`) the way to the nearest is shown where he can't see it.
const NEAR = 900, POINTED = 46;
export const markLoot = (pen, { loot }, { w, h, pointer, won = false }) => {
  const near = [...loot].sort((a, b) => a.far - b.far), first = near.find((one) => !one.waits) || near[0], inside = (one) => one.front && one.x > 0 && one.x < w && one.y > 0 && one.y < h, px = ((pointer.x + 1) / 2) * w, py = ((1 - pointer.y) / 2) * h, off = (one) => Math.hypot(one.x - px, one.y - py);
  const seen = near.filter(inside), at = seen.filter((one) => off(one) < Math.max(POINTED, one.r * one.scale)).sort((a, b) => off(a) - off(b))[0], named = at || (first && (won || first.far < NEAR) ? first : null);
  for (const one of seen.reverse()) {
    const r = Math.max(7, Math.min(60, one.r * one.scale * 1.25)); pen.strokeStyle = one.tint; pen.globalAlpha = one.waits ? 0.5 : 1; pen.lineWidth = one === named ? 2 : 1.25; pen.beginPath(); pen.moveTo(one.x, one.y - r); pen.lineTo(one.x + r, one.y); pen.lineTo(one.x, one.y + r); pen.lineTo(one.x - r, one.y); pen.closePath(); pen.stroke();
    if (one === named) written(pen, `${one.said}, ${lengthOf(one.far)}`, one.x, one.y + r + 20, one.tint); pen.globalAlpha = 1;
  }
  if (won && first && !inside(first)) arrow(pen, first.to, `${first.said}, ${lengthOf(first.far)}`, first.tint, w, h);
};
