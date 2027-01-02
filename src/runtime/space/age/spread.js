/*! Open Historia — where on a world to settle next © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "after that whoever is in charge spreads to the other regions unless he picks them" (agreed by HazePURPLEx, 2026-12-27). For whoever runs a world by
// themselves: the regions nobody is in, the best of them first. Best is what does more of the line that is shortest there (economy.js), so a world short of
// food takes flat land; and of as good ones, the one nearest to where his people live already, so that they spread from land to land. One that a country has
// a base in is left for him to choose: he may, and nobody does it for him. Always the same for the same world. Pure.
import { flowsAt, starAt } from "./economy.js";
import { isGone } from "./gone.js";
import { landsOn } from "./lands.js";
import { LINES } from "./lines.js";
import { homesOn, othersOn, standsIn } from "./settled.js";
import { GOODS } from "./spots.js";
import { noColony } from "./theirSpace.js";

const RAD = Math.PI / 180, onBall = ({ lng, lat }) => [Math.cos(lat * RAD) * Math.cos(lng * RAD), Math.cos(lat * RAD) * Math.sin(lng * RAD), Math.sin(lat * RAD)];
const apart = (a, b) => { const p = onBall(a), q = onBall(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
/** Every free region of a world, the best first; none in the space of another people: lands.js landsOn's rows. */
export const freeBest = (world, place, date) => { if (isGone(world, place) || noColony(world, place, date)) return [];
  const homes = homesOn(world, place), taken = new Set(othersOn(world, place, date, { booked: true }).map(({ land }) => land)), free = landsOn(place).filter(({ id }) => !taken.has(id) && !homes.some((one) => standsIn(one, id))); if (free.length < 2) return free;
  // (Power stays in the world it is made in; the rest is shared by every world round its star.)
  const here = flowsAt(world, place, date) || {}, all = flowsAt(world, starAt(place), date) || {}, has = new Map(LINES.map((line) => { const sum = (line.stays ? here : all)[line.key]; return [Object.keys(line.from)[0], sum?.need ? sum.made / sum.need : 1]; }));
  // (A land that is good for no line, for its view alone, comes after one for a line there isn't enough of.)
  const row = (land, at) => ({ land, at, has: Math.min(2, has.get(GOODS[land.good]?.what) ?? 1), far: homes.length ? Math.min(...homes.map((home) => apart(home, land))) : 0 });
  return free.map(row).sort((a, b) => a.has - b.has || a.far - b.far || a.at - b.at).map(({ land }) => land);
};
/** The best of them, or null where there is none left. */
export const bestFree = (world, place, date) => freeBest(world, place, date)[0] || null;
