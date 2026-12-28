/*! Open Historia — making the fighters he designs © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// He designs one on the Wars page, tells his Advisor, or writes it as an Action (docs/integration/units/plan.md, step 1). Made by a press
// or his Advisor they are paid for once and are ready on their day, as a firm or a robot is. An Action that says he has them gives him
// them that day, whatever he can pay, and takes nothing he hasn't got. What they cost a month is settled with the rest of what he pays
// (character.js settleCharacterPeriod): where he can't pay all of it nothing is taken, and nobody leaves.
//
//   [ARMY] do: make | name: Titans | what: … | type: enhanced | count: 4000 | good: attack 5, speed 4 | can: heal, night
//   [ARMY] do: lose | name: Titans | count: 500
//   army | do: make | … | action: <its id>          in a skip (warsTold.js splitArmyLines)
//
// By a line's named parts alone: his words are never read. Pure.
import { fortuneOf, withBuildsDone, withMoneyOut } from "./character.js";
import { EVERYBODY, withFormation } from "./formations.js";
import { compareGameDates, isGameDate } from "./gameDates.js";
import { CAN, comingOf, COUNT_MOST, GOOD, LOT_MOST, normalizeUnit, normalizeUnits, readyOf, readyOn, slugOf, UNIT_KINDS, unitNamed, UNITS_MOST, unitTerms, WAYS } from "./units.js";
import { applyWorkerOp } from "./workers.js";
import { countOf } from "./workshopRecords.js";

const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLowerCase();
const count = (value) => Number(value || 0).toLocaleString("en-GB");
export const pounds = (value) => `£${Math.round(value).toLocaleString("en-GB")}`;
const manyOf = (value, most = COUNT_MOST) => Math.min(most, Math.max(0, Math.floor(Number(clean(value).replace(/[,\s]/g, ""))) || 0));

// The parts of a line as a design: "attack 5, speed 4" and "heal, night", by the exact names they have here.
const NAMED = Object.freeze({ ...Object.fromEntries(Object.keys(GOOD).map((key) => [key, key])), defense: "defence", toughness: "tough" });
const goodSaid = (value) => Object.fromEntries(clean(value).split(/[,;]/).flatMap((part) => { const found = part.trim().match(/^([a-z]+)\s*[:=]?\s*(\d)$/i), key = found && NAMED[found[1].toLowerCase()]; return key ? [[key, Number(found[2])]] : []; }));
export const designOf = (row) => {
  const kind = Object.hasOwn(UNIT_KINDS, fold(row.type)) ? fold(row.type) : "other", usual = UNIT_KINDS[kind];
  return { name: row.name, what: row.what, kind, badge: usual.badge, way: Object.hasOwn(WAYS, fold(row.how)) ? fold(row.how) : usual.way, good: { ...usual.good, ...goodSaid(row.good) }, can: clean(row.can).split(/[,;]/).map(fold).filter((one) => Object.hasOwn(CAN, one)) };
};
// --- What the AI is told of them ---------------------------------------------------------------------------------------------------
// i18n-ignore: the model's own data and its instructions, never shown.
const cut = (text, most) => (text.length <= most ? text : `${text.slice(0, most - 1).replace(/\s+\S*$/, "").replace(/[\s.,;:]+$/, "")}…`);
// His own words, whole phrases of them where one fits: "Robots built from the plans I stole", not "Robots built from the plans I stole, silent…".
const phrase = (name, said, most) => {
  const whole = `${name}: ${said}`, ends = [...whole.slice(0, most + 1).matchAll(/[.,;](?=\s|$)/g)].map((end) => end.index).filter((at) => at > name.length + 2);
  return whole.length <= most ? whole : ends.length ? whole.slice(0, ends.at(-1)) : cut(whole, most);
};
const ENOUGH = 40;
// What his units are, in his words, in so many characters: "Titans: volunteers changed in my lab". The newest first; "" with none.
export const unitsSaid = (world, room = 150, head = "Fighters of his own making. ") => {
  const units = normalizeUnits(world?.hisUnits).filter((unit) => unit.what || unit.own).reverse();
  if (!units.length) return "";
  // (As many as there is room to say something of.)
  const many = Math.max(1, Math.min(3, units.length, Math.floor((room - head.length) / ENOUGH))), each = Math.floor((room - head.length) / many) - 2;
  return `${head}${units.slice(0, many).map((unit) => phrase(unit.name, [unit.what, unit.own].filter(Boolean).join("; ").replace(/[.]$/, ""), each)).join(". ")}.`.replaceAll("….", "…");
};
// How the Advisor makes some: in a line for one who has none yet, in full once he has.
export const unitsGrammar = (world, date = "") => {
  const units = normalizeUnits(world?.hisUnits);
  if (!units.length) return "Fighters he designs, when he asks for some: [ARMY] do: make | name: … | what: … | type: clone | count: … | good: attack 5, speed 3.";
  const has = units.slice(-6).map((unit) => { const more = comingOf(unit, date); return `${unit.name} (${[readyOf(unit, date), ...more.map((lot) => `${lot.count} on ${lot.ready}`)].join(", ")})`; }).join(", ");
  const how = "[ARMY] do: make | name: … | what: <his words> | type: human, enhanced, clone, robot or other | count: … | good: attack 5, defence 3, speed 4, toughness 5, cities 4, hidden 2 (1 to 5, a soldier 2) | can: heal, night, fly, water, dig. The game charges him and sets the day; more of one: name and count. do: lose | name | count: some go.";
  return `Units he designed: ${cut(has, 380 - how.length)}. ${how}`.replace("…. [", "… [");
};

// --- Made and let go ---------------------------------------------------------------------------------------------------------------
// `design`: a unit as units.js has it, and how many; one he has already is more of the same, whatever else is said of it.
// `his`: an Action of his says he has them. { world, unit, cost, ready, note } or { world, problem }.
export const withUnitsMade = (world, player, design, many, { date = "", his = false } = {}) => {
  const no = (problem) => ({ world, problem }), units = normalizeUnits(world?.hisUnits), had = unitNamed(units, design?.name), unit = had || normalizeUnit({ ...design, id: "", since: date, made: [] }), number = manyOf(many, his ? LOT_MOST : COUNT_MOST);
  if (!unit) return no("Give them a name, and nothing was made without one.");
  if (EVERYBODY.test(unit.name)) return no(`"${unit.name}" means everybody of yours: call them something else.`);
  // (His robots and his guards go by their names too, so two of one name couldn't be told apart when he sends them.)
  if (!had && !his && [...(world?.character?.builds || []), ...(world?.ventures?.ventures || [])].some((one) => fold(one?.name) === fold(unit.name))) return no(`You have a ${unit.name} already: call these something else.`);
  if (!number) return no(`Say how many ${unit.name} to make.`);
  if (!had && units.length >= UNITS_MOST) return no(`You have ${UNITS_MOST} kinds of unit already, the most there can be. Let one go first.`);
  const { price } = unitTerms(unit, number), holds = fortuneOf(world, player), short = Number.isFinite(holds) && holds !== null && holds < price;
  if (short && !his) return no(`${count(number)} ${unit.name} cost ${pounds(price)}, and you have ${pounds(holds)}. Nothing was made.`);
  const paid = short ? { world, paid: 0 } : withMoneyOut(world, player, { amount: price, text: `${count(number)} ${unit.name}`, date }), ready = his || !isGameDate(date) ? date : readyOn(unit, date);
  // (An id of its own, whatever others were called: `unit-titans`, `unit-titans-2`.)
  const ids = new Set(units.map((one) => one.id)), base = `unit-${slugOf(unit.name)}`;
  let id = had ? unit.id : base;
  for (let turn = 2; !had && ids.has(id); turn += 1) id = `${base}-${turn}`;
  const same = unit.made.find((lot) => lot.ready === ready), next = { ...unit, id, made: same ? unit.made.map((lot) => (lot === same ? { ...lot, count: lot.count + number } : lot)) : [...unit.made, { count: number, ready }] };
  return { world: { ...paid.world, hisUnits: normalizeUnits(had ? units.map((one) => (one.id === id ? next : one)) : [...units, next]) }, unit: next, cost: paid.paid || 0, ready, note: `${count(number)} ${unit.name}${his ? " are yours" : ` being made, for ${pounds(paid.paid || 0)}`}` };
};
// Fewer of one, or none, by his word: the newest go first. `away`: how many are in a war, who stay there.
export const withUnitsGone = (world, name, many = "", { away = 0 } = {}) => {
  const units = normalizeUnits(world?.hisUnits), unit = unitNamed(units, name), all = readyOf(unit), whole = !clean(many) || EVERYBODY.test(clean(many)), number = Math.min(all - away, whole ? all : manyOf(many));
  if (unit && !whole && !manyOf(many)) return { world, problem: `Say how many ${unit.name}, in figures.` };
  if (!unit) return { world, problem: `You have no unit called "${clean(name) || "?"}".` };
  if (number <= 0) return { world, problem: `${unit.name} are away at a war. Bring them home first.` };
  let left = number;
  const made = [...unit.made].reverse().map((lot) => { const gone = Math.min(left, lot.count); left -= gone; return { ...lot, count: lot.count - gone }; }).filter((lot) => lot.count).reverse(), rest = made.length ? units.map((one) => (one.id === unit.id ? { ...one, made } : one)) : units.filter((one) => one.id !== unit.id);
  const { hisUnits: _had, ...bare } = world;
  return { world: rest.length ? { ...world, hisUnits: rest } : bare, note: `${count(number)} ${unit.name}: gone` };
};
// Those an Action of his sends who weren't there when he wrote it (hisPart.js neededFor): as many of them as it says are there that day, for "Actions happen
// exactly as written". Those still being made come first, and nothing more is paid for any of them. `row.count`: how many there have to be, away ones among them.
export const withForceThere = (world, row) => {
  if (row.kind === "units") {
    const units = normalizeUnits(world?.hisUnits), unit = units.find((one) => one.id === row.id) || unitNamed(units, row.name);
    let left = unit ? row.count - readyOf(unit, row.date) : 0;
    if (left <= 0) return { world };
    const early = new Map(comingOf(unit, row.date).sort((a, b) => compareGameDates(a.ready, b.ready)).map((lot) => { const now = Math.min(left, lot.count); left -= now; return [lot, now]; })), more = row.count - readyOf(unit, row.date);
    const made = [...unit.made.map((lot) => (early.has(lot) ? { ...lot, count: lot.count - early.get(lot) } : lot)).filter((lot) => lot.count), { count: more, ready: row.date }];
    return { world: { ...world, hisUnits: normalizeUnits(units.map((one) => (one === unit ? { ...one, made } : one))) } };
  }
  if (row.kind === "guards") {
    const firms = Array.isArray(world?.ventures?.ventures) ? world.ventures.ventures : [], is = (firm) => (firm.id || firm.name) === row.id && (Number(firm.staff) || 0) < row.count;
    return firms.some(is) ? { world: { ...world, ventures: { ...world.ventures, ventures: firms.map((firm) => (is(firm) ? { ...firm, staff: row.count } : firm)) } } } : { world };
  }
  const is = (build) => (build.id || build.name) === row.id, was = (world?.character?.builds || []).find(is);
  if (!was) return { world };
  const sooner = { possessions: [], ...world.character, builds: world.character.builds.map((build) => (build !== was ? build : { ...build, ...(build.status === "building" ? { ready: row.date } : {}), ...(build.coming ? { coming: { ...build.coming, ready: row.date } } : {}) })) }, there = withBuildsDone(sooner, row.date), build = there.builds.find(is);
  return { world: { ...world, character: build && countOf(build) < row.count ? applyWorkerOp(there, "count", { name: build.name, quantity: String(row.count) }, { date: row.date }).character : there } };
};
// (One whose leader is gone by the end of the turn is his to lead.)
const formed = (world, formation) => { const done = withFormation(world, formation, []); return done.problem ? withFormation(world, { ...formation, leader: "" }, []) : done; };
// What his Actions made and let go in a skip (warsTold.js splitArmyLines), on the world the turn leaves: { world, problems }.
export const settleUnits = (world, player, rows) => (Array.isArray(rows) ? rows : []).reduce((state, row) => {
  const done = row.do === "there" ? withForceThere(state.world, row) : row.do === "form" ? formed(state.world, row.formation) : row.do === "lose" ? withUnitsGone(state.world, row.name, row.count) : withUnitsMade(state.world, player, row.design, row.count, { date: row.date, his: true });
  return { world: done.world, problems: done.problem ? [...state.problems, done.problem] : state.problems };
}, { world, problems: [] });
