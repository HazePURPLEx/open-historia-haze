/*! Open Historia — made worlds: the great portal and the works of the Liss, standing where they belong © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What fly/places.js and onMap.js hang round a world of theirs, by stands.js. Only to be seen: nothing here says who may go where. `group` has the world's frame, 1000 from its middle to its ground; how fine a thing is drawn goes by how far off it is.
import { Camera, DepthTexture, Group, LessEqualCompare, LinearFilter, Matrix4, Quaternion, Vector3, WebGLRenderTarget } from "three";
import { hash } from "../noise.js";
import { stepsOf } from "../portal/portal.js";
import { heartOf, HINGE, MANY, standsOn, TURN, wayOf, WIDE } from "../portal/shapes.js";
import { beyondOf } from "./beyond.js";
import { createDoor } from "./door.js";
import { createBeams, createMany, createPaint } from "./draw.js";
import { createClouds, createIce } from "./skins.js";
import { PIECE, shapesOf } from "./shapes.js";
import { across, BELLS, CITIES, KM, LENS, MIRRORS, openAt, PORTALS, ROADS, TOWNS, WORLDS, YARD } from "./stands.js";
import { berthsOn } from "./works.js";
import { createWorksSolid } from "./worksSolid.js";

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z), BALL = 1000, SIDE = 2048, IS = V(1, 1, 1), smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const rowsIn = ({ elements: e }) => [e[0], e[4], e[8], e[12], e[1], e[5], e[9], e[13], e[2], e[6], e[10], e[14]];
/** Stands at `at` with its +z towards `face`, its +y as near `up` as that allows. */
const facing = (at, face, up, size) => { const z = V(...face).normalize(), x = V(...up).cross(z); if (x.lengthSq() < 1e-6) x.set(1, 0, 0).cross(z); x.normalize(); return new Matrix4().makeBasis(x, z.clone().cross(x), z).scale(V(size, size, size)).setPosition(...at); };
/** Stands on the ground at `up`, turned by `turn`. */
const upright = (at, up, turn, size) => { const y = V(...up).normalize(), [east] = across(y.toArray()), x = V(...east).applyAxisAngle(y, turn); return new Matrix4().makeBasis(x, y, x.clone().cross(y)).scale(V(size, size, size)).setPosition(...at); };
const at = (p) => p.map((v) => v * BALL);

// What each world has. `mil`: how many mil a kilometre is. Gives { all: [[shape, matrix, how wide in kilometres, folds or glass]], spots: [[middle, how far round it]], where shadows fall, and `turn(it)` for what changes }.
const HALF = new Set([1, 4, 6, 9]); // (Berths without a roof, in which a ship is half built.)
const LAY = {
  mirrors({ mil, beams }) {
    const lens = facing(at(LENS.at), LENS.sends, [0, 1, 0], LENS.size * mil), heart = V(0, 0, 0.62).applyMatrix4(lens), mid = V(...at(MIRRORS[0].at)), rows = MIRRORS.map(() => ["mirror", new Matrix4(), 1.7]); let had = null;
    // (Each turns with the suns, and leans a little to the lens; what it catches goes there from the crystal before it.)
    return { all: [["lens", lens, 4 * LENS.size], ...rows], spots: [[mid.toArray(), 13.5 * mil]], reach: 1, moves({ sun }) { if (had && had.distanceTo(sun) < 0.002) return false; had = sun.clone(); const lines = [];
      MIRRORS.forEach((one, n) => { const p = V(...at(one.at)), face = heart.clone().sub(p).normalize().multiplyScalar(0.35).add(sun).normalize(); rows[n][1].copy(facing(p.toArray(), face.toArray(), [Math.sin(n), Math.cos(n), 0.2], one.size * mil)); rows[n][2] = 1.7 * one.size; lines.push([p.addScaledVector(face, 0.54 * one.size * mil).toArray(), heart.toArray(), 0.045 * mil, 0.16 + 0.06 * one.size]); });
      lines.push([heart.toArray(), heart.clone().addScaledVector(V(...LENS.sends), 40000).toArray(), 0.62 * mil, 1.5]); beams.lay(lines); return true; } };
  },
  yard({ mil, beams }) {
    const base = facing(at(YARD.at), YARD.forward.map((v) => -v), YARD.up, YARD.size * mil), put = (x, y, z, k = 1) => base.clone().multiply(new Matrix4().compose(V(x, y, z), new Quaternion(), V(k, k, k))), all = [["spine", base, 5.6 * YARD.size]], lines = [];
    for (let n = 0; n < 12; n += 1) { const [x, y, z] = berthsOn(n).at; const half = HALF.has(n); all.push([half ? "bare" : "berth", put(x, y, z), 1.7 * YARD.size]); if (n === 3 || n === 8) continue; all.push([half ? "half" : "great", put(x, y + 0.02, z + 0.05, 1.75), 1.2 * YARD.size]);
      for (let k = 0; k < 7; k += 1) for (const s of [-1, 1]) if (hash(n * 9 + k, s) > 0.45) { const e = V(x + s * 0.105, y + s * 0.10, z + ((k + 0.5) / 7 - 0.5) * 1.29), to = V(x + s * 0.035, y + 0.03 * hash(k, n), e.z + 0.06 * (hash(n, k) - 0.5)); lines.push([e.applyMatrix4(base).toArray(), to.applyMatrix4(base).toArray(), 0.016 * YARD.size * mil, 1.3]); } }
    beams.lay(lines); return { all, spots: [[at(YARD.at), 4 * YARD.size * mil]] };
  },
  portal({ mil, beams, paint, group, place }) {
    const PORTAL = PORTALS[place], s = PORTAL.size, base = facing(at(PORTAL.at), PORTAL.forward.map((v) => -v), [0, 1, 0], s * mil), on = (m) => base.clone().multiply(m), about = (a) => new Quaternion().setFromAxisAngle(V(0, 0, 1), a), { spires, gardens, piers } = standsOn(), all = [["ring", base, 8 * s]], LOW = 0.72, door = createDoor(paint, rowsIn(base), WIDE.door + 0.05);
    for (const { kind, a, z, long, wide, turn } of spires) { const r = WIDE.ring + WIDE.out - 0.05, k = long * 0.62 * wide + 0.12; all.push([`spire${kind}`, on(new Matrix4().compose(V(Math.cos(a) * r, Math.sin(a) * r, z), about(a).multiply(new Quaternion().setFromAxisAngle(V(1, 0, 0), turn)), V(long, k, k))), 1.6 * s]); }
    for (const a of gardens) all.push(["garden", on(new Matrix4().makeRotationZ(a)), 2 * s]); for (const a of piers) all.push(["pier", on(new Matrix4().compose(V(Math.cos(a) * WIDE.ring, Math.sin(a) * WIDE.ring, -WIDE.deep * 0.98), about(a), IS)), 0.5 * s]);
    for (let n = 0; n < MANY; n += 1) all.push(["shell", on(new Matrix4().makeRotationZ(wayOf(n))), 6 * s], ["low", on(new Matrix4().makeRotationZ(wayOf(n) + TURN / MANY / 2).multiply(new Matrix4().compose(V(WIDE.ring + 0.04 - HINGE[0] * LOW, 0, 0.30 - HINGE[1] * LOW), new Quaternion(), V(LOW, LOW, LOW)))), 5 * s]);
    // (Pearls of light mark the way in, in two rows that draw together.)
    for (let k = 0; k < 8; k += 1) for (const e of [-1, 1]) all.push(["buoy", on(new Matrix4().compose(V(e * (2.7 + k * 0.34), -0.6 - k * 0.12, 3.4 + k * 1.9), new Quaternion(), V(2.2, 2.2, 2.2))), 0.3 * s]);
    group.add(door.mesh); let was = -1, beyond = null;
    return { all, spots: [[at(PORTAL.at), 7.6 * s * mil]], /* (For whoever flies through it: fly/gate.) */ gate: { group, base, r: WIDE.door, uniforms: door.own, door: door.mesh, get open() { return Math.max(0, was); } }, sky: (renderer) => { beyond = beyondOf(renderer); door.own.beyond.value ||= beyond.texture; door.own.usual = beyond.texture; }, dispose() { door.dispose(); beyond?.dispose(); }, moves({ open }) {
      if (Math.abs(open - was) < 1e-4) return false; was = open; const step = stepsOf(open), holds = smooth(0.9, 1, open), lines = []; paint.all.fold.value = step.shells; paint.all.awake.value = step.awake; door.set(step.door);
      // (The crystals' beams meet in the middle; once the door stands they only hold it, from the ring beside them.)
      for (let n = 0; n < MANY; n += 1) { const [x, y, z] = heartOf(step.shells), h = V(x, y, z).applyMatrix4(base.clone().multiply(new Matrix4().makeRotationZ(wayOf(n)))).toArray(); if (step.reach > 0 && holds < 1) lines.push([h, at(PORTAL.at), 0.30 * s * mil, (1 - holds) * (0.6 + 0.4 * step.reach)]); if (holds > 0) for (const e of [-1, 1]) { const a = wayOf(n) + (e * TURN) / MANY / 2; lines.push([h, V(Math.cos(a) * WIDE.door, Math.sin(a) * WIDE.door, 0.16).applyMatrix4(base).toArray(), 0.10 * s * mil, 0.34 * holds]); } }
      beams.lay(lines); beams.reach.value = holds > 0 ? 1 : step.reach; return true; } };
  },
  towns({ mil, beams, paint, group }) {
    const all = [], spots = [], begins = new Map(), lines = [], HIGH = BALL * 1.0004, up_ = (one) => V(...one.up), skin = createIce(paint, CITIES.map((_, t) => { const its = TOWNS.filter((one) => one.town === t); return [...its[0].up, Math.max(...its.map((one) => up_(one).distanceTo(up_(its[0]))))]; })); group.add(skin.mesh);
    // (A covered way along the ground from one place to the next, in pieces that follow it, with a thread of light over it. `off`: how far from either end it begins, in radii of the world.)
    const way = (a, b, offA, offB, wide, bright) => { const whole = a.angleTo(b), axis = a.clone().cross(b).normalize(), to = whole - offB, many = Math.max(1, Math.round(((to - offA) * BALL) / mil / PIECE)), long = ((to - offA) * BALL) / many, on = (w, high) => a.clone().applyAxisAngle(axis, w).multiplyScalar(high); if (to <= offA) return;
      for (let k = 0; k < many; k += 1) { const w = offA + ((to - offA) * (k + 0.5)) / many, up = on(w, 1), go = axis.clone().cross(up).normalize(); all.push(["way", new Matrix4().makeBasis(go, up, go.clone().cross(up)).scale(V(long, mil * wide, mil * wide)).setPosition(up.clone().multiplyScalar(HIGH).addScaledVector(go, -long / 2)), 0.3]); lines.push([on(offA + ((to - offA) * k) / many, HIGH + 0.05 * wide * mil).toArray(), on(offA + ((to - offA) * (k + 1)) / many, HIGH + 0.05 * wide * mil).toArray(), 0.012 * wide * mil, bright]); } };
    TOWNS.forEach((one, n) => {
      const m = upright(at(one.up).map((v) => v * 1.0004), one.up, one.turn, one.size * mil), wide = 2.2 * one.size; all.push(["dome", m, wide], [`town${n % 2}`, m, wide], ["pane", m, wide]); if (one.from < 0) { begins.set(one.town, n); spots.push([at(one.up), 0.55 * mil]); return; }
      const first = TOWNS[begins.get(one.town) + one.from]; way(up_(first), up_(one), (first.size * 1.08 * mil) / BALL, (one.size * 1.08 * mil) / BALL, 0.24, 0.8);
    });
    for (const [a, b] of ROADS) way(V(...TOWNS[begins.get(a)].up), V(...TOWNS[begins.get(b)].up), 0.02, 0.02, 0.30, 0.9); beams.lay(lines); return { all, spots, dispose: skin.dispose };
  },
  bells({ mil, paint, group }) {
    const sea = createClouds(paint); group.add(sea.mesh); const herds = new Map(); BELLS.forEach(({ herd, up, high }) => { if (!herds.has(herd)) herds.set(herd, [at(up).map((v) => v * high), 2.6 * mil]); });
    return { all: BELLS.map(({ up, high, turn, size }) => ["bell", upright(at(up).map((v) => v * high), up, turn, size * mil), 3 * size]), spots: [...herds.values()], dispose: sea.dispose };
  },
};
/** What the ground of each world sends up. */
const GROUND = { mirrors: [0.30, 0.09, 0.03], yard: [0.13, 0.11, 0.09], portal: [0.05, 0.20, 0.22], towns: [0.30, 0.36, 0.42], bells: [0.34, 0.34, 0.28] }, FOLDS = new Set(["shell", "low"]);
export const keyOf = (place) => Object.keys(WORLDS).find((key) => WORLDS[key] === place) || "";

/** `key`: what of it, where that isn't the works its people have there: "portal", the great portal that stands at every world of theirs. Fetches the shapes, then gives what makes the works of a world: `size`: from its middle to its ground in the scene's own lengths; `light`: a lighter picture for a slower computer; `openWhen(seconds)`: how far open the portal has to be (0 to 1), if anybody says. */
export const worksOf = async (place, key = keyOf(place)) => {
  const shapes = await shapesOf(key);
  return ({ size = BALL, light = false, openWhen = openAt, metres = 0 } = {}) => {
    const mil = BALL / KM[place], paint = createPaint({ km: 1 / mil, ground: GROUND[key] }), beams = createBeams(paint), group = new Group(), laid = LAY[key]({ mil, beams, paint, group, place }), kinds = {}, still = new Camera(), view = new Matrix4(), back = new Matrix4(), sees = new Matrix4(), eye = V(), ahead = V(), side = V(), up = V(), middle = V(); let target = null, was = null, cone = null, coarse = 1, begun = false;
    for (const [name] of laid.all) if (!kinds[name]) { const wide = laid.all.find(([one]) => one === name)[2] * mil; kinds[name] = createMany(paint, shapes[name], laid.all.filter(([one]) => one === name).length, wide, { opens: FOLDS.has(name), glass: name === "pane" }); group.add(kinds[name].group); }
    group.add(beams.mesh); group.scale.setScalar(size / BALL); let rows = null;
    // How far off a thing is; -1 where it isn't in the picture. (What the world hides is still drawn: that is little.)
    const far = (x, y, z, wide) => { x -= eye.x; y -= eye.y; z -= eye.z; const d = Math.hypot(x, y, z); if (!cone || d < wide) return d; const along = x * ahead.x + y * ahead.y + z * ahead.z, off = Math.sqrt(Math.max(0, d * d - along * along)); return off * cone.c - along * cone.s > wide ? -1 : d; };
    const fill = () => { for (const one of Object.values(kinds)) one.begin(); for (const [name, row, wide] of rows) { const d = far(row[3], row[7], row[11], wide * mil); if (d >= 0) kinds[name].put(row, d * coarse); } for (const one of Object.values(kinds)) one.end(); };
    // Its own shadow: what the suns see of the place nearest to him, made anew only as that changes.
    const shade = (renderer, sun, moved) => {
      const [mid, reach] = laid.spots.reduce((best, one) => { const d = middle.set(...one[0]).distanceToSquared(eye); return !best || d < best[2] ? [...one, d] : best; }, null); if (!moved && was && was.mid === mid && was.sun.distanceTo(sun) < 0.004) return; was = { mid, sun: sun.clone() }; middle.set(...mid);
      if (!target) { target = new WebGLRenderTarget(SIDE, SIDE, { depthBuffer: true }); target.depthTexture = new DepthTexture(SIDE, SIDE); target.depthTexture.compareFunction = LessEqualCompare; target.depthTexture.magFilter = target.depthTexture.minFilter = LinearFilter; }
      side.set(0, 1, 0).cross(sun); if (side.lengthSq() < 0.01) side.set(1, 0, 0); side.normalize(); up.copy(sun).cross(side); const deep = reach * 1.3; sees.set(side.x / reach, side.y / reach, side.z / reach, -side.dot(middle) / reach, up.x / reach, up.y / reach, up.z / reach, -up.dot(middle) / reach, -sun.x / deep, -sun.y / deep, -sun.z / deep, sun.dot(middle) / deep, 0, 0, 0, 1);
      paint.dim.whole.value.copy(sees); paint.all.into.value.makeScale(0.5, 0.5, 0.5).setPosition(0.5, 0.5, 0.5).multiply(sees); paint.all.shaded.value = reach; cone = null; fill();
      const had = renderer.getRenderTarget(), auto = renderer.autoClear, hidden = [], turned = []; group.traverse((one) => { if (!one.isMesh) return; if (one.userData.glass || one.userData.bare) { if (one.visible) { hidden.push(one); one.visible = false; } } else { turned.push([one, one.material]); one.material = one.userData.folds ? paint.darkOpening : paint.dark; } });
      paint.all.shade.value = null; renderer.setRenderTarget(target); renderer.autoClear = true; renderer.clear(); renderer.render(group, still); renderer.setRenderTarget(had); renderer.autoClear = auto; paint.all.shade.value = target.depthTexture; for (const one of hidden) one.visible = true; for (const [one, had_] of turned) one.material = had_;
    };
    laid.moves?.({ sun: V(1, 0, 0), open: 0 });
    return {
      group, still, paint, gate: laid.gate || null, /** What of it one can't fly through, for whoever flies among it (`metres`: how many one length is). */ solid: metres ? createWorksSolid({ key, laid, shapes, mil: (size * metres) / BALL, foldAt: () => paint.all.fold?.value || 0 }) : null,
      /** As the ring's (planet/ring/ring.js set): `camera`: who looks; `sun`: which way the suns are, in the scene; `tall`: how many points the picture is high; or `flat`: { whole: from mil to the picture, eye, point }. */
      set({ renderer, camera, sun, seconds = 0, tall = 1080, flat = null }) {
        const { all } = paint; group.updateMatrixWorld(true); back.copy(group.matrixWorld).invert(); all.sun.value.copy(sun).transformDirection(back); all.seconds.value = seconds % 3600;
        if (flat) { coarse = (light ? 2.2 : 1) * (1100 * flat.point); eye.copy(flat.eye); all.whole.value.copy(flat.whole); all.point.value = flat.point; } else { coarse = light ? 2.2 : 1; eye.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(back); all.whole.value.copy(camera.projectionMatrix).multiply(view.copy(camera.matrixWorld).invert()).multiply(group.matrixWorld); all.point.value = (2 * Math.tan((camera.fov * Math.PI) / 360)) / tall; } all.eye.value.copy(eye);
        if (!begun) { begun = true; laid.sky?.(renderer); } const moved = laid.moves?.({ sun: all.sun.value, open: openWhen(seconds) }) || false; if (moved || !rows) rows = laid.all.map(([name, m, wide]) => [name, rowsIn(m), wide]);
        if (!light) shade(renderer, all.sun.value, moved); if (flat) cone = null; else { const half = Math.atan(Math.tan((camera.fov * Math.PI) / 360) * Math.hypot(1, camera.aspect)); cone = { s: Math.sin(half), c: Math.cos(half) }; camera.getWorldDirection(ahead).transformDirection(back); } fill();
      },
      dispose() { for (const one of Object.values(kinds)) one.dispose(); laid.dispose?.(); beams.dispose(); target?.depthTexture?.dispose(); target?.dispose(); paint.dispose(); },
    };
  };
};
/** Several things that hang round one world, as one. */
export const together = (makers) => (how) => {
  const all = makers.map((make) => make(how)), group = new Group(), solids = all.map((one) => one.solid).filter(Boolean); for (const one of all) group.add(one.group);
  const solid = solids.length ? { half: Math.max(...solids.map((one) => one.half)), get ready() { return solids.every(({ ready }) => ready); }, work: (ms) => { const next = solids.find(({ ready }) => !ready); if (next) next.work(ms); return !next; }, off: (x, y, z) => solids.reduce((best, one) => Math.min(best, one.off(x, y, z)), Infinity) } : null;
  return { group, all, solid, gate: all.find((one) => one.gate)?.gate || null, ships: all.find((one) => one.ships)?.ships || null, set: (now) => { for (const one of all) one.set(now); }, dispose: () => { for (const one of all) one.dispose(); } };
};
