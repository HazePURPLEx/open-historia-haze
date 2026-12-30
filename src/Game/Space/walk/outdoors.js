/*! Open Historia — stones, trees and grass on open ground, drawn round somebody on foot © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// strewn.js says what stands where; here a few shapes of each are made once and set down wherever they are wanted. The near ones are whole, the far ones plain.
import { BufferAttribute, BufferGeometry, Color, IcosahedronGeometry, InstancedMesh, Matrix4, Quaternion, Vector3 } from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { hash, step } from "../ground/land.js";
import { coarse } from "./coarse.js";
import { createBroad, createGrassShape, createTreeShapes, many, slim } from "./green.js";
import { driftStuff, rockStuff } from "./groundLook.js";
import { loadScans } from "./scans.js";
import { createStrewn, evenly } from "./strewn.js";
import { createWoods } from "./woods.js";

// A stone broken off along flat sides, its edges worn: a ball cut by planes. It lies there until the real ones have come (scans.js).
const rock = (seed, detail) => {
  const g = new IcosahedronGeometry(1, detail); g.deleteAttribute("uv"); g.deleteAttribute("normal"); const made = mergeVertices(g, 1e-4), p = made.attributes.position, v = new Vector3(), sides = Array.from({ length: 11 }, (_, n) => ({ way: new Vector3(hash(n, seed, 1) - 0.5, (hash(n, seed, 2) - 0.5) * 1.2, hash(n, seed, 3) - 0.5).normalize(), far: 0.60 + 0.34 * hash(n, seed, 4) }));
  for (let n = 0; n < p.count; n += 1) { v.fromBufferAttribute(p, n).normalize(); let r = 1.06; for (const { way, far } of sides) { const k = v.dot(way); if (k > 0.05) { const to = far / k; r = -Math.log(Math.exp(-r * 16) + Math.exp(-to * 16)) / 16; } } r *= 1 + 0.035 * Math.sin(v.x * 9 + seed) * Math.sin(v.y * 8 + seed * 2) + 0.03 * Math.sin(v.z * 17 + v.x * 13 + seed); p.setXYZ(n, v.x * r, v.y * r * 0.78, v.z * r * 0.9); }
  made.computeVertexNormals(); return made;
};
const put = new Matrix4(), turn = new Quaternion(), lean = new Quaternion(), lies = new Quaternion(), up = new Vector3(), where = new Vector3(), big = new Vector3(), UP = new Vector3(0, 1, 0), slant = new Vector3(), hue = new Color();
/** How a stone lies: `turned`, and how far it is `sunk`, for each metre it is wide to a side. It leans over a little, and half as far as the ground does there (`east`, `south`: strewn.js); and it lies so deep that no side of it is in the air. */
export const lying = ({ id, east = 0, south = 0 }) => {
  const over = 0.5 * hash(id, 7, 88); lean.setFromAxisAngle(slant.set(hash(id, 5, 88) - 0.5, 0, hash(id, 6, 88) - 0.5).normalize(), over);
  return { turned: lies.setFromUnitVectors(UP, up.set(-east / 2, 1, -south / 2).normalize()).multiply(turn.setFromAxisAngle(UP, hash(id, 1, 88) * 6.283)).multiply(lean), sunk: 0.06 + Math.max(0, 0.9 * Math.sin(over) - 0.15) + 0.4 * Math.min(0.6, Math.hypot(east, south)) };
};
export const stones = (shape, material, room, shade) => {
  const mesh = new InstancedMesh(shape, material, room); mesh.castShadow = shade; mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.setColorAt(0, hue.setRGB(1, 1, 1)); mesh.count = 0;
  return { mesh, shape(made) { mesh.geometry = made; }, fill(rows) { const n_ = Math.min(room, rows.length); mesh.count = n_; for (let n = 0; n < n_; n += 1) { const { x, y, z, r, id, green = 0 } = rows[n], v = 0.3 + 0.7 * hash(id, 4, 88), { turned, sunk } = lying(rows[n]); mesh.setMatrixAt(n, put.compose(where.set(x, y - r * sunk, z), turned, big.set(r, r * (0.72 + 0.5 * hash(id, 2, 88)), r * (0.8 + 0.25 * hash(id, 3, 88))))); mesh.setColorAt(n, hue.setRGB(v, green, v)); } mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true; mesh.visible = n_ > 0; } };
};
// How high sand lies round it, for the deeper it lies the lower: 1 round one that hardly leans.
const heaped = (one) => Math.max(0.25, 1 - 2.2 * (lying(one).sunk - 0.06));
// Sand blown up round a stone: a low bank about it, longer on the side away from the wind. Its rim (`edge` 0) lies a little under the ground.
const WIND = Math.atan2(0.51, 0.86), drift = () => {
  const ROUND = 28, OUT = [[0.45, 0.30, 1], [0.75, 0.25, 1], [0.95, 0.16, 1], [1.2, 0.07, 0.75], [1.5, 0.01, 0.3], [1.8, -0.03, 0]], position = [], edge = [], net = [];
  OUT.forEach(([out, high, much], k) => { for (let n = 0; n < ROUND; n += 1) { const a = (n / ROUND) * Math.PI * 2, lee = Math.max(0, Math.cos(a)) ** 3, far = out * (1 + (k > 2 ? 0.7 * lee : 0)) * (1 + 0.08 * Math.sin(a * 3 + 1) + 0.06 * Math.sin(a * 5)); position.push(Math.cos(a) * far, high * (1 + 0.9 * lee), Math.sin(a) * far); edge.push(much); if (k) { const m = (n + 1) % ROUND, i = (k - 1) * ROUND, j = k * ROUND; net.push(i + n, i + m, j + n, i + m, j + m, j + n); } } });
  const shape = new BufferGeometry(); shape.setAttribute("position", new BufferAttribute(Float32Array.from(position), 3)); shape.setAttribute("edge", new BufferAttribute(Float32Array.from(edge), 1)); shape.setIndex(net); shape.computeVertexNormals(); return shape;
};
export const MOST_GRASS = 14000;
/** Grass gets thinner and lower towards the edge of what is drawn round x, z, so that it has no edge. */
export const thinned = (x, z) => (one) => { const k = 1 - step(12, 34, Math.hypot(one.x - x, one.z - z)); return hash(one.id, 9, 88) > k * 1.15 ? null : k > 0.95 ? one : { ...one, tall: one.tall * (0.35 + 0.65 * k), r: one.r * (0.6 + 0.4 * k) }; };
/** What strewn.js is told of a world with a theme of its own (runtime/space/age/worldThemes.js). */
export const themed = (theme) => (theme ? { woods: theme.woods, shrubs: theme.bushes, reeds: Boolean(theme.bog && !theme.bog.lava && !theme.bog.ice), molten: Boolean(theme.bog?.lava), bare: Boolean(theme.lost || theme.glass || theme.springs), stones: theme.stones ?? true, grassy: !theme.meadow && !theme.isle && !theme.steps } : {});
const split = (rows, n) => { const out = Array.from({ length: n }, () => []); for (const one of rows) out[one.id % n].push(one); return out; };

/**
 * `all`, `stuff`: what the rest of the picture is drawn with (scene.js); `look`: groundLook.js lookOf(); `height`, `sea`, `bars`, `seed`, `keepOff`: strewn.js; `hue(x, z)`: the ground's colour from far off, [red, green, blue], where a world has one of its own.
* `theme`: worldThemes.js, or null; `broad`: whether it has the trees of mild and of wet land as well as those of hot dry land (which stands where: `kinds` of strewn.js).
 * Put `meshes` in the scene and call `near(x, z)` before each picture; `clear(x, z, r)` keeps him out of the stones.
 */
export const createOutdoors = ({ all, stuff, look, height, sea, bars, seed = 0, keepOff, green: grows, hue: tone = null, theme = null, broad = false, ms = 2.5 }) => {
  const how = themed(theme), ice = Boolean(theme?.bog?.ice);
  let strewn = createStrewn({ height, sea, bars, seed, keepOff, green: grows, ...how }), { fields } = strewn; const rocky = rockStuff(all, look, ice, theme?.rock || null), held = [rocky], meshes = [], keep = (one) => { held.push(one.mesh); meshes.push(one.mesh); return one; };
  const whole = [1, 2, 3, 4].map((n) => rock(n, 4)), plain = [1, 2, 3, 4].map((n) => rock(n, 1)); held.push(...whole, ...plain);
  const close = whole.map((shape) => keep(stones(shape, rocky, 160, true))), less = whole.map((shape) => keep(stones(shape, rocky, 160, true))), away = plain.map((shape) => keep(stones(shape, rocky, 1400, false))), tiny = plain.map((shape) => keep(stones(shape, rocky, 1200, true))), chips = whole.map((shape) => keep(stones(shape, rocky, 260, true))), pebbles = plain.map((shape) => keep(stones(shape, rocky, 500, false)));
  const bank = drift(), blown = new InstancedMesh(bank, driftStuff(all, look, ice), 90), way = new Vector3(); blown.receiveShadow = true; blown.frustumCulled = false; blown.count = 0; blown.renderOrder = 5.5; held.push(bank, blown.material, blown); meshes.push(blown); blown.setColorAt(0, hue.setRGB(1, 1, 1)); let gone = false, high = height, toned = tone;
  loadScans().then((real) => { if (!real || gone) return; close.forEach((one, n) => one.shape(real[n].whole)); const simple = real.map((one) => coarse([one.whole], 0.13)); held.push(...simple); for (const set of [less, chips]) set.forEach((one, n) => one.shape(simple[n])); for (const set of [away, tiny, pebbles]) set.forEach((one, n) => one.shape(real[n].plain)); last = fine = null; });
  // What broke off a stone lies round it.
  const pieces = (rows) => rows.flatMap((one) => { const { x, z, r, id } = one, bank = 0.09 * r * heaped(one); return r > 6 ? [] : Array.from({ length: 2 + Math.floor(hash(id, 11, 88) * 5) }, (_, n) => { const a = hash(id, 20 + n, 88) * 6.283, out = r * (1.15 + 1.1 * hash(id, 30 + n, 88)), at = x + Math.cos(a) * out, to = z + Math.sin(a) * out; return { x: at, z: to, y: high(at, to) + bank * step(1.8, 1.1, out / r), r: Math.min(0.42, r * (0.10 + 0.24 * hash(id, 40 + n, 88) ** 2)), id: (id ^ Math.imul(n + 1, 0x2545f49)) & 0x7ffffff }; }); });
  // (The bank lies as the ground does there. On a meadow no sand blows, and there is none.)
  const banks = (rows) => { const many = Math.min(90, rows.length); blown.count = many; for (let n = 0; n < many; n += 1) { const { x, y, z, r, id } = rows[n], d = r * 0.8, tall = r * (0.55 + 0.4 * hash(id, 10, 88)) * heaped(rows[n]); way.set(high(x - d, z) - high(x + d, z), 2 * d, high(x, z - d) - high(x, z + d)).normalize(); blown.setMatrixAt(n, put.compose(where.set(x, y - 0.03 * r * (1 - tall / (r * 0.95)), z), lean.setFromUnitVectors(UP, way).multiply(turn.setFromAxisAngle(UP, -WIND + 0.5 * (hash(id, 9, 88) - 0.5))), big.set(r, tall, r))); const own = toned?.(x, z); blown.setColorAt(n, own ? hue.setRGB(...own) : hue.setRGB(-1, 0, 0)); } blown.instanceColor.needsUpdate = true; blown.instanceMatrix.needsUpdate = true; blown.visible = many > 0; };
  const green = fields.trees && createTreeShapes(all), blades = fields.trees && createGrassShape(all, theme), wood = green?.whole.map((kind) => ({ wood: keep(many(kind.wood, green.bark, 260, { plain: true })), leaves: keep(many(kind.leaves, green.leafy, 260)) })), balls = green && keep(many(green.far, green.leafy, 9000, { shade: false, tone: 0.8 })), low = green && keep(many(green.bush, green.leafy, 1500, { shade: false })), grass = blades && keep(many(blades.shape, blades.material, MOST_GRASS, { shade: false, tone: 0.8 })); if (green) held.push(green, blades);
  const full = green && broad ? createBroad().map((kind) => { held.push(kind.wood, kind.leaves); return { wood: keep(many(kind.wood, green.bark, 260, { plain: true })), leaves: keep(many(kind.leaves, green.leafy, 260)) }; }) : null; let kindsAt = null;
  // (How high and how wide such a tree is: in a rainforest twice as high as elsewhere. Or null, where one of the others stands.)
  const broadly = (one) => { if (!full || !kindsAt) return null; const { hot, wet } = kindsAt(one.x, one.z); return hash(one.id, 13, 77) < hot ? null : { wet, r: one.r * (1 + 0.45 * wet), tall: (1.15 + 0.45 * hash(one.id, 6, 77)) * (1 + 0.5 * wet) }; };
  // (What grows round a stone grows on it a little, and it is greyer than on bare ground: `green`.)
  let lush = grows; const mossy = (rows) => { if (lush) for (const one of rows) one.green ??= lush(one.x, one.z); return rows; };
  const woods = createWoods(look); held.push(woods); woods.begin(strewn.thick);
  let last = null, busy = true, fine = null, hole = null; const from = (rows, x, z, reach) => { mossy(rows); const near = [], far = []; for (const one of rows) (Math.hypot(one.x - x, one.z - z) < reach ? near : far).push(one); return [near, far]; };
  const draw = (x, z) => {
    const [near, far] = from([...fields.middle.round(x, z), ...fields.big.round(x, z)], x, z, 70); /* (A stone he sees from more than eighteen times its size off has less than half as many corners: the eye can't tell.) */ const big_ = near.filter((one) => Math.hypot(one.x - x, one.z - z) < one.r * 18 + 9); split(big_, 4).forEach((rows, k) => close[k].fill(rows)); split(near.filter((one) => !big_.includes(one)), 4).forEach((rows, k) => less[k].fill(rows)); banks(near.filter((one) => one.r > 0.45 && !(one.green > 0.35))); split(far, 4).forEach((rows, k) => away[k].fill(rows));
    if (green) { const stout = [], [there, off] = from(fields.trees.round(x, z), x, z, 105); const others = full ? there.filter((one) => { const as = broadly(one); if (as) stout.push({ ...one, r: as.r * 0.8, y: one.y - 0.2, tall: as.tall }); return !as; }) : there; if (full) split(stout, 3).forEach((rows, k) => { full[k].wood.fill(rows.slice(0, 260)); full[k].leaves.fill(rows.slice(0, 260)); }); split(others, 3).forEach((rows, k) => { const set = rows.map((one) => ({ ...one, r: one.r * 0.8, y: one.y - 0.2, tall: theme ? slim(one.id) : 1 })); wood[k].wood.fill(set.slice(0, 260)); wood[k].leaves.fill(set.slice(0, 260)); }); balls.fill(evenly(off, x, z, 9000).map((one) => { const as = broadly(one), { wide = 1 } = one; return as ? { ...one, r: as.r * 0.92 * wide, y: one.y + as.r * as.tall * (1.1 - 0.22 * as.wet), tall: (as.tall * (1.05 + 0.22 * as.wet)) / wide } : { ...one, r: one.r * wide, y: one.y + one.r * 0.75, tall: 1.15 / wide }; })); low.fill(fields.bushes.round(x, z).slice(0, 1500).map((one) => ({ ...one, y: one.y + one.r * 0.5 }))); }
  };
  const drawFine = (x, z) => { split(mossy(fields.pebbles.round(x, z)), 4).forEach((rows, k) => pebbles[k].fill(rows)); const [near, far] = from(fields.small.round(x, z), x, z, 12); split(far, 4).forEach((rows, k) => tiny[k].fill(rows)); split([...near, ...mossy(pieces(fields.middle.round(x, z, 40)))], 4).forEach((rows, k) => chips[k].fill(rows)); grass?.fill(fields.grass.round(x, z).slice(0, MOST_GRASS).map(thinned(x, z)).filter(Boolean)); };
  return {
    meshes, get strewn() { return strewn; }, rocky,
    /** He is counted from another place now: the same things drawn, set down by its ground. (What createStrewn takes, but `bars`.) */
    from(where) { strewn = createStrewn({ bars, ...where, ...how }); high = where.height; kindsAt = where.kinds || null; toned = where.hue || null; strewn.hole = hole; lush = where.green; woods.begin(strewn.thick); ({ fields } = strewn); last = fine = null; busy = true; },
    /** Goes on working out what stands round x, z, for so many milliseconds more than `near` does by itself. */
    ahead(x, z, more) { if (busy) strewn.work(x, z, performance.now() + more, () => performance.now()); else woods.work(performance.now() + more, () => performance.now()); },
    /** Each picture: goes on with the map of the woods, and lets it come. */
    seen(dt) { woods.work(performance.now() + ms, () => performance.now()); woods.show(dt); },
    /** Where something has come down: { x, z, r }, or null. No stone and nothing that grows is in its way there, but for grass. */
    hole(where) { if (where === hole || (where && hole && Math.hypot(where.x - hole.x, where.z - hole.z) < 0.01)) return; hole = where; strewn.hole = where; last = null; },
    /** He stands at x, z. `now`: everything at once, before a picture that is looked at. Says whether what casts a shadow has changed. */
    near(x, z, now = false) {
      const was = busy; busy = !strewn.work(x, z, now ? Infinity : performance.now() + ms, () => performance.now()); let changed = false;
      if (now || !last || (was && !busy) || Math.hypot(x - last.x, z - last.z) > 9) { last = { x, z }; draw(x, z); changed = true; }
      if (now || !fine || (was && !busy) || Math.hypot(x - fine.x, z - fine.z) > 2.5) { fine = { x, z }; drawFine(x, z); } return changed;
    },
    clear: (x, z, r) => strewn.clear(x, z, r), /** Whether a place is in the leaves of something. */ leaves: (at) => strewn.leaves(at),
    dispose() { gone = true; for (const one of held) one.dispose?.(); },
  };
};
