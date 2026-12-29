/*! Open Historia — how the animals of the sea move © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The ray swims on two broad wings. The glow crab goes sideways, as crabs do, and holds its claws before it. The hermit crab walks forward and pulls its house along. The slug creeps, or swims by throwing its body from side to side.
// All in the animal's own measure; it looks along +z, its left is +x. gait.js sets their feet down; the rest of them is here.
import { Quaternion, Vector3 } from "three";

const X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), Z = new Vector3(0, 0, 1), ease = (t) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); };
/** As GAITS of gait.js. `aside`: it goes to its left (or, slower than 0, to its right), not ahead. */
export const SEA_GAITS = Object.freeze({
  ray: { beat: {}, stands: 0.6, step: 1, lift: 0, bob: 0 }, slug: { beat: {}, stands: 0.6, step: 1, lift: 0, bob: 0 },
  glowcrab: { beat: { L1: 0, R2: 0.05, R1: 0.5, L2: 0.55 }, stands: 0.62, step: 0.2, lift: 0.08, bob: 0.008, aside: true },
  hermit: { beat: { L1: 0, R2: 0.12, R1: 0.5, L2: 0.62 }, stands: 0.66, step: 0.16, lift: 0.07, bob: 0.01 },
});

/** What they do besides their feet: { does: { kind(m, s, how) } }. `it`: as desert.js desertMoves. `how.flown`: where in its beat it is, `how.flaps`: how hard it beats, 0 (it glides) to 1 (the ray, and the slug as it swims). */
export const seaMoves = ({ root, turn, wave }) => {
  const q = new Quaternion(), sides = [["L", 1], ["R", -1]];
  return { does: {
    ray(m, s, { flown = 0, flaps = 1, looks = 0 }) {
      const beat = 0.14 + 0.86 * flaps; root.position.y -= 0.035 * beat * Math.sin(flown - 0.5); root.quaternion.multiply(q.setFromAxisAngle(X, 0.05 * beat * Math.cos(flown)));
      // (In its file the wings stand up. A beat runs out along them, so that the tips come last.)
      for (const [side, k] of sides) { [[-0.1, 0.20, 0], [-0.2, 0.30, 0.75], [-0.22, 0.38, 1.5]].forEach(([held, wide, late], n) => turn(`wing${side}${n + 1}`, Z, k * (held + wide * beat * Math.sin(flown - late)), X, -0.10 * beat * Math.cos(flown - late) * (n + 1) * 0.6)); turn(`lobe${side}`, X, 0.12 * wave(0.9, k), Y, k * 0.10 * wave(0.7, k)); turn(`horn${side}`, X, -0.05 + 0.05 * wave(0.8, k), Z, k * 0.05 * wave(0.6)); turn(`fin${side}`, Z, k * 0.18 * wave(1.1, k * 0.4)); }
      turn("tail1", X, 0.10 + 0.08 * beat * Math.sin(flown - 1.2), Y, 0.08 * wave(0.5) - looks * 0.2); turn("tail2", X, 0.12 + 0.12 * beat * Math.sin(flown - 1.9), Y, 0.12 * wave(0.5, -0.8) - looks * 0.2); turn("fan", X, 0.25 + 0.22 * beat * Math.sin(flown - 2.6), Y, 0.12 * wave(0.5, -1.6));
    },
    // (Standing, it picks at the ground with one claw after the other and brings it to its mouth.)
    glowcrab(m, s, how) {
      const still = 1 - m; root.quaternion.multiply(q.setFromAxisAngle(Z, 0.02 * Math.sin(s * 2) * m)).multiply(q.setFromAxisAngle(X, 0.012 * wave(0.9)));
      for (const [side, k] of sides) { const eats = still * ease(1.7 * wave(0.45, k > 0 ? 0 : Math.PI) - 0.4), bites = Math.max(0, wave(1.5, k)) ** 2; turn(`arm${side}`, X, -0.10 * m - 0.16 * eats + 0.04 * wave(0.8, k), Y, -k * 0.10 * eats + (how.looks || 0) * 0.08); turn(`palm${side}`, X, -0.12 * eats + 0.05 * wave(0.8, k + 0.7), Y, -k * 0.20 * eats); turn(`pin${side}`, X, -(0.05 + 0.26 * bites * (0.35 + 0.65 * eats))); }
    },
    // (Its house rocks behind it, and every now and then it stops and feels about.)
    hermit(m, s, how) {
      const looks = how.looks || 0; root.quaternion.multiply(q.setFromAxisAngle(Z, 0.022 * Math.sin(s) * m)); turn("house", X, 0.028 * Math.sin(s * 2 - 0.8) * m + 0.006 * wave(0.7), Z, -0.05 * Math.sin(s - 0.5) * m); turn("head", X, 0.03 * wave(0.9), Y, looks * 0.2 + 0.08 * wave(0.4));
      for (const [side, k] of sides) { const picks = (1 - m) * ease(1.6 * wave(0.5, k > 0 ? 0 : Math.PI) - 0.4), swing = Math.sin(s + (k > 0 ? 0 : Math.PI)) * m; turn(`arm${side}`, X, -0.14 * m - 0.10 * swing - 0.22 * picks, Y, -k * 0.10 * picks); turn(`palm${side}`, X, -0.05 * m + 0.35 * picks + 0.04 * wave(0.9, k), Y, -k * 0.25 * picks); turn(`eye${side}`, X, 0.14 * wave(0.6, k * 1.7), Z, k * 0.12 * wave(0.8, k)); turn(`feel${side}`, X, 0.16 * wave(1.6, k * 2), Y, k * 0.18 * wave(1.1, k)); }
    },
    slug(m, s, { flown = 0, flaps = 0 }) {
      const creeps = 0.10 * (1 - flaps), bend = (late) => creeps * wave(0.55, late) + 0.42 * flaps * Math.sin(flown + late); root.quaternion.multiply(q.setFromAxisAngle(Y, -0.5 * bend(0.4))); root.position.x += 0.05 * flaps * Math.sin(flown);
      ["fore1", "fore2", "head"].forEach((name, n) => turn(name, Y, bend(0.5 + n * 0.5), X, (n === 2 ? 0.05 : 0.02) * wave(0.8, n))); ["back1", "back2", "back3"].forEach((name, n) => turn(name, Y, -bend(-0.3 - n * 0.6) * (1 + n * 0.15), X, 0.015 * wave(1.2, -n)));
      for (const [side, k] of sides) { turn(`feel${side}1`, Y, k * 0.12 * wave(0.9, k), X, 0.10 * wave(0.7, k * 2)); turn(`feel${side}2`, Y, k * 0.2 * wave(0.9, k - 0.8), X, 0.16 * wave(0.7, k * 2 - 0.8)); }
    },
  }, ends: {} };
};
