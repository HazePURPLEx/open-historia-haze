/*! Open Historia — the trial of a colony one walks in: the houses its people live in, along its roads © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. They stand there from the first and nothing is built or taken away with them. ../dwellings.py shaped them, houses.js puts them up; the ground beside the town where he builds stays free.
import { footing } from "./ground.js";
import { stopsAt } from "./houses.js";
import { sizeOf } from "./outlines.js";

/** [kind, x, z, which way its door looks, in degrees] */
export const HOUSES = [
  ["ring", 36.6, -58.3, 89], ["ring", -39.8, -35.1, 155], ["tall", 39.9, -77.1, 97], ["tall", -51.4, -21.6, 53], ["tall", -48.7, 56.6, -150], ["tall", -8.7, -82.7, -15],
  ["long", -24.2, 39.6, -166], ["long", 16.6, -76.2, -83], ["long", 69.5, -9.6, -89], ["long", -40.3, -62.3, 75],
  ["round", 65.6, 8.2, -95], ["round", -42.3, 4, 119], ["round", -76.8, 41, 16], ["round", -63.8, 60.6, -153], ["round", -36.8, 47.4, -152], ["round", 62.2, 24.6, -115],
  ["small", 80.8, -29.7, -145], ["small", 48.6, -10.3, 89], ["small", 41.9, -43.1, 91], ["small", 46.4, 36, -171], ["small", -29.9, -77.6, 104], ["small", -51.1, 32.5, 38], ["small", -6.7, 31, 158], ["small", -3.3, -61, -148], ["small", -63.2, 39, 26],
];
/** `houses`: what puts them up. */
export const createQuarter = (houses) => {
  const sites = HOUSES.map(([what, x, z, way], n) => { const site = { at: `town ${n}`, what, x, z, turn: (way * Math.PI) / 180, ...sizeOf(what), name: "house", stands: "stands", town: true }; site.y = footing(site); return site; }), stops = [];
  return {
    sites,
    /** All of them, one after another, so that the picture goes on meanwhile. */
    async comes() { await Promise.all([...new Set(HOUSES.map(([what]) => what))].map((what) => houses.wants(what))); for (const site of sites) { houses.stands(site.what, site, 1); stops.push({ x: site.x, z: site.z, r: Math.hypot(site.wide, site.long) / 2 + 2, rounds: stopsAt(site, houses.stopsOf(site.what)) }); await new Promise((done) => { setTimeout(done); }); } },
    /** What stops him near a place: [x, z, r]. */
    rounds(x, z) { return stops.flatMap((one) => (Math.hypot(one.x - x, one.z - z) < one.r + 2 ? one.rounds : [])); },
  };
};
