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

// A plate bent round z: `r` its inner side, from the angle `a0` to `a1`, with edges that are cut off.
const arc = (r, thick, a0, a1, z0, z1, edge = 0.008) => { const shape = new THREE.Shape(); shape.absarc(0, 0, r + thick - edge, a0, a1, false); shape.absarc(0, 0, Math.max(0.005, r + edge), a1, a0, true); shape.closePath(); return new THREE.ExtrudeGeometry(shape, { depth: z1 - z0 - edge * 2, curveSegments: 26, bevelEnabled: edge > 0, bevelSize: edge, bevelThickness: edge, bevelSegments: 1 }).translate(0, 0, z0 + edge); };
// Paint that is burnt or chipped off: thin ragged spots on what `where` says, black in the middle of bare metal.
const burnt = (the, dice, many, where) => { for (let n = 0; n < many; n += 1) { const { at, out } = where(), wide = 0.05 + 0.13 * dice() ** 2, turn = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), V(...out).normalize()); [[1.45, "steel", 0.002], [1, "burnt", 0.004]].forEach(([more, plate, high]) => { const k = 9 + Math.floor(dice() * 4), ragged = new THREE.Shape(Array.from({ length: k }, (_, i) => { const a = (i / k) * Math.PI * 2, r = wide * more * (0.55 + 0.6 * dice()); return new THREE.Vector2(Math.cos(a) * r * 0.7, Math.sin(a) * r * 1.3); })); the.add(new THREE.ShapeGeometry(ragged).applyQuaternion(turn).translate(at[0] + out[0] * high, at[1] + out[1] * high, at[2] + out[2] * high), plate); }); } };

// Each about two lengths of a small ship long, as a large freight container is.
export const CRATES = Object.freeze({
  // Freight: ribbed walls in the colour of what is in it, a steel frame with corner blocks, doors with their bars, a tank for the cold, and a mast with its lamp.
  crate: { make: (the) => {
    const dice = sameDice(17), W = 0.42, H = 0.45, L = 1.02; the.add(box(0, 0, 0, W * 2 - 0.07, H * 2 - 0.07, L * 2 - 0.08), "side");
    const ribs = []; for (let n = 0; n < 15; n += 1) { const z = -L + 0.16 + n * ((L * 2 - 0.32) / 14); for (const s of [1, -1]) ribs.push({ at: [s * (W - 0.03), 0, z], size: [0.035, H * 2 - 0.16, 0.062] }); ribs.push({ at: [0, H - 0.03, z], size: [W * 2 - 0.16, 0.03, 0.062] }); if (n % 2) ribs.push({ at: [0, -H + 0.03, z], size: [W * 2 - 0.16, 0.035, 0.1] }); } the.blocks(ribs, "side");
    const frame = []; for (const [x, y] of four(W, H)) frame.push({ at: [x * 0.97, y * 0.97, 0], size: [0.075, 0.075, L * 2] }); for (const z of [L, -L]) { for (const s of [1, -1]) { frame.push({ at: [s * W * 0.97, 0, z], size: [0.08, H * 2, 0.08] }); frame.push({ at: [0, s * H * 0.97, z], size: [W * 2, 0.08, 0.08] }); } for (const [x, y] of four(W, H)) frame.push({ at: [x, y, z], size: [0.13, 0.13, 0.15] }); } the.blocks(frame, "steel");
    the.blocks([-0.25, -0.1, 0.1, 0.25].map((x) => ({ at: [x, 0, L + 0.02], size: [0.022, H * 1.75, 0.03] })), "pale"); the.blocks([-0.25, -0.1, 0.1, 0.25].map((x) => ({ at: [x + 0.03, -0.06, L + 0.035], size: [0.085, 0.03, 0.03] })), "dark"); the.blocks([{ at: [0, 0, L], size: [0.014, H * 1.8, 0.05] }], "dark");
    the.blocks([-0.18, 0.18].map((x) => ({ at: [x, 0.1, -L - 0.03], size: [0.27, 0.42, 0.07] })), "dark2"); the.add(tube(0, -0.24, -L - 0.12, -L + 0.02, 0.12, 0.12, 14), "steel"); the.blocks([{ at: [W + 0.005, 0.2, -0.52], size: [0.02, 0.2, 0.36] }, { at: [-W - 0.005, 0.2, 0.5], size: [0.02, 0.2, 0.36] }], "pale");
    the.add(box(0.26, H + 0.05, -0.78, 0.17, 0.09, 0.2), "dark2"); the.beams([{ at: [0.26, H + 0.08, -0.78], to: [0.26, H + 0.27, -0.78], thick: 0.022 }], "steel"); the.lamp(0.26, H + 0.31, -0.78, 0.16, WHITE); burnt(the, dice, 14, () => { const k = Math.floor(dice() * 3), z = (dice() - 0.5) * 1.7; return k < 2 ? { at: [(k ? 1 : -1) * (W - 0.011), (dice() - 0.5) * 0.7, z], out: [k ? 1 : -1, 0, 0] } : { at: [(dice() - 0.5) * 0.6, H - 0.013, z], out: [0, 1, 0] }; }); torn(the, -0.3, H, 0.8, dice); torn(the, 0.34, -H, 0.5, dice);
  } },
  // A strongbox: thick cut plates, bands round it, bolts, and a round door with its wheel.
  strongbox: { make: (the) => {
    the.add(hullOf([{ z: -0.52, w: 0.34, top: 0.28, flat: 0.72, side: 0.14 }, { z: -0.44, w: 0.42, top: 0.35, flat: 0.74, side: 0.19 }, { z: 0.44, w: 0.42, top: 0.35, flat: 0.74, side: 0.19 }, { z: 0.52, w: 0.34, top: 0.28, flat: 0.72, side: 0.14 }]), "dark2");
    for (const z of [-0.29, 0.29]) the.add(hullOf([{ z: z - 0.055, w: 0.455, top: 0.385, flat: 0.74, side: 0.21 }, { z: z + 0.055, w: 0.455, top: 0.385, flat: 0.74, side: 0.21 }]), "side"); the.add(tube(0, 0, 0.48, 0.6, 0.25, 0.23, 28), "steel"); the.add(tube(0, 0, 0.6, 0.63, 0.17, 0.16, 28), "dark"); the.add(tube(0, 0, 0.6, 0.71, 0.035, 0.035, 10), "pale");
    the.beams([0, 1, 2].map((n) => { const a = (n * Math.PI) / 3 + 0.3; return { at: [Math.cos(a) * 0.15, Math.sin(a) * 0.15, 0.69], to: [-Math.cos(a) * 0.15, -Math.sin(a) * 0.15, 0.69], thick: 0.026 }; }), "pale"); the.blocks(Array.from({ length: 10 }, (_, n) => { const a = (n * Math.PI) / 5; return { at: [Math.cos(a) * 0.21, Math.sin(a) * 0.21, 0.61], size: [0.032, 0.032, 0.03] }; }), "pale");
    the.blocks(four(0.36, 0.3).flatMap(([x, y]) => [0.42, -0.42].map((z) => ({ at: [x, y, z], turn: [0, 0, Math.PI / 4], size: [0.12, 0.12, 0.14] }))), "steel"); the.add(box(0, 0.4, -0.1, 0.12, 0.05, 0.16), "dark"); the.lamp(0, 0.47, -0.1, 0.14, WARN);
  } },
  // A gun in the cradle it is shipped in: a half round shell with its ribs, bolts all along its rim, two clamps over the barrel, and a stripe down each side in the colour of its grade.
  gunrack: { make: (the) => {
    const dice = sameDice(29), R = 0.42, L = 1.16, low = Math.PI * 0.97, high = Math.PI * 2.03; the.add(arc(R, 0.045, low, high, -L, L), "hull"); for (const z of [-1.1, -0.66, -0.22, 0.22, 0.66, 1.1]) the.add(arc(R + 0.045, 0.055, low, high, z - 0.045, z + 0.045), "steel"); for (const z of [-L, L]) the.add(arc(0.01, R + 0.03, low, high, z - 0.03, z + 0.03), "dark2");
    for (const s of [1, -1]) { the.add(box(s * (R + 0.01), 0.05, 0, 0.13, 0.05, L * 2 + 0.06), "steel"); the.add(tube(s * (R + 0.085), 0.03, -L * 0.96, L * 0.96, 0.022, 0.022, 10), "side"); the.add(arc(R + 0.047, 0.012, s > 0 ? Math.PI * 1.8 : Math.PI * 1.12, s > 0 ? Math.PI * 1.88 : Math.PI * 1.2, -L * 0.93, L * 0.93), "side"); for (let n = 0; n < 17; n += 1) the.add(tube(0, 0, 0, 0.022, 0.02, 0.02, 6).rotateX(-Math.PI / 2).translate(s * (R + 0.01), 0.072, -L + 0.08 + n * 0.135), "pale"); }
    // The gun itself: breech, cooling ribs, coils, barrel, and the brake at its mouth.
    const turned = (rows, plate) => the.add(new THREE.LatheGeometry(rows.map(([r, z]) => new THREE.Vector2(r, z)), 28).rotateX(Math.PI / 2).translate(0, 0.05, 0), plate);
    turned([[0.001, 1.02], [0.09, 1.02], [0.13, 0.98], [0.15, 0.93], [0.23, 0.88], [0.25, 0.83], [0.25, 0.36], [0.235, 0.31], [0.17, 0.25], [0.13, 0.16], [0.13, 0.02]].reverse(), "pale"); for (let z = 0.4; z < 0.8; z += 0.062) turned([[0.24, z], [0.275, z + 0.004], [0.275, z + 0.024], [0.24, z + 0.028]], "dark"); turned([[0.105, 0.08], [0.085, -0.5], [0.066, -1.02], [0.066, -1.08]].reverse(), "steel"); for (let z = -0.86; z < 0.02; z += 0.125) turned([[0.06, z], [0.118, z + 0.006], [0.13, z + 0.02], [0.13, z + 0.052], [0.118, z + 0.066], [0.06, z + 0.072]], z < -0.4 ? "dark2" : "ochre"); turned([[0.05, -1.12], [0.105, -1.11], [0.112, -1.09], [0.112, -0.96], [0.1, -0.94], [0.06, -0.93]], "dark");
    for (const s of [1, -1]) { the.add(tube(s * 0.2, 0.2, 0.3, 0.92, 0.035, 0.035, 12), "steel"); the.add(tube(s * 0.13, -0.09, -0.5, 0.4, 0.022, 0.022, 8), "dark"); } for (const z of [-0.36, 0.6]) { the.add(arc(z > 0 ? 0.29 : 0.155, 0.035, -0.1, Math.PI + 0.1, z - 0.045, z + 0.045).translate(0, 0.05, 0), "side"); for (const s of [1, -1]) the.add(box(s * (z > 0 ? 0.35 : 0.27), 0.06, z, z > 0 ? 0.1 : 0.25, 0.04, 0.1), "steel"); }
    burnt(the, dice, 9, () => { const a = low + 0.3 + dice() * 2.5; return { at: [Math.cos(a) * (R + 0.048), Math.sin(a) * (R + 0.048), (dice() - 0.5) * 2], out: [Math.cos(a), Math.sin(a), 0] }; }); the.add(tube(R + 0.01, 0.12, -L + 0.1, -L + 0.22, 0.05, 0.05, 12), "dark2"); the.lamp(R + 0.01, 0.24, -L + 0.16, 0.13, WHITE); torn(the, -R, 0.06, 0.95, dice);
  } },
  // Armor: four thick curved plates, one in the other, on a skid between two rounded frames, with straps over them. The outermost has kept its paint, but for where it was hit.
  plates: { make: (the) => {
    const dice = sameDice(41), R = 0.86, half = 0.8, from = Math.PI / 2 - half, to = Math.PI / 2 + half, sinks = 0.55, L = 0.86, at = (n) => -0.08 + n * 0.145 - sinks;
    for (let n = 0; n < 4; n += 1) { const y = at(n), z = (n % 2 ? 1 : -1) * 0.025; the.add(arc(R, 0.075, from, to, -L + z, L + z, 0.02).translate(0, y, 0), ["steel", "hull", "pale", "hull"][n]); for (const a of [from + 0.12, to - 0.12]) for (let k = 0; k < 6; k += 1) the.add(tube(0, 0, -0.012, 0.016, 0.026, 0.03, 8).rotateX(-Math.PI / 2).rotateZ(a - Math.PI / 2).translate(Math.cos(a) * (R + 0.082), Math.sin(a) * (R + 0.082) + y, -L + 0.14 + k * 0.29 + z), "dark"); for (const a of [from + 0.3, to - 0.3]) for (const q of [-0.5, 0.5]) if (n) the.blocks([{ at: [Math.cos(a) * (R - 0.03), Math.sin(a) * (R - 0.03) + y, q], turn: [0, 0, a - Math.PI / 2], size: [0.11, 0.06, 0.16] }], "burnt"); }
    const top = at(3); the.add(arc(R + 0.078, 0.007, Math.PI / 2 - 0.4, Math.PI / 2 - 0.27, -L + 0.04, L - 0.04, 0).translate(0, top, 0), "side"); the.add(arc(R + 0.078, 0.007, Math.PI / 2 + 0.27, Math.PI / 2 + 0.4, -L + 0.04, L - 0.04, 0).translate(0, top, 0), "side"); for (const z of [-0.42, 0.42]) { the.add(arc(R + 0.084, 0.018, from - 0.03, to + 0.03, z - 0.05, z + 0.05, 0).translate(0, top, 0), "ochre"); the.blocks([{ at: [0.2, top + R + 0.09, z], turn: [0, 0, -0.22], size: [0.14, 0.05, 0.13] }], "steel"); }
    for (const z of [-L - 0.07, L + 0.07]) { the.add(arc(R + 0.1, 0.07, from - 0.05, to + 0.05, z - 0.04, z + 0.04).translate(0, top, 0), "steel"); the.add(tube(0, 0, -0.77, 0.77, 0.045, 0.045, 14).rotateY(Math.PI / 2).translate(0, -0.2, z), "steel"); for (const s of [1, -1]) the.add(tube(0, 0, 0, 0.68, 0.042, 0.042, 14).rotateX(-Math.PI / 2).translate(s * 0.73, -0.2, z), "steel"); }
    for (const s of [1, -1]) { the.add(tube(s * 0.5, -0.24, -L - 0.2, L + 0.2, 0.055, 0.055, 16), "dark2"); the.add(new THREE.SphereGeometry(0.055, 14, 10).translate(s * 0.5, -0.24, -L - 0.2), "dark2"); the.add(new THREE.SphereGeometry(0.055, 14, 10).translate(s * 0.5, -0.24, L + 0.2), "dark2"); }
    burnt(the, dice, 16, () => { const a = from + 0.15 + dice() * (half * 2 - 0.3); return { at: [Math.cos(a) * (R + 0.08), Math.sin(a) * (R + 0.08) + top, (dice() - 0.5) * 1.5], out: [Math.cos(a), Math.sin(a), 0] }; }); the.add(tube(0, 0, 0, 0.1, 0.05, 0.045, 12).rotateX(-Math.PI / 2).translate(0, top + R + 0.17, -L - 0.07), "dark2"); the.lamp(0, top + R + 0.33, -L - 0.07, 0.13, WHITE); torn(the, 0.6, 0.3, 0.9, dice);
  } },
});
const HOW = Object.freeze({ crate: 1.05, strongbox: 0.62, gunrack: 1.3, plates: 0.9 });
// What a container is painted in, by what is in it, and the light of one that has no grade.
const PAINT = Object.freeze({ scrap: [0.2, 0.13, 0.08], parts: [0.36, 0.19, 0.04], medicine: [0.46, 0.47, 0.45], electronics: [0.05, 0.15, 0.26], luxuries: [0.27, 0.05, 0.045], curio: [0.05, 0.18, 0.17], helium3: [0.42, 0.34, 0.1] }), ORE = [0.22, 0.2, 0.18], BOX = [0.42, 0.28, 0.07];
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
    /** A moment of it. `you`: his ship ({ at, way }, and for a large one `pulls`, `aboard`: from how far it draws them to it, and how near is aboard), or null while he can take nothing. */
    step: (dt, you) => {
      rows = rows.filter((one) => {
        // (It slows down to a drift, and never quite stands.)
        one.age += dt; const quick = one.way.length(); if (quick > 0.5) one.way.multiplyScalar(1 - Math.min(0.9, 0.55 * dt)); if (one.age < 0.9 || !you) { one.at.addScaledVector(one.way, dt); one.turn.premultiply(turn.setFromAxisAngle(one.axis, one.spin * dt)); one.pull = 0; return true; }
        const far = to.copy(you.at).sub(one.at).length(); let there = false; if (one.waits && far > (you.pulls || 0) + AGAIN) one.waits = false; if (far < (you.pulls || PULLS) && !one.waits) { one.pull = Math.min(1, (one.pull || 0) + dt * 1.6); const comes = dt * one.pull * (16 + Math.max(0, (you.pulls || PULLS) - far) * 1.4); there = comes >= far; one.at.addScaledVector(you.way, dt * one.pull * 0.9).addScaledVector(to.normalize(), Math.min(far, comes)); } else { one.pull = 0; one.at.addScaledVector(one.way, dt); }
        one.turn.premultiply(turn.setFromAxisAngle(one.axis, one.spin * dt * (1 + 5 * one.pull))); if (one.waits || (!there && one.at.distanceTo(you.at) > (you.aboard || ABOARD))) return true; // (`there`: with few pictures a second and a quick ship it would hang beside him for ever, as far off as he flies in one of them.)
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
        const kind = hulls.kinds.get(one.look), far = one.at.distanceTo(eye), hot = Math.max(0, 1 - one.age / 3.5); m.compose(one.at, one.turn, one1); hulls.put(one.look, m, { close: far < 90, seed: one.seed, hurt: 0.3 + 0.3 * hot, mark: one.paint });
        // (Its lamp beats twice and rests, each to its own time; from far off it is all one sees of it.)
        const beat = (seconds * 0.62 + one.seed) % 1, on = beat < 0.09 || (beat > 0.17 && beat < 0.26) ? 1 : 0.1; for (const it of kind.lamps) { spot.copy(it.at).applyMatrix4(m); sparks.show(spot, Math.max(0.5, far * 0.009) * (0.6 + 0.75 * on), one.tint.map((v) => v * (0.5 + 1.6 * on))); sparks.show(spot, 0.1, WHITE); }
        if (one.look === "gunrack" || one.look === "plates") sparks.show(one.at, HOW[one.look] * 2.6, one.tint.map((v) => v * 0.16)); if (hot > 0) sparks.show(one.at, HOW[one.look] * 2.4, [0.8 * hot, 0.3 * hot, 0.08 * hot]); if (one.pull > 0) sparks.show(one.at, HOW[one.look] * 2, one.tint.map((v) => v * 0.3 * one.pull));
      }
    },
    /** For what is written over the picture: `where(at)` gives where a place is on it (scene.js onPicture); `from`: his ship. */
    told: (where, from) => rows.filter(({ age }) => age > 0.6).map((one) => ({ id: one.id, said: lootSaid(one.thing), what: one.thing.kind, tint: tintOf(one.thing), waits: one.waits, far: one.at.distanceTo(from) * METRES, r: HOW[one.look], ...where(one.at) })),
  };
};
