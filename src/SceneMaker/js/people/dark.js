// The dark inside a skirt, a dress, a dressing gown or a long coat on somebody sitting. Nobody is drawn under their clothes, so where a hem leaves a gap
// one looked right through them, at whatever pokes into them from behind: the loose cushion at the end of a sofa. This stands across the inside, from the
// seat under the thighs up and back to the hips and a little over the lap, in the cloth's own colour in the shade.
import { BufferAttribute, BufferGeometry, DoubleSide, Matrix4, MeshStandardMaterial, SkinnedMesh } from "three";
import { skinned } from "./skeleton.js";

const SHADE = .16;   // (how much of the cloth's colour is left)
/** Its four rows of corners from the seat up, for a body as it stands: how far out, how far down the thigh from the hip, how far forward, in metres. They follow the thighs, so that what is in front of the legs lies on top once they sit.
    It is as wide as the legs are, and a little wider halfway up, where a skirt stands off them. `robe`: a dressing gown or a long coat parts higher up, so it goes up further there. */
export const darkAt = (figure, robe = false) => {
  const J = figure.joints, o = figure.meta.bones.indexOf("upperleg01.L") * 6, y = J[o + 1], z = J[o + 2], P = figure.pos; let wide = J[o], front = 0, back = 0;
  for (let i = 0; i < P.length; i += 3) { if (Math.abs(P[i + 1] - y + .10) > .04 || Math.abs(P[i]) > J[o] * 2.3) continue; wide = Math.max(wide, Math.abs(P[i])); front = Math.max(front, P[i + 2] - z); back = Math.min(back, P[i + 2] - z); }
  return [[wide - .02, y - .15, z + back], [wide + .002, y - .09, z], [J[o] * .9, y - .05, z + front], [J[o] * .8, y - (robe ? .06 : .02), z + front + (robe ? .17 : .04)]];
};
export class Dark {
  constructor(skeleton, bones) {
    const g = new BufferGeometry(), L = bones.indexOf("upperleg01.L"), R = bones.indexOf("upperleg01.R"), I = new Uint8Array(64), W = new Uint8Array(64), tri = [];
    for (let i = 0; i < 16; i++) { I[i * 4] = i % 4 < 2 ? R : L; W[i * 4] = 255; if (i < 12 && i % 4 < 3) tri.push(i, i + 1, i + 4, i + 1, i + 5, i + 4); }   // (two corners of each row go with each leg: between the two it is one sheet)
    g.setAttribute("position", new BufferAttribute(new Float32Array(48), 3)); g.setAttribute("normal", new BufferAttribute(Float32Array.from({ length: 48 }, (_, i) => (i % 3 === 1 ? -1 : 0)), 3)); g.setAttribute("skinIndex", new BufferAttribute(I, 4)); g.setAttribute("skinWeight", new BufferAttribute(W, 4, true)); g.setIndex(tri);
    const mat = new MeshStandardMaterial({ roughness: 1, side: DoubleSide }); mat.onBeforeCompile = skinned; mat.customProgramCacheKey = () => "people-dark";
    const m = this.mesh = new SkinnedMesh(g, mat); m.bind(skeleton, new Matrix4()); m.frustumCulled = false; m.receiveShadow = true; m.visible = false;
  }
  fit(figure, robe) { const a = this.mesh.geometry.attributes.position; darkAt(figure, robe).forEach(([w, y, z], r) => [-w, -.03, .03, w].forEach((x, c) => a.setXYZ(r * 4 + c, x, y, z))); a.needsUpdate = true; }
  /** `w`: what is worn that it stands inside of, or nothing. */
  show(w, figure, version) { const m = this.mesh; m.visible = Boolean(w); if (!w) return; const robe = w.data.meta.slot === "over", as = `${version} ${robe}`; if (this.as !== as) { this.as = as; this.fit(figure, robe); } m.material.color.copy(w.mat.userData.u.tint.value).multiplyScalar(SHADE); }
  dispose() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.mesh.material.dispose(); }
}
