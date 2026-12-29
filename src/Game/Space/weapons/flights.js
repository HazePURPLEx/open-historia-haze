/*! Open Historia — a superweapon on its way over the map: which has set off, and where it stands when it is there © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For zoom/zoomView.js. The owner, 28 December 2026: "you build them and they just sit there, they should be ships that fly in real time as relevant and work". While its road takes days
// it is where those days have brought it; where it comes there between two looks at the map (the last days of a road, a skip, or Dev mode, in which no road takes any time) it is
// seen to fly there, and what it does begins once it is there. Pure.
import { starOf } from "../../../runtime/space/age/stars.js";

const starOn = (place) => (place === "orbit" ? "sun" : starOf(place) || "sun");
// Which have come to somewhere else since he last saw the map (`was`, `are`: weaponsSeen, onMap.js): [{ one, from: { star, by }, to: { star, by }, used: there is none of it any more, late: it has come in from between the stars }].
export const hopsBegun = (was, are) => {
  const struck = Object.keys(are.craters).find((place) => are.craters[place].length > (was.craters[place]?.length || 0)), folded = Object.keys(are.holes).find((star) => !was.holes[star]), at = ({ star, by, place }) => ({ star, by: by || place || "" });
  const flown = was.ships.flatMap((old) => {
    const one = are.ships.find(({ id }) => id === old.id);
    if (one) { const from = at(old), to = at(one); return one.leg || one.kind === "shore" || (!old.leg && from.star === to.star && (from.by === to.by || !to.by)) ? [] : [{ one, from, to }]; }
    if (are.roads.some(({ id }) => id === old.id)) return [];
    const to = old.kind === "stone" && struck ? { star: starOn(struck), by: struck } : old.kind === "seed" && folded ? { star: folded, by: "" } : null; return to && (to.star !== old.star || (to.by && to.by !== old.by)) ? [{ one: { ...old, place: "", leg: null, star: to.star, by: to.by }, from: at(old), to, used: true }] : [];
  });
  return [...flown, ...was.roads.flatMap((old) => { const one = are.ships.find(({ id }) => id === old.id); return one ? [{ one, from: { star: old.leg.from, by: "" }, to: at(one), late: true }] : []; })];
};
// How many seconds it is seen on its way: `far`, of all that goes round its star from the middle to the edge; between two stars it is always the same.
export const lastsFor = (far, stars) => (stars ? 7 : Math.min(6, Math.max(2.5, 2.2 + 4 * far)));
export const eased = (t) => { const s = Math.max(0, Math.min(1, t)); return s * s * (3 - 2 * s); };
// Where round a world the `n`th of those that stand there is, as a way from its middle in the picture. (The first is where a Sunderer fires from: onMap.js SHIP.)
const ROUND = [150, 30, 212, 330, 92, 268, 180, 0], ways = ROUND.map((turn) => { const a = (turn * Math.PI) / 180; return Object.freeze([Math.cos(a), Math.sin(a)]); });
export const wayAt = (n) => (n === 0 ? Object.freeze([-0.8576, 0.5145]) : ways[n % ways.length]);
