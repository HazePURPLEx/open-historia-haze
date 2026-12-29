/*! Open Historia — what shines by night on the world of living light © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Eta Cassiopeiae IV. By day it is all dark green and silver and nothing shines; from dusk on every thread there has a light at its end. (grown.js: what they are made of.)
import { Vector3 } from "three";
import { hash } from "../../ground/land.js";
import { cloudOf, grower, skinned, thingOf } from "./grown.js";

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z), mix = (a, b, t) => a + (b - a) * t, soft = (from, to, v) => { const t = Math.max(0, Math.min(1, (v - from) / (to - from))); return t * t * (3 - 2 * t); };
const rgb = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255), blend = (a, b, t) => a.map((one, n) => mix(one, b[n], t)), dim = (a, k) => a.map((one) => one * k);
const STEM = rgb("#1f2b22"), MOSS = rgb("#3d5240"), SILVER = rgb("#b9c4ae"), LAMP = rgb("#d6f59a"), WARM = rgb("#ffd88a"), AFAR = rgb("#93a868");
// One picture for all of it: a stem up to half its height (v), a silver thread over that, and the lamp at its end.
const thread = (u, v) => {
  const cloud = cloudOf(u, v, 8, 3), rib = 0.5 + 0.5 * Math.sin(u * 6.283 * 9 + cloud * 5); if (v < 0.5) { const c = blend(STEM, MOSS, soft(0.1, 0.5, v) * 0.7 + 0.5 * (cloud - 0.4)); return [...dim(c, 0.75 + 0.4 * rib), rib * 0.5 + cloud, 0.7]; }
  if (v > 0.98) return [...AFAR, 0.3, 0.8, 0.26]; // (A whole globe, from far off.)
  if (v < 0.86) return [...dim(SILVER, 0.75 + 0.3 * cloud), 0.3, 0.75, 0.22 * soft(0.7, 0.86, v)]; const lamp = blend(LAMP, WARM, u < 0.5 ? 0.1 : 0.55); return [...dim(lamp, 0.9 + 0.2 * cloud), 0.3, 0.4, 1];
};
const bow = (from, to, sag, n, side = null) => Array.from({ length: n + 1 }, (_, k) => { const t = k / n, p = from.clone().lerp(to, t); p.y += sag * 4 * t * (1 - t); if (side) p.addScaledVector(side, 4 * t * (1 - t)); return p; });
const lamp = (g, at, r, fine, warm) => { const rows = [5, 4, 3][fine], cols = [6, 5, 4][fine]; g.sheet(rows, cols + 1, (i, c) => { const b = (i / (rows - 1)) * Math.PI, a = (c / cols) * 6.283; return { p: V(at.x + Math.cos(a) * Math.sin(b) * r, at.y + Math.cos(b) * r * 1.15, at.z + Math.sin(a) * Math.sin(b) * r), u: warm ? 0.75 : 0.25, v: 0.95 }; }, { round: true, flip: true }); };

// --- A tall stem that forks, and at each end a globe of hair-thin threads, each with a light at its tip.
const GLOBES = [[0, 0.80, 0, 0.195, 1], [0.24, 0.60, 0.07, 0.135, 2], [-0.19, 0.52, 0.15, 0.115, 3], [-0.05, 0.42, -0.21, 0.095, 4]];
const globes = (n) => {
  const g = grower(); for (const [x, y, z, r, seed] of GLOBES) {
    const many = Math.round([250, 96, 34][n] * (r / 0.195) ** 1.2), heart = V(x, y, z); lamp(g, heart, r * 0.10, n, true);
    for (let q = 0; q < many; q += 1) { const h = 1 - (2 * (q + 0.5)) / many, a = q * 2.39996 + seed, w = Math.sqrt(1 - h * h), long = r * (0.86 + 0.16 * hash(q, seed, 5)), out = V(Math.cos(a) * w, h, Math.sin(a) * w), tip = heart.clone().addScaledVector(out, long); g.tube([heart.clone().addScaledVector(out, r * 0.08), tip], () => 0.00085 * [1, 1.5, 3][n], { sides: 3, v: [0.55, 0.84], tip: false }); lamp(g, tip, 0.0046 * [1, 1.35, 2.3][n] * (0.8 + 0.5 * hash(q, seed, 6)), Math.min(2, n + 1), hash(q, seed, 7) > 0.74); }
  }
  const stem = Array.from({ length: 9 }, (_, k) => { const t = k / 8; return V(0.035 * Math.sin(t * 4), -0.03 + t * 0.815, 0.03 * Math.sin(t * 3 + 1) * t); }); stem[8] = V(0, 0.79, 0); g.tube(stem, (t) => mix(0.021, 0.0055, t ** 0.7) + 0.02 * (1 - soft(0, 0.09, t)), { sides: [12, 7, 4][n], v: [0, 0.48], turns: 1 });
  for (const [x, y, z, , seed] of GLOBES.slice(1)) { const from = stem[Math.min(6, Math.round((y - 0.26) * 9.5))]; g.tube(bow(from, V(x, y - 0.005, z), -0.03, [7, 4, 2][n]), (t) => mix(0.0095, 0.0038, t), { sides: [8, 5, 3][n], v: [0.2, 0.48] }); if (seed) continue; }
  return g.done();
};

// (From far off its threads are finer than anything a picture can show: there a globe is a few broad rays, silver green by day and alight by night.)
const globesAfar = () => {
  const g = grower(); g.tube([V(0, -0.03, 0), V(0.03, 0.4, 0.01), V(0, 0.8, 0)], (t) => mix(0.022, 0.009, t), { sides: 3, v: [0, 0.48], tip: false });
  for (const [x, y, z, r, seed] of GLOBES) { const many = Math.round(24 * (r / 0.195) ** 0.8), heart = V(x, y, z); for (let q = 0; q < many; q += 1) { const h = 1 - (2 * (q + 0.5)) / many, a = q * 2.39996 + seed, w = Math.sqrt(1 - h * h), out = V(Math.cos(a) * w, h, Math.sin(a) * w), side = V(-out.z, 0.6 * hash(q, seed, 5), out.x).normalize(); g.sheet(2, 2, (i, c) => ({ p: heart.clone().addScaledVector(out, i * r).addScaledVector(side, i * (c - 0.5) * r * 0.34), u: 0.25, v: 0.992 })); } } return g.done();
};

// --- Crooks: stems that bow over, with a row of lamps hanging from each.
const crooks = (n) => {
  const g = grower(); for (let q = 0; q < [9, 7, 5][n]; q += 1) { const a = q * 2.4 + 0.3, tall = 0.62 + 0.38 * hash(q, 1, 9), out = 0.22 + 0.2 * hash(q, 2, 9), way = V(Math.cos(a), 0, Math.sin(a)), steps = [14, 8, 5][n], line = Array.from({ length: steps + 1 }, (_, k) => { const t = k / steps, b = t * 2.55; return way.clone().multiplyScalar(0.03 + out * (1 - Math.cos(b)) * 0.62).add(V(0, -0.03 + tall * Math.sin(Math.min(b, 2.55)) * (t < 0.62 ? 1 : 1) , 0)); });
    g.tube(line, (t) => mix(0.0085, 0.0024, t), { sides: [7, 4, 3][n], v: [0, 0.6] }); const hangs = [9, 6, 3][n]; for (let k = 0; k < hangs; k += 1) { const at = line[Math.round(mix(steps * 0.5, steps, k / (hangs - 1)))], long = 0.035 + 0.05 * hash(q, k, 10), tip = at.clone().add(V(0, -long, 0)); g.tube([at, tip], () => 0.0012 * (n + 1), { sides: 3, v: [0.55, 0.84], tip: false }); lamp(g, tip, 0.0105 * [1, 1.15, 1.7][n], Math.min(2, n), hash(q, k, 11) > 0.6); } }
  return g.done();
};

// --- Cushions of moss, low and wide, with short hairs on them.
const cushion = (n) => {
  const g = grower(), round = [30, 16, 9][n], rings = [10, 6, 4][n]; for (const [x, z, r, seed] of [[0, 0, 0.5, 1], [0.45, 0.16, 0.30, 2], [-0.36, 0.34, 0.24, 3], [-0.18, -0.46, 0.27, 4]]) {
    const at = (a, b) => { const k = r * (1 + 0.08 * Math.sin(a * 3 + seed) + 0.05 * Math.sin(a * 5 + b * 3)); return V(x + Math.cos(a) * Math.sin(b) * k, Math.cos(b) * k * 0.62, z + Math.sin(a) * Math.sin(b) * k); }; g.sheet(rings, round + 1, (i, c) => { const b = (1 - i / (rings - 1)) * 1.7, a = (c / round) * 6.283; return { p: at(a, b), u: (c / round) * 3, v: 0.12 + 0.34 * (i / (rings - 1)) }; }, { round: true });
    const hairs = Math.round([190, 70, 24][n] * (r / 0.5) ** 1.6); for (let q = 0; q < hairs; q += 1) { const b = Math.acos(1 - (q + 0.5) / hairs) * 0.96, a = q * 2.39996, p = at(a, b), way = V(Math.cos(a) * Math.sin(b), Math.cos(b) + 0.5, Math.sin(a) * Math.sin(b)).normalize(), tip = p.clone().addScaledVector(way, 0.07 + 0.07 * hash(q, seed, 12)); g.tube([p, tip], () => 0.0022 * [1, 1.4, 2.4][n], { sides: 3, v: [0.52, 0.84], tip: false }); lamp(g, tip, 0.0085 * [1, 1.3, 2.1][n], 2, hash(q, seed, 13) > 0.8); }
  } return g.done();
};
const GROWS = { lglobe: () => thingOf("lglobe", globes, skinned(thread), globesAfar), lcrook: () => thingOf("lcrook", crooks, skinned(thread)), lmoss: () => thingOf("lmoss", cushion, skinned(thread)) }, held = new Map();
/** One of them, by its name, as bring.js bringThing gives the others; null for what isn't one. */
export const gladeThing = (name) => { if (!Object.hasOwn(GROWS, name)) return null; if (!held.has(name)) held.set(name, GROWS[name]()); return held.get(name); };
