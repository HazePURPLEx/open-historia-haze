/*! Open Historia — what breaks off where a shot lands: chips of stone, splinters of glass © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Little solid pieces that fly, fall, bounce and lie there for a while. One drawing for all of them, and never more than MOST: the newest take the place of the oldest.
import { BufferAttribute, BufferGeometry, Color, DynamicDrawUsage, InstancedMesh, Matrix4, MeshLambertMaterial, Quaternion, Vector3 } from "three";

export const MOST = 260; const LIES = 9, GOES = 1.2;
// A broken piece: eight corners, none of them where a box would have it.
const shape = () => { const c = [[-1, -0.7, -0.8], [0.8, -1, -0.9], [1, 0.6, -0.7], [-0.7, 0.9, -1], [-0.8, -0.9, 0.7], [0.9, -0.6, 1], [0.7, 1, 0.8], [-1, 0.7, 0.6]].map((p) => p.map((v) => v * 0.5)), at = []; for (const [a, b, d, e] of [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [2, 3, 7, 6], [1, 2, 6, 5], [3, 0, 4, 7]]) for (const k of [a, b, d, a, d, e]) at.push(...c[k]); const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(at), 3)); g.computeVertexNormals(); return g; };

/** `ground(x, z)`: how high it is there; `dress(material)`: what the place does to its materials, so that they are lit as everything is. */
export const createDebris = ({ scene, ground, dress = () => {}, dice = Math.random }) => {
  const g = shape(), stuff = new MeshLambertMaterial(), mesh = new InstancedMesh(g, stuff, MOST), all = Array.from({ length: MOST }, () => ({ life: 0 })), m = new Matrix4(), q = new Quaternion(), p = new Vector3(), s = new Vector3(), axis = new Vector3(), hue = new Color(); let next = 0, awake = true;
  mesh.instanceMatrix.setUsage(DynamicDrawUsage); mesh.frustumCulled = false; mesh.castShadow = false; mesh.receiveShadow = true; mesh.userData.unshot = mesh.userData.dry = true; m.makeScale(0, 0, 0); for (let n = 0; n < MOST; n += 1) { mesh.setMatrixAt(n, m); mesh.setColorAt(n, hue.set("#ffffff")); } dress(stuff); scene.add(mesh);
  const wild = (k) => (dice() - 0.5) * 2 * k;
  return {
    mesh, get many() { return all.reduce((n, one) => n + (one.life > 0 ? 1 : 0), 0); },
    /** `many` pieces fly off a wall at `at`, which faces `n`. `size`: how large the largest are, in metres; `flat`: thin as glass is; `spread`: from how far round they come off. */
    throws(at, n, many, { size = 0.03, speed = 3, tint = [0.6, 0.6, 0.6], flat = false, spread = 0 } = {}) {
      for (let k = 0; k < many; k += 1) { const pale = 0.75 + dice() * 0.5, big = size * (0.35 + 0.65 * dice() ** 2), go = speed * (0.4 + dice()), off = [wild(spread), wild(spread), wild(spread)], out = off[0] * n[0] + off[1] * n[1] + off[2] * n[2] - 0.02; all[next] = { x: at[0] + off[0] - n[0] * out, y: at[1] + off[1] - n[1] * out, z: at[2] + off[2] - n[2] * out, vx: n[0] * go + wild(speed * 0.45), vy: n[1] * go + speed * (0.15 + 0.45 * dice()), vz: n[2] * go + wild(speed * 0.45), ax: wild(1), ay: wild(1), az: wild(1), a: dice() * 6, spin: 8 + dice() * 22, sx: big * (0.7 + dice() * 0.6), sy: flat ? 0.0035 : big * (0.4 + dice() * 0.5), sz: big * (0.6 + dice() * 0.7), life: LIES * (0.6 + 0.4 * dice()), still: false }; mesh.setColorAt(next, hue.setRGB(...tint.map((v) => Math.min(1, v * pale)))); next = (next + 1) % MOST; } mesh.instanceColor.needsUpdate = true; awake = true;
    },
    step(dt) {
      if (!awake) return; awake = false; for (let n = 0; n < MOST; n += 1) {
        const one = all[n]; if (one.life <= 0) continue; awake = true; one.life -= dt; if (one.rests && one.life > GOES) continue;
        if (!one.still) { one.vy -= 9.8 * dt; one.x += one.vx * dt; one.y += one.vy * dt; one.z += one.vz * dt; one.a += one.spin * dt; const floor = ground(one.x, one.z) + one.sy * 0.5 + 0.012; if (one.y < floor) { one.y = floor; one.vy = Math.abs(one.vy) * 0.32; one.vx *= 0.55; one.vz *= 0.55; one.spin *= 0.55; if (one.vy < 0.35) { one.still = true; one.lies = true; one.ax = 0; one.ay = 1; one.az = 0; } } }
        one.rests = Boolean(one.lies); const k = one.life > GOES ? 1 : Math.max(0, one.life / GOES); mesh.setMatrixAt(n, m.compose(p.set(one.x, one.y, one.z), q.setFromAxisAngle(axis.set(one.ax, one.ay, one.az).normalize(), one.a), s.set(one.sx * k, one.sy * k, one.sz * k)));
      } mesh.instanceMatrix.needsUpdate = true;
    },
    clear() { m.makeScale(0, 0, 0); for (let n = 0; n < MOST; n += 1) { all[n].life = 0; mesh.setMatrixAt(n, m); } mesh.instanceMatrix.needsUpdate = true; }, dispose() { mesh.removeFromParent(); g.dispose(); stuff.dispose(); mesh.dispose(); },
  };
};
