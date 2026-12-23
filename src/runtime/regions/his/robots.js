/*! Open Historia — where each of his robots is © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "On the map a squad is one marker with its number, at its job, its property or with him, or where he clicks. A place the map doesn't
// know leaves it off the map until he places it" (docs/integration/robots/plan.md, which HazePURPLEx said yes to, 2026-12-22 19:54).
//
// Worked out each time from its job (workers.js), never kept. A place is read by its name alone, and one that could be somewhere else is
// left off: a wrong place is worse than none. In this order: something of his; a town, a province or a building where he lives or is; a
// country; a big city or a province anywhere; something of his whose name has every word of it; a place that is the one name in it
// ("the docks at Hull"). "Paris, Texas" is in Texas. One with no place goes by who it is with, where the map has them, and else is with
// him. Those away at a war are the war's (hisPart.js). Pure.
import { lifeOnMap } from "../../lifeOnMap.js";
import { applyWorkerOp, jobText, workersOf } from "../../workers.js";
import { countOf } from "../../workshopRecords.js";
import { partsOf } from "../../hisPart.js";
import { provinceOfBranch } from "../../ventureAbroad.js";
import { countryNamed, whereSaid } from "../whereSaid.js";
import { isPlaceName, placeAbroad, placeWithin, provincesOf } from "../provinces.js";

const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLowerCase().replace(/^(the|his|my|your) /, "");
const wordsOf = (value) => fold(value).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const HIS = new Set(["home", "business", "vehicle"]);
const LONG = 4; // letters of a word that says which of his it is
const HUGE = 1500000; // people of a city anybody anywhere means by its name
const exactly = (all, said) => { const key = fold(said); return key ? all.find((one) => fold(one.name) === key) || null : null; };
// The only one whose name has every such word ("his penthouse in Mayfair", of "Mayfair penthouse").
const onlyWith = (all, said) => { const words = wordsOf(said).filter((word) => word.length >= LONG); if (!words.length) return null; const near = all.filter((one) => { const own = wordsOf(one.name); return words.every((word) => own.includes(word)); }); return near.length === 1 ? near[0] : null; };
// How many of each are at a war, by the id its order has (hisPart.js): a new name changes nothing. `going`: with those ordered off too.
const atWar = (world, going = false) => { const away = new Map(); for (const one of partsOf(world)) if (one.force?.kind === "robots" && (going || !one.coming)) away.set(one.force.id, (away.get(one.force.id) || 0) + one.force.count); return away; };
const homeCount = (robot, away) => countOf(robot) - (away.get(robot.id || robot.name) || 0);

// (name) => the province it is in, or "".
const readerOf = (world, { find, provinceAt, him, things, towns }) => {
  const spot = (at) => (at && Number.isFinite(at.lng) && Number.isFinite(at.lat) ? provinceAt(at.lng, at.lat) : ""), landOf = (id) => id.split("|")[0];
  const own = [...things.filter((one) => HIS.has(one.kind)), ...towns], home = clean(world?.person?.home), lands = [...new Set([home, landOf(spot(him))].filter(Boolean))];
  // (Somebody in Britain who says Washington, Boston or Perth means the big one.)
  const near = (name) => {
    const far = placeAbroad(name, HUGE);
    for (const land of lands) { const place = placeWithin(name, land); if (place) return far && far.people > 20 * place.people && landOf(far.id) !== land ? far.id : place.id; }
    const found = spot(find(name));
    return found && lands.includes(landOf(found)) ? found : "";
  };
  const renamed = (name) => provincesOf(world).find((one) => one.name !== one.id.split("|")[1] && fold(one.name) === fold(name))?.id || "";
  const country = (name) => { const land = countryNamed(name); return land ? provinceOfBranch({ country: land, place: "" }) : ""; };
  // (What the map has that no list of places does: a town he founded.)
  const other = (name) => (isPlaceName(name) ? "" : spot(find(name)));
  const one = (name) => near(name) || renamed(name) || country(name) || placeAbroad(name)?.id || other(name);
  // The one name in it, where there is one: "Liverpool docks" and "the port of Rotterdam" have a town for theirs, and "Oxford Street",
  // "the Duke of Wellington" and "Marks and Spencer" don't.
  const inside = (text) => {
    const runs = [""];
    for (const word of text.replace(/^(the|his|my|your|a|an) /i, "").split(" ")) if (/^\p{Lu}/u.test(word)) runs[runs.length - 1] = `${runs.at(-1)} ${word}`.trim(); else if (runs.at(-1)) runs.push("");
    const said = runs.filter(Boolean);
    return said.length === 1 ? near(said[0]) || placeAbroad(said[0])?.id || "" : "";
  };
  return (said) => {
    const text = clean(said), key = fold(text);
    if (!key) return "";
    const mine = spot(exactly(own, text));
    if (mine) return mine;
    if (["home", "at home", "here", "at his home"].includes(key)) return spot(him);
    const pinned = find(text);
    if (pinned?.spot && spot(pinned)) return spot(pinned);
    // "Newcastle, Australia": there, or nowhere he can be shown.
    const parts = text.split(",").map(clean).filter(Boolean), land = parts.length > 1 ? countryNamed(parts.at(-1)) : "";
    if (land) { for (const part of parts.slice(0, -1)) { const place = placeWithin(part, land); if (place) return place.id; } const where = whereSaid(text); return where?.place && where.country === land ? provinceOfBranch(where) : ""; }
    if (parts.length > 1) {
      // "Paris, Texas", "St James's Park, Newcastle": something of his, or in the last place said. A name there that nobody knows says it
      // is somewhere else than the first name alone would.
      const id = parts.map((part) => spot(exactly(own, part))).find(Boolean) || one(parts.join(" ")) || one(parts.at(-1));
      if (id || /^\p{Lu}/u.test(parts.at(-1))) return id || "";
    }
    return one(parts[0] || "") || spot(onlyWith(own, text)) || inside(parts[0] || "");
  };
};

// [{ name, count, say, little, big, id, lost }]: `id` the province it is in, "" where the map doesn't know (`lost`, the place it was told).
// `life`: lifeOnMap's { him, things, towns }.
export const robotsWhere = (world, { find = () => null, provinceAt = () => "", life = {} } = {}) => {
  const { him = null, things = [], towns = [] } = life, away = atWar(world), placed = readerOf(world, { find, provinceAt, him, things, towns });
  const spot = (at) => (at && Number.isFinite(at.lng) && Number.isFinite(at.lat) ? provinceAt(at.lng, at.lat) : ""), people = things.filter((one) => !HIS.has(one.kind));
  return workersOf(world?.character).flatMap((robot) => {
    const count = homeCount(robot, away);
    if (robot.status === "broken" || robot.status === "building" || count <= 0) return [];
    const said = clean(robot.job?.place), beside = clean(robot.job?.with), id = said ? placed(said) : (beside && (spot(exactly(things, beside)) || spot(onlyWith(people, beside)))) || spot(him);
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
// Those he can send: ready, and not all of them at a war or on their way. [{ id, name, count }], `count` how many are free.
export const canSend = (world) => { const away = atWar(world, true); return workersOf(world?.character).filter((robot) => robot.status === "ready").map((robot) => ({ id: robot.id, name: robot.name, job: robot.job, count: homeCount(robot, away) })).filter((robot) => robot.count > 0); };
// A squad sent to a province, its job kept: { world, note } or { world, problem }.
export const withRobotsSent = (world, { id, name }, { date = "" } = {}) => {
  const robot = canSend(world).find((one) => one.name === name);
  if (!robot || !id) return { world, problem: "It isn't free to go." };
  const done = applyWorkerOp(world.character, "job", { name, place: placeOfProvince(id, clean(world?.person?.home)), ...(robot.job ? {} : { what: WAITS }) }, { date });
  return done.problem ? { world, problem: done.problem } : { world: { ...world, character: done.character }, note: done.note };
};
