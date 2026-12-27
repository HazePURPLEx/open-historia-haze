/*! Open Historia — his colonies: districts, people, and what they make © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// `age.colonies`: [{ id, name, place, site, spot, good, since, base, run, calling, own, people, bit, plots, next, coming }]
//
//   people   how many live there             bit      what was left under one person, in thousandths, for the month after
//   plots    [{ at, what, since, on, was }]  a district on a plot (plots.js), begun and ready on a day; `was`: what it takes the place of
//   next     [{ at, what }]                  what he has chosen and could not pay for yet: it waits, and is begun on the first of a month he can
//   coming   [{ people, on }]                people on their way          run      an id in his circle, "robots" or ""
//   calling  what it is for (CALLINGS)       own      false: whoever runs it builds it by herself
//
// It grows by itself: on the first of each month there are births, and people who want to live there come. Everything a colony does is a sum over what
// stands on its plots, so a save keeps no figure that could go wrong. Nothing is ever lost, breaks, or is worse for where it stands; nobody ever leaves.
// EVERY SIZE HERE IS A FIRST GUESS. Nothing of it is told to the AI. Pure.
import { fortuneOf } from "../../character.js";
import { addGameDays, isGameDate } from "../../gameDates.js";
import { clean, normalizeSpace } from "../atWork.js";
import { placeSaid } from "../places.js";
import { KEEP, KEEP_FAR, knows, lift, makes, pay, priceOf, two, VISITORS, VISITORS_FAR, wayOf, WAYS_UP, waysTo } from "../program.js";
import { canCarry, readyToCarry, withCarried, seedsOf } from "./carry.js";
import { DISTRICT_KEYS, DISTRICTS, districtOf } from "./districts.js";
import { barsOf, giftsOf } from "./green.js";
import { shipsAt } from "./fleets.js";
import { runnerOf, whoCanRun } from "./people.js";
import { besidePlot, isPlot, plotsWithin, standsOn } from "./plots.js";
import { ageOf, newAgeId, told, withAge, withAgeOn } from "./record.js";
import { GOODS, goodOf } from "./spots.js";

export { DISTRICTS };
const list = (value) => (Array.isArray(value) ? value : []);
const count = (value) => Math.round(value).toLocaleString("en-GB");

// What it is, by how many live there. `homes`: how many one district of homes holds; `price`: how much bigger what is built there is.
export const STAGES = Object.freeze([
  { key: "camp", name: "Camp", people: 0, rings: 1, homes: 60, price: 1, soldiers: 50 },
  { key: "outpost", name: "Outpost", people: 100, rings: 1, homes: 300, price: 1, soldiers: 200 },
  { key: "town", name: "Town", people: 1e3, rings: 2, homes: 8e3, price: 2, soldiers: 1e3 },
  { key: "city", name: "City", people: 5e4, rings: 3, homes: 8e5, price: 5, soldiers: 1e4 },
  { key: "world", name: "World", people: 1e7, rings: 4, homes: 6e7, price: 15, soldiers: 1e5 },
  { key: "homeworld", name: "Homeworld", people: 1e9, rings: 4, homes: 5e8, price: 50, soldiers: 1e6 },
].map(Object.freeze));
export const stageOf = (people) => STAGES.findLast((stage) => people >= stage.people) || STAGES[0];
// What it is for, from a town on: that kind of district does twice as much.
export const CALLINGS = Object.freeze({
  factory: { name: "Factory", what: "works" }, farm: { name: "Farm", what: "farm" }, science: { name: "Science", what: "lab" },
  fortress: { name: "Fortress", what: "garrison" }, paradise: { name: "Paradise", what: "park" }, trade: { name: "Trade", what: "port" },
});
const TOWN = STAGES.findIndex(({ key }) => key === "town");
export const mayChoose = (colony) => colony.people >= STAGES[TOWN].people;

// --- As it is kept -----------------------------------------------------------------------------------------------------------------------
const read = new WeakMap();
const colonyRow = (raw) => {
  if (read.has(raw)) return read.get(raw);
  const plots = list(raw.plots).filter((one, n, all) => isPlot(one?.at) && districtOf(one.what) && isGameDate(one.on) && all.findIndex((other) => other?.at === one.at) === n), room = Math.max(0, Math.floor(Number(raw.people)) || 0);
  const made = { ...raw, name: clean(raw.name) || "The colony", site: clean(raw.site), run: clean(raw.run), calling: CALLINGS[raw.calling] ? raw.calling : "", own: raw.own !== false, people: room, bit: Math.max(0, Math.min(999, Math.floor(Number(raw.bit)) || 0)), plots, next: list(raw.next).filter((one) => isPlot(one?.at) && districtOf(one.what)), coming: list(raw.coming).filter((one) => isGameDate(one?.on) && one.people > 0) };
  read.set(raw, made); return made;
};
// His colonies that stand on a day (all of them, with no day), each part of a row there.
export const coloniesOf = (world, date = "") => ageOf(world).colonies.filter((one) => one && isGameDate(one.since) && (!date || one.since <= date)).map(colonyRow);
export const colonyBy = (world, id) => coloniesOf(world).find((one) => one.id === id) || null;
const withRow = (world, id, change, pressed = "") => (pressed ? withAgeOn : (now, _date, how) => withAge(now, how))(world, pressed, (age) => ({ colonies: age.colonies.map((one) => (one.id === id ? tidy({ ...one, ...change(colonyRow(one)) }) : one)) }));
// (A row keeps nothing that says nothing.)
const tidy = ({ bit, coming, ...one }) => ({ ...one, ...(bit ? { bit } : {}), ...(coming?.length ? { coming } : {}) });

// --- What each district does ------------------------------------------------------------------------------------------------------------------
const BESIDE = 0.25;
// How much a plot does, 1 for a district by itself: a quarter more beside what it is better beside, for a Power district beside it and for the ground, and
// double where the colony is for that.
const doing = new WeakMap();
const standing = (colony, date) => {
  const kept = doing.get(colony); if (kept?.date === date) return kept.all;
  const what = new Map(), good = GOODS[goodOf(colony)]?.what || ""; for (const plot of colony.plots) { const now = standsOn(plot, date); if (now) what.set(plot.at, now); }
  const all = new Map([...what].map(([at, own]) => { const by = besidePlot(at).map((one) => what.get(one)), { better } = districtOf(own); return [at, { what: own, does: (1 + (better.some((one) => by.includes(one)) ? BESIDE : 0)) * (1 + (own !== "power" && by.includes("power") ? BESIDE * (good === "power" ? 1 + BESIDE : 1) : 0)) * (1 + (own === good ? BESIDE : 0)) * (colony.calling && CALLINGS[colony.calling].what === own && mayChoose(colony) ? 2 : 1) }]; }));
  doing.set(colony, { date, all }); return all;
};
// { what, does } on one plot, or null.
export const plotOn = (colony, at, date) => standing(colony, date).get(at) || null;
// All of one kind together: 0 for none, 2.25 for one by itself and one beside what it likes.
export const doesOf = (colony, what, date) => [...standing(colony, date).values()].reduce((sum, one) => sum + (one.what === what ? one.does : 0), 0);
// What a district put on a free plot would do there, and why: { does, beside, power, ground }.
export const wouldDo = (colony, at, what, date) => {
  const by = besidePlot(at).map((one) => plotOn(colony, one, "9999-12-31")?.what), liked = districtOf(what).better.filter((one) => by.includes(one)), row = { ...colony, plots: [...colony.plots.filter((one) => one.at !== at), { at, what, since: date, on: date }] };
  return { does: plotOn(row, at, "9999-12-31").does, beside: liked, power: what !== "power" && by.includes("power"), ground: GOODS[goodOf(colony)]?.what === what };
};

// --- Room, money and people -----------------------------------------------------------------------------------------------------------------------
// (What he has found counts from the first of the month after, so that the money of a month is one sum however a skip is cut.)
const month1 = (date) => `${date.slice(0, -2)}01`;
const ROOM_AT_FIRST = 6, MOST_HEADS = 200;
export const roomOf = (world, colony, date) => { const gifts = giftsOf(barsOf(world, colony.place, date)); return Math.floor((ROOM_AT_FIRST + doesOf(colony, "homes", date) * stageOf(colony.people).homes) * gifts.room); };
// Heads as money counts them: each of the first two hundred, and ever less for each after that, because a city does things together.
const heads = (people) => (people <= MOST_HEADS ? people : MOST_HEADS * (people / MOST_HEADS) ** 0.25);
// Pounds a month: { makes, costs }.
export const moneyOf = (world, colony, date) => {
  const on = month1(date), has = (name) => knows(world, name, on), gifts = giftsOf(barsOf(world, colony.place, date)), all = (what) => doesOf(colony, what, date), works = all("works");
  const orbital = has("Orbital Works") ? 2 : 1, made = (works + all("mine") * 0.6) * heads(colony.people) * 6e4 * orbital + all("park") * (VISITORS[colony.place] || VISITORS_FAR) * (heads(colony.people) > MOST_HEADS ? heads(colony.people) / MOST_HEADS : 1);
  // (A Works pays for the six who run it. From an outpost on, what is needed is made there and not flown up.)
  const plants = [...standing(colony, date).values()].filter((one) => one.what === "works").length, keep = stageOf(colony.people).key === "camp" ? WAYS_UP[wayOf(world, on)].keep : 1;
  const costs = gifts.free || has("City Gardens") ? 0 : Math.max(0, heads(colony.people) - 6 * plants) * (KEEP[colony.place] || KEEP_FAR) * keep * (has("Living off the Land") ? 0.8 : 1) / (1 + all("farm") * 0.5) / (1 + (gifts.water ? Math.max(1, all("water")) : all("water")) / 3);
  return { makes: made, costs };
};
// How many more there are after a month, in thousandths of a person: { born, come }.
export const growthOf = (world, colony, date) => {
  const farms = doesOf(colony, "farm", date), parks = doesOf(colony, "park", date);
  return { born: colony.people * (2.5 + Math.min(2.5, farms)), come: colony.people * Math.min(150, 20 + 25 * parks) + 2000 * parks };
};
export const soldiersOf = (colony, date) => Math.round(doesOf(colony, "garrison", date) * stageOf(colony.people).soldiers);
// How many plots there are to build on: by what it has grown to, and past the first seven only under Domes (or where nobody needs one).
export const plotsOf = (world, colony, date) => { const stage = stageOf(colony.people); return plotsWithin(stage.rings > 1 && !knows(world, "Domes", date) && !giftsOf(barsOf(world, colony.place, date)).open ? 1 : stage.rings); };
export const freePlots = (world, colony, date) => { const taken = new Set(colony.plots.map((one) => one.at)); return Array.from({ length: plotsOf(world, colony, date) }, (_, at) => at).filter((at) => !taken.has(at)); };
// Everything the page shows of one on a day.
export const colonyOn = (world, colony, date) => {
  const stage = stageOf(colony.people), after = STAGES[STAGES.indexOf(stage) + 1] || null, { makes: made, costs } = moneyOf(world, colony, date), { born, come } = growthOf(world, colony, date), room = roomOf(world, colony, date), left = Math.max(0, room - colony.people);
  return { stage, after, room, made, costs, born: Math.min(left, Math.floor(born / 1000)), come: Math.min(Math.max(0, left - Math.floor(born / 1000)), Math.floor(come / 1000)), size: plotsOf(world, colony, date), free: freePlots(world, colony, date), built: colony.plots.length, soldiers: soldiersOf(colony, date) };
};

// --- For the others: ships (fleets.js), research (tree.js), war -------------------------------------------------------------------------------------
// The colonies with one or more of a district that is ready: [{ id, name, place, does }]. "shipyard" builds ships there, "port" turns them round quicker,
// "water" fuels them, "lab" helps the space tree, "garrison" has soldiers.
export const withKind = (world, what, date) => coloniesOf(world, date).map((one) => ({ id: one.id, name: one.name, place: one.place, does: doesOf(one, what, date) })).filter((one) => one.does > 0);

// --- Building --------------------------------------------------------------------------------------------------------------------------------------
const PRICE = Object.freeze({ homes: 15e6, farm: 10e6, water: 12e6, power: 12e6, mine: 15e6, works: 20e6, lab: 10e6, shipyard: 30e6, port: 20e6, garrison: 20e6, park: 25e6, air: 20e6 });
export const priceOfDistrict = (world, colony, what, date) => {
  const stage = stageOf(colony.people), gifts = giftsOf(barsOf(world, colony.place, date)), mines = doesOf(colony, "mine", date);
  return two((PRICE[what] * stage.price * makes(world) * (knows(world, "Moon Mines", date) ? 2 / 3 : 1) * gifts.build) / (1 + 0.15 * mines) + (stage.key === "camp" ? lift(world, colony.place, 1, date) : 0));
};
// The day one begun on a day is ready. A camp's comes from the Earth, on the next ship; from an outpost on it is made there. With a Builder at that world
// it takes half as long.
export const readyOn = (world, colony, date) => {
  const stage = stageOf(colony.people), days = (STAGES.indexOf(stage) < TOWN ? 30 : 60) * (knows(world, "Self-Building Machines", date) ? 0.5 : 1) * (shipsAt(world, colony.place, "builder", date) ? 0.5 : 1);
  return addGameDays(stage.key === "camp" ? waysTo(world, colony.place, date, { people: true })[0]?.arrives || date : date, Math.ceil(days));
};
const begun = (colony, { at, what }, date, on) => { const old = colony.plots.find((one) => one.at === at), was = old ? standsOn(old, date) : ""; return { plots: [...colony.plots.filter((one) => one.at !== at), { at, what, since: date, on, ...(was ? { was } : {}) }].sort((a, b) => a.at - b.at), next: colony.next.filter((one) => one.at !== at) }; };
const NOBODY = "Nobody lives there yet.";
// A district on a plot. `colony`: its id, or a base's, which becomes a colony by it. What he can't pay for with `wait` is kept for the day he can.
export const withDistrict = (world, player, { colony: id = "", at = 0, what = "", wait = false } = {}, when) => {
  const carried = asColony(world, id, when.date);
  if (carried.problem) return { world, problem: carried.problem };
  const colony = colonyBy(carried.world, carried.id), old = colony?.plots.find((one) => one.at === at);
  if (!colony || colony.since > when.date) return { world, problem: NOBODY };
  if (!districtOf(what)) return { world, problem: "Choose what to build." };
  if (!isPlot(at) || at >= plotsOf(carried.world, colony, when.date)) return { world, problem: "There is no plot there yet." };
  if (old?.on > when.date) return { world, problem: `${districtOf(old.what).name} is being built there.` };
  if (old?.what === what) return { world, problem: "It stands there already." };
  const cost = priceOfDistrict(carried.world, colony, what, when.date), paid = pay(carried.world, player, cost, `${colony.name}: ${districtOf(what).name.toLowerCase()}`, when.date);
  if (paid.problem && !wait) return { world, problem: paid.problem };
  if (paid.problem) return { world: withRow(carried.world, colony.id, ({ next }) => ({ next: [...next.filter((one) => one.at !== at), { at, what }] }), when.date), id: colony.id, waits: true };
  const on = readyOn(carried.world, colony, when.date);
  return { world: withRow(paid.world, colony.id, (now) => begun(now, { at, what }, when.date, on), when.date), id: colony.id, on, cost };
};
// What waits for the money, taken back.
export const withoutNext = (world, id, at, when) => ({ world: withRow(world, id, ({ next }) => ({ next: next.filter((one) => one.at !== at) }), when.date) });

// What whoever runs it builds next, and what he is shown first: { at, what, why }, `why` "full" (homes: hardly any room), "lacks" (it has none) or "".
// Enough homes first, one each of what everybody needs, then by what the colony is for.
const LIKES = Object.freeze({ homes: 5, works: 3, farm: 2, park: 2, mine: 1.5, power: 1.5, lab: 1, water: 1, air: 1, garrison: 0.5, shipyard: 0.5, port: 0.5 }), FIRST = ["homes", "works", "farm", "water", "park"];
export const chooses = (world, colony, date) => {
  const free = freePlots(world, colony, date).filter((at) => !colony.next.some((one) => one.at === at)); if (!free.length) return null;
  const gifts = giftsOf(barsOf(world, colony.place, date)), has = Object.fromEntries(DISTRICT_KEYS.map((key) => [key, colony.plots.filter((one) => one.what === key).length])), later = { ...colony, plots: colony.plots.map((one) => ({ ...one, on: date })) };
  const skip = (key) => (key === "water" && gifts.water) || (key === "air" && gifts.free), full = colony.people >= roomOf(world, later, date) * 0.6, likes = (key) => LIKES[key] * (colony.calling && CALLINGS[colony.calling].what === key ? 4 : 1);
  const needs = full && has.homes < colony.plots.length * 0.6 + 1, lacks = FIRST.find((key) => !has[key] && !skip(key));
  const what = needs ? "homes" : lacks || DISTRICT_KEYS.filter((key) => !skip(key)).reduce((best, key) => ((has[key] + 1) / likes(key) < (has[best] + 1) / likes(best) ? key : best));
  // (Where it does the most, and does the most for what is beside it; the nearest to the middle of those.)
  const worth = (at) => wouldDo(later, at, what, date).does + besidePlot(at).reduce((sum, one) => { const by = plotOn(later, one, date); return sum + (by && (what === "power" || districtOf(by.what).better.includes(what)) ? 0.2 : 0); }, 0);
  return { at: free.reduce((best, at) => (worth(at) > worth(best) + 1e-9 ? at : best)), what, why: needs ? "full" : lacks ? "lacks" : "" };
};

// --- Who runs it, and what it is for ----------------------------------------------------------------------------------------------------------------------
// Somebody of his circle who can (people.js), his robots, or nobody.
export { whoCanRun };
export const withRunner = (world, id, run, when) => {
  const who = runnerOf(world, run, when.date);
  if (who === null || !colonyBy(world, id)) return { world, problem: "They can't go." };
  return { world: withRow(world, id, () => ({ run: who, ...(who ? {} : { own: true }) }), when.date) };
};
// Whether he builds it himself, or leaves it to whoever runs it.
export const withOwnHand = (world, id, own, when) => (own || colonyBy(world, id)?.run ? { world: withRow(world, id, () => ({ own }), when.date) } : { world, problem: "Choose who runs it first." });
export const withCalling = (world, id, calling, when) => { const colony = colonyBy(world, id); return !colony || (calling && !CALLINGS[calling]) ? { world, problem: "Choose what it is for." } : !mayChoose(colony) ? { world, problem: "It has to be a town first." } : { world: withRow(world, id, () => ({ calling: calling || "" }), when.date) }; };
export const withColonyName = (world, id, name, when) => (clean(name, 40) ? { world: withRow(world, id, () => ({ name: clean(name, 40) }), when.date) } : { world, problem: "Give it a name." });

// --- People -------------------------------------------------------------------------------------------------------------------------------------------------
const grew = (was, now, on) => { const stage = stageOf(now.people); return stage === stageOf(was.people) || STAGES.indexOf(stage) < STAGES.indexOf(stageOf(was.people)) ? null : { on, what: "stage", id: now.id, stage: stage.key, says: `${now.name} is ${/^[aeiou]/i.test(stage.name) ? "an" : "a"} ${stage.name.toLowerCase()} now, with ${count(now.people)} people` }; };
// People who are there from a day on, however they came (an Ark, a gate): nobody is turned away, room or not. { world, happened }.
export const withPeople = (world, id, many, day) => { const was = colonyBy(world, id), more = Math.max(0, Math.floor(many)); if (!was || !more) return { world, happened: [] }; const row = grew(was, { ...was, people: was.people + more }, day); return { world: withAge(withRow(world, id, () => ({ people: was.people + more })), (age) => told(age, row)), happened: row ? [row] : [] }; };
export const SHIPLOAD = 100;
// People sent from the Earth on the next ship, up to a hundred: they are there the day it lands.
export const withSettlers = (world, player, { colony: id = "", many = 10 } = {}, when) => {
  const colony = colonyBy(world, id), number = Math.max(1, Math.min(SHIPLOAD, Math.floor(Number(many)) || 1)), go = colony && waysTo(world, colony.place, when.date, { people: true })[0];
  if (!go) return { world, problem: colony ? "Nothing you have can reach it." : NOBODY };
  const cost = priceOf.people(world, colony.place, number, when.date), paid = pay(world, player, cost, `${colony.name}: ${count(number)} more people`, when.date);
  return paid.problem ? { world, problem: paid.problem } : { world: withRow(paid.world, id, ({ coming }) => ({ coming: [...coming, { people: number, on: go.arrives > when.date ? go.arrives : addGameDays(when.date, 1) }] }), when.date), on: go.arrives, cost };
};
// A colony from nothing, on a day (an Ark that has landed): { world, id }. One of a base of his is carry.js's.
export const withColony = (world, { name, place, site = "", spot = null, good = "", people = 6, run = "" }, date) => { const id = newAgeId(world, "colony"), start = Math.max(people, seedsOf(world, date)); return { world: withAge(world, (age) => ({ colonies: [...age.colonies, { id, name: clean(name, 40) || "The colony", place, site, spot: spot || { lng: 0, lat: 0 }, ...(GOODS[good] ? { good } : {}), since: date, base: "", run, calling: "", own: true, people: start, plots: [], next: [] }] })), id }; };

// --- Its days (parts.js) ---------------------------------------------------------------------------------------------------------------------------------------
const nextMonth = (from) => month1(addGameDays(month1(from), 32));
const soonest = (days, from) => days.filter((day) => day > from).sort()[0] || "";
// Each month: births, and those who come to live there; then what waits, and what she builds.
const monthOver = (world, id, day) => { const was = colonyBy(world, id), left = roomOf(world, was, day) - was.people, { born, come } = growthOf(world, was, day), all = Math.round(born + come) + was.bit, more = Math.max(0, Math.min(left, Math.floor(all / 1000))); return withRow(world, id, () => ({ people: was.people + more, bit: left > more ? all % 1000 : 0 })); };
const building = (world, id, day, player, purse) => {
  let next = world;
  const begin = (one) => { const now = colonyBy(next, id), cost = priceOfDistrict(next, now, one.what, day); if (cost > purse.left) return false; const paid = pay(next, player, cost, `${now.name}: ${districtOf(one.what).name.toLowerCase()}`, day); if (paid.problem) return false; purse.left -= cost; next = withRow(paid.world, id, (row) => begun(row, one, day, readyOn(next, now, day))); return true; };
  for (const one of colonyBy(next, id).next) if (!begin(one)) break;
  const now = colonyBy(next, id);
  // (She builds one a month in a camp and more as it grows, and never spends more than a tenth of what he has on one.)
  if (!now.own && now.run) for (let turn = 0; turn < stageOf(now.people).rings; turn += 1) { const one = chooses(next, colonyBy(next, id), day); if (!one || priceOfDistrict(next, colonyBy(next, id), one.what, day) > purse.left / 10 || !begin(one)) break; }
  return next;
};
export const COLONIES = Object.freeze({
  key: "colonies",
  // (What he has as a skip begins, for what waits and for what she builds: the skip's own takings are paid at its end.)
  begin: (world, player, from) => { const holds = fortuneOf(world, player); return { purse: { left: Number.isFinite(holds) && holds !== null ? holds : Infinity }, lands: normalizeSpace(world?.hisSpace).bases.filter(canCarry).map((base) => base.since), from, late: knows(world, "Domes", from) && readyToCarry(world, from).length > 0 }; },
  // (Somebody whose ship came in as he pressed something, and a base that could have been a colony already: the day after.)
  nextDay: (age, from, kept) => (age.colonies.some((one) => list(one.coming).some((row) => row.on <= from)) || (kept?.late && kept.from === from) ? addGameDays(from, 1) : soonest([...(kept?.lands || []), ...(age.colonies.length ? [nextMonth(from)] : []), ...age.colonies.flatMap((one) => [...list(one.plots).map((plot) => plot.on), ...list(one.coming).map((row) => row.on)])], from)),
  onDay: (world, day, { player, kept }) => {
    const happened = []; let next = world;
    const tell = (row) => { if (row) { happened.push(row); next = withAge(next, (age) => told(age, row)); } };
    // Under Domes every base of his on solid ground is a colony.
    if (knows(next, "Domes", day)) for (const base of readyToCarry(next, day)) { const done = withCarried(next, base.id, day); if (!done.problem) { next = done.world; tell({ on: day, what: "colony", id: done.id, says: `${base.name}, on ${placeSaid(base.place)}, is a colony now: build on its ground` }); } }
    for (const { id } of coloniesOf(next, day)) {
      const was = colonyBy(next, id), landed = was.coming.filter((one) => one.on <= day).reduce((sum, one) => sum + one.people, 0);
      if (landed) next = withRow(next, id, (now) => ({ people: now.people + landed, coming: now.coming.filter((one) => one.on > day) }));
      // (What a new district took the place of is gone the day it is ready.)
      if (was.plots.some((plot) => plot.was && plot.on <= day)) next = withRow(next, id, (now) => ({ plots: now.plots.map((plot) => { if (!plot.was || plot.on > day) return plot; const { was: _old, ...ready } = plot; return ready; }) }));
      if (day === month1(day) && was.since < day) { next = monthOver(next, id, day); next = building(next, id, day, player, kept?.purse || { left: 0 }); }
      tell(grew(was, colonyBy(next, id), day));
    }
    return { world: next, happened };
  },
  month: (world, date) => coloniesOf(world, date).flatMap((one) => { const { makes: made, costs } = moneyOf(world, one, date); return [{ key: one.id, colony: one.id, name: `${one.name}: food, air and ships`, amount: -costs }, { key: `${one.id}:made`, colony: one.id, name: one.name, amount: made }]; }),
  moved: (was, now) => now.colonies.flatMap((row) => {
    const old = was.colonies.find((one) => one.id === row.id), one = colonyRow(row); if (old === row) return [];
    if (!old) return [`${one.name}: a colony, on ${placeSaid(one.place)}`, ...one.plots.filter((plot) => plot.since > one.since).map((plot) => `${one.name}: ${districtOf(plot.what).name.toLowerCase()} begun`)];
    const before = colonyRow(old), said = [];
    if (before.name !== one.name) said.push(`${before.name} is called ${one.name}`);
    for (const plot of one.plots) if (!before.plots.some((own) => own.at === plot.at && own.what === plot.what)) said.push(`${one.name}: ${districtOf(plot.what).name.toLowerCase()} begun`);
    for (const plot of before.plots) if (!one.plots.some((own) => own.at === plot.at)) said.push(`${one.name}: ${districtOf(plot.what).name.toLowerCase()} taken back`);
    if (one.next.length > before.next.length) said.push(`${one.name}: ${one.next.filter((plot) => !before.next.some((own) => own.at === plot.at && own.what === plot.what)).map((plot) => districtOf(plot.what).name.toLowerCase()).join(", ")}, when there is money`); else if (one.next.length < before.next.length && one.plots.length === before.plots.length) said.push(`${one.name}: one thing fewer waits`);
    const sent = (all) => all.coming.reduce((sum, each) => sum + each.people, 0); if (sent(one) > sent(before)) said.push(`${one.name}: ${count(sent(one) - sent(before))} more people on their way`);
    if (before.run !== one.run) said.push(one.run ? `${one.name} has somebody new to run it` : `Nobody runs ${one.name}`);
    if (before.calling !== one.calling) said.push(one.calling ? `${one.name} is for: ${CALLINGS[one.calling].name.toLowerCase()}` : `${one.name} is for nothing special`);
    if (before.own !== one.own) said.push(one.own ? `You build ${one.name} yourself` : `${one.name} is built for you`);
    return said;
  }).concat(was.colonies.filter((old) => !now.colonies.some((one) => one.id === old.id)).map((old) => `${old.name}: a base again`)),
});

// --- What a press would bring ---------------------------------------------------------------------------------------------------------------------------------------
// One of his, or a base of his as the colony it would be: { world, id } or { world, problem }. A page looks at it so, and only a press makes it one.
export const asColony = (world, id, date) => { const base = normalizeSpace(world?.hisSpace).bases.find((one) => one.id === id); return colonyBy(world, id) ? { world, id } : base?.colony ? { world, id: base.colony } : withCarried(world, id, date); };
// A district on a plot against what is there now, once it stands: { room, makes, costs, born, come, soldiers, cheaper, others, does }.
//   cheaper   how much less building costs, 0 to 1            others   how many districts beside it do more for it
export const gainOf = (world, colony, at, what, date) => {
  const stands = colony.plots.map((one) => ({ ...one, on: date })), was = { ...colony, plots: stands }, now = { ...colony, plots: [...stands.filter((one) => one.at !== at), { at, what, since: date, on: date }] }, money = [was, now].map((one) => moneyOf(world, one, date)), grows = [was, now].map((one) => growthOf(world, one, date)), price = [was, now].map((one) => priceOfDistrict(world, one, "homes", date));
  return {
    room: roomOf(world, now, date) - roomOf(world, was, date), makes: money[1].makes - money[0].makes, costs: money[1].costs - money[0].costs, born: Math.round(grows[1].born - grows[0].born) / 1000, come: Math.round(grows[1].come - grows[0].come) / 1000, soldiers: soldiersOf(now, date) - soldiersOf(was, date), cheaper: 1 - price[1] / price[0],
    others: besidePlot(at).filter((one) => (plotOn(now, one, date)?.does || 0) > (plotOn(was, one, date)?.does || 0) + 1e-9).length, does: plotOn(now, at, date).does,
  };
};
