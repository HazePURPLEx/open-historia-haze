/*! Open Historia — the reef that grows in the open air © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The corals of Tau Ceti III: tables as wide as a house, fans, thickets of horn, tubes and domes. Bone and coral red, and nothing else. (grown.js: what they are made of.)
import { Vector3 } from "three";
import { hash } from "../../ground/land.js";
import { cloudOf, grower, knobs, skinned, thingOf } from "./grown.js";

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z), mix = (a, b, t) => a + (b - a) * t, soft = (from, to, v) => { const t = Math.max(0, Math.min(1, (v - from) / (to - from))); return t * t * (3 - 2 * t); };
const rgb = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255), blend = (a, b, t) => a.map((one, n) => mix(one, b[n], t)), dim = (a, k) => a.map((one) => one * k);
const BONE = rgb("#eadcc4"), CREAM = rgb("#f6ead2"), RED = rgb("#a8281c"), DEEP = rgb("#5e1610"), ROSE = rgb("#c9694c"), RUST = rgb("#9a4a34"), SAND = rgb("#c9b194");
// A coral's skin: small cups all over it, in a colour that goes from `foot` to `tip`.
const cups = (foot, middle, tip, { wide = 26, high = 60, from = 0.62, seed = 1, shade = 0.5 } = {}) => (u, v) => {
  const cup = knobs(u, v, wide, high, seed), cloud = cloudOf(u, v, 6, seed + 3), rim = soft(0.25, 0.5, cup) * (1 - soft(0.62, 0.85, cup)), pit = soft(0.7, 0.9, cup), up = soft(from, 1, v + (cloud - 0.5) * 0.16);
  const c = blend(blend(foot, middle, soft(0, 0.5, v + (cloud - 0.5) * 0.3)), tip, up); return [...dim(c, (1 - shade * 0.5) + shade * rim + 0.35 * (cloud - 0.5) - 0.28 * pit), 0.55 * soft(0, 0.55, cup) - 0.6 * pit + 0.5 * cloud, 0.82];
};
const bend = (from, to, sag, n = 6, wob = 0, seed = 0) => Array.from({ length: n + 1 }, (_, k) => { const t = k / n, p = from.clone().lerp(to, t); p.y += sag * 4 * t * (1 - t); if (wob) { p.x += (hash(k, seed, 5) - 0.5) * wob * t; p.z += (hash(k, seed, 6) - 0.5) * wob * t; } return p; });

// --- A table: a stout foot, arms that spread, and flat roofs of grown-together twigs, one above another.
const TABLES = [[0, 0.86, 0, 0.66, 1], [0.34, 0.68, 0.18, 0.40, 2], [-0.30, 0.57, -0.22, 0.36, 3], [0.10, 0.45, -0.33, 0.25, 5]];
const table = (n) => {
  const g = grower(), round = [72, 40, 18][n], rings = [16, 9, 4][n];
  for (const [k, [x, y, z, wide, seed]] of TABLES.entries()) {
    const edge = (a) => wide * (1 + 0.13 * Math.sin(a * 3 + seed) + 0.09 * Math.sin(a * 5 + seed * 2.1) + 0.07 * Math.sin(a * 11 + seed) + (n < 2 ? 0.05 * Math.sin(a * 23 + seed * 3) + 0.035 * Math.sin(a * 41 + seed) : 0)), lies = (r, a) => 0.10 * r * r * wide / 0.66 + 0.018 * Math.sin(a * 4 + r * 5 + seed) * r, thick = (r) => 0.030 * (1 - 0.72 * r) + 0.006;
    const at = (r, a, up) => { const d = edge(a) * r; return V(x + Math.cos(a) * d, y + lies(r, a) + (up ? thick(r) : -thick(r) - 0.05 * (1 - r) ** 2), z + Math.sin(a) * d); };
    g.sheet(rings, round + 1, (i, c) => { const r = (i / (rings - 1)) ** 0.85, a = (c / round) * Math.PI * 2; return { p: at(Math.max(0.002, r), a, true), u: (c / round) * 5, v: 0.34 + 0.66 * r }; }, { round: true, flip: true });
    g.sheet(rings, round + 1, (i, c) => { const r = (i / (rings - 1)) ** 0.85, a = (c / round) * Math.PI * 2; return { p: at(Math.max(0.002, r), a, false), u: (c / round) * 5, v: 0.04 + 0.42 * r }; }, { round: true });
    // (Its rim is made of the ends of its twigs, and short ones stand up all over it.)
    if (n < 2) { const many = [130, 34][n]; for (let q = 0; q < many; q += 1) { const a = (q / many) * Math.PI * 2 + 0.03 * hash(q, seed, 7), r = edge(a), long = 0.03 + 0.045 * hash(q, seed, 8), p = at(0.95, a, true), out = V(Math.cos(a + 0.5 * (hash(q, seed, 9) - 0.5)), 0.18 + 0.5 * hash(q, seed, 10), Math.sin(a + 0.5 * (hash(q, seed, 9) - 0.5))).normalize(); p.y -= thick(0.95); g.tube([p, p.clone().addScaledVector(out, long * 0.5), p.clone().addScaledVector(out, long).add(V(0, 0.006, 0))], (t) => 0.0105 * (1 - 0.45 * t) * Math.min(1, r / 0.4), { sides: n ? 4 : 6, v: [0.72, 1] }); } }
    if (!n) for (let q = 0; q < 170 * (wide / 0.66) ** 2; q += 1) { const a = hash(q, seed, 11) * 6.283, r = Math.sqrt(hash(q, seed, 12)) * 0.95, p = at(r, a, true), long = 0.014 + 0.026 * hash(q, seed, 13); g.tube([p.clone().add(V(0, -0.004, 0)), p.clone().add(V((hash(q, seed, 14) - 0.5) * 0.012, long, (hash(q, seed, 15) - 0.5) * 0.012))], (t) => 0.0068 * (1 - 0.4 * t), { sides: 5, v: [0.6, 0.98] }); }
    // The arms that hold it.
    const foot = V(x * 0.25, 0.26 + 0.1 * k, z * 0.25), arms = k ? 5 : 11; for (let q = 0; q < (n > 1 ? Math.ceil(arms / 2) : arms); q += 1) { const a = (q / (n > 1 ? Math.ceil(arms / 2) : arms)) * 6.283 + hash(q, seed, 16) * 0.5, r = 0.35 + 0.4 * hash(q, seed, 17), to = at(r, a, false); to.y += 0.012; g.tube(bend(foot, to, -0.10 - 0.05 * hash(q, seed, 18), [9, 5, 3][n], 0.03, q + seed * 9), (t) => mix(0.045, 0.019, t) * (k ? 0.72 : 1), { sides: [9, 6, 3][n], v: [0.05, 0.42], tip: false, turns: 2 }); }
  }
  g.tube([V(0, -0.06, 0), V(0.004, 0.02, 0), V(0.012, 0.12, 0.005), V(0.005, 0.24, -0.006), V(0, 0.40, 0), V(0, 0.55, 0)], (t) => mix(0.165, 0.074, soft(0, 0.45, t)) + 0.05 * soft(0.45, 0.62, t) * (1 - soft(0.62, 1, t)) - 0.03 * soft(0.7, 1, t), { sides: [18, 10, 6][n], v: [0, 0.3], turns: 4, rough: (t, a) => 0.10 * Math.sin(a * 5 + t * 3) + 0.06 * Math.sin(a * 9 - t * 7) });
  return g.done();
};

const tableAfar = () => { const g = grower(); g.tube([V(0, -0.06, 0), V(0, 0.4, 0), V(0, 0.84, 0)], (t) => mix(0.15, 0.08, t), { sides: 4, v: [0, 0.3], tip: false }); for (const [x, y, z, wide, seed] of TABLES) g.sheet(3, 10, (i, c) => { const a = (c / 9) * 6.283, d = [0.002, 0.6, 1][i] * wide * (1 + 0.14 * Math.sin(a * 3 + seed)); return { p: V(x + Math.cos(a) * d, y + 0.1 * (d / 0.66) ** 2, z + Math.sin(a) * d), u: (c / 9) * 5, v: [0.36, 0.72, 0.98][i] }; }, { round: true, flip: true }); return g.done(); };

// --- A fan: one net of branches that fork and fork, all in one sheet, and a smaller one across it. It grows as real ones do: towards wherever there is room.
const net = (seed, many, step_) => {
  const outline = (a) => 0.5 * (1 + 0.12 * Math.sin(a * 3 + seed) + 0.08 * Math.sin(a * 7 + seed * 2)), free = []; for (let q = 0; free.length < many && q < many * 9; q += 1) { const x = (hash(q, seed, 21) - 0.5) * 1.3, y = hash(q, seed, 22) * 1.04, a = Math.atan2(x, y - 0.48), d = Math.hypot(x / 1.12, y - 0.52); if (d < outline(a) && y > 0.07) free.push([x, y]); }
  const nodes = [[0, 0, -1], [0, step_, 0], [0, step_ * 2, 1]]; const reach = 0.42, kill = step_ * 1.05; let left = free.map(([x, y]) => [x, y, reach, -1]), asked = 0;
  for (let turn = 0; turn < 220 && left.length; turn += 1) {
    // (Each place knows which branch is nearest to it, and only asks those that have grown since.)
    const pull = new Map(); for (const it of left) { const [x, y] = it; let [, , best, who] = it; for (let n = asked; n < nodes.length; n += 1) { const d = Math.hypot(nodes[n][0] - x, nodes[n][1] - y); if (d < best) { best = d; who = n; } } it[2] = best; it[3] = who; if (who >= 0) { const one = pull.get(who) || [0, 0]; one[0] += (x - nodes[who][0]) / best; one[1] += (y - nodes[who][1]) / best; pull.set(who, one); } } asked = nodes.length;
    if (!pull.size) break; const fresh = []; for (const [who, [dx, dy]] of pull) { const l = Math.hypot(dx, dy) || 1, x = nodes[who][0] + (dx / l) * step_, y = nodes[who][1] + (dy / l) * step_; if (nodes.some(([a, b]) => Math.hypot(a - x, b - y) < step_ * 0.35)) continue; fresh.push([x, y, who]); } if (!fresh.length) break; nodes.push(...fresh); left = left.filter(([x, y]) => !fresh.some(([a, b]) => Math.hypot(a - x, b - y) < kill));
  }
  const load = nodes.map(() => 0), kids = nodes.map(() => []); for (let n = nodes.length - 1; n > 0; n -= 1) { if (!load[n]) load[n] = 1; load[nodes[n][2]] += load[n]; kids[nodes[n][2]].push(n); } return { nodes, load, kids, step: step_ };
};
let nets = null;
const fan = (n) => {
  const g = grower(); (nets ||= [net(1, 2300, 0.0145), net(4, 520, 0.026)]).forEach(({ nodes, load, kids, step }, k) => {
    const size = k ? 0.62 : 1, turned = k ? 1.05 : 0, most = load[0], cut = [0, 1, 3][n], cup = (x, y) => (k ? -1 : 1) * (0.30 * x * x + 0.05 * Math.sin(y * 5 + x * 4)), at = (m) => { const [x, y] = nodes[m], z = cup(x, y); return V((x * Math.cos(turned) - z * Math.sin(turned)) * size + (k ? 0.05 : 0), y * size - 0.03, (x * Math.sin(turned) + z * Math.cos(turned)) * size + (k ? 0.06 : 0)); }, wide = (m) => (0.0027 + 0.021 * Math.sqrt(load[m] / most)) * [1, 1.25, 2][n] * (k ? 0.85 : 1);
    // (Each branch is one tube from where it forks off to its end: at a fork the thickest goes on.)
    const run = (start, first) => { const line = [at(start)], rows = [first]; let now = first; line.push(at(first)); while (kids[now].length) { const next = [...kids[now]].sort((a, b) => load[b] - load[a]); for (const other of next.slice(1)) if (load[other] > cut) run(now, other); if (load[next[0]] <= cut && n) break; now = next[0]; line.push(at(now)); rows.push(now); } const thin = n === 2 ? line.filter((_, q) => q % 2 === 0 || q === line.length - 1) : line; if (thin.length < 2) return; const a = wide(first), b = wide(now); g.tube(thin, (t) => { const m = rows[Math.min(rows.length - 1, Math.round(t * (rows.length - 1)))]; return Math.max(b, Math.min(a, wide(m))); }, { sides: [6, 4, 3][n], v: [mix(0.95, 0, Math.sqrt(load[first] / most)), 1] }); };
    run(0, 1);
    // (And where two of them come close they grow together, so that it is a net and not a tree.)
    if (n < 2) for (let a = 3; a < nodes.length; a += 1) { let tied = 0; for (let b = a + 1; b < nodes.length && tied < 1; b += 1) { const d = Math.hypot(nodes[a][0] - nodes[b][0], nodes[a][1] - nodes[b][1]); if (d > step * 2.3 || d < step * 1.1 || nodes[a][2] === b || nodes[b][2] === a || nodes[a][2] === nodes[b][2] || hash(a, b, 23) > (n ? 0.18 : 0.42)) continue; if (load[a] <= cut || load[b] <= cut) continue; tied = 1; g.tube([at(a), at(b)], () => 0.0032 * [1, 1.25][n], { sides: 3, v: [0.72, 0.8], tip: false }); } }
  }); return g.done();
};

// (From far off its net is closed: two bent leaves, one across the other.)
const fanAfar = () => { const g = grower(); for (const [size, turned] of [[1, 0], [0.62, 1.05]]) g.sheet(4, 5, (i, c) => { const up = i / 3, across = (c / 4 - 0.5) * 2, x = across * 0.5 * Math.sin(Math.PI * Math.min(1, 0.06 + up * 0.80)), y = up * (1 - 0.18 * across * across), z = (size < 1 ? -1 : 1) * 0.3 * x * x; return { p: V((x * Math.cos(turned) - z * Math.sin(turned)) * size, y * size - 0.03, (x * Math.sin(turned) + z * Math.cos(turned)) * size), u: c / 4, v: 0.1 + 0.85 * up }; }); return g.done(); };

// --- A thicket of horn: arms that fork upwards, pale at their ends.
const horn = (n) => {
  const g = grower(), sides = [6, 4, 3][n], deepest = [3, 3, 2][n]; let count = 0;
  const arm = (from, way, long, r, left) => { count += 1; const id = count, to = from.clone().addScaledVector(way, long), line = bend(from, to, 0.05 * long, [4, 2, 1][n], long * 0.16, id), end = line.at(-1), last = left === 0 || 4 - left >= deepest; g.tube(line, (t) => mix(r, r * 0.74, t), { sides, v: last ? [0.55, 1] : [0.5 - left * 0.13, 0.62 - left * 0.1] }); if (last) return; const forks = left > 2 ? 3 : 2 + (hash(id, 3, 31) > 0.5 ? 1 : 0); for (let q = 0; q < forks; q += 1) { const a = (q / forks) * 6.283 + hash(id, q, 32) * 2.4, w = V(Math.cos(a), 0.55 + 0.9 * hash(id, q, 33), Math.sin(a)).normalize().lerp(way, 0.42).normalize(); arm(q ? from.clone().lerp(end, 0.55 + 0.4 * hash(id, q, 34)) : end, w, long * (0.62 + 0.22 * hash(id, q, 35)), r * 0.76, left - 1); } };
  for (let q = 0; q < 9; q += 1) { const a = (q / 9) * 6.283 + hash(q, 1, 36) * 0.5, d = q ? 0.10 + 0.22 * hash(q, 2, 36) : 0; count = q * 1000; arm(V(Math.cos(a) * d, -0.05, Math.sin(a) * d), V(Math.cos(a) * (0.2 + d * 1.9), 1, Math.sin(a) * (0.2 + d * 1.9)).normalize(), 0.24 + 0.08 * hash(q, 3, 36), 0.036, 4); }
  return g.done();
};

// --- Tubes that stand together, open at the top.
const pipes = (n) => {
  const g = grower(), sides = [22, 12, 7][n], steps = [16, 8, 3][n]; for (let q = 0; q < 9; q += 1) {
    const a = q * 2.4, d = 0.075 * Math.sqrt(q) * 1.35, tall = (q ? 0.35 + 0.6 * hash(q, 1, 41) : 1) * 0.98, r = 0.042 + 0.03 * hash(q, 2, 41), lean = 0.10 + 0.22 * hash(q, 3, 41), foot = V(Math.cos(a) * d, -0.05, Math.sin(a) * d), line = Array.from({ length: steps + 1 }, (_, k) => { const t = k / steps; return V(foot.x + Math.cos(a) * lean * t * t * tall * 0.6, foot.y + tall * t, foot.z + Math.sin(a) * lean * t * t * tall * 0.6); }), wide = (t) => r * (0.72 + 0.30 * t + 0.10 * Math.sin(t * 9 + q) + 0.12 * soft(0.9, 1, t)), rough = (t, b) => 0.05 * Math.sin(b * 7 + q + t * 2) + 0.03 * Math.sin(b * 13 + t * 9);
    g.tube(line, wide, { sides, v: [0, 0.92], turns: 2, rough, tip: false }); const top = line.at(-1), before = line.at(-2), way = top.clone().sub(before).normalize(), inner = [0, 0.012, 0.0, -0.06, -0.2].map((down, k) => ({ p: top.clone().addScaledVector(way, down), k: [1.02, 0.94, 0.8, 0.72, 0.6][k] })), one = V().crossVectors(way, V(1, 0, 0)).normalize(), two = V().crossVectors(way, one);
    g.sheet(inner.length, sides + 1, (i, c) => { const b = (c / sides) * 6.283, w = wide(1) * inner[i].k * (1 + rough(1, b)); return { p: inner[i].p.clone().addScaledVector(one, Math.cos(b) * w).addScaledVector(two, Math.sin(b) * w), u: (c / sides) * 2, v: [0.94, 0.985, 0.94, 0.03, 0.0][i] }; }, { round: true });
  } return g.done();
};

// --- Domes, with furrows that wander over them.
const DOMES = [[0, 0, 0.5, 1], [0.44, 0.2, 0.27, 2], [-0.34, 0.36, 0.2, 3]];
const dome = (n) => { const g = grower(), round = [44, 24, 12][n], rings = [16, 9, 5][n]; for (const [x, z, r, seed] of DOMES) g.sheet(rings, round + 1, (i, c) => { const b = (1 - i / (rings - 1)) * 1.75, a = (c / round) * 6.283, k = r * (1 + 0.07 * Math.sin(a * 2 + seed) * Math.sin(b) + 0.05 * Math.sin(a * 3 + b * 4 + seed)), out = Math.sin(b), p = V(x + Math.cos(a) * out * k, Math.cos(b) * k * 0.82, z + Math.sin(a) * out * k); return { p, u: 0.5 + (Math.cos(a) * b * 0.62 * r) / 0.5 + seed * 0.3, v: 0.5 + (Math.sin(a) * b * 0.62 * r) / 0.5 }; }, { round: true }); return g.done(); };
// (Spots that push each other away and pull their neighbours along run together into furrows of one width: a small net of numbers, asked over and over.)
const labyrinth = (size, turns) => {
  let now = Float32Array.from({ length: size * size }, (_, n) => hash(n % size, Math.floor(n / size), 71) - 0.5), next = new Float32Array(size * size); const near = [], ring = []; for (let b = -6; b <= 6; b += 1) for (let a = -6; a <= 6; a += 1) { const d = Math.hypot(a, b); if (d <= 2.6) near.push([a, b]); else if (d <= 5.6) ring.push([a, b]); }
  const sum = (x, y, list) => { let all = 0; for (const [a, b] of list) all += now[((y + b + size) % size) * size + ((x + a + size) % size)]; return all / list.length; };
  for (let t = 0; t < turns; t += 1) { for (let y = 0; y < size; y += 1) for (let x = 0; x < size; x += 1) next[y * size + x] = Math.tanh(4.2 * (sum(x, y, near) - 0.9 * sum(x, y, ring))); [now, next] = [next, now]; } return now;
};
const MAZE = 96; let maze = null;
const furrows = (u, v) => { maze ||= labyrinth(MAZE, 12); const x = u * MAZE, y = v * MAZE, i = Math.floor(x), j = Math.floor(y), s = x - i, t = y - j, of = (a, b) => maze[((b + MAZE) % MAZE) * MAZE + ((a + MAZE) % MAZE)], h = mix(mix(of(i, j), of(i + 1, j), s), mix(of(i, j + 1), of(i + 1, j + 1), s), t), top = soft(-0.5, 0.45, h), cloud = cloudOf(u, v, 4, 81), fine = cloudOf(u, v, 60, 83, 2); return [...dim(blend(blend(RUST, SAND, 0.72), blend(SAND, BONE, 0.3 + 0.6 * cloud), top), 0.72 + 0.3 * top + 0.12 * (cloud - 0.5) + 0.16 * (fine - 0.5)), top * 1.3 + 0.25 * fine, 0.88]; };

const GROWS = {
  rtable: () => thingOf("rtable", table, skinned(cups(DEEP, ROSE, CREAM, { from: 0.74, seed: 2, wide: 26, high: 80, shade: 0.5 })), tableAfar),
  rfan: () => thingOf("rfan", fan, skinned(cups(DEEP, RED, rgb("#d8452c"), { from: 0.6, seed: 5, wide: 6, high: 90, shade: 0.35 })), fanAfar),
  rhorn: () => thingOf("rhorn", horn, skinned(cups(rgb("#8a5a44"), SAND, CREAM, { from: 0.55, seed: 8, wide: 10, high: 40, shade: 0.5 }))),
  rpipes: () => thingOf("rpipes", pipes, skinned(cups(DEEP, ROSE, rgb("#e8a888"), { from: 0.7, seed: 11, wide: 22, high: 64, shade: 0.45 }))),
  rdome: () => thingOf("rdome", dome, skinned(furrows, { size: 512, deep: 4, both: true })),
};
const held = new Map();
/** One of the reef's corals, by its name, as bring.js bringThing gives the others; null for what isn't one. */
export const reefThing = (name) => { if (!Object.hasOwn(GROWS, name)) return null; if (!held.has(name)) held.set(name, GROWS[name]()); return held.get(name); };
