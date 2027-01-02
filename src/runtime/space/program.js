/*! Open Historia — sending things and people into space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "I would like to add future space travel options" (HazePURPLEx, 2026-12-24). What he sends up by pressing a button: satellites, craft to the
// planets, people, and places for them to live (kept as atWork.js says). Every date is worked out as he presses, from where the planets
// really are (orbits.js), and is kept; what has happened by a day is read off those dates, so one long skip and many short ones are the same.
//
//   a press   pays at once, and what goes up today is on the map today: a launch (strikes.js) from his own site
//   a skip    settleSpace: what it earned and cost, day by day; what came to where it was going, and what that did for his name
//
// Nothing is by chance, nothing goes wrong, and nobody is lost: where he can't pay to keep a place, nothing is taken and nothing stops.
// What an Action of his puts up is the story's (world.markers) and is his here too. EVERY SIZE HERE IS A FIRST GUESS. Pure.
import { wholeSaid } from "./coins.js";
import { dayOf, fortuneOf, withDaysSaved, withMoneyIn, withMoneyOut } from "./purse.js";
import { devModeOn } from "../devMode.js";
import { addGameDays, diffGameDays, isGameDate } from "../gameDates.js";
import { personStatRow, personStatValue, withPersonStat } from "../person.js";
import { isProperty } from "../property.js";
import { normalizeStrikes, STRIKES_KEPT_MOST } from "../strikes.js";
import { techAtWork, withTechOnStat } from "../techAtWork.js";
import { isGone } from "./age/gone.js";
import { baseOn, clean, fold, handedOver, hasSpace, normalizeSpace, ROOM_AT_FIRST, satellitesOn, storySpace } from "./atWork.js";
import { ENGINE_KEYS, journeyOf } from "./orbits.js";
import { launchShare } from "./launchSite.js";
import { JOBS, PADS, PARTS, PLACE_KEYS, placeAt, PLACES, placeSaid, POLAR, spaceTechNamed } from "./places.js";
import { byFinds, keptBy } from "./age/kept.js";
import { knows } from "./age/knows.js";
import { hasYourStats, lustGain, withReason } from "../yourStats.js";
import { doorSays } from "../doorsSay.js";
import { holdingNow, holdingOf, monthOfAge, spaceNow, walletOf } from "./age/money.js";
import { partsOf } from "./age/parts.js";
import { creditsSaid } from "./age/credits.js";
import { ageOf } from "./age/record.js";
import { builtFor, withBuildersPaid } from "../links/firmsBuild.js";
import { leaving } from "../links/leaving.js";
import { homeAt } from "./age/settled.js";
import { landAt, landsOn, standsAt } from "./age/lands.js";
import { GOODS } from "./age/spots.js";
import { ageDays } from "./age/settle.js";
import { withRivalsBegun } from "./owners/begin.js";
import { withOwnersTo } from "./owners/months.js";
import { withSameMap } from "../polityIdentity.js";

const list = (value) => (Array.isArray(value) ? value : []);
const count = (value) => Math.round(value).toLocaleString("en-GB");
const by = (date, on) => Boolean(on) && on <= date;

// --- What he knows ---------------------------------------------------------------------------------------------------------------------
const ENGINE_TECH = Object.freeze({ ion: "Ion Engine", nuclear: "Nuclear Engine", fusion: "Fusion Engine" });
export const enginesOf = (world, date = "") => ENGINE_KEYS.filter((key) => !ENGINE_TECH[key] || knows(world, ENGINE_TECH[key], date));
// How his things get up there: a place on somebody else's rocket, one of his own, or one that lands and flies again.
export const WAYS_UP = Object.freeze({
  ride: { label: "A place on somebody else's rocket", each: 1.2e6, launch: 0, most: 4, heavy: 45e6, keep: 3 },
  own: { label: "Your own rockets", each: 0, launch: 4e6, most: 10, heavy: 8e6, keep: 1.5 },
  reuse: { label: "Your own rockets, which land and fly again", each: 0, launch: 1e6, most: 40, heavy: 2e6, keep: 1 },
});
export const wayOf = (world, date = "") => (knows(world, "Reusable Rockets", date) ? "reuse" : knows(world, "Rocketry", date) ? "own" : "ride");
// What people need before they can go somewhere: the technologies he has still to find, in order.
export const needsFor = (world, place, { people = false, stay = false } = {}) => {
  if (devModeOn(world)) return [];
  const far = !["orbit", "moon"].includes(place), beyond = far && !["mars", "venus"].includes(place);
  return (people ? ["Life Support", ...(far && (stay || beyond) ? ["Living off the Land"] : []), ...(beyond ? ["Long Voyages"] : [])] : []).filter((name) => !knows(world, name));
};

// --- What things cost ------------------------------------------------------------------------------------------------------------------------
// (The same for every district of a month: by what he has found and can do, and the metal his ships bring.)
const makesNow = keptBy("price of making", (world) => [world?.science, world?.person, world?.hisSpace?.age?.fleets, ...byFinds(world, "9999-12-31")], (world) => techAtWork(world).making.cost);
export const makes = (world) => makesNow(world, "");
export const two = (value) => (value > 0 ? Number(value.toPrecision(3)) : 0);
// (Fuel made on the Moon: going past it costs a quarter less. From near the equator every launch costs less: launchSite.js.)
const fuelled = (world, date) => normalizeSpace(world?.hisSpace).bases.some((base) => base.place === "moon" && baseOn(base, date)?.parts.water);
export const lift = (world, place, loads, date) => { const way = WAYS_UP[wayOf(world, date)]; return doorSays("ridesFree", world) ? 0 : way.heavy * placeAt(place).hard * loads * (placeAt(place).near || !fuelled(world, date) ? 1 : 0.75) * launchShare(siteOf(world)); };
// (Those who sleep the whole way take no food and little room.)
const asleep = (world, date) => (knows(world, "Long Sleep", date) ? 0.5 : 1);
export const priceOf = {
  satellites: (world, many, date) => satellitesUp(world, many, date).price,
  probe: (world, place, { home = false } = {}, date) => two(((6e6 * makes(world)) + lift(world, place, 1, date)) * (home ? 1.5 : 1) * builtFor(world)),
  crew: (world, place, people, date) => two(((25e6 + 2e6 * people) * makes(world) + lift(world, place, 2, date)) * asleep(world, date) * builtFor(world)),
  base: (world, place, people, date) => two((({ orbit: 4e7, moon: 6e7, mars: 1.2e8 }[place] || 2e8) * makes(world) + 1e6 * people + lift(world, place, 3, date)) * builtFor(world)),
  part: (world, place, what, date) => two((({ homes: 1.5e7, farm: 1e7, water: 1.2e7, works: 2e7, lab: 1e7, visitors: 2.5e7 }[what] || 1e7) * makes(world) + lift(world, place, 1, date)) * builtFor(world)),
  people: (world, place, people, date) => two((1e6 * people + lift(world, place, 1, date)) * asleep(world, date) * leaving(world).fare),
  pad: () => 3e6, business: () => 2e6,
};

// --- What it earns, and what it costs to keep, on a day (pounds a month) --------------------------------------------------------------------------
const MONTH = 365 / 12, BETTER = 1.5;
// (By the place, and what it is anywhere further. A colony counts by the same: age/colony.js.)
export const KEEP = { orbit: 4e4, moon: 6e4, mars: 1e5 }, KEEP_FAR = 1.5e5, VISITORS = { orbit: 1.2e6, moon: 1.6e6, mars: 2e6 }, VISITORS_FAR = 2.4e6;
// What a works makes for each of up to two hundred people who live there.
export const WORKS = 2e4;
const internet = (sats) => (sats ? (3.2e6 * sats * 5.5) / (sats + 300) : 0);
// All of it, the space age's own rows after the rest (age/money.js).
export const monthOn = (world, date) => [...nearMonthOn(world, date), ...monthOfAge(world, date)];
// What so many people in a base cost a month: food, air and ships.
export const keepOf = (world, place, people, date, parts = {}) => people * (KEEP[place] || KEEP_FAR) * WAYS_UP[wayOf(world, date)].keep * (parts.farm ? 0.67 : 1) * (parts.water ? 0.75 : 1) * (knows(world, "Living off the Land", date) ? 0.8 : 1);
// The satellites, others' launches and the bases: what is here and not in the space age. A base that is a colony now is counted there.
const nearMonthOn = (world, date) => {
  const space = normalizeSpace(world?.hisSpace), sats = satellitesOn(world, date), each = knows(world, "Small Satellites", date) ? BETTER : 1, rows = [];
  if (sats.internet) rows.push({ key: "internet", name: "Internet from orbit", amount: internet(sats.internet * each) });
  if (sats.weather) rows.push({ key: "weather", name: "Weather forecasts", amount: sats.weather * each * 15e3 });
  if (space.business && by(date, space.business.since)) rows.push({ key: "business", name: "Others' launches", amount: launchesOn(space, date) * 1.5e6 });
  for (const base of space.bases) {
    const now = handedOver(base, date) ? null : baseOn(base, date);
    if (!now) continue;
    rows.push({ key: base.id, base: base.id, name: `${base.name}: food, air and ships`, amount: -keepOf(world, base.place, now.people, date, now.parts) });
    const made = (now.parts.works ? now.parts.works * Math.min(200, now.people) * WORKS * (knows(world, "Orbital Works", date) ? 2 : 1) : 0) + (now.parts.visitors ? now.parts.visitors * (VISITORS[base.place] || VISITORS_FAR) : 0);
    if (made) rows.push({ key: `${base.id}:made`, base: base.id, name: base.name, amount: made });
  }
  return rows.map((row) => ({ ...row, home: true }));
};
// How many launches a month others buy, more as the years go by.
export const launchesOn = (space, date) => (space.business && by(date, space.business.since) ? Math.min(8, 1 + Math.floor(diffGameDays(space.business.since, date) / 182)) : 0);
const yearOf = (rows) => ({ in: rows.reduce((sum, row) => sum + Math.max(0, row.amount) * 12, 0), out: rows.reduce((sum, row) => sum + Math.max(0, -row.amount) * 12, 0) });
// A year of all of it; and of what of it is paid at home, which is what his Bank counts and he is taxed on.
const allOn = (world, date) => (hasSpace(world) ? monthOn(world, date || normalizeSpace(world.hisSpace).on) : []);
export const allSpaceAYear = (world, date = "") => yearOf(allOn(world, date));
export const spaceAYear = (world, date = "") => yearOf(allOn(world, date).filter((row) => row.home));
// What it comes to on one day, in whole pence, and so the same however the days are cut: { in, out }.
const nearDay = (world, date) => {
  const all = { in: 0, out: 0 };
  for (const { amount } of nearMonthOn(world, date)) all[amount > 0 ? "in" : "out"] += Math.round((Math.abs(amount) / MONTH) * 100);
  return all;
};

// --- Where everything is ----------------------------------------------------------------------------------------------------------------------------
// A craft on a day: { state, from, to, leaves, arrives, engine, share, days }. "waiting" (for its window), "going", "there", "coming", "home".
export const craftOn = (one, date) => {
  const leg = (state, from, to, leaves, arrives, engine) => ({ state, from, to, leaves, arrives, engine, share: Math.min(1, Math.max(0, diffGameDays(leaves, date) / Math.max(1, diffGameDays(leaves, arrives)))), days: Math.max(0, diffGameDays(date, state === "waiting" ? leaves : arrives)) });
  if (date < one.left) return leg("waiting", "earth", one.to, one.left, one.due, one.engine);
  if (date < one.due) return leg("going", "earth", one.to, one.left, one.due, one.engine);
  if (!one.back || date < one.back.left) return leg("there", one.to, one.to, one.due, one.back?.left || one.due, one.engine);
  if (date < one.back.due) return leg("coming", one.to, "earth", one.back.left, one.back.due, one.back.engine);
  return leg("home", "earth", "earth", one.back.due, one.back.due, one.back.engine);
};
// What goes to a base by itself to keep it: { leaves, arrives, engine }, the one on its way or the next to go. To the Moon and to orbit one leaves
// every thirty days; to a planet, whenever one can.
export const supplyOf = (world, base, date) => {
  const near = PLACES[base.place].near, engine = near ? "rocket" : enginesOf(world, date).filter((key) => key !== "ion").at(-1);
  if (base.closed && by(date, base.closed)) return null;
  if (near) { const gone = Math.max(0, diffGameDays(base.since, date)), leaves = addGameDays(base.since, Math.floor(gone / 30) * 30), go = journeyOf("earth", base.place, "rocket", leaves); return go && by(date, base.since) && go.arrives > date ? { leaves, arrives: go.arrives, engine } : { ...journeyOf("earth", base.place, "rocket", addGameDays(base.since, (by(date, base.since) ? Math.floor(gone / 30) + 1 : 0) * 30)), engine }; }
  if (engine === "fusion") { const go = journeyOf("earth", base.place, engine, date); return go && { leaves: go.leaves, arrives: go.arrives, engine }; }
  // The one that left at the last window, where it is still on its way.
  const last = journeyOf("earth", base.place, engine, addGameDays(date, -Math.min(700, Math.max(0, diffGameDays(base.left, date)))));
  if (last && last.leaves <= date && last.arrives > date) return { leaves: last.leaves, arrives: last.arrives, engine };
  const next = journeyOf("earth", base.place, engine, date);
  return next && { leaves: next.leaves, arrives: next.arrives, engine };
};

// --- Pressing a button ------------------------------------------------------------------------------------------------------------------------------------
const nextId = (space, base, tag = "") => { const ids = new Set([...space.craft, ...space.bases].map((one) => one.id)); const end = tag ? `-${tag}` : ""; let id = `${base}${end}`; for (let turn = 2; ids.has(id); turn += 1) id = `${base}-${turn}${end}`; return id; };
const slug = (name) => fold(name).replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "") || "craft";
const NAMES = ["Red Kite", "Skylark", "Kestrel", "Osprey", "Merlin", "Peregrine", "Curlew", "Swift", "Goshawk", "Tern", "Lapwing", "Harrier"];
// A name nobody has yet, from his own list of birds: "Red Kite", then "Red Kite 2" once they have all flown.
export const newName = (world) => { const { craft, bases } = normalizeSpace(world?.hisSpace), had = new Set([...craft, ...bases].map((one) => fold(one.name))); for (let turn = 1; ; turn += 1) for (const name of NAMES) { const one = turn > 1 ? `${name} ${turn}` : name; if (!had.has(fold(one))) return one; } };
const nameFor = (world, said, usual = "") => {
  const space = normalizeSpace(world?.hisSpace), had = new Set([...space.craft, ...space.bases].map((one) => fold(one.name))), name = clean(said, 40) || usual || newName(world);
  if (!had.has(fold(name))) return name;
  for (let turn = 2; ; turn += 1) if (!had.has(fold(`${name} ${turn}`))) return `${name} ${turn}`;
};
// Where a rocket of his leaves from: his own site, once he flies his own; else the first place that hires one out.
export const siteOf = (world) => { const { site } = normalizeSpace(world?.hisSpace), own = wayOf(world) !== "ride"; return site && (site.own || !own) ? site : own ? null : { name: PADS[0].name, lng: PADS[0].lng, lat: PADS[0].lat }; };
// What so many satellites go up on, the cheapest there is: { way, from, price }, `most` how many can go at once. (A place on somebody else's rocket is there to be
// had for a few whatever he has found: his own need a launch site, and a whole one for a single satellite costs more.)
export const satellitesUp = (world, many = 1, date = "") => {
  const { site } = normalizeSpace(world?.hisSpace), best = wayOf(world, date), ways = [{ way: "ride", from: site && !site.own ? site : { name: PADS[0].name, lng: PADS[0].lng, lat: PADS[0].lat } }, ...(best !== "ride" && site?.own ? [{ way: best, from: site }] : [])], most = WAYS_UP[ways.at(-1).way].most;
  const price = ({ way, from }) => two((many * 4e5 * makes(world) + (doorSays("ridesFree", world) ? 0 : (many * WAYS_UP[way].each + WAYS_UP[way].launch) * launchShare(from))) * builtFor(world));
  return ways.slice(ways.length > 1 && many > WAYS_UP.ride.most ? 1 : 0).map((one) => ({ ...one, price: price(one), most })).reduce((a, b) => (b.price < a.price ? b : a));
};
// Where he could have one: { name, lng, lat, own, price }. A launch site the story built him, and what he owns that stands on the map, cost nothing.
export const sitesFor = (world, player, home = "") => {
  const mine = [...list(world?.markers).filter((one) => fold(one?.ownerCode) === fold(player) && fold(one?.kind).replace(/[_-]+/g, " ") === "launch site" && !["destroyed", "abandoned", "planned"].includes(fold(one?.status))), ...list(world?.character?.possessions).filter((one) => Number.isFinite(one?.lng) && Number.isFinite(one?.lat) && isProperty(one))]
    .map((one) => ({ name: clean(one.name), lng: Number(one.lng), lat: Number(one.lat), own: true, price: 0 }));
  const pads = [...PADS].sort((a, b) => Number(fold(b.country) === fold(home)) - Number(fold(a.country) === fold(home))).map(({ name, country, lng, lat }) => ({ name, country, lng, lat, price: priceOf.pad() }));
  const had = new Set(mine.map((one) => fold(one.name)));
  return [...mine, ...pads.filter((one) => !had.has(fold(one.name)))];
};
export const pay = (world, player, amount, text, date) => {
  const holds = fortuneOf(world, player);
  if (Number.isFinite(holds) && holds !== null && holds < amount) return { problem: `That costs ${wholeSaid(amount)}, and you have ${wholeSaid(holds)}.` };
  return { world: amount ? withMoneyOut(world, player, { amount, text, date }).world : world };
};
// (And his own firms paid for their part of it: links/firmsBuild.js.)
export const payBuilt = (world, player, amount, text, date) => { const paid = pay(world, player, amount, text, date); return paid.problem ? paid : { world: withBuildersPaid(paid.world, player, amount, date) }; };
const put = (world, change, date) => { const space = normalizeSpace(world?.hisSpace); return { ...world, hisSpace: { ...space, ...change(space), on: space.on > date ? space.on : date } }; };
// A rocket going up, for the map to show: from where it really leaves, once, and never told of as an event.
const goingUp = (world, { id, from, date, round, player, name }) => (from ? { ...world, strikes: normalizeStrikes([...list(world?.strikes).filter((one) => one?.id !== `his-launch:${id}`), { id: `his-launch:${id}`, eventId: "", date, round, owner: player || "You", weapon: "rocket launch", count: 1, down: 0, from, to: { ...from, name: name || from.name } }]).slice(-STRIKES_KEPT_MOST) } : world);
// (And one that an Undo takes back never went up: `was` is the world before it.)
const launchesOf = (world) => { const { craft, bases } = normalizeSpace(world?.hisSpace); return [...craft.map((one) => one.id), ...bases.flatMap((base) => [base.id, ...base.adds.map((_, at) => `${base.id}:${at + 1}`)])].map((id) => `his-launch:${id}`); };
export const withLaunchesBack = (world, was) => { const has = new Set(launchesOf(world)), gone = new Set(launchesOf(was).filter((id) => !has.has(id))); return list(world?.strikes).some((one) => gone.has(one?.id)) ? { ...world, strikes: world.strikes.filter((one) => !gone.has(one?.id)) } : world; };
const launched = (world, one, when, player) => (by(when.date, one.left) ? goingUp(world, { id: one.id, from: one.from, date: one.left, round: when.round || 0, player, name: one.name }) : world);

const ready = (world) => (siteOf(world) ? "" : "Choose where your rockets leave from first.");
// Satellites of one job, up today. { world, craft, cost } or { world, problem }.
export const withSatellites = (world, player, { job = "internet", many = 1, name = "" } = {}, when) => {
  const number = Math.max(1, Math.min(satellitesUp(world).most, Math.floor(Number(many)) || 1)), { from, price: cost } = satellitesUp(world, number, when.date);
  if (!JOBS[job]) return { world, problem: "Choose what they are for." };
  const called = nameFor(world, name), paid = payBuilt(world, player, cost, `${number === 1 ? "A satellite" : `${number} satellites`}, ${called}`, when.date);
  if (paid.problem) return { world, problem: paid.problem };
  const one = { id: nextId(normalizeSpace(world?.hisSpace), slug(called), world?.spaceBook?.tag), name: called, kind: "satellites", job, count: number, to: "orbit", engine: "rocket", from, left: when.date, due: when.date };
  return { world: famous(launched(put(paid.world, (space) => ({ craft: [...space.craft, one] }), when.date), one, when, player), "", when.date, one.id), craft: one, cost };
};
// The ways there are to go somewhere now: each engine he has that can take it, the soonest there first.
// (To a world round another star there are no trips of this kind, only his fleets: age/fleets.js.)
// (In Dev mode there is one way, and it takes no time: devMode.js.)
const atOnce = (world, date, people) => ({ engine: enginesOf(world, date).filter((engine) => !people || engine !== "ion").at(-1), leaves: date, arrives: date, days: 0, window: null, now: true });
export const waysTo = (world, place, date, { people = false } = {}) => (devModeOn(world) ? (PLACES[place] ? [atOnce(world, date, people)] : []) : (PLACES[place] ? enginesOf(world, date) : []).filter((engine) => !people || engine !== "ion").map((engine) => ({ engine, ...journeyOf("earth", place, engine, date) })).filter((one) => one.leaves)
  .filter((one, _at, all) => !(PLACES[place].near && all.some((other) => other !== one && other.days < one.days))).sort((a, b) => (a.arrives < b.arrives ? -1 : a.arrives > b.arrives ? 1 : 0)));
// The way home for whoever is ready on `date`, with the best he has.
const wayHome = (world, place, date, people) => waysHome(world, place, date, people)[0] || null;
const waysHome = (world, place, date, people) => (devModeOn(world) ? [atOnce(world, date, people)] : place === "orbit" ? [{ leaves: date, arrives: date, engine: "rocket" }] : enginesOf(world).filter((engine) => !people || engine !== "ion").map((engine) => ({ engine, ...journeyOf(place, "earth", engine, date) })).filter((one) => one.leaves).sort((a, b) => (a.arrives < b.arrives ? -1 : 1)));
const STAYS = 30;
// The day whoever goes that way is home again, or "" where nothing could bring them yet.
export const homeOn = (world, to, arrives, { people = false } = {}) => wayHome(world, to, addGameDays(arrives, to === "orbit" ? 10 : STAYS), people)?.arrives || "";
// Whether what is sent finds everything there is to find there (`all` on it), and not one thing. (Kept from the day it is ordered: so it is the same however the days are cut.)
const findsAll = (world, date) => knows(world, "Deep Probes", date);
// A craft to a place: a robot one ("probe"), which stays or comes home, or one with people ("crew"), who always do.
export const withCraft = (world, player, { kind = "probe", to = "", engine = "", people = 4, home = false, name = "" } = {}, when) => {
  const crew = kind === "crew", needs = needsFor(world, to, { people: crew }), ways = PLACES[to] ? waysTo(world, to, when.date, { people: crew }) : [], go = ways.find((one) => one.engine === engine) || ways[0], no = ready(world), aboard = crew ? Math.max(1, Math.min(12, Math.floor(Number(people)) || 4)) : 0;
  if (no || !go || needs.length) return { world, problem: no || (needs.length ? `You need ${needs.join(" and ")} first.` : "Nothing you have can reach it.") };
  const cost = crew ? priceOf.crew(world, to, aboard, when.date) : priceOf.probe(world, to, { home }, when.date), called = nameFor(world, name), paid = payBuilt(world, player, cost, `${called}, to ${placeSaid(to)}`, when.date);
  if (paid.problem) return { world, problem: paid.problem };
  const back = crew || home ? wayHome(world, to, addGameDays(go.arrives, to === "orbit" ? 10 : STAYS), crew) : null;
  const one = { id: nextId(normalizeSpace(world?.hisSpace), slug(called), world?.spaceBook?.tag), name: called, kind, to, engine: go.engine, from: siteOf(world), left: go.leaves, due: go.arrives, ...(crew ? { people: aboard } : {}), ...(findsAll(world, when.date) ? { all: true } : {}), ...(back ? { back: { left: back.leaves, due: back.arrives, engine: back.engine } } : {}) };
  return { world: famous(launched(put(paid.world, (space) => ({ craft: [...space.craft, one] }), when.date), one, when, player), "", when.date, one.id), craft: one, cost };
};
// Somewhere to live. Its first six leave with it; more go as he sends them, and as there is room. `land`: which of a world's it goes to (lands.js); with none,
// `site` and `good` as they are said.
export const withBase = (world, player, { place = "moon", land = "", site = "", good = "", engine = "", name = "" } = {}, when) => {
  if (isGone(world, place)) return { world, problem: "That world is gone. Only asteroids are left." };
  const at = land ? landAt(place, land) : null, there = at && homeAt(world, place, at.id); if ((land && !at) || there) return { world, problem: there ? `${there.name} is there already.` : "Choose where." };
  const needs = needsFor(world, place, { people: true, stay: true }), go = PLACES[place] ? waysTo(world, place, when.date, { people: true }).find((one) => !engine || one.engine === engine) : null, no = ready(world), cost = go ? priceOf.base(world, place, ROOM_AT_FIRST, when.date) : 0;
  if (no || needs.length || !go) return { world, problem: no || (needs.length ? `You need ${needs.join(" and ")} first.` : "Nothing you have can reach it.") };
  const called = nameFor(world, name, place === "orbit" ? "Station One" : `${place === "ceres" ? "Ceres" : PLACES[place].name.replace(/^The /, "")} Base`), paid = payBuilt(world, player, cost, `${called}, ${place === "orbit" ? "in orbit" : `on ${placeSaid(place)}`}`, when.date);
  if (paid.problem) return { world, problem: paid.problem };
  const one = { id: nextId(normalizeSpace(world?.hisSpace), slug(called), world?.spaceBook?.tag), name: called, place, site: at ? at.name : PLACES[place].sites.includes(site) ? site : PLACES[place].lands, left: go.leaves, since: go.arrives, people: ROOM_AT_FIRST, engine: go.engine, from: siteOf(world), adds: [], ...(findsAll(world, when.date) ? { all: true } : {}), ...(at ? { good: at.good, land: at.id } : GOODS[good] ? { good } : {}) };
  return { world: famous(launched(put(paid.world, (space) => ({ bases: [...space.bases, one] }), when.date), one, when, player), "", when.date, one.id), base: one, cost };
};
// Something more for a base he has: a part, or people. It goes on the next ship.
export const withAdded = (world, player, { base: id = "", what = "", many = 0 } = {}, when) => {
  const base = normalizeSpace(world?.hisSpace).bases.find((one) => one.id === id), now = base && { people: base.people, ...baseOn({ ...base, since: "0001-01-01", adds: base.adds.map((one) => ({ ...one, on: "0001-01-01" })) }, when.date) };
  if (!base || !now || base.closed) return { world, problem: "There is nobody there." };
  if (base.colony) return { world, problem: "It is a colony now: build on its own ground." };
  if (what !== "people" && (!PARTS[what] || (PARTS[what].ground && base.place === "orbit"))) return { world, problem: "That can't be built there." };
  const number = what === "people" ? Math.min(Math.max(1, Math.floor(Number(many)) || 4), now.room - now.people) : 1, no = ready(world);
  if (no || number < 1) return { world, problem: no || "It is full. Send more homes first." };
  if (["farm", "water", "lab"].includes(what) && now.parts[what]) return { world, problem: `It has one, or one is on its way.` };
  const go = waysTo(world, base.place, when.date > base.since ? when.date : base.left > when.date ? base.left : when.date, { people: true })[0], arrives = go && (go.arrives < base.since ? base.since : go.arrives), cost = what === "people" ? priceOf.people(world, base.place, number, when.date) : priceOf.part(world, base.place, what, when.date);
  if (!go) return { world, problem: "Nothing you have can reach it." };
  const paid = (what === "people" ? pay : payBuilt)(world, player, cost, `${base.name}: ${what === "people" ? `${number} more people` : PARTS[what].label.toLowerCase()}`, when.date);
  if (paid.problem) return { world, problem: paid.problem };
  const add = { what, count: number, left: go.leaves, on: arrives }, next = put(paid.world, (space) => ({ bases: space.bases.map((one) => (one.id === id ? { ...one, adds: [...one.adds, add] } : one)) }), when.date);
  return { world: by(when.date, go.leaves) ? goingUp(next, { id: `${id}:${base.adds.length + 1}`, from: siteOf(world), date: go.leaves, round: when.round || 0, player, name: base.name }) : next, add, cost };
};
// One the story built, which he runs himself from now on: four people, and it costs him nothing to begin.
export const withStoryBase = (world, player, id, when) => {
  const found = storySpace(world, player).find(({ marker }) => (clean(marker.id) || clean(marker.name)) === id), space = normalizeSpace(world?.hisSpace);
  if (!found || space.bases.some((one) => one.marker === id)) return { world, problem: "You run it already." };
  const one = { id: nextId(space, slug(found.marker.name)), name: clean(found.marker.name), place: found.place, site: PLACES[found.place].lands, left: when.date, since: when.date, people: 4, engine: "rocket", adds: [], marker: id };
  return { world: put(world, (now) => ({ bases: [...now.bases, one] }), when.date), base: one, cost: 0 };
};
export const withStoryJob = (world, player, id, job, when) => (JOBS[job] && storySpace(world, player).some(({ marker, place, station }) => place === "orbit" && !station && (clean(marker.id) || clean(marker.name)) === id)
  ? { world: put(world, (space) => ({ jobs: { ...space.jobs, [id]: { job, since: when.date } } }), when.date) } : { world, problem: "It isn't up there any more." });
// A lot of satellites given other work.
export const withJob = (world, id, job, when) => (JOBS[job] ? { world: put(world, (space) => ({ craft: space.craft.map((one) => (one.id === id && one.kind === "satellites" ? { ...one, job } : one)) }), when.date) } : { world, problem: "Choose what they are for." });
// Where his rockets leave from. A pad of his own is built once, and is his.
export const withSite = (world, player, site, when) => {
  const own = wayOf(world) !== "ride", paid = own && !site.own ? pay(world, player, priceOf.pad(), `A launch site at ${site.name}`, when.date) : { world };
  if (paid.problem) return { world, problem: paid.problem };
  return { world: put(paid.world, () => ({ site: { name: site.name, lng: site.lng, lat: site.lat, own } }), when.date), cost: own && !site.own ? priceOf.pad() : 0 };
};
export const withSpaceBusiness = (world, player, open, when) => {
  if (!open) return { world: put(world, () => ({ business: null }), when.date) };
  if (wayOf(world) !== "reuse") return { world, problem: "You need Reusable Rockets first." };
  const no = ready(world), paid = no ? { problem: no } : pay(world, player, priceOf.business(), "Opening a launch business", when.date);
  return paid.problem ? { world, problem: paid.problem } : { world: put(paid.world, () => ({ business: { since: when.date } }), when.date), cost: priceOf.business() };
};
// A craft that stayed told to come home, at the next chance; and a base shut, its people on the next ship.
export const withHomeward = (world, id, when) => {
  const one = normalizeSpace(world?.hisSpace).craft.find((craft) => craft.id === id);
  if (!one || one.kind === "satellites" || one.back) return { world, problem: "It is on its way home, or never comes." };
  const back = wayHome(world, one.to, when.date > one.due ? when.date : one.due, false);
  return back ? { world: put(world, (space) => ({ craft: space.craft.map((craft) => (craft.id === id ? { ...craft, back: { left: back.leaves, due: back.arrives, engine: back.engine } } : craft)) }), when.date) } : { world, problem: "Nothing you have can bring it back." };
};
export const withBaseShut = (world, id, when) => ({ world: put(world, (space) => ({ bases: space.bases.map((one) => (one.id === id ? { ...one, closed: when.date } : one)) }), when.date) });

// --- What happened -----------------------------------------------------------------------------------------------------------------------------------------------
// Everything that came about after `from` and by `to`, a row each, in order: { date, what, id, name, place, kind, count, find, rest }.
//   what: "launched" | "arrived" | "founded" | "added" | "back" (it set off home) | "home"
export const happened = (world, from, to) => {
  const { craft, bases } = normalizeSpace(world?.hisSpace), rows = [], visits = {};
  const add = (date, what, one, more = {}) => { if (date) rows.push({ date, what, id: one.id, name: one.name, place: one.to || one.place, kind: one.kind || "base", ...(one.count ? { count: one.count } : {}), ...(one.people ? { people: one.people } : {}), ...more }); };
  const landings = [...craft.filter((one) => one.kind !== "satellites").map((one) => ({ on: one.due, id: one.id, place: one.to, all: one.all })), ...bases.filter((one) => !one.marker).map((one) => ({ on: one.since, id: one.id, place: one.place, land: one.land, all: one.all }))].sort((a, b) => (a.on < b.on ? -1 : a.on > b.on ? 1 : a.id < b.id ? -1 : 1));
  // (What each finds: the place's finds in their order, whoever comes first the first. What is at a pole is left for who comes down there. One sent with Deep
  // Probes finds all there is left for it: `find` the first, `rest` the others.)
  const found = new Map(landings.map(({ id, place, land, all }) => {
    const { finds } = PLACES[place], had = (visits[place] ??= new Set()), off = land && POLAR[place] && land !== POLAR[place];
    const [first, ...others] = finds.map((_, n) => n).filter((n) => !had.has(n) && !(off && !n)).slice(0, all ? finds.length : 1); for (const n of [first, ...others]) if (n !== undefined) had.add(n);
    return [id, { find: finds[first] || "", ...(others.length ? { rest: others.map((n) => finds[n]) } : {}) }];
  }));
  for (const one of craft) { add(one.left, "launched", one); if (one.kind !== "satellites") add(one.due, "arrived", one, found.get(one.id)); if (one.back) { add(one.back.left, "back", one); add(one.back.due, "home", one); } }
  for (const one of bases) { if (!one.marker) { add(one.left, "launched", one); add(one.since, "founded", one, found.get(one.id)); } for (const each of one.adds) add(each.on, "added", one, { part: each.what, count: each.count }); }
  const order = { launched: 0, arrived: 1, founded: 1, added: 2, back: 3, home: 4 };
  return rows.filter((row) => (!from || row.date > from) && row.date <= to).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : order[a.what] - order[b.what]));
};
// What a thing up there did for his name: the first satellite, and the first of his at each place, more for people and for further.
const NAMES_IT = { publicProfile: (row, first) => (first ? (row.kind === "satellites" ? 2 : Math.round((PLACES[row.place].hard + 1) * (row.people ? 2.2 : 1))) : 0), scientificReputation: (row, first) => (row.find ? Math.round(PLACES[row.place].hard * (first ? 2 : 1)) : first && row.kind === "satellites" ? 1 : 0) };
// Those between two dates; or, as he presses, what that one press (`id`) did the same day.
const famous = (world, from, to, id = "") => {
  const all = happened(world, "", to).filter((row) => ["arrived", "founded"].includes(row.what) || (row.what === "launched" && row.kind === "satellites"));
  return all.filter((row) => (id ? row.id === id : row.date > from)).reduce((next, row) => {
    const first = all.find((one) => one.what === row.what && one.place === row.place && Boolean(one.people) === Boolean(row.people) && (one.kind === "satellites") === (row.kind === "satellites")) === row;
    return named(next, row, first);
  }, world);
};
const named = (world, row, first) => Object.entries(NAMES_IT).reduce((state, [key, size]) => { const stat = personStatRow(state?.person, key === "scientificReputation" && hasYourStats(state) ? "reputation" : key), up = size(row, first); return stat && up ? withReason(state, withPersonStat(state, stat.key, (personStatValue(state, stat.key) ?? 0) + lustGain(state, stat.key, withTechOnStat(state, stat, up), { date: row.date })).world, stat.key, { date: row.date, why: row.name || "What you have up there" }) : state; }, world);
// He came to a world himself, for the first time, in a ship of his own, and stood on it (`stands`) or only flew there: worth to his name what a crew's landing is (age/him.js).
export const firstSteps = (world, place, date, stands = true) => named(world, { kind: "crew", place, people: 1, date, name: stands ? `You stood on ${placeSaid(place)}` : `You reached ${placeSaid(place)} yourself` }, true);
// What his Bank calls it: one line for the whole of a skip (links/trips.js says whose).
export const SHIPS_FOUND = "What your ships found";
// (What those who go somewhere find is worth something to those who study it: paid the day it is told of.)
export const findWorth = (row) => (row.find ? PLACES[row.place].hard * 1.5e6 * (1 + (row.rest?.length || 0)) : 0) + (row.what === "home" && row.kind === "probe" ? PLACES[row.place].hard * 4e6 : 0);

// --- A skip's days ---------------------------------------------------------------------------------------------------------------------------------------------------
const daysSaid = (days) => (days === 1 ? "1 day" : `${count(days)} days`);
const pennies = (value) => Math.round(value * 100) / 100;
// { world, to, happened, ofAge, money: { in, out }, credits: { in, out, research }, research, unpaid }: `to` the day it ended, `ofAge` what happened of the space age, `money` at home and `credits` beyond the Earth (in thousandths of one), each with what of it
// went on `research`: a country, with one purse for both, has all of it under `money`. The same whether the days are gone through at once or a few at a time,
// for whoever has too little as well: it takes what he holds, down to nothing and never further, and `unpaid` is what there was nothing left for. Nothing of his stops for
// it but research, which goes on for the days that are paid (age/settle.js).
export const settleSpace = (world, player, from, to, options) => withSameMap(() => { const days = spaceDays(world, player, from, to, options); let at = days.next(); while (!at.done) at = days.next(); return at.value; });
// The same, a stretch of days at a time (age/stopped.js). `until(day, world)`: true on a day that it is to end with.
export const spaceDays = function* (world, player, from, to, { round = 0, until = null } = {}) {
  if (isGameDate(from) && isGameDate(to) && from < to) world = withRivalsBegun(world, player, from);
  // (While the Earth stands still, and as it catches up, what has been worked out up here is never worked out again.)
  const { stopped } = ageOf(world), { on: done } = normalizeSpace(world?.hisSpace);
  if (stopped && done > from) from = done;
  const going = isGameDate(from) && isGameDate(to) ? diffGameDays(from, to) : 0;
  // (Others with a book of their own have their months, whether or not he has anything up there that is worked out by the day.)
  if (world?.spaceOwners && !world.spaceBook && going > 0 && !world.hisSpace?.age && !normalizeSpace(world.hisSpace).bases.length) world = withOwnersTo(world, to, player).world;
  if (!hasSpace(world) || !(going > 0)) return { world: stopped ? world : withDaysSaved(world, player, going), to, happened: [], ofAge: [], money: { in: 0, out: 0 }, credits: { in: 0, out: 0, research: 0 }, research: 0, unpaid: 0 };
  const rows = happened(world, from, to), finds = rows.reduce((sum, row) => sum + findWorth(row), 0), start = famous(world, from, to), wallet = walletOf(start, player), { home, space } = wallet, held = home.has, given = stopped ? 0 : dayOf(start, player);
  const found = rows.reduce((all, row) => { const worth = findWorth(row); return worth ? { ...all, [row.date]: (all[row.date] || 0) + worth * 100 } : all; }, {});
  let last = "", age = null;
  const walk = ageDays(start, player, from, to, until && ((day, now) => { if (last || !until(day, now)) return ""; last = day; if (rows.some((row) => row.date > day)) return ""; to = day; return "stop"; }), wallet, (now, day) => { const near = nearDay(now, day); return { ...near, in: near.in + (found[day] || 0), given }; });
  // (One that is to end sooner ends there. Only where something he sent up was still to come after it, which was counted already, is it asked for again, to that day.)
  while (!age) { const at = walk.next(); if (at.done) age = at.value; else if (last && last < to) return { stopsOn: last }; else yield at.value; }
  // (In his ledger it is a line each for the whole of the skip: so his fortune is put back to what it was, and moved by those.)
  const days = diffGameDays(from, to);
  let next = spaceNow(holdingNow(age.world, player, held), player, wallet);
  const both = space === home, income = pennies(home.in / 100 - finds), out = pennies(home.out / 100), research = pennies(home.waited / 100);
  if (income) next = withMoneyIn(next, player, { amount: income, text: `Space, ${daysSaid(days)}`, date: to, taxable: true }).world;
  if (finds) next = withMoneyIn(next, player, { amount: finds, text: SHIPS_FOUND, date: to, taxable: true }).world;
  // (A country's own money for space, put by as its days went.)
  if (home.given) next = holdingNow(next, player, holdingOf(next, player) + home.given);
  if (home.spent) next = holdingNow(next, player, holdingOf(next, player) - home.spent);
  const keeping = pennies(out - research);
  // (What it all costs comes off what he is taxed on, as the costs of a business of his do: the year's sum in his Bank says so too, character.js yearlyMoney.)
  if (keeping) next = withMoneyOut(next, player, { amount: keeping, text: `Keeping ${both && age.money.out > research ? "what you have" : "your people"} in space, ${daysSaid(days)}`, date: to, taxable: true }).world;
  if (research) next = withMoneyOut(next, player, { amount: research, text: `${both ? "Space research" : "Research on Earth"}, ${daysSaid(days)}`, date: to, taxable: true }).world;
  // What he had booked, and went up on its day: the last three, for the map to show.
  for (const row of rows.filter((one) => one.what === "launched").slice(-3)) { const space = normalizeSpace(next.hisSpace), one = [...space.craft, ...space.bases].find((each) => each.id === row.id); if (one?.from) next = goingUp(next, { id: one.id, from: one.from, date: one.left, round, player, name: one.name }); }
  return { world: put(next, () => ({}), to), to, happened: rows, ofAge: age.happened, money: { in: pennies(home.in / 100), out }, credits: both ? { in: 0, out: 0, research: 0 } : { in: pennies(space.in / 100), out: pennies(space.out / 100), research: pennies(space.waited / 100) }, research, unpaid: pennies((home.short + (both ? 0 : space.short)) / 100) };
};

// --- In words -----------------------------------------------------------------------------------------------------------------------------------------------------------
const SAYS = {
  launched: (row) => (row.kind === "satellites" ? `${row.name} went up: ${row.count === 1 ? "one more satellite" : `${row.count} more satellites`} in orbit` : row.place === "orbit" ? `${row.name} went up` : `${row.name} left for ${placeSaid(row.place)}`),
  arrived: (row) => `${row.name} reached ${placeSaid(row.place)}${row.find ? `. ${row.find}` : ""}`,
  founded: (row) => (row.place === "orbit" ? `${row.name} is in orbit, with ${row.people} people aboard` : `${row.name} is standing on ${placeSaid(row.place)}, with ${row.people} people${row.find ? `. ${row.find}` : ""}`),
  added: (row) => (row.part === "people" ? `${row.count} more people came to ${row.name}` : `${row.name} has ${{ homes: "more homes", farm: "a farm", water: "an ice mine", works: "a works", lab: "a laboratory", visitors: "visitors" }[row.part]}`),
  back: (row) => `${row.name} set off home`,
  home: (row) => `${row.name} is home${row.people ? `, and so are its ${row.people} people` : ""}`,
};
export const saidOf = (row) => SAYS[row.what](row).replace(/\.$/, "");

export const SPACE_CHANGED = "What you have in space changed";
// What a press or an undo did, for the history of changes (recordChanges.js). `world`: the world after it, where there is one: some of what he has found is kept outside of space.
export const spaceMoved = (before, after, world = { hisSpace: after }) => {
  const was = normalizeSpace(before), now = normalizeSpace(after), had = new Set([...was.craft, ...was.bases].map((one) => one.id)), has = new Set([...now.craft, ...now.bases].map((one) => one.id));
  const notes = [...now.craft, ...now.bases].filter((one) => !had.has(one.id)).map((one) => `${one.name}: ${one.kind === "satellites" ? `${one.count === 1 ? "a satellite" : `${one.count} satellites`} for ${JOBS[one.job].label.toLowerCase()}` : one.place ? `a base, ${placeSaid(one.place)}` : `to ${placeSaid(one.to)}`}`);
  for (const base of now.bases) { const old = was.bases.find((one) => one.id === base.id); if (old && base.adds.length > old.adds.length) notes.push(`${base.name}: ${base.adds.slice(old.adds.length).map((one) => (one.what === "people" ? `${one.count} more people` : PARTS[one.what].label.toLowerCase())).join(", ")}`); }
  notes.push(...[...was.craft, ...was.bases].filter((one) => !has.has(one.id)).map((one) => `${one.name}: taken back`));
  if (now.site && JSON.stringify(now.site) !== JSON.stringify(was.site)) notes.push(`Rockets leave from ${now.site.name}`);
  if (Boolean(now.business) !== Boolean(was.business)) notes.push(now.business ? "A launch business opened" : "The launch business closed");
  const old = ageOf({ hisSpace: before }), age = ageOf({ hisSpace: after });
  if (old !== age) for (const part of partsOf()) notes[part.first ? "unshift" : "push"](...(part.moved?.(old, age, world) || []));
  // (As the history says it of his Fortune, for what is paid and earned at home.)
  const credits = Math.round((Number(age.credits) || 0) - (Number(old.credits) || 0)); if (credits) notes.push(`Credits: ${credits < 0 ? "−" : "+"}${creditsSaid(Math.abs(credits))}`);
  return notes.length ? notes : [SPACE_CHANGED];
};

// --- What the maps draw (Map/SpaceLayer.jsx, Space/world/) ---------------------------------------------------------------------------------------------------
// His satellites, stations and bases as the map's own structures are, so that the one drawing serves both: never kept, and never told to the AI.
const DOTS_MOST = 40;
export const spaceMarkers = (world, player, date) => {
  if (!hasSpace(world)) return [];
  const { craft, bases } = normalizeSpace(world.hisSpace), now = date || normalizeSpace(world.hisSpace).on, up = craft.filter((one) => one.kind === "satellites" && by(now, one.due)), all = up.reduce((sum, one) => sum + one.count, 0), share = Math.min(1, DOTS_MOST / Math.max(1, all));
  const row = (id, name, kind, from, more = {}) => ({ id, name, kind, family: "space", status: "active", ownerCode: player, lng: from?.lng ?? 0, lat: from?.lat ?? 0, his: true, ...more });
  return [...up.flatMap((one) => Array.from({ length: Math.max(1, Math.round(one.count * share)) }, (_, at) => row(`his-space:${one.id}:${at}`, at ? `${one.name} ${at + 1}` : one.name, "satellite", one.from, { note: JOBS[one.job].does }))),
    ...bases.filter((one) => !one.marker && baseOn(one, now)).map((one) => row(`his-space:${one.id}`, one.name, one.place === "orbit" ? "space station" : one.place === "moon" ? "moon base" : one.place === "mars" ? "mars base" : "", one.from, siteSpot(one))).filter((one) => one.kind)];
};
const siteSpot = (one) => { if (!landsOn(one.place).length) return {}; const { lng, lat } = standsAt(one); return { surface: { lng, lat } }; };
export { knows, PLACE_KEYS, spaceTechNamed };
