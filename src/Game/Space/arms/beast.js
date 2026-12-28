/*! Open Historia — how the hive's hunters look © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Our own animal: black-brown plates with pale edges like the hive's ships, a long head without eyes to look into, jaws that open sideways, and an ember light between its plates.
// One shape for each part, set down for every animal of the pack.
import { Group, InstancedMesh, Matrix4, Quaternion, Vector3 } from "three";
import { egg, grow, limb, melt } from "./grown.js";
import { createArmStuff, KIND } from "./kit.js";
import { LEGS } from "./foes.js";

const P = (x, y, f) => [x, y, -f], lin = (hex) => [1, 3, 5].map((k) => (parseInt(hex.slice(k, k + 2), 16) / 255) ** 2.2), DARK = lin("#3a281d"), EDGE = lin("#c4a87c"), SOFT = lin("#5a3220"), EMBER = lin("#ff8a2a"), mixed = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t), clamp = (v) => Math.max(0, Math.min(1, v));
const THIGH = 430, SHIN = 620, HIGH = 560, NECK = [0, 0.62, 0.36];
const shell = (tint, rough = 0.3) => ({ tint, stuff: [rough, 0.05, KIND.shell, 0] });
// Plates that lie over one another like tiles, each with a pale rim behind.
const PLATES = [[250, 610, 118, 96], [150, 628, 150, 118], [30, 628, 168, 132], [-100, 618, 172, 136], [-235, 604, 166, 132], [-370, 584, 154, 122], [-500, 560, 134, 106], [-620, 530, 108, 86], [-725, 498, 78, 62]];
const bodyShape = () => {
  const plates = PLATES.map(([f, y, w, h]) => egg(P(0, y, f), [w, h, 104])), under = [limb(P(0, 575, 300), P(0, 560, -100), 88, 118), limb(P(0, 555, -100), P(0, 480, -760), 112, 34)], neck = limb(P(0, 600, 240), P(0, 622, 380), 70, 52), hips = LEGS.map(([x, f]) => limb(P(x * 500, 585, f * 1000), P(x * 1000 * 1.05, HIGH + 18, f * 1000), 62, 46));
  const spines = PLATES.slice(1, 8).map(([f, y, , h], n) => limb(P(0, y + h - 14, f - 30), P(0, y + h + 58 - Math.abs(n - 2) * 8, f - 120), 17, 3)), sting = limb(P(0, 496, -740), P(0, 560, -930), 40, 5);
  const ridge = (x, y, z) => { let d = 1e6, edge = 0; plates.forEach((one, n) => { const v = one(x, y, z), rim = clamp(1 - Math.abs(-z - (PLATES[n][0] - 62)) / 13); if (v < d) { d = v; edge = rim; } }); return [d, edge]; };
  const far = (x, y, z) => { let d = ridge(x, y, z)[0], u = Math.min(melt(under[0](x, y, z), under[1](x, y, z), 30), 1e6); for (const one of hips) u = melt(u, one(x, y, z), 24); u = melt(u, neck(x, y, z), 30); d = melt(d, u + 6, 8); for (const one of spines) d = melt(d, one(x, y, z), 14); return melt(d, sting(x, y, z), 26) * 0.9; };
  const dress = (x, y, z, n) => { const [d, edge] = ridge(x, y, z); if (d < 9 && n[1] > -0.45) return shell(mixed(DARK, EDGE, edge * 0.85), 0.24 + edge * 0.3); const rib = 0.5 + 0.5 * Math.sin(z * 0.085); return shell(mixed(SOFT, DARK, 0.45 + 0.4 * rib), 0.42); };
  return grow(far, [-225, 400, -480], [225, 850, 960], 11, dress, 0.001);
};
const headShape = () => {
  const skull = limb(P(0, 10, -10), P(0, 22, 190), 66, 60), snout = limb(P(0, 14, 190), P(0, -22, 330), 58, 24), crown = limb(P(0, 58, -60), P(0, 66, 130), 26, 34), brows = [1, -1].map((s) => limb(P(s * 40, 52, -90), P(s * 34, 26, 268), 20, 15)), cheeks = [1, -1].map((s) => limb(P(s * 52, -14, 40), P(s * 40, -34, 210), 32, 20)), pits = [0, 1, 2].flatMap((n) => [1, -1].map((s) => egg(P(s * (56 - n * 6), 16 - n * 7, 150 + n * 46), [11, 6, 14])));
  const far = (x, y, z) => { let d = melt(skull(x, y, z), snout(x, y, z), 40); d = melt(d, crown(x, y, z), 26); for (const one of brows) d = melt(d, one(x, y, z), 9); for (const one of cheeks) d = melt(d, one(x, y, z), 11); for (const one of pits) d = -melt(-d, one(x, y, z) - 2, 6); return d * 0.9; };
  const dress = (x, y, z) => { if (pits.some((one) => one(x, y, z) < 2.5)) return { tint: mixed(EMBER, [0, 0, 0], 0.7), stuff: [0.3, 0, KIND.glow, 0] }; const pale = clamp((Math.max(...[1, -1].map((s) => 1 - Math.abs(brows[s > 0 ? 0 : 1](x, y, z)) / 5)) - 0.35) * 1.5) * clamp((y - 20) / 30); return shell(mixed(DARK, EDGE, pale * 0.7), 0.2); };
  return grow(far, [-105, -80, -370], [105, 120, 115], 5.5, dress, 0.001);
};
// A jaw like a sickle, with teeth on its inner side: x is outwards, and it closes round y.
const jawShape = (side) => { const bow = [limb(P(0, 0, 0), P(42, -8, 90), 24, 20), limb(P(42, -8, 90), P(38, -14, 185), 20, 13), limb(P(38, -14, 185), P(2, -18, 262), 13, 2.5)], teeth = [90, 130, 170, 205].map((f, n) => limb(P(36 - n * 2, -10, f), P(8 - n * 2, -14, f + 14), 8, 2)); const far = (x_, y, z) => { const x = x_ * side; let d = melt(melt(bow[0](x, y, z), bow[1](x, y, z), 12), bow[2](x, y, z), 8); for (const one of teeth) d = melt(d, one(x, y, z), 5); return d; }; return grow(far, side > 0 ? [-30, -48, -275] : [-75, -48, -275], side > 0 ? [75, 32, 32] : [30, 32, 32], 5, (x, y, z) => shell(mixed(DARK, EDGE, clamp((-z - 110) / 160) * 0.55), 0.22), 0.0008); };
// Both leg pieces hang from 0 down -y.
const legShape = (long, r0, r1, spikes) => { const main = [limb([0, 0, 0], [0, -long * 0.35, 0], r0, r0 * 1.12), limb([0, -long * 0.35, 0], [0, -long, 0], r0 * 1.12, r1)], more = spikes.map(([at, out]) => limb([0, -long * at, 0], [0, -long * at - 34, out], 11, 2)); const far = (x, y, z) => { let d = melt(main[0](x, y, z), main[1](x, y, z), 10); for (const one of more) d = melt(d, one(x, y, z), 9); return d; }; return grow(far, [-60, -long - 26, -75], [60, 60, 75], 8, (x, y, z) => shell(mixed(DARK, EDGE, clamp(1 - Math.min(Math.abs(y), Math.abs(y + long * 0.35)) / 22) * 0.6 + clamp((-y - long * 0.82) / 90) * 0.35), 0.28), 0.001); };

/** The pack as it is drawn. `most`: how many there can be at once. */
export const createPack = (all, most = 24) => {
  const stuff = createArmStuff(all, { size: 5, far: true }); stuff.glow.value.set([1, 0.42, 0.12]); const group = new Group(), make = (shape, many) => { const mesh = new InstancedMesh(shape, stuff, many); mesh.count = 0; mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; group.add(mesh); return mesh; };
  const body = make(bodyShape(), most), head = make(headShape(), most), jaws = [1, -1].map((s) => make(jawShape(s), most)), thigh = make(legShape(THIGH, 34, 22, [[0.55, 42]]), most * 6), shin = make(legShape(SHIN, 25, 4, [[0.3, 40], [0.48, 34], [0.64, 26]]), most * 6);
  const whole = new Matrix4(), part = new Matrix4(), turn = new Quaternion(), tilt = new Quaternion(), at = new Vector3(), one1 = new Vector3(1, 1, 1), X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), Z = new Vector3(0, 0, 1), DOWN = new Vector3(0, -1, 0), hip = new Vector3(), foot = new Vector3(), knee = new Vector3(), way = new Vector3(), out = new Vector3();
  const bone = (mesh, n, from, to) => { way.copy(to).sub(from).normalize(); turn.setFromUnitVectors(DOWN, way); mesh.setMatrixAt(n, part.compose(from, turn, one1)); };
  return {
    group,
    show(pack) {
      let n = 0; for (const one of pack) {
        if (n >= most) break; const gone = one.health <= 0 ? Math.min(1, one.dead * 2.2) : 0, sunk = Math.max(0, one.dead - 16) * 0.12, fall = gone * gone * (3 - 2 * gone), roll = fall * (one.luck > 0.5 ? 1 : -1) * 0.75, bob = Math.sin(one.gait * Math.PI) * 0.03 * Math.min(1, one.speed / 3) * (1 - gone);
        turn.setFromAxisAngle(Y, -one.turn).multiply(tilt.setFromAxisAngle(X, one.lift * 0.35 - one.hurt * 0.12 + bob * 1.5)).multiply(tilt.setFromAxisAngle(Z, roll)); whole.compose(at.set(one.x, one.y + one.lift + bob - fall * 0.36 - sunk, one.z), turn, one1); body.setMatrixAt(n, whole);
        const nod = Math.sin(one.gait * 2.1 + one.luck * 6) * 0.07 * (1 - gone), open = 0.18 + 0.1 * Math.sin(one.gait * 1.7) + Math.sin(Math.min(1, one.jaw) * Math.PI) * 0.75 + fall * 0.3; part.makeRotationFromQuaternion(turn.setFromAxisAngle(X, -0.12 + nod + one.jaw * 0.25 - fall * 0.5).multiply(tilt.setFromAxisAngle(Y, nod * 1.4))).setPosition(NECK[0], NECK[1], -NECK[2]).premultiply(whole); head.setMatrixAt(n, part); const skull = part.clone();
        for (const s of [1, -1]) { part.makeRotationFromQuaternion(turn.setFromAxisAngle(Y, -s * open)).setPosition(s * 0.03, -0.035, -0.25); jaws[s > 0 ? 0 : 1].setMatrixAt(n, part.premultiply(skull)); }
        LEGS.forEach(([x, f], k) => {
          hip.set(x * 1.05, HIGH / 1000, -f).applyMatrix4(whole); const step = one.feet[k]; foot.set(step.x, step.y + one.lift * 0.8, step.z);
          // Dead, its legs fold in under it as a spider's do.
          if (gone) { const s = Math.sin(one.turn), c = Math.cos(one.turn), [, , fx, ff] = LEGS[k], px = one.x + c * fx * 0.45 + s * ff * 0.5, pz = one.z + s * fx * 0.45 - c * ff * 0.5; foot.lerp(at.set(px, one.y + 0.42 + 0.2 * (k % 3) * 0.5 - sunk, pz), fall); }
          const a = THIGH / 1000, b = SHIN / 1000; way.copy(foot).sub(hip); const l = Math.min(a + b - 0.01, Math.max(0.24, way.length())); way.normalize(); foot.copy(hip).addScaledVector(way, l); const p = (a * a - b * b + l * l) / (2 * l), h = Math.sqrt(Math.max(0, a * a - p * p)); out.set(0, 1, 0).addScaledVector(way, -way.y).normalize(); knee.copy(hip).addScaledVector(way, p).addScaledVector(out, h); const to = foot.clone(), mid = knee.clone(); bone(thigh, n * 6 + k, hip, mid); bone(shin, n * 6 + k, mid, to);
        });
        n += 1;
      }
      for (const [mesh, many] of [[body, 1], [head, 1], [jaws[0], 1], [jaws[1], 1], [thigh, 6], [shin, 6]]) { mesh.count = n * many; mesh.instanceMatrix.needsUpdate = true; }
    },
    dispose() { for (const mesh of [body, head, ...jaws, thigh, shin]) { mesh.geometry.dispose(); mesh.dispose(); } stuff.dispose(); group.removeFromParent(); },
  };
};
