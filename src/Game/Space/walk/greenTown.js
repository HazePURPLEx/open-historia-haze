/*! Open Historia — a town on a world that has grown green, close enough to walk in: white houses under planted roofs, a stream with bridges, paths among trees © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// After a model of a small town in a park (Meshy, CC0): built after it, not loaded. ground/greenTown.js says where everything lies. Metres, x east, y up, z south.
import { BufferAttribute, BufferGeometry, Color, IcosahedronGeometry, InstancedBufferAttribute } from "three";
import { besideLine, linesOn, PATH, roomOnGreen, treesOnGreen, WHEELS } from "../ground/greenTown.js";
import { hash } from "../ground/land.js";
import { door, onWall } from "../human/furnish.js";
import { SHIPPED } from "../human/tones.js";
import { ACROSS, FLOOR, GROUND_FLOOR, hexagon } from "./plan.js";
import { builder, circle, KIND, rounded } from "./shapes.js";

const { printed, panel, metal, glass, wall, paving, grass, lamp, water, shop, solar, paint, blue, tinted } = KIND, { white: WHITE, dark: DARK, steel: STEEL, orange: ORANGE, blue: BLUE, warm: WARM, cool: COOL } = SHIPPED;
const PLATE = "#dddeda", PANE = "#56707e", FLAT = "#a9a59d", floorAt = (f) => GROUND_FLOOR + f * FLOOR;
/** The green of what grows close to the ground: the world's own where it has a theme (worldThemes.js). */
export const greensOf = (theme) => ({ lawn: theme?.grows?.open || "#4a6b28", leafy: theme?.blades?.[0] || "#55762c" });
// The same green in the shade of its own leaves.
const shade = (hex) => `#${new Color(hex).multiplyScalar(0.5).getHexString()}`;
const roundly = (x, z, w, d, r, steps = 5) => (k = 0) => rounded(x, z, w + k, d + k, Math.max(0.02, r + k), 0, steps);

// --- The houses
// A trough with plants along the edge of a floor.
const trough = (b, line, y, trees, every, seed, r = 0.55) => { const out = line(), in_ = line(-0.85); b.walls(out, y, y + 0.5, panel, PLATE).walls(in_, y, y + 0.5, panel, PLATE, { inside: true }).band(out, line(-0.14), y + 0.5, panel, WHITE).band(line(-0.14), in_, y + 0.42, grass, b.green.leafy); const mid = line(-0.48); let left = 0; mid.forEach(([x, z], n) => { const [a, c] = mid[(n + 1) % mid.length], long = Math.hypot(a - x, c - z); for (; left < long; left += every * (0.7 + 0.6 * hash(n, Math.round(left * 9), seed))) trees.push({ x: x + ((a - x) * left) / long, y: y + 0.42, z: z + ((c - z) * left) / long, r: r * (0.65 + 0.7 * hash(n, Math.round(left * 7), seed + 1)), bush: true }); left -= long; }); };
// (Its glass begins where the trough ends: two walls in one place would tear each other.)
const rail = (b, line, y) => { b.walls(line(), y, y + 0.8, tinted, "#5c7480").walls(line(0.02), y + 0.8, y + 0.85, metal, STEEL).band(line(0.02), line(-0.05), y + 0.85, metal, STEEL); };

const KINDS = {
  // Round, every floor a white ring that reaches out further on one side than on the other, with plants along its edge; a garden and a mast on top.
  rings(b, h, trees) {
    const N = h.floors, luck = (h.luck * 7.7) % 1, seed = Math.round(h.x * 3 + h.z), ring = (f, k = 0) => { const a = f * 1.15 + h.luck * 6, off = f === N - 1 ? 0 : 0.8, r = h.w * (0.86 + 0.13 * Math.sin(f * 1.7 + h.luck * 9)) + k; return circle(h.x + Math.cos(a) * off, h.z + Math.sin(a) * off, r, 40); }, core = circle(h.x, h.z, h.w - 2.4, 36);
    b.block(circle(h.x, h.z, h.w - 0.6, 40), 0, 0.12, printed, b.clays[2], { top: paving, lid: "#bdb7ac" }).walls(circle(h.x, h.z, h.w - 2.1, 36), 0.12, 0.45, printed, b.clays[2]).walls(circle(h.x, h.z, h.w - 2.1, 36), 0.45, GROUND_FLOOR - 0.3, shop, PLATE, { luck });
    for (let n = 0; n < 8; n += 1) { const a = ((n + 0.5) / 8) * Math.PI * 2; b.bar([h.x + Math.cos(a) * (h.w - 1.3), 0.12, h.z + Math.sin(a) * (h.w - 1.3)], [h.x + Math.cos(a) * (h.w - 1.9), GROUND_FLOOR - 0.2, h.z + Math.sin(a) * (h.w - 1.9)], 0.2, panel, WHITE, { sides: 12 }); }
    b.walls(core, GROUND_FLOOR, floorAt(N - 1), glass, "#6f8894", { luck });
    for (let f = 0; f < N; f += 1) { const y = floorAt(f), line = (k = 0) => ring(f, k); b.walls(line(-0.35), y - 0.5, y - 0.3, panel, PLATE).flat(line(-0.35), y - 0.5, panel, PLATE, { down: true }).band(line(0), line(-0.35), y - 0.3, panel, PLATE).block(line(), y - 0.3, y + 0.05, panel, PLATE, { luck, top: paving, lid: FLAT }).walls(line(-0.33), y - 0.42, y - 0.36, lamp, WARM); trough(b, line, y + 0.05, trees, 1.15, seed + f, 0.6); }
    const top = floorAt(N - 1); b.block(circle(h.x, h.z, h.w * 0.42, 32), top, top + 2.9, glass, "#6f8894", { luck }).lathe(h.x, h.z, [[top + 2.8, h.w * 0.42], [top + 2.8, h.w * 0.56], [top + 3.15, h.w * 0.56], [top + 3.6, h.w * 0.3], [top + 3.7, 0.01]], panel, PLATE, { sides: 36 }).bar([h.x, top + 3.5, h.z], [h.x, top + 9, h.z], 0.09, metal, STEEL, { r2: 0.03, sides: 8 }).box(h.x, h.z, 0.09, 0.09, top + 8.9, top + 9.1, lamp, BLUE);
    trees.push({ x: h.x + h.w * 0.62, y: top + 0.3, z: h.z, r: 1.3, kind: 0 }, { x: h.x - h.w * 0.35, y: top + 0.3, z: h.z + h.w * 0.52, r: 1.1, kind: 0 });
  },
  // Glass in a white frame with round shoulders, and in each of its wide sides an arch as high as the house, planted from floor to floor.
  arch(b, h, trees) {
    const N = h.floors, H = floorAt(N - 1), luck = (h.luck * 7.7) % 1, line = roundly(h.x, h.z, h.w, h.d, 1.5), top = H + 1.1; b.block(line(0.9), 0, 0.14, printed, b.clays[2], { top: paving, lid: "#bdb7ac" }).walls(line(-0.5), 0.14, 0.45, printed, b.clays[2]).walls(line(-0.5), 0.45, GROUND_FLOOR - 0.35, shop, PLATE, { luck }).walls(line(-0.45), GROUND_FLOOR, H, blue, PANE, { luck });
    for (let f = 0; f < N; f += 1) { const y = floorAt(f); b.block(line(f ? -0.28 : 0.25), y - (f ? 0.16 : 0.4), y + 0.14, panel, PLATE, { under: true }); }
    for (const [sx, sz] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) b.block(rounded(h.x + sx * (h.w - 0.75), h.z + sz * (h.d - 0.75), 0.85, 0.85, 0.75), 0, H, panel, PLATE, { luck });
    // (The roof bends down over its short sides.)
    b.sheet((u, v) => { const a = (u * 2 - 1), k = Math.abs(a) ** 5; return [h.x + a * (h.w + 0.18), top + 0.5 - k * 2.2, h.z + (1 - 2 * v) * (h.d + 0.18)]; }, 30, 1, panel, PLATE, { thick: 0.45, skin: (u, v) => [u * h.w * 2, v * h.d * 2] }); b.walls(line(-0.4), H, top - 0.4, panel, PLATE);
    for (let n = 0; n < 5; n += 1) { const x = h.x + (n - 2) * h.w * 0.29; b.quad([[x - h.w * 0.13, top + 0.62, h.z + h.d * 0.75], [x + h.w * 0.13, top + 0.62, h.z + h.d * 0.75], [x + h.w * 0.13, top + 1.25, h.z - h.d * 0.7], [x - h.w * 0.13, top + 1.25, h.z - h.d * 0.7]], solar, "#ffffff", { both: true }); for (const s of [-1, 1]) b.bar([x + s * h.w * 0.1, top + 0.4, h.z - h.d * 0.66], [x + s * h.w * 0.1, top + 1.2, h.z - h.d * 0.66], 0.03, metal, STEEL); }
    const half = h.w * 0.56, spring = H * 0.72, wide = (y) => (y < spring ? half : half * Math.sqrt(Math.max(0, 1 - ((y - spring) / (H * 0.2)) ** 2))), crown = spring + H * 0.2;
    for (const s of [-1, 1]) {
      const z = (o) => h.z + s * (h.d + o), steps = 26, at = (t) => { const a = t * Math.PI; return [Math.cos(a) * half, spring + Math.sin(a) * H * 0.2]; }; for (const e of [-1, 1]) b.box(h.x + e * half, z(0.05), 0.3, 0.45, GROUND_FLOOR, spring, panel, WHITE); for (let n = 0; n < steps; n += 1) { const [x0, y0] = at(n / steps), [x1, y1] = at((n + 1) / steps); b.bar([h.x + x0, y0, z(0.05)], [h.x + x1, y1, z(0.05)], 0.42, panel, WHITE, { sides: 8 }); }
      b.sheet((u, v) => { const y = GROUND_FLOOR + (crown - GROUND_FLOOR) * v, a = (u * 2 - 1) * wide(y) * s; return [h.x + a, y, z(-0.12)]; }, 8, 24, grass, shade(b.green.leafy), { skin: (u, v) => [u * half * 2, v * H] });
      for (let f = 1; f < N; f += 1) { const y = floorAt(f), w = wide(y + 0.5) - 0.2; if (w < 0.7) break; b.box(h.x, z(0.2), w, 0.5, y - 0.12, y + 0.42, panel, PLATE, { top: grass, lid: b.green.leafy }); for (let n = 0, many = Math.max(3, Math.round(w * 2.6)); n < many; n += 1) { const v = 0.6 + 0.6 * hash(n, f, 147 + s); trees.push({ x: h.x + ((n + 0.5) / many - 0.5) * 2 * w, y: y + 0.36, z: z(0.3), r: 0.36 + 0.34 * hash(n, f, 146 + s), bush: true, hue: [v * (0.8 + 0.4 * hash(n, f, 148)), v, v * 0.8] }); } }
      b.box(h.x, z(0.5), 0.05, 0.02, 1, 1.1, paint, ORANGE);
    }
    b.walls(line(0.27), GROUND_FLOOR - 0.2, GROUND_FLOOR - 0.13, lamp, BLUE);
  },
  // A low house: cast walls below, a white floor over them that stands out, a roof like a wave with solar panels, or one with a garden.
  villa(b, h, trees) {
    const f = h.look ? 1 : -1, luck = (h.luck * 7.7) % 1, clay = b.clays[2], N = h.floors, line = roundly(h.x, h.z, h.w, h.d, 1.2), low = roundly(h.x, h.z, h.w - 0.7, h.d - 0.7, 0.8), first = 3.7, up = (n) => first + (n - 1) * FLOOR, put = (l, s, w, d, y0, y1, kind, hex, how) => b.box(h.x + l, h.z + f * s, w, d, y0, y1, kind, hex, how);
    b.block(line(0.5), 0, 0.12, printed, b.clays[2], { top: paving, lid: "#bdb7ac" }).walls(low(), 0.12, first - 0.3, printed, clay, { luck });
    // Its front: a wide window with a room behind it on one side, its door on the other.
    const side = h.luck > 0.5 ? 1 : -1, gx = side * h.w * 0.34, gw = h.w * 0.44, face = h.d - 0.7; put(gx, face, gw + 0.12, 0.1, 0.12, first - 0.3, metal, DARK); b.quad([[h.x + gx - f * gw, 0.25, h.z + f * (face + 0.12)], [h.x + gx + f * gw, 0.25, h.z + f * (face + 0.12)], [h.x + gx + f * gw, first - 0.42, h.z + f * (face + 0.12)], [h.x + gx - f * gw, first - 0.42, h.z + f * (face + 0.12)]], glass, "#7d97a3", { luck: luck * 0.98 }); for (const l of [-0.33, 0.33]) put(gx + l * gw * 2, face + 0.12, 0.035, 0.05, 0.12, first - 0.3, metal, DARK);
    door(onWall(b, { a: [h.x - f * h.w, h.z + f * face], way: [f, 0], out: [0, f] }), h.w - side * h.w * 0.5 * f, h.luck > 0.3 ? "#4b5157" : ORANGE, luck);
    // Its back: two windows, a long one and a small one, and a trough of white plate with plants between them.
    const back = -(h.d - 0.7); for (const [l, w, low_] of [[-side * h.w * 0.3, h.w * 0.32, 0.9], [side * h.w * 0.46, h.w * 0.17, 1.5]]) { put(l, back, w + 0.1, 0.09, low_ - 0.1, first - 0.55, metal, DARK); b.quad([[h.x + l + f * w, low_, h.z + f * (back - 0.11)], [h.x + l - f * w, low_, h.z + f * (back - 0.11)], [h.x + l - f * w, first - 0.65, h.z + f * (back - 0.11)], [h.x + l + f * w, first - 0.65, h.z + f * (back - 0.11)]], glass, "#7d97a3", { luck: (luck * 5.3) % 1 }); put(l, back - 0.11, 0.03, 0.04, low_ - 0.1, first - 0.55, metal, DARK); }
    put(-side * h.w * 0.3, back - 0.5, h.w * 0.34, 0.34, 0.12, 0.66, panel, PLATE, { top: grass, lid: b.green.leafy }); for (let n = 0; n < 6; n += 1) trees.push({ x: h.x - side * h.w * 0.3 + ((n + 0.5) / 6 - 0.5) * h.w * 0.64, y: 0.55, z: h.z + f * (back - 0.5), r: 0.28 + 0.14 * hash(n, Math.round(h.x), 166), bush: true });
    for (const s of [-1, 1]) for (const z of [-0.45, 0.4]) { b.box(h.x + s * (h.w - 0.7), h.z + z * h.d, 0.05, 0.75, 1.1, 2.6, metal, DARK); b.box(h.x + s * (h.w - 0.67), h.z + z * h.d, 0.05, 0.67, 1.18, 2.52, tinted, "#50636d"); }
    for (let n = 1; n < N; n += 1) {
      const y = up(n), back = n === 1 ? 0 : 1.7, own = roundly(h.x, h.z - f * back * 0.6, h.w - back * 0.5, h.d - back * 0.6, 1.4); b.block(own(0.25), y - 0.34, y + 0.06, panel, PLATE, { under: true, luck, top: paving, lid: FLAT }).walls(own(0.27), y - 0.2, y - 0.14, lamp, n === 1 ? BLUE : WARM).walls(own(-0.9), y + 0.06, y + FLOOR - 0.3, wall, PLATE, { luck: 0.5 + luck / 2 }); trough(b, own, y + 0.06, trees, 0.9, Math.round(h.x + n * 9), 0.27); rail(b, (k = 0) => own(k - 0.05), y + 0.56);
    }
    const y = up(N) - 0.3, own = roundly(h.x, h.z, h.w - (N > 2 ? 0.8 : 0), h.d - (N > 2 ? 0.9 : 0), 1.2), W = h.w + 0.5, D = h.d + 0.5;
    if (h.luck < 0.6) {
      const at = (u) => y + 0.55 + 0.75 * Math.sin((u * 1.35 + 0.05) * Math.PI) + 0.2; b.sheet((u, v) => [h.x + side * (u * 2 - 1) * W * (side > 0 ? 1 : 1), at(u), h.z + (1 - 2 * v) * D * side], 26, 1, panel, PLATE, { thick: 0.28, skin: (u, v) => [u * W * 2, v * D * 2] });
      b.block(own(-1.2), y - 0.1, y + 0.32, panel, PLATE, { luck }); for (let n = 0; n < 9; n += 1) { const u = 0.12 + n * 0.095; b.bar([h.x + side * (u * 2 - 1) * W, y + 0.2, h.z - D * 0.72], [h.x + side * (u * 2 - 1) * W, at(u) - 0.2, h.z - D * 0.72], 0.04, metal, STEEL).bar([h.x + side * (u * 2 - 1) * W, y + 0.2, h.z + D * 0.72], [h.x + side * (u * 2 - 1) * W, at(u) - 0.2, h.z + D * 0.72], 0.04, metal, STEEL); }
      for (let n = 0; n < 5; n += 1) for (const s of [-0.45, 0.45]) { const u0 = 0.14 + n * 0.1, u1 = u0 + 0.088, x = (u) => h.x + side * (u * 2 - 1) * W, c = [[x(u0), at(u0) + 0.06, h.z + s * D + D * 0.38], [x(u1), at(u1) + 0.06, h.z + s * D + D * 0.38], [x(u1), at(u1) + 0.06, h.z + s * D - D * 0.38], [x(u0), at(u0) + 0.06, h.z + s * D - D * 0.38]]; b.quad(c, solar, "#ffffff", { both: true }); }
    } else {
      b.block(own(0.3), y - 0.1, y + 0.3, panel, PLATE, { under: true, luck, top: grass, lid: b.green.leafy }); trough(b, (k) => own(0.3 + (k || 0)), y + 0.3, trees, 1.3, Math.round(h.z), 0.5); b.box(h.x - side * h.w * 0.3, h.z, 1.5, 1.2, y + 0.3, y + 1.9, panel, WHITE, { r: 0.4 }); for (let n = 0; n < 3; n += 1) { const x = h.x + side * (h.w * 0.1 + n * 1.5); b.quad([[x - 0.68, y + 0.6, h.z + 1.2], [x + 0.68, y + 0.6, h.z + 1.2], [x + 0.68, y + 1.35, h.z - 1.1], [x - 0.68, y + 1.35, h.z - 1.1]], solar, "#ffffff", { both: true }).bar([x, y + 0.3, h.z - 1], [x, y + 1.3, h.z - 1], 0.04, metal, STEEL); }
    }
  },
  // The glasshouse: its frame and its panes are set by the scene (`glasshouses` below); here its foot, its way in, and what grows inside.
  glasshouse(b, h, trees) {
    const f = h.look ? 1 : -1, r = h.w; b.walls(circle(h.x, h.z, r + 0.15, 56), 0, 0.55, printed, b.clays[2]).walls(circle(h.x, h.z, r - 0.15, 56), 0, 0.55, panel, PLATE, { inside: true }).band(circle(h.x, h.z, r + 0.15, 56), circle(h.x, h.z, r - 0.15, 56), 0.55, panel, WHITE).walls(circle(h.x, h.z, r + 0.16, 56), 0.42, 0.47, lamp, BLUE).hold(circle(h.x, h.z, r, 40)).flat(circle(h.x, h.z, r - 0.2, 40), 0.03, grass, b.green.lawn).box(h.x, h.z, 0.8, r - 0.3, 0, 0.06, paving, "#c4beb2");
    b.box(h.x, h.z + f * (r + 0.5), 1.45, 1.15, 2.75, 2.95, panel, PLATE, { r: 0.2 }); for (const e of [-1, 1]) b.box(h.x + e * 1.35, h.z + f * (r + 0.5), 0.1, 1.05, 0, 2.75, panel, PLATE).box(h.x + e * 0.62, h.z + f * (r + 1.1), 0.58, 0.02, 0.1, 2.6, tinted, "#5c7480").box(h.x + e * 0.62, h.z + f * (r + 1.1), 0.6, 0.03, 0.02, 0.12, metal, DARK).box(h.x + e * 0.05, h.z + f * (r + 1.1), 0.03, 0.035, 0.02, 2.7, metal, DARK); b.box(h.x, h.z + f * (r + 1.1), 1.25, 0.035, 2.6, 2.7, metal, DARK).box(h.x, h.z + f * (r + 1.66), 1.1, 0.01, 2.8, 2.9, lamp, COOL);
    for (let n = 0; n < 9; n += 1) { const a = n * 0.7 + 0.35, k = r * (0.42 + 0.22 * (n % 3)); if (Math.abs(Math.cos(a) * k) < 1.7) continue; trees.push({ x: h.x + Math.cos(a) * k, y: 0.02, z: h.z + Math.sin(a) * k, r: (n % 2 ? 1.5 : 1.1) * (1.25 - k / r * 0.6), kind: n % 5 }); } for (let n = 0; n < 34; n += 1) { const a = n * 2.4, k = r * (0.32 + 0.6 * hash(n, 3, 147)); if (Math.abs(Math.cos(a) * k) < 1.35) continue; trees.push({ x: h.x + Math.cos(a) * k, y: 0, z: h.z + Math.sin(a) * k, r: 0.4 + 0.55 * hash(n, 4, 147), bush: true }); }
  },
};
export const greenHouse = (b, h, trees) => KINDS[h.kind](b, h, trees);
export const isGreenHouse = (h) => h.kind in KINDS;

// The round frame and the panes of a glasshouse, one metre across its foot to each side.
let net = null;
const glasshouseNet = () => {
  if (net) return net; const ball = new IcosahedronGeometry(1, 2), p = ball.attributes.position, edges = new Map(), faces = [], key = (v) => v.map((w) => Math.round(w * 500)).join();
  for (let n = 0; n < p.count; n += 3) {
    const f = [0, 1, 2].map((k) => [p.getX(n + k), p.getY(n + k), p.getZ(n + k)]); if (f.every((v) => v[1] < 0.02)) continue;
    const own = f.map(([x, y, z]) => { if (y >= 0) return [x, y, z]; const l = Math.hypot(x, z) || 1; return [x / l, 0, z / l]; }); faces.push(own);
    own.forEach((v, k) => { const w = own[(k + 1) % 3], a = key(v), c = key(w); if (a !== c && (v[1] > 0.001 || w[1] > 0.001)) edges.set(a < c ? `${a}|${c}` : `${c}|${a}`, [v, w]); });
  }
  ball.dispose(); net = { edges: [...edges.values()], faces }; return net;
};
/** All the glasshouses of a town, `rows` [{ x, z, r }]: { frame, glass }, its panes for scene.js's paneStuff. */
export const glasshouses = (rows) => {
  const { edges, faces } = glasshouseNet(), b = builder(), pos = [], nor = [], luck = [];
  for (const { x, z, r } of rows) {
    const at = ([p, q, s], k = 1) => [x + p * r * k, 0.55 + q * r * 0.92 * k, z + s * r * k]; for (const [v, w] of edges) b.bar(at(v), at(w), 0.055, panel, WHITE, { sides: 6 });
    faces.forEach((f, n) => { const c = f.map((v) => at(v, 0.995)), [a, d, e] = c, u = d.map((v, k) => v - a[k]), w = e.map((v, k) => v - a[k]), m = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...m); if (l < 1e-6) return; for (const v of c) { pos.push(...v); nor.push(...m.map((k) => k / l)); luck.push(hash(n, 3, 9)); } });
  }
  const glass = new BufferGeometry(); glass.setAttribute("position", new BufferAttribute(Float32Array.from(pos), 3)); glass.setAttribute("normal", new BufferAttribute(Float32Array.from(nor), 3)); glass.setAttribute("luck", new BufferAttribute(Float32Array.from(luck), 1)); glass.setAttribute("ways", new InstancedBufferAttribute(new Float32Array(1), 1));
  return { frame: b.done(), glass };
};

// --- Wind wheels on the plots of power
const { high: HIGH, blade: LONG } = WHEELS;
/** Their towers, on the plot at `mid`. Gives where each wheel turns: [{ x, y, z, luck }]. */
export const windTowers = (b, mid) => WHEELS.at.map(([x, z], n) => { const X = mid.x + x, Z = mid.z + z; b.lathe(X, Z, [[0, 1.25], [0.5, 1.25], [0.55, 0.95], [HIGH - 0.9, 0.5], [HIGH - 0.8, 0.01]], panel, WHITE, { sides: 24 }).lathe(X, Z, [[2.2, 0.93], [2.75, 0.925]], paint, ORANGE, { sides: 24 }).box(X, Z + 0.35, 0.62, 1.75, HIGH - 0.62, HIGH + 0.62, panel, PLATE, { r: 0.3 }).box(X, Z - 0.9, 0.08, 0.08, HIGH + 0.62, HIGH + 0.8, lamp, BLUE); return { x: X, y: HIGH, z: Z + 2.45, luck: hash(n, Math.round(X), 165) }; });
/** One wheel, round its own middle: it turns round z. */
export const windWheel = () => {
  const b = builder(); for (let k = 0; k < 10; k += 1) { const a = (k / 10) * 1.571, c = ((k + 1) / 10) * 1.571; b.bar([0, 0, -0.35 + Math.sin(a) * 1.05], [0, 0, -0.35 + Math.sin(c) * 1.05 + 0.001], 0.52 * Math.cos(a) + 0.01, panel, PLATE, { sides: 20, r2: 0.52 * Math.cos(c) + 0.01 }); }
  for (let n = 0; n < 3; n += 1) {
    const a = (n / 3) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), wide = (t) => (t < 0.05 ? 0.24 : t < 0.2 ? 0.24 + 0.42 * Math.sin(((t - 0.05) / 0.15) * 1.571) : 0.66 * (1 - ((t - 0.2) / 0.8) * 0.82));
    // (A blade is thick at its middle and thin at both edges, and twisted: steep at the hub, nearly flat at its tip.)
    for (const side of [1, -1]) b.sheet((u, v) => { const l = 0.3 + (LONG - 0.3) * v, w = wide(v) * (1 - v ** 14), q = (u * 2 - 1) * side, turn = 0.42 * (1 - v) ** 1.5, thick = side * (0.2 * (1 - v) + 0.03) * Math.sqrt(Math.max(0, 1 - q * q)), across = w * q * Math.cos(turn) + 0.12 * w, deep = w * q * Math.sin(turn) + thick; return [c * across - s * l, s * across + c * l, deep]; }, 8, 26, panel, WHITE, { skin: (u, v) => [u, v * LONG] });
  }
  return b.done();
};

// --- The ground between them
// Both sides of a line `half` wide, or as wide as it says itself, and a little more (`k`).
const edges = (rows, half, k = 0) => rows.map(([x, z, own = half], n) => { const [ax, az] = rows[Math.max(0, n - 1)], [bx, bz] = rows[Math.min(rows.length - 1, n + 1)], l = Math.hypot(bx - ax, bz - az) || 1, r = own + k; return [[x - ((bz - az) / l) * r, z + ((bx - ax) / l) * r], [x + ((bz - az) / l) * r, z - ((bx - ax) / l) * r]]; });
const strip = (b, a, c, y, kind, hex) => { for (let n = 1; n < a.length; n += 1) b.quad([[a[n - 1][0], y, a[n - 1][1]], [a[n][0], y, a[n][1]], [c[n][0], y, c[n][1]], [c[n - 1][0], y, c[n - 1][1]]], kind, hex, { flat: true }); };
/** Where the low lamps along its paths stand, from its middle: [[x, z], …]. */
export const pathLamps = (at) => {
  const { paths, bridges } = linesOn(at), { path, house } = roomOnGreen(at), dry = ([x, z]) => bridges.every((one) => Math.hypot(x - one.x, z - one.z) > one.half + 0.6);
  return paths.flatMap((row, k) => { const side = edges(row, PATH, 0.4), out = []; for (let n = 3; n < row.length - 2; n += 7) { const [x, z] = side[n][(n + k) % 2]; if (dry(row[n]) && path(x, z) >= 0.2 && house(x, z) >= 0.5) out.push([x, z]); } return out; });
};
/** Lawn, stream, bridges, paths, trees and small lamps of a plot at `mid`. Gives free(x, z): whether grass can grow there. */
export const greenYard = (b, mid, at, trees) => {
  const { stream, paths, bridges, square } = linesOn(at), X = (x) => mid.x + x, Z = (z) => mid.z + z, set = (rows) => rows.map(([x, z]) => [X(x), Z(z)]), stone = b.clays[2];
  // The stream, but for where a bridge lies over it, its banks of cast stone, and reeds.
  const on = ([x, z]) => bridges.some((one) => { const c = Math.cos(one.turn), s = Math.sin(one.turn), l = (x - one.x) * c + (z - one.z) * s, w = (z - one.z) * c - (x - one.x) * s; return Math.abs(l) < one.half && Math.abs(w) < PATH + 0.75; });
  const wet = edges(stream, 0), bank = edges(stream, 0, 0.42), pieces = []; let run = []; stream.forEach((one, n) => { if (on(one)) { if (run.length > 1) pieces.push(run); run = []; } else run.push(n); }); if (run.length > 1) pieces.push(run);
  for (const piece of pieces) for (let k = 1; k < piece.length; k += 1) { const [n, m] = [piece[k - 1], piece[k]]; for (let j = 0; j < 3; j += 1) { const mix = (n_, t) => [X(wet[n_][0][0] + (wet[n_][1][0] - wet[n_][0][0]) * t), 0.03, Z(wet[n_][0][1] + (wet[n_][1][1] - wet[n_][0][1]) * t)], c = [mix(n, j / 3), mix(m, j / 3), mix(m, (j + 1) / 3), mix(n, (j + 1) / 3)]; up(b, c, water, "#ffffff"); } }
  for (const s of [0, 1]) for (let n = 1; n < stream.length; n += 1) { if (on(stream[n]) || on(stream[n - 1])) continue; const p = [wet[n - 1][s], wet[n][s], bank[n][s], bank[n - 1][s]], high = 0.16 + 0.1 * hash(n, s + at, 148); up(b, p.map(([x, z]) => [X(x), high, Z(z)]), printed, stone); for (const [a, c] of [[p[0], p[1]], [p[2], p[3]]]) b.quad([[X(a[0]), 0, Z(a[1])], [X(c[0]), 0, Z(c[1])], [X(c[0]), high, Z(c[1])], [X(a[0]), high, Z(a[1])]], printed, stone, { both: true }); if (hash(n, s + at, 149) < 0.42) for (let k = 0; k < 4; k += 1) { const a = k * 2.1 + n, o = k ? 0.42 : 0, v = 0.72 + 0.4 * hash(n, k, 151); trees.push({ x: X(bank[n][s][0]) + Math.cos(a) * o, y: 0.03, z: Z(bank[n][s][1]) + Math.sin(a) * o, r: (k ? 0.36 : 0.55) + 0.2 * hash(n, s + k, 150), bush: true, hue: [v * 0.95, v, v * 0.85] }); } }
  for (const [n, s] of [[0, -1], [stream.length - 1, 1]]) { const [x, z, r] = stream[n], [ax, az] = stream[n + (n ? -1 : 1)], a = Math.atan2(z - az, x - ax), arc = Array.from({ length: 13 }, (_, k) => { const t = a - Math.PI / 2 + (k / 12) * Math.PI; return [x + Math.cos(t) * r, z + Math.sin(t) * r]; }); b.flat(set(arc), 0.03, water, "#ffffff"); for (let k = 0; k < 9; k += 1) { const t = a - Math.PI / 2 + ((k + 0.5) / 9) * Math.PI, q = r + 0.3 * hash(k, at + s, 151); b.box(X(x + Math.cos(t) * q), Z(z + Math.sin(t) * q), 0.42 + 0.2 * hash(k, at, 152), 0.34, 0, 0.18 + 0.2 * hash(k, at, 153), printed, stone, { r: 0.25, turn: t }); } }
  // Paths with a thin edge, and the small square.
  for (const path of paths) { const row = path.filter((one) => !on(one) || true), a = edges(row, PATH), c = edges(row, PATH, 0.12); strip(b, set(c.map((p) => p[0])), set(c.map((p) => p[1])), 0.014, paint, "#8b8780"); strip(b, set(a.map((p) => p[0])), set(a.map((p) => p[1])), 0.026, paving, "#c4beb2"); }
  b.flat(circle(X(square[0]), Z(square[1]), square[2] + 0.15, 40), 0.018, paint, "#8b8780").flat(circle(X(square[0]), Z(square[1]), square[2], 40), 0.03, paving, "#c4beb2");
  // Bridges: a flat deck between two white sides that rise in a bow, with a line of light along their foot.
  for (const { x, z, turn, half } of bridges) {
    const c = Math.cos(turn), s = Math.sin(turn), at_ = (l, y, w) => [X(x + c * l - s * w), y, Z(z + s * l + c * w)], N = 18, bow = (n) => 0.12 + 1.0 * Math.sin((n / N) * Math.PI), l = (n) => -half + (2 * half * n) / N; up(b, [at_(-half, 0.04, -PATH - 0.5), at_(half, 0.04, -PATH - 0.5), at_(half, 0.04, PATH + 0.5), at_(-half, 0.04, PATH + 0.5)], panel, "#bdbbb5");
    for (const e of [-1, 1]) for (let n = 0; n < N; n += 1) { const w0 = e * (PATH + 0.45), w1 = e * (PATH + 0.75), [a0, a1, y0, y1] = [l(n), l(n + 1), bow(n), bow(n + 1)]; for (const w of [w0, w1]) b.quad([at_(a0, 0, w), at_(a1, 0, w), at_(a1, y1, w), at_(a0, y0, w)], panel, PLATE, { both: true }); b.quad([at_(a0, y0, w0), at_(a1, y1, w0), at_(a1, y1, w1), at_(a0, y0, w1)], panel, WHITE, { both: true }); b.quad([at_(a0, 0.09, e * (PATH + 0.44)), at_(a1, 0.09, e * (PATH + 0.44)), at_(a1, 0.13, e * (PATH + 0.44)), at_(a0, 0.13, e * (PATH + 0.44))], lamp, BLUE, { both: true }); }
  }
  // Trees in groups of one kind, thicker towards the edge; bushes at their feet.
  const { edge, house, path, clear } = roomOnGreen(at), stand = treesOnGreen(at); for (const { x, z, r } of stand) trees.push({ x: X(x), y: 0, z: Z(z), r, kind: Math.floor(5 * hash(Math.round(x / 17) + 9, Math.round(z / 17) + at, 157)) });
  for (let n = 0, many = 0; n < 420 && many < 80; n += 1) { const a = hash(n, at, 158) * 6.283, k = 56 * Math.sqrt(hash(n, at, 159)), x = Math.cos(a) * k, z = Math.sin(a) * k; if (!clear(x, z, 0.7) || (path(x, z) > 2.4 && house(x, z) > 1.7 && hash(n, at, 160) < 0.7)) continue; many += 1; for (let q = 0; q < 3; q += 1) trees.push({ x: X(x + (hash(n, q, 161) - 0.5) * 1.5), y: -0.05, z: Z(z + (hash(n, q, 162) - 0.5) * 1.5), r: 0.32 + 0.45 * hash(n, q, 163), bush: true }); }
  // Low lamps along the paths, and benches of white plate that look at the water.
  for (const [x, z] of pathLamps(at)) b.box(X(x), Z(z), 0.055, 0.055, 0, 0.82, metal, DARK, { r: 0.02 }).box(X(x), Z(z), 0.058, 0.058, 0.68, 0.76, lamp, WARM);
  const banked = edges(stream, 0, 1.5); for (const n of [5, 11, 17, 24, 30]) for (const s of [0, 1]) { if (!banked[n]) continue; const [x, z] = banked[n][s], [wx, wz] = stream[n]; if (path(x, z) < 1.1 || house(x, z) < 1 || on(stream[n]) || hash(n, at + s, 164) < 0.45 || stand.some((one) => Math.hypot(one.x - x, one.z - z) < 1.1)) continue; const turn = Math.atan2(wz - z, wx - x) + Math.PI / 2, c = Math.cos(turn), q = Math.sin(turn); b.box(X(x), Z(z), 0.95, 0.24, 0.4, 0.47, panel, WHITE, { turn, r: 0.05 }); for (const e of [-0.65, 0.65]) b.box(X(x + c * e), Z(z + q * e), 0.05, 0.2, 0, 0.4, metal, DARK, { turn }); }
  return (x, z) => { const a = x - mid.x, c = z - mid.z; return edge(a, c) > 0.5 && house(a, c) > 0.65 && path(a, c) > 0.12 && besideLine(stream, a, c) > 0.5 && Math.hypot(a - square[0], c - square[1]) > square[2] + 0.2; };
};
// Four corners that lie flat and look up, whichever way round they were given.
const up = (b, c, kind, hex) => { const [p, q, , s] = c, y = (q[2] - p[2]) * (s[0] - p[0]) - (q[0] - p[0]) * (s[2] - p[2]); b.quad(y > 0 ? c : [...c].reverse(), kind, hex); };

/** The ground all of it lies on. */
export const greenGround = (b, at) => b.flat(hexagon(at, 0.904), 0.004, grass, b.green.lawn);
