/*! Open Historia — what drifts where a pirate ship broke up: containers, strongboxes, weapons in their frames © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The shapes are made by models.js as the ships are, and drawn with them. createDrift moves them, lets them come to his ship once it is near, and says so. What is in them: runtime/space/age/loot.js.
import * as THREE from "three";
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";
import { METRES } from "../../../../runtime/space/shipSizes.js";
import { GRADES } from "../../../../runtime/space/age/gear.js";
import { isArmor, lootSaid } from "../../../../runtime/space/age/loot.js";
import { box, hullOf, tube } from "../shapes.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), WARN = [1, 0.62, 0.2], WHITE = [0.85, 0.93, 1];
const four = (w, h) => [[w, h], [-w, h], [w, -h], [-w, -h]];
// Straps and hooks by which it hung in its ship, torn off with it.
const torn = (the, x, y, z, dice) => { for (let n = 0; n < 3; n += 1) { const to = [x + (dice() - 0.5) * 0.3, y + 0.12 + 0.18 * dice(), z + (dice() - 0.5) * 0.4]; the.beams([{ at: [x, y, z], to, thick: 0.022 }, { at: to, to: [to[0] + (dice() - 0.5) * 0.22, to[1] + 0.06 * dice(), to[2] + (dice() - 0.5) * 0.25], thick: 0.018 }], "ribs"); } };

// Each about two lengths of a small ship long, as a large freight container is.
export const CRATES = Object.freeze({
  // Freight: ribbed walls in the colour of what is in it, a steel frame with corner blocks, doors with their bars, a tank for the cold, and a mast with its lamp.
  crate: { make: (the) => {
    const dice = sameDice(17), W = 0.42, H = 0.45, L = 1.02; the.add(box(0, 0, 0, W * 2 - 0.07, H * 2 - 0.07, L * 2 - 0.08), "side");
    const ribs = []; for (let n = 0; n < 15; n += 1) { const z = -L + 0.16 + n * ((L * 2 - 0.32) / 14); for (const s of [1, -1]) ribs.push({ at: [s * (W - 0.03), 0, z], size: [0.035, H * 2 - 0.16, 0.062] }); ribs.push({ at: [0, H - 0.03, z], size: [W * 2 - 0.16, 0.03, 0.062] }); if (n % 2) ribs.push({ at: [0, -H + 0.03, z], size: [W * 2 - 0.16, 0.035, 0.1] }); } the.blocks(ribs, "side");
    const frame = []; for (const [x, y] of four(W, H)) frame.push({ at: [x * 0.97, y * 0.97, 0], size: [0.075, 0.075, L * 2] }); for (const z of [L, -L]) { for (const s of [1, -1]) { frame.push({ at: [s * W * 0.97, 0, z], size: [0.08, H * 2, 0.08] }); frame.push({ at: [0, s * H * 0.97, z], size: [W * 2, 0.08, 0.08] }); } for (const [x, y] of four(W, H)) frame.push({ at: [x, y, z], size: [0.13, 0.13, 0.15] }); } the.blocks(frame, "steel");
    the.blocks([-0.25, -0.1, 0.1, 0.25].map((x) => ({ at: [x, 0, L + 0.02], size: [0.022, H * 1.75, 0.03] })), "pale"); the.blocks([-0.25, -0.1, 0.1, 0.25].map((x) => ({ at: [x + 0.03, -0.06, L + 0.035], size: [0.085, 0.03, 0.03] })), "dark"); the.blocks([{ at: [0, 0, L], size: [0.014, H * 1.8, 0.05] }], "dark");
    the.blocks([-0.18, 0.18].map((x) => ({ at: [x, 0.1, -L - 0.03], size: [0.27, 0.42, 0.07] })), "dark2"); the.add(tube(0, -0.24, -L - 0.12, -L + 0.02, 0.12, 0.12, 14), "steel"); the.blocks([{ at: [W + 0.005, 0.2, -0.52], size: [0.02, 0.2, 0.36] }, { at: [-W - 0.005, 0.2, 0.5], size: [0.02, 0.2, 0.36] }], "pale");
    the.add(box(0.26, H + 0.05, -0.78, 0.17, 0.09, 0.2), "dark2"); the.beams([{ at: [0.26, H + 0.08, -0.78], to: [0.26, H + 0.27, -0.78], thick: 0.022 }], "steel"); the.lamp(0.26, H + 0.31, -0.78, 0.16, WHITE); torn(the, -0.3, H, 0.8, dice); torn(the, 0.34, -H, 0.5, dice);
  } },
  // A strongbox: thick cut plates, bands round it, bolts, and a round door with its wheel.
  strongbox: { make: (the) => {
    the.add(hullOf([{ z: -0.52, w: 0.34, top: 0.28, flat: 0.72, side: 0.14 }, { z: -0.44, w: 0.42, top: 0.35, flat: 0.74, side: 0.19 }, { z: 0.44, w: 0.42, top: 0.35, flat: 0.74, side: 0.19 }, { z: 0.52, w: 0.34, top: 0.28, flat: 0.72, side: 0.14 }]), "dark2");
    for (const z of [-0.29, 0.29]) the.add(hullOf([{ z: z - 0.055, w: 0.455, top: 0.385, flat: 0.74, side: 0.21 }, { z: z + 0.055, w: 0.455, top: 0.385, flat: 0.74, side: 0.21 }]), "side"); the.add(tube(0, 0, 0.48, 0.6, 0.25, 0.23, 28), "steel"); the.add(tube(0, 0, 0.6, 0.63, 0.17, 0.16, 28), "dark"); the.add(tube(0, 0, 0.6, 0.71, 0.035, 0.035, 10), "pale");
    the.beams([0, 1, 2].map((n) => { const a = (n * Math.PI) / 3 + 0.3; return { at: [Math.cos(a) * 0.15, Math.sin(a) * 0.15, 0.69], to: [-Math.cos(a) * 0.15, -Math.sin(a) * 0.15, 0.69], thick: 0.026 }; }), "pale"); the.blocks(Array.from({ length: 10 }, (_, n) => { const a = (n * Math.PI) / 5; return { at: [Math.cos(a) * 0.21, Math.sin(a) * 0.21, 0.61], size: [0.032, 0.032, 0.03] }; }), "pale");
    the.blocks(four(0.36, 0.3).flatMap(([x, y]) => [0.42, -0.42].map((z) => ({ at: [x, y, z], turn: [0, 0, Math.PI / 4], size: [0.12, 0.12, 0.14] }))), "steel"); the.add(box(0, 0.4, -0.1, 0.12, 0.05, 0.16), "dark"); the.lamp(0, 0.47, -0.1, 0.14, WARN);
  } },
  // A gun in the frame it is carried in: breech, coils, a long barrel, and lit strips along the rails in the colour of its grade.
  gunrack: { make: (the) => {
    const dice = sameDice(29), W = 0.34, H = 0.32, L = 1.3, rows = [], put = (at, to, thick = 0.035) => rows.push({ at, to, thick }), k = [[-W, -H], [W, -H], [W, H], [-W, H]];
    k.forEach(([x, y], n) => { put([x, y, -L], [x, y, L], 0.05); const [u, v] = k[(n + 1) % 4]; for (let z = -L; z <= L + 0.01; z += L / 2) put([x, y, z], [u, v, z], 0.045); for (let z = -L; z < L - 0.1; z += L / 2) if (n % 2) put([x, y, z], [u, v, z + L / 2], 0.022); }); the.beams(rows, "steel"); the.blocks(four(W, H).flatMap(([x, y]) => [L, -L].map((z) => ({ at: [x, y, z], size: [0.1, 0.1, 0.12] }))), "dark2");
    the.add(hullOf([{ z: 0.12, w: 0.15, top: 0.15, flat: 0.6 }, { z: 0.3, w: 0.23, top: 0.2, flat: 0.66 }, { z: 0.98, w: 0.23, top: 0.2, flat: 0.66 }, { z: 1.14, w: 0.14, top: 0.13, flat: 0.6 }]), "pale"); the.add(tube(0, 0.02, -1.24, 0.2, 0.055, 0.075, 16), "dark"); for (let z = -1.05; z < 0.1; z += 0.19) the.add(tube(0, 0.02, z, z + 0.075, 0.115, 0.115, 16), "steel"); for (const s of [1, -1]) the.add(box(s * 0.12, 0.02, -0.5, 0.032, 0.09, 1.3), "dark2");
    the.add(tube(0, 0.02, -1.29, -1.2, 0.085, 0.085, 16), "pale"); the.blocks([0.42, 0.62, 0.82].map((z) => ({ at: [0, 0.2, z], size: [0.3, 0.05, 0.09] })), "dark"); the.add(tube(0.12, -0.2, 0.36, 0.94, 0.06, 0.06, 10), "steel"); the.add(tube(-0.12, -0.2, 0.36, 0.94, 0.06, 0.06, 10), "steel");
    the.blocks([-0.86, 0.28, 1].map((z) => ({ at: [0, -0.2, z], size: [W * 1.9, 0.08, 0.1] })), "ribs"); for (const s of [1, -1]) the.add(box(s * (W + 0.03), H, 0, 0.026, 0.026, L * 1.7), "side"); the.lamp(0, H + 0.12, -L + 0.12, 0.15, WHITE); torn(the, 0.2, H, 0.9, dice);
  } },
  // Armor: five thick shaped plates in a rack, one behind the other.
  plates: { make: (the) => {
    const dice = sameDice(41), rows = []; for (let n = 0; n < 5; n += 1) { const z = -0.6 + n * 0.3; the.add(hullOf([{ z: z - 0.05, w: 0.6, top: 0.44, low: -0.4, flat: 0.62, side: 0.16 }, { z: z + 0.045, w: 0.56, top: 0.4, low: -0.36, flat: 0.62, side: 0.15 }]), n % 2 ? "hull" : "pale"); the.blocks([[-0.4, 0.05], [0.4, 0.05], [-0.18, 0.32], [0.18, 0.32], [0, -0.28]].map(([x, y]) => ({ at: [x, y, z - 0.06], size: [0.05, 0.05, 0.03] })), "dark"); }
    for (const [x, y] of [[-0.45, -0.38], [0.45, -0.38], [-0.62, 0.02], [0.62, 0.02], [0, 0.46]]) rows.push({ at: [x, y, -0.86], to: [x, y, 0.86], thick: 0.055 }); for (const z of [-0.86, 0.86]) rows.push({ at: [-0.45, -0.38, z], to: [0.45, -0.38, z], thick: 0.05 }, { at: [-0.45, -0.38, z], to: [-0.62, 0.02, z], thick: 0.05 }, { at: [0.45, -0.38, z], to: [0.62, 0.02, z], thick: 0.05 }, { at: [-0.62, 0.02, z], to: [0, 0.46, z], thick: 0.05 }, { at: [0.62, 0.02, z], to: [0, 0.46, z], thick: 0.05 }); the.beams(rows, "steel");
    for (const s of [1, -1]) the.add(box(s * 0.655, 0.02, 0, 0.026, 0.026, 1.5), "side"); the.lamp(0, 0.6, -0.6, 0.15, WHITE); torn(the, 0, 0.46, 0.5, dice);
  } },
});
const HOW = Object.freeze({ crate: 1.05, strongbox: 0.62, gunrack: 1.3, plates: 0.9 });
// What a container is painted in, by what is in it, and the light of one that has no grade.
const PAINT = Object.freeze({ scrap: [0.2, 0.13, 0.08], food: [0.13, 0.24, 0.12], parts: [0.36, 0.19, 0.04], medicine: [0.46, 0.47, 0.45], electronics: [0.05, 0.15, 0.26], luxuries: [0.27, 0.05, 0.045], relic: [0.05, 0.18, 0.17], helium3: [0.42, 0.34, 0.1] }), ORE = [0.22, 0.2, 0.18], BOX = [0.42, 0.28, 0.07];
const lookOf = (thing) => (thing.kind === "goods" ? "crate" : thing.kind === "money" ? "strongbox" : isArmor(thing) ? "plates" : "gunrack"), light = (hex) => [1, 3, 5].map((n) => (parseInt(hex.slice(n, n + 2), 16) / 255) ** 2.2);
/** The colour of its light, as the page writes colours: white freight, gold money, a weapon or an armor by its grade. */
export const tintOf = (thing) => (thing.kind === "goods" ? "#dfe9f2" : thing.kind === "money" ? "#f0b54a" : GRADES[thing.grade].tint);

// Lengths: from here on it comes to him, and at this distance it is aboard. One he has no room for keeps away until he is this far from it again.
const PULLS = 26, ABOARD = 2.2, AGAIN = 60, MOST = 36;
/** `take(thing)`: his ship has come to it. Gives what of it is left (it stays there, and doesn't come again until he has been away from it), or null. */
export const createDrift = ({ seed = 1, take = () => null } = {}) => {
  const dice = sameDice(seed), any = () => V(dice() - 0.5, dice() - 0.5, dice() - 0.5).normalize(), turn = new THREE.Quaternion(), m = new THREE.Matrix4(), one1 = V(1, 1, 1), spot = V(), to = V(); let rows = [], last = 0;
  return {
    get rows() { return rows; }, clear: () => { rows = []; },
    /** Things out of a ship that broke up at `at`, `wide` across, going `way`. */
    drop: (things, { at, way = V(), wide = 3 }) => { for (const thing of things) { if (rows.length >= MOST) rows.shift(); const out = any(); rows.push({ id: (last += 1), thing, look: lookOf(thing), at: at.clone().addScaledVector(out, wide * (0.25 + 0.5 * dice())), way: way.clone().multiplyScalar(0.35).addScaledVector(out, 3 + wide * 0.35 + 4 * dice()), turn: new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), any()), axis: any(), spin: 0.12 + 0.35 * dice(), age: 0, seed: dice(), waits: false, tint: light(tintOf(thing)), paint: thing.kind === "goods" ? PAINT[thing.key] || ORE : thing.kind === "money" ? BOX : light(tintOf(thing)) }); } },
    /** A moment of it. `you`: his ship ({ at, way }), or null while he can take nothing. */
    step: (dt, you) => {
      rows = rows.filter((one) => {
        // (It slows down to a drift, and never quite stands.)
        one.age += dt; const quick = one.way.length(); if (quick > 0.5) one.way.multiplyScalar(1 - Math.min(0.9, 0.55 * dt)); if (one.age < 0.9 || !you) { one.at.addScaledVector(one.way, dt); one.turn.premultiply(turn.setFromAxisAngle(one.axis, one.spin * dt)); one.pull = 0; return true; }
        const far = to.copy(you.at).sub(one.at).length(); if (one.waits && far > AGAIN) one.waits = false; if (far < PULLS && !one.waits) { one.pull = Math.min(1, (one.pull || 0) + dt * 1.6); one.at.addScaledVector(you.way, dt * one.pull * 0.9).addScaledVector(to.normalize(), Math.min(far, dt * one.pull * (16 + (PULLS - far) * 1.4))); } else { one.pull = 0; one.at.addScaledVector(one.way, dt); }
        one.turn.premultiply(turn.setFromAxisAngle(one.axis, one.spin * dt * (1 + 5 * one.pull))); if (one.waits || one.at.distanceTo(you.at) > ABOARD) return true;
        const left = take(one.thing, one.id); if (!left) return false; one.thing = left; one.waits = true; one.way.copy(any()).multiplyScalar(5).addScaledVector(you.way, 0.5); return true;
      });
    },
    /** What is left in one of them now: a thing, or null, and then it is gone. */
    leave: (id, thing) => { rows = rows.flatMap((one) => (one.id !== id ? [one] : thing ? [{ ...one, thing }] : [])); },
    /** Those he had no room for come to him again: he can choose now. */
    offer: () => { for (const one of rows) one.waits = false; },
    /** Drawn with the ships (models.js createHulls) and their lights (sparks.js). */
    draw: (hulls, sparks, seconds, eye) => {
      for (const one of rows) {
        const kind = hulls.kinds.get(one.look), far = one.at.distanceTo(eye), hot = Math.max(0, 1 - one.age / 3.5); m.compose(one.at, one.turn, one1); hulls.put(one.look, m, { close: far < 90, seed: one.seed, hurt: 0.1 + 0.25 * hot, mark: one.paint });
        // (Its lamp beats twice and rests, each to its own time; from far off it is all one sees of it.)
        const beat = (seconds * 0.62 + one.seed) % 1, on = beat < 0.09 || (beat > 0.17 && beat < 0.26) ? 1 : 0.1; for (const it of kind.lamps) { spot.copy(it.at).applyMatrix4(m); sparks.show(spot, Math.max(0.5, far * 0.009) * (0.6 + 0.75 * on), one.tint.map((v) => v * (0.5 + 1.6 * on))); sparks.show(spot, 0.1, WHITE); }
        if (one.look === "gunrack" || one.look === "plates") sparks.show(one.at, HOW[one.look] * 2.6, one.tint.map((v) => v * 0.16)); if (hot > 0) sparks.show(one.at, HOW[one.look] * 2.4, [0.8 * hot, 0.3 * hot, 0.08 * hot]); if (one.pull > 0) sparks.show(one.at, HOW[one.look] * 2, one.tint.map((v) => v * 0.3 * one.pull));
      }
    },
    /** For what is written over the picture: `where(at)` gives where a place is on it (scene.js onPicture); `from`: his ship. */
    told: (where, from) => rows.filter(({ age }) => age > 0.6).map((one) => ({ id: one.id, said: lootSaid(one.thing), what: one.thing.kind, tint: tintOf(one.thing), waits: one.waits, far: one.at.distanceTo(from) * METRES, r: HOW[one.look], ...where(one.at) })),
  };
};
