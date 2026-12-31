/*! Open Historia — where the buildings of a colony stand once each may stand anywhere, and who stands beside whom © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A proposal, not part of the game yet. Pure. A save's row { at, what, since, on, was } gets `spot: { x, z, turn }`: metres from the middle of the town, and which way the door looks (0 towards z, a quarter turn towards x, in radians).
// A row without one (from an old save, built from the page, or by somebody else for him) gets the lot of its number in the town plan, or the nearest that is free where something stands on that already. Once it has a spot it keeps it.
import { besidePlot, PLOTS_MOST } from "../../../../../src/runtime/space/age/plots.js";
import { awayFrom, corners, gap, placed } from "./boxes.js";
import { DOOR, KINDS, lotOf, PAD, STREET, townPlan } from "./townPlan.js";

/** So close, from wall to wall, counts as beside (metres). Colonies built outwards at random have about as many neighbours this way as the plots gave: 2.7, 3.3, 4 and 4.7 with 5, 7, 12 and 37 buildings, where plots gave 2.8, 3.4, 3.8 and 4.9. */
export const NEAR = 15;
const APART = 4, TOWN = { x: 0, z: (STREET.from + STREET.to) / 2, turn: 0, wide: 2 * STREET.half, long: STREET.from - STREET.to }, ANY = { wide: 26, long: 30 };
const boxOf = (what, spot) => ({ ...spot, wide: (KINDS[what] || ANY).wide, long: (KINDS[what] || ANY).long }), isLot = ({ at, spot }, seed) => { const lot = lotOf(at, seed); return !spot || Math.hypot(spot.x - lot.x, spot.z - lot.z) < 1; };
/** Every row with its spot. The first (number 0) is the street itself. What has one keeps it; the others give way to what stands. */
export const withSpots = (plots, seed = 0) => {
  const boxes = plots.filter(({ at, spot }) => at && spot).map((row) => ({ ...boxOf(row.what, row.spot), lot: isLot(row, seed) })), took = new Set(plots.map(({ at }) => at)), given = new Map(), plan = new Map(townPlan({ plots: Array.from({ length: PLOTS_MOST }, (_, at) => ({ at, what: "", since: "", on: "" })) }, "", seed).stands.map(({ at, x, z, turn }) => [at, { x, z, turn }]));
  const door = (box) => ({ ...placed(box, 0, box.long / 2 + 2), turn: box.turn, wide: 3, long: 4 }), apart = (a, b) => gap(a, b) > APART && gap(a, door(b)) > 0 && gap(door(a), b) > 0, take = (row, box) => { boxes.push(box); given.set(row.at, { x: Math.round(box.x * 10) / 10, z: Math.round(box.z * 10) / 10, turn: Math.round(box.turn * 1000) / 1000 }); };
  const fits = (box) => gap(box, TOWN) > APART && corners(box).every(({ x, z }) => Math.hypot(x - PAD.x, z - PAD.z) > PAD.r + 3) && awayFrom(box, [[DOOR.x, STREET.from], [DOOR.x, DOOR.z], [PAD.x, PAD.z]]) > 3 && boxes.every((one) => apart(box, one)), waits = [];
  // (The lots have room beside each other, whatever stands on them: so there only what he put somewhere himself can be in the way.)
  for (const row of plots) if (!row.spot && row.at) { const box = { ...boxOf(row.what, plan.get(row.at)), lot: true }; if (boxes.every((one) => one.lot || apart(box, one))) take(row, box); else waits.push(row); }
  for (const row of waits) {
    const own = plan.get(row.at), near = (a) => Math.hypot(a.x - own.x, a.z - own.z), round = function* () { yield* [...plan].filter(([at]) => at && !took.has(at)).map(([, lot]) => lot).sort((a, b) => near(a) - near(b)); for (let r = 20; r < 900; r += 20) for (let n = 0; n < r / 5; n += 1) { const a = (n * 5 * Math.PI * 2) / r; yield { x: own.x + Math.cos(a) * r, z: own.z + Math.sin(a) * r, turn: own.turn }; } };
    for (const spot of round()) { const box = boxOf(row.what, spot); if (fits(box)) { take(row, box); break; } }
  }
  return plots.map((row) => (given.has(row.at) ? { ...row, spot: given.get(row.at) } : row));
};
/** Who stands beside it. Two that both stand on the lots of their numbers count by these, as they always did, so nothing changes in an old save; everything else by how close it is. */
export const besideOf = (plots, at, seed = 0) => {
  const own = plots.find((one) => one.at === at), box = (row) => (row.at ? boxOf(row.what, row.spot || { ...lotOf(row.at, seed), turn: 0 }) : TOWN); if (!own) return [];
  return plots.filter((one) => one !== own && (isLot(own, seed) && isLot(one, seed) ? besidePlot(at).includes(one.at) : gap(box(own), box(one)) <= NEAR)).map((one) => one.at);
};
