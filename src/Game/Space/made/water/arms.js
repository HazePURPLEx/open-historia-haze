/*! Open Historia — made worlds: his own two arms in the water, as he sees them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The hands are the ones he has everywhere (arms/hands.js `createFreeHand`), the right one the left in a mirror; only where they go is said here (strokes.js). They are held in the water's own level, not in his eyes', so he can look down at them and watch them pull.
import { BufferAttribute, Group, LatheGeometry, Matrix4, Mesh, Vector2, Vector3 } from "three";
import { createFreeHand } from "../../arms/hands.js";
import { KIND } from "../../arms/kit.js";
import { handAt } from "./strokes.js";

const RAD = Math.PI / 180, UPPER = 0.30, FORE = 0.345, /* (Where the shoulder is from between his eyes.) */ SHOULDER = [0.19, -0.23, 0.03], /* (Where they come from and go to.) */ GONE = [0.34, -0.62, 0.02];
// The sleeve from the elbow up, which his free hand doesn't have: soft folds, the cloth kit.js draws for the rest of it. 1 long, along y.
const upperSleeve = () => {
  // (Round at the top, where nothing of him follows that he could see.)
  const line = []; for (let n = 0; n <= 20; n += 1) { const y = n / 20 - 0.5; line.push(new Vector2(0.055 + 0.014 * (n / 20), y)); } for (let n = 1; n <= 6; n += 1) { const a = (n / 6) * Math.PI / 2; line.push(new Vector2(0.069 * Math.cos(a) + 1e-4, 0.5 + 0.16 * Math.sin(a))); }
  const g = new LatheGeometry(line, 28), p = g.attributes.position, tint = new Float32Array(p.count * 3), stuff = new Float32Array(p.count * 4);
  for (let n = 0; n < p.count; n += 1) { const y = p.getY(n), a = Math.atan2(p.getZ(n), p.getX(n)), k = 1 + 0.045 * Math.sin(y * 21 + Math.sin(a + 1) * 1.9) + 0.03 * Math.sin(y * 43 - Math.sin(a * 2) * 2.2); p.setX(n, p.getX(n) * k); p.setZ(n, p.getZ(n) * k); tint.set([p.getX(n) * 10, p.getZ(n) * 10, y * 3], n * 3); stuff.set([0, -5, KIND.glove, 1], n * 4); }
  g.computeVertexNormals(); g.setAttribute("tint", new BufferAttribute(tint, 3)); g.setAttribute("stuff", new BufferAttribute(stuff, 4)); return g;
};
/** `stuff`: what hands are made of (arms/hold.js `stuff`); `scene`: where they hang. */
export const createArms = ({ scene, stuff }) => {
  const root = new Group(), sleeve = upperSleeve(), sides = [0, 1].map((k) => { const hand = new Group(), { open, grasp } = createFreeHand(stuff); for (const mesh of grasp.children) mesh.geometry.dispose?.(); hand.add(open); const upper = new Mesh(sleeve, stuff); upper.frustumCulled = false; upper.receiveShadow = true; root.add(hand, upper); hand.matrixAutoUpdate = upper.matrixAutoUpdate = false; return { k, s: k ? 1 : -1, hand, upper, open, now: [...GONE, 0, 0], at: new Vector3(), was: new Vector3(), fast: 0, wet: false }; }); root.visible = false; root.userData.unshot = root.userData.dry = true; scene.add(root);
  const S = new Vector3(), P = new Vector3(), E = new Vector3(), d = new Vector3(), side = new Vector3(), X = new Vector3(), Y = new Vector3(), Z = new Vector3(), m = new Matrix4(), b = new Matrix4(), W = new Vector3(); let much = 0;
  return {
    root, /** Both: { s: -1 left, 1 right, at: where it is in the world, fast: metres a second, k }. */ sides, get much() { return much; },
    /** One picture. `eye`: { x, y, z, turn }; `level`: how high the water stands; `way`: strokes.js's, or null: they are not wanted; `is`: what `handAt` is told besides. */
    step(dt, { eye, level, way, stroke = 0, is = {} }) {
      much += ((way ? 1 : 0) - much) * (1 - Math.exp(-dt * (way ? 4.5 : 7))); if (much < 0.01 && !way) { much = 0; root.visible = false; for (const one of sides) one.now.splice(0, 5, ...GONE, 0, 0); return; } root.visible = true;
      const c = Math.cos(eye.turn), s = Math.sin(eye.turn), low = level - eye.y, ease = 1 - Math.exp(-dt * 16);
      for (const one of sides) {
        const goal = way ? handAt(way, one.k, stroke, is) : null, to = goal ? [goal.at[0], low + goal.at[1], goal.at[2], goal.turn, goal.bend] : [...GONE, 0, 0]; for (let n = 0; n < 5; n += 1) { const v = n < 3 ? GONE[n] + (to[n] - GONE[n]) * much : to[n] * much; one.now[n] += (v - one.now[n]) * (much > 0.97 ? Math.max(ease, 0.5) : ease); }
        // (In his own space: x to the right, y up, z back. The arm bends at the elbow, which points out and down; what is out of its reach it reaches towards.)
        const [x, y, ahead, roll, bend] = one.now; S.set(one.s * SHOULDER[0], SHOULDER[1], -SHOULDER[2]); P.set(one.s * x, y, -ahead); d.copy(P).sub(S); let far = d.length(); d.divideScalar(far || 1); far = Math.min(far, (UPPER + FORE) * 0.992); P.copy(S).addScaledVector(d, far);
        const along = (UPPER * UPPER - FORE * FORE + far * far) / (2 * far), off = Math.sqrt(Math.max(0, UPPER * UPPER - along * along)); side.set(one.s * 0.9, -0.55, 0.25).addScaledVector(d, -side.dot(d)).normalize(); E.copy(S).addScaledVector(d, along).addScaledVector(side, off);
        // (The hand's own ways: z from the fingers to the elbow, y out of its back. The left one as it is, the right one with its side turned over.)
        Z.copy(E).sub(P).normalize(); Y.set(0, 1, 0).addScaledVector(Z, -Z.y).normalize(); X.crossVectors(Y, Z); { const t = -one.s * roll * RAD, u = Math.cos(t), v = Math.sin(t), ax = X.x * u + Y.x * v, ay = X.y * u + Y.y * v, az = X.z * u + Y.z * v; Y.set(Y.x * u - X.x * v, Y.y * u - X.y * v, Y.z * u - X.z * v); X.set(ax, ay, az); }
        { const t = bend * RAD * 0.45, u = Math.cos(t), v = Math.sin(t), zx = Z.x, zy = Z.y, zz = Z.z; Z.set(Z.x * u - Y.x * v, Z.y * u - Y.y * v, Z.z * u - Y.z * v); Y.set(Y.x * u + zx * v, Y.y * u + zy * v, Y.z * u + zz * v); }
        b.makeBasis(X, Y, Z).setPosition(P); if (one.s > 0) b.scale(W.set(-1, 1, 1)); m.makeRotationY(-eye.turn).setPosition(eye.x, eye.y, eye.z); one.hand.matrix.multiplyMatrices(m, b); one.hand.matrixWorldNeedsUpdate = true;
        d.copy(S).sub(E); const long = d.length(); Y.copy(d).divideScalar(long); X.set(0, 0, 1).addScaledVector(Y, -Y.z).normalize(); Z.crossVectors(X, Y); b.makeBasis(X, Y.clone().multiplyScalar(long + 0.10), Z).setPosition(W.copy(E).addScaledVector(Y, long / 2)); one.upper.matrix.multiplyMatrices(m, b); one.upper.matrixWorldNeedsUpdate = true;
        one.was.copy(one.at); one.at.set(eye.x + P.x * c - P.z * s, eye.y + P.y, eye.z + P.x * s + P.z * c); one.fast = dt > 0 ? Math.min(9, one.at.distanceTo(one.was) / dt) : 0;
      }
    },
    dispose() { root.removeFromParent(); sleeve.dispose(); for (const { open } of sides) for (const mesh of open.children) mesh.geometry.dispose?.(); },
  };
};
