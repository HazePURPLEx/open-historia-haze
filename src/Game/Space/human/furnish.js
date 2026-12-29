/*! Open Historia — what makes a street of people's look lived in: doors, signs, pipes, and the things that stand about © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// walk/city.js builds the houses; this hangs on them and sets before them what people need. `furnish(city, trees)` gives { parts, things, lamps, meets }: `parts` as makeCity's (with `fine`: only within so many metres of him), drawn in the same material and in the way like all else;
// `lamps` are those over the doors, as talk/night.js takes them, and `things`: [{ at, x, z, rows }], a list for each plot of what comes out of files (things.js draws it). `meets`: where people stand of themselves, by a door, a rover or a screen, each a list of { x, z, turn } for one or two (talk/spots.js). Everything goes by `hash`, so a street is the same each time. Nothing here is in a save, and nothing can be used. Metres.
import { twoCases } from "./cargo.js";
import { hash } from "../ground/land.js";
import { ACROSS, FLOOR, GROUND_FLOOR, plotMiddle } from "../walk/plan.js";
import { builder, circle, KIND, rounded } from "../walk/shapes.js";
import { airPipes, arrivals, growing, suits, tray } from "./abroad.js";
import { dressPad } from "./pad.js";
import { dressQuarter, FINE, WORKING } from "./quarters.js";
import { SUITS, VEHICLES } from "./things.js";
import { claysOf } from "./tones.js";

const { panel, metal, paint, lamp, tinted, sign } = KIND, DARK = "#1c2229", STEEL = "#8b9096", WHITE = "#e8eaec", ORANGE = "#e8772e", BLUE = "#5cb3f2", WARM = "#ffdca8", BAY = 3.1;
// How humans build off Earth: walls cast from the ground of the place, and on them what came by ship, white and grey plates with orange marks and thin blue lines of light. Only what grows is green. No wood.
// How long and wide the closed rover is (vehicles.js), and so how much room it wants.
const ROVER = Object.freeze({ long: 5.4, wide: 2.5 });
const COATS = [ORANGE, WHITE, ORANGE, "#5b6166"];

/** The straight walls of a low house as walk/city.js draws them: [{ a, way: [x, z] along it, out: [x, z], long, from }]; `from`: how far round the house it begins, which its windows go by. */
export const wallsOf = (h) => {
  const clay = h.look < 2, line = rounded(h.x, h.z, h.w, h.d, clay ? 2.4 : 0.35), rows = []; let u = 0;
  line.forEach(([ax, az], n) => { const [bx, bz] = line[(n + 1) % line.length], long = Math.hypot(bx - ax, bz - az); if (long > 2.5) { const way = [(bx - ax) / long, (bz - az) / long]; rows.push({ a: [ax, az], way, out: [way[1], -way[0]], long, from: u }); } u += long; }); return rows;
};
/** Its windows on one wall: the middle of each whole one, in metres from where the wall begins. `clear`: how far from its ends. */
export const baysOn = ({ from, long }, clear = 1.42) => { const out = []; for (let k = Math.floor(from / BAY); k * BAY < from + long; k += 1) { const u = (k + 0.5) * BAY - from; if (u > clear && u < long - clear) out.push(u); } return out; };

export const onWall = (b, { a, way, out }) => {
  const turn = Math.atan2(way[1], way[0]), P = (u, y, o) => [a[0] + way[0] * u + out[0] * o, y, a[1] + way[1] * u + out[1] * o];
  const advertAt = (u, o, w, y0, y1) => [[P(u - w, y0, o), P(u + w, y0, o), P(u + w, y1, o), P(u - w, y1, o)]];
  return { P, turn, advertAt, face: Math.atan2(out[0], out[1]), box: (u, o, w, d, y0, y1, kind, hex, more = {}) => { const p = P(u, 0, o); b.box(p[0], p[2], w, d, y0, y1, kind, hex, { turn, ...more }); }, bar: (p, q, r, kind, hex, more) => b.bar(P(...p), P(...q), r, kind, hex, more) };
};

// A door in its frame, with a roof, a lamp under it, a panel to ring at and a mat. It covers one window of the ground floor.
export const door = (on, u, coat, luck) => {
  const { box, bar } = on, hex = luck > 0.5 ? WHITE : "#6c7276";
  for (const q of [-1, 1]) box(u + q * 1.16, 0.10, 0.22, 0.10, 0, 3.66, panel, hex, { luck }); box(u, 0.10, 1.38, 0.10, 2.96, 3.66, panel, hex, { luck }); box(u, 0.02, 0.94, 0.02, 0, 2.96, paint, DARK);
  for (const q of [-1, 1]) { box(u + q * 0.465, 0.055, 0.455, 0.025, 0.05, 2.42, panel, coat, { luck: luck * 0.7 }); box(u + q * 0.30, 0.088, 0.075, 0.008, 0.95, 2.2, tinted, "#50636d"); bar([u + q * 0.10, 0.92, 0.14], [u + q * 0.10, 1.42, 0.14], 0.016, metal, STEEL, { sides: 8 }); for (const y of [0.98, 1.36]) bar([u + q * 0.10, y, 0.08], [u + q * 0.10, y, 0.14], 0.010, metal, STEEL); box(u + q * 0.465, 0.086, 0.42, 0.006, 0.08, 0.34, metal, STEEL); }
  box(u, 0.055, 0.92, 0.02, 2.48, 2.9, tinted, "#50636d"); box(u, 0.075, 0.94, 0.03, 2.42, 2.48, metal, DARK);
  box(u, 0.74, 1.62, 0.74, 3.02, 3.13, panel, hex, { luck }); box(u, 1.47, 1.64, 0.02, 2.99, 3.16, paint, coat); box(u, 0.60, 1.05, 0.045, 2.995, 3.02, lamp, WARM); for (const q of [-1.4, 1.4]) bar([u + q, 3.62, 0.16], [u + q, 3.12, 1.30], 0.022, metal, DARK);
  box(u + 1.16, 0.215, 0.075, 0.015, 1.28, 1.60, paint, DARK); box(u + 1.16, 0.232, 0.055, 0.003, 1.43, 1.57, sign, BLUE); box(u, 0.72, 0.85, 0.42, 0, 0.022, paint, "#34302c"); for (const q of [-1, 1]) box(u + q * 1.16, 0.206, 0.015, 0.006, 0.25, 2.9, sign, BLUE);
};
// The way into a shop: two glass doors in a dark frame. The window behind them stays.
const shopDoor = (on, u, coat) => {
  const { box, bar } = on; for (const q of [-1, 0, 1]) box(u + q * 1.0, 0.05, q ? 0.055 : 0.03, 0.05, 0.02, 2.66, metal, DARK); box(u, 0.05, 1.05, 0.05, 2.6, 2.74, metal, DARK); box(u, 0.05, 1.05, 0.045, 0.02, 0.30, metal, "#4a4f54"); box(u, 0.10, 0.62, 0.012, 2.80, 3.16, paint, coat);
  for (const q of [-1, 1]) { bar([u + q * 0.12, 0.8, 0.14], [u + q * 0.12, 1.7, 0.14], 0.018, metal, STEEL, { sides: 8 }); for (const y of [0.88, 1.62]) bar([u + q * 0.12, y, 0.08], [u + q * 0.12, y, 0.14], 0.010, metal, STEEL); } box(u, 0.72, 1.0, 0.5, 0, 0.022, paint, "#34302c");
};
// A lit picture on an arm, and a flat one on the wall.
const hanging = (on, u, y, picture, hex) => { on.bar([u, y + 1.02, 0.05], [u, y + 1.02, 0.95], 0.022, metal, DARK, { sides: 8 }); for (const o of [0.32, 0.82]) on.bar([u, y + 1.02, o], [u, y + 0.92, o], 0.008, metal, DARK); on.box(u, 0.57, 0.045, 0.40, y, y + 0.92, paint, DARK); const { P } = on; return [[P(u - 0.05, y + 0.05, 0.94), P(u - 0.05, y + 0.05, 0.20), P(u - 0.05, y + 0.87, 0.20), P(u - 0.05, y + 0.87, 0.94)], [P(u + 0.05, y + 0.05, 0.20), P(u + 0.05, y + 0.05, 0.94), P(u + 0.05, y + 0.87, 0.94), P(u + 0.05, y + 0.87, 0.20)]].map((four) => [four, picture, hex]); };

const dress = (b, h, front, rows, room, trees, lamps, meets) => {
  const clay = h.look < 2, own = (n) => hash(Math.round(h.x), Math.round(h.z), n), coat = COATS[Math.floor(own(1) * COATS.length)], glass = (h.luck * 7.7) % 1 > 0.5, half = glass ? 1.2 : 0.83, base = glass ? 0.32 : 0.85, trim = clay ? "#8e9296" : "#6e757d", walls = wallsOf(h);
  const best = walls.reduce((far, one, n) => (one.long > walls[far].long ? n : far), 0);
  walls.forEach((wall, w) => {
    const on = onWall(b, wall), { box, bar, P, face } = on, bays = baysOn(wall), pick = (n) => hash(n, Math.round(h.x + w * 7), Math.round(h.z)), seams = [...bays.map((u) => u - BAY / 2), ...(bays.length ? [bays.at(-1) + BAY / 2] : [])].filter((u) => u > 0.25 && u < wall.long - 0.25), set = (name, u, o, more = {}) => { const [x, y, z] = P(u, more.y || 0, o); if (more.y || room(x, z, h, more.r ?? 0.5)) { rows.push({ set: "street", name, at: [x, y, z], turn: face, ...more }); } };
    if (!bays.length) return; const main = w === best || w === (best + 2) % walls.length, at = bays[Math.floor(pick(1) * bays.length)], extra = main && !front && pick(20) < 0.6 ? baysOn(wall, 1.5).filter((u) => Math.abs(Math.abs(u - at) - BAY) < 0.1)[0] : undefined; // (`extra`: the window beside the door that suits or a growing wall stand before.)
    // The foot of the wall, but for the door.
    if (!front) { const gap = main ? at : -9; for (const [from, to] of [[0, gap - 1.4], [Math.max(0, gap + 1.4), wall.long]]) if (to - from > 0.3) box((from + to) / 2, 0.02, (to - from) / 2, 0.045, 0, 0.42, paint, "#4d4a46"); }
    // Sills under the windows, a frame round some, and shades that can be let down.
    for (const [n, u] of baysOn(wall, half - 0.35).entries()) { // (One that goes a little way round the corner has its frame up to there.)
      const low = Math.max(0, u - half), end = Math.min(wall.long, u + half), mid = (low + end) / 2, reach = (end - low) / 2;
      if (!front && !(main && u === at) && u !== extra) { box(mid, 0.06, reach + 0.10, 0.09, 0.97, 1.05, metal, trim); for (const q of [-1, 1]) box(mid + q * (reach + 0.045), 0.02, 0.045, 0.035, 1.05, 3.5, metal, DARK); box(mid, 0.02, reach + 0.09, 0.035, 3.5, 3.59, metal, DARK); }
      for (let f = 1; f < h.floors; f += 1) { const y = GROUND_FLOOR + (f - 1) * FLOOR, r = hash(f * 13 + n, w, Math.round(h.x)); box(mid, 0.05, reach + 0.08, 0.08, y + base - 0.07, y + base, metal, trim); if (r > 0.62) { box(mid, 0.16, reach + 0.10, 0.15, y + 2.92, y + 3.06, metal, DARK); if (r > 0.80) for (let k = 0; k < 7; k += 1) box(mid, 0.20, reach, 0.035, y + 2.80 - k * 0.12, y + 2.815 - k * 0.12, metal, r > 0.9 ? coat : "#a9a59d"); } }
    }
    if (main && !front) { door(on, at, coat, own(3)); const [x, y, z] = P(at, 2.75, 1.15); lamps.push({ x, y, z, tint: WARM, power: 13, reach: 8, pool: 3.4, bright: 0.13 }); const q = extra < at ? 1 : -1, [mx, , mz] = P(at + q * 1.75, 0, 1.45); meets.push([{ x: mx, z: mz, turn: face + q * 0.35 }]); }
    if (extra !== undefined) { const { advert, light, hung = [] } = pick(21) < 0.55 ? suits(on, b, extra, ORANGE, pick(22)) : growing(on, b, extra, pick(22), (x, y, z, r) => trees.push({ x, y, z, r, bush: true, hue: leafOf(x, z) })); if (advert) b.advert(advert, 1, BLUE); rows.push(...hung.map((one) => ({ set: SUITS, name: "suit", ...one }))); lamps.push({ x: light[0], y: light[1], z: light[2], tint: "#cfe6f2", power: 9, reach: 7, pool: 2.8, bright: 0.10 }); } if (front && main) shopDoor(on, Math.min(wall.long - 1.4, Math.max(1.4, at)), coat);
    // A pipe down the wall, and cables in a tray over the ground floor, with a box where they part.
    const down = seams[Math.floor(pick(2) * seams.length)]; if (down !== undefined) { bar([down, front ? GROUND_FLOOR : 0.25, 0.11], [down, h.high + 0.9, 0.11], 0.055, metal, trim, { sides: 10 }); for (let y = 2; y < h.high; y += 1.9) if (!front || y > GROUND_FLOOR) box(down, 0.06, 0.08, 0.06, y, y + 0.05, metal, DARK); if (!front) bar([down, 0.27, 0.11], [down, 0.06, 0.26], 0.06, metal, trim, { sides: 10 }); }
    if (!front) { const u = seams.find((v) => v !== down && (!main || Math.abs(v - at) > 1.2) && pick(v * 3 + 23) < 0.5); if (u !== undefined) airPipes(on, b, u, h.high, pick(24)); }
    const high = 3.94; if (!front) { box(wall.long / 2, 0.09, wall.long / 2 - 0.12, 0.075, high, high + 0.045, metal, "#5b6064"); for (const [k, r] of [[0.045, 0.02], [0.09, 0.026], [0.135, 0.017]]) bar([0.15, high + 0.045 + r, k], [wall.long - 0.15, high + 0.045 + r, k], r, paint, k > 0.1 ? ORANGE : DARK); const from = seams.find((u) => u !== down); if (from !== undefined) { box(from, 0.09, 0.17, 0.09, 3.25, 3.72, panel, "#a7a59e"); box(from, 0.185, 0.02, 0.006, 3.56, 3.60, sign, "#7ddc6a"); for (const q of [-0.07, 0, 0.07]) bar([from + q, 3.72, 0.08], [from + q, high, 0.08], 0.014, paint, DARK); } }
    // A lamp on the wall beside the door.
    if (main && !front) for (const u of seams.filter((v) => Math.abs(v - at) < BAY).slice(0, 2)) { box(u, 0.06, 0.07, 0.06, 2.42, 2.78, metal, DARK); box(u, 0.13, 0.045, 0.012, 2.46, 2.74, lamp, WARM); }
    // A sign, on the narrower walls that face the street.
    if (front ? main : main && pick(4) > 0.45) for (const one of hanging(on, front ? Math.min(wall.long - 0.5, Math.max(0.5, at + 2.6)) : seams.find((u) => u > at) ?? seams[0], front ? 4.72 : 2.05, Math.floor(pick(5) * 5), [BLUE, "#ffb45c", "#cfe6f2"][Math.floor(pick(6) * 3)])) b.advert(...one);
    // What stands before the wall and hangs on it, out of files.
    if (h.floors > 2 && seams.length > 1) { const u = bays[(Math.floor(pick(7) * bays.length) + 1) % bays.length], f = 1 + Math.floor(pick(8) * (h.floors - 1)); if (pick(9) > 0.55) set("aircon", u, 0.40, { y: GROUND_FLOOR + (f - 1) * FLOOR + (glass ? -0.62 : -0.35), scale: 0.62 }); }
    if (main && !front) for (const q of [-2, 2]) if (!(Math.abs(extra - at - q) < 1.5) && (q < 0 || pick(10) > 0.4)) { const [x, , z] = P(at + q, 0, 0.42); if (!room(x, z, h, 0.45)) continue; tray(on, at + q, 0.42, pick(q + 40)); for (const k of [-0.30, 0.02, 0.32]) { const spot = P(at + q + k, 0, 0.42); trees.push({ x: spot[0], y: 0.42 + 0.05 * pick(k * 90 + q), z: spot[2], r: 0.23 + 0.12 * pick(q * 9 + k * 50), bush: true, hue: leafOf(spot[0], spot[2]) }); } }
    if (seams.length > 2) { const far = seams.filter((u) => (!main || Math.abs(u - at) > 2.6) && !(Math.abs(u - extra) < 2.9)), u = far[Math.floor(pick(11) * far.length)]; if (u !== undefined && !front) { const kind = Math.floor(pick(12) * 4);
      if (kind === 0) { set("utility-box", u, 0.36); set("power-box", u + 0.85, 0.12, { y: 1.15 }); }
      if (kind === 1) { set("container", u - 0.62, 0.62, { turn: face + 0.1 }); set("container", u, 0.6, { turn: face - 0.06 }); set("bag", u + 0.65, 0.5, { turn: face + 1 }); set("bag", u + 1.05, 0.62, { turn: face + 2.4, scale: 0.85 }); }
      if (kind === 2) { set("cases", u - 0.65, 0.78, { set: "cargo", r: 0.75, turn: face + 0.05 }); set("crate", u + 0.55, 0.45, { turn: face + 0.2 }); set("crate", u + 0.57, 0.46, { y: 0.25, turn: face - 0.05, on: true }); set("crate", u + 0.54, 0.44, { y: 0.5, turn: face + 0.12, on: true }); set("hand-truck", u + 1.35, 0.42, { turn: face + 0.15 }); }
      if (kind === 3) { set("barrel", u - 0.4, 0.4, { turn: 1 }); set("barrel", u + 0.18, 0.46, { turn: 2.6 }); set("gas", u + 0.72, 0.3, { turn: 0.4 }); set("gas", u + 1.1, 0.34, { turn: 2 }); } } }
    if (front && main && seams.length) set("camera", seams[0], 0.36, { y: GROUND_FLOOR + 0.25 });
  });
};

// Grown under lamps in little earth: duller than a park's leaves, some grey green, some yellowing, no two plants alike.
const LEAF = [[0.62, 0.66, 0.66], [0.74, 0.7, 0.52], [0.5, 0.6, 0.6], [0.86, 0.74, 0.55]], leafOf = (x, z) => { const own = (n) => hash(Math.round(x * 20), Math.round(z * 20), n), v = 0.8 + 0.35 * own(2); return LEAF[Math.floor(own(1) * 4)].map((c) => c * v); };
/** `trees`: makeCity's: nothing is set where one stands, and what grows in the boxes by the doors is put to them. */
export const furnish = (city, trees, soil) => { const work = makeFurnished(city, trees, soil); let now; do now = work.next(); while (!now.done); return now.value; };
/** The same, a house at a time. */
export const makeFurnished = function* (city, trees = [], soil = null) {
  const parts = [], things = [], lamps = [], meets = [], paths = {}, unders = [], domed = new Set(city.domes.map((one) => one.at));
  for (const { at, what } of city.plots) {
    if (what === "port") { const b = builder(), mid = plotMiddle(at), more = dressPad(b, mid, at, { door, onWall, plant: (x, y, z, r) => trees.push({ x, y, z, r, bush: true, hue: leafOf(x, z) }) }); lamps.push(...more.lamps); parts.push({ at, ...mid, shape: b.done() }); things.push({ at, ...mid, rows: more.rows }); yield; continue; }
    if (WORKING.includes(what)) { const b = builder(), f = builder(), mid = plotMiddle(at), more = dressQuarter(what, { b, f, ...mid, at, door, onWall, clays: claysOf(soil), grown: city.grown }); lamps.push(...more.lamps); parts.push({ at, ...mid, shape: b.done() }, { at, ...mid, shape: f.done(), fine: FINE }); things.push({ at, ...mid, rows: more.rows }); if (more.paths.length) paths[at] = more.paths; unders.push(...more.unders); yield; continue; }
    if (what !== "homes" || at === city.night || at === city.garden || city.estates.includes(at)) continue; const mid = plotMiddle(at), own = city.homes.filter((one) => Math.hypot(one.x - mid.x, one.z - mid.z) < ACROSS * 0.75), low = own.filter((one) => one.kind === "low"), office = city.offices.some((one) => one.at === at), near = trees.filter((one) => one.y < 1 && Math.hypot(one.x - mid.x, one.z - mid.z) < ACROSS); if (!low.length) continue;
    const b = builder(), rows = [], away = (one, x, z) => Math.hypot(Math.max(0, Math.abs(x - one.x) - one.w), Math.max(0, Math.abs(z - one.z) - one.d)), free = (x, z, r) => near.every((one) => Math.hypot(one.x - x, one.z - z) > r + (one.bush ? one.r : 0.9)) && Math.hypot(x - mid.x, z - mid.z) < ACROSS * 0.76 - r;
    // (Room to pass: a metre and a half between what stands before one house and the next.)
    const room = (x, z, h, r) => free(x, z, r) && own.every((one) => one === h || away(one, x, z) > r + 1.5);
    for (const h of low) { dress(b, h, Math.hypot(h.x - mid.x, h.z - mid.z) < 30, rows, room, trees, lamps, meets); yield; }
    // Lids in the paving (a park has none), and a rover in the widest place there is.
    if (!city.greens?.includes(at)) for (let n = 0, many = 0; n < 24 && many < 4; n += 1) { const a = hash(n, at, 91) * 6.283, r = 48 * Math.sqrt(hash(n, at, 92)), x = mid.x + Math.cos(a) * r, z = mid.z + Math.sin(a) * r; if (!free(x, z, 1.2) || own.some((one) => away(one, x, z) < 1.4)) continue; many += 1; rows.push({ set: "street", name: "manhole", at: [x, -0.052, z], turn: a, flat: true }); }
    let best = null; if (!office) { let most = 2.6; for (let n = 0; n < 160; n += 1) { const a = hash(n, at, 93) * 6.283, r = 47 * Math.sqrt(hash(n, at, 94)), x = mid.x + Math.cos(a) * r, z = mid.z + Math.sin(a) * r, open = Math.min(...own.map((one) => away(one, x, z)), ...near.map((one) => Math.hypot(one.x - x, one.z - z) - (one.bush ? 0.8 : 1.4)), ACROSS * 0.76 - Math.hypot(x - mid.x, z - mid.z)); if (open > most && open < 5.5) { most = open; best = { x, z }; } }
      if (best) { const h = own.reduce((a, c) => (away(c, best.x, best.z) < away(a, best.x, best.z) ? c : a)), along = Math.abs(best.x - h.x) - h.w > Math.abs(best.z - h.z) - h.d ? 0 : Math.PI / 2, turn = along + (hash(at, 5, 95) - 0.5) * 0.16; if (most > ROVER.long / 2 + 0.2 || most > ROVER.wide) { rows.push({ set: VEHICLES, name: "cruiser", at: [best.x, 0, best.z], turn }, { set: "cargo", name: "cases", at: [best.x + Math.cos(turn) * 2.1, 0, best.z - Math.sin(turn) * 2.1], turn: turn + 0.4 }, { set: "street", name: "crate", at: [best.x + Math.cos(turn) * 2.0 + Math.sin(turn) * 0.95, 0, best.z - Math.sin(turn) * 2.0 + Math.cos(turn) * 0.95], turn: turn + 1.2 });
        // (Two can stand and talk beside it.)
        { const x = best.x - Math.cos(turn) * 2.3, z = best.z + Math.sin(turn) * 2.3; if (own.every((one) => away(one, x, z) > 1)) meets.push([[-0.62, 1], [0.62, -1]].map(([k, w]) => ({ x: x + Math.sin(turn) * k, z: z + Math.cos(turn) * k, turn: turn + (w > 0 ? 0 : Math.PI) }))); } } } }
    // A screen with the ships that come in, where most people pass.
    let spot = null, least = Infinity; for (let n = 0; n < 200; n += 1) { const a = hash(n, at, 96) * 6.283, r = 40 * Math.sqrt(hash(n, at, 97)), x = mid.x + Math.cos(a) * r, z = mid.z + Math.sin(a) * r; if (r < least && free(x, z, 1.7) && own.every((one) => away(one, x, z) > 3.2) && (!best || Math.hypot(best.x - x, best.z - z) > 5.5) && rows.every((one) => one.flat || Math.hypot(one.at[0] - x, one.at[2] - z) > 2.6)) { least = r; spot = { x, z, turn: a + Math.PI / 2 }; } }
    if (spot) { for (const [x, y, z] of arrivals(b, spot)) lamps.push({ x, y, z, tint: BLUE, power: 11, reach: 8, pool: 3.2, bright: 0.09 }); const [x, z] = [spot.x + Math.sin(spot.turn) * 2.2, spot.z + Math.cos(spot.turn) * 2.2]; meets.push([{ x, z, turn: spot.turn + Math.PI }]); }
    // A thin blue line of light along the foot of the dome, so that one finds the wall at night.
    if (domed.has(at)) b.walls(circle(mid.x, mid.z, ACROSS * 0.8 - 0.53, 72), 0.10, 0.125, sign, BLUE, { inside: true });
    // (Cases are drawn, not taken out of a file.)
    for (const { at: [x, , z], turn } of rows.filter((one) => one.name === "cases")) twoCases(b, b, x, z, -turn, 0, hash(Math.round(x), Math.round(z), 98));
    parts.push({ at, ...mid, shape: b.done() }); things.push({ at, ...mid, rows: rows.filter((one) => one.name !== "cases") });
  }
  return { parts, things, lamps, meets, paths, unders };
};
