/*! Open Historia — made worlds: an animal of a world with its body: how it stands, looks about, grazes, bites, swims and falls © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// minds.js says where it is and what it does; this moves its grown body (bodies.js, made/creatures/body.js) after that. Its own way of holding head, neck, jaw and tail is given to the gait as `does`; the feet are the gait's.
import { Matrix4, Quaternion, Vector3 } from "three";
import { clamp, mix } from "../noise.js";
import { createBody, createKind, FINE, gaitOf } from "../creatures/body.js";
import { coatOf } from "../creatures/coat.js";
import { plan } from "../creatures/grow.js";
import { BODIES, grownOf } from "./bodies.js";

const X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), Z = new Vector3(0, 0, 1), angle = (a) => Math.atan2(Math.sin(a), Math.cos(a)), ease = (dt, k) => 1 - Math.exp(-dt * k), soft = (v) => { const t = clamp(v); return t * t * (3 - 2 * t); };
/** How it holds itself. `how`: { side, up: where it looks; low, jaw, snap: as minds.js has them; runs: 0 to 1; gone: how far it has fallen; paddles }. */
const HOLDS = {
  // (Grazing, the neck goes down all the way, pulls, and now and then comes up to listen. Running, it lies ahead.)
  walker({ turn, wave, root }, m, s, { side, up, low, runs, gone, luck }) {
    const eats = low * (0.25 + 0.75 * soft(0.5 + 1.1 * wave(0.55, luck * 20))), pulls = eats * Math.max(0, wave(2.6, luck * 5)), nods = Math.sin(s * 2 + 0.5) * m; root.quaternion.multiply(new Quaternion().setFromAxisAngle(Z, 0.02 * Math.sin(s) * m)).multiply(new Quaternion().setFromAxisAngle(X, 0.05 * Math.sin(s * 2) * runs)); turn("thorax", Y, 0.035 * Math.sin(s) * m + side * 0.08, X, 0.12 * eats + 0.012 * wave(0.9));
    turn("neck1", X, 1.28 * eats + 0.42 * runs + 0.05 * nods + 0.02 * wave(0.7) + 0.35 * gone, Y, side * 0.30 + 0.22 * eats * wave(0.5, 2)); turn("neck2", X, 0.72 * eats - 0.20 * runs + 0.04 * nods - 0.1 * up + 0.3 * gone, Y, side * 0.35 + 0.05 * wave(0.37)); turn("head", X, -0.55 * eats - 0.18 * runs - 0.05 * nods + 0.10 * pulls - 0.25 * up - 0.3 * gone, Y, side * 0.35 + 0.10 * wave(0.41, 1) * (1 - m)); turn("jaw", X, 0.14 * eats * Math.max(0, wave(5.1)) + 0.02);
    for (let n = 1; n < 4; n += 1) turn(`tail${n}`, Y, 0.22 * (0.4 * m * Math.sin(s - n * 0.7) + 0.7 * wave(1.1, -n * 0.8) * (1 - gone)), X, -0.16 * runs + 0.05 * wave(1.3, -n));
  },
  // (Its whole body winds as it goes, as a lizard's does. Before it bites the upper jaw goes up as well as the lower one down.)
  lurker({ turn, wave, root }, m, s, { side, up, low, jaw, snap, paddles, gone }) {
    const winds = Math.sin(s) * m * (1 + 0.5 * paddles), lunge = Math.sin(clamp(snap / 0.3) * Math.PI); root.quaternion.multiply(new Quaternion().setFromAxisAngle(Y, -0.10 * winds)); root.position.z += 0.42 * lunge; root.position.y -= 0.05 * lunge; turn("thorax", Y, 0.20 * winds + side * 0.10, X, 0.03 * wave(0.8) - 0.04 * jaw); turn("neck1", Y, 0.06 * winds + side * 0.35, X, -0.05 * jaw + 0.06 * low); turn("neck2", Y, -0.10 * winds + side * 0.35, X, -0.04 * jaw - 0.2 * up); turn("head", Y, -0.14 * winds + side * 0.25 + 0.05 * wave(0.4) * (1 - m), X, -0.16 * jaw + 0.15 * low * (1 - jaw) - 0.2 * up); turn("jaw", X, 0.03 + 0.62 * jaw + 0.25 * gone);
    for (let n = 1; n < 4; n += 1) turn(`tail${n}`, Y, (0.30 * m + 0.14 * (1 - gone)) * Math.sin(m > 0.1 ? s - 0.9 * n - 1.2 : s) + 0.20 * wave(0.7, -n * 0.9) * (1 - m) * (1 - gone), X, 0.03 * wave(0.9, -n));
  },
  // (It tilts its head at whoever it looks at.)
  lampkin({ turn, wave, root }, m, s, { side, up, low, looks, runs, luck }) {
    const tilts = looks * Math.sin(wave(0.33, luck * 9) * 2.2) * 0.34 * (1 - m); root.position.y += 0.014 * Math.abs(Math.sin(s)) * m; turn("thorax", X, 0.12 * low + 0.02 * wave(2.1), Z, 0.06 * Math.sin(s) * m); turn("neck1", X, 0.25 * low - 0.10 * up, Y, side * 0.35); turn("neck2", X, 0.15 * low - 0.15 * up, Y, side * 0.3); turn("head", Y, side * 0.35 + 0.10 * wave(0.6, 1) * (1 - looks), X, -0.5 * up + 0.10 * low + 0.05 * Math.sin(s * 2) * m); turn("jaw", X, 0.02 + 0.10 * Math.max(0, wave(0.9, luck * 7)) ** 6);
    for (let n = 1; n < 4; n += 1) turn(`tail${n}`, Y, 0.30 * wave(looks ? 5.5 : 1.7, -n * 0.7) * (1 - 0.6 * runs) * (1 - low), X, 0.35 * low + 0.06 * wave(1.4, -n));
  },
};
// Any other animal goes as made/creatures/body.js has it. On top of that it looks about, grazes as far down as its neck lets it, and opens its jaws.
const anyHolds = (g) => {
  const own = gaitOf({ ...g, grazes: false }).does, N = g.neck, high = g.legs[0].long + g.chest * 0.5, long = N.long + g.head.long * 0.8, down = clamp((N.up || 0) + Math.asin(clamp((high - 0.1) / long, 0, 0.8)), 0.2, 2.1);
  return (bones, m, s, how) => { const { side, up, low, jaw, gone, wave } = { wave: bones.wave, ...how }, { turn } = bones; own(bones, m, s, { looks: clamp(side), calls: 0, jaw: 0 }); const eats = low * (0.3 + 0.7 * soft(0.5 + 1.1 * wave(0.55, how.luck * 20))), nods = 0.03 * Math.sin(s * 2) * m;
    turn("neck1", X, 0.62 * down * eats + nods + 0.35 * gone, Y, side * 0.30); turn("neck2", X, 0.38 * down * eats - 0.1 * up + 0.3 * gone, Y, side * 0.35); turn("head", X, -0.30 * down * eats - 0.25 * up - 0.16 * jaw, Y, side * 0.35 + 0.10 * wave(0.41, 1) * (1 - m)); turn("jaw", X, 0.02 + 0.14 * eats * Math.max(0, wave(5.1)) + 0.55 * jaw + 0.1 * gone); };
};
/** In water deeper than this, counted from its feet, it swims. */ const SWIMS_ = { walker: 1.45, lurker: 0.52, lampkin: 0.17 };
/** How far it comes down to the ground when it makes itself low; how it lies when it is dead: [how far it rolls, how high its middle line lies then]. */ const LOW_ = { walker: 0, lurker: 0.20, lampkin: 0.05 }, LIES_ = { walker: [1.42, 0.24], lurker: [0.30, -0.30], lampkin: [1.35, 0.09] };
const HARD = { head: 1, snout: 1, jaw: 1 }, LIMB = /thigh|leg|foot|toe|hoof/, TIMES_ = { walker: 2.5, lurker: 2, lampkin: 2 };
const TALL = new Set(["walker"]), shapes = new Map();
/** How a body stands, swims and lies: of the three by hand, or worked out from how it is built. `tall`: its head is high over him and it falls slowly. */
const stanceFor = (name, g) => (BODIES[name] === g ? { swims: SWIMS_[name], lows: LOW_[name], lies: LIES_[name], times: TIMES_[name], tall: TALL.has(name), creeps: name === "lurker", eye: name === "walker" ? 3 : 0.5, quick: name === "lampkin" ? 7 : 4, lamp: name === "lampkin", folds: name === "walker" ? 1 : 0.5, gapes: name === "lurker" ? 0.35 : 0.06, pitch: name === "walker" ? 0.5 : 0.9 }
  : { swims: g.legs[0].long * 0.86, lows: 0, lies: [1.4, g.chest * g.sx * 0.7], times: 2, tall: g.legs[0].long > 0.8, eye: g.legs[0].long + g.neck.long * Math.sin(Math.max(0, g.neck.up)), quick: 5, creeps: false, lamp: false, folds: 0.8, gapes: 0.2, pitch: g.legs[0].long > 0.8 ? 0.5 : 0.9 });
/** What all of one kind share. `made`: its nets, grown beside the page (growWorker.js), or none: then they are grown here. Kept: a second world grows nothing anew. */
export const kindOf = (name, all, made = null, g = BODIES[name]) => {
  if (made) shapes.set(g, made); else if (!shapes.has(g)) shapes.set(g, FINE.map((fine) => grownOf(g, fine)));
  const of = createKind({ body: g }, all, { made: shapes.get(g) }); of.name = name; if (g.jelly) { of.solid = []; return of; } const at = Object.fromEntries(of.bones.map((one) => [one.name, one.at])); of.gait = { ...gaitOf(g), does: BODIES[name] === g ? HOLDS[name] : anyHolds(g) }; of.stance = stanceFor(name, g);
  // (What a shot meets: the round pieces its body was grown round, each on its bone.)
  of.solid = plan(g).prims.filter((p) => at[p.bone]).map((p) => ({ bone: p.bone, a: p.a.map((v, k) => v - at[p.bone][k]), b: p.b.map((v, k) => v - at[p.bone][k]), r: (p.ra + p.rb) / 2 * Math.max(1, (1 + (p.sx || 1)) / 2), part: HARD[p.tag] ? "head" : LIMB.test(p.tag) ? "legs" : "body", times: HARD[p.tag] ? of.stance.times : LIMB.test(p.tag) ? 0.5 : p.tag === "tail" ? 0.7 : 1 })); return of;
};
// A jelly: it stands still between its leaps and makes all its way in the air, and it has no head to hold. Dead, it runs flat.
const createSoft = (one, of, { into, ground, sea }) => {
  const seaAt = typeof sea === "function" ? sea : () => sea, body = createBody(of), { object } = body, { r, tall } = of.kind.body.jelly, k = one.size; let x = one.x, z = one.z, y = ground(x, z), was = one.turn; object.scale.setScalar(k); into.add(object); const high = () => tall * k * 0.5 * object.scale.y / k;
  const lays = () => { object.position.set(x, y, z); object.rotation.set(0, Math.PI - one.turn, 0); }; lays(); return {
    object, get y() { return y + high(); }, get head() { return [x, y + high() * 1.4, z]; },
    step(dt, { far = 10 } = {}) {
      object.visible = far < 260; if (!object.visible) { x = one.x; z = one.z; return; } dt = Math.min(0.1, dt); body.fine(far); const dead = one.health <= 0, lag = Math.hypot(one.x - x, one.z - z); if (lag > 4) { x = one.x; z = one.z; body.fresh(); }
      if (!dead) body.pose(dt, { speed: Math.max(one.speed, lag > 0.2 ? 0.3 : 0) / k, turn: dt > 0 ? angle(was - one.turn) / dt : 0, floor: ground, jaw: one.jaw }); was = one.turn; const moves = dead ? 0 : body.moves(), to = moves ? ease(dt, 7) : 0; x += (one.x - x) * to; z += (one.z - z) * to;
      y += (Math.max(ground(x, z), seaAt(x, z) - tall * k * 0.55) - y) * ease(dt, 12); if (dead) { const gone = soft(one.dead / 0.9); object.scale.set(k * (1 + 0.5 * gone), k * (1 - 0.82 * gone), k * (1 + 0.5 * gone)); } lays();
    },
    meets(from, way, far, rod) { const at = Math.min(tall * 0.5, r) * k, hit = rod(from, way, [x, y + at, z], [x, y + Math.max(at, tall * k - at), z], r * k * 0.9); return hit !== null && hit < far ? { far: hit, part: "body", times: 1 } : null; },
    dispose() { body.dispose(); },
  };
};
/** One of them. `one`: minds.js's; `of`: kindOf's; `into`: what it hangs in; `fitted`: made/look.js's. */
export const createAlive = (one, of, { all, into, fitted, ground, sea = -1e9 }) => {
  if (of.kind.body.jelly) return createSoft(one, of, { into, ground, sea });
  const seaAt = typeof sea === "function" ? sea : () => sea, g = of.kind.body, { swims: SWIMS, lows: LOW, lies: [rolls, rests], ...is } = of.stance, coat = coatOf(g.coat, all); fitted?.(coat); const body = createBody({ ...of, coat }), { object } = body, k = one.size, glow = coat.userData.own.cGlow, full = glow.value.clone(), hip = g.legs[0].long, long = g.L * 0.5 * k, bones = new Map(); object.traverse((each) => { if (each.isBone) bones.set(each.name, each); }); object.scale.setScalar(k); object.rotation.order = "YXZ"; into.add(object);
  let y = ground(one.x, one.z), before = null, side = 0, up = 0, pitch = 0, lean = 0, gone = 0, was = one.turn, held = 0, fell = null; const eye = new Vector3(), m = new Matrix4(), v = new Vector3(), w = new Vector3(), legs = [...bones.keys()].filter((name) => /^[LR]\d[ab]$/.test(name)), q = new Quaternion();
  const lays = () => { object.position.set(one.x, y, one.z); object.rotation.set(pitch, Math.PI - one.turn, lean); };
  lays(); return {
    object, get y() { return y + hip * k * (one.health > 0 ? 1 : 0.2); }, /** Where the middle of its head is, in the world. */ get head() { object.updateWorldMatrix(true, true); return bones.get("head").localToWorld(new Vector3(0, 0, g.head.long * 0.45)).toArray(); },
    /** The moment's picture of it. `far`: how far off his eye is; `seen`: false where nobody looks. */
    step(dt, { far = 10, eyes = 1.5 } = {}) {
      object.visible = far < 260; held += dt; if (!object.visible || (far > 70 && held < 0.06)) return; dt = Math.min(0.1, held); held = 0; body.fine(far); const dead = one.health <= 0, water = seaAt(one.x, one.z), s = Math.sin(one.turn), c = Math.cos(one.turn), here = ground(one.x, one.z), ahead = ground(one.x + s * long, one.z - c * long), behind = ground(one.x - s * long, one.z + c * long);
      if (before && Math.hypot(one.x - before[0], one.z - before[1]) > 3) { body.fresh(); y = here; was = one.turn; } before = [one.x, one.z]; const swims = Math.max(0, water - SWIMS * k - here), hop = one.hop > 0 ? Math.sin(one.hop * Math.PI) * 0.16 : 0; gone = dead ? soft(one.dead / (is.tall ? 1.1 : 0.7)) : 0;
      const fall = (one.falls || 1) * rolls * gone; const want = dead ? mix(here, Math.max(here, water - 0.35 * k) + rests * k, gone) : Math.max(here, water - SWIMS * k) - LOW * one.low * k * (swims ? 0.6 : 1) + hop; y += (want - y) * (hop || dead ? 1 : ease(dt, 12)); pitch += ((swims ? 0 : -Math.atan2(ahead - behind, long * 2) * is.pitch) - pitch) * ease(dt, 7); const spins = dt > 0 ? angle(one.turn - was) / dt : 0; was = one.turn; lean = dead ? fall : lean + (clamp(-spins * 0.05 * clamp(one.speed / 4), -0.2, 0.2) - lean) * ease(dt, 6); lays();
      // (Where it looks: to the side, and up or down, as far as its neck lets it.)
      const face = dead ? null : one.face, a = face ? clamp(-angle(Math.atan2(face.x - one.x, -(face.z - one.z)) - one.turn), -1.2, 1.2) : 0, b = face ? clamp(Math.atan2(ground(face.x, face.z) + eyes - y - is.eye * k, Math.max(0.8, Math.hypot(face.x - one.x, face.z - one.z))), -0.8, 0.8) : 0; side += (a - side) * ease(dt, is.quick); up += (b - up) * ease(dt, 4);
      const shines = is.lamp ? one.light : 0.45 + 0.75 * one.light; glow.value.copy(full).multiplyScalar(shines * (dead ? 1 - gone * 0.9 : 1));
      if (dead && gone >= 1 && fell === 1) return; if (dead) fell = gone; else fell = null;
      // (Swimming, its feet find a floor as deep as it lies in the water, and go on paddling.)
      const low = y - 0.05 * k, floor = swims > 0 ? (p, z) => Math.max(ground(p, z), low) : ground; if (!dead) { body.pose(dt, { speed: one.speed / k, turn: -spins, floor, side, up, low: /* (A hunter creeps low; only at its food its head goes down.) */ one.temper === "hunts" && !is.creeps ? (one.does === "eats" ? 1 : 0.12) : one.low, jaw: one.jaw, snap: one.snap || 0, runs: clamp((one.speed - 2.5) / 4), gone: 0, paddles: swims ? 1 : 0, looks: face ? 1 : 0, luck: one.luck }); return; }
      // (Dead, the legs fold as they fell, and nothing holds them to the ground.)
      for (const name of legs) bones.get(name).quaternion.slerp(q.setFromAxisAngle(X, (name.endsWith("a") ? -0.45 : 0.75) * (/2/.test(name) ? -1 : 1) * is.folds), ease(dt, 4)); for (const [name, bend] of [["neck1", 0.5], ["neck2", 0.35], ["head", -0.2], ["jaw", is.gapes]]) bones.get(name)?.quaternion.slerp(q.setFromAxisAngle(X, bend), ease(dt, 3));
    },
    /** What a shot from `from` along `way` meets of it, the nearest: { far, part, times }, or null (`rod`: beasts.js). */
    meets(from, way, far, rod) { object.updateWorldMatrix(true, true); let best = null; for (const { bone, a, b, r, part, times } of of.solid) { m.copy(bones.get(bone).matrixWorld); const hit = rod(from, way, v.set(...a).applyMatrix4(m).toArray(), w.set(...b).applyMatrix4(m).toArray(), r * k); if (hit !== null && hit < far && (!best || hit < best.far)) best = { far: hit, part, times }; } return best; },
    dispose() { body.dispose(); coat.dispose(); },
  };
};
