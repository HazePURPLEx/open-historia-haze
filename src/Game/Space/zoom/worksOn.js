/*! Open Historia — the great works on the one map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Over the zoom, with the ships (shipsOn.js, which gives the pen): from far off what a work does to the galaxy, lying on its ground; from near by its name, and
// where the work itself stands at its star, for sky.js to draw (what it looks like is in works/real/). Where each stands is a star's own spot, in light years. All that moves goes round once in 26 seconds, and stands still under Reduce motion.
import { REGION_CORNERS, REGION_WIDE, REGIONS } from "../../../runtime/space/age/galaxyShape.js";
import { ageOf } from "../../../runtime/space/age/record.js";
import { REACHING, reachOf, regionOfWork } from "../../../runtime/space/age/workDone.js";
import { worksOf } from "../../../runtime/space/age/works.js";
import { clamp, ln, REACH, smooth, STAR } from "./levels.js";

// The one he is reading about on a card, so that what it would reach shows on the map before he begins it: a row of worksOf's with the star it would stand at.
// `stands`: it does stand already, and only what it reaches is shown.
let planned = null;
export const planWork = (one) => { planned = one ? { ...one, status: one.stands ? "shown" : "planned" } : null; };
export const plannedWork = () => planned;

const middle = (n) => REGIONS[n - 1];
// Those that stand somewhere, with the regions each has to do with: the ones it reaches, those the Lanterns have led to, or all that send somebody to the House.
export const withLinks = (world, one) => { const { regions } = ageOf(world), n = regionOfWork(one); return { ...one, n, links: REACHING.includes(one.key) || one.key === "bridge" ? [...reachOf(n)] : one.key === "lanterns" ? Object.keys(regions).filter((each) => regions[each].by === "lantern").map(Number) : one.key === "house" ? Object.keys(regions).map(Number) : [n] }; };
export const worksDrawn = (world, date) => worksOf(world, date).filter(({ at }) => at).map((one) => withLinks(world, one));

const TAU = Math.PI * 2, TURN = 26, GOLD = "214,165,75";
const TINTS = Object.freeze({ lighthouse: "255,232,180", well: "236,150,84", cage: "214,165,75", voice: "205,222,232" });
const cast = (n) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const path = (g, points) => { g.beginPath(); points.forEach((p, n) => (n ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); };
const round = (on, r, by = 48) => Array.from({ length: by + 1 }, (_, n) => on(r * Math.cos((n / by) * TAU), r * Math.sin((n / by) * TAU)));
const sharp = (points) => points.every(({ deep }) => deep > 0.1);
const spark = (g, colour, p, r) => { if (p.deep < 0.1) return; g.fillStyle = colour; g.beginPath(); g.arc(p.x, p.y, r, 0, TAU); g.fill(); };
const stroke = (g, colour, wide, points, dash = []) => { if (!sharp(points)) return; g.strokeStyle = colour; g.lineWidth = wide; g.setLineDash(dash); path(g, points); g.stroke(); g.setLineDash([]); };
// The regions one reaches, filled lightly, with a line round all of them together.
const reach = ({ g, seen, much, one, strong = 1 }) => {
  const tint = TINTS[one.key], his = new Set(one.links), edge = new Map(); if (!tint) return;
  for (const n of his) { const mid = middle(n), corners = REGION_CORNERS.map(({ x, y }) => ({ x: mid.x + x, y: mid.y + y })), all = corners.map(seen); if (!sharp(all)) continue; g.fillStyle = `rgba(${tint},${0.075 * much * strong})`; path(g, all); g.closePath(); g.fill();
    corners.forEach((a, k) => { const b = corners[(k + 1) % 6], key = `${Math.round((a.x + b.x) / 20)}:${Math.round((a.y + b.y) / 20)}`; if (edge.has(key)) edge.set(key, null); else edge.set(key, [seen(a), seen(b)]); }); }
  g.lineCap = "round"; for (const side of edge.values()) if (side) stroke(g, `rgba(${tint},${0.6 * much * strong})`, 1.5, side); g.lineCap = "butt";
};
// How each looks from far off, once it stands: ({ g, on(dx, dy): a spot beside it in light years → on the canvas, seen, at: itself, one, much, turn, wide: a region's width in pixels }).
const FAR = Object.freeze({
  lighthouse: (all) => {
    const { g, on, much, turn } = all, wide = REGION_WIDE * 1.45; reach({ ...all, strong: 0.6 }); if (!sharp(round(on, wide, 12))) return;
    for (const side of [0, Math.PI]) for (const [open, by] of [[0.2, 0.1], [0.12, 0.13], [0.05, 0.2]]) { const at = -turn * TAU + side; path(g, [on(0, 0), ...Array.from({ length: 9 }, (_, n) => { const a = at + (n / 4 - 1) * open; return on(wide * Math.cos(a), wide * Math.sin(a)); })]); g.closePath(); g.fillStyle = `rgba(255,236,190,${by * much})`; g.fill(); }
  },
  // A band of green and blue right round it.
  ring: ({ g, on, much, wide }) => { const ring = round(on, REGION_WIDE * 0.2, 36); if (!sharp(ring)) return; for (let n = 0; n < 36; n += 1) stroke(g, `rgba(${cast(n >> 1) > 0.45 ? "147,178,106" : "84,150,172"},${much})`, clamp(wide * 0.05, 2, 9), [ring[n], ring[n + 1]]); stroke(g, `rgba(232,238,241,${0.8 * much})`, 1, round(on, REGION_WIDE * 0.225, 36)); },
  // Fuel running to it from the six round it, and rings going down.
  well: (all) => { const { g, on, seen, much, turn, one, wide } = all; reach({ ...all, strong: 0.6 }); for (const r of [0.24, 0.16, 0.09]) stroke(g, `rgba(236,150,84,${0.9 * much})`, clamp(wide * 0.025, 1.2, 4), round(on, REGION_WIDE * r, 30)); const from = on(0, 0); for (const n of one.links) { if (n === one.n) continue; const to = seen(middle(n)); if (to.deep < 0.1) continue; for (let k = 0; k < 5; k += 1) { const t = 0.2 + 0.8 * ((k / 5 + turn * 3) % 1); spark(g, `rgba(255,196,130,${0.9 * much * Math.min(1, 6 * (1 - t))})`, { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t, deep: 1 }, clamp(wide * 0.018, 1, 2.6)); } } },
  // A line of light to the middle of each region round it, with a door at the end.
  bridge: ({ g, on, seen, much, turn, one, wide }) => { const from = on(0, 0); if (from.deep < 0.1) return; for (const n of one.links) { if (n === one.n) continue; const to = seen(middle(n)); if (to.deep < 0.1) continue; stroke(g, `rgba(127,223,227,${0.16 * much})`, 7, [from, to]); stroke(g, `rgba(127,223,227,${0.9 * much})`, 1.6, [from, to]); const r = clamp(wide * 0.07, 4, 13); g.strokeStyle = `rgba(200,240,242,${much})`; g.lineWidth = 1.8; g.beginPath(); g.ellipse(to.x, to.y, r * 0.55, r, 0, 0, TAU); g.stroke(); const t = (turn * 4 + cast(n)) % 1; spark(g, `rgba(255,250,235,${much})`, { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t, deep: 1 }, 1.9); } },
  // Plates in rows round it, as in a honeycomb.
  cage: (all) => { const { g, on, much, wide } = all; reach({ ...all, strong: 0.7 }); const step = REGION_WIDE * 0.085; for (let a = -3; a <= 3; a += 1) for (let b = -3; b <= 3; b += 1) { if (Math.abs(a + b) > 3 || (!a && !b)) continue; const p = on(step * 1.5 * a, step * Math.sqrt(3) * (b + a / 2)), r = clamp(wide * 0.043, 1.6, 9); if (p.deep < 0.1) continue; g.beginPath(); for (let k = 0; k < 6; k += 1) g.lineTo(p.x + r * Math.cos((k / 6) * TAU), p.y + r * 0.72 * Math.sin((k / 6) * TAU)); g.closePath(); g.fillStyle = `rgba(${(a + b) % 2 ? "150,108,48" : "196,146,66"},${0.95 * much})`; g.fill(); } },
  // Readers' lamps in rounds, like the floors of it.
  library: ({ g, on, much, turn, wide }) => { for (const [r, many, way] of [[0.09, 8, 1], [0.16, 14, -1], [0.23, 20, 1]]) for (let n = 0; n < many; n += 1) { const a = (n / many + turn * way * 0.5) * TAU; spark(g, `rgba(${["233,196,120", "214,120,92", "120,180,160"][n % 3]},${0.95 * much})`, on(REGION_WIDE * r * Math.cos(a), REGION_WIDE * r * Math.sin(a)), clamp(wide * 0.014, 1, 3)); } },
  // Ribs in a row, and a ship leaving them.
  yard: ({ g, on, much, turn, wide }) => { for (let n = -3; n <= 3; n += 1) stroke(g, `rgba(200,210,216,${much})`, clamp(wide * 0.016, 1.2, 3), [on(n * REGION_WIDE * 0.05, -REGION_WIDE * 0.09), on(n * REGION_WIDE * 0.05, REGION_WIDE * 0.09)]); for (const k of [-1, 1]) stroke(g, `rgba(200,210,216,${much})`, clamp(wide * 0.016, 1.2, 3), [on(-0.15 * REGION_WIDE, k * 0.09 * REGION_WIDE), on(0.15 * REGION_WIDE, k * 0.09 * REGION_WIDE)]); const t = turn, tip = on(REGION_WIDE * (0.1 + 0.5 * t), 0), tail = on(REGION_WIDE * Math.max(0, 0.5 * t - 0.12), 0), a = much * Math.min(1, 5 * (1 - t)); stroke(g, `rgba(255,226,170,${0.7 * a})`, 2, [tail, tip]); spark(g, `rgba(255,250,235,${a})`, tip, clamp(wide * 0.02, 1.6, 3.6)); },
  // Its region full of young stars.
  cradle: ({ g, seen, much, one, wide }) => { const mid = middle(one.n); for (let n = 0; n < 46; n += 1) { const a = n * 2.39996, d = REGION_WIDE * 0.46 * Math.sqrt((n + 0.5) / 46), p = seen({ x: mid.x + d * Math.cos(a), y: mid.y + d * Math.sin(a) }), r = clamp(wide * (0.007 + 0.013 * cast(n)), 0.8, 3.6), ink = cast(n + 9) > 0.6 ? "178,218,236" : "255,224,164"; spark(g, `rgba(${ink},${0.15 * much})`, p, r * 3.4); spark(g, `rgba(${ink},${0.95 * much})`, p, r); } },
  // Rings going out over all that hear it.
  voice: (all) => { const { g, on, much, turn } = all; reach({ ...all, strong: 0.6 }); for (let n = 0; n < 5; n += 1) { const t = (n / 5 + turn * 2) % 1; stroke(g, `rgba(205,222,232,${0.75 * much * (1 - t) * Math.min(1, t * 8)})`, 1.4, round(on, REGION_WIDE * 1.4 * t, 60)); } },
  // A lamp in every region it has led to, and the way there from the one before.
  lanterns: ({ g, on, seen, much, one, wide }) => { let last = on(0, 0); for (const n of [0, ...one.links]) { const p = n ? seen(middle(n)) : last; if (n) stroke(g, `rgba(255,190,96,${0.75 * much})`, 1.4, [last, p], [3, 5]); const r = clamp(wide * 0.022, 1.6, 4.4); spark(g, `rgba(255,190,96,${0.14 * much})`, p, r * 4); spark(g, `rgba(255,190,96,${0.25 * much})`, p, r * 2.2); spark(g, `rgba(255,240,206,${much})`, p, r); last = p; } },
  // A thin line to it from every region of his.
  house: ({ g, on, seen, much, turn, one, wide }) => { const to = on(0, 0); if (to.deep < 0.1) return; for (const n of one.links) { if (n === one.n) continue; const from = seen(middle(n)); if (from.deep < 0.1) continue; stroke(g, `rgba(240,205,139,${0.28 * much})`, 1, [from, to]); const t = (turn * 2 + cast(n)) % 1; spark(g, `rgba(255,243,210,${0.8 * much})`, { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t, deep: 1 }, 1.3); } const r = clamp(wide * 0.09, 6, 22); g.fillStyle = `rgba(233,184,92,${much})`; g.beginPath(); g.arc(to.x, to.y - r * 0.2, r * 0.5, Math.PI, TAU); g.fill(); g.fillRect(to.x - r, to.y - r * 0.2, r * 2, r * 0.36); g.fillRect(to.x - r * 0.05, to.y - r * 1.05, r * 0.1, r * 0.4); for (const k of [-0.9, 0.9]) g.fillRect(to.x + k * r - r * 0.09, to.y - r * 0.55, r * 0.18, r * 0.5); },
  // A ring of light round the whole heart of the galaxy, with points standing up from it.
  crown: ({ g, on, much, turn, wide }) => { const r = REGION_WIDE * 0.95, ring = round(on, r, 72); if (!sharp(ring)) return; for (const [thick, by] of [[14, 0.1], [7, 0.2], [2.6, 1]]) stroke(g, `rgba(255,224,150,${by * much})`, thick, ring); const h = clamp(wide * 0.34, 8, 90); for (let n = 0; n < 12; n += 1) { const a = (n / 12 + turn * 0.25) * TAU, l = on(r * Math.cos(a - 0.09), r * Math.sin(a - 0.09)), m = on(r * Math.cos(a), r * Math.sin(a)), e = on(r * Math.cos(a + 0.09), r * Math.sin(a + 0.09)); g.fillStyle = `rgba(255,224,150,${0.75 * much})`; path(g, [l, { x: m.x, y: m.y - h }, e]); g.closePath(); g.fill(); spark(g, `rgba(255,250,235,${much})`, { x: m.x, y: m.y - h, deep: 1 }, 1.8); } },
});
// (How far under the middle of its star the name of each of those round one stands, in sizes of the star; and each at least a line under the one before.)
const UNDER = Object.freeze({ ring: 1.5, well: 1.1, cage: 2.1, crown: 1.3 });
// (How large each of the others is beside its star: half for what is far wider than it is tall, and no more than leaves the worlds there to be seen.)
const SHARE = Object.freeze({ lighthouse: 0.75, voice: 0.72, library: 0.4, house: 0.36 });
// (And how far down its name is from its middle, in half heights, for those of another height.)
const FEET = Object.freeze({ yard: 0.68, lanterns: 0.4, bridge: 0.8, cradle: 0.95, voice: 1.16, library: 1.12 });
const nearAt = (l) => smooth(ln(0.75), ln(0.28), l) * smooth(ln(0.02), ln(0.05), l), standing = (one) => (one.status === "done" ? 1 : (one.paid || 0) / one.months);
// Where one that isn't round its star stands, the so manieth there: further out than the worlds that go round it, one after another. `by`: that spot on the canvas; `half`: half its height in pixels.
const besideOf = (key, spot, many, { view, seen, H }) => { const angle = 0.95 + many * 1.25, x = spot.x + REACH * 1.05 * Math.cos(angle), y = spot.y + REACH * 1.05 * Math.sin(angle), by = seen({ x, y }); return { x, y, by, half: clamp((0.019 / view.far) * by.k, 24, H * 0.22) * (SHARE[key] || 0.5) }; };
// The works at the star he is at, for sky.js to draw: [{ key, built, much, x, y, size (half its height, in light years; none for those round their star) }].
export const worksNear = (works, star, spot, lens) => { const much = nearAt(ln(lens.view.far)); let many = 0; if (much <= 0.003) return []; return works.filter(({ at, status }) => at === star && status !== "planned" && status !== "shown").map((one) => { const row = { key: one.key, built: standing(one), much }; if (UNDER[one.key]) return { ...row, x: spot.x, y: spot.y }; const { x, y, by, half } = besideOf(one.key, spot, many++, lens); return { ...row, x, y, size: (half / by.k) * lens.view.far }; }); };
// Drawn under the roads and the ships. `works`: worksDrawn's rows, and the planned one. Gives back what can be pressed: [{ x, y, r, star }].
export const drawWorks = (works, { g, view, seen, spotOf, H, inside, say, seconds, rest, sizes = {} }) => {
  const l = ln(view.far), near = nearAt(l), far = smooth(ln(900), ln(2600), l), between = smooth(ln(0.75), ln(1.6), l) * (1 - far), turn = seconds === null ? 0.06 : (seconds / TURN + 0.06) % 1, hits = [], beside = new Map();
  for (const [n, one] of works.entries()) {
    const spot = spotOf(one.at); if (!spot) continue; const plan = one.status === "planned", done = one.status === "done", at = seen(spot), built = standing(one);
    if (far > 0.02 && one.status === "shown") { reach({ g, seen, one, much: far * rest }); continue; }
    if (far > 0.02 && plan) reach({ g, seen, one, much: far * rest, strong: 1.3 });
    if (far > 0.02 && (done || plan)) FAR[one.key]?.({ g, one, seen, on: (dx, dy) => seen({ x: spot.x + dx, y: spot.y + dy }), much: far * rest * (plan ? 0.8 : 1), turn: plan ? 0.06 : turn, wide: (REGION_WIDE / view.far) * at.k });
    if (plan || one.status === "shown") continue;
    if (far > 0.02 && inside(at)) { g.fillStyle = `rgba(${done ? "255,243,210" : GOLD},${far * rest})`; g.beginPath(); g.arc(at.x, at.y, done ? 3 : 2.2, 0, TAU); g.fill(); if (view.far < 60000) say(one.name, at.x, at.y - 13, { colour: "#f0cd8b", size: 13, alpha: far * rest }); hits.push({ x: at.x, y: at.y, r: 12, star: one.at }); }
    if (between > 0.02 && inside(at)) say(one.name, at.x, at.y - 20 - n * 0.01, { colour: "#f0cd8b", size: 13, alpha: between * rest });
    if (near <= 0.02) continue;
    // Round its star; or beside it, further out than the worlds that go round it, one after another.
    const says = done ? one.name : `${one.name}, ${Math.round(built * 100)}% built`, around = Boolean(UNDER[one.key]);
    if (around) { const r = Math.max(3, ((sizes[one.key] || sizes.star || STAR) / view.far) * at.k), under = Math.max(at.y + r * UNDER[one.key] + 13, (beside.get(`${one.at}:r`) ?? -Infinity) + 17); if (inside(at)) say(says, at.x, under, { colour: "#f0cd8b", bold: 700, size: 13, alpha: near * rest, must: true }); beside.set(`${one.at}:r`, under); continue; }
    const many = beside.get(one.at) || 0, { by, half: size } = besideOf(one.key, spot, many, { view, seen, H }); beside.set(one.at, many + 1);
    if (inside(by, size * 5)) say(says, by.x, by.y + size * (FEET[one.key] || 1.05) + 14, { colour: "#f0cd8b", bold: 700, size: 13, alpha: near * rest });
  }
  return hits;
};
