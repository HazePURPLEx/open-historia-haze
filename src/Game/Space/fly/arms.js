/*! Open Historia — the superweapons that stand by a world, seen from a ship © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For scene.js. The owner, 28 December 2026: "when you see them in space 3d they should be massive weapons that look intimidating". Each is as long beside his ship as it really is
// (runtime/space/shipSizes.js), hangs over the world straight ahead as he comes to it, and stops a ship that flies into it. A Long Winter is as wide as its world, and lies before the star.
import * as THREE from "three";
import { METRES, SHIP_METRES } from "../../../runtime/space/shipSizes.js";
import { createComets } from "../weapons/look/comets.js";
import { createDark } from "../weapons/look/dark.js";
import { createFlare } from "../weapons/look/flare.js";
import { bowAt } from "../weapons/look/flareBody.js";
import { createLegion } from "../weapons/look/legion.js";
import { createRookery } from "../weapons/look/rookery.js";
import { createSatellite, LONG } from "../weapons/look/satellite.js";
import { createSeed } from "../weapons/look/seed.js";
import { createShade } from "../weapons/look/shade.js";
import { createStone } from "../weapons/look/stone.js";
import { createThief } from "../weapons/look/thief.js";
import { createGrasp } from "../weapons/look/grasp.js";
import { createHush } from "../weapons/look/hush.js";
import { createKnell } from "../weapons/look/knell.js";
import { createMaw } from "../weapons/look/maw.js";
import { createScythe } from "../weapons/look/scythe.js";
import { createStorm } from "../weapons/look/storm.js";
import { BODIES } from "../weapons/bodies.js";
import { VEIL } from "../weapons/onMap.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (v, low = 0, high = 1) => Math.max(low, Math.min(high, v)), TINT = [1, 0.95, 0.86], HIGHER = -0.17, MOST = 4, NONE = V(), STILL = new THREE.Quaternion(), FRONT = V(0, 0, 1), REACH = 14000;
// How high over a world the bow of a Sunderer hangs, in the world's own size (blast.js fires it from there).
export const bowOver = (r) => Math.min(1.5, 1 + 150 / r);
// A bar's worth of room between two points of it, or a ring's: what a ship can't fly through, in its own lengths. [from, to, half as wide at the middle, at the ends] or [how far out, how thick].
const BAR = (from, to, mid, ends = mid) => ({ from: V(...from), to: V(...to), mid, ends }), RING = (out, thick, y = 0) => ({ out, thick, y });
// `bare`: where no asteroid may float, in its own lengths: `out` round its z, from `from` to `to`. For the Listening Dark that is its dish and a good way before it, or a rock would still seem to hang in it.
// `long`: from its first point to its last, in its own lengths. `middle`: where the middle of it is. `low`: how far under that it reaches.
const LOOKS = {
  sunderer: { make: createSatellite, long: LONG, middle: 4.05, low: 2.15, room: [BAR(...BODIES.sunderer.room)] },
  rookery: { make: createRookery, long: 3.6, low: 0.3, room: [BAR([-1.7, 0, 0], [1.7, 0, 0], 0.3, 0.12)] },
  legion: { make: createLegion, long: 3.1, low: 0.4, room: [BAR([-1.4, 0.16, 0], [1.4, 0.2, 0], 0.4, 0.3)] },
  comets: { make: createComets, long: 2.4, low: 0.8, room: [BAR([0.12, -0.08, 0.35], [-0.24, 0.17, 0.7], 0.5, 0.36), BAR([-0.72, 0.5, -0.5], [-0.9, 0.62, -0.32], 0.26, 0.18), BAR([0.86, 0.6, -0.9], [0.71, 0.7, -0.75], 0.22, 0.15)] },
  stone: { make: createStone, long: 2.6, low: 0.5, room: [BAR([-1.1, 0, 0], [0.1, 0, 0], 0.5, 0.36), BAR([0.1, 0, 0], [1.3, 0, 0], 0.4, 0.16)] },
  flare: { make: createFlare, long: 2.7, low: 0.8, room: Array.from({ length: 6 }, (_, n) => BAR(bowAt(n / 6), bowAt((n + 1) / 6), 0.22)) },
  dark: { make: createDark, long: 2.06, low: 1.03, room: Array.from({ length: 10 }, (_, n) => BAR([0, 0, -0.24], [Math.cos((n * Math.PI) / 5), Math.sin((n * Math.PI) / 5), 0.06], 0.2, 0.24)), bare: { from: -0.7, to: 3, out: 1.2 } },
  thief: { make: createThief, long: 2.1, low: 0.34, room: [RING(0.86, 0.17), BAR([0, -0.2, 0], [0, 0.45, 0], 0.27, 0.2)] },
  seed: { make: createSeed, long: 2, low: 1, room: [] },
  storm: { make: createStorm, long: 1.88, low: 0.84, room: [RING(0.61, 0.11, 0.36), BAR([0, 0.6, 0], [0, -0.8, 0], 0.2, 0.1), ...Array.from({ length: 9 }, (_, n) => { const a = ((n + 0.5) / 9) * Math.PI * 2, x = Math.cos(a), z = Math.sin(a); return BAR([x * 0.84, 0.24, z * 0.84], [x * 0.79, n % 2 ? -0.47 : -0.8, z * 0.79], 0.06, 0.05); })] },
  knell: { make: createKnell, long: 2.04, low: 1.02, room: [BAR([-0.22, 0.2, 0], [-0.22, -1, 0], 0.12, 0.09), BAR([0.22, 0.2, 0], [0.22, -1, 0], 0.12, 0.09), BAR([-0.24, 0.38, 0], [0.24, 0.38, 0], 0.14, 0.12), BAR([0, 0.4, 0], [0, 0.9, 0], 0.16, 0.08), BAR([-0.12, 0.48, 0], [-0.78, 0.86, 0], 0.08, 0.05), BAR([0.12, 0.48, 0], [0.78, 0.86, 0], 0.08, 0.05)] },
  maw: { make: createMaw, long: 1.88, low: 0.62, room: [[1, 0, 0.15], [0.35, -0.04, 0], [0.04, -0.15, 0.07], [-0.24, -0.37, 0.1], [-0.52, -0.48, 0], [-0.76, -0.3, -0.13], [-0.8, 0.02, -0.17], [-0.63, 0.3, -0.09], [-0.33, 0.43, 0.09], [0, 0.41, 0.2], [0.33, 0.33, 0.24], [0.63, 0.35, 0.15], [0.93, 0.48, 0]].slice(1).map((one, n, all) => (n ? BAR(all[n - 1], one, n < 6 ? 0.14 : 0.1) : BAR(one, [0.62, -0.04, 0], 0.15))) },
  scythe: { make: createScythe, long: 2.08, low: 0.42, room: [BAR([-1, 0.3, 0], [-0.3, -0.16, 0], 0.2, 0.14), ...Array.from({ length: 5 }, (_, n) => { const at = (a) => [Math.sin(a) * 0.84, 0.59 - Math.cos(a) * 0.84, 0]; return BAR(at(-0.4 + n * 0.32), at(-0.08 + n * 0.32), 0.14 - n * 0.018); })] },
  grasp: { make: createGrasp, long: 2.1, low: 1.02, room: [BAR([0, 0.4, 0], [0, 0.95, 0], 0.36, 0.2), ...Array.from({ length: 5 }, (_, n) => { const a = ((n + 0.14) / 5) * Math.PI * 2, x = Math.cos(a), z = Math.sin(a); return [BAR([x * 0.32, 0.4, z * 0.32], [x * 0.92, 0, z * 0.92], 0.13), BAR([x * 0.92, 0, z * 0.92], [x * 0.86, -0.75, z * 0.86], 0.12, 0.09)]; }).flat()] },
  hush: { make: createHush, long: 1.9, low: 0.68, room: [BAR([0, 0.5, 0], [0, 0.1, 0], 0.62, 0.55), BAR([0, 0.1, 0], [0, -0.66, 0], 0.3, 0.12)] },
  winter: { make: createShade, room: [] },
};
// (These only burn, or let anything fall, while they are at work.)
const AT_WORK = new Set(["legion", "stone", "flare", "scythe"]);
/** `rows`: [{ id, kind, name, aimed, works }], those at the world; `r`: how large that is; `begin`: { at, ahead }, where he comes to it, and which way he looks then; `sun`: the way to its star. */
export const createArms = (rows, { r, begin, sun = [1, 0, 0] }) => {
  const group = new THREE.Group(), here = V(...begin.at), high = here.length(), up = here.clone().normalize(), fore = V(...begin.ahead).addScaledVector(up, -V(...begin.ahead).dot(up)).normalize(), side = fore.clone().cross(up).normalize(), eye = V(), off = V(), own = V(), turned = new THREE.Quaternion();
  const taken = [], all = rows.filter(({ kind }) => kind in LOOKS).slice(0, MOST).map((row, n) => {
    const look = LOOKS[row.kind], work = look.make(row.kind === "winter" ? {} : { metres: SHIP_METRES[row.kind] / look.long, reach: 0 }); work.order(5 + n * 0.1); group.add(work.back);
    if (row.kind === "winter") { const out = V(...sun).normalize(), size = r * VEIL.size; return { ...row, ...look, work, size, out, at: out.clone().multiplyScalar(r * VEIL.high), middle: out.clone().multiplyScalar(r * VEIL.high), facing: new THREE.Quaternion(), shown: 1 }; }
    const size = SHIP_METRES[row.kind] / METRES / look.long, far = row.kind === "sunderer" ? r * bowOver(r) + (look.middle - 1.9) * size : r * bowOver(r) + look.low * size;
    // (So far round the world that he sees the middle of it straight ahead, over the edge of the world: HIGHER, the rise of that.)
    let least = 0, most = 1.5; if (begin.round) least = begin.round; else for (let k = 0; k < 30; k += 1) { const mid = (least + most) / 2; if (far * Math.cos(mid) - high > far * Math.sin(mid) * HIGHER) least = mid; else most = mid; }
    if (row.kind === "thief" && row.works) least = Math.min(least, 0.92 * Math.acos(Math.min(1, r / high))); // (So near that he sees the foot of its stream, this side of the edge.)
    const way = [0.16, -0.62, 0.86, -1.3][n], stands = (over, round) => up.clone().multiplyScalar(Math.cos(over)).addScaledVector(fore, Math.sin(over) * Math.cos(round)).addScaledVector(side, Math.sin(over) * Math.sin(round)).normalize();
    // (Over a small moon they would stand into one another: each one after the first goes on round, and further off, until there is room between them.)
    const half = SHIP_METRES[row.kind] / METRES / 2; let out = stands(least, way); for (let k = 1; k < 30 && n && taken.some((one) => one.middle.distanceTo(out.clone().multiplyScalar(far)) < (one.half + half) * 1.3); k += 1) out = stands(Math.min(2.6, least + 0.05 * k), way + Math.sign(way) * Math.min(0.09 * k, 1.5)); taken.push({ half, middle: out.clone().multiplyScalar(far) });
    // Its broad side to him as he comes; the Long Stone at work with its nose to the ground, and the Listening Dark open to the sky over him.
    const middle = out.clone().multiplyScalar(far), face = here.clone().sub(middle), broad = face.addScaledVector(out, -face.dot(out)).normalize(), facing = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(out.clone().cross(broad), out, broad));
    // (A Sunderer a little from the side, so that he sees its deck, and its bow open.)
    if (row.kind === "sunderer") facing.multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), 0.45)); else if (row.kind === "stone" && row.works) facing.setFromUnitVectors(V(1, 0, 0), out.clone().negate()); else if (["rookery", "legion", "flare", "stone", "maw", "scythe"].includes(row.kind)) facing.multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), 0.5));
    const at = middle.clone().addScaledVector(out, -(look.middle || 0) * size); return { ...row, ...look, work, size, out, home: { middle, at, facing }, middle: middle.clone(), at: at.clone(), facing: facing.clone(), high: far, shown: 1 };
  });
  return {
    group, all,
    // `by`, `turn`: where the middle of the world is by now, and how it is turned (a whole system: system/drive.js).
    set: ({ eye: his, sun: to, seconds, much = 1, by = NONE, turn = STILL }) => {
      const light = to.toArray();
      for (const one of all) {
        if (one.home) { for (const key of ["at", "middle"]) one[key].copy(one.home[key]).applyQuaternion(turn).add(by); one.facing.copy(turn).multiply(one.home.facing); } else { one.middle.copy(by).addScaledVector(to, r * VEIL.high); one.at.copy(one.middle); one.facing.setFromUnitVectors(FRONT, off.copy(to).negate()); }
        const { kind, work, facing, aimed, works, high: far } = one;
        // (Not through the world, where that is before it; and one that is farther off than the picture reaches is drawn nearer, and as much smaller.)
        own.copy(one.middle).sub(his); const away = own.length(), along = clamp(off.copy(by).sub(his).dot(own) / away ** 2), hides = off.copy(his).addScaledVector(own, along).distanceTo(by), shown = one.home && along > 0 && along < 1 ? one.shown * clamp((hides / r - 0.86) / 0.06) : one.shown, k = Math.min(1, REACH / away), size = one.size * k, at = own.copy(one.at).sub(his).multiplyScalar(k).add(his);
        const its = { x: at.x, y: at.y, z: at.z, size, facing, sun: light, eye: eye.copy(his), tint: TINT, seconds, much: much * shown };
        if (kind === "sunderer") work.set({ ...its, open: aimed ? 0.35 : 0, charge: aimed ? 0.55 + 0.25 * Math.sin(seconds * 0.8) : 0.14 }); else if (kind === "thief") work.set({ ...its, charge: works ? 1 : 0, reach: (far - r) / one.size, round: r / one.size }); else work.set({ ...its, charge: works || !AT_WORK.has(kind) ? 1 : 0 });
      }
    },
    // Keeps a ship out of them: `at` where it is, `way` how it goes, both changed.
    stop: (at, way) => {
      for (const { at: from, facing, size, room } of all) {
        if (!room.length) continue; turned.copy(facing).invert(); own.copy(at).sub(from).applyQuaternion(turned).divideScalar(size); if (own.length() > 7) continue;
        for (const one of room) {
          let wide; if (one.out) { const flat = Math.hypot(own.x, own.z) || 1e-6; off.set(own.x - (own.x / flat) * one.out, own.y - one.y, own.z - (own.z / flat) * one.out); wide = one.thick; } else { const line = one.to.clone().sub(one.from), t = clamp(own.clone().sub(one.from).dot(line) / line.lengthSq()); off.copy(own).sub(one.from).addScaledVector(line, -t); wide = one.ends + (one.mid - one.ends) * (1 - Math.abs(2 * t - 1)); }
          const far = off.length(); if (far >= wide || far < 1e-6) continue; off.divideScalar(far); own.addScaledVector(off, wide - far); off.applyQuaternion(facing); at.copy(own).multiplyScalar(size).applyQuaternion(facing).add(from); const into = way.dot(off); if (into < 0) way.addScaledVector(off, -into);
        }
      }
    },
    // Keeps an asteroid out of what is to stay bare of them: `rock` is { at, way, r }.
    clear: (rock) => { for (const { at: from, facing, size, bare } of all) { if (!bare) continue; off.copy(FRONT).applyQuaternion(facing); own.copy(rock.at).sub(from); const along = own.dot(off), least = bare.out * size + rock.r; if (along < bare.from * size - rock.r || along > bare.to * size + rock.r) continue; own.addScaledVector(off, -along); const far = own.length(); if (far >= least) continue; if (far < 1e-6) own.set(0, 1, 0).applyQuaternion(facing); own.normalize(); rock.at.copy(from).addScaledVector(off, along).addScaledVector(own, least); const into = rock.way.dot(own); if (into < 0) rock.way.addScaledVector(own, -into); } },
    // How near he is to the nearest, 0 to 1, for the hum of it.
    near: (at) => all.reduce((most, { middle, size, long }) => (long ? Math.max(most, 1 - Math.min(1, at.distanceTo(middle) / (size * long * 2))) : most), 0),
    dispose: () => { for (const { work } of all) work.dispose(); },
  };
};
