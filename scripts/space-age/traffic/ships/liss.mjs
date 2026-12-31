/*! Open Historia — the Liss' ships as they travel in space, out of the ones that fly over their city © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node liss.mjs <the folder of src/Game/Space/made> <out folder>     writes each ship's shape for liss.py. (That folder comes with the made city: branch claude/project-thread-6gocqz.)
// The same five as over the city, and one more in the same clay: the boat of those who keep order. (Their freighter passes close by and has its own maker: liss_carrier.py.)
import fs from "node:fs";
import path from "node:path";
const [from, out] = process.argv.slice(2), { ship, body, mouth, shipShapes, TURN, PEARL, SHADE, GOLD, SEA, DEEP, GLOW } = await import(path.resolve(from, "kitShips.js")), { OF } = await import(path.resolve(from, "net.js")), { mix } = await import(path.resolve(from, "noise.js"));

/** The watch: a spear with two sickle wings swept ahead of it, and between the prongs of its bow the lens they work with. 34 m long. */
const watch = (fine) => {
  const n = ship(fine), hull = body({ long: 26, at: 2.5, wide: (v) => 1.75 * Math.sin(Math.PI * Math.min(1, 0.03 + v * 0.90)) ** 0.7 + 0.02, high: (v) => 1.35 * Math.sin(Math.PI * Math.min(1, 0.02 + v * 0.90)) ** 0.8 + 0.02, low: (v) => 1.15 * Math.sin(Math.PI * Math.min(1, 0.04 + v * 0.90)) ** 0.7 + 0.02, lift: (v) => 0.25 * Math.sin(Math.PI * v), square: 2.2 }), far = fine < 0.3;
  n.skin((u, v) => hull(u * Math.PI, v), 12, 22, PEARL); n.skin((u, v) => hull(Math.PI + u * Math.PI, v), 10, 22, SHADE);
  if (!far) { n.skin((u, v) => hull(0.32 + u * (Math.PI - 0.64), 0.16 + v * 0.26, 1.035), 10, 9, DEEP, OF.glass); for (const a of [0.32, Math.PI - 0.32]) n.edge((v) => hull(a, 0.15 + v * 0.28, 1.04), 0.06, 10, GOLD, OF.metal, 4); for (const a of [0.02, Math.PI - 0.02]) { n.edge((v) => hull(a, 0.03 + v * 0.94, 1.03), 0.075, 24, GOLD, OF.metal, 5); n.lit((v) => hull(a + (a < 1 ? -0.20 : 0.20), 0.30 + v * 0.52, 1.03), 0.16, 14, GLOW); } n.skin((u, v) => hull(Math.PI / 2 - 0.42 + u * 0.84, 0.50 + v * 0.40, 1.04), 5, 12, SEA); n.edge((v) => [0, 1.40 + 1.9 * v ** 1.4, 6 + 7.2 * v], (v) => 0.42 * (1 - v) ** 0.7 + 0.05, 10, PEARL, OF.shell, 8); }
  for (const s of [-1, 1]) {
    // (A sickle: out from its middle, then ahead, down to a point beside the bow.)
    const line = (v) => { const a = mix(0.1, 1.72, v); return [s * (1.0 + 8.6 * Math.sin(Math.min(Math.PI / 2, a * 0.98)) * (a < 1.57 ? 1 : 1 - 0.16 * (a - 1.57))), 0.1 - 1.3 * v * v + 0.5 * Math.sin(v * Math.PI), 6.6 - 13.8 * v ** 1.7]; }, chord = (v) => 3.7 * (1 - v) ** 0.75 + 0.18, wing = (c, v, up) => { const p = line(v), k = Math.sin(Math.PI * Math.min(1, 0.03 + c * 0.94)) ** 0.65 * (0.52 * (1 - v) ** 0.7 + 0.03); return [p[0] - s * (c - 0.5) * chord(v) * 0.75 * v ** 0.6, p[1] + (up ? k : -k * 0.8), p[2] + (c - 0.5) * chord(v) * (1 - 0.45 * v)]; };
    for (const up of [true, false]) n.skin((c, v) => wing(c, v, up), 6, 18, up ? PEARL : SHADE, OF.shell, { from: () => [s * 6, up ? -40 : 40, 0] });
    n.edge((v) => wing(0, v * 0.99, true), (v) => 0.10 * (1 - v * 0.5), 18, GOLD, OF.metal, 5); n.sheet((u, v) => { const p = wing(1, 0.05 + v * 0.9, true); return [p[0], p[1] + 0.02, p[2] + (u - 0.2) * 0.22]; }, 1, far ? 6 : 16, GLOW, OF.light);
    if (!far) { n.skin((c, v) => { const p = wing(0.24 + c * 0.42, 0.26 + v * 0.42, true); return [p[0], p[1] + 0.035, p[2]]; }, 3, 8, SEA, OF.shell, { from: () => [s * 6, -40, 0] }); n.edge((v) => [s * (0.25 + 0.95 * Math.sin(Math.PI * (0.18 + v * 0.75))), 0.12, -8.6 - 6.4 * v], (v) => 0.30 * (1 - v) ** 0.6 + 0.05, 14, PEARL, OF.shell, 8); n.edge((v) => [s * (0.25 + 0.95 * Math.sin(Math.PI * (0.18 + v * 0.75))) * 0.86, 0.14, -8.8 - 6.0 * v], 0.06, 12, GOLD, OF.metal, 4); }
    mouth(n, s * 1.15, -0.1, 14.6, 0.62);
  }
  // (The lens, held in a gold ring: it glows, and its light runs back along the hull.)
  const at = (u, v, r, z) => { const a = v * Math.PI; return [Math.cos(u * TURN) * Math.sin(a) * r, 0.14 + Math.sin(u * TURN) * Math.sin(a) * r, z + Math.cos(a) * r * 0.55]; }; n.skin((u, v) => at(u, v, 0.80, -11.6), 14, 8, "#bff4ff", OF.lamp, { from: () => [0, 0.14, -11.6] }); n.edge((v) => [Math.cos(v * TURN) * 0.92, 0.14 + Math.sin(v * TURN) * 0.92, -11.6], 0.14, 20, GOLD, OF.metal, 6); if (!far) mouth(n, 0, 0.65, 15.2, 0.42);
  return n.done();
};
/** The quay: a stem that hangs in the sky with four leaves of shell on it, two to each side, and at each of them room for a ship; a pearl in a hoop at its top. 300 m high; its berths are plan.js QUAY's. */
const quay = (fine) => {
  const n = ship(fine), far = fine < 0.3, M = 6.4, LEAVES = [[-15, 1], [-5, -1], [5, 1], [15, -1]].map(([h, side]) => [h * M - 4, side]), thick = (y) => 3.4 + 2.6 * Math.exp(-(((y - 20) / 95) ** 2)) + LEAVES.reduce((sum, [h]) => sum + 3.2 * Math.exp(-(((y - h) / 9) ** 2)), 0), top = 150, low = -142, end = (y) => Math.min(1, ((top - y) / 26) ** 0.6, ((y - low) / 44) ** 0.8), stem = (a, y, k = 1) => { const r = thick(y) * Math.max(0, end(y)) * k + 0.05; return [Math.cos(a) * r * 1.25, y, Math.sin(a) * r]; };
  n.skin((u, v) => stem(u * TURN, mix(low, top, v)), 18, 60, PEARL, OF.shell, { from: (v) => [0, mix(low, top, v), 0] });
  if (!far) { for (let k = 0; k < 6; k += 1) n.edge((v) => stem((k / 6) * TURN + 0.4, mix(low + 6, top - 4, v), 1.02), 0.32, 60, k % 2 ? GOLD : PEARL, k % 2 ? OF.metal : OF.shell, 5); for (let row = 0; row < 30; row += 1) for (let k = 0; k < 12; k += 1) { const y = -112 + row * 7.6; if (LEAVES.some(([h]) => Math.abs(h - y) < 9) || (row * 5 + k * 3) % 7 < 2) continue; const a = (k / 12) * TURN + 0.13; n.sheet((u, v) => stem(a + (u - 0.5) * 0.24, y + (v - 0.5) * 2.1, 1.03), 1, 1, "#fff0d6", OF.light); } }
  for (const s of [0, Math.PI]) n.edge((v) => stem(s + v * TURN * 1.5, mix(low + 26, top - 12, v), 1.05), far ? 0.6 : 0.34, far ? 26 : 90, GLOW, OF.light, 4);
  for (const [h, side] of LEAVES) {
    // (A leaf: a bent shell, wide in its middle, with gold on its edge, light under it, and a bridge to whoever lies there.)
    const S = 1.9, deep = (x) => 9.4 * Math.sqrt(Math.max(0, 1 - (Math.abs(x) / 33) ** 2.6)) + 0.2, back = (x) => -7.5 * Math.sqrt(Math.max(0, 1 - (Math.abs(x) / 33) ** 2)) - 0.1, P = (x, y, z) => [x * S, h + y * S + 1.1 * (Math.abs(x) / 33) ** 2 * S, side * z * S], on = (u) => (u - 0.5) * 65.8, from = () => [0, h - 3, 0];
    n.skin((u, v) => { const x = on(u); return P(x, 0.5 - 0.5 * Math.sin(v * Math.PI) * 0.8, mix(back(x), deep(x), v)); }, 30, 6, PEARL, OF.shell, { from: () => [0, h - 30, 0] }); n.skin((u, v) => { const x = on(u); return P(x, 0.4 - 4.4 * Math.sin(v * Math.PI) ** 0.8 * Math.sqrt(Math.max(0, 1 - (Math.abs(x) / 33) ** 2)), mix(back(x), deep(x), v)); }, 30, 9, SHADE, OF.shell, { from: () => [0, h + 60, 0] });
    n.edge((v) => { const x = on(0.005 + v * 0.99); return P(x, 0.45, deep(x)); }, 0.55, 40, GOLD, OF.metal, 5); n.lit((v) => { const x = on(0.03 + v * 0.94); return P(x, -0.25, deep(x) - 0.1); }, 0.9, 34, GLOW, [0, 1, 0]);
    if (!far) { n.edge((v) => { const x = on(0.02 + v * 0.96); return P(x, 0.5, back(x)); }, 0.4, 34, GOLD, OF.metal, 4); for (let k = 0; k < 15; k += 1) { const x = (k - 7) * 3.7; n.sheet((u, v) => P(x + (u - 0.5) * 1.5, -1.15 - v * 0.75, deep(x) * (1.0 - 0.10 * (0.4 + v))), 1, 1, "#fff0d6", OF.light, { flip: side > 0 }); n.skin((u, v) => P(x + (u - 0.5) * 2.1, 0.62, mix(-1, 6.2, v)), 1, 1, SEA, OF.shell, { from: () => [0, h - 30, 0] }); } }
    for (const x of [-15, 15]) { n.skin((u, v) => { const a = u * TURN; return [x * 1.6 + Math.cos(a) * 1.7, h + 3.4 + Math.sin(a) * 1.7, side * mix(6, 21.5, v)]; }, 12, 5, SEA, OF.glass, { from: () => [x * 1.6, h + 3.4, side * 14] }); for (const z of [8, 14.5, 21.3]) n.edge((v) => [x * 1.6 + Math.cos(v * TURN) * 1.85, h + 3.4 + Math.sin(v * TURN) * 1.85, side * z], 0.26, 14, GOLD, OF.metal, 4); if (!far) n.edge((v) => [x * 1.6, h + 5.2, side * mix(7, 20, v)], 0.16, 4, GLOW, OF.light, 4); }
  }
  // (At its top the pearl, and the hoop it hangs in.)
  const R = 17, y = top + 15; n.skin((u, v) => { const a = u * TURN, b = (v - 0.5) * Math.PI; return [Math.cos(a) * Math.cos(b) * 8, y + Math.sin(b) * 8, Math.sin(a) * Math.cos(b) * 8]; }, 24, 14, "#8fdcea", OF.lamp, { from: () => [0, y, 0] }); const ring = (a, r, z) => [Math.cos(a) * r, y + Math.sin(a) * r, z];
  for (const out of [1, -1]) n.skin((u, v) => ring(u * TURN, R + out * 0.9 * Math.sin(Math.PI * v) ** 0.6, (v - 0.5) * 7), 44, 5, out > 0 ? PEARL : SHADE, OF.shell, { from: () => (out > 0 ? [0, y, 0] : [0, y + 400, 0]) }); for (const z of [-3.5, 3.5]) n.edge((v) => ring(v * TURN, R, z), 0.4, 44, z > 0 ? GOLD : GLOW, z > 0 ? OF.metal : OF.light, 5); for (const s of [-1, 1]) n.edge((v) => [s * mix(7.6, 16.2, v), y, 0], 0.7, 2, PEARL, OF.shell, 6); n.edge((v) => [0, low + 4 - v * 16, 0], (v) => 0.5 * (1 - v) + 0.05, 4, GOLD, OF.metal, 6);
  return n.done();
};
const kinds = { ...Object.fromEntries(Object.entries(shipShapes()).map(([key, [make]]) => [key, make])), watch, quay };
// Which are wanted, how finely, how long, where their fire comes out: [x, y, z, half across], and how much larger than over the city: out here the small ones have room for a longer way.
const WANTED = { ray: [1.1, 10, [[0.62, 0.02, 1.95, 0.24], [-0.62, 0.02, 1.95, 0.24]], 1.5], pearl: [1.1, 9, [[0.55, 0, 3.25, 0.3], [-0.55, 0, 3.25, 0.3]], 1.45], watch: [1.15, 34, [[1.15, -0.1, 14.6, 0.56], [-1.15, -0.1, 14.6, 0.56], [0, 0.65, 15.2, 0.38]]], ferry: [1.15, 58, [[2, 0.3, 26.4, 0.86], [-2, 0.3, 26.4, 0.86], [0, 1.6, 26.6, 0.62]]], great: [1, 420, [[53, -2, 181, 2.4], [-53, -2, 181, 2.4]]], quay: [1, 330, []] };
fs.mkdirSync(out, { recursive: true });
for (const [key, [fine, long, engines, larger = 1]] of Object.entries(WANTED)) {
  const told = { key, long, larger, engines, parts: {} };
  for (const [name, much] of [["near", fine], ["far", 0.25]]) { const { attributes: { position, normal, dye, stuff }, index } = kinds[key](much), row = { points: position.count, corners: index.count }; told.parts[name] = row; for (const [what, one, As] of [["at", position, Float32Array], ["n", normal, Int8Array], ["dye", dye, Uint8Array], ["stuff", stuff, Float32Array], ["index", index, Uint32Array]]) fs.writeFileSync(path.join(out, `${key}-${name}-${what}`), Buffer.from(As.from(one.array).buffer)); }
  fs.writeFileSync(path.join(out, `${key}.json`), JSON.stringify(told));
}
