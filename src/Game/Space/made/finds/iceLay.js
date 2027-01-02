/*! Open Historia — where the finds of an ice planet lie © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure: the same land gives the same places. A hole lies under the ice, with a hall on its floor; a geyser comes up beside the hall, and others round about; a camp was pitched on the way there.
import { finderOn } from "./layOut.js";

/** The hole: how wide from its middle, how deep, how far round it the ground is level; how high the ice over it lies below its edge; how far a geyser reaches round its mouth. */
export const HOLE = Object.freeze({ wide: 36, deep: 25, rim: 26, ice: 0.35, mouth: 3.4 });
const MANY = 4, beside = (land, one, a, b, turn = 0) => { const c = Math.cos(one.turn), s = Math.sin(one.turn), x = one.x + a * c - b * s, z = one.z + a * s + b * c; return { x, z, y: land.height(x, z), turn }; };
/** `land`: made/land.js's without the hole; `start`: { x, z, turn }. Gives { hole: { x, z, y }, dug: what `land` of the description is to have more }, or null where the land is too rough. */
export const layHole = (land, start) => {
  const { uneven, best, off } = finderOn(land), work = best(start.x, start.z, 420, 760, 30, (x, z, a) => off(a, start.turn) * 2 + uneven(x, z, 60, [1]) * 0.3); let it = null; for (;;) { const { done, value } = work.next(); if (done) { it = value; break; } } if (!it) return null;
  let sum = 0; for (let k = 0; k < 12; k += 1) sum += land.height(it.x + Math.cos(k * 0.5236) * 40, it.z + Math.sin(k * 0.5236) * 40) / 12; return { hole: { x: it.x, z: it.z, y: sum }, dug: { shape: "pit", at: [it.x, it.z], y: sum, wide: HOLE.wide, deep: HOLE.deep, rim: HOLE.rim } };
};
/** `land`: the same with the hole dug. Gives { hole, hall, mouths: [the one in the hole, then those outside], bones, recorder, crates, mast }, each { x, z, y, turn }; or null. */
export const layIce = (land, start, hole) => {
  const { best, at, uneven } = finderOn(land), all = (work) => { for (;;) { const { done, value } = work.next(); if (done) return value; } }, first = Math.atan2(start.x - hole.x, -(start.z - hole.z)), on = (a, d) => ({ x: hole.x + Math.sin(a) * d, z: hole.z - Math.cos(a) * d });
  // (The hall stands on the far side, so that he comes down before it; the geyser comes up on the near side.)
  const hall = at(on(first + Math.PI, 11), first), mouth = at(on(first + 0.5, 17)), bones = at(on(first - 1.15, 18), first + 0.4); hall.y = bones.y = mouth.y = hole.y - HOLE.deep + 0.1;
  const mouths = [mouth]; for (let n = 0; n < MANY; n += 1) { const to = on(first + [-0.5, 0.65, 1.9, -2.0][n], [150, 210, 170, 190][n]), it = all(best(to.x, to.z, 0, 60, 7)); if (!it) return null; mouths.push(at(it)); }
  const half = on(first - 0.12, Math.hypot(start.x - hole.x, start.z - hole.z) * 0.55), camp = all(best(half.x, half.z, 0, 90, 9, (x, z) => (mouths.some((one) => Math.hypot(one.x - x, one.z - z) < 40) ? 9 : 0) + uneven(x, z, 4) * 0.5)); if (!camp) return null; const it = at(camp, first + 0.6);
  return { hole, hall, mouths, bones, recorder: beside(land, it, 2.4, 1.2, first + 2.4), crates: [beside(land, it, 0, 0, 0.3), beside(land, it, 2.1, -1.4, 1.2), beside(land, it, -1.6, 2.6, 2.2)], mast: beside(land, it, -5, -4) };
};
/** Where nothing may grow: [x, z, r] (spread.js `bare`). */
export const bareIce = ({ hole, mouths, crates }) => [[hole.x, hole.z, HOLE.wide + 3], ...mouths.slice(1).map(({ x, z }) => [x, z, 8]), [crates[0].x, crates[0].z, 9]];
