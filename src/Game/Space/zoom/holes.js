/*! Open Historia — the black holes on the one map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// How large each is drawn and what is under a press. Which there are, and where: runtime/space/age/holes.js. Pure.
export { holeNamed, HOLES, holesIn } from "../../../runtime/space/age/holes.js";

// How large the dark of one is: in light years as it is come close to. A small one is never less than so many points of a picture `h` high, or nobody would find
// it. The great one keeps to its size at every distance (the owner, 28 December 2026: "it should be to real scale"): on the galaxy map it is far less than a
// point, there is only the light of the galaxy's middle, and it grows out of nothing on the way in. (Close by both are larger than life, as every star and
// planet of the map is: see levels.js.)
const WIDE = 0.0042;
export const NEAREST = 0.055;
// How near he is to one, for its hum: 1 as near as he comes, 0 from two light years off.
export const nearHole = (far) => Math.min(1, Math.max(0, Math.log(2 / far) / Math.log(2 / NEAREST)));
export const holeSize = (one, far, k, h) => {
  const least = one.great ? 0 : h * (0.0046 - 0.0026 * Math.min(1, Math.max(0, Math.log(far / 200) / Math.log(75))));
  return Math.max(((one.great ? WIDE * 1.25 : WIDE) / far) * k, least);
};
// How much of one is seen: one smaller than a point fades away instead of flickering.
export const holeSeen = (size) => { const t = Math.min(1, Math.max(0, (size - 0.2) / 1)); return t * t * (3 - 2 * t); };
// How far off the great one is looked at when he flies to it: as large there as it always was.
export const GREAT_FROM = 0.061;

// How far a point of the picture is from a star of the map (a row of `starsNow`: where it is drawn and how large). A black hole is as wide as it is drawn, with
// the light close round it: a point on that is on the hole, and not on a star or a region behind it.
export const LIGHT_WIDE = 1.6;
export const offIt = ({ one, at, size }, px, py) => { const d = Math.hypot(at.x - px, at.y - py); return one.hole ? Math.max(0, d - size * LIGHT_WIDE) : d; };
export const holeUnder = (rows, px, py) => rows.find((row) => row.one.hole && !offIt(row, px, py)) || null;
// The hole whose dark a point is on. (High over the galaxy, where a region is what is pressed: the light round the great one lies over the whole of its region,
// which has to be pressed there too.)
export const darkUnder = (rows, px, py) => rows.find(({ one, at, size }) => one.hole && Math.hypot(at.x - px, at.y - py) <= size) || null;
