/*! Open Historia — a way from star to star over the map of space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A fleet follows the lanes (runtime/space/map/lanes.js), and so does its line on the map: from where it set off, by each star on its way, to where it is going. Every part of it takes as much of the
// trip as it is long in light years, so a fleet is drawn at the star it is passing on the day it passes it. Nothing is told to the AI.
import { lightYears } from "../../../runtime/space/age/stars.js";
import { routeOf } from "../../../runtime/space/map/lanes.js";

/** The way from star to star as (share) => { x, y }, with `bends`, the shares at which it passes a star; null where they have a lane between them, or none of it is on the map. `from`, `to`: where its two ends are on the map; `spot(star)`. */
export const alongLanes = (one, other, { from, to, spot }) => {
  const stars = routeOf(one, other)?.stars; if (!stars || stars.length < 3) return null;
  const at = stars.map((key, n) => (n === 0 ? from : n === stars.length - 1 ? to : spot(key))); if (at.some((p) => !p)) return null;
  const past = [0]; for (let n = 1; n < stars.length; n += 1) past.push(past[n - 1] + (lightYears(stars[n - 1], stars[n]) || 0)); const all = past.at(-1); if (!all) return null;
  const way = (share) => { const ly = Math.min(1, Math.max(0, share)) * all; let n = 1; while (n < past.length - 1 && past[n] < ly) n += 1; const part = (ly - past[n - 1]) / (past[n] - past[n - 1] || 1), a = at[n - 1], b = at[n]; return { x: a.x + (b.x - a.x) * part, y: a.y + (b.y - a.y) * part }; };
  way.bends = past.slice(1, -1).map((ly) => ly / all); return way;
};
/** A way as points to draw a line through, each with its `share`: so many parts of the same length, and every bend. */
export const pointsOf = (way, parts) => [...new Set([...Array.from({ length: parts + 1 }, (_, n) => n / parts), ...(way.bends || [])])].sort((a, b) => a - b).flatMap((share) => { const p = way(share); return p ? [{ ...p, share }] : []; });
