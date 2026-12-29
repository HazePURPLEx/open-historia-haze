/*! Open Historia — how the two animals of the desert move © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The reaper: six legs, and two scythes it carries before it. The dragon: it walks on the hands of its wings and on its hind legs, and flies. gait.js sets their feet down; the rest of them is here.
// All in the animal's own measure; it looks along +z, its left is +x.
import { Matrix4, Quaternion, Vector3 } from "three";

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z), X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1), ease = (t) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); };
/** As GAITS of gait.js. `near`: what else comes down to the ground, and `sole`: where a foot rests on it, if not on its toes (gait.js soles). `under`: how much farther ahead a foot is set down than where it stands in the file, where one leg stands forward and one back. */
export const DESERT_GAITS = Object.freeze({
  reaper: { beat: { L1: 0, R2: 0.05, L3: 0.1, R1: 0.5, L2: 0.55, R3: 0.6 }, stands: 0.6, step: 0.24, lift: 0.09, bob: 0.008, down: { R2: 0.008, L3: 0.022, R1: 0.004, L2: 0.011, R3: 0.025 }, near: ["tipL", "tipR"] },
  dragon: { beat: { L2: 0, L1: 0.24, R2: 0.5, R1: 0.74 }, stands: 0.68, step: 0.26, lift: 0.09, bob: 0.012, under: { L2: -0.11, R2: 0.11 }, sole: { L1: V(1, 1, 0.5), R1: V(1, 1, 0.5) } },
});

// Which way each bone of an open wing points (of the left one), and how far behind the arm's its beat comes, how wide it swings, and how much it is held up.
const OPEN = Object.freeze({ "1a": [V(1, 0, 0.1), 0, 0.42, 0.14], "1b": [V(1, 0, 0.22), 0.45, 0.5, 0.08], spur: [V(-0.15, 0, -1), 0.2, 0.42, 0.1], finger: [V(0.3, 0, -1), 0.9, 0.5, 0.05], vane1: [V(1, 0, -0.42), 0.9, 0.56, 0.06], vane2: [V(0.78, 0, -0.8), 1.4, 0.66, 0.08] });
const nameOf = (part, side) => (part.length === 2 ? `${side}${part}` : part.startsWith("vane") ? `vane${side}${part[4]}` : `${part}${side}`);
// How a bone is turned that points along `way`, with its back to `back`.
const turned = (way, back) => { const f = way.clone().normalize(), u = back.clone().addScaledVector(f, -back.dot(f)).normalize(); return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(V().crossVectors(u, f), u, f)); };

/** What they do besides their feet: { does: { kind(m, s, how) }, ends: the same, once their feet are set }. `it`: what gait.js has of the animal: { by, rest, root, turn, wave }. */
export const desertMoves = ({ by, rest, root, turn, wave }) => {
  const q = new Quaternion(), wings = by.vaneL1 ? ["L", "R"].map((side) => { const k = side === "L" ? 1 : -1, parts = Object.entries(OPEN).map(([part, [way, late, wide, held]]) => { const name = nameOf(part, side), { at, to, on } = rest[name]; return { name, on, late, wide, held, way: V(way.x * k, way.y, way.z), was: turned(to.clone().sub(at), part === "1a" ? Y : V(k, 0, 0)).invert(), is: new Quaternion() }; }); return { k, side, parts, of: Object.fromEntries(parts.map((part) => [part.name, part.is])) }; }) : [];
  // The tail lies round to one side in the file: this lays it out behind.
  const straight = [-0.11, -0.24, -0.36, -0.36];
  return {
    does: {
      // (Standing, it lowers one scythe after the other and draws it past its jaws, as insects clean their legs. Going, it holds both of them clear of the ground.)
      reaper(m, s, how) {
        const still = 1 - m, looks = how.looks || 0; root.quaternion.multiply(q.setFromAxisAngle(Z, 0.018 * Math.sin(s) * m)).multiply(q.setFromAxisAngle(Y, 0.03 * Math.sin(s) * m)); turn("tail1", X, 0.03 * wave(0.9) + 0.025 * Math.sin(s * 2) * m, Y, -0.05 * Math.sin(s) * m); turn("tail2", X, 0.05 * wave(0.9, -0.7), Y, -0.07 * Math.sin(s - 0.7) * m);
        for (const [side, k] of [["L", 1], ["R", -1]]) {
          const cleans = still * ease(1.6 * wave(0.42, k > 0 ? 0 : Math.PI) - 0.5), swing = Math.sin(s + (k > 0 ? 0 : Math.PI)) * m;
          turn(`arm${side}`, X, -0.2 - 0.1 * m + 0.07 * swing + 0.03 * wave(0.7, k) + 0.1 * cleans, Y, -k * 0.42 * cleans + looks * 0.12); turn(`scythe${side}`, X, -0.06 + 0.05 * wave(0.7, k + 0.8) + cleans * (0.5 + 0.12 * wave(3.2)), Y, -k * 0.16 * cleans); turn(`tip${side}`, X, 0.12 * cleans + 0.05 * wave(1.1, k));
          const bites = Math.max(0, wave(1.3, 1)) ** 3; turn(`fang${side}`, X, -0.22 * bites * still - 0.05 * wave(2.1, k), Z, k * 0.08 * bites); turn(`palp${side}`, X, 0.16 * wave(1.7, k * 1.3), Y, k * 0.12 * wave(1.2, k)); turn(`pinch${side}`, X, 0.22 * wave(2.0, k * 1.3 - 0.8));
        }
      },
      dragon(m, s, { looks = 0, aloft = 0, flown = 0, flaps = 0, dives = 0, ground: under = null }) {
        // (Its hind legs are nearly straight: where the ground lies lower under them, all of it comes down with them.)
        if (under && aloft < 1) root.position.y += (1 - aloft) * Math.min(0, ...["L2", "R2"].map((leg) => under(rest[`${leg}c`].to.x, rest[`${leg}c`].to.z + DESERT_GAITS.dragon.under[leg])));
        const ground = 1 - aloft, sway = Math.sin(s) * m * ground, still = (1 - m) * ground, yawns = still * ease(3 * wave(0.23, 1) - 2);
        root.position.y += aloft * -0.07 * flaps * Math.sin(flown - 0.6); root.quaternion.multiply(q.setFromAxisAngle(Y, 0.05 * sway)).multiply(q.setFromAxisAngle(X, aloft * (-0.05 + 0.04 * flaps * Math.sin(flown) + 0.45 * dives) - 0.02 * yawns));
        const about = still * (0.24 * wave(0.31) + 0.12 * wave(0.83, 2)), up = ground * (0.05 + 0.1 * still * (0.5 + 0.5 * wave(0.27, 1)));
        turn("neck1", X, -up - 0.03 * aloft + 0.03 * Math.sin(s * 2) * m * ground, Y, -0.07 * sway + 0.5 * about + looks * 0.2); turn("neck2", X, -0.4 * up + 0.06 * aloft + 0.02 * wave(0.9) - 0.12 * yawns, Y, -0.03 * sway + 0.7 * about + looks * 0.25); turn("head", X, 1.3 * up + 0.04 * aloft + 0.03 * wave(0.7, 1) - 0.1 * yawns - 0.35 * dives, Y, 0.8 * about + looks * 0.25 + 0.05 * wave(0.5) * aloft);
        turn("jaw", X, -0.3 + 0.045 * (0.5 + 0.5 * wave(1.6)) + 0.42 * yawns + 0.16 * dives);
        for (const [n, back] of straight.entries()) turn(`tail${n + 1}`, Y, back * (0.55 + 0.45 * Math.max(m, aloft)) - (0.05 + 0.03 * n) * sway + 0.05 * wave(0.6, -n * 0.8) * (1 + n * 0.4), X, aloft * (n < 2 ? 0.2 : 0.04) + 0.05 * aloft * Math.sin(flown - 1 - n * 0.7) * flaps + 0.02 * wave(0.8, -n));
        for (const { k, side } of wings) { turn(`spur${side}`, X, 0.04 * wave(1.2, k)); turn(`finger${side}`, X, 0.03 * wave(0.9, k) + 0.05 * sway * k); turn(`vane${side}1`, X, 0.03 * wave(0.9, k + 0.6) + 0.06 * sway * k); turn(`vane${side}2`, X, 0.04 * wave(0.9, k + 1.2)); }
      },
    },
    ends: {
      // Off the ground its wings open, beat by `flown` as hard as `flaps` says (0: it glides), and its legs trail behind. `aloft`: 0 stands, 1 flies, and between the two it takes off or comes down.
      dragon(m, s, { aloft = 0, flown = 0, flaps = 0, dives = 0 }) {
        if (aloft <= 0) return; const much = ease(aloft), rises = Math.max(0, Math.cos(flown)) * flaps;
        for (const { k, side, parts, of } of wings) {
          for (const part of parts) {
            const { name, on, late, wide, held, way, was, is } = part, beat = held + wide * (0.12 + 0.88 * flaps) * (flaps ? Math.sin(flown - late) : 0) + 0.02 * wave(1.1, late) + 0.12 * dives, back = name.startsWith("spur") || name.startsWith("finger") ? 0.1 : 0.34;
            // (On its way up the wing draws in a little, and diving far more.)
            q.setFromAxisAngle(Y, k * back * (0.55 * rises + 1.6 * dives)); const to = way.clone().applyQuaternion(q), over = V(0, 1, 0); q.setFromAxisAngle(Z, k * beat); is.copy(turned(to.applyQuaternion(q), over.applyQuaternion(q))).multiply(was); by[name].quaternion.slerp(q.copy(of[on] || q.identity()).invert().multiply(is), much);
          }
          by[`${side}1c`].quaternion.slerp(q.setFromAxisAngle(X, 0.5), much);
          for (const [part, a] of [["2a", 1.1], ["2b", -0.65], ["2c", 1.2]]) by[`${side}${part}`].quaternion.slerp(q.setFromAxisAngle(X, a - (part === "2a" ? 0.9 : 0.5) * dives + 0.05 * wave(1.3, k)), much);
        }
      },
    },
  };
};
