/*! Open Historia — balls of fire where something blows up, in a frame of its own and by its own clock © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The fire of the battles (made/battle/gas.js) for whoever draws a picture by the second it shows: the same second gives the same picture, forwards, back or standing still. It goes along with the group it is put in, however that is moved, turned or sized.
import * as THREE from "three";
import { createBursts, letGo } from "../battle/gas.js";

const part = (n) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

/** One thing that blows up, as rows for `set`: `balls` of them round `at`, the largest first, the others out of it soon after. `since`: seconds since it began; `size`: how far all of it comes; `lives`: how long it burns; `seed`: each its own; `up`: a way they rise, or none. */
export const blown = (at, since, size, { balls = 5, lives = 2.2, seed = 0, up = null, bright = 1 } = {}) => {
  const rows = []; for (let n = 0; n < balls; n += 1) {
    const k = seed * 31 + n * 7, late = n ? 0.04 + 0.3 * part(k) : 0, long = lives * (n ? 0.6 + 0.4 * part(k + 1) : 1), age = (since - late) / long; if (age <= 0 || age >= 1) continue;
    const turn = part(k + 2) * 6.2832, high = part(k + 3) * 2 - 1, flat = Math.sqrt(1 - high * high), far = n ? size * (0.3 + 0.35 * part(k + 4)) * (0.55 + 0.45 * (1 - (1 - age) ** 2)) : 0, spot = at.clone().add(new THREE.Vector3(Math.cos(turn) * flat * far, high * far, Math.sin(turn) * flat * far)); if (up) spot.addScaledVector(up, size * (0.15 + 0.5 * age) * (n ? 0.6 + 0.8 * part(k + 5) : 1));
    rows.push({ at: spot, size: size * (n ? 0.32 + 0.3 * part(k + 6) : 0.66), age, seed: part(k + 8), bright });
  } return rows;
};

/** `steps`: in how many it is seen into, fewer where it fills the picture. `set(rows, { sun, eye, much })`: each row as `blown` gives it. `sun` and `eye` in the scene, as for the rest of an act. At most `most` at once. */
export const createFireballs = (most = 24, steps = 14) => {
  const all = { sun: { value: new THREE.Vector3(1, 0, 0) }, eye: { value: new THREE.Vector3(0, 0, 9) } }, list = createBursts(all, most), { mesh } = list, spot = new THREE.Vector3(), scale = new THREE.Vector3(); list.steps(steps); mesh.visible = false; mesh.dispose = letGo;
  return { mesh, set: (rows, { sun, eye, much = 1 }) => {
    mesh.visible = rows.length > 0 && much > 0.003; if (!mesh.visible) return; all.sun.value.set(...sun).normalize(); all.eye.value.copy(eye); mesh.updateWorldMatrix(true, false); const big = scale.setFromMatrixScale(mesh.matrixWorld).x;
    const placed = rows.map((one) => ({ one, at: spot.copy(one.at).applyMatrix4(mesh.matrixWorld).toArray(), far: spot.distanceToSquared(all.eye.value) })).sort((a, b) => b.far - a.far); list.begin(); for (const { one, at } of placed) list.add([...at, one.size * big], [Math.max(0.001, one.age), one.seed, one.bright * much, 0]); list.end();
  } };
};
