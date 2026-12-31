/*! Open Historia — the ring of docks round the Liss' world, as a thing one flies past © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Hangs up all of plan.js: every piece of the ring in as much detail as can be seen of it, the seven gates, ships in the harbours, and what defends the world (defences.js). All pieces of one kind and one fineness are one
// draw. `group` stands where the planet stands, turned as it is, with its half width for size / 1000; everything inside is in mil.
import { BufferGeometry, Camera, CustomBlending, DepthTexture, DoubleSide, DynamicDrawUsage, GLSL3, Group, InstancedBufferAttribute, InstancedBufferGeometry, LessEqualCompare, LinearFilter, Matrix4, Mesh, OneFactor, OneMinusSrcAlphaFactor, RawShaderMaterial, Vector3, WebGLRenderTarget } from "three";
import { hash } from "../../noise.js";
import { shipShapes } from "../../kitShips.js";
import { IS } from "./clay.js";
import { FRAGMENT, SHADE_FRAGMENT, VERTEX } from "./look.js";
import { GATE, PIECES_OF, pieceOf } from "./kit.js";
import { AXIS, frameOf, OUT, PLAN, pointOf } from "./plan.js";

// How fine a thing is, and up to how many times its own width away it is drawn like that.
export const FINE = Object.freeze([[1, 8], [0.4, 30], [0.12, Infinity]]);
// (A ship is given in metres; a mil of this world is 7.1 of them.)
export const METRE = 1 / 7.1;
/** A row of twelve numbers that puts a thing `at` (mil), its own x, y and z along `x`, `y`, `z`, `size` times as large. */
export const rowsOf = ({ x, y, z }, at, size = 1) => [0, 1, 2].flatMap((k) => [x[k] * size, y[k] * size, z[k] * size, at[k]]);

/** Its glass apart from all the rest, so that it can be laid over it: [solid, glass or null], two geometries on the same points. */
export const parted = (g) => {
  const { array } = g.index, kind = g.attributes.stuff.array, solid = [], glass = []; for (let n = 0; n < array.length; n += 3) (kind[array[n] * 4] === IS.vault ? glass : solid).push(array[n], array[n + 1], array[n + 2]);
  return [solid, glass].map((list) => { if (!list.length) return null; const one = new BufferGeometry(); for (const name of ["position", "normal", "dye", "stuff", "laid"]) one.setAttribute(name, g.attributes[name]); one.setIndex(list); return one; });
};

/** What everything out there is drawn with: its numbers, and its three materials. */
export const createPaint = () => {
  const all = { whole: { value: new Matrix4() }, eye: { value: new Vector3() }, sun: { value: new Vector3(1, 0, 0) }, axis: { value: new Vector3(...AXIS) }, point: { value: 0.001 }, seconds: { value: 0 }, bright: { value: 1 }, clear_: { value: 1 }, shade: { value: null }, into: { value: new Matrix4() }, shaded: { value: 0 } };
  const solid = new RawShaderMaterial({ glslVersion: GLSL3, uniforms: all, vertexShader: VERTEX, fragmentShader: FRAGMENT, side: DoubleSide }), glass = new RawShaderMaterial({ glslVersion: GLSL3, uniforms: all, vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor });
  const dark = new RawShaderMaterial({ glslVersion: GLSL3, uniforms: { whole: { value: new Matrix4() }, eye: all.eye, point: { value: 0 } }, vertexShader: VERTEX, fragmentShader: SHADE_FRAGMENT, side: DoubleSide, colorWrite: false });
  return { all, solid, glass, dark, dispose() { solid.dispose(); glass.dispose(); dark.dispose(); all.shade.value?.dispose?.(); } };
};

/** Many of one thing: `shapes`: its geometry in each fineness; `most`: how many there may be; `wide`: how large it is, for how fine it has to be. `put(rows, own, at)` for each in every picture between begin() and end(). */
export const createMany = (paint, shapes, most, wide) => {
  const group = new Group(), nets = shapes.map((g) => {
    const its = [0, 1, 2].map(() => new InstancedBufferAttribute(new Float32Array(most * 4), 4)), own = new InstancedBufferAttribute(new Float32Array(most * 4), 4); for (const one of [...its, own]) one.setUsage(DynamicDrawUsage);
    const meshes = parted(g).map((part, k) => { if (!part) return null; const one = new InstancedBufferGeometry(); one.index = part.index; for (const [name, a] of Object.entries(part.attributes)) one.setAttribute(name, a); its.forEach((a, i) => one.setAttribute(`row${i}`, a)); one.setAttribute("own", own); one.instanceCount = 0; const mesh = new Mesh(one, k ? paint.glass : paint.solid); mesh.frustumCulled = false; mesh.renderOrder = k ? 3 : 0; mesh.userData.glass = Boolean(k); group.add(mesh); return mesh; }).filter(Boolean);
    return { its, own, meshes, count: 0 };
  });
  return {
    group, wide,
    begin() { for (const net of nets) net.count = 0; },
    put(rows, own, far) { const n = shapes.length === 1 ? 0 : FINE.findIndex(([, to]) => far < to * wide), net = nets[Math.min(n, nets.length - 1)], k = net.count; if (k >= most) return; for (let r = 0; r < 3; r += 1) net.its[r].array.set(rows.slice(r * 4, r * 4 + 4), k * 4); net.own.array.set(own, k * 4); net.count += 1; },
    end() { for (const net of nets) { for (const mesh of net.meshes) { mesh.geometry.instanceCount = net.count; mesh.visible = net.count > 0; } if (net.count) for (const one of [...net.its, net.own]) { one.clearUpdateRanges(); one.addUpdateRange(0, net.count * 4); one.needsUpdate = true; } } },
    dispose() { for (const { meshes } of nets) for (const mesh of meshes) mesh.geometry.dispose(); for (const g of shapes) g.dispose(); },
  };
};

/** Ships that lie at the ring, always: { look, rows }. In a harbour one at each quay, in a gate along its inner side. */
export const berths = () => PLAN.flatMap(({ n, kind, a }) => {
  const { x, y, z } = frameOf(a), at = (p) => pointOf(a, OUT + p[2], p[1]).map((v, k) => v + x[k] * p[0]), neg = (v) => v.map((c) => -c), rows = [], dice = (k) => hash(n, k, 77);
  if (kind === "harbour") for (const [k, q] of [[0, -7.4], [1, 7.4], [2, -20.5], [3, 20.5]]) { if (dice(k) < 0.22) continue; const great = false, look = dice(k + 5) < 0.42 ? "carrier" : "ferry"; void great; rows.push({ look, rows: rowsOf({ x: neg(x), y, z: neg(z) }, at([q, (dice(k + 9) - 0.5) * 2.4, look === "carrier" ? 44 : 40]), METRE * (look === "carrier" ? 1.15 : 1.45)) }); }
  if (kind === "harbour" && dice(20) < 0.5) rows.push({ look: "great", rows: rowsOf({ x: neg(x), y, z: neg(z) }, at([0, 0, 88]), METRE) });
  if (kind === "gate") for (let k = 0; k < 8; k += 1) { const b = (k / 8) * Math.PI * 2, c = Math.cos(b), s = Math.sin(b), r = GATE - 11.5, up = [0, 1, 2].map((i) => -(y[i] * s + z[i] * c)), dir = k % 2 ? x : neg(x), side = [up[1] * -dir[2] - up[2] * -dir[1], up[2] * -dir[0] - up[0] * -dir[2], up[0] * -dir[1] - up[1] * -dir[0]]; rows.push({ look: k % 3 ? "ferry" : "carrier", rows: rowsOf({ x: side, y: up, z: neg(dir) }, at([k % 2 ? 2 : -2, s * r, c * r]), METRE * 1.5) }); }
  return rows;
});

const V = new Vector3();
/** `size`: half the planet's width in the scene's own lengths. `extra(paint)`: what else belongs to it (defences.js): { group, set, dispose }. */
export const createRing = ({ size = 1000, shadows = true, extra = null, ships = true } = {}) => {
  const paint = createPaint(), group = new Group(), kinds = Object.fromEntries(PIECES_OF.map((kind) => [kind, createMany(paint, FINE.map(([fine]) => pieceOf(kind, fine)), kind === "garden" ? 100 : 60, kind === "gate" ? 70 : 34)]));
  const looks = ships ? shipShapes() : {}, lying = ships ? berths() : [], WIDE = { ferry: 9, carrier: 16, great: 60 }, many = Object.fromEntries(ships ? ["ferry", "carrier", "great"].map((key) => [key, createMany(paint, FINE.map(([fine]) => looks[key][0](fine)), 160, WIDE[key])]) : []);
  for (const one of [...Object.values(kinds), ...Object.values(many)]) group.add(one.group); const more = extra?.(paint); if (more) group.add(more.group); group.scale.setScalar(size / 1000);
  const stands = PLAN.flatMap(({ n, kind, a }) => { const at = pointOf(a), rows = rowsOf(frameOf(a), at), own = [hash(n, 1, 9), 0, 0, 0]; return kind === "gate" ? [{ kind: "collar", at, rows, own }, { kind: "gate", at, rows, own }] : [{ kind, at, rows, own }]; }), docked = lying.map(({ look, rows }, n) => ({ look, rows, at: [rows[3], rows[7], rows[11]], own: [hash(n, 2, 9), 0, 0, 0] }));
  let target = null, was = null; const view = new Matrix4(), eye = new Vector3(), back = new Matrix4(), light = new Matrix4(), side = new Vector3(), up = new Vector3(), middle = new Vector3();
  // Its own shadow: a picture of what the suns see of the part he is looking at, made anew only as that changes.
  const shade = (renderer, sun) => {
    // (The nearest place of the ring to him, and as much round it as he is away.)
    const axis = V.set(...AXIS), h = eye.dot(axis); middle.copy(eye).addScaledVector(axis, -h); if (middle.lengthSq() < 1) middle.set(1, 0, 0); middle.setLength(OUT); const reach = Math.min(1900, Math.max(150, middle.distanceTo(eye) * 1.5)); if (reach > 1200) middle.setScalar(0);
    if (was && was.middle.distanceTo(middle) < was.reach * 0.10 && Math.abs(was.reach / reach - 1) < 0.18 && was.sun.distanceTo(sun) < 0.004) return; was = { middle: middle.clone(), reach, sun: sun.clone() };
    if (!target) { target = new WebGLRenderTarget(2048, 2048, { depthBuffer: true }); target.depthTexture = new DepthTexture(2048, 2048); target.depthTexture.compareFunction = LessEqualCompare; target.depthTexture.magFilter = target.depthTexture.minFilter = LinearFilter; paint.all.shade.value = target.depthTexture; }
    side.set(0, 1, 0).cross(sun); if (side.lengthSq() < 0.01) side.set(1, 0, 0); side.normalize(); up.copy(sun).cross(side); const deep = reach + 160; light.set(side.x / reach, side.y / reach, side.z / reach, -side.dot(middle) / reach, up.x / reach, up.y / reach, up.z / reach, -up.dot(middle) / reach, -sun.x / deep, -sun.y / deep, -sun.z / deep, sun.dot(middle) / deep, 0, 0, 0, 1);
    paint.dark.uniforms.whole.value.copy(light); paint.all.into.value.makeScale(0.5, 0.5, 0.5).setPosition(0.5, 0.5, 0.5).multiply(light); paint.all.shaded.value = reach;
    const had = renderer.getRenderTarget(), auto = renderer.autoClear, hidden = [], turned = []; group.traverse((one) => { if (!one.isMesh) return; if (one.userData.glass || one.userData.bare) { if (one.visible) { hidden.push(one); one.visible = false; } } else if (one.material === paint.solid) { one.material = paint.dark; turned.push(one); } });
    paint.all.shade.value = null; renderer.setRenderTarget(target); renderer.autoClear = true; renderer.clear(); renderer.render(group, still); renderer.setRenderTarget(had); renderer.autoClear = auto; paint.all.shade.value = target.depthTexture; for (const one of hidden) one.visible = true; for (const one of turned) one.material = paint.solid;
  };
  return {
    group, paint, more, stands,
    /** `camera`: who looks at it; `sun`: which way its suns are, in the scene; `tall`: how many points the picture is high. */
    set({ renderer, camera, sun, seconds = 0, tall = 1080, whole = null, eyeAt = null }) {
      group.updateMatrixWorld(true); back.copy(group.matrixWorld).invert(); if (eyeAt) eye.copy(eyeAt); else eye.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(back); const { all } = paint; all.eye.value.copy(eye); all.sun.value.copy(sun).transformDirection(back); all.seconds.value = seconds; all.point.value = camera ? (2 * Math.tan((camera.fov * Math.PI) / 360)) / tall : all.point.value;
      if (whole) all.whole.value.copy(whole); else all.whole.value.copy(camera.projectionMatrix).multiply(view.copy(camera.matrixWorld).invert()).multiply(group.matrixWorld);
      const far = (at) => Math.hypot(at[0] - eye.x, at[1] - eye.y, at[2] - eye.z); for (const one of Object.values(kinds)) one.begin(); for (const one of Object.values(many)) one.begin();
      for (const one of stands) kinds[one.kind].put(one.rows, one.own, far(one.at)); for (const one of docked) many[one.look].put(one.rows, one.own, far(one.at)); more?.set({ eye, seconds, sun: all.sun.value, far, many, put: (look, rows, own) => many[look].put(rows, own, far([rows[3], rows[7], rows[11]])) });
      for (const one of Object.values(kinds)) one.end(); for (const one of Object.values(many)) one.end(); more?.end?.(); if (shadows && renderer) shade(renderer, all.sun.value);
    },
    /** What makes itself ready again after another had the renderer. */
    fresh() { was = null; },
    dispose() { for (const one of [...Object.values(kinds), ...Object.values(many)]) one.dispose(); more?.dispose(); target?.dispose(); target?.depthTexture?.dispose(); paint.dispose(); },
  };
};
const still = new Camera();
