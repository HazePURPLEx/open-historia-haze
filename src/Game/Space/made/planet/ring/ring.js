/*! Open Historia — the ring of docks round the Liss' world, as a thing one flies past © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Hangs up all of plan.js: every piece of the ring in as much detail as can be seen of it, the seven gates, the ships under way (sailing.js), and what defends the world (defences.js). All pieces of one kind and one fineness are one
// draw. `group` stands where the planet stands, turned as it is, with its half width for size / 1000; everything inside is in mil.
import { Camera, DepthTexture, Group, LessEqualCompare, LinearFilter, Matrix4, Vector3, WebGLRenderTarget } from "three";
import { hash } from "../../noise.js";
import { shipShapes } from "../../kitShips.js";
import { shadeIn } from "./clay.js";
import { createDefences, SHAPES } from "./defences.js";
import { GATE, PIECES_OF, pieceOf } from "./kit.js";
import { createMany, createPaint, FINE, METRE, parted, rowsOf } from "./many.js";
import { DOOR, LOOKS as SHIPS } from "./sailing.js";
import { AXIS, frameOf, OUT, PLAN, pointOf, UNIT } from "./plan.js";

// Every shape there is, made once and kept: the flight, the map and the sky over an island draw the same ones. A breath between any two, so that nothing stands still meanwhile.
const LOOKS = { ferry: 9, carrier: 16, great: 60 }; let made = null;
const breath = () => new Promise((done) => { setTimeout(done); });
export const shapesReady = () => {
  if (!made) made = (async () => {
    const all = {}, ships = shipShapes(), rows = [...PIECES_OF.map((kind) => [kind, (fine) => pieceOf(kind, fine)]), ...Object.keys(LOOKS).map((key) => [key, (fine) => shadeIn(ships[key][0](fine), key === "great" ? 5 : 1.6)]), ...Object.entries(SHAPES)];
    for (const [name, make] of rows) { all[name] = []; for (const [fine] of FINE) { all[name].push(parted(make(fine))); await breath(); } } return all;
  })().catch((error) => { made = null; throw error; });
  return made;
};

/** Ships that lie at the ring, always: { look, rows }: in a gate along its inner side. (Those in the harbours come and go: sailing.js.) */
export const berths = () => PLAN.flatMap(({ n, kind, a }) => {
  if (kind !== "gate") return []; const { x, y, z } = frameOf(a), at = (p) => pointOf(a, OUT + p[2] * UNIT, p[1] * UNIT).map((v, k) => v + x[k] * p[0] * UNIT), neg = (v) => v.map((c) => -c), rows = [], dice = (k) => hash(n, k, 77);
  for (let k = 0; k < 12; k += 1) { const b = (k / 12) * Math.PI * 2, c = Math.cos(b), s = Math.sin(b), r = GATE - 9.6; if (Math.abs(c) > 0.8 || dice(k) < 0.15) continue; const up = [0, 1, 2].map((i) => -(y[i] * s + z[i] * c)), dir = k % 2 ? x : neg(x), side = [up[1] * -dir[2] - up[2] * -dir[1], up[2] * -dir[0] - up[0] * -dir[2], up[0] * -dir[1] - up[1] * -dir[0]]; rows.push({ look: k % 3 ? "ferry" : "carrier", rows: rowsOf({ x: side, y: up, z: neg(dir) }, at([k % 2 ? 2 : -2, s * r, c * r]), METRE * (k % 3 ? 1.2 : 1)) }); }
  return rows;
});
/** From every third harbour one goes down to the sea and up again, each in its own time. */
const downToSea = (() => { const HARBOURS = PLAN.filter(({ kind }) => kind === "harbour"); return (seconds, one) => HARBOURS.forEach(({ a, n }, k) => { if (k % 3) return; const T = 150, t = ((seconds + hash(n, 6, 90) * T) % T) / T, down = t < 0.5, q = down ? t * 2 : 2 - t * 2, w = a + 0.05 + (down ? 0.36 : -0.30) * q ** 1.6, at = (p, v) => pointOf(v, OUT - 34 - (OUT - 1052) * p ** 1.4, 16 * (1 - p)), here = at(q, w), next = at(Math.max(0, Math.min(1, q + (down ? 0.004 : -0.004))), w + (down ? 0.36 : -0.30) * ((q + (down ? 0.004 : -0.004)) ** 1.6 - q ** 1.6)), go = next.map((v, i) => v - here[i]), l = Math.hypot(...go); if (!(l > 1e-6) || q < 0.004) return; const zed = go.map((v) => -v / l), y = AXIS, x = [y[1] * zed[2] - y[2] * zed[1], y[2] * zed[0] - y[0] * zed[2], y[0] * zed[1] - y[1] * zed[0]], m = Math.hypot(...x), x_ = x.map((v) => v / m); one("ferry", here, { x: x_, y: [zed[1] * x_[2] - zed[2] * x_[1], zed[2] * x_[0] - zed[0] * x_[2], zed[0] * x_[1] - zed[1] * x_[0]], z: zed }, 1.1); }); })();

const V = new Vector3(), still = new Camera(), AS_IS = [0.5, 0, 0, 0];
/** `shapes`: what shapesReady() gave; `size`: half the planet's width in the scene's own lengths; `shadows`: whether it throws any on itself; `light`: a lighter picture for a slower computer; `sails`: who is under way there (sailing.js sailingReady), or null. */
export const createRing = (shapes, { size = 1000, shadows = true, light = false, sails = null } = {}) => {
  const paint = createPaint(), group = new Group(), kinds = Object.fromEntries([...PIECES_OF.map((kind) => [kind, createMany(paint, shapes[kind], 60, (kind === "gate" ? 70 : 34) * UNIT)]), ...["ferry", "carrier"].map((key) => [key, createMany(paint, shapes[key], 120, LOOKS[key] * 1.5)])]), ships = sails ? Object.fromEntries(Object.entries(SHIPS).map(([key, { reach }]) => [key, createMany(paint, shapes[key], 160, Math.max(...reach) * 1.8)])) : {}, under = new Group(), more = createDefences(paint, shapes, ships), NEAR = light ? 2.2 : 0.62; if (light) shadows = false; if (sails) { const { at, way } = DOOR; paint.all.door.value.set(...way, -way.reduce((sum, v, k) => sum + v * at[k], 0)); }
  for (const one of Object.values(kinds)) group.add(one.group); for (const one of Object.values(ships)) under.add(one.group); group.add(under, more.group); group.scale.setScalar(size / 1000);
  const stands = PLAN.flatMap(({ n, kind, a }) => { const at = pointOf(a), rows = rowsOf(frameOf(a), at, UNIT), own = [hash(n, 1, 9), 0, 0, 0]; return kind === "gate" ? [{ kind: "collar", at, rows, own }, { kind: "gate", at, rows, own }] : [{ kind, at, rows, own }]; }), docked = berths().map(({ look, rows }, n) => ({ kind: look, rows, at: [rows[3], rows[7], rows[11]], own: [hash(n, 2, 9), 0, 0, 0] })), fixed = [...stands, ...docked];
  let target = null, was = null; const view = new Matrix4(), eye = new Vector3(), ahead = new Vector3(), back = new Matrix4(), light_ = new Matrix4(), side = new Vector3(), up = new Vector3(), middle = new Vector3(); let cone = null, now = 0;
  // How far off a thing is; -1 where he can't see it: past the edge of the picture. (What the world hides is still drawn: that is little.)
  const far = (at, wide = 90) => { const x = at[0] - eye.x, y = at[1] - eye.y, z = at[2] - eye.z, d = Math.hypot(x, y, z); if (!cone || d < wide) return d; const on = x * ahead.x + y * ahead.y + z * ahead.z, off = Math.sqrt(Math.max(0, d * d - on * on)); return off * cone.c - on * cone.s > wide ? -1 : d; };
  // Who is under way, where he is now. (A small one that comes near his ship turns aside for it: `shy`, how far it has.)
  const poses = sails?.newPoses() || [], shy = poses.map(() => null), him = { at: new Vector3(NaN, 0, 0), way: new Vector3() }, p = new Vector3(), dir = new Vector3(), TEAL = [0.16, 0.86, 0.84], WHITE = [0.55, 0.95, 0.95]; let then = null;
  const sail = (seconds) => {
    if (!sails) return; const dt = then === null ? 0 : Math.max(0, Math.min(0.1, seconds - then)), ease = 1 - Math.exp(-5 * dt); then = seconds; sails.posesAt(seconds, poses);
    for (let n = 0; n < poses.length; n += 1) { const { look, reach } = sails.ships[n]; if (look !== "ferry" && look !== "wing") continue; const { on, at } = poses[n]; if (!on) { shy[n] = null; continue; } const room = 13 + reach[0] * 1.5; let wants = 0; if (Number.isFinite(him.at.x)) { /* (Of his ship, where that is in a moment, and what he looks from: the nearest.) */ let d = Infinity; for (const [one, on_] of [[him.at, 0], [him.at, 0.6], [eye, 0]]) { p.copy(one).addScaledVector(him.way, on_); const off = p.distanceTo(at); if (off < d) { d = off; dir.copy(at).sub(p); } } if (d < room * 1.6) { if (d < 0.5) dir.copy(poses[n].y); else dir.divideScalar(d); wants = Math.min(room, room * 1.6 - d); } } if (!wants && !shy[n]) continue; const its = (shy[n] ||= new Vector3()); if (wants) its.lerp(dir.multiplyScalar(wants), ease); else { its.multiplyScalar(1 - ease * 0.5); if (its.lengthSq() < 0.01) { shy[n] = null; continue; } } at.add(its); }
  };
  const rowsOfPose = ({ at, x, y, z }, k) => [x.x * k, y.x * k, z.x * k, at.x, x.y * k, y.y * k, z.y * k, at.y, x.z * k, y.z * k, z.z * k, at.z], where = [0, 0, 0], tail = [0, 0, 0];
  const putShips = (lights) => poses.forEach((pose, n) => {
    if (!pose.on) return; const one = sails.ships[n], { look, reach, size: k } = one, long = reach[2]; pose.at.toArray(where); const d = far(where, long * 2.2 + 6); if (d < 0) return; const sinks = one.door && Math.hypot(where[0] - DOOR.at[0], where[1] - DOOR.at[1], where[2] - DOOR.at[2]) < 300; ships[look].put(rowsOfPose(pose, k), [one.seed / 9, pose.burn * 0.10, 1, sinks ? 1 : 0], d); if (!lights) return;
    // (What burns behind it: a glow at its stern, and a plume the longer the harder its engines work. From far off that is all one sees of a small one.)
    p.copy(pose.at).addScaledVector(pose.z, long * (look === "great" ? 0.97 : look === "lance" || look === "warden" ? 0.62 : 0.90)); if (sinks && p.dot(paint.all.door.value) + paint.all.door.value.w < 0) return; p.toArray(tail); const wide = { ferry: 1.0, carrier: 1.5, great: 5.6, wing: 1.9, warden: 6.0, lance: 9.4 }[look], b = pose.burn;
    more.glare.one(tail, null, wide * (1.5 + 1.1 * b), TEAL, 0.30 + 0.62 * b); if (d < long * 160) { p.addScaledVector(pose.z, wide * (1.2 + 5.2 * b)); more.glare.one(tail, p.toArray(), wide * 0.74, WHITE, 0.25 + 0.75 * b, 4); }
  });
  const fill = (seconds, all = true) => {
    for (const one of Object.values(kinds)) one.begin(); for (const one of Object.values(ships)) one.begin(); for (const { kind, rows, own, at } of fixed) kinds[kind].put(rows, own, far(at));
    more.set({ eye, seconds, far }); if (all && sails) { putShips(true); downToSea(seconds, (look, at, frame, much) => { ships[look].put(rowsOf(frame, at, METRE * much), AS_IS, far(at, 40)); const stern = at.map((v, i) => v + frame.z[i] * 4.2); more.glare.one(stern, null, 2.2, TEAL, 0.6); more.glare.one(stern, stern.map((v, i) => v + frame.z[i] * 5), 0.8, WHITE, 0.7, 4); }); } for (const one of Object.values(kinds)) one.end(); for (const one of Object.values(ships)) one.end(); more.end();
  };
  // The shadows that the parts of a ship throw on it, and one ship of a fleet on the next: a picture of its own of the great ones nearest to him, made anew every time, for they turn.
  let second = null; const shadeShips = (renderer, sun) => {
    let best = -1, near = 34, how = 0; poses.forEach((pose, n) => { const { look, reach } = sails.ships[n]; if (!pose.on || look === "ferry" || look === "wing") return; pose.at.toArray(where); const d = far(where, reach[2] * 1.3); if (d < 0) return; const k = Math.max(0, pose.at.distanceTo(eye) - reach[2]) / reach[2]; if (k < near) { near = k; best = n; how = pose.at.distanceTo(eye); } }); paint.all.shaded2.value = 0; if (best < 0) return;
    const { at } = poses[best], long = sails.ships[best].reach[2], reach = Math.min(170, Math.max(long * 1.25, Math.min(how * 1.15, long * 4))); if (!second) { second = new WebGLRenderTarget(2048, 2048, { depthBuffer: true }); second.depthTexture = new DepthTexture(2048, 2048); second.depthTexture.compareFunction = LessEqualCompare; second.depthTexture.magFilter = second.depthTexture.minFilter = LinearFilter; }
    seenBy(sun, at, reach, reach * 1.8); paint.dark.uniforms.whole.value.copy(light_); paint.all.into2.value.makeScale(0.5, 0.5, 0.5).setPosition(0.5, 0.5, 0.5).multiply(light_);
    for (const one of Object.values(ships)) one.begin(); poses.forEach((pose, n) => { if (!pose.on || pose.at.distanceTo(at) > reach * 1.7) return; const { look, reach: its, size: k } = sails.ships[n]; ships[look].put(rowsOfPose(pose, k), AS_IS, (Math.max(...its) * 1.8 * 14) / paint.coarse); }); for (const one of Object.values(ships)) one.end();
    const had = renderer.getRenderTarget(), auto = renderer.autoClear, turned = []; under.traverse((one) => { if (one.isMesh && one.material === paint.solid) { one.material = paint.dark; turned.push(one); } }); paint.all.shade2.value = null; renderer.setRenderTarget(second); renderer.autoClear = true; renderer.clear(); renderer.render(under, still); renderer.setRenderTarget(had); renderer.autoClear = auto; for (const one of turned) one.material = paint.solid; paint.all.shade2.value = second.depthTexture; paint.all.shaded2.value = reach;
  };
  // How the suns see a place, `reach` round it.
  const seenBy = (sun, middle, reach, deep) => { side.set(0, 1, 0).cross(sun); if (side.lengthSq() < 0.01) side.set(1, 0, 0); side.normalize(); up.copy(sun).cross(side); light_.set(side.x / reach, side.y / reach, side.z / reach, -side.dot(middle) / reach, up.x / reach, up.y / reach, up.z / reach, -up.dot(middle) / reach, -sun.x / deep, -sun.y / deep, -sun.z / deep, sun.dot(middle) / deep, 0, 0, 0, 1); };
  // Its own shadow: a picture of what the suns see of the part he is looking at, made anew only as that changes.
  const shade = (renderer, sun) => {
    // (The nearest place of the ring to him, and as much round it as he is away.)
    const axis = V.set(...AXIS), h = eye.dot(axis); middle.copy(eye).addScaledVector(axis, -h); if (middle.lengthSq() < 1) middle.set(1, 0, 0); middle.setLength(OUT); const reach = Math.min(1900, Math.max(150, middle.distanceTo(eye) * 1.5)); if (reach > 1200) middle.setScalar(0);
    if (was && was.middle.distanceTo(middle) < was.reach * 0.10 && Math.abs(was.reach / reach - 1) < 0.18 && was.sun.distanceTo(sun) < 0.004) return; was = { middle: middle.clone(), reach, sun: sun.clone() };
    if (!target) { target = new WebGLRenderTarget(2048, 2048, { depthBuffer: true }); target.depthTexture = new DepthTexture(2048, 2048); target.depthTexture.compareFunction = LessEqualCompare; target.depthTexture.magFilter = target.depthTexture.minFilter = LinearFilter; paint.all.shade.value = target.depthTexture; }
    seenBy(sun, middle, reach, reach + 160);
    paint.dark.uniforms.whole.value.copy(light_); paint.all.into.value.makeScale(0.5, 0.5, 0.5).setPosition(0.5, 0.5, 0.5).multiply(light_); paint.all.shaded.value = reach; cone = null; fill(now, false);
    const had = renderer.getRenderTarget(), auto = renderer.autoClear, hidden = [], turned = []; group.traverse((one) => { if (!one.isMesh) return; if (one.userData.glass || one.userData.bare) { if (one.visible) { hidden.push(one); one.visible = false; } } else if (one.material === paint.solid) { one.material = paint.dark; turned.push(one); } });
    paint.all.shade.value = null; renderer.setRenderTarget(target); renderer.autoClear = true; renderer.clear(); renderer.render(group, still); renderer.setRenderTarget(had); renderer.autoClear = auto; paint.all.shade.value = target.depthTexture; for (const one of hidden) one.visible = true; for (const one of turned) one.material = paint.solid;
  };
  return {
    group, paint, more, still, poses, who: sails?.ships || [],
    /** Where his ship is and how fast, in mil, for those who turn aside for it. */ near(at, way) { him.at.copy(at); him.way.copy(way); },
    /** `camera`: who looks at it; `sun`: which way its suns are, in the scene; `tall`: how many points the picture is high. For a flat picture of it (onMap.js) `flat`: { whole: from mil to the picture, eye, point }. */
    set({ renderer, camera, sun, seconds = 0, tall = 1080, flat = null }) {
      const { all } = paint; now = seconds; group.updateMatrixWorld(true); back.copy(group.matrixWorld).invert(); all.sun.value.copy(sun).transformDirection(back); all.seconds.value = seconds;
      if (flat) { /* (Fine as from where it would be as large in the flight.) */ paint.coarse = NEAR * (1100 * flat.point); eye.copy(flat.eye); all.whole.value.copy(flat.whole); all.point.value = flat.point; } else { paint.coarse = NEAR; eye.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(back); all.whole.value.copy(camera.projectionMatrix).multiply(view.copy(camera.matrixWorld).invert()).multiply(group.matrixWorld); all.point.value = (2 * Math.tan((camera.fov * Math.PI) / 360)) / tall; } all.eye.value.copy(eye);
      sail(seconds); if (shadows && renderer) shade(renderer, all.sun.value);
      if (flat) cone = null; else { const half = Math.atan(Math.tan((camera.fov * Math.PI) / 360) * Math.hypot(1, camera.aspect)); cone = { s: Math.sin(half), c: Math.cos(half) }; camera.getWorldDirection(ahead).transformDirection(back); } if (shadows && renderer && sails && !flat) shadeShips(renderer, all.sun.value); fill(seconds);
    },
    dispose() { for (const one of [...Object.values(kinds), ...Object.values(ships)]) one.dispose(); more.dispose(); second?.depthTexture?.dispose(); second?.dispose(); target?.depthTexture?.dispose(); target?.dispose(); paint.dispose(); },
  };
};
