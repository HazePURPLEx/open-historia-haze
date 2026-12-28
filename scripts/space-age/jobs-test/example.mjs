/*! Open Historia — an example game for the test page of jobs © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Nothing of it is in the game: made-up people, so that the page shows the boards the rules (runtime/space/age/jobs.js) really write for somebody with one ship.
import { addGameDays } from "../../../src/runtime/gameDates.js";
import { settleSpace } from "../../../src/runtime/space/program.js";
import { JOB_KINDS, jobSaid, jobsAt, placeCalled } from "../../../src/runtime/space/age/jobs.js";

const DAY = "2060-01-01", ME = "The player", hold = (id, name, place, people) => ({ id, name, place, since: "2050-01-01", people });
const WORLD = {
  person: { home: "", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 250000 } }, character: { settings: { fortuneStat: "fortune" } },
  science: { discoveries: ["Rocketry", "Reusable Rockets", "Life Support", "Living off the Land", "Nuclear Engine", "Fusion Engine"].map((name) => ({ name, date: "2020-01-01" })) },
  hisSpace: { on: DAY, bases: [], age: { on: DAY, tree: { found: ["Orbital Dock", "Antimatter Engine", "Warp One"].map((name) => ({ name, on: "2050-01-01" })) }, pilot: { ships: [{ id: "own-1", kind: "kestrel", on: DAY }], flies: "own-1" },
    laws: { "other:ring": ["weed", "cocaine"], "other:mars": ["ecstasy"] },
    others: { ring: { kind: "firm", name: "The Ring Company", holds: [hold("tethys", "Tethys Yard", "saturn", 24000)] }, mars: { kind: "firm", name: "Free Mars", holds: [hold("redwater", "Redwater", "mars", 90000), hold("ceres", "Ceres Dock", "ceres", 900)] }, crows: { kind: "band", name: "The Crows", holds: [hold("harbour", "Low Harbour", "jupiter", 300)] } } } },
};
/** The boards on the first day of a month on which there is every kind of work: [{ id, name, who, jobs: [{ id, kind, name, title, says, from, pays, days, risky }] }]. */
export const boards = () => {
  let world = WORLD, at = DAY;
  for (let n = 0; n < 60; n += 1) {
    const next = addGameDays(at.slice(0, 8) + "01", 32).slice(0, 8) + "01"; world = settleSpace(world, ME, at, next).world; at = next;
    const all = ["tethys", "harbour", "redwater", "ceres"].map((id) => ({ id, name: placeCalled(world, id, at), jobs: jobsAt(world, id, at) })), kinds = new Set(all.flatMap(({ jobs }) => jobs.map(({ kind }) => kind)));
    if (kinds.size === 4 && all.every(({ jobs }) => jobs.length)) { const daysTo = (until) => Math.round((Date.parse(until) - Date.parse(at)) / 864e5); return { on: at, boards: all.map((one) => ({ ...one, who: { tethys: "The Ring Company", harbour: "The Crows, a pirate band", redwater: "Free Mars", ceres: "Free Mars" }[one.id], jobs: one.jobs.map((job) => ({ id: job.id, kind: job.kind, name: JOB_KINDS[job.kind].name, ...jobSaid(world, job, at), pays: job.pays.money, days: daysTo(job.until), law: Boolean(job.law) })) })) }; }
  }
  throw new Error("No month with every kind of work");
};
if (process.argv[1]?.endsWith("example.mjs")) console.log(JSON.stringify(boards(), null, 1));
