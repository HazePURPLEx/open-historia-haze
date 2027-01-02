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
const TOLD = Object.freeze({ gone: 13.5, dome: 10.5, shot: 8.7, crew: 8.2, weapon: 12.6, weaponat: 5.7, battle: 8.6, vault: 12, visit: 12.8, sign: 9.8, liss: 4.7, hurn: 4.8, rule: 4.75, powers: 4.9, full: 12, left: 11, warned: 10, returned: 9, galaxy: 9.6, work: 12.5, canwork: 5.4, read: 5.6, great: 9.5, region: 6.5, star: 9, gate: 9, you: 8.5, colony: 8, faction: 7, strike: 6.8, stayed: 6, power: 6, built: 5.5, found: 5, pirates: 5.2, storm: 4.8, crop: 4.6, rich: 4.4, choice: 4.5, wish: 4.5, young: 8.8, alive: 5.3, worked: 4.2, dug: 4.4, ask: 4, reached: 4, fetched: 3.5, country: 3, life: 1 });
// (Of several found, the furthest up the tree first.)
const sizeOf = (row) => (row.what === "found" ? TOLD.found + (techNamed(row.id)?.level || 0) * 0.04 : row.what === "world" ? WORLD[row.stage] : row.what === "stage" ? 5 + STAGES.findIndex(({ key }) => key === row.stage) * 1.6 : TOLD[row.what]) || 4;
// What is told of the people who want something of their own (factions.js): never to any AI, until he has seen what that comes to.
export const OF_FACTIONS = Object.freeze(["faction", "wish", "strike", "worked", "warned", "stayed", "left", "returned"]);
// The great works: the same.
export const OF_WORKS = Object.freeze(["work", "canwork"]);
// The first signs of somebody else out there, whoever he meets, what goes on between the peoples out there, and what lives on other worlds: the same.
export const OF_OTHERS = Object.freeze(["sign", "visit", "liss", "hurn", "rule", "powers", "young", "alive"]);
// The superweapons (weapons.js): the same.
export const OF_WEAPONS = Object.freeze(["weapon", "weaponat", "gone"]);
// What he did on foot in a colony of his (onFoot.js): the same.
export const OF_FOOT = Object.freeze(["dome", "shot"]);
// What becomes of the crew of a ship (crewed.js): the same.
export const OF_CREW = Object.freeze(["crew"]);
// Battles in space, and pirates on their way (battles.js, bands.js): the same.
export const OF_BATTLES = Object.freeze(["battle"]);
// What he did against the law in a city, and prison (crimes.js, prison.js): the same. While he is held the AI is told in the words of prisonTold.js, and only those.
export const OF_CRIMES = Object.freeze(["crime"]);
// What others with a book of their own want of him, and what came of it (../owners/): never to any AI.
export const OF_RIVALS = Object.freeze(["owner"]);
// [{ on, what, id, place, stage, says, size }] after `from` and by `to`: `says` one sentence without its full stop.
export const bigFirst = (world, { from = "", to = "" } = {}) => (hasSpace(world) ? [
  ...happened(world, from, to).filter((row) => row.what !== "back").map((row) => ({ on: row.date, what: row.what, id: row.id, place: row.place, says: saidOf(row), size: CRAFT[row.what] + PLACES[row.place].hard / 100, craft: row.kind })),
  ...ageOf(world).told.filter((row) => row.says && (!from || row.on > from) && row.on <= to).map((row) => ({ ...row, size: sizeOf(row) })),
].sort((a, b) => b.size - a.size || (a.on < b.on ? 1 : a.on > b.on ? -1 : 0)) : []);
// What was found in those days, the furthest up the tree first: [{ id, on, says }], `says` what it does.
export const foundIn = (world, { from = "", to = "" } = {}) => ageOf(world).told.filter((row) => row.what === "found" && techNamed(row.id) && (!from || row.on > from) && row.on <= to).map(({ id, on, says }) => { const tech = techNamed(id); return { id, on, level: tech.level, says: tech.step ? `${says.slice(says.indexOf(". ") + 2)}.` : tech.gives }; }).sort((a, b) => b.level - a.level || (a.on < b.on ? 1 : a.on > b.on ? -1 : 0));
export const foundChanged = (_before, after, days) => foundIn(after, days).map(({ id, says }) => `${id}: ${says}`);
// For the card after a skip; what was found, and what rivals did (../owners/changed.js), is a part of its own there. (A base that stands there and is a colony in the same days: that it stands there comes first, the colony at once after it.)
export const spaceChanged = (_before, after, { from = "", to = "" } = {}) => {
  const rows = bigFirst(after, { from, to }).filter(({ what }) => what !== "found" && !OF_RIVALS.includes(what)), bases = rows.length ? normalizeSpace(after.hisSpace).bases : [];
  for (const colony of rows.filter((row) => row.what === "colony")) {
    const base = bases.find((one) => one.colony === colony.id), stands = base ? rows.findIndex((row) => row.what === "founded" && row.id === base.id) : -1, at = rows.indexOf(colony);
    if (stands > at) rows.splice(at, 0, ...rows.splice(stands, 1));
  }
  return rows.map((row) => `${row.says}.`);
};
