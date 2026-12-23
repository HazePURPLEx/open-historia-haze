/*! Open Historia — where each of his robots is © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "On the map a squad is one marker with its number, at its job, its property or with him, or where he clicks. A place the map doesn't
// know leaves it off the map until he places it" (docs/integration/robots/plan.md, which HazePURPLEx said yes to, 2026-12-22 19:54).
//
// Worked out each time from its job (workers.js), never kept. Its place is read by name and by name alone, in this order: something of
// his or somebody he knows (lifeOnMap.js), a town or a building the map has, a province, a country, a town of his country named in it. One with no place goes by who it is
// with, and else is with him. Those away at a war are the war's (hisPart.js). Pure.
import { lifeOnMap } from "../../lifeOnMap.js";
import { applyWorkerOp, jobText, workersOf } from "../../workers.js";
import { countOf } from "../../workshopRecords.js";
import { partsOf } from "../../hisPart.js";
import { provinceOfBranch } from "../../ventureAbroad.js";
import { countryNamed, whereSaid } from "../whereSaid.js";

const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLowerCase().replace(/^the /, "");
const has = (whole, part) => ` ${whole.replace(/[^\p{L}\p{N}]+/gu, " ")} `.includes(` ${part.replace(/[^\p{L}\p{N}]+/gu, " ")} `);
// One of his by its name, or the only one whose name has all of it ("the warehouse", of "Warehouse in Deptford").
const oneNamed = (all, said) => {
  const key = fold(said);
  if (!key) return null;
  const same = all.find((one) => fold(one.name) === key);
  if (same) return same;
  const near = all.filter((one) => ["home", "business", undefined].includes(one.kind) && has(fold(one.name), key));
  return near.length === 1 ? near[0] : null;
};
// How many of each are at a war: { "<name>": n }.
const atWar = (world) => { const away = new Map(); for (const one of partsOf(world)) if (one.force && !one.coming) away.set(one.force.name, (away.get(one.force.name) || 0) + one.force.count); return away; };

// [{ name, count, say, little, big, id, lost }]: `id` the province it is in, "" where the map doesn't know (`lost`, the place it was told).
// `life`: lifeOnMap's { him, things, towns }.
export const robotsWhere = (world, { find = () => null, provinceAt = () => "", life = {} } = {}) => {
  const { him = null, things = [], towns = [] } = life, all = [...things, ...towns], away = atWar(world);
  const spot = (at) => (at && Number.isFinite(at.lng) && Number.isFinite(at.lat) ? provinceAt(at.lng, at.lat) : "");
  // ("Liverpool docks", "the Royal London Hospital": a place of his own country whose name is part of it, the longest there is.)
  const home = clean(world?.person?.home);
  const within = (text) => {
    const words = text.split(/[\s,]+/).filter(Boolean), named = (word) => /^\p{Lu}/u.test(word);
    for (let long = Math.min(4, words.length - 1); long > 0 && home; long -= 1) for (let from = 0; from + long <= words.length; from += 1) {
      const part = words.slice(from, from + long), id = part.every(named) ? spot(find(part.join(" "))) : "";
      if (id && id.split("|")[0] === home) return id;
    }
    return "";
  };
  const placed = (said) => {
    const text = clean(said), where = whereSaid(text), sure = where?.place && text.includes(",") && countryNamed(text.split(",").at(-1)) === where.country;
    // ("Normandy, France" is that and nothing else.)
    return spot(oneNamed(all, text)) || (sure ? provinceOfBranch(where) : "") || spot(find(text)) || (where ? provinceOfBranch(where) : "") || within(text);
  };
  return workersOf(world?.character).flatMap((robot) => {
    const count = countOf(robot) - (away.get(robot.name) || 0);
    if (robot.status === "broken" || robot.status === "building" || count <= 0) return [];
    const said = clean(robot.job?.place), id = said ? placed(said) : spot(oneNamed(all, robot.job?.with)) || spot(him);
    return [{ name: robot.name, count, say: clean(jobText(robot.job)), little: Boolean(robot.companion), big: robot.size === "giant" || robot.size === "colossus", id, lost: said && !id ? said : "" }];
  });
};
// Those whose place the map doesn't know, by name, for their page. None where there is no map to ask (`find`).
export const robotsLost = (world, { date = "", find = null } = {}) => (find ? robotsWhere(world, { find, provinceAt: () => "there", life: lifeOnMap(world, date, find) }).filter((one) => one.lost).map((one) => one.name) : []);

// --- Sent where he clicks -----------------------------------------------------------------------------------------------------
// i18n-ignore: a job, kept with the save and told to the AI in English.
const WAITS = "Waiting there";
// A province as a job's place: its name, and its country where that isn't his own or the name alone says somewhere else.
export const placeOfProvince = (id, home = "") => { const [country, name] = clean(id).split("|"), alone = whereSaid(name); return country === home && alone?.place === name && alone.country === country ? name : `${name}, ${country}`; };
// Those he can send: ready, and not all of them at a war.
export const canSend = (world) => { const away = atWar(world); return workersOf(world?.character).filter((robot) => robot.status === "ready" && countOf(robot) > (away.get(robot.name) || 0)); };
// A squad sent to a province, its job kept: { world, note } or { world, problem }.
export const withRobotsSent = (world, { id, name }, { date = "" } = {}) => {
  const robot = canSend(world).find((one) => one.name === name);
  if (!robot || !id) return { world, problem: "It isn't free to go." };
  const done = applyWorkerOp(world.character, "job", { name, place: placeOfProvince(id, clean(world?.person?.home)), ...(robot.job ? {} : { what: WAITS }) }, { date });
  return done.problem ? { world, problem: done.problem } : { world: { ...world, character: done.character }, note: done.note };
};
