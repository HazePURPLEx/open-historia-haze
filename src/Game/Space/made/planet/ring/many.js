/*! Open Historia — many of one thing out at the Liss' ring, in as much detail as can be seen © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { BufferGeometry, CustomBlending, DoubleSide, DynamicDrawUsage, GLSL3, Group, InstancedBufferAttribute, InstancedBufferGeometry, Matrix4, Mesh, OneFactor, OneMinusSrcAlphaFactor, RawShaderMaterial, Vector3, Vector4 } from "three";
import { IS } from "./clay.js";
import { FRAGMENT, SHADE_FRAGMENT, VERTEX } from "./look.js";
import { AXIS } from "./plan.js";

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
  const all = { whole: { value: new Matrix4() }, eye: { value: new Vector3() }, sun: { value: new Vector3(1, 0, 0) }, axis: { value: new Vector3(...AXIS) }, point: { value: 0.001 }, seconds: { value: 0 }, bright: { value: 1 }, clear_: { value: 1 }, /* (For the sky over an island, onSky.js: what the bright air lends its shaded side, how much of its suns is seen on it, and how slender it is drawn.) */ fill: { value: new Vector3() }, sunny: { value: 1 }, thin: { value: 1 }, shade: { value: null }, into: { value: new Matrix4() }, shaded: { value: 0 }, shade2: { value: null }, into2: { value: new Matrix4() }, shaded2: { value: 0 }, door: { value: new Vector4(0, 0, 0, 1) } };
  const solid = new RawShaderMaterial({ glslVersion: GLSL3, uniforms: all, vertexShader: VERTEX, fragmentShader: FRAGMENT, side: DoubleSide }), glass = new RawShaderMaterial({ glslVersion: GLSL3, uniforms: all, vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor });
  const dark = new RawShaderMaterial({ glslVersion: GLSL3, uniforms: { whole: { value: new Matrix4() }, eye: all.eye, axis: all.axis, thin: all.thin, point: { value: 0 } }, vertexShader: VERTEX, fragmentShader: SHADE_FRAGMENT, side: DoubleSide, colorWrite: false });
  return { all, solid, glass, dark, /* (More: everything is drawn as if it were so much farther off.) */ coarse: 1, dispose() { solid.dispose(); glass.dispose(); dark.dispose(); all.shade.value?.dispose?.(); } };
};

/** Many of one thing: `shapes`: what parted() gave of it in each fineness (they stay whose they are); `most`: how many there may be; `wide`: how large it is, for how fine it has to be. `put(rows, own, far)` for each in every picture between begin() and end(). */
export const createMany = (paint, shapes, most, wide) => {
  const group = new Group(), nets = shapes.map((parts) => {
    const its = [0, 1, 2].map(() => new InstancedBufferAttribute(new Float32Array(most * 4), 4)), own = new InstancedBufferAttribute(new Float32Array(most * 4), 4); for (const one of [...its, own]) one.setUsage(DynamicDrawUsage);
    const meshes = parts.map((part, k) => { if (!part) return null; const one = new InstancedBufferGeometry(); one.index = part.index; for (const [name, a] of Object.entries(part.attributes)) one.setAttribute(name, a); its.forEach((a, i) => one.setAttribute(`row${i}`, a)); one.setAttribute("own", own); one.instanceCount = 0; const mesh = new Mesh(one, k ? paint.glass : paint.solid); mesh.frustumCulled = false; mesh.renderOrder = k ? 3 : 0; mesh.userData.glass = Boolean(k); group.add(mesh); return mesh; }).filter(Boolean);
    return { its, own, meshes, count: 0 };
  });
  return {
    group, wide,
    begin() { for (const net of nets) net.count = 0; },
    put(rows, own, far) { if (far < 0) return; const net = nets[FINE.findIndex(([, to]) => far * paint.coarse < to * wide)], k = net.count; if (k >= most) return; for (let r = 0; r < 3; r += 1) for (let c = 0; c < 4; c += 1) net.its[r].array[k * 4 + c] = rows[r * 4 + c]; for (let c = 0; c < 4; c += 1) net.own.array[k * 4 + c] = own[c]; net.count += 1; },
    end() { for (const net of nets) { for (const mesh of net.meshes) { mesh.geometry.instanceCount = net.count; mesh.visible = net.count > 0; } if (net.count) for (const one of [...net.its, net.own]) { one.clearUpdateRanges(); one.addUpdateRange(0, net.count * 4); one.needsUpdate = true; } } },
    dispose() { for (const { meshes } of nets) for (const mesh of meshes) mesh.geometry.dispose(); },
  };
};
