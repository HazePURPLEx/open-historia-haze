/*! Open Historia — the bare ground of a mine, a building site and a first camp © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Nobody has paved it: it is the world's own ground (groundLook.js), trodden hard where people and wheels go, with their prints in it, and small stones lie where nobody walks.
import { BufferAttribute, BufferGeometry, CanvasTexture, Color, DataTexture, DoubleSide, InstancedMesh, LinearFilter, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, NoColorSpace, PlaneGeometry, Quaternion, RedFormat, RepeatWrapping, Vector3 } from "three";
import { cloudy, hash, step } from "../ground/land.js";
import { groundStuff, lookOf, rockStuff } from "./groundLook.js";
import { stones } from "./outdoors.js";
import { ACROSS, BARE, hexagon, plotMiddle } from "./plan.js";
import { loadScans } from "./scans.js";

const WIDE = 512, SQUARE = 0.5, HALF = ACROSS, ACROSS_ = Math.round((2 * HALF) / SQUARE), CLOSE = 4, SEEN = 48, PRINTS = 34;
/** What of a plot is built over: squares of half a metre round x, z that some shape of `shapes` (geometries) stands on or lies over lower than a man's knee. Flat ground itself doesn't count. */
export const builtOver = (x, z, shapes) => {
  const taken = new Uint8Array(ACROSS_ * ACROSS_), to = (v) => Math.floor((v + HALF) / SQUARE);
  for (const shape of shapes) { const p = shape.attributes.position.array, net = shape.index.array; for (let n = 0; n < net.length; n += 3) {
    const [a, b, c] = [net[n] * 3, net[n + 1] * 3, net[n + 2] * 3], low = Math.min(p[a + 1], p[b + 1], p[c + 1]), high = Math.max(p[a + 1], p[b + 1], p[c + 1]); if (low > 0.5 || high < 0.034) continue;
    const i0 = Math.max(0, to(Math.min(p[a], p[b], p[c]) - x)), i1 = Math.min(ACROSS_ - 1, to(Math.max(p[a], p[b], p[c]) - x)), j0 = Math.max(0, to(Math.min(p[a + 2], p[b + 2], p[c + 2]) - z)), j1 = Math.min(ACROSS_ - 1, to(Math.max(p[a + 2], p[b + 2], p[c + 2]) - z));
    // (Of a long slanting piece only the squares near its line, not the whole box round it.)
    const wide = i1 - i0 > 3 && j1 - j0 > 3; for (let j = j0; j <= j1; j += 1) for (let i = i0; i <= i1; i += 1) { if (wide) { const X = (i + 0.5) * SQUARE - HALF + x, Z = (j + 0.5) * SQUARE - HALF + z, side = (e, f) => (p[f] - p[e]) * (Z - p[e + 2]) - (p[f + 2] - p[e + 2]) * (X - p[e]), away = (e, f) => side(e, f) / Math.max(1e-6, Math.hypot(p[f] - p[e], p[f + 2] - p[e + 2])), s = [away(a, b), away(b, c), away(c, a)]; if (Math.min(...s) < -SQUARE && Math.max(...s) > SQUARE) continue; } taken[j * ACROSS_ + i] = 1; }
  } }
  return (X, Z) => { const i = to(X - x), j = to(Z - z); return i < 0 || j < 0 || i >= ACROSS_ || j >= ACROSS_ || taken[j * ACROSS_ + i] === 1; };
};
/** How trodden the ground of a plot is, 0 to 255 for each of WIDE by WIDE squares round x, z, along its `paths`: [{ line: [[x, z], …], wide }]; with `at(x, z)`, the same from 0 to 1. */
export const troddenBy = (x, z, paths) => {
  const data = new Uint8Array(WIDE * WIDE), big = (2 * HALF) / WIDE, to = (v) => Math.min(WIDE - 1, Math.max(0, Math.floor((v + HALF) / big)));
  for (const { line: all, wide, wheels } of paths) { const line = wheels ? smooth(all).filter((_, n, every) => n % 4 === 0 || n === every.length - 1) : all, reach = wide * 1.6; for (let n = 1; n < line.length; n += 1) {
    const [ax, az, bx, bz] = [line[n - 1][0] - x, line[n - 1][1] - z, line[n][0] - x, line[n][1] - z], dx = bx - ax, dz = bz - az, long = dx * dx + dz * dz || 1;
    for (let j = to(Math.min(az, bz) - reach); j <= to(Math.max(az, bz) + reach); j += 1) for (let i = to(Math.min(ax, bx) - reach); i <= to(Math.max(ax, bx) + reach); i += 1) { const X = (i + 0.5) * big - HALF, Z = (j + 0.5) * big - HALF, u = Math.min(1, Math.max(0, ((X - ax) * dx + (Z - az) * dz) / long)), off = Math.hypot(X - ax - dx * u, Z - az - dz * u); if (off < reach) data[j * WIDE + i] = Math.max(data[j * WIDE + i], 255 * step(reach, wide * 0.3, off)); }
  } }
  return { data, at: (X, Z) => data[to(Z - z) * WIDE + to(X - x)] / 255 };
};
/** The small stones of a plot: [{ x, z, r, id }]. */
export const stonesOf = ({ x, z, at }, over, much) => {
  const rows = [], cell = 0.62, most = Math.ceil((HALF * 0.9) / cell), edge = hexagon(at, 0.885), inside = (X, Z) => edge.every(([ax, az], n) => { const [bx, bz] = edge[(n + 1) % edge.length], [mx, mz] = [x - ax, z - az], turn = (u, v) => (bx - ax) * v - (bz - az) * u; return turn(X - ax, Z - az) * turn(mx, mz) > 0; });
  for (let j = -most; j <= most; j += 1) for (let i = -most; i <= most; i += 1) {
    const id = (Math.imul(i + at * 977, 73856093) ^ Math.imul(j, 19349663)) & 0x7ffffff, luck = hash(i, j, 301 + at), X = x + (i + hash(i, j, 302 + at)) * cell, Z = z + (j + hash(i, j, 303 + at)) * cell, group = step(0.42, 0.62, cloudy(X / 5, Z / 5, 304, 3)); if (luck > 0.10 + 0.5 * group) continue;
    const l = hash(i, j, 305 + at), trod = much(X, Z), r = (0.014 + 0.03 * l + 0.13 * l ** 9 + 0.17 * l ** 60) * (0.8 + 0.4 * group); if ((trod > 0.35 && (r > 0.03 || luck > 0.12)) || !inside(X, Z) || over(X, Z)) continue; rows.push({ x: X, y: 0.004, z: Z, r, id });
  }
  return rows;
};
const inOne = (shapes) => { const spots = [], net = []; for (const line of shapes) { const from = spots.length / 3; for (const [x, z] of line) spots.push(x, 0.004, z); for (let n = 1; n < line.length - 1; n += 1) net.push(from, from + n + 1, from + n); } const shape = new BufferGeometry(); shape.setAttribute("position", new BufferAttribute(Float32Array.from(spots), 3)); shape.setAttribute("normal", new BufferAttribute(Float32Array.from(spots, (_, n) => (n % 3 === 1 ? 1 : 0)), 3)); shape.setIndex(net); return shape; };
// What is pressed into the ground, drawn as how deep it is (`high`: 0 the ground, 1 a palm's breadth over it, -1 as deep under it). Gives { deep, lean }: pictures for the alpha and for how it leans.
const pressed = (W, H, of) => {
  const high = Float32Array.from({ length: W * H }, (_, n) => of(((n % W) + 0.5) / W, (Math.floor(n / W) + 0.5) / H)), h = (i, j) => high[((j + H) % H) * W + Math.min(W - 1, Math.max(0, i))];
  const paint = (tell) => { const canvas = document.createElement("canvas"); canvas.width = W; canvas.height = H; const pen = canvas.getContext("2d"), it = pen.createImageData(W, H); for (let j = 0; j < H; j += 1) for (let i = 0; i < W; i += 1) { const rgb = tell(i, j), o = (j * W + i) * 4; for (let k = 0; k < 3; k += 1) it.data[o + k] = rgb[k]; it.data[o + 3] = 255; } pen.putImageData(it, 0, 0); const t = new CanvasTexture(canvas); t.colorSpace = NoColorSpace; t.wrapT = RepeatWrapping; t.anisotropy = 8; return t; };
  return { deep: paint((i, j) => { const v = 255 * Math.min(1, Math.abs(h(i, j)) * 1.15); return [v, v, v]; }), lean: paint((i, j) => [128 - 90 * (h(i + 1, j) - h(i - 1, j)), 128 + 90 * (h(i, j + 1) - h(i, j - 1)), 235]) };
};
// A boot: a sole and a heel with bars across, the edge pushed up round them.
const sole = (x, y) => { const half = y < 0.34 ? 0.30 : y < 0.48 ? 0.30 - 0.08 * step(0.34, 0.48, y) : 0.22 + 0.13 * step(0.48, 0.72, y), mid = 0.5 + 0.03 * step(0.4, 0.9, y), top = y > 0.76 ? Math.sqrt(Math.max(0, 1 - ((y - 0.76) / 0.18) ** 2)) : y < 0.18 ? Math.sqrt(Math.max(0, 1 - ((0.18 - y) / 0.12) ** 2)) : 1; return half * top - Math.abs(x - mid); };
const boot = (x, y) => { const d = sole(x, y), bars = 0.5 + 0.5 * Math.cos(y * 6.283 * 13 + (y > 0.42 ? Math.abs(x - 0.52) * 9 : 0)), arch = step(0.36, 0.40, y) * step(0.48, 0.44, y); return d > 0 ? -step(0, 0.06, d) * (0.62 + 0.38 * bars * (1 - arch)) * (1 - 0.5 * arch) : 0.35 * step(-0.10, -0.02, d) * step(0.02, -0.03, d); };
// A tyre: blocks set slantwise to both sides of a rib, and soft ground pushed out along its edges.
const tyre = (x, y) => { const u = Math.abs(x - 0.5) * 2, on = step(0.80, 0.72, u), a = y * 4 + u * 0.75 + (x > 0.5 ? 0.5 : 0), f = Math.abs((((a % 1) + 1) % 1) - 0.5) * 2, block = step(0.30, 0.44, f) * step(0.10, 0.16, u); return on > 0 ? -on * (0.40 + 0.60 * block) : 0.32 * step(1, 0.88, u) * step(0.78, 0.86, u); };
/** A line drawn round its corners: a point every half metre or so. */
export const smooth = (line) => { const at = (n) => line[Math.min(line.length - 1, Math.max(0, n))], out = []; for (let n = 1; n < line.length; n += 1) { const [p, a, b, q] = [at(n - 2), at(n - 1), at(n), at(n + 1)], many = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.5)); for (let k = 0; k < many; k += 1) { const t = k / many; out.push([0, 1].map((i) => 0.5 * (2 * a[i] + (b[i] - p[i]) * t + (2 * p[i] - 5 * a[i] + 4 * b[i] - q[i]) * t * t + (3 * a[i] - p[i] - 3 * b[i] + q[i]) * t ** 3))); } } out.push(at(line.length - 1)); return out; };
// The marks of wheels along such lines: a band to either side of each, here clear and there blown over.
const bands = (paths, wide = 0.19) => {
  const spots = [], ways = [], uv = [], much = [], net = []; paths.forEach(({ line, wheels }, p) => { const all = smooth(line); for (const e of [-1, 1]) { let far = 0; all.forEach(([x, z], n) => { const a = all[Math.max(0, n - 1)], b = all[Math.min(all.length - 1, n + 1)], long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, side = [(b[1] - a[1]) / long, -(b[0] - a[0]) / long]; if (n) far += Math.hypot(x - all[n - 1][0], z - all[n - 1][1]); const clear = step(0, 4, n) * step(all.length - 1, all.length - 7, n) * (0.35 + 0.65 * step(0.34, 0.62, cloudy(x / 4 + p, z / 4, 321, 2))); if (n) { const o = spots.length / 3; net.push(o - 2, o - 1, o, o, o - 1, o + 1); } for (const s of [-1, 1]) { spots.push(x + side[0] * (e * wheels + s * wide), 0.010, z + side[1] * (e * wheels + s * wide)); ways.push(0, 1, 0); uv.push((s + 1) / 2, far / 0.72); much.push(1, 1, 1, clear); } }); } });
  const shape = new BufferGeometry(); for (const [name, rows, k] of [["position", spots, 3], ["normal", ways, 3], ["uv", uv, 2], ["color", much, 4]]) shape.setAttribute(name, new BufferAttribute(Float32Array.from(rows), k)); shape.setIndex(net); return shape;
};
/** Where feet have come down along the paths: [{ x, z, turn, luck }]. */
export const stepsOf = (paths, over) => paths.flatMap(({ line, wide, feet = 3 }, p) => line.slice(1).flatMap((b, n) => { const a = line[n], long = Math.hypot(b[0] - a[0], b[1] - a[1]), rows = []; for (let k = 0; k < feet; k += 1) { const back = k % 2 ? -1 : 1, way = Math.atan2((b[0] - a[0]) * back, (b[1] - a[1]) * back), aside = (hash(k, p, 311) - 0.5) * wide * 1.3; for (let m = 0, u = 0.3 * hash(k, n, 312); u < long; u += 0.62 + 0.1 * hash(m, k + p, 313), m += 1) { const foot = (m % 2 ? 0.11 : -0.11) + aside + 0.25 * Math.sin(u * 0.5 + k * 2 + p), x = a[0] + ((b[0] - a[0]) * u) / long + ((b[1] - a[1]) * foot) / long, z = a[1] + ((b[1] - a[1]) * u) / long - ((b[0] - a[0]) * foot) / long; if (hash(m, k + p * 7, 314) > 0.2 && !over(x, z)) rows.push({ x, z, turn: way + (m % 2 ? 0.12 : -0.12) + 0.2 * (hash(m, k, 315) - 0.5), luck: hash(m, k, 316) }); } } return rows; }));

/** `all`: what the rest of the picture is drawn with; `light(material)`: how the place lights what stands in it; `shapes`: what is built there; `paths`: { [plot]: … } as `troddenBy` has them; `unders`: [{ x, z, w, d, turn }], what stands on it so lightly that it wants the shade beneath it. Put `meshes` in the scene and call `near(x, z)` as he goes. */
export const createBare = ({ all, city, soil, bars, sea, snow, shapes, paths, unders = [], light }) => {
  const plots = city.plots.filter(({ what }) => BARE.includes(what)); if (!plots.length) return null;
  const look = lookOf(soil, bars, sea, snow), rocky = rockStuff(all, look), held = [rocky], meshes = [], keep = (mesh) => { meshes.push(mesh); held.push(mesh); return mesh; };
  const lying = [], steps = []; for (const { at } of plots) {
    const mid = plotMiddle(at), own = paths[at] || [], { data, at: much } = troddenBy(mid.x, mid.z, own), over = builtOver(mid.x, mid.z, shapes.filter((one) => Math.hypot(one.x - mid.x, one.z - mid.z) < 1).map(({ shape }) => shape)); lying.push(...stonesOf({ ...mid, at }, over, much)); steps.push(...stepsOf(own.filter(({ feet }) => feet !== 0), over));
    const worn = new DataTexture(data, WIDE, WIDE, RedFormat); worn.magFilter = worn.minFilter = LinearFilter; worn.needsUpdate = true; held.push(worn);
    const shape = inOne([hexagon(at, 0.904)]), stuff = groundStuff(all, look, { trodden: { value: worn }, troddenAt: { value: new Vector3(mid.x, mid.z, 0.5 / HALF) }, key: "-trodden" }), floor = keep(new Mesh(shape, stuff)); held.push(shape, stuff); floor.receiveShadow = true;
  }
  const shape = new PlaneGeometry(1, 1), kinds = [0, 1, 2, 3].map(() => ({ close: stones(shape, rocky, CLOSE, true), away: stones(shape, rocky, 260, true), chips: stones(shape, rocky, 260, false) })); held.push(shape); for (const one of kinds) for (const { mesh } of Object.values(one)) { mesh.visible = false; keep(mesh); }
  const printed = ({ deep, lean }, more) => { const stuff = light(new MeshStandardMaterial({ color: look.dust.value.clone().multiplyScalar(0.22), alphaMap: deep, normalMap: lean, transparent: true, opacity: 0.8, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, ...more })); held.push(deep, lean, stuff); return stuff; };
  const foot = new PlaneGeometry(0.17, 0.35).rotateX(-Math.PI / 2).rotateY(Math.PI).translate(0, 0.010, 0), prints = keep(new InstancedMesh(foot, printed(pressed(64, 128, boot)), 1500)); held.push(foot); prints.receiveShadow = true; prints.frustumCulled = false; prints.count = 0; prints.renderOrder = 2;
  const driven = plots.flatMap(({ at }) => (paths[at] || []).filter(({ wheels }) => wheels)); if (driven.length) { const band = bands(driven), marks = keep(new Mesh(band, printed(pressed(64, 128, tyre), { vertexColors: true, side: DoubleSide }))); held.push(band); marks.receiveShadow = true; marks.renderOrder = 1; }
  // (Dark right under a thing and lighter away from it: without that it seems to hang over the ground.)
  if (unders.length) { const soft = pressed(32, 32, (x, y) => step(0.5, 0.12, Math.hypot(x - 0.5, y - 0.5))), flat = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0.012, 0), stuff = light(new MeshBasicMaterial({ color: "#000000", alphaMap: soft.deep, transparent: true, opacity: 0.72, depthWrite: false })), shade = keep(new InstancedMesh(flat, stuff, unders.length)); soft.lean.dispose(); held.push(soft.deep, flat, stuff); shade.renderOrder = 3; shade.frustumCulled = false; unders.forEach(({ x, z, w, d, turn: a }, n) => shade.setMatrixAt(n, new Matrix4().compose(new Vector3(x, 0, z), new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), a), new Vector3(w * 2, 1, d * 2)))); }
  const put = new Matrix4(), turn = new Quaternion(), where = new Vector3(), big = new Vector3(1, 1, 1), UP = new Vector3(0, 1, 0), hue = new Color(); let ready = false, gone = false, here = { x: 0, z: 0 };
  const near = () => {
    // (Whole ones, with all their edges, are few: those so near and so big that one sees them. What is smaller than a thumb throws no shadow.)
    if (ready) kinds.forEach(({ close, away, chips }, k) => { const whole = [], plain = [], small = []; for (const one of lying) { if (one.id % 4 !== k) continue; const d = Math.hypot(one.x - here.x, one.z - here.z); if (d < Math.min(SEEN, 4 + one.r * 380)) (d < 14 + one.r * 30 && one.r > 0.09 ? whole : one.r > 0.045 ? plain : small).push({ ...one, d }); } whole.sort((p, q) => p.d / p.r - q.d / q.r); close.fill(whole.slice(0, CLOSE)); away.fill([...plain, ...whole.slice(CLOSE)]); chips.fill(small); });
    let n = 0; for (const one of steps) if (n < 1500 && Math.hypot(one.x - here.x, one.z - here.z) < PRINTS) { big.setScalar(0.92 + 0.16 * one.luck); prints.setMatrixAt(n, put.compose(where.set(one.x, 0.004, one.z), turn.setFromAxisAngle(UP, one.turn), big)); prints.setColorAt(n, hue.setScalar(1 + 2.2 * one.luck ** 2)); n += 1; } prints.count = n; prints.visible = n > 0; prints.instanceMatrix.needsUpdate = true; if (prints.instanceColor) prints.instanceColor.needsUpdate = true;
  };
  return {
    meshes, near(x, z) { here = { x, z }; near(); },
    /** Once the real stones have come. */
    ready: loadScans().then((real) => { if (!real || gone) return; real.forEach(({ whole, plain }, k) => { kinds[k].close.shape(whole); kinds[k].away.shape(plain); kinds[k].chips.shape(plain); }); ready = true; near(); }),
    dispose() { gone = true; for (const mesh of meshes) mesh.removeFromParent(); for (const one of held) one.dispose?.(); },
  };
};
