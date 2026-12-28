/*! Open Historia — the air under the domes, and what is left of it once the glass is shot © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure. A shot leaves a small hole that whistles. A pane that has had enough bursts, and then the dome empties in minutes. The passages of a dome that is losing its
// air shut, and whoever is still inside when it is thin can't breathe. The numbers are here together, so that they can stand on the Rules & AI page.
import { DOME } from "../walk/plan.js";
import { PASSAGE } from "../walk/solid.js";

// `pane`: the harm one pane takes before it bursts. `hole` and `burst`: which part of its air a dome loses in a second through a bullet hole and through a whole pane.
// `shuts`: how much air is left when the passages shut. `thin`: below this nobody can breathe, `chokes`: what that takes of the 100 of their health in a second with no air left at all.
// `pull`: how hard the air drags at somebody beside a burst pane, in metres a second, and `near`: from how far off.
export const LEAK = Object.freeze({ pane: 100, hole: 0.0006, burst: 0.013, shuts: 0.6, thin: 0.35, chokes: 14, pull: 3.4, near: 16 });

/** `lost`: the plots whose domes have no air already. */
export const createAir = (city, rules = LEAK, lost = []) => {
  const domes = city.domes.map((one) => ({ x: one.x, z: one.z, at: one.at, air: lost.includes(one.at) ? 0 : 1, told: lost.includes(one.at), holes: 0, open: [], harmed: new Map() })), ways = city.ways.map((one) => ({ ...one, shut: [one.from, one.to].some((at) => lost.includes(at)), sides: [one.from, one.to].map((at) => domes.findIndex((dome) => dome.at === at)) }));
  const along = (way, x, z) => (x - way.x) * Math.cos(way.turn) + (z - way.z) * Math.sin(way.turn), aside = (way, x, z) => (z - way.z) * Math.cos(way.turn) - (x - way.x) * Math.sin(way.turn);
  const made = {
    domes, ways,
    /** The dome somebody stands under (its number), or -1 outside. Half of each passage belongs to the dome on that side. */
    under(x, z) { const n = domes.findIndex((one) => Math.hypot(x - one.x, z - one.z) <= DOME); if (n >= 0) return n; for (const way of ways) { const l = along(way, x, z); if (Math.abs(l) <= PASSAGE.long + 1 && Math.abs(aside(way, x, z)) <= 3.2) return way.sides[l < 0 ? 0 : 1]; } return -1; },
    /** How much air there is where he stands; 1 is all of it. */
    airAt(x, z) { const n = made.under(x, z); return n < 0 ? 0 : domes[n].air; },
    /** A shot meets a pane. `at`: where. Gives "hole", "burst" or "" when that pane is gone already. */
    hit(dome, pane, harm, at) { const one = domes[dome], had = one.harmed.get(pane) || 0; if (had >= rules.pane) return ""; one.harmed.set(pane, had + harm); if (had + harm < rules.pane) { one.holes += 1; return "hole"; } one.open.push({ pane, at }); return "burst"; },
    /** One moment. Gives the domes whose passages shut in it. */
    step(dt) { const shut = []; domes.forEach((one, n) => { const goes = one.holes * rules.hole + one.open.length * rules.burst; if (!goes) return; one.air *= Math.exp(-goes * dt); if (one.air < 0.004) one.air = 0; if (one.air < rules.shuts) { const own = ways.filter((way) => way.sides.includes(n) && !way.shut); if (own.length) shut.push(n); for (const way of own) way.shut = true; } }); return shut; },
    /** The plots of the domes in which nobody can breathe any more, each once. */
    gone: () => domes.filter((one) => one.air < rules.thin && !one.told && (one.told = true)).map((one) => one.at),
    /** The plots of the domes that will lose their air if nobody stops it, for when he goes: a pane is gone. */
    leaking: () => domes.filter((one) => one.open.length && !one.told).map((one) => one.at),
    /** What thin air takes of somebody's health there in `dt` seconds. */
    chokes(x, z, dt) { const air = made.airAt(x, z); return air >= rules.thin ? 0 : (1 - air / rules.thin) * rules.chokes * dt; },
    /** How the air drags at somebody there: [x, z] in metres a second, towards the panes that are gone. */
    pull(x, z) { let px = 0, pz = 0; const n = made.under(x, z); if (n < 0) return [0, 0]; for (const { at } of domes[n].open) { const dx = at[0] - x, dz = at[2] - z, far = Math.hypot(dx, dz, at[1] - 1), l = Math.hypot(dx, dz) || 1, much = rules.pull * domes[n].air * Math.max(0, 1 - far / rules.near); px += (dx / l) * much; pz += (dz / l) * much; } return [px, pz]; },
    /** Nobody gets through a passage that is shut: where they end up, coming from `from`. */
    stopped(from, x, z) { for (const way of ways) { if (!way.shut || Math.abs(aside(way, x, z)) > 3.2) continue; const was = along(way, from.x, from.z), l = along(way, x, z); if (Math.abs(l) > 0.6 && was * l > 0) continue; const to = (was < 0 ? -1 : 1) * 0.6 - l; return { x: x + Math.cos(way.turn) * to, z: z + Math.sin(way.turn) * to }; } return { x, z }; },
    /** Whole again. */
    clear() { for (const one of domes) { one.told = lost.includes(one.at); one.air = one.told ? 0 : 1; one.holes = 0; one.open = []; one.harmed.clear(); } for (const way of ways) way.shut = [way.from, way.to].some((at) => lost.includes(at)); },
  };
  return made;
};
