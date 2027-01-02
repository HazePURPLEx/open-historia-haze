/*! Open Historia — a superweapon as a ship he steers © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What fly/scene.js takes as a ship, where that is one of his superweapons: the same body as stands by a world (arms.js), as long as it really is (runtime/space/shipSizes.js), its nose where a ship's is.
// It turns and moves as slowly as something of that size. It has no guns to shoot with on the way: what it does is done to a world or a star. The Sunderer's beam is scene.js `trigger`, and `fires` is what blast.js wants
// it to look like then; what the others do is deed.js.
import * as THREE from "three";
import { METRES, SHIP_METRES } from "../../../runtime/space/shipSizes.js";
import { OUT } from "../weapons/look/cometsBody.js";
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

const NO_GUN = Object.freeze({ kind: "none", every: 9, quick: 1, harm: 0, wide: 0, lives: 0 }), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PACE = Object.freeze({ speed: 90, boost: 270, turn: 0.42 }), TINT = [1, 0.95, 0.86];
// How a body is turned so that `fore` of it is where a ship's nose is (-z), and `up` its back.
const nosed = (fore, up) => { const z = V(...fore).normalize().negate(), x = V(...up).cross(z).normalize(); return new THREE.Matrix4().makeBasis(x, z.clone().cross(x), z).transpose(); };
const pulse = (from, over, s) => { const t = Math.max(0, Math.min(1, (s - from) / over)); return t * t * (3 - 2 * t); };
// Of each: `long`, in its own lengths; `middle`: the point of it he steers; `nose`: how it is turned; `front`: how far its fore end is before its middle; `bridge`: where one looks out from, seen from `middle`, as a ship lies (its nose at -z, y up); `strikes`: its beam breaks worlds;
// `aims`: what it has to point at to do what it does (deed.js), a "world", a place on the "ground" of one, or a "star"; `metres`: how long it is, where that isn't in shipSizes.js;
// `wears`: how it looks, given `power` (0 to 1, how full of it it is), `s` (how many seconds ago it began, or null), `works` (it is at work here for months), `ground` (how far that is from its middle, in its own lengths), `r` (how large the world is, in those).
const END = V(...bowAt(1)).sub(V(...bowAt(0.98))).normalize(), BOW = V(0, 0.45, 0), FALL = V(...OUT).negate();
const KINDS = {
  // (Its tower stands far back on it, and the bridge is the widest storey of that.)
  sunderer: { make: createSatellite, long: LONG, middle: V(0, 4.05, 0), front: 2.3, bridge: V(0, 1.089, 1.108), nose: nosed([0, -1, 0], [0, 0, 1]), strikes: true, wears: () => ({ open: 0, charge: 0.12, rings: 0, gather: 0 }) },
  // (Nothing of these two is done to a world: the one counts as cruisers wherever it stands, the other hears.)
  rookery: { make: createRookery, long: 3.6, middle: V(), front: 1.8, bridge: V(0, 0.42, 0.3), nose: nosed([1, 0, 0], [0, 1, 0]), wears: () => ({}) },
  dark: { make: createDark, long: 2.06, middle: V(), front: 0.95, bridge: V(0, 0.214, 0.127), nose: nosed([0, 0, 1], [0, 1, 0]), wears: () => ({ charge: 1 }) },
  legion: { make: createLegion, long: 3.1, middle: V(0, 0.2, 0), front: 1.55, bridge: V(0, 0.44, 0.78), nose: nosed([1, 0, 0], [0, 1, 0]), aims: "ground", wears: () => ({ charge: 0 }) },
  comets: { make: createComets, long: 2.4, middle: V(0, 0.15, 0), front: 1.2, bridge: V(0.332, 0.42, 0.72), nose: nosed(FALL.toArray(), [0, 1, 0]), aims: "world", wears: () => ({}) },
  stone: { make: createStone, long: 2.6, middle: V(), front: 1.3, bridge: V(0, 0.712, 0.81), nose: nosed([1, 0, 0], [0, 1, 0]), aims: "ground", wears: ({ power, s, works }) => ({ charge: s !== null || works ? 1 : power }) },
  flare: { make: createFlare, long: 2.7, middle: BOW, front: V(...bowAt(1)).sub(BOW).dot(END), muzzle: V(...bowAt(1)), bridge: V(-0.123, 0.863, 1.065), nose: nosed(END.toArray(), [0, 1, 0]), aims: "star", wears: ({ power, s }) => ({ charge: s === null ? power * 0.7 : 1.6 * (1 - pulse(7, 1.6, s)), run: s === null ? 0.1 + 0.6 * power : 0.7 + pulse(0.8, 1, s) }) },
  // (It flies with its shaft before it, and he looks down along that.)
  thief: { make: createThief, long: 2.1, middle: V(), front: 0.34, bridge: V(0, 1.33, 0.995), nose: nosed([0, -1, 0], [0, 0, -1]), aims: "world", wears: ({ s, works, ground, r }) => { const much = s === null ? (works ? 1 : 0) : pulse(0.6, 0.5, s) * (1 - pulse(12, 1.6, s)); return { charge: much, reach: s === null ? ground : 0.1 + (ground - 0.1) * pulse(1, 1.4, s), round: much ? r : 0 }; } },
  // (The hole hangs before his eyes, and the hoops go round him.)
  seed: { make: createSeed, long: 2, middle: V(), front: 1, /* (Within the innermost of its rings: they turn, and none of them ever comes between him and the star for long.) */ bridge: V(0, 0.26, 0.3), nose: nosed([0, 0, -1], [0, 1, 0]), aims: "star", wears: ({ power, s }) => ({ spin: 7 * (s === null ? power : 1) ** 2.4 }) },
  // (Folded round its hub, as it flies.)
  winter: { make: createShade, long: 0.3, metres: 7800, middle: V(), front: 0.31, bridge: V(0, 0.25, 0.12), nose: nosed([0, 0, 1], [0, 1, 0]), aims: "world", wears: ({ power }) => ({ spread: 0.03 + 0.05 * power }) },
};
const metresOf = (kind) => KINDS[kind].metres || SHIP_METRES[kind];
export const reachOf = (kind) => (KINDS[kind].front * metresOf(kind)) / METRES / KINDS[kind].long;
/** What it has to point at to do what it does: "world", "ground", "star", or "" for one with nothing to do. */
export const aimsOf = (kind) => (KINDS[kind].strikes ? "world" : KINDS[kind].aims || "");
/** `kind`: of runtime/space/age/weapons.js. As scene.js `craftOf`: { key, row, make }. */
export const craftOfWeapon = (kind) => {
  const own = KINDS[kind], size = metresOf(kind) / METRES / own.long, room = reachOf(kind);
  return { key: `weapon-${kind}`, /* How high over its middle he looks out, and how far behind that. */ eyes: [own.bridge.y * size, own.bridge.z * size], row: { ...PACE, long: 0.55 * own.long * size, room, bare: true, shot: NO_GUN }, make: () => {
    const work = own.make(kind === "winter" ? {} : { metres: SHIP_METRES[kind] / own.long, reach: 0 }), group = new THREE.Group(), still = new THREE.Group(), nose = new THREE.Quaternion().setFromRotationMatrix(own.nose), facing = new THREE.Quaternion(), spot = V(), lamp = V(); work.order(5); still.matrixAutoUpdate = false; still.add(work.back); group.add(still);
    const placed = (point) => point.clone().sub(own.middle).multiplyScalar(size).applyQuaternion(nose);
    const craft = {
      group, long: own.long * size, muzzles: [own.muzzle ? placed(own.muzzle) : V(0, 0, -room)], strikes: Boolean(own.strikes), does: own.aims ? { kind, aims: own.aims } : null, works: false, shade: () => {},
      /** Where he looks out from, in the ship's own frame. */
      bridge: own.bridge.clone().multiplyScalar(size),
      /** How far from its middle its beam ends is `ends`, along its nose; `deed`: { power, s, ground, r }, what it does itself, the last two as far as they are. */
      set: ({ sun, eye, seconds = 0, fires = null, ends = 0, deed = null }) => {
        // (Its light is worked out where it stands in the world, so what holds it stays at 0.)
        group.updateMatrix(); still.matrix.copy(group.matrix).invert(); facing.copy(group.quaternion).multiply(nose); spot.copy(own.middle).multiplyScalar(-size).applyQuaternion(facing).add(group.position); lamp.copy(fires?.sun || sun); const { power = 0, s = null, ground = 0, r = 0 } = deed || {};
        work.set({ x: spot.x, y: spot.y, z: spot.z, size, facing, eye, seconds, tint: TINT, much: 1, ...own.wears({ power, s, works: craft.works && ground > 0, ground: ground / size, r: r / size }), ...fires, ...(own.strikes ? { ends: own.middle.y - ends / size } : {}), sun: lamp.toArray() });
      },
      dispose: () => { group.removeFromParent(); work.dispose(); },
    };
    return craft;
  } };
};
