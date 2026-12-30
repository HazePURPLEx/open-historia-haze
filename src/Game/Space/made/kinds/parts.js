/*! Open Historia — made worlds: what the kinds of empty worlds have in common © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A kind (the files beside this one) is a sum: what is known of one planet goes in (`p`, made by ../ofPlace.js), a description of a made world comes out (docs/integration/worlds/made-worlds.md).
// So two planets of a kind are of one family and not the same. `p`: { seed, dice(), span(from, to), pick(list), paint, air (0 to 1, as it is found), suns, bodies, band, gas, skies: null or [near the ground, overhead] }. Pure.
import { createLand } from "../land.js";
import { mix, rgb } from "../noise.js";

const DEG = Math.PI / 180, two = (v) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, "0");
/** Three numbers in the light's own measure as "#rrggbb". */
export const hexOf = (c) => `#${c.map((v) => two(v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)).join("")}`;
/** Between two colours; and one made lighter or darker. */
export const between = (a, b, t) => { const p = rgb(a), q = rgb(b); return hexOf(p.map((v, n) => mix(v, q[n], t))); };
export const by = (a, k) => hexOf(rgb(a).map((v) => v * k));

/** The sky: `high`: how high the sun stands [from, to]; `strong`: its light; `far`: how far one sees; `haze`: the colour of what is in the air, where the planet's air has none of its own. */
export const skyOf = (p, { high = [20, 34], strong = 4.6, far = 7000, deep = 500, haze = "#d8c8b0", top = "#4a6a80", clouds = null, shade = null, wind = 1, thin = p.air < 0.22, own = false, ripples = 0, dim = 1 } = {}) => {
  const sun = p.suns[0], up = p.span(...high), way = p.span(0, 360), light = between(sun.colour, "#ffffff", 0.48), airless = p.air < 0.05 && !own;
  const suns = p.suns.map((one, n) => ({ from: n ? [Math.max(6, up + one.off[1]), way + one.off[0]] : [up, way], colour: between(one.colour, "#ffffff", 0.2), wide: one.wide })), heavens = { bodies: p.bodies, band: p.band, gas: p.gas };
  if (airless) return { airless: true, heavens, top: "#000000", rim: "#000000", warm: "#000000", far: 1e6, deep: 1e6, light: { colour: light, strong: 5.2, from: [up, way] }, suns, shade: shade || ["#8fa0b8", "#6a5a4a", 0.34], wind: 0, ripples };
  const [low, over] = !own && p.skies ? p.skies : [haze, top], dusky = thin ? 0.42 : 1;
  return { heavens: { ...heavens, bright: 1 }, through: thin ? 0.75 : 0.3, space: thin ? 0.45 : 0, top: by(between(over, sun.colour, 0.10), 0.62 * dusky * dim), rim: by(between(low, sun.colour, 0.16), 0.86 * (thin ? 0.8 : 1) * dim), warm: between(sun.colour, "#ffd9a0", 0.4), far: far * (thin ? 1.5 : 1), deep, light: { colour: light, strong, from: [up, way] }, suns, shade: shade || [by(between(low, over, 0.35), 1), by(p.paint[1], 0.9), thin ? 0.75 : 1.05], ...(clouds && p.air > 0.12 ? { clouds } : {}), wind, ripples };
};
const lean = (land, x, z, d = 3) => { const y = land.height(x, z); return Math.max(Math.abs(land.height(x + d, z) - y), Math.abs(land.height(x - d, z) - y), Math.abs(land.height(x, z + d) - y), Math.abs(land.height(x, z - d) - y)) / d; };
/**
 * Where he comes down, and what stands round that place. `marks`: [{ shape, near: [from, to] metres, size: [from, to], level, tall, turn, sink, tint, flat, over: at least so high over the sea, under, feet: [[x, z, how wide], …] in its own size, plume, part }],
 * the first of them the one he sees first. `with`: [{ shape, many, near: [from, to], size, tint, tall, sink, level }], smaller ones round it. `over`: he stands above a drop of about so many metres and looks out over it. Gives the description with `start` { x, z, turn }, `finds` and `plumes`.
 */
export const settled = (say, p, marks, { over = 0 } = {}) => {
  const land = createLand({ ...say, finds: [] }), base = say.sea ? say.sea.at : -1e9, finds = [...(say.finds || [])], plumes = [...(say.plumes || [])], open = (x, z) => { const y = land.height(x, z); return y > base + 1.6 && lean(land, x, z, 4) < 0.14 && lean(land, x, z, 14) < 0.20; };
  const starts = []; for (let n = 0; n < 1600 && starts.length < 9; n += 1) { const a = n * 2.39996, d = 14 * Math.sqrt(n), x = Math.cos(a) * d, z = Math.sin(a) * d; if (open(x, z) && !starts.some(([q, w]) => Math.hypot(q - x, w - z) < 60)) starts.push([x, z]); } if (!starts.length) starts.push([0, 0]);
  const sun = say.sky.light.from[1], side = p.pick([-1, 1]), turned = sun + side * p.span(75, 125); let start = starts[0], look = null, taken = [], first = turned, out = null;
  if (over) { let best = 0; for (let n = 0; n < 2200; n += 1) { const a = n * 2.39996, d = 16 * Math.sqrt(n), x = Math.cos(a) * d, z = Math.sin(a) * d; if (!open(x, z)) continue; const y = land.height(x, z); for (let k = 0; k < 12; k += 1) { const way = k * 30, off = Math.abs(((way - sun + 540) % 360) - 180), s = Math.sin(way * DEG), c = Math.cos(way * DEG), drop = (d_) => y - land.height(x + s * d_, z - c * d_), near = drop(28), wall = Math.max(-drop(14), -drop(28), -drop(45), 0), deep = Math.min(over, Math.max(drop(75), drop(110), drop(150))), beyond = Math.min(over, Math.max(0, drop(260))); const score = (deep + 0.4 * beyond) * (off < 50 ? 0.4 : 1) - Math.max(0, near - 4) * 3 - wall * 9 - d * 0.02 * (over / 60); if (score > best) { best = score; out = { at: [x, z], way }; } } if (best > over * 1.2) break; } if (out) { starts.splice(0, starts.length, out.at); first = out.way; } }
  const spot = (one, n, size, room) => { let best = null; for (let k = 0; k < 110; k += 1) {
    const off = n ? p.span(-1, 1) * (one.part ?? 150) : p.span(-1, 1) * (12 + k * 0.5), d = p.span(...one.near), a = (first + off) * DEG, x = start[0] + Math.sin(a) * d, z = start[1] - Math.cos(a) * d, y = land.height(x, z); if (y < base + (one.over ?? 0.6) || y > base + (one.under ?? 1e10) || taken.some(([q, w, r]) => Math.hypot(q - x, w - z) < r + room)) continue;
    // (Best on level ground, and not hidden behind the next rise.)
    const slope = lean(land, x, z, Math.max(2, size * 0.35)); let hid = 0; for (let t = 0.2; t < 0.95; t += 0.15) hid = Math.max(hid, land.height(mix(start[0], x, t), mix(start[1], z, t)) - mix(land.height(...start) + 1.6, y + size * (n ? (one.tall ? 1 : 0.6) : 0.2), t)); const score = Math.max(0, slope - (one.level ?? 0.35) * 0.5) * 6 + Math.max(0, hid) * (n ? 0.1 : 3) + (n ? 0 : Math.abs(off) * 0.01); if (!best || score < best.score) best = { x, z, y, slope, score }; if (score < 0.05) break; } return best; };
  for (const [n, one] of marks.entries()) {
    const size = p.span(...(one.size || [1, 1])), room = one.room ?? size * 0.6; let best = null; if (n) best = spot(one, n, size, room); else for (const here of starts) { start = here; taken = [[...here, 9]]; const it = spot(one, 0, size, room); if (it && (!best || it.score < best.score)) best = { ...it, here }; if (best && best.score < 0.5) break; }
    if (!n) { start = best?.here || starts[0]; taken = [[...start, 9]]; }
    if (best && best.slope > (one.level ?? 0.35) * 2.2) best = null;
    if (!best) continue; const { x, z } = best, turn = one.turn ?? p.span(0, 360), t = turn * DEG, tall = one.tall ? p.span(...one.tall) : 1; taken.push([x, z, room]); if (!look) look = [x, z];
    finds.push({ shape: one.shape, at: [x, z], turn, size, tall, sink: (one.sink ?? 0) * size, ...(one.tint ? { tint: one.tint } : {}), ...(one.flat ? { flat: one.flat } : {}) });
    for (const it of one.with || []) for (let k = 0, left = it.many * 4; k < it.many && left > 0; left -= 1) { const a = p.span(0, 6.283), d = size * 0.5 + p.span(...it.near), X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d, s = p.span(...it.size) * p.span(0.6, 1), y = land.height(X, Z); if (y < base + 0.3 || Math.hypot(X - start[0], Z - start[1]) < 9 + s || lean(land, X, Z, Math.max(2, s * 0.35)) > (it.level ?? 0.5) || taken.some(([q, w, r]) => Math.hypot(q - X, w - Z) < r * 0.8 + s * 0.45)) continue; k += 1; taken.push([X, Z, s * 0.45]); finds.push({ shape: Array.isArray(it.shape) ? p.pick(it.shape) : it.shape, at: [X, Z], turn: p.span(0, 360), size: s, tall: it.tall ? p.span(...it.tall) : 1, sink: (it.sink ?? 0.06) * s, ...(it.tint ? { tint: Array.isArray(it.tint) ? p.pick(it.tint) : it.tint } : {}) }); }
    for (const [a, b, r] of one.feet || []) finds.push({ shape: "post", at: [x + (Math.cos(t) * a - Math.sin(t) * b) * size, z + (Math.sin(t) * a + Math.cos(t) * b) * size], size: r * size }); if (one.plume) plumes.push({ ...one.plume, at: [x, z], y: best.y + (one.plume.off ?? 0.8) * size * tall });
  }
  const to = look || [start[0] + 100, start[1]]; const still = say.sky.airless; return { ...say, ...(still ? { weather: null, own: say.own && { ...say.own, blows: [0, 0] } } : {}), start: { x: start[0], z: start[1], turn: out ? out.way * DEG : Math.atan2(to[0] - start[0], -(to[1] - start[1])) }, finds, plumes };
};
/** Where the mountains of fire stand (`cones`, the so many-th of `land`) no farther than `far`, for smoke over their mouths. */
export const mouths = (say, n, far = 7000) => { const it = say.land[n], land = createLand({ ...say, finds: [] }), out = []; for (let x = -far; x <= far; x += it.every / 7) for (let z = -far; z <= far; z += it.every / 7) if (Math.hypot(x, z) < far) { const k = land.where(n, "mouth", x, z); if (k > 0.2 && !out.some((one) => Math.hypot(one.x - x, one.z - z) < it.wide[1])) out.push({ x, z, y: land.height(x, z) }); } return out; };

/** The trace of others, on one world in two or three: never the same thing beside the same thing. Small, a little way off. */
export const traces = (p, dust = "#8d857a") => p.pick([[], [], [{ shape: "probe", near: [60, 150], level: 0.12, sink: 0.05, room: 4 }], [{ shape: "cairn", near: [45, 120], size: [1, 1.5], level: 0.2 }], [{ shape: "bell", near: [80, 190], level: 0.2, sink: 0.6 }, { shape: "plate0", near: [70, 200], size: [1, 1.8], level: 0.3, tint: dust }, { shape: "plate1", near: [70, 200], size: [1, 1.8], level: 0.3, tint: dust }]]);
