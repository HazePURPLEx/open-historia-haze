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

// How each moves, as flight.js has it for his own ships: the larger the slower. A Cruiser and the flagship shoot with their great guns; the others have none.
const NO_GUN = Object.freeze({ kind: "none", every: 9, quick: 1, harm: 0, wide: 0, lives: 0 }), GREAT = Object.freeze({ kind: "slug", every: 0.42, quick: 640, harm: 34, wide: 16, lives: 1.4 });
const MOVES = Object.freeze({ scout: [82, 240, 1.3], cruiser: [58, 175, 1], builder: [52, 150, 0.9], freighter: [50, 145, 0.85], ark: [44, 130, 0.8], flagship: [42, 125, 0.8] });
const CRUISER = SHIP_METRES.cruiser / METRES, CLOSE = 420;
export const armedKind = (kind) => kind === "cruiser" || kind === "flagship";
export const rowOfKind = (kind) => { const [speed, boost, turn] = MOVES[kind]; return { speed, boost, turn, long: SHIP_METRES[kind] / METRES, shot: armedKind(kind) ? GREAT : NO_GUN }; };

let work = null;
/** Fetches what a fleet looks like; it never fails for a ship of the navy that couldn't be had, which is drawn as it was before there were any. */
export const convoyReady = async (design = null) => { const [file] = await Promise.all([shipsFile(), fleetShipsReady(Object.values(NAVY)), design ? foundReady(["design"]).catch(() => {}) : null]); work ||= readShips(file); };

// The band round a ship of his, where he has designed none.
export const BAND = Object.freeze([0.09, 0.2, 0.46]);
/** How the ships of these kinds are drawn, once convoyReady is through: { look: { kind: a key of createHulls }, how: { that key: what it is made with }, mark: their band }. */
export const looksOfFleet = (kinds, design) => {
  const look = {}, how = {}, dye = design && { main: PAINTS[design.main].paint, tint: LIGHTS[design.light].tint };
  for (const key of new Set(kinds)) {
    if (key === "cruiser" && design) { const made = cruiserOf(design); look[key] = made.k.look; how[made.k.look] = made.how; }
    else if (fleetShip(NAVY[key])) { look[key] = NAVY[key]; how[NAVY[key]] = dye && !fleetShip(NAVY[key]).glow ? { dye } : null; }
    else if (key === "cruiser" || key === "flagship") { look[key] = key; how[key] = null; }
    else { look[key] = `work-${key}`; how[look[key]] = { ...workMade(work, key, design || FIRST_DESIGN, SHIP_METRES[key] / METRES), long: SHIP_METRES[key] / METRES, plates: 0.16 }; }
  }
  return { look, how, mark: design ? PAINTS[design.second].paint : BAND };
};

/** `ships`: how many of each kind; `kind`: which he sits in; `design`: his, or null. As scene.js `craftOf`: { key, row, make }. */
export const craftOfFleet = ({ ships, kind, design = null }) => ({ key: `fleet-${kind}-${JSON.stringify(ships)}-${design ? designKey(design) : ""}`, row: rowOfKind(kind), make: () => {
  const all = inFormation(ships), his = all.find((one) => one.kind === kind) || all[0], { look, how, mark } = looksOfFleet(all.map((one) => one.kind), design);
  const none = new DataTexture(new Float32Array([1]), 1, 1, RedFormat, FloatType); none.needsUpdate = true;
  const uniforms = { sun: { value: new Vector3() }, eye: { value: new Vector3() }, earth: { value: new Vector3() }, below: { value: new Vector3() }, seconds: { value: 0 }, reach: { value: 1 }, flash: { value: Array.from({ length: FLASHES }, () => new Vector4()) }, flashTint: { value: Array.from({ length: FLASHES }, () => new Vector3()) }, near: { value: none }, nearAt: { value: new Matrix4().makeTranslation(9, 9, 9) } };
  const hulls = createHulls(how, (key) => Math.max(1, all.filter((one) => look[one.kind] === key).length), uniforms), flames = createFlames(uniforms, all.reduce((sum, one) => sum + hulls.kinds.get(look[one.kind]).engines.length, 0) + 1);
  // (The hulls work their light out where they stand in the world, so what holds them stays at 0, wherever the ship he steers is put.)
  const group = new Group(), still = new Group(), m = new Matrix4(), at = new Vector3(), one_ = new Vector3(1, 1, 1), spot = new Vector3(), turn = new Quaternion(); still.matrixAutoUpdate = false; still.add(hulls.group, flames.mesh); group.add(still);
  const places = all.map((one) => ({ look: look[one.kind], off: new Vector3((one.side - his.side) * CRUISER, (one.high - his.high) * CRUISER, -(one.along - his.along) * CRUISER) }));
  const { guns = [] } = armedKind(kind) ? kindOf(kind, fleetShip(NAVY[kind]) && !(kind === "cruiser" && design) ? NAVY[kind] : "") : {}, long = SHIP_METRES[kind] / METRES, muzzles = guns.filter((one) => one.kind === "slug").flatMap((one) => one.at).filter(([, , , face]) => face === 1).map(([x, y, z]) => new Vector3(x, y + 1, z - 3));
  return {
    group, long, muzzles: muzzles.length ? muzzles : [new Vector3(0, 0, -long / 2)], shade: () => {},
    set: ({ burn = 0, sun, eye, earth, below, seconds = 0 }) => {
      uniforms.sun.value.copy(sun); uniforms.eye.value.copy(eye); if (earth) uniforms.earth.value.copy(earth); if (below) uniforms.below.value.copy(below); uniforms.seconds.value = seconds; group.updateMatrix(); still.matrix.copy(group.matrix).invert(); turn.copy(group.quaternion); hulls.begin(); flames.begin();
      places.forEach(({ look: key, off }, n) => {
        at.copy(off).applyQuaternion(turn).add(group.position); m.compose(at, turn, one_); hulls.put(key, m, { close: at.distanceTo(eye) < CLOSE, seed: n + 1, burn, mark });
        for (const it of hulls.kinds.get(key).engines) { spot.copy(it.at).applyMatrix4(m); flames.add([spot.x, spot.y, spot.z, it.r * 0.9], [turn.x, turn.y, turn.z, turn.w], [...it.tint, burn], [it.r * 7 * it.long * (0.05 + burn)]); }
      }); hulls.end(); flames.end();
    },
    dispose: () => { group.removeFromParent(); hulls.dispose(); flames.dispose(); none.dispose(); },
  };
} });
