/*! Open Historia — stones, trees and grass on open ground, drawn round somebody on foot © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// strewn.js says what stands where; here a few shapes of each are made once and set down wherever they are wanted. The near ones are whole, the far ones plain.
import { Color, IcosahedronGeometry, InstancedMesh, Matrix4, Quaternion, Vector3 } from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { hash, step } from "../ground/land.js";
import { createGrassShape, createTreeShapes, many, slim } from "./green.js";
import { rockStuff } from "./groundLook.js";
import { createStrewn } from "./strewn.js";

// A stone broken off along flat sides, its edges worn: a ball cut by planes.
const rock = (seed, detail) => {
  const g = new IcosahedronGeometry(1, detail); g.deleteAttribute("uv"); g.deleteAttribute("normal"); const made = mergeVertices(g, 1e-4), p = made.attributes.position, v = new Vector3(), sides = Array.from({ length: 11 }, (_, n) => ({ way: new Vector3(hash(n, seed, 1) - 0.5, (hash(n, seed, 2) - 0.5) * 1.2, hash(n, seed, 3) - 0.5).normalize(), far: 0.60 + 0.34 * hash(n, seed, 4) }));
  for (let n = 0; n < p.count; n += 1) { v.fromBufferAttribute(p, n).normalize(); let r = 1.06; for (const { way, far } of sides) { const k = v.dot(way); if (k > 0.05) { const to = far / k; r = -Math.log(Math.exp(-r * 16) + Math.exp(-to * 16)) / 16; } } r *= 1 + 0.035 * Math.sin(v.x * 9 + seed) * Math.sin(v.y * 8 + seed * 2) + 0.03 * Math.sin(v.z * 17 + v.x * 13 + seed); p.setXYZ(n, v.x * r, v.y * r * 0.78, v.z * r * 0.9); }
  made.computeVertexNormals(); return made;
};
const put = new Matrix4(), turn = new Quaternion(), lean = new Quaternion(), where = new Vector3(), big = new Vector3(), UP = new Vector3(0, 1, 0), slant = new Vector3(), hue = new Color();
const stones = (shape, material, room, shade) => {
  const mesh = new InstancedMesh(shape, material, room); mesh.castShadow = shade; mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.setColorAt(0, hue.setRGB(1, 1, 1)); mesh.count = 0;
  return { mesh, fill(rows) { const n_ = Math.min(room, rows.length); mesh.count = n_; for (let n = 0; n < n_; n += 1) { const { x, y, z, r, id } = rows[n], v = 0.3 + 0.7 * hash(id, 4, 88); lean.setFromAxisAngle(slant.set(hash(id, 5, 88) - 0.5, 0, hash(id, 6, 88) - 0.5).normalize(), 0.5 * hash(id, 7, 88)); mesh.setMatrixAt(n, put.compose(where.set(x, y + r * 0.12, z), turn.setFromAxisAngle(UP, hash(id, 1, 88) * 6.283).multiply(lean), big.set(r, r * (0.72 + 0.5 * hash(id, 2, 88)), r * (0.8 + 0.25 * hash(id, 3, 88))))); mesh.setColorAt(n, hue.setRGB(v, v, v)); } mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true; mesh.visible = n_ > 0; } };
};
export const MOST_GRASS = 14000;
/** Grass gets thinner and lower towards the edge of what is drawn round x, z, so that it has no edge. */
export const thinned = (x, z) => (one) => { const k = 1 - step(12, 34, Math.hypot(one.x - x, one.z - z)); return hash(one.id, 9, 88) > k * 1.15 ? null : k > 0.95 ? one : { ...one, tall: one.tall * (0.35 + 0.65 * k), r: one.r * (0.6 + 0.4 * k) }; };
/** What strewn.js is told of a world with a theme of its own (runtime/space/age/worldThemes.js). */
export const themed = (theme) => (theme ? { woods: theme.woods, shrubs: theme.bushes, reeds: Boolean(theme.bog) } : {});
const split = (rows, n) => { const out = Array.from({ length: n }, () => []); for (const one of rows) out[one.id % n].push(one); return out; };

/**
 * `all`, `stuff`: what the rest of the picture is drawn with (scene.js); `look`: groundLook.js lookOf(); `height`, `sea`, `bars`, `seed`, `keepOff`: strewn.js.
 * `theme`: worldThemes.js, or null.
 * Put `meshes` in the scene and call `near(x, z)` before each picture; `clear(x, z, r)` keeps him out of the stones.
 */
export const createOutdoors = ({ all, stuff, look, height, sea, bars, seed = 0, keepOff, green: grows, theme = null, ms = 2.5 }) => {
  const how = themed(theme);
  let strewn = createStrewn({ height, sea, bars, seed, keepOff, green: grows, ...how }), { fields } = strewn; const rocky = rockStuff(all, look), held = [rocky], meshes = [], keep = (one) => { held.push(one.mesh); meshes.push(one.mesh); return one; };
  const whole = [1, 2, 3, 4].map((n) => rock(n, 4)), plain = [1, 2, 3, 4].map((n) => rock(n, 1)); held.push(...whole, ...plain);
  const close = whole.map((shape) => keep(stones(shape, rocky, 160, true))), away = plain.map((shape) => keep(stones(shape, rocky, 1400, false))), tiny = plain.map((shape) => keep(stones(shape, rocky, 1200, true)));
  const green = fields.trees && createTreeShapes(all), blades = fields.trees && createGrassShape(all, theme), wood = green?.whole.map((kind) => ({ wood: keep(many(kind.wood, green.bark, 260, { plain: true })), leaves: keep(many(kind.leaves, green.leafy, 260)) })), balls = green && keep(many(green.far, green.leafy, 9000, { shade: false, tone: 0.8 })), low = green && keep(many(green.bush, green.leafy, 1500, { shade: false })), grass = blades && keep(many(blades.shape, blades.material, MOST_GRASS, { shade: false, tone: 0.8 })); if (green) held.push(green, blades);
  let last = null, busy = true, fine = null, hole = null; const from = (rows, x, z, reach) => { const near = [], far = []; for (const one of rows) (Math.hypot(one.x - x, one.z - z) < reach ? near : far).push(one); return [near, far]; };
  const draw = (x, z) => {
    const [near, far] = from([...fields.middle.round(x, z), ...fields.big.round(x, z)], x, z, 70); split(near, 4).forEach((rows, k) => close[k].fill(rows)); split(far, 4).forEach((rows, k) => away[k].fill(rows));
    if (green) { const [there, off] = from(fields.trees.round(x, z), x, z, 105); split(there, 3).forEach((rows, k) => { const set = rows.map((one) => ({ ...one, r: one.r * 0.8, y: one.y - 0.2, tall: theme ? slim(one.id) : 1 })); wood[k].wood.fill(set.slice(0, 260)); wood[k].leaves.fill(set.slice(0, 260)); }); balls.fill(off.slice(0, 9000).map((one) => ({ ...one, y: one.y + one.r * 0.75, tall: 1.15 }))); low.fill(fields.bushes.round(x, z).slice(0, 1500).map((one) => ({ ...one, y: one.y + one.r * 0.5 }))); }
  };
  const drawFine = (x, z) => { split(fields.small.round(x, z), 4).forEach((rows, k) => tiny[k].fill(rows)); grass?.fill(fields.grass.round(x, z).slice(0, MOST_GRASS).map(thinned(x, z)).filter(Boolean)); };
  return {
    meshes, get strewn() { return strewn; }, rocky,
    /** He is counted from another place now: the same things drawn, set down by its ground. (What createStrewn takes, but `bars`.) */
    from(where) { strewn = createStrewn({ bars, ...where, ...how }); strewn.hole = hole; ({ fields } = strewn); last = fine = null; busy = true; },
    /** Goes on working out what stands round x, z, for so many milliseconds more than `near` does by itself. */
    ahead(x, z, more) { if (busy) strewn.work(x, z, performance.now() + more, () => performance.now()); },
    /** Where something has come down: { x, z, r }, or null. No stone and nothing that grows is in its way there, but for grass. */
    hole(where) { if (where === hole || (where && hole && Math.hypot(where.x - hole.x, where.z - hole.z) < 0.01)) return; hole = where; strewn.hole = where; last = null; },
    /** He stands at x, z. `now`: everything at once, before a picture that is looked at. Says whether what casts a shadow has changed. */
    near(x, z, now = false) {
      const was = busy; busy = !strewn.work(x, z, now ? Infinity : performance.now() + ms, () => performance.now()); let changed = false;
      if (now || !last || (was && !busy) || Math.hypot(x - last.x, z - last.z) > 9) { last = { x, z }; draw(x, z); changed = true; }
      if (now || !fine || (was && !busy) || Math.hypot(x - fine.x, z - fine.z) > 2.5) { fine = { x, z }; drawFine(x, z); } return changed;
    },
    clear: (x, z, r) => strewn.clear(x, z, r), /** Whether a place is in the leaves of something. */ leaves: (at) => strewn.leaves(at),
    dispose() { for (const one of held) one.dispose?.(); },
  };
};
