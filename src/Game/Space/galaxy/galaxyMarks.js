/*! Open Historia — what has a name on the galaxy: its great places, his regions, and the rest © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For the one map of space (zoom/zoomView.js), which writes them where there is room, the first in the list first. Where each is, is in light years on the
// galaxy's own ground, and `from` and `to` are how near and how far off he sees it. Pure: a game and a day in, the names out.
import { farPiratesOn } from "../../../runtime/space/age/farPirates.js";
import { regionName, regionsOf } from "../../../runtime/space/age/galaxy.js";
import { GREAT_PLACES, REGION_WIDE, regionAt, REGIONS } from "../../../runtime/space/age/galaxyShape.js";
import { heldSeen, warsSeen } from "../../../runtime/space/age/powers.js";
import { POWERS } from "../../../runtime/space/age/others.js";
import { leftWith } from "../../../runtime/space/age/theirs.js";
import { youngMet } from "../../../runtime/space/age/young.js";
import { shareSaid } from "./galaxySaid.js";

// How far off each kind is seen, in light years: a great place from anywhere, one of his from where a few dozen fit in the picture (from further where he
// has given it a name of his own), and any other as he comes to it. Nearer than `NEAR` he is among the stars of one, and they have the names.
const NEAR = 5200, HIS = 48000, OTHERS = 21000, ALL = 1e6;

// The one of some regions that lies nearest to the middle of them all, and not under the name of a great place where another will do.
const NAMED = new Set(GREAT_PLACES.map((one) => regionAt(one.x, one.y)?.n));
const middleOf = (regions) => { const all = regions.map((n) => REGIONS[n - 1]), mid = (key) => all.reduce((sum, one) => sum + one[key], 0) / all.length, x = mid("x"), y = mid("y"); return all.sort((a, b) => NAMED.has(a.n) - NAMED.has(b.n) || Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y) || a.n - b.n)[0].n; };

// [{ key, name, says, x, y, his, region, from, to }]: `region`: which one a press on it opens.
export const galaxyMarks = (world, date = "") => {
  const his = new Map(regionsOf(world).map((one) => [one.n, one])), rows = [...his.values()].sort((a, b) => b.share - a.share || a.n - b.n);
  // (The Sun is not one of them here: the map says "You are here" there.)
  const great = GREAT_PLACES.filter(({ key }) => key !== "sun").map((one) => { const n = regionAt(one.x, one.y)?.n || 0; return { key: `great:${one.key}`, name: one.name, says: one.says, x: one.x, y: one.y, his: his.has(n), region: n, from: 2600, to: ALL }; });
  const place = (n, says, mine, to) => { const { x, y, name } = REGIONS[n - 1], own = regionName(world, n); return { key: `r${n}`, name: own, says, x, y, his: mine, region: n, from: NEAR, to: mine && own !== name ? ALL : to }; };
  // (Pirates in one of them, till it is known where they live: then the star itself is marked, shipsOn.js.)
  const pirates = date ? farPiratesOn(world, date) : null, at = pirates && !pirates.base ? REGIONS[pirates.region - 1] : null;
  // (The young peoples he has met, each over the region it lives in.)
  const young = date ? youngMet(world, date).map(({ id, stands, people }) => { const { x, y } = REGIONS[people.region - 1]; return { key: id, name: `The ${people.name}`, says: stands, x, y: y + REGION_WIDE * 0.28, his: false, region: people.region, from: NEAR, to: HIS }; }) : [];
  // (The great peoples he has met, each over the middle of what it holds, from anywhere; and what they go to war over.)
  const powers = date ? heldSeen(world, date).map(({ id, regions }) => { const n = middleOf(regions), { x, y } = REGIONS[n - 1]; return { key: `power:${id}`, name: POWERS[id].name, says: "", x, y: y + REGION_WIDE * 0.28, his: false, colour: POWERS[id].light, region: n, from: NEAR, to: ALL }; }) : [];
  const wars = date ? warsSeen(world, date).filter(({ front }) => !front).map(({ id, aim }) => { const { x, y } = REGIONS[aim - 1]; return { key: id, name: "War", says: "", x, y: y - REGION_WIDE * 0.28, his: false, red: true, region: aim, from: NEAR, to: ALL }; }) : [];
  return [...wars, ...powers, ...(at ? [{ key: "pirates", name: "Pirates", says: "", x: at.x, y: at.y - REGION_WIDE * 0.28, his: false, red: true, region: 0, from: NEAR, to: ALL }] : []), ...great, ...young, ...rows.map((one) => (leftWith(world, `r${one.n}`) ? place(one.n, "Rules itself", false, HIS) : place(one.n, shareSaid(one.share), true, HIS))), ...REGIONS.filter(({ n }) => !his.has(n)).map(({ n }) => place(n, "", false, OTHERS))];
};
