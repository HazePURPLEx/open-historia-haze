/*! Open Historia — the shapes of the rocks with ore in them on open ground © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The lumps of the asteroids (zoom/rocks.js), broken along flat faces with sharp edges, as rock is where it was lifted out of the ground, and roughened there.
import { BufferAttribute, Vector3 } from "three";
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";
import { cloudy } from "../../../../runtime/space/age/madeGround.js";
import { lumpOf } from "../../zoom/rocks.js";

const CUTS = 15;
export const brokenOf = (n, fine) => {
  const g = lumpOf(n, fine), at = g.attributes.position, dice = sameDice(311 + n * 17), p = new Vector3(), cuts = Array.from({ length: CUTS }, () => ({ way: new Vector3(dice() - 0.5, (dice() - 0.5) * 0.8, dice() - 0.5).normalize(), off: 0.5 + 0.32 * dice() })), off = n * 7.3;
  for (let k = 0; k < at.count; k += 1) {
    p.fromBufferAttribute(at, k); p.set(p.x / 1.1, p.y, p.z * 1.1); let much = 1; for (const { way, off: far } of cuts) { const d = p.dot(way); if (d > far) much = Math.min(much, far / d); }
    const rough = cloudy(p.x * 4 + off, p.y * 4, p.z * 4, 3) - 0.5, small = cloudy(p.x * 11 + off, p.y * 11, p.z * 11, 2) - 0.5; p.multiplyScalar(much * (1 + 0.13 * rough + 0.045 * small)); at.setXYZ(k, p.x, p.y, p.z);
  }
  g.setAttribute("position", new BufferAttribute(at.array, 3)); g.computeVertexNormals(); return g;
};
