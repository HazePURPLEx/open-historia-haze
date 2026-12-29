/*! Open Historia — where pirates live, as a place one can go to © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Once it is known where pirates live (`found` of pirates.js and farPirates.js), their asteroid stands among the stations (age.stations, the size "lair"), so that everything that can be done with a station of
// somebody else's can be done there: flying in, docking, walking about, the board, the market. It is there exactly as long as their base is: taken or burned, it goes, and whoever is in it is over that world in his ship.
// Nothing is told to the AI. Pure.
import { addGameDays } from "../../gameDates.js";
import { jobsOf, withJobLost } from "./jobs.js";
import { ROAD_PIRATES } from "./parties.js";
import { ageOf, withAge } from "./record.js";
import { LAIR } from "./stations.js";
import { starNamed, worldsRound } from "./stars.js";

const KEYS = Object.freeze(["pirates", "farPirates"]), idOf = (key) => `lair:${key}`, isLair = (one) => one.size === LAIR.key && one.owner === ROAD_PIRATES;
const standsFor = (age, key, date) => { const now = age[key], place = now?.base && now.found && now.found <= date ? worldsRound(now.base)[0]?.key : ""; return place ? { id: idOf(key), name: `Hideout at ${starNamed(now.base)?.name || now.base}`, size: LAIR.key, owner: ROAD_PIRATES, place, since: now.found, people: LAIR.people } : null; };
const wanted = (age, date) => KEYS.map((key) => standsFor(age, key, date)).filter(Boolean), same = (one, other) => one.id === other.id && one.place === other.place && one.since === other.since;
const right = (age, date) => { const has = (Array.isArray(age.stations) ? age.stations : []).filter(isLair), should = wanted(age, date); return has.length === should.length && should.every((one) => has.some((other) => same(one, other))); };

/** The hideouts as they should be on a day: the same world where nothing has changed. */
export const withLairs = (world, date) => {
  const age = ageOf(world); if (right(age, date)) return world; const should = wanted(age, date), gone = age.stations.filter((one) => isLair(one) && !should.some((other) => same(one, other))), ids = new Set(gone.map(({ id }) => id));
  const next = withAge(world, ({ stations, him, jobs }) => ({ stations: [...stations.filter((one) => !isLair(one)), ...should], ...(ids.has(him?.at) ? { him: { ...him, at: gone.find(({ id }) => id === him.at).place } } : {}), jobs: jobs.filter((one) => one.state !== "open" || !(ids.has(one.at) || ids.has(one.goal?.to))) }));
  // (What he was taking there, nobody waits for any more.)
  return jobsOf(next).filter((one) => one.state === "taken" && ids.has(one.goal.to)).reduce((was, one) => withJobLost(was, one.id, date).world || was, next);
};
export const lairsPart = Object.freeze({ key: "lairs", nextDay: (age, from) => (right(age, addGameDays(from, 1)) ? "" : addGameDays(from, 1)), onDay: (world, day) => ({ world: withLairs(world, day) }) });
