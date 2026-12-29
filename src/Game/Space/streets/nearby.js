/*! Open Historia — many of the same thing round him, set on the real globe © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Window frames, lamps, cars: each is drawn once and stands in many places. Their places are worked out on the globe itself, so that a frame sits on its wall to the millimetre, and counted from a point near him.
import { Color, InstancedMesh, Matrix4 } from "three";
import { coarseShape } from "./coarse.js";

// Further off than this (metres) they are drawn with fewer triangles: all within so large a part of its length are one point.
const FINE = 32, PART = 1 / 60;
const longOf = (shape) => { shape.computeBoundingBox(); const { min, max } = shape.boundingBox; return Math.max(max.x - min.x, max.y - min.y, max.z - min.z); };
const put = new Matrix4(), tone = new Color();
/** `kinds`: { name: { shapes: [[geometry, material, shade, order]], most, hues (whether each has a colour of its own) } }. */
export const createNearby = (kinds, shadows = true) => {
  const sets = new Map(), middle = [0, 0, 0], own = [], made = ({ shapes, most, hues = false }) => ({ most, hues, meshes: shapes.map(([shape, stuff, shade = true, order = 0]) => { const mesh = new InstancedMesh(shape, stuff, most); mesh.count = 0; mesh.castShadow = shade && shadows; mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.renderOrder = order; if (hues) mesh.setColorAt(0, tone.set(1, 1, 1)); return mesh; }) });
  for (const [name, kind] of Object.entries(kinds)) { const one = made(kind), size = Math.max(...kind.shapes.map(([shape]) => longOf(shape))) * PART, rough = kind.shapes.map(([shape, ...rest]) => { const less = coarseShape(shape, size, true); if (less !== shape) own.push(less); return [less, ...rest]; }); one.far = rough.some(([shape], n) => shape !== kind.shapes[n][0]) ? made({ ...kind, shapes: rough }) : null; sets.set(name, one); }
  const meshesOf = (one) => [...one.meshes, ...(one.far?.meshes || [])], meshes = [...sets.values()].flatMap(meshesOf);
  return {
    meshes, middle,
    /** Everything anew, or only the kinds in `names`, counted from `at` on the globe, in metres. */
    begin(at, names = null) { if (at) for (let n = 0; n < 3; n += 1) middle[n] = at[n]; for (const [name, one] of sets) if (!names || names.includes(name)) for (const mesh of meshesOf(one)) mesh.count = 0; },
    /** One of them: where on the globe, which way its x, y and z go, how much it is stretched each way, and its colour. Gives false where there is no more room. */
    put(name, p, x, y, z, sx = 1, sy = 1, sz = 1, hue = null) {
      let one = sets.get(name); if (one.far && Math.hypot(p[0] - middle[0], p[1] - middle[1], p[2] - middle[2]) > FINE) one = one.far; const n = one.meshes[0].count; if (n >= one.most) return false; put.set(x[0] * sx, y[0] * sy, z[0] * sz, p[0] - middle[0], x[1] * sx, y[1] * sy, z[1] * sz, p[1] - middle[1], x[2] * sx, y[2] * sy, z[2] * sz, p[2] - middle[2], 0, 0, 0, 1);
      for (const mesh of one.meshes) { mesh.setMatrixAt(n, put); if (one.hues && hue) mesh.setColorAt(n, tone.setRGB(hue[0], hue[1], hue[2])); mesh.count = n + 1; } return true;
    },
    done(names = null) { for (const [name, one] of sets) if (!names || names.includes(name)) for (const mesh of meshesOf(one)) { mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true; } },
    dispose() { for (const mesh of meshes) mesh.dispose(); for (const shape of own) shape.dispose(); },
  };
};
