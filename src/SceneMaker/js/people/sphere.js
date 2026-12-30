// How far somebody's skin or clothes reach round them, as SkinnedMesh works it out (one ball round every point where its bones have it), for the first picture
// they are in. Three asks for each point by itself, bone by bone: a tenth of a second for two people. Here the bones are put together once, and the ball comes out the same.
import { Matrix4, Sphere } from "three";

const M = new Matrix4();
/** `mesh.computeBoundingSphere` of a person's mesh (bound by the unit matrix). */
export function ballRound() {
  const { bones, boneInverses } = this.skeleton, { position, skinIndex, skinWeight } = this.geometry.attributes, P = position.array, I = skinIndex.array, W = skinWeight.array, part = skinWeight.normalized ? 1 / 255 : 1, B = new Float64Array(bones.length * 12), done = new Uint8Array(bones.length);
  let cx = 0, cy = 0, cz = 0, r = -1;
  for (let i = 0; i < position.count; i++) {
    const px = P[i * 3], py = P[i * 3 + 1], pz = P[i * 3 + 2]; let x = 0, y = 0, z = 0;
    for (let k = i * 4; k < i * 4 + 4; k++) {
      const w = W[k] * part; if (!w) continue; const b = I[k], o = b * 12; if (!done[b]) { done[b] = 1; const e = M.multiplyMatrices(bones[b].matrixWorld, boneInverses[b]).elements; for (let c = 0; c < 4; c++) for (let q = 0; q < 3; q++) B[o + c * 3 + q] = e[c * 4 + q]; }
      x += w * (B[o] * px + B[o + 3] * py + B[o + 6] * pz + B[o + 9]); y += w * (B[o + 1] * px + B[o + 4] * py + B[o + 7] * pz + B[o + 10]); z += w * (B[o + 2] * px + B[o + 5] * py + B[o + 8] * pz + B[o + 11]);
    }
    if (r < 0) { cx = x; cy = y; cz = z; r = 0; continue; } const dx = x - cx, dy = y - cy, dz = z - cz, far = dx * dx + dy * dy + dz * dz; if (far <= r * r) continue; const d = Math.sqrt(far), by = (d - r) * .5, t = by / d; cx += dx * t; cy += dy * t; cz += dz * t; r += by;
  }
  (this.boundingSphere ??= new Sphere()).center.set(cx, cy, cz); this.boundingSphere.radius = r;
}
