/*! Open Historia — many of the same thing round him, set on the real globe © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Window frames, lamps, cars: each is drawn once and stands in many places. Their places are worked out on the globe itself, so that a frame sits on its wall to the millimetre, and counted from a point near him.
import { Color, InstancedMesh, Matrix4 } from "three";

const put = new Matrix4(), tone = new Color();
/** `kinds`: { name: { shapes: [[geometry, material, shade, order]], most, hues (whether each has a colour of its own) } }. */
export const createNearby = (kinds, shadows = true) => {
  const sets = new Map(), middle = [0, 0, 0]; for (const [name, { shapes, most, hues = false }] of Object.entries(kinds)) sets.set(name, { most, hues, meshes: shapes.map(([shape, stuff, shade = true, order = 0]) => { const mesh = new InstancedMesh(shape, stuff, most); mesh.count = 0; mesh.castShadow = shade && shadows; mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.renderOrder = order; if (hues) mesh.setColorAt(0, tone.set(1, 1, 1)); return mesh; }) });
  const meshes = [...sets.values()].flatMap(({ meshes: all }) => all);
  return {
    meshes, middle,
    /** Everything anew, or only the kinds in `names`, counted from `at` on the globe, in metres. */
    begin(at, names = null) { if (at) for (let n = 0; n < 3; n += 1) middle[n] = at[n]; for (const [name, one] of sets) if (!names || names.includes(name)) for (const mesh of one.meshes) mesh.count = 0; },
    /** One of them: where on the globe, which way its x, y and z go, how much it is stretched each way, and its colour. Gives false where there is no more room. */
    put(name, p, x, y, z, sx = 1, sy = 1, sz = 1, hue = null) {
      const one = sets.get(name), n = one.meshes[0].count; if (n >= one.most) return false; put.set(x[0] * sx, y[0] * sy, z[0] * sz, p[0] - middle[0], x[1] * sx, y[1] * sy, z[1] * sz, p[1] - middle[1], x[2] * sx, y[2] * sy, z[2] * sz, p[2] - middle[2], 0, 0, 0, 1);
      for (const mesh of one.meshes) { mesh.setMatrixAt(n, put); if (one.hues && hue) mesh.setColorAt(n, tone.setRGB(hue[0], hue[1], hue[2])); mesh.count = n + 1; } return true;
    },
    done(names = null) { for (const [name, one] of sets) if (!names || names.includes(name)) for (const mesh of one.meshes) { mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true; } },
    dispose() { for (const mesh of meshes) mesh.dispose(); },
  };
};
