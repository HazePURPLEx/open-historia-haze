/*! Open Historia — a swarm: an animal's steps, worked out once and kept in a small picture © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One animal alone sets down every foot by itself (life/wild/gait.js). Hundreds can't: so its steps, its strike and its death are gone through once, and how each bone stands at each
// moment is written into a picture, a row for each moment. The graphics card reads it there, for as many of them as one likes (look.js).
import { Bone, DataTexture, DataUtils, HalfFloatType, LinearFilter, Matrix4, NearestFilter, Object3D, Quaternion, RGBAFormat, Vector3 } from "three";
import { createGait, GAITS } from "../life/wild/gait.js";

const X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), Z = new Vector3(0, 0, 1), soft = (t) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); };
const RUN = 32, IDLE = 40, STRIKE = 20, CURL = 14, FLAIL = 24;
const legsOf = (rows) => rows.map(({ name }) => /^([LR])(\d)a$/.exec(name)).filter(Boolean).map(([, side, n]) => ({ name: `${side}${n}`, k: side === "L" ? 1 : -1, n: Number(n) }));

// What each kind does besides its feet as it strikes: t from 0 to 1, `by` its bones, `add` turns one a little more.
const STRIKES = {
  reaper(t, add) {
    // (Both scythes go up and back, then down in front of it, one just after the other.)
    for (const [side, k, late] of [["L", 1, 0], ["R", -1, 0.09]]) { const s = t - late, up = soft(s / 0.36) * (1 - soft((s - 0.4) / 0.14)), down = soft((s - 0.4) / 0.13) * (1 - soft((s - 0.62) / 0.34)); add(`arm${side}`, X, -0.75 * up + 0.42 * down); add(`arm${side}`, Y, k * (0.16 * up - 0.2 * down)); add(`scythe${side}`, X, -0.5 * up + 0.55 * down); add(`tip${side}`, X, -0.25 * up + 0.3 * down); }
    const lifts = soft(t / 0.36) * (1 - soft((t - 0.42) / 0.16)); add("body", X, -0.2 * lifts + 0.13 * soft((t - 0.42) / 0.12) * (1 - soft((t - 0.6) / 0.35)));
  },
  beetle(t, add) {
    const opens = soft(t / 0.3) * (1 - soft((t - 0.4) / 0.1)), snaps = soft((t - 0.38) / 0.1) * (1 - soft((t - 0.6) / 0.35)); add("jawL", Y, 0.55 * opens - 0.12 * snaps); add("jawR", Y, -0.55 * opens + 0.12 * snaps); add("head", X, -0.32 * opens + 0.24 * snaps); add("thorax", X, -0.16 * opens + 0.12 * snaps); add("body", X, -0.12 * opens + 0.08 * snaps);
  },
};
/** `it`: bring.js's animal. Gives { picture, bones, many, long, rows: { run, idle, strike, curl, flail: [first row, how many, seconds] } }; `long`: how far it goes in one round of steps, in its own measure. */
export const bakeMoves = (it) => {
  const { name, bones: rows } = it, legs = legsOf(rows), world = new Object3D(), place = new Object3D(), gait = createGait(name, rows, { on: world, low: 0 }), { bones, root } = gait; world.add(place); place.add(root); world.updateMatrixWorld(true);
  const wide = rows.length * 3, all = [], back = new Matrix4(), one = new Matrix4(), bind = rows.map(({ at }) => new Matrix4().makeTranslation(-at[0], -at[1], -at[2])), by = Object.fromEntries(bones.map((bone) => [bone.name, bone])), q = new Quaternion(), out = {};
  const keep = () => { world.updateMatrixWorld(true); back.copy(place.matrixWorld).invert(); const row = new Float32Array(wide * 4); bones.forEach((bone, n) => { const e = one.multiplyMatrices(back, bone.matrixWorld).multiply(bind[n]).elements; for (let r = 0; r < 3; r += 1) for (let c = 0; c < 4; c += 1) row[(n * 3 + r) * 4 + c] = e[c * 4 + r]; }); all.push(row); };
  const add = (key, axis, angle) => { const bone = by[key === "body" ? root.name : key]; if (bone && angle) bone.quaternion.multiply(q.setFromAxisAngle(axis, angle)); };
  const clip = (key, many, seconds, make) => { const from = all.length; for (let n = 0; n < many; n += 1) make(n); out[key] = [from, many, seconds]; };
  const go = (dt, speed) => { place.position.z += speed * dt; world.updateMatrixWorld(true); gait.pose(dt, { speed, floor: () => 0 }); };
  // Running: longer steps than it takes alone. It runs until its steps are even, then one whole round is kept, and its first moment once more at the end.
  const its = GAITS[name], long = (its.step * 1.45) / its.stands, speed = its.step * 1.6 * 1.45, dt = long / speed / RUN; for (let n = 0; n < RUN * 3; n += 1) go(dt, speed); while (gait.round > 1.2 / RUN) go(dt, speed);
  clip("run", RUN + 1, long / speed, () => { keep(); go(dt, speed); }); { const [from] = out.run; all[from + RUN] = all[from].slice(); }
  // Standing: it shifts and feels about. The last moments pass into the first, so that it can go round and round.
  for (let n = 0; n < 60; n += 1) go(1 / 20, 0); const rests = 4.2, blend = 8; clip("idle", IDLE + 1, rests, () => { keep(); go(rests / IDLE, 0); }); { const [from] = out.idle, more = []; for (let n = 0; n < blend; n += 1) { keep(); more.push(all.pop()); go(rests / IDLE, 0); } for (let n = 0; n < blend; n += 1) { const k = soft((n + 0.5) / blend), a = more[n], b = all[from + n]; for (let i = 0; i < b.length; i += 1) b[i] = a[i] * (1 - k) + b[i] * k; } all[from + IDLE] = all[from].slice(); }
  const stood = bones.map((bone) => [bone.quaternion.clone(), bone.position.clone()]), stands = () => bones.forEach((bone, n) => { bone.quaternion.copy(stood[n][0]); bone.position.copy(stood[n][1]); });
  clip("strike", STRIKE, 0.72, (n) => { stands(); STRIKES[name]?.(n / (STRIKE - 1), add); keep(); });
  // Dead, its legs fold in under it, the hind ones a moment later. What it carries before it sinks to its chest.
  const folded = (t, kicks = 0, s = 0) => { stands(); for (const { name: leg, k, n } of legs) { const f = soft(t * 1.5 - n * 0.12), w = kicks * Math.sin(s * Math.PI * 2 * (n % 2 ? 2 : 3) + n * 2.1 + k); add(`${leg}a`, Z, -k * (0.95 * f + 0.34 * w)); add(`${leg}a`, Y, kicks * 0.3 * Math.sin(s * Math.PI * 4 + n * 1.7 + k)); add(`${leg}b`, Z, -k * (0.9 * f + 0.4 * w)); add(`${leg}c`, Z, -k * (0.55 * f - 0.3 * w)); } for (const [side, k] of [["L", 1], ["R", -1]]) { const f = soft(t); add(`arm${side}`, X, 0.55 * f - 0.3 * kicks * Math.sin(s * Math.PI * 4 + k)); add(`arm${side}`, Y, -k * 0.3 * f); add(`scythe${side}`, X, 0.7 * f); add(`jaw${side}`, Y, k * (0.3 * f + 0.2 * kicks * Math.sin(s * Math.PI * 6))); add(`feel${side}`, Y, k * 0.5 * f); } };
  clip("curl", CURL, 0.55, (n) => { folded(n / (CURL - 1)); keep(); });
  // On its back and alive: its legs kick in the air.
  clip("flail", FLAIL + 1, 0.9, (n) => { folded(0.42, 1, n / FLAIL); keep(); });
  const data = new Uint16Array(wide * all.length * 4); all.forEach((row, n) => { for (let k = 0; k < row.length; k += 1) data[n * wide * 4 + k] = DataUtils.toHalfFloat(row[k]); });
  // (Between two rows the card mixes by itself; between two bones never, since each is read in its middle.)
  const picture = new DataTexture(data, wide, all.length, RGBAFormat, HalfFloatType); picture.magFilter = picture.minFilter = LinearFilter; picture.generateMipmaps = false; picture.needsUpdate = true;
  return { picture, bones: rows.length, many: all.length, long, rows: out, all, wide };
};
/** Which part of the animal each bone belongs to, for those that are torn to pieces: the names of the parts and, of each bone, the number of its part. */
export const partsOf = (rows) => { const names = [], of = rows.map(({ name }) => { const leg = /^([LR]\d)[abc]$/.exec(name), key = leg ? leg[1] : /^(arm|scythe|tip)[LR]$/.test(name) ? `arm${name.slice(-1)}` : /^tail/.test(name) ? "tail" : /^(thorax|head|jaw|feel)/.test(name) ? "head" : "body"; if (!names.includes(key)) names.push(key); return names.indexOf(key); }); return { names, of }; };
export { Bone, NearestFilter };
