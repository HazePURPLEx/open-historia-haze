/*! Open Historia — looking round his ship while it flies on © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// While he looks round, the picture goes round his ship and the ship keeps its course; his guns follow what he looks at. When he lets go it comes back behind the ship.
import * as THREE from "three";

const Y = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(1, 0, 0), STEEP = 1.35, ROUND = Math.PI * 2;
export const createGazing = () => {
  const now = { right: 0, up: 0 };
  return {
    now, /** `eyes`: { right, up }, how far round he looks, in radians, or nothing. */
    step(eyes, dt) { if (!eyes) now.right -= Math.round(now.right / ROUND) * ROUND; const k = 1 - Math.exp(-(eyes ? 16 : 5) * dt); now.right += ((eyes?.right || 0) - now.right) * k; now.up += (Math.max(-STEEP, Math.min(STEEP, eyes?.up || 0)) - now.up) * k; if (!eyes && Math.abs(now.right) + Math.abs(now.up) < 1e-4) now.right = now.up = 0; },
    set(from) { if (from) Object.assign(now, from.now); }, /** The way he looks, where the ship's own is `look`. */
    turned: (look) => look.clone().multiply(new THREE.Quaternion().setFromAxisAngle(Y, -now.right)).multiply(new THREE.Quaternion().setFromAxisAngle(X, now.up)),
  };
};
