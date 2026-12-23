/*! Open Historia — the counters of a war © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "style 2 does look good" (HazePURPLEx, 2026-12-23 14:25, of docs/integration/units/styles.webp): each part of an army is a small dark
// tag, its badge on its side's colour, how many there are and how worn they are. Close up it opens into a card with its name and what it
// is doing. No little men: "the icons atm look very childish". What the units are is armyUnits.js; who is there and when, warScene.js.
import { along, further, longOf } from "./battle.js";
import { formationsIn, stands, together } from "./inShape.js";
import { shortly } from "./armyUnits.js";
import { mix } from "./paint.js";
import { UNIT_ICONS } from "./unitIcons.js";

const FONT = "Figtree, system-ui, sans-serif", INK = "#0b0f13", DARK = "#12181e", HIS_EDGE = "#f4f1e6", WORN = 60, SPENT = 30;
export const TAG = [72, 28], CARD = [172, 58];
const paths = new Map();
const pathOf = (key) => { if (!paths.has(key)) paths.set(key, new Path2D(UNIT_ICONS[key] || UNIT_ICONS.infantry)); return paths.get(key); };
export const icon = (g, key, x, y, size, face) => { g.save(); g.translate(x, y); g.scale((face * size) / 512, size / 512); g.translate(-256, -256); g.fillStyle = "#fff"; g.fill(pathOf(key)); g.restore(); };

// --- Drawing one ------------------------------------------------------------------------------------------------------------------
// The tag or the card itself: a dark plate, the badge's end of it in the side's colour, and his own with a white edge.
export const plate = (g, x, y, w, h, s, { colour, his, many = 0 }, badge, round) => {
  const box = (down, grow) => { g.beginPath(); g.roundRect(x - w / 2 - grow, y - h / 2 - grow + down, w + grow * 2, h + grow * 2, round * s); };
  g.fillStyle = "rgba(5,8,10,.35)"; box(2.5 * s, s); g.fill();
  // (A formation, all of it in one: others behind it.)
  for (let at = Math.min(2, many - 1); at > 0; at -= 1) { g.save(); g.translate(at * 3.4 * s, at * -3.4 * s); g.fillStyle = DARK; box(0, 0); g.fill(); g.lineWidth = 1.4 * s; g.strokeStyle = HIS_EDGE; g.stroke(); g.restore(); }
  g.fillStyle = DARK; box(0, 0); g.fill();
  g.save(); box(0, 0); g.clip(); g.fillStyle = mix(colour, INK, his ? 0.12 : 0.22); g.fillRect(x - w / 2, y - h / 2, badge * s, h); g.restore();
  g.lineWidth = 1.4 * s; g.strokeStyle = his ? HIS_EDGE : mix(colour, "#ffffff", 0.18); box(0, 0); g.stroke();
};
const bar = (g, x, y, w, h, condition) => {
  g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(x, y, w, h);
  g.fillStyle = condition > WORN ? "#e9ecef" : condition > SPENT ? "#ffc04a" : "#ff7b6b"; g.fillRect(x, y, (w * Math.max(0, Math.min(100, condition))) / 100, h);
};
export const tag = (g, x, y, s, unit) => {
  const w = TAG[0] * s, h = TAG[1] * s, left = x - w / 2;
  plate(g, x, y, w, h, s, unit, 27, 8);
  icon(g, unit.icon, left + 13.5 * s, y, 19 * s, unit.face);
  g.textAlign = "left"; g.textBaseline = "middle"; g.fillStyle = "#f3f1ea"; g.font = `700 ${12.5 * s}px ${FONT}`; g.fillText(shortly(unit.count), left + 33 * s, y - 2.5 * s);
  bar(g, left + 33 * s, y + 7 * s, 26 * s, 2.4 * s, unit.condition);
};
// (His to a man; anybody else's as they would be reckoned.)
const countOf = ({ count, his }) => Math.round(his || count < 1000 ? count : Number(count.toPrecision(3)));
export const card = (g, x, y, s, unit) => {
  const w = CARD[0] * s, h = CARD[1] * s, left = x - w / 2, top = y - h / 2;
  plate(g, x, y, w, h, s, unit, 54, 9);
  icon(g, unit.icon, left + 27 * s, y, 37 * s, unit.face);
  g.textAlign = "left"; g.textBaseline = "middle";
  g.fillStyle = "#f6f4ed"; g.font = `800 ${13 * s}px ${FONT}`; g.fillText(unit.name, left + 63 * s, top + 14 * s, 102 * s);
  g.fillStyle = "#b9c1c8"; g.font = `600 ${11 * s}px ${FONT}`; g.fillText(`${countOf(unit).toLocaleString("en-GB")} · ${unit.does}`, left + 63 * s, top + 30 * s, 102 * s);
  bar(g, left + 63 * s, top + 42 * s, 98 * s, 5 * s, unit.condition);
};

// --- Where each belongs --------------------------------------------------------------------------------------------------------------
const GAP = 6, RINGS = 15, STEP = 12, TURNS = 16, PARTS = [0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8, 0.1, 0.9];
// How many a side there is room for along lines `long` px in all: abreast, and as many again behind them. However short the line, one for
// each part an army has.
export const roomFor = (long, [w, h]) => Math.max(5, Math.min(9, Math.ceil((long / ((w + h) / 2 + GAP)) * 2.2)));
// Every unit at the nearest place to its part of the line that is on its own side's ground, on no other and off the names of places.
// `units`: both sides'. `lines`, `heads`: the front lines and the side going forward on each. `whose(x, y)`: 0, 1, -1 for the sea and -2
// for somebody else's land. `was(id)`: where one stood, on the screen. → [{ ...unit, x, y, face }], on the screen.
export const placed = (units, { lines, heads, X, Y, k, box: [w, h], whose, names = [], was = () => null }) => {
  const longs = lines.map((line) => longOf(line) * k), whole = longs.reduce((sum, long) => sum + long, 0), done = [];
  if (!(whole > 0)) return done;
  const spots = [];
  // A formation of his goes to one part of the front, where there is ground for it, the nearest to where it was, and stands there in its
  // shape. Where nowhere has room, all of it is one counter among the others.
  const inOne = new Set(), taken = [], loose = [];
  for (const [, mine] of formationsIn(units.filter((one) => !one.many))) {
    for (const one of mine) inOne.add(one);
    const { side, formation: { shape } } = mine[0], from = mine.map((one) => was(one.id)).filter(Boolean), had = from.length ? { x: from.reduce((sum, one) => sum + one.x, 0) / from.length, y: from.reduce((sum, one) => sum + one.y, 0) / from.length } : null;
    const row = stands(shape, mine), bends = shape !== "spearhead" && shape !== "pincer", pitch = (a, b) => Math.min((w + GAP) / Math.max(0.01, Math.abs(a)), (h + GAP) / Math.max(0.01, Math.abs(b)));
    const standing = (line, on, at) => {
      const ahead = heads[on] === side ? 1 : -1, toward = ({ dx, dy }) => [dx * ahead, dy * ahead], middle = further(line, at, 0), [ax, ay] = toward(middle);
      return row.map(({ unit, t, n, row: behind }) => {
        const here = bends ? further(line, at, (t * pitch(-ay, ax)) / k) : null, [nx, ny] = here ? toward(here) : [ax, ay], off = (Math.abs(nx) * w + Math.abs(ny) * h) / 2 + 16 + n * Math.min(pitch(nx, ny), (h + GAP) * 1.4) + behind * pitch(nx, ny);
        return [{ ...unit, t, n: n + behind, row: behind, nx, ny }, { x: (here ? X(here.x) : X(middle.x) - ay * t * pitch(-ay, ax)) - nx * off, y: (here ? Y(here.y) : Y(middle.y) + ax * t * pitch(-ay, ax)) - ny * off, nx, ny, face: nx >= 0 ? 1 : -1 }];
      });
    };
    let best = null, least = Infinity;
    lines.forEach((line, on) => { if (line.length) for (const at of PARTS) {
      const there = standing(line, on, at), out = there.filter(([, one]) => whose(one.x, one.y) !== side).length, crowd = there.filter(([, one], a) => there.some(([, two], b) => b < a && Math.abs(one.x - two.x) < w && Math.abs(one.y - two.y) < h)).length, x = there.reduce((sum, [, one]) => sum + one.x, 0) / there.length, y = there.reduce((sum, [, one]) => sum + one.y, 0) / there.length;
      const cost = (out + crowd) * 90 + (had ? Math.min(260, Math.hypot(had.x - x, had.y - y)) : (1 - longs[on] / Math.max(...longs)) * 60) + (heads[on] === side ? 0 : 40) + Math.abs(at - 0.5) * 30 + taken.reduce((sum, two) => sum + Math.max(0, w * 3 - Math.hypot(two.x - x, two.y - y)), 0);
      if (cost < least) { least = cost; best = { there, x, y, out: out + crowd }; }
    } });
    if (best && best.out <= (had ? 0.5 : 0.4) * (bends ? 0.6 : 1) * row.length) { taken.push(best); spots.push(...best.there); } else loose.push(...together(mine));
  }
  units = [...units.filter((one) => !inOne.has(one)), ...loose];
  for (const back of [false, true]) for (const side of [0, 1]) {
    const row = units.filter((one) => one.side === side && Boolean(one.back) === back);
    // (Somebody at every part of the front while there is anybody left, and the rest where it is longest.)
    const counts = longs.map(() => 0);
    for (let n = 0; n < row.length; n += 1) { let to = 0; for (let at = 1; at < longs.length; at += 1) if (longs[at] / (counts[at] + 0.5) > longs[to] / (counts[to] + 0.5)) to = at; counts[to] += 1; }
    const places = lines.flatMap((line, at) => along(line, counts[at]).map(({ x, y, dx, dy }) => {
      const ahead = heads[at] === side ? 1 : -1, nx = dx * ahead, ny = dy * ahead, deep = Math.abs(nx) * w + Math.abs(ny) * h, off = deep / 2 + 9 + (back ? deep + GAP : 0);
      return { x: X(x) - nx * off, y: Y(y) - ny * off, nx, ny, face: nx >= 0 ? 1 : -1 };
    }));
    // Whoever is nearest a place has it, so that from one day to the next the same ones stand beside each other.
    const pairs = row.flatMap((unit, n) => places.map((place, at) => { const from = was(unit.id); return [from ? Math.hypot(from.x - place.x, from.y - place.y) : 1e5 + Math.abs(n - at), unit, place]; })).sort((a, b) => a[0] - b[0]), gone = new Set();
    for (const [, unit, place] of pairs) if (!gone.has(unit) && !gone.has(place)) { gone.add(unit); gone.add(place); spots.push([unit, place]); }
  }
  const clear = (x, y) => done.every((one) => Math.abs(one.x - x) >= w + GAP || Math.abs(one.y - y) >= h + GAP);
  const corners = [[-0.4, -0.35], [0.4, -0.35], [-0.4, 0.35], [0.4, 0.35]], over = (side, at) => (at === side ? 0 : at === -1 ? 4 : at === -2 ? 14 : 30);
  for (const [unit, place] of spots) {
    const from = was(unit.id);
    let best = null, least = Infinity;
    for (let ring = 0; ring < RINGS && ring * STEP < least; ring += 1) for (let turn = 0; turn < (ring ? TURNS : 1); turn += 1) {
      const a = (turn / TURNS) * 6.2832, dx = Math.cos(a) * ring * STEP, dy = Math.sin(a) * ring * STEP, x = place.x + dx, y = place.y + dy, there = whose(x, y);
      if ((there !== unit.side && there !== -1) || !clear(x, y)) continue;
      const cost = ring * STEP + Math.max(0, dx * place.nx + dy * place.ny) * 0.6 + over(unit.side, there) + corners.reduce((sum, [cx, cy]) => sum + over(unit.side, whose(x + cx * w, y + cy * h)), 0)
        + names.reduce((sum, name) => sum + (Math.abs(name.x - x) < w / 2 + name.half && Math.abs(name.y - y) < (h + name.size) / 2 ? 26 : 0), 0) + (from ? Math.min(40, Math.hypot(from.x - x, from.y - y) * 0.25) : 0);
      if (cost < least) { least = cost; best = { x, y }; }
    }
    if (best || unit.his) { done.push({ ...unit, ...(best || { x: place.x, y: place.y }), face: place.face }); continue; }
    // No room for it anywhere: its soldiers go with the nearest of its own army that has some.
    const with_ = done.filter((one) => one.side === unit.side && !one.his).sort((a, b) => (b.who === unit.who) - (a.who === unit.who) || Math.hypot(a.x - place.x, a.y - place.y) - Math.hypot(b.x - place.x, b.y - place.y))[0];
    if (with_) with_.count += unit.count; else done.push({ ...unit, x: place.x, y: place.y, face: place.face });
  }
  return done;
};
// Those near where they are going keep off each other on the way; one with far to go passes by the rest.
export const apart = (units, [w, h]) => {
  for (let turn = 0; turn < 8; turn += 1) for (let a = 0; a < units.length; a += 1) for (let b = a + 1; b < units.length; b += 1) {
    const p = units[a], q = units[b], ox = w + 2 - Math.abs(p.x - q.x), oy = h + 2 - Math.abs(p.y - q.y);
    if (ox <= 0 || oy <= 0 || p.goes || q.goes) continue;
    if (ox < oy) { const by = (ox / 2) * (p.x < q.x ? -1 : 1); p.x += by; q.x -= by; } else { const by = (oy / 2) * (p.y < q.y ? -1 : 1); p.y += by; q.y -= by; }
  }
  return units;
};

// --- The way they have come, and the fighting ----------------------------------------------------------------------------------------
// One clean arrow, with chevrons going along it. `points`: on the screen.
export const way = (g, points, colour, wide, now) => {
  const at = (t) => { const f = Math.min(points.length - 1.001, t * (points.length - 1)), n = Math.floor(f), u = f - n, [x, y] = points[n], [a, b] = points[n + 1]; return [x + (a - x) * u, y + (b - y) * u, Math.atan2(b - y, a - x)]; };
  const long = points.reduce((sum, [x, y], n) => (n ? sum + Math.hypot(x - points[n - 1][0], y - points[n - 1][1]) : 0), 0), head = Math.min(0.4, (wide * 2.6) / long), left = [], right = [];
  for (let n = 0; n <= 16; n += 1) { const [x, y, a] = at((n / 16) * (1 - head)), half = wide * (0.35 + 0.45 * (n / 16)); left.push([x - Math.sin(a) * half, y + Math.cos(a) * half]); right.push([x + Math.sin(a) * half, y - Math.cos(a) * half]); }
  const [hx, hy, ha] = at(1 - head), [tx, ty] = at(1), broad = wide * 1.55, ring = [...left, [hx - Math.sin(ha) * broad, hy + Math.cos(ha) * broad], [tx, ty], [hx + Math.sin(ha) * broad, hy - Math.cos(ha) * broad], ...right.reverse()];
  const trace = () => { g.beginPath(); ring.forEach(([x, y], n) => g[n ? "lineTo" : "moveTo"](x, y)); g.closePath(); };
  g.save(); g.lineJoin = "round"; trace(); g.lineWidth = 3; g.strokeStyle = "rgba(11,15,19,.75)"; g.stroke(); g.fillStyle = colour; g.fill(); trace(); g.clip();
  g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = Math.max(1.4, wide * 0.24); g.lineJoin = "miter";
  for (let d = (now * 26) % 26; d < long; d += 26) { const [x, y, a] = at(d / long); g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(-wide * 0.5, -wide * 0.55); g.lineTo(0, 0); g.lineTo(-wide * 0.5, wide * 0.55); g.stroke(); g.restore(); }
  g.restore();
};
// Thin tracers across the line, and a ring where one lands. No smoke: { fire(g, lines, …), any() }.
const FLIES = 0.3, RINGS_OUT = 0.45;
export const createFire = () => {
  let shots = [];
  return {
    any: () => shots.length > 0,
    stop: () => { shots = []; },
    fire: (g, lines, { X, Y, k, now, dt, s, busy = false }) => {
      const some = lines.filter((line) => line.length), long = some.reduce((sum, line) => sum + longOf(line) * k, 0);
      if (some.length && shots.length < 60 && Math.random() < dt * Math.min(24, long / 14) * (busy ? 1.6 : 1)) {
        const line = some[Math.floor(Math.random() * some.length)], at = line[Math.floor(Math.random() * line.length)];
        shots.push({ ...at, way: Math.random() < 0.5 ? 1 : -1, at: now, far: 16 + Math.random() * 16, off: (Math.random() - 0.5) * 14 });
      }
      shots = shots.filter((one) => now - one.at < FLIES + RINGS_OUT);
      g.save(); g.lineCap = "round";
      for (const one of shots) {
        const x = X(one.x) - one.dy * one.off, y = Y(one.y) + one.dx * one.off, dx = one.dx * one.way, dy = one.dy * one.way, t = (now - one.at) / FLIES;
        if (t < 1) { const a = -one.far + t * one.far * 2, b = a + 7; g.globalAlpha = 1; g.strokeStyle = "#fff3cf"; g.lineWidth = 1.5 * s; g.beginPath(); g.moveTo(x + dx * a * s, y + dy * a * s); g.lineTo(x + dx * b * s, y + dy * b * s); g.stroke(); continue; }
        const u = (now - one.at - FLIES) / RINGS_OUT, ex = x + dx * one.far * s, ey = y + dy * one.far * s;
        g.globalAlpha = 1 - u; g.strokeStyle = "#ffe2b0"; g.lineWidth = 1.4 * s; g.beginPath(); g.arc(ex, ey, (2 + u * 8) * s, 0, 6.3); g.stroke();
        if (u < 0.35) { g.fillStyle = "#fff"; g.beginPath(); g.arc(ex, ey, 2.4 * s, 0, 6.3); g.fill(); }
      }
      g.restore();
    },
  };
};
