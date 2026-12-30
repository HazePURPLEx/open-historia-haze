/*! Open Historia — a fleet in flight, seen from the ship of it he steers © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What fly/scene.js takes as a ship, where that is one of a fleet: the one he sits in, and all the others that are drawn of it, each in its place in the formation the map has (ships/formation.js). They keep
// that place whichever way he turns. Drawn as the ships of a battle are, each as long as it is (runtime/space/shipSizes.js), and in his own colours where he has designed any.
import { DataTexture, FloatType, Group, Matrix4, Quaternion, RedFormat, Vector3, Vector4 } from "three";
import { designKey, FIRST_DESIGN, LIGHTS, PAINTS } from "../../../runtime/space/age/design.js";
import { kindOf } from "../../../runtime/space/battleKinds.js";
import { METRES, SHIP_METRES } from "../../../runtime/space/shipSizes.js";
import { inFormation } from "../ships/formation.js";
import { fleetShip, fleetShipsReady, NAVY } from "../ships/fleetShips.js";
import { readShips, shipsFile } from "../ships/pictures.js";
import { createFlames } from "./battle/fire.js";
import { cruiserOf } from "./battle/designed.js";
import { foundReady } from "./found.js";
import { createHulls, FLASHES } from "./battle/models.js";
import { workMade } from "./design.js";

// How each moves, as flight.js has it for his own ships: the larger the slower. All of them shoot: a Cruiser and the flagship with their great guns, a scout with a quick one, and those that carry or build with one slow gun to keep others off.
const QUICK = Object.freeze({ kind: "bolt", every: 0.11, quick: 780, harm: 3, wide: 0, lives: 1.1 }), GUARD = Object.freeze({ kind: "slug", every: 0.8, quick: 600, harm: 18, wide: 9, lives: 1.4 }), GREAT = Object.freeze({ kind: "slug", every: 0.42, quick: 640, harm: 34, wide: 16, lives: 1.4 });
const MOVES = Object.freeze({ scout: [82, 240, 1.3], cruiser: [58, 175, 1], builder: [52, 150, 0.9], freighter: [50, 145, 0.85], ark: [44, 130, 0.8], flagship: [42, 125, 0.8] });
const CRUISER = SHIP_METRES.cruiser / METRES, CLOSE = 420;
const SHOTS = Object.freeze({ scout: QUICK, cruiser: GREAT, builder: GUARD, freighter: GUARD, ark: GUARD, flagship: GREAT });
// Where the gun of each stands that brings none to a battle (kindOf has the others'), on its deck in lengths, and how large it is beside a Cruiser's.
const MOUNTS = Object.freeze({ scout: { at: [[0, 0.62, -4.6]], size: 0.5 }, freighter: { at: [[0, 4.1, -8.6]], size: 1 }, ark: { at: [[0, 4.45, -8.7]], size: 1 }, builder: { at: [[0, 3.2, -4.8]], size: 1 } });
const BARREL = 2.9, gunsOf = (k, more = 1) => ({ at: k.guns.filter(({ kind }) => kind === "slug").flatMap(({ at }) => at), size: (k.size || 1) * more });
export const rowOfKind = (kind) => { const [speed, boost, turn] = MOVES[kind]; return { speed, boost, turn, long: SHIP_METRES[kind] / METRES, shot: SHOTS[kind] }; };

let work = null;
/** Fetches what a fleet looks like; it never fails for a ship of the navy that couldn't be had, which is drawn as it was before there were any. */
export const convoyReady = async (design = null) => { const [file] = await Promise.all([shipsFile(), fleetShipsReady(Object.values(NAVY)), design ? foundReady(["design"]).catch(() => {}) : null]); work ||= readShips(file); };

// The band round a ship of his, where he has designed none.
export const BAND = Object.freeze([0.09, 0.2, 0.46]);
/** How the ships of these kinds are drawn, once convoyReady is through: { look: { kind: a key of createHulls }, how: { that key: what it is made with }, guns: { kind: where they stand and how large }, mark: their band }. */
export const looksOfFleet = (kinds, design) => {
  const look = {}, how = {}, guns = {}, dye = design && { main: PAINTS[design.main].paint, tint: LIGHTS[design.light].tint };
  for (const key of new Set(kinds)) {
    if (key === "cruiser" && design) { const made = cruiserOf(design); look[key] = made.k.look; how[made.k.look] = made.how; guns[key] = gunsOf(made.k); }
    else if (fleetShip(NAVY[key])) { look[key] = NAVY[key]; how[NAVY[key]] = dye && !fleetShip(NAVY[key]).glow ? { dye } : null; guns[key] = MOUNTS[key] || gunsOf(kindOf(key, NAVY[key]), key === "flagship" ? 1.3 : 1); }
    else if (key === "cruiser" || key === "flagship") { look[key] = key; how[key] = null; guns[key] = gunsOf(kindOf(key), key === "flagship" ? 1.3 : 1); }
    else { look[key] = `work-${key}`; how[look[key]] = { ...workMade(work, key, design || FIRST_DESIGN, SHIP_METRES[key] / METRES), long: SHIP_METRES[key] / METRES, plates: 0.16 }; }
  }
  return { look, how, guns, mark: design ? PAINTS[design.second].paint : BAND };
};

/** `ships`: how many of each kind; `kind`: which he sits in; `design`: his, or null. As scene.js `craftOf`: { key, row, make }. */
export const craftOfFleet = ({ ships, kind, design = null }) => ({ key: `fleet-${kind}-${JSON.stringify(ships)}-${design ? designKey(design) : ""}`, row: rowOfKind(kind), make: () => {
  const all = inFormation(ships), his = all.find((one) => one.kind === kind) || all[0], { look, how, guns, mark } = looksOfFleet(all.map((one) => one.kind), design);
  const none = new DataTexture(new Float32Array([1]), 1, 1, RedFormat, FloatType); none.needsUpdate = true;
  const uniforms = { sun: { value: new Vector3() }, eye: { value: new Vector3() }, earth: { value: new Vector3() }, below: { value: new Vector3() }, seconds: { value: 0 }, reach: { value: 1 }, flash: { value: Array.from({ length: FLASHES }, () => new Vector4()) }, flashTint: { value: Array.from({ length: FLASHES }, () => new Vector3()) }, near: { value: none }, nearAt: { value: new Matrix4().makeTranslation(9, 9, 9) } };
  // (Its guns are shapes of their own: they turn to what he aims at, those of the others look ahead.)
  const gunLook = Object.values(NAVY).some((key) => fleetShip(key)?.built) ? "turret" : "slug", gunRoom = all.reduce((sum, one) => sum + (guns[one.kind]?.at.length || 0), 0);
  const hulls = createHulls({ ...how, [gunLook]: null }, (key) => Math.max(1, key === gunLook ? gunRoom : all.filter((one) => look[one.kind] === key).length), uniforms), flames = createFlames(uniforms, all.reduce((sum, one) => sum + hulls.kinds.get(look[one.kind]).engines.length, 0) + 1);
  // (The hulls work their light out where they stand in the world, so what holds them stays at 0, wherever the ship he steers is put.)
  const group = new Group(), still = new Group(), m = new Matrix4(), at = new Vector3(), one_ = new Vector3(1, 1, 1), spot = new Vector3(), turn = new Quaternion(), aims = new Vector3(), up = new Vector3(), side = new Vector3(), back = new Vector3(), gun = new Matrix4(), back4 = new Matrix4(), size = new Vector3(); still.matrixAutoUpdate = false; still.add(hulls.group, flames.mesh); group.add(still);
  const places = all.map((one) => ({ his: one === his, guns: guns[one.kind], look: look[one.kind], off: new Vector3((one.side - his.side) * CRUISER, (one.high - his.high) * CRUISER, -(one.along - his.along) * CRUISER) }));
  // (Only those on top of it shoot at what he aims at; the last of them before the middle is the one he stands behind in first person, farther where the bow falls away before it, so that he sees some of his ship.)
  const long = SHIP_METRES[kind] / METRES, own = guns[kind], tops = (own?.at || []).filter(([, , , face = 1]) => face === 1), large = own?.size || 1, muzzles = tops.length ? tops.map(([x, y, z]) => new Vector3(x, y, z - BARREL * large)) : [new Vector3(0, 0, -long / 2)];
  const by = tops.filter(([, , z]) => z < 0).at(-1), [above, back_] = MOUNTS[kind] ? [2.4, 5] : [1.5, 2.8], bridge = by && new Vector3(by[0], by[1] + above * large, by[2] + back_ * large);
  // One gun of a ship that stands at `m`: it turns with its deck under it, never into it.
  const aimed = (one, { at: spots, size: large }, to, close, seed) => { let top = 0; for (const [x, y, z, face = 1] of spots) {
    up.set(0, face, 0).applyQuaternion(turn); spot.set(x, y, z).applyMatrix4(m); if (to) aims.copy(to).sub(spot).normalize(); else aims.set(0, 0, -1).applyQuaternion(turn); aims.addScaledVector(up, Math.max(-0.05, Math.min(0.85, aims.dot(up))) - aims.dot(up)).normalize();
    side.copy(up).cross(back.copy(aims).negate()).normalize(); up.copy(back).cross(side).normalize(); gun.makeBasis(side, up, back).scale(size.setScalar(large)).setPosition(spot); hulls.put(gunLook, gun, { close, seed });
    if (one.his && face === 1) { muzzles[top].copy(aims).multiplyScalar(BARREL * large).add(spot).applyMatrix4(back4.copy(m).invert()); top += 1; }
  } };
  return {
    group, long, muzzles, bridge, shade: () => {},
    set: ({ burn = 0, sun, eye, earth, below, seconds = 0, aim = null, camera = null }) => {
      uniforms.sun.value.copy(sun); uniforms.eye.value.copy(eye); if (earth) uniforms.earth.value.copy(earth); if (below) uniforms.below.value.copy(below); uniforms.seconds.value = seconds; group.updateMatrix(); still.matrix.copy(group.matrix).invert(); turn.copy(group.quaternion); hulls.begin(camera); flames.begin();
      places.forEach((one, n) => {
        const { look: key, off } = one;
        at.copy(off).applyQuaternion(turn).add(group.position); m.compose(at, turn, one_); hulls.put(key, m, { close: at.distanceTo(eye) < CLOSE, seed: n + 1, burn, mark }); if (one.guns) aimed(one, one.guns, one.his ? aim : null, at.distanceTo(eye) < CLOSE, n + 1);
        for (const it of hulls.kinds.get(key).engines) { spot.copy(it.at).applyMatrix4(m); flames.add([spot.x, spot.y, spot.z, it.r * 0.9], [turn.x, turn.y, turn.z, turn.w], [...it.tint, burn], [it.r * 7 * it.long * (0.05 + burn)]); }
      }); hulls.end(); flames.end();
    },
    dispose: () => { group.removeFromParent(); hulls.dispose(); flames.dispose(); none.dispose(); },
  };
} });
