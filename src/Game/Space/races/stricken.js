/*! Open Historia — how a found body takes a hit, falls and comes to lie, whatever shape it has © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The found bodies (found.js) have moves of their own for walking and standing, and none for being shot. What they lack comes from ours: arms/struck.js says how a hit bends somebody and how they go down, as rows for the
// scene maker's rig. Here those are laid over bones of another shape: a hit turns their back, neck, arms and hips as it would turn ours, and a fall turns each of their bones as far as it turns ours, from the way they stood.
// Then their own shape decides: they are set down on what they really have there, arms, legs and head are laid on the ground, and whatever hangs loose on them (capes, tails, hair, sleeves, wings) goes limp.
// The Thrum's workers have six legs and nothing of ours: they have a fall of their own.
import { Matrix4, Quaternion, Vector3 } from "three";
import { HX, HY, HZ, N } from "../../../SceneMaker/js/move/rig.js";

const G = 9.8, soft = (t) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); }, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// Ours beside theirs.
const LIKE = Object.freeze(Object.fromEntries([["hips", "root"], ["spine", "spine04"], ["chest", "spine01"], ["neck", "neck02"], ["head", "head"], ...["L", "R"].flatMap((s) => [["clav", "clavicle"], ["arm", "upperarm02"], ["fore", "lowerarm01"], ["hand", "wrist"], ["leg", "upperleg02"], ["shin", "lowerleg01"], ["hock", "lowerleg01"], ["foot", "foot"]].map(([own, ours]) => [own + s, `${ours}.${s}`]))].map(([own, ours]) => [own, N[ours]])));
/** Whether a bone of theirs is one that ours have too. */
export const isCore = (name) => Object.hasOwn(LIKE, name);
// How limp each kind of loose thing is: 1 hangs straight down once they lie there. What isn't named here stays as it is against the bone it grows from (eyes, lids, fingers; and the many strips of a skirt, which would come apart).
const LIMP = Object.freeze({ cape: 0.85, coat: 0.85, cloak: 0.85, hair: 0.8, tail: 0.92, sleeve: 0.8, limb: 0.85, trunk: 0.75, feel: 0.45, wing: 0.42, fan: 0.42, frond: 0.85, leaf: 0.85, petal: 0.85, spike: 0.5, keg: 0.5, tongue: 0.4, jaw: 0.25 });
const limpOf = (name) => { const found = Object.keys(LIMP).find((kind) => name.startsWith(kind)); return found ? LIMP[found] : 0; };
// (Cloth and hair stay outside the body they lie on.)
const CLOTH = /^(cape|coat|cloak|hair|sleeve)/;

// ---- What a body is made of: worked out once for each file ----
const DIRS = (() => { const all = []; for (let x = -1; x <= 1; x += 1) for (let y = -1; y <= 1; y += 1) for (let z = -1; z <= 1; z += 1) if (x || y || z) { const l = Math.hypot(x, y, z); all.push([x / l, y / l, z / l]); } return all; })();
const known = new WeakMap(), v = new Vector3(), w = new Vector3();
/** For each bone the outermost points of what hangs on it, in the bone's own measure, but not its thinnest spikes; and how thick it is there. `skeleton`: theirs; `meshes`: what is drawn with it. */
const making = function* (skeleton, meshes) {
  const lists = skeleton.bones.map(() => []), total = meshes.reduce((sum, { geometry }) => sum + geometry.attributes.position.count, 0), every = Math.max(1, Math.round(total / 7000));
  for (const { geometry: { attributes: { position, skinIndex, skinWeight } } } of meshes) for (let n = 0; n < position.count; n += every) {
    let most = 0, bone = -1; for (let k = 0; k < 4; k += 1) { const much = skinWeight.getComponent(n, k); if (much > most) { most = much; bone = skinIndex.getComponent(n, k); } } if (bone < 0 || most < 0.3) continue; v.fromBufferAttribute(position, n).applyMatrix4(skeleton.boneInverses[bone]); lists[bone].push(v.x, v.y, v.z); if (n % 1000 < every) yield;
  }
  const made = {}; for (let bone = 0; bone < skeleton.bones.length; bone += 1) {
    const { name } = skeleton.bones[bone], list = lists[bone], many = list.length / 3; if (many < 4) { made[name] = { points: [], thick: 0.02 }; continue; } const far = new Float32Array(many), points = [];
    for (const [x, y, z] of DIRS) { yield; for (let n = 0; n < many; n += 1) far[n] = list[n * 3] * x + list[n * 3 + 1] * y + list[n * 3 + 2] * z; const at = Float32Array.from(far).sort()[Math.floor((many - 1) * 0.965)]; let best = 0, off = Infinity; for (let n = 0; n < many; n += 1) { const d = Math.abs(far[n] - at); if (d < off) { off = d; best = n; } } if (!points.some((p) => Math.hypot(p[0] - list[best * 3], p[1] - list[best * 3 + 1], p[2] - list[best * 3 + 2]) < 0.004)) points.push([list[best * 3], list[best * 3 + 1], list[best * 3 + 2]]); }
    // (How thick: across the way the bone goes, which is its own y.)
    for (let n = 0; n < many; n += 1) far[n] = Math.hypot(list[n * 3], list[n * 3 + 2]); const across = Float32Array.from(far).sort(); // (`tip`: where what hangs on it ends, which needn't be the way the bone goes: a cape that lay on the floor behind them.)
    const most = Math.max(...points.map((p) => Math.hypot(...p))), ends = points.filter((p) => Math.hypot(...p) > most * 0.8); made[name] = { points, thick: across[Math.floor(many * 0.6)], long: Math.max(...points.map((p) => p[1])), tip: [0, 1, 2].map((k) => ends.reduce((sum, p) => sum + p[k], 0) / ends.length) };
  }
  const skins = skeleton.bones.map(() => []), gap = yield* sprinkles(skeleton, meshes, skins); skeleton.bones.forEach(({ name }, bone) => { made[name].skin = new Float32Array(skins[bone]); made[name].gap = gap; });
  return made;
};
const pause = () => new Promise((done) => { setTimeout(done); });
/** That, worked out once for each file (`key`: its shapes, which several may share) and a little at a time, so that no picture waits for it. */
export const madeOf = (key, skeleton, meshes) => {
  if (!known.has(key)) known.set(key, (async () => { const work = making(skeleton, meshes); for (;;) { const until = performance.now() + 3; do { const { done, value } = work.next(); if (done) return value; } while (performance.now() < until); await pause(); } })()); return known.get(key);
};

const q1 = new Quaternion(), q2 = new Quaternion(), q3 = new Quaternion(), a1 = new Vector3(), a2 = new Vector3(), a3 = new Vector3(), a4 = new Vector3(), X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), Z = new Vector3(0, 0, 1), DOWN = new Vector3(0, -1, 0);
const about = (o, x, y, z) => { o.setFromAxisAngle(Y, y); if (x) o.multiply(q3.setFromAxisAngle(X, x)); if (z) o.multiply(q3.setFromAxisAngle(Z, z)); return o; };

// Points all over their skin, as many on every bit of it: about SPRINKLED of them, in the measure of the bone they hang on. Gives how far apart they are, in the measure of the file.
const SPRINKLED = 6000;
const sprinkles = function* (skeleton, meshes, into) {
  const a = new Vector3(), b = new Vector3(), c = new Vector3(), e1 = new Vector3(), e2 = new Vector3(); let all = 0, each = 0, owed = 0, luck = 1; const dice = () => (luck = (luck * 16807) % 2147483647) / 2147483647;
  // (First how large they are, then the points.)
  for (const puts of [false, true]) { if (puts) each = all / SPRINKLED; for (const { geometry: { index, attributes: { position, skinIndex, skinWeight } } } of meshes) for (let n = 0, many = index ? index.count : position.count; n < many; n += 3) {
    if (n % 1500 === 0) yield;
    const i = index ? index.getX(n) : n; let most = 0, bone = -1; for (let k = 0; k < 4; k += 1) { const much = skinWeight.getComponent(i, k); if (much > most) { most = much; bone = skinIndex.getComponent(i, k); } } if (bone < 0 || !takesOf(skeleton.bones[bone].name)) continue;
    a.fromBufferAttribute(position, i); b.fromBufferAttribute(position, index ? index.getX(n + 1) : n + 1); c.fromBufferAttribute(position, index ? index.getX(n + 2) : n + 2); const area = e1.subVectors(b, a).cross(e2.subVectors(c, a)).length() / 2; if (!puts) { all += area; continue; }
    for (owed += area / each; owed >= 1; owed -= 1) { let s = dice(), t = dice(); if (s + t > 1) { s = 1 - s; t = 1 - t; } e1.copy(a).addScaledVector(e2.subVectors(b, a), s).addScaledVector(e2.subVectors(c, a), t).applyMatrix4(skeleton.boneInverses[bone]); into[bone].push(e1.x, e1.y, e1.z); }
  } } return Math.sqrt(all / SPRINKLED);
};

/** `bones`: theirs by name; `made`: madeOf's. All of it is worked out in the measure of the group they stand in: feet at 0, looking along z. */
export const createStricken = (bones, made, { without = null, keeps = null } = {}) => {
  const list = Object.values(bones), order = []; const takes = (bone) => { order.push(bone); for (const child of bone.children) if (child.isBone && bones[child.name] === child) takes(child); }; const roots = list.filter((bone) => !bone.parent?.isBone); roots.forEach(takes);
  const index = new Map(order.map((bone, n) => [bone, n])), up = order.map((bone) => (index.has(bone.parent) ? index.get(bone.parent) : -1)), of = Object.fromEntries(order.map((bone, n) => [bone.name, n])), P = order.map(() => new Vector3()), R = order.map(() => new Quaternion());
  const foot = roots[0]?.parent, holds = () => { let s = 1; for (let on = foot; on && !on.userData.stands; on = on.parent) s *= on.scale.x; return s; }; let size = 1; const base = new Vector3();
  // (What is above the first bone only makes them larger, and may set them aside: none of the files turns them.)
  const measure = () => { size = holds(); base.set(0, 0, 0); let s = 1; const all = []; for (let on = foot; on && !on.userData.stands; on = on.parent) all.unshift(on); for (const on of all) { base.addScaledVector(on.position, s); s *= on.scale.x; } };
  const place = (n) => { const bone = order[n], p = up[n]; if (p < 0) P[n].copy(bone.position).multiplyScalar(size).add(base); else P[n].copy(bone.position).multiplyScalar(size).applyQuaternion(R[p]).add(P[p]); };
  const read = () => { measure(); for (let n = 0; n < order.length; n += 1) { const p = up[n]; if (p < 0) R[n].copy(order[n].quaternion); else R[n].multiplyQuaternions(R[p], order[n].quaternion); place(n); } };
  const write = () => { for (let n = 0; n < order.length; n += 1) { const p = up[n]; if (p < 0) { order[n].quaternion.copy(R[n]); order[n].position.copy(P[n]).sub(base).divideScalar(size); } else order[n].quaternion.copy(R[p]).invert().multiply(R[n]).normalize(); } };
  // (`without(name)`: what has been cut off them; `keeps(name, point)`: whether that point of a bone is still theirs.)
  const hulls = order.map((bone) => (without?.(bone.name) ? [] : (made[bone.name]?.points || []).filter((p) => !keeps || keeps(bone.name, p)))), thick = (name) => (made[name]?.thick || 0.05) * size, has = (name) => of[name] !== undefined && !without?.(name);
  const kids = order.map((_, n) => up.flatMap((p, k) => (p === n ? [k] : []))), below = (n) => [n, ...kids[n].flatMap(below)], coreBelow = (n) => below(n).filter((k) => isCore(order[k].name));
  /** The lowest of what hangs on these bones: [how high, where]. */
  const low = (some, out = null) => { let y = Infinity; for (const n of some) for (const p of hulls[n]) { a1.set(p[0] * size, p[1] * size, p[2] * size).applyQuaternion(R[n]).add(P[n]); if (a1.y < y) { y = a1.y; out?.copy(a1); } } return y; };
  /** Turns a bone, and all that hangs on it, round where it begins. */
  const turns = (n, by) => { for (const k of below(n)) { R[k].premultiply(by); if (k !== n) P[k].sub(P[n]).applyQuaternion(by).add(P[n]); } };
  const chainsOf = order.flatMap((bone, n) => (!isCore(bone.name) && limpOf(bone.name) && up[n] >= 0 ? [n] : [])), six = of.body !== undefined && of.hips === undefined, serpent = () => !six && of.hips !== undefined && P[of.hips].y < 0.3 * P[of.head].y;
  const trunk = ["hips", "spine", "chest"].filter(has).map((name) => of[name]), legs = ["leg", "shin", "hock", "foot"].flatMap((name) => ["L", "R"].map((s) => name + s)).filter(has).map((name) => of[name]);
  /** Whether a long gown goes round both their legs, which would be pulled apart if they knelt. */
  const gowned = of.skirt0a !== undefined || (() => { const l = of.shinL, r = of.shinR; if (l === undefined || r === undefined) return false; read(); const wide = Math.min(thick("shinL"), thick("shinR")), high = P[of.head ?? l].y + 0.16; return wide > 0.07 * high && 2 * wide > 1.2 * Math.abs(P[l].x - P[r].x); })();
  // (Cloth and long spikes lie flat under them: they rest on what is inside. So nothing of the body itself is taken to be thicker than a body of that height is.)
  if (of.hips !== undefined) { read(); const high = (P[of.head ?? of.hips].y + 0.16) / size; for (const [names, across, back] of [[["hips", "spine", "chest"], gowned ? 0.075 : 0.115, 0.06], [gowned ? ["legL", "legR", "shinL", "shinR"] : [], 0.055, 1]]) for (const name of names) if (has(name)) hulls[of[name]] = hulls[of[name]].map(([x, y, z]) => { const l = Math.hypot(x, z), k = l > across * high ? (across * high) / l : 1; return [x * k, clamp(y, -back * high, 0.24 * high), z * k]; }); }
  let fall = null; const stood = order.map(() => new Quaternion()); let still = false;

  // One leg reaches for where its foot was, though the hips are elsewhere: the knee gives.
  const reaches = (s, ankle, turned) => {
    const l = of[`leg${s}`], k = of[`shin${s}`]; if (l === undefined || k === undefined) return; const next = kids[k].find((n) => isCore(order[n].name)); if (next === undefined) return; const hip = P[l], a = a2.copy(P[k]).sub(hip).length(), b = a2.copy(P[next]).sub(P[k]).length(), d = clamp(a3.copy(ankle).sub(hip).length(), Math.abs(a - b) + 1e-3, (a + b) * 0.9995); a3.normalize();
    const knee = a4.copy(P[k]).sub(hip); knee.addScaledVector(a3, -knee.dot(a3)); if (knee.length() < 0.02 * a) knee.copy(Z).applyQuaternion(turned).addScaledVector(a3, -a3.dot(Z)); knee.normalize(); const c = clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1), at = a1.copy(hip).addScaledVector(a3, a * c).addScaledVector(knee, a * Math.sqrt(1 - c * c));
    const to = at.clone(), end = hip.clone().addScaledVector(a3, d), rest = coreBelow(next).map((n) => [n, R[n].clone(), P[n].clone().sub(P[next])]); turns(l, q1.setFromUnitVectors(a2.copy(P[k]).sub(hip).normalize(), a3.copy(to).sub(hip).normalize())); turns(k, q1.setFromUnitVectors(a2.copy(P[next]).sub(P[k]).normalize(), a3.copy(end).sub(P[k]).normalize()));
    for (const [n, r, off] of rest) { R[n].copy(r); P[n].copy(end).add(off); }
  };
  // Something long is laid on the ground, or lifted out of it, by turning it where it begins. `lies`: 0 to 1, how much of what is between it and the ground it goes down.
  const lays = (n, some, lies, most) => { const y = low(some, a4), gap = y === Infinity ? 0 : y < 0 ? y : y * lies; if (Math.abs(gap) < 1e-3) return; const flat = Math.hypot(a4.x - P[n].x, a4.z - P[n].z), long = a4.distanceTo(P[n]); if (long < 0.03) return; a2.set(a4.z - P[n].z, 0, -(a4.x - P[n].x)); if (flat < 1e-3) return; a2.normalize(); /* (Round the level line square to it: up is a turn the other way.) */ const now = Math.asin(clamp((a4.y - P[n].y) / long, -1, 1)), then = Math.asin(clamp((a4.y - gap - P[n].y) / long, -1, 1)); turns(n, q1.setFromAxisAngle(a2, -clamp(then - now, -most, most))); };
  // Something long in a hand comes down too, until its end lies on the ground.
  const rests = (n, much) => { const tip = made[order[n].name]?.tip; if (!tip || much <= 0) return; a4.set(...tip).multiplyScalar(size); const long = a4.length(); if (long < 0.4) return; a4.applyQuaternion(R[n]); const flat = Math.hypot(a4.x, a4.z); if (flat < 0.02) a2.set(1, 0, 0); else a2.set(a4.z, 0, -a4.x).normalize(); turns(n, q1.setFromAxisAngle(a2, (Math.asin(clamp(a4.y / long, -1, 1)) - Math.asin(clamp((0.03 - P[n].y) / long, -1, 1))) * much)); };
  // What hangs loose: each piece turns towards straight down, and stops at the ground, or at the body it lies on.
  const inner = [["hips", "chest"], ["chest", "head"], ["legL", "shinL"], ["legR", "shinR"], ["shinL", "footL"], ["shinR", "footR"]].filter(([a, b]) => of[a] !== undefined && of[b] !== undefined);
  const droops = (much, dt) => {
    for (const n of chainsOf) {
      const { name } = order[n], limp = limpOf(name) * much, hull = made[name], next = kids[n].find((k) => !isCore(order[k].name)); place(n); R[n].multiplyQuaternions(R[up[n]], fall ? fall.loose[n] : order[n].quaternion); const end = a1; if (next !== undefined) end.copy(order[next].position).multiplyScalar(size); else if (hull?.tip) end.set(...hull.tip).multiplyScalar(size); else end.set(0, 0.08 * size, 0); const long = end.length(); if (long < 1e-3) continue; end.applyQuaternion(R[n]).normalize();
      // (It doesn't get there at once: it is dragged after them.)
      const had = fall && (fall.ways[n] ||= end.clone()), cloth = CLOTH.test(name), way = a2.copy(end).lerp(DOWN, limp), r = cloth ? 0.012 : Math.max(0.012, Math.min(0.12, thick(name) * 0.7)); if (way.length() < 1e-3) way.copy(end); way.normalize(); if (had) { way.lerp(had, Math.exp(-dt * 11)); if (way.length() < 1e-3) way.copy(had); way.normalize(); } const tip = a3.copy(P[n]).addScaledVector(way, long);
      if (cloth) for (const [from, to] of inner) { const a = P[of[from]], b = P[of[to]], thickHere = thick(from) * 0.82, l2 = a4.copy(b).sub(a).lengthSq(), t = clamp(v.copy(tip).sub(a).dot(a4) / (l2 || 1), 0, 1); w.copy(a).addScaledVector(a4, t); const off = tip.distanceTo(w); if (off < thickHere && off > 1e-4) tip.sub(w).multiplyScalar(thickHere / off).add(w); }
      if (tip.y < r) tip.y = r; way.copy(tip).sub(P[n]); if (P[n].y < long && way.y < r - P[n].y + 1e-4) { /* (Along the ground it is as long as it was.) */ const down = clamp((r - P[n].y) / long, -1, 1), flat = Math.sqrt(1 - down * down), l = Math.hypot(way.x, way.z); if (l > 1e-4) way.set((way.x / l) * flat, down, (way.z / l) * flat); else way.set(end.x, 0, end.z).normalize().multiplyScalar(flat).setY(down); } if (had) { const l = Math.hypot(had.x, had.z); if (Math.hypot(way.x, way.z) < 0.2 && l > 0.05) { way.x += (had.x / l) * 0.2; way.z += (had.z / l) * 0.2; } had.copy(way).normalize(); }
      R[n].premultiply(q1.setFromUnitVectors(end, way.normalize()));
      // (The last piece of a cape is often turned up at the hem, as it lay on the floor behind them: it is turned until it lies as flat as it can.)
      if (cloth && next === undefined && fall && hulls[n].length) { const l = Math.hypot(way.x, way.z); if (l > 0.05) { const axis = a2.set(way.z / l, 0, -way.x / l); let best = Infinity, by = 0; for (let k = -8; k <= 8; k += 1) { q2.setFromAxisAngle(axis, k * 0.2).multiply(R[n]); let most = 0; for (const p of hulls[n]) { const y = P[n].y + a4.set(...p).multiplyScalar(size).applyQuaternion(q2).y; most = Math.max(most, y, -y * 0.5); } most += Math.abs(k) * 0.006; if (most < best) { best = most; by = k * 0.2; } } const was = fall.lies[n] || 0; fall.lies[n] = was + (by * much - was) * (1 - Math.exp(-dt * 9)); R[n].premultiply(q2.setFromAxisAngle(axis, fall.lies[n])); } }
      /* (Cloth may lie under them.) */ const y = cloth ? 0 : low([n], a4); if (y < -0.005 && a4.distanceTo(P[n]) > 0.03) { const l = a4.distanceTo(P[n]), flat = Math.hypot(a4.x - P[n].x, a4.z - P[n].z); if (flat > 0.02) { a2.set(a4.z - P[n].z, 0, -(a4.x - P[n].x)).normalize(); R[n].premultiply(q1.setFromAxisAngle(a2, -Math.min(1.2, Math.asin(clamp(-P[n].y / l, -1, 1)) - Math.asin(clamp((a4.y - P[n].y) / l, -1, 1))))); } }
    }
  };
  const small = order.flatMap((bone, n) => (!isCore(bone.name) && !limpOf(bone.name) && up[n] >= 0 ? [n] : [])), follows = () => { for (const n of small) { R[n].multiplyQuaternions(R[up[n]], fall ? fall.loose[n] : order[n].quaternion); place(n); } };

  return {
    bones, get size() { return size; }, get six() { return six; }, gowned, get snake() { return serpent(); }, P, R, of, read, write, /** The outermost points of what is solid on a bone: nothing of cloth, tails or wings. */ solid: (name) => (six || isCore(name) ? hulls[of[name]] || [] : []),
    /** How they stand when nothing happens to them: to be told once, while they are posed so. */
    stands() { read(); R.forEach((r, n) => stood[n].copy(r)); return this; }, get stood() { return stood; }, /** The same, from another of theirs. */ knows(other) { order.forEach(({ name }, n) => stood[n].copy(other.stood[other.of[name]])); return this; },
    /** A hit bends them, over whatever they are doing just then. `me`: struck.js createStruck's; `step`: rounds of both feet, for a limp. */
    bends(me, step = 0) {
      if (!me || (!me.wakes && !me.limps)) return; read(); const { off } = me; let [ct, cl, cs, nt, nn, nk, lean, tilt, dip, sway] = off;
      if (me.limps) { const p = (((step + (me.limps - 1) / 2) % 1) + 1) % 1, bears = Math.max(0, Math.sin(Math.min(1, p / 0.6) * Math.PI)) * me.lame; dip -= 0.055 * bears; tilt += (me.limps > 1 ? -1 : 1) * 0.12 * bears; cl += 0.16 * me.lame; }
      if (six) { const body = of.body; turns(body, about(q2, (cl + lean) * 0.35, ct * 0.35, (cs + tilt) * 0.6)); for (const n of below(body)) P[n].y += dip * 0.8 * size; if (of.head !== undefined) turns(of.head, about(q2, nn * 0.6, nt * 0.8, nk * 0.5)); write(); return; }
      const high = P[of.hips].y / 0.95, ankles = ["L", "R"].map((s) => { const k = of[`shin${s}`], next = k === undefined ? undefined : kids[k].find((n) => isCore(order[n].name)); return next === undefined ? null : [next, P[next].clone(), coreBelow(next).map((n) => [n, R[n].clone(), P[n].clone()])]; }), snake = serpent();
      if (!snake) { turns(of.hips, about(q2, lean, 0, tilt)); for (const n of below(of.hips)) { P[n].y += dip * high; P[n].x += sway * 0.5 * high; } }
      const arms = ["L", "R"].map((s) => (of[`arm${s}`] === undefined ? null : R[of[`arm${s}`]].clone())); turns(of.spine, about(q2, cl * 0.45, ct * 0.45, cs * 0.45)); if (of.chest !== undefined) turns(of.chest, about(q2, cl * 0.55, ct * 0.55, cs * 0.55)); if (of.neck !== undefined) turns(of.neck, about(q2, nn * 0.45, nt * 0.45, nk * 0.45)); if (of.head !== undefined) turns(of.head, about(q2, nn * 0.55, nt * 0.55, nk * 0.55));
      // (The arms hang on more than they turn with the breast; then they are thrown as the row says.)
      ["L", "R"].forEach((s, k) => { const n = of[`arm${s}`]; if (n === undefined) return; q1.copy(arms[k]).multiply(q2.copy(R[n]).invert()); turns(n, q3.identity().slerp(q1, 0.35).clone()); const [out, high_, on] = [off[10 + k * 3], off[11 + k * 3], off[12 + k * 3]], side = k ? -1 : 1; if (Math.abs(out) + Math.abs(on) > 1e-4) turns(n, about(q2, -on * 0.9, 0, out * 0.9 * side)); if (of[`fore${s}`] !== undefined && Math.abs(high_) > 1e-4) turns(of[`fore${s}`], q1.setFromAxisAngle(X, -high_ * 1.5)); });
      if (!snake) ["L", "R"].forEach((s, k) => { if (!ankles[k]) return; reaches(s, ankles[k][1], R[of.hips]); });
      write();
    },
    /** They begin to fall, from just as they are. `driver`: the rig (SceneMaker/js/move/rig.js Body), posed by the row they stand by; `row`: that row. */
    begins(driver, row) { read(); still = false; fall = { from: R.map((r) => r.clone()), at: P.map((p) => p.clone()), loose: order.map((bone) => bone.quaternion.clone()), ref: driver ? driver.Q.map(([x, y, z, k]) => new Quaternion(x, y, z, k).invert()) : null, h: row ? [row[HX], row[HY], row[HZ]] : [0, 1, 0], ways: [], lies: [], y: P[of.hips ?? 0].y, v: 0, rests: true, luck: 0.5, snake: serpent() }; return this; },
    get falling() { return Boolean(fall); }, /** Whole again. */ rises() { fall = null; still = false; },
    /** One moment of it, `t` 0 to 1; `driver`: posed by the row they fall by. */
    falls(driver, row, t, dt = 1 / 60) {
      if (!fall || still) return; const { from, at, ref, h, snake } = fall, own = soft(t / 0.55), limp = soft(t / 0.6), ends = soft((t - 0.62) / 0.3);
      const turned = (name) => { const [x, y, z, k] = driver.Q[LIKE[name]]; return q1.set(x, y, z, k).multiply(ref[LIKE[name]]); };
      // (What they hold in both hands goes with the breast, and the legs in a gown go with the hips.)
      const own_ = (name) => { const arm = /^(arm|fore|hand)/.test(name), leg = /^(leg|shin|hock|foot)/.test(name); if (snake && arm) return turned("chest"); const q = turned(name); if (gowned && leg) { q2.copy(q); turned("hips"); q1.slerp(q2, 0.3); } return q1; };
      for (let n = 0; n < order.length; n += 1) { const { name } = order[n]; if (!isCore(name)) continue; if (up[n] < 0) { const k = at[n].y / Math.max(0.3, h[1]); P[n].copy(at[n]); if (!snake) { P[n].x += (row[HX] - h[0]) * k; P[n].z += (row[HZ] - h[2]) * k; P[n].y = at[n].y * (row[HY] / h[1]); } } else place(n); if (snake && name === "hips") R[n].copy(from[n]); else { R[n].copy(own_(name)); R[n].multiply(q2.copy(from[n]).slerp(stood[n], own)); } }
      // Set down on what they have there: at first on their feet, lying there on their back or their front, and no part of either in the ground.
      if (!snake) {
        // (A foot bears them only while it is flat; on their knees it lies behind them. And however suddenly nothing holds them any more, they come down no faster than things fall.)
        const flat = (n) => a1.copy(Y).applyQuaternion(q1.copy(from[n]).invert()).applyQuaternion(R[n]).y > 0.86, holds_ = legs.filter((n) => !/^foot/.test(order[n].name) || flat(n)), lowest = Math.min(low(trunk), t < 0.4 ? low(holds_) : Infinity), hips = of.hips, want = P[hips].y - (Number.isFinite(lowest) ? (lowest > 0 ? lowest * soft(t / 0.15) : lowest) : 0), y = Math.max(want, fall.y - (fall.v + G * dt) * dt), by = y - P[hips].y;
        fall.v = Math.max(0, (fall.y - y) / Math.max(1e-4, dt)); fall.y = y; fall.rests = y - want < 0.004; for (let n = 0; n < order.length; n += 1) P[n].y += by;
      }
      else { const y = low([of.chest, of.spine].filter((n) => n !== undefined)); if (y < 0) lays(of.spine, [of.chest, of.spine], 0, 1.2); }
      // Then what is long on them: arms, legs, and the head last.
      for (const s of ["L", "R"]) { if (has(`foot${s}`)) lays(of[`foot${s}`], [of[`foot${s}`]], 0, 1); if (has(`leg${s}`)) { lays(of[`leg${s}`], ["leg", "shin", "hock", "foot"].map((name) => of[name + s]).filter((n) => n !== undefined), ends * 0.9, 0.7); if (has(`shin${s}`)) lays(of[`shin${s}`], ["shin", "hock", "foot"].map((name) => of[name + s]).filter((n) => n !== undefined), ends * 0.8, 0.8); } }
      if (!snake) for (const s of ["L", "R"]) if (has(`arm${s}`)) { const all = ["arm", "fore", "hand"].map((name) => of[name + s]).filter((n) => n !== undefined); lays(all[0], all, ends * 0.85, 1.1); if (all.length > 1) lays(all[1], all.slice(1), ends * 0.85, 1.1); if (all.length > 2) { lays(all[2], all.slice(2), ends * 0.5, 0.8); rests(all[2], ends); } }
      if (has("head") && has("neck")) { lays(of.neck, [of.neck, of.head], ends * 0.8, 0.45); lays(of.head, [of.head], ends * 0.6, 0.4); } else if (has("head")) lays(of.head, [of.head], ends * 0.6, 0.6);
      follows(); droops(limp, dt); follows(); write(); if (t >= 1 && fall.rests) still = true;
    },
    /** The six-legged fall: it goes down under itself, or over on its back, and its legs draw in. `push`: [x, z] as they see it; `over`: whether it goes right over. */
    folds(t, { push = [0, -1], over = false } = {}) {
      if (!fall || still) return; const { from, at, loose } = fall, body = of.body, go = soft(t / 0.72), k = soft((t - 0.12) / 0.8), l = Math.hypot(...push) || 1; q2.setFromAxisAngle(a2.set(push[1] / l, 0, -push[0] / l), (over ? 2.75 : 0.22) * (over ? go : soft(t / 0.5)));
      for (let n = 0; n < order.length; n += 1) { if (n === body) { P[n].copy(at[n]); P[n].x += (push[0] / l) * 0.35 * go * size; P[n].z += (push[1] / l) * 0.35 * go * size; R[n].multiplyQuaternions(q2, from[n]); } else { place(n); R[n].multiplyQuaternions(R[up[n]], loose[n]); } }
      const arc = over ? Math.sin(Math.min(1, t / 0.72) * Math.PI) * 0.25 * size : 0;
      for (const side of ["L", "R"]) for (const pair of [1, 2, 3]) {
        const [a, b, c] = ["a", "b", "c"].map((part) => of[`${side}${pair}${part}`]); if (a === undefined) continue; const wild = 0.75 + 0.5 * (((pair * 0.37 + (side === "L" ? 0.21 : 0.63) + fall.luck) * 7.3) % 1); place(a); R[a].multiplyQuaternions(R[up[a]], loose[a]); for (const n of below(a)) if (n !== a) { place(n); R[n].multiplyQuaternions(R[up[n]], loose[n]); }
        // (Towards the middle under its body: that is where dead legs go.)
        const middle = a3.set(0, -0.55 * size, 0.05).applyQuaternion(q2).add(P[body]); for (const [n, much] of [[a, over ? 0.35 : 0.1], [b, over ? 0.75 : 0.45], [c, 0.85]]) { if (n === undefined) continue; const next = kids[n][0], end = next !== undefined ? a1.copy(P[next]) : a1.set(0, (made[order[n].name]?.long || 0.3) * size, 0).applyQuaternion(R[n]).add(P[n]); end.sub(P[n]).normalize(); a4.copy(middle).sub(P[n]).normalize(); q1.setFromUnitVectors(end, a4); turns(n, q3.identity().slerp(q1, much * wild * k * 0.8).clone()); }
      }
      const rest = low([body, of.head].filter((n) => n !== undefined)), limbs = low(order.flatMap(({ name }, n) => (/^[LR][123]/.test(name) ? [n] : []))), bears = 1 - soft((t - 0.15) / 0.5), gap = Math.min(rest, limbs + (1 - bears) * 9); for (const p of P) p.y -= gap - arc * (1 - soft((t - 0.6) / 0.2));
      for (const side of ["L", "R"]) for (const pair of [1, 2, 3]) for (const part of ["a", "b", "c"]) { const n = of[`${side}${pair}${part}`]; if (n !== undefined) lays(n, below(n), part === "a" && !over ? soft((t - 0.6) / 0.3) : 0, 1.4); }
      write(); if (t >= 1) still = true;
    },
    set luck(value) { if (fall) fall.luck = value; },
  };
};

// ---- Where a shot meets them ----
const TAKES = { head: ["head", 1], jaw: ["head", 1], neck: ["body", 1.2], chest: ["body", 1.2], clav: ["body", 1.2], spine: ["body", 1], hips: ["body", 1], body: ["body", 1], tail: ["body", 0.5], limb: ["body", 0.5], trunk: ["body", 0.5], petal: ["body", 0.5], leaf: ["body", 0.5], frond: ["body", 0.5], spike: ["body", 0.5], eye: ["head", 1], lid: ["head", 1], fing: ["arm", 0.4], thumb: ["arm", 0.4], skirt: ["leg", 0.5], leg: ["leg", 0.6], shin: ["leg", 0.5], hock: ["leg", 0.5], foot: ["leg", 0.5], arm: ["arm", 0.5], fore: ["arm", 0.4], hand: ["arm", 0.4] };
const takesOf = (name) => TAKES[/^[LR][123]/.test(name) ? "shin" : name.replace(/\d+[ab]?$/, "").replace(/[LR]$/, "")];
/** What a shot can hit of them: [{ bone, skin, part, times }], `skin` its points as [x, y, z, x, y, z, ...]. What only hangs on them, a cape or wings, it flies through, and a skirt too unless it is a whole gown (`gowned`), which has no legs in it. `head`: how much worse it is there. */
export const skinOf = (bones, made, head, gowned) => Object.keys(bones).flatMap((name) => { const takes = takesOf(name); if (!gowned && /^skirt/.test(name)) return []; return takes && made[name]?.skin?.length ? [{ bone: name, skin: made[name].skin, part: takes[0], times: takes[0] === "head" ? head : takes[1] }] : []; });
const inv = new Matrix4(), o1 = new Vector3(), d1 = new Vector3();
/** Where a line first meets their skin: { far, bone, part, times } or null. `from`, `way`: in the world, `way` one metre long; `near`: how far off it a point of theirs may be, in metres. */
export const meetsSkin = (bones, skins, from, way, near) => {
  let far = Infinity, best = null; for (const one of skins) {
    inv.copy(bones[one.bone].matrixWorld).invert(); o1.set(...from).applyMatrix4(inv); d1.set(...way).transformDirection(inv); const s = Math.cbrt(Math.abs(inv.determinant())), r2 = (near * s) ** 2, { skin } = one, { x, y, z } = o1, { x: u, y: v_, z: w_ } = d1;
    for (let n = 0; n < skin.length; n += 3) { const a = skin[n] - x, b = skin[n + 1] - y, c = skin[n + 2] - z, t = a * u + b * v_ + c * w_; if (t <= 0 || t >= far * s || a * a + b * b + c * c - t * t > r2) continue; far = t / s; best = one; }
  }
  return best && { far, bone: best.bone, part: best.part, times: best.times };
};
/** The point of their skin that is nearest to a place in the world: { bone, at: where it is, off: how far off, in metres }. */
export const nearestSkin = (bones, skins, at) => { let least = Infinity, name = "", nth = 0, of = null; for (const { bone, skin } of skins) { inv.copy(bones[bone].matrixWorld).invert(); o1.set(...at).applyMatrix4(inv); const s2 = Math.cbrt(Math.abs(inv.determinant())) ** 2; for (let n = 0; n < skin.length; n += 3) { const d = ((skin[n] - o1.x) ** 2 + (skin[n + 1] - o1.y) ** 2 + (skin[n + 2] - o1.z) ** 2) / s2; if (d < least) { least = d; name = bone; nth = n; of = skin; } } } return of && { bone: name, off: Math.sqrt(least), at: o1.set(of[nth], of[nth + 1], of[nth + 2]).applyMatrix4(bones[name].matrixWorld).toArray() }; };
