/*! Open Historia — what happened up there in some days, the biggest first © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The one order of it, for all who tell it: the card after a skip (whatChanged.js) and its picture, the line the story and his Advisor have
// (spaceLine.js), and Rostra (posts.js). What came about is on the record already: here it is only read. Pure.
import { hasSpace, normalizeSpace } from "../atWork.js";
import { PLACES } from "../places.js";
import { happened, saidOf } from "../program.js";
import { ageOf } from "./record.js";
import { STAGES } from "./standing.js";
import { techNamed } from "./techs.js";

// How big each is: a second Earth above all, then worlds and cities, stars, his own first steps, a new colony, ships; what is only news of a month last.
const WORLD = Object.freeze({ thin: 7, rain: 10, green: 11, earth: 13 }), CRAFT = Object.freeze({ founded: 7, home: 6.5, arrived: 6, added: 2, launched: 3 });
const TOLD = Object.freeze({ vault: 12, full: 12, galaxy: 9.6, great: 9.5, region: 6.5, star: 9, gate: 9, you: 8.5, colony: 8, power: 6, wonder: 5.8, built: 5.5, found: 5, choice: 4.5, dug: 4.4, ask: 4, reached: 4, fetched: 3.5, country: 3, life: 1 });
// (Of several found, the furthest up the tree first.)
// (`far-region` and the like are another galaxy's, galaxy.js: a little under the same of ours, but for the day the way there opens.)
const FAR = /^far-/;
// What the AI is never told of, though it is in the news up there: the wonders, and all of any galaxy beyond ours.
export const forHimAlone = (row) => row.what === "wonder" || FAR.test(row.what);
const sizeOf = (row) => row.what === "far-opens" ? 12.5 : FAR.test(row.what) ? TOLD[row.what.slice(4)] - 0.1 : (row.what === "found" ? TOLD.found + (techNamed(row.id)?.level || 0) * 0.04 : row.what === "world" ? WORLD[row.stage] : row.what === "stage" ? 5 + STAGES.findIndex(({ key }) => key === row.stage) * 1.6 : TOLD[row.what]) || 4;
// [{ on, what, id, place, stage, says, size }] after `from` and by `to`: `says` one sentence without its full stop.
export const bigFirst = (world, { from = "", to = "" } = {}) => (hasSpace(world) ? [
  ...happened(world, from, to).filter((row) => row.what !== "back").map((row) => ({ on: row.date, what: row.what, id: row.id, place: row.place, says: saidOf(row), size: CRAFT[row.what] + PLACES[row.place].hard / 100, craft: row.kind })),
  ...ageOf(world).told.filter((row) => row.says && (!from || row.on > from) && row.on <= to).map((row) => ({ ...row, size: sizeOf(row) })),
].sort((a, b) => b.size - a.size || (a.on < b.on ? 1 : a.on > b.on ? -1 : 0)) : []);
// For the card after a skip. (A base that stands there and is a colony in the same days: that it stands there comes first, the colony at once after it.)
export const spaceChanged = (_before, after, { from = "", to = "" } = {}) => {
  const rows = bigFirst(after, { from, to }), bases = rows.length ? normalizeSpace(after.hisSpace).bases : [];
  for (const colony of rows.filter((row) => row.what === "colony")) {
    const base = bases.find((one) => one.colony === colony.id), stands = base ? rows.findIndex((row) => row.what === "founded" && row.id === base.id) : -1, at = rows.indexOf(colony);
    if (stands > at) rows.splice(at, 0, ...rows.splice(stands, 1));
  }
  return rows.map((row) => `${row.says}.`);
};
