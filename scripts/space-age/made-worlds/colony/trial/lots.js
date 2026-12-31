/*! Open Historia — the trial of a colony one walks in: its free places, and what he looks at with a building in hand © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. Pure. Each place is one plot number of the game, always the same one: so what he chooses on foot is what a save keeps already. (../plan/townPlan.js does this for a town of any size; this town was shaped before it, so here the places stand in a list.)
import { covers, footing, inside, OUT, PAD } from "./ground.js";

export const ROOM = 11;
export const LOTS = Object.freeze([[5, 30, 9.5], [6, 30, -13.5], [7, 21.4, -53.6], [8, 69, 3], [9, 44, 46], [10, -7, 58], [11, -62, -28], [12, -61, 27]].map(([at, x, z]) => Object.freeze({ at, x, z })));
/** Where the building in his hand stands: on the place he looks at, else before him, with the reason why it can't be there.
 *  `him`: { x, z, turn, up, eye }. `size`: { wide, long }. `taken(at)`: what stands on a place, "mine stands", or "". `free(x, z, r)`: whether nothing stands there. */
export const looksTo = (him, size, way, taken, free) => {
  const far = Math.min(26, Math.max(15, him.up < -0.02 ? him.eye / Math.tan(-him.up) : 26)), ax = him.x + Math.sin(him.turn) * far, az = him.z - Math.cos(him.turn) * far;
  // (Of the places he could mean the one that lies nearest to his line of sight.)
  const lot = LOTS.map((one) => { const dx = one.x - him.x, dz = one.z - him.z, ahead = dx * Math.sin(him.turn) - dz * Math.cos(him.turn); return { one, near: Math.hypot(dx, dz), off: Math.abs(dx * Math.cos(him.turn) + dz * Math.sin(him.turn)), ahead }; }).filter(({ near, off, ahead }) => near < 38 && ahead > -4 && off < ROOM).sort((a, b) => a.off + a.near * 0.35 - b.off - b.near * 0.35)[0]?.one;
  const site = { at: lot?.at ?? -1, x: lot ? lot.x : ax, z: lot ? lot.z : az, way, ...size }, name = lot ? taken(lot.at) : ""; site.y = footing(site);
  site.why = name ? `Your ${name} here.` : lot && covers(site, him.x, him.z, 0.8) ? "You stand in the way. Step back." : lot ? "" : inside(ax, az) || (Math.abs(ax) < OUT + 6 && az < 22 && az > -56) ? "The town stands here." : Math.hypot(ax - PAD.x, az - PAD.z) < PAD.r + 5 ? "Ships land here." : !free(ax, az, 2.5) ? "Something stands in the way here." : "Nothing can stand here. The rings of light mark the free places.";
  return site;
};
