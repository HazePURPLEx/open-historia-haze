/*! Open Historia — the ring of docks round the Liss' world, as a thing one flies past © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Hangs up all of plan.js: every piece of the ring in as much detail as can be seen of it, the seven gates, ships in the harbours, and what defends the world (defences.js). All pieces of one kind and one fineness are one
// draw. `group` stands where the planet stands, turned as it is, with its half width for size / 1000; everything inside is in mil.
import { Camera, DepthTexture, Group, LessEqualCompare, LinearFilter, Matrix4, Vector3, WebGLRenderTarget } from "three";
import { hash } from "../../noise.js";
import { shipShapes } from "../../kitShips.js";
import { shadeIn } from "./clay.js";
import { createDefences, SHAPES } from "./defences.js";
import { GATE, PIECES_OF, pieceOf } from "./kit.js";
import { createMany, createPaint, FINE, METRE, parted, rowsOf } from "./many.js";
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

/** Ships that lie at the ring, always: { look, rows }. In a harbour one at each quay, a great one before it now and then, in a gate along its inner side. */
export const berths = () => PLAN.flatMap(({ n, kind, a }) => {
  const { x, y, z } = frameOf(a), at = (p) => pointOf(a, OUT + p[2] * UNIT, p[1] * UNIT).map((v, k) => v + x[k] * p[0] * UNIT), neg = (v) => v.map((c) => -c), rows = [], dice = (k) => hash(n, k, 77), put = (look, frame, p, size = 1) => rows.push({ look, rows: rowsOf(frame, at(p), METRE * size) });
  if (kind === "harbour") { for (const [k, q] of [-7.0, 7.0, -20, 20].entries()) if (dice(k) > 0.2) put(dice(k + 5) < 0.45 ? "carrier" : "ferry", { x: neg(x), y, z: neg(z) }, [q, (dice(k + 9) - 0.5) * 2, 41], dice(k + 5) < 0.45 ? 1.0 : 1.2); if (dice(20) < 0.6) put("great", { x: neg(x), y, z: neg(z) }, [0, 0, 82]); }
  if (kind === "gate") for (let k = 0; k < 12; k += 1) { const b = (k / 12) * Math.PI * 2, c = Math.cos(b), s = Math.sin(b), r = GATE - 9.6; if (Math.abs(c) > 0.8 || dice(k) < 0.15) continue; const up = [0, 1, 2].map((i) => -(y[i] * s + z[i] * c)), dir = k % 2 ? x : neg(x), side = [up[1] * -dir[2] - up[2] * -dir[1], up[2] * -dir[0] - up[0] * -dir[2], up[0] * -dir[1] - up[1] * -dir[0]]; put(k % 3 ? "ferry" : "carrier", { x: side, y: up, z: neg(dir) }, [k % 2 ? 2 : -2, s * r, c * r], k % 3 ? 1.2 : 1.0); }
  return rows;
});

/** Ships under way: beside the ring both ways, each on its own line, and from the harbours down to the sea and up again. `seconds` => [{ look, at, frame, far }]. */
export const traffic = (() => {
  const LINES = Array.from({ length: 110 }, (_, n) => ({ look: n % 11 === 5 ? "great" : n % 3 ? "ferry" : "carrier", a: hash(n, 1, 90) * Math.PI * 2, way: n % 2 ? 1 : -1, quick: (7 + 9 * hash(n, 2, 90)) / OUT, out: (n % 11 === 5 ? 170 : 66 + 46 * hash(n, 3, 90)) * (n % 5 === 0 && n % 11 !== 5 ? -0.85 : 1), up: (hash(n, 4, 90) - 0.5) * 90, size: n % 11 === 5 ? 1 : 0.8 + 0.5 * hash(n, 5, 90) })), HARBOURS = PLAN.filter(({ kind }) => kind === "harbour");
  return (seconds, one) => {
    for (const { look, a, way, quick, out, up, size } of LINES) { const w = a + way * quick * seconds, { x, y, z } = frameOf(w), s = way > 0 ? -1 : 1; one(look, pointOf(w, OUT + out, up), { x: z.map((v) => v * s), y, z: x.map((v) => -v * way) }, size); }
    // (Down to the sea and up: one from every third harbour, each in its own time.)
    HARBOURS.forEach(({ a, n }, k) => { if (k % 3) return; const T = 150, t = ((seconds + hash(n, 6, 90) * T) % T) / T, down = t < 0.5, q = down ? t * 2 : 2 - t * 2, w = a + 0.05 + (down ? 0.36 : -0.30) * q ** 1.6, at = (p, v) => pointOf(v, OUT - 34 - (OUT - 1052) * p ** 1.4, 16 * (1 - p)), here = at(q, w), next = at(Math.max(0, Math.min(1, q + (down ? 0.004 : -0.004))), w + (down ? 0.36 : -0.30) * ((q + (down ? 0.004 : -0.004)) ** 1.6 - q ** 1.6)), go = next.map((v, i) => v - here[i]), l = Math.hypot(...go); if (!(l > 1e-6) || q < 0.004) return; const zed = go.map((v) => -v / l), y = AXIS, x = [y[1] * zed[2] - y[2] * zed[1], y[2] * zed[0] - y[0] * zed[2], y[0] * zed[1] - y[1] * zed[0]], m = Math.hypot(...x), x_ = x.map((v) => v / m); one("ferry", here, { x: x_, y: [zed[1] * x_[2] - zed[2] * x_[1], zed[2] * x_[0] - zed[0] * x_[2], zed[0] * x_[1] - zed[1] * x_[0]], z: zed }, 1.1); });
  };
})();

const V = new Vector3(), still = new Camera(), AS_IS = [0.5, 0, 0, 0];
/** `shapes`: what shapesReady() gave; `size`: half the planet's width in the scene's own lengths; `shadows`: whether it throws any on itself; `light`: a lighter picture for a slower computer. */
export const createRing = (shapes, { size = 1000, shadows = true, light = false } = {}) => {
  const paint = createPaint(), group = new Group(), kinds = Object.fromEntries([...PIECES_OF.map((kind) => [kind, createMany(paint, shapes[kind], 60, (kind === "gate" ? 70 : 34) * UNIT)]), ...Object.entries(LOOKS).map(([key, wide]) => [key, createMany(paint, shapes[key], 280, wide * 1.5)])]), more = createDefences(paint, shapes); if (light) { paint.coarse = 2.2; shadows = false; }
  for (const one of Object.values(kinds)) group.add(one.group); group.add(more.group); group.scale.setScalar(size / 1000);
  const stands = PLAN.flatMap(({ n, kind, a }) => { const at = pointOf(a), rows = rowsOf(frameOf(a), at, UNIT), own = [hash(n, 1, 9), 0, 0, 0]; return kind === "gate" ? [{ kind: "collar", at, rows, own }, { kind: "gate", at, rows, own }] : [{ kind, at, rows, own }]; }), docked = berths().map(({ look, rows }, n) => ({ kind: look, rows, at: [rows[3], rows[7], rows[11]], own: [hash(n, 2, 9), 0, 0, 0] })), fixed = [...stands, ...docked];
  let target = null, was = null; const view = new Matrix4(), eye = new Vector3(), ahead = new Vector3(), back = new Matrix4(), light_ = new Matrix4(), side = new Vector3(), up = new Vector3(), middle = new Vector3(); let cone = null, now = 0;
  // How far off a thing is; -1 where he can't see it: past the edge of the picture. (What the world hides is still drawn: that is little.)
  const far = (at, wide = 90) => { const x = at[0] - eye.x, y = at[1] - eye.y, z = at[2] - eye.z, d = Math.hypot(x, y, z); if (!cone || d < wide) return d; const on = x * ahead.x + y * ahead.y + z * ahead.z, off = Math.sqrt(Math.max(0, d * d - on * on)); return off * cone.c - on * cone.s > wide ? -1 : d; };
  const fill = (seconds) => {
    for (const one of Object.values(kinds)) one.begin(); for (const { kind, rows, own, at } of fixed) kinds[kind].put(rows, own, far(at)); traffic(seconds, (look, at, frame, much) => kinds[look].put(rowsOf(frame, at, METRE * much), AS_IS, far(at, 40)));
    more.set({ eye, seconds, far }); for (const one of Object.values(kinds)) one.end(); more.end();
  };
  // Its own shadow: a picture of what the suns see of the part he is looking at, made anew only as that changes.
  const shade = (renderer, sun) => {
    // (The nearest place of the ring to him, and as much round it as he is away.)
    const axis = V.set(...AXIS), h = eye.dot(axis); middle.copy(eye).addScaledVector(axis, -h); if (middle.lengthSq() < 1) middle.set(1, 0, 0); middle.setLength(OUT); const reach = Math.min(1900, Math.max(150, middle.distanceTo(eye) * 1.5)); if (reach > 1200) middle.setScalar(0);
    if (was && was.middle.distanceTo(middle) < was.reach * 0.10 && Math.abs(was.reach / reach - 1) < 0.18 && was.sun.distanceTo(sun) < 0.004) return; was = { middle: middle.clone(), reach, sun: sun.clone() };
    if (!target) { target = new WebGLRenderTarget(2048, 2048, { depthBuffer: true }); target.depthTexture = new DepthTexture(2048, 2048); target.depthTexture.compareFunction = LessEqualCompare; target.depthTexture.magFilter = target.depthTexture.minFilter = LinearFilter; paint.all.shade.value = target.depthTexture; }
    side.set(0, 1, 0).cross(sun); if (side.lengthSq() < 0.01) side.set(1, 0, 0); side.normalize(); up.copy(sun).cross(side); const deep = reach + 160; light_.set(side.x / reach, side.y / reach, side.z / reach, -side.dot(middle) / reach, up.x / reach, up.y / reach, up.z / reach, -up.dot(middle) / reach, -sun.x / deep, -sun.y / deep, -sun.z / deep, sun.dot(middle) / deep, 0, 0, 0, 1);
    paint.dark.uniforms.whole.value.copy(light_); paint.all.into.value.makeScale(0.5, 0.5, 0.5).setPosition(0.5, 0.5, 0.5).multiply(light_); paint.all.shaded.value = reach; cone = null; fill(now);
    const had = renderer.getRenderTarget(), auto = renderer.autoClear, hidden = [], turned = []; group.traverse((one) => { if (!one.isMesh) return; if (one.userData.glass || one.userData.bare) { if (one.visible) { hidden.push(one); one.visible = false; } } else if (one.material === paint.solid) { one.material = paint.dark; turned.push(one); } });
    paint.all.shade.value = null; renderer.setRenderTarget(target); renderer.autoClear = true; renderer.clear(); renderer.render(group, still); renderer.setRenderTarget(had); renderer.autoClear = auto; paint.all.shade.value = target.depthTexture; for (const one of hidden) one.visible = true; for (const one of turned) one.material = paint.solid;
  };
  return {
    group, paint, more, still, act: more.act, fleetAt: more.fleetAt,
    /** `camera`: who looks at it; `sun`: which way its suns are, in the scene; `tall`: how many points the picture is high. For a flat picture of it (onMap.js) `flat`: { whole: from mil to the picture, eye, point }. */
    set({ renderer, camera, sun, seconds = 0, tall = 1080, flat = null }) {
      const { all } = paint; now = seconds; group.updateMatrixWorld(true); back.copy(group.matrixWorld).invert(); all.sun.value.copy(sun).transformDirection(back); all.seconds.value = seconds;
      if (flat) { /* (Fine as from where it would be as large in the flight.) */ paint.coarse = (light ? 2.2 : 1) * (1100 * flat.point); eye.copy(flat.eye); all.whole.value.copy(flat.whole); all.point.value = flat.point; } else { eye.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(back); all.whole.value.copy(camera.projectionMatrix).multiply(view.copy(camera.matrixWorld).invert()).multiply(group.matrixWorld); all.point.value = (2 * Math.tan((camera.fov * Math.PI) / 360)) / tall; } all.eye.value.copy(eye);
      if (shadows && renderer) shade(renderer, all.sun.value);
      if (flat) cone = null; else { const half = Math.atan(Math.tan((camera.fov * Math.PI) / 360) * Math.hypot(1, camera.aspect)); cone = { s: Math.sin(half), c: Math.cos(half) }; camera.getWorldDirection(ahead).transformDirection(back); } fill(seconds);
    },
    dispose() { for (const one of Object.values(kinds)) one.dispose(); more.dispose(); target?.depthTexture?.dispose(); target?.dispose(); paint.dispose(); },
  };
};
