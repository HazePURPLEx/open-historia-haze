/*! Open Historia — his part in a war © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "You never move a unit. You decide what you put in, and read how it went." (docs/integration/war-rework/plan.md, "What an order from you
// does"; HazePURPLEx, "pretty much yes to all", 2026-12-22.) He gives orders and never plays the war:
//
//   anybody                     helps a side: money, arms, food, people, by one of the four sizes
//   with robots, guards or      sends his own, counted from his own records, never copied. They wear out and come home by themselves
//   units he made (units.js)    or makes an army of his own of them, that takes a country on as a side of its own (wars.js `own`)
//   whoever listens to him      tells a country's army to attack, hold or go home, to join a war, or its government to talk: where he
//                               leads the country, its leader is his, his say there is 60 or more, or the leader owes him, which spends it
//
// An order says what to TRY, and the war decides how it goes, from its next day. What an Action of his says happens, happens.
// Each waits on world.warOrders (warOrders.js) till the next time skip works out the day after it, and wars.js carries it out.
//
// By a line's named parts alone: his words are never read. Pure.
import { compareGameDates, diffGameDays, formatGameDateReadable } from "./gameDates.js";
import { normalizeCharacter } from "./character.js";
import { withCountriesNow } from "./countryNow.js";
import { gripOf, listensAt } from "./grip.js";
import { withThe } from "./hisOffice.js";
import { peopleInPower } from "./inPower/known.js";
import { leaderOf, samePerson } from "./leadersChanged.js";
import { fleetsOver } from "./space/age/aloft.js";
import { isPowerLine, readPowerLine, SIZES } from "./powerLines.js";
import { beforeLaunch, normalizeVentures } from "./ventures.js";
import { armyOf, conditionWord } from "./warForces.js";
import { normalizeWarOrders } from "./warOrders.js";
import { EVERYBODY, formationNamed, goesIn, ledBy, membersOf, normalizeFormations, regrouped, reshaped, waits, withFormation, withoutFormation } from "./formations.js";
import { armyName, defenceOf, hiddenDays, hisArmies, isOwn, isThere, isTold, leadsOf, liveWars, normalizeFight, ownWar, sideIn, wouldCome } from "./wars.js";
import { comingOf, HEALS_HOME, LOT_MOST, normalizeUnits, readyOf, worthGoing } from "./units.js";
import { designOf, unitsGrammar, withUnitsGone, withUnitsMade } from "./unitsMade.js";
import { fightersIn, religionBy, withRecognised } from "./religions/religions.js";
import { workersOf } from "./workers.js";
import { buildTitle, countOf } from "./workshopRecords.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLowerCase();
const upper = (text) => text.replace(/^./, (first) => first.toUpperCase());
const same = (a, b) => Boolean(fold(a)) && fold(a) === fold(b);

// EVERY SIZE HERE IS A FIRST GUESS. How many thousand ordinary soldiers a size of help counts for.
export const HELP = Object.freeze({ small: 1, medium: 5, large: 20, huge: 60 });
// How many soldiers one machine of his is worth, by its size and its Mark; and one trained guard.
const MACHINE = { gadget: 0.1, robot: 10, machine: 60, giant: 400, colossus: 3000 };
const markWorth = (mark) => Math.min(5, 0.5 + (Number(mark) || 1) / 2);
const GUARD = 1.5;
const REST = 0.5; // what is his mends by, a day at home

// --- What he has to send ------------------------------------------------------------------------------------------------------
const wars = (world) => liveWars(world).map((war) => ({ ...war, fight: normalizeFight(war.fight) }));
const rowsOf = (war) => list(war.fight?.help || war.part);
// What of his is in a war or on its way: [{ war, side, by, what, thousands, from, force, condition, coming }].
export const partsOf = (world, { war: only = "", date = "" } = {}) => [
  ...wars(world).filter((war) => !only || war.id === only).flatMap((war) => rowsOf(war).filter((one) => one.his && !one.to && (!date || isThere(one, date))).map((one) => ({ ...one, war: war.id, country: leadsOf(war)[one.side] }))),
  ...normalizeWarOrders(world?.warOrders).filter((one) => ["help", "send", "march"].includes(one.do) && (!only || one.war === only)).map((one) => ({ ...one, ...(one.do === "march" ? { country: one.as, against: one.country } : {}), from: one.date, coming: true })),
];
// How worn they are: as they were when they came home, and a little better each day since.
const conditionOf = (world, id, date, all, mends = 1) => {
  const back = list(world?.wars).flatMap((war) => rowsOf({ ...war, fight: normalizeFight(war.fight) }).filter((one) => one.force?.id === id).map((one) => ({ count: one.force.count, condition: one.condition, home: one.to || (war.status === "ended" ? clean(war.endedDate) : "") }))).filter((one) => one.home).sort((a, b) => compareGameDates(b.home, a.home));
  // (The last of them home, as many as there are: the rest never went, or have rested since.)
  let left = all, worn = 0;
  for (const one of back) { const many = Math.min(left, one.count); worn += many * (100 - Math.min(100, one.condition + REST * mends * Math.max(0, diffGameDays(one.home, date) || 0))); left -= many; }
  return Math.max(0, Math.round(100 - worn / Math.max(1, all)));
};
// [{ kind, id, name, count, free, each, condition, badge }]: his robots that work, the guards of a security firm of his, and the units he
// designed that are ready (units.js), with what they are good at. `each`: soldiers.
export const forcesOf = (world, { date = "" } = {}) => {
  const away = (id) => partsOf(world).filter((one) => one.force?.id === id).reduce((sum, one) => sum + one.force.count, 0);
  const row = (kind, id, name, count, each, more = {}) => ({ kind, id, name, count, free: Math.max(0, count - away(id)), each, condition: conditionOf(world, id, date, count, more.can?.includes("heal") ? HEALS_HOME : 1), badge: BADGES[kind], ...more });
  return [
    ...workersOf(normalizeCharacter(world?.character)).filter((build) => build.status === "ready" && !build.companion).map((build) => row("robots", build.id || build.name, build.name, countOf(build), (MACHINE[build.size] ?? MACHINE.robot) * markWorth(build.mark))),
    ...normalizeVentures(world?.ventures).ventures.filter((venture) => venture.kind === "security" && !beforeLaunch(venture) && venture.stage !== "closed" && venture.staff > 0).map((venture) => row("guards", venture.id || venture.name, venture.name, Math.round(venture.staff), GUARD)),
    ...normalizeUnits(world?.hisUnits).filter((unit) => readyOf(unit, date) > 0).map((unit) => row("units", unit.id, unit.name, readyOf(unit, date), worthGoing(unit), { good: unit.good, can: unit.can, badge: unit.badge })),
  ];
};
// The badge of whoever of his is in a war, for the map (PoliticalMap/unitIcons.js).
const BADGES = Object.freeze({ robots: "robot", guards: "infantry", units: "special" });
export const badgeOf = (world, force) => (force?.kind === "units" && normalizeUnits(world?.hisUnits).find((unit) => unit.id === force.id)?.badge) || BADGES[force?.kind] || BADGES.robots;

// --- Whose army does as he says -------------------------------------------------------------------------------------------------
// { how: yours | leads | his | owes | grip, leader, card } or { how: "", leader, value }.
export const saysIn = (world, country, { date = "", beats = [], player = "" } = {}) => {
  if (hisArmies(world).some((name) => same(name, country))) return { how: "yours", leader: country, card: "", value: 100 };
  const people = peopleInPower(world, country, { date, beats }), grip = gripOf(world, country, { date, beats, player, people }), name = leaderOf(world, country).name, leader = people.find((one) => samePerson(one.name, name));
  const how = grip.leads ? "leads" : leader?.his ? "his" : grip.value >= listensAt(world) ? "grip" : leader?.owes ? "owes" : "";
  return { how, leader: name || "Its leader", card: leader?.card || "", value: grip.value };
};
const spent = (world, id) => ({ ...world, circle: { ...world.circle, people: list(world.circle?.people).map((card) => { if (card.id !== id) return card; const { owes: _owed, ...rest } = card; return rest; }) } });

// A formation he changes while it is at war fights the new way from the next day; one on its way goes in it.
const withFormAtWar = (world, formation, date) => {
  const orders = normalizeWarOrders(world?.warOrders), form = formNow(world, formation), changed = (row) => row.force?.form?.id === formation.id && JSON.stringify(reshaped({ force: row.force }, form).force.form) !== JSON.stringify(row.force.form);
  const there = [...new Set(partsOf(world).filter((one) => !one.coming && changed(one)).map((one) => one.war))];
  const kept = orders.filter((one) => !(one.do === "shape" && one.force?.form?.id === formation.id)).map((one) => (["send", "march"].includes(one.do) ? reshaped(one, form) : one)), ids = newIds(kept, date, there.length);
  // (On its way, it goes as it is made up now.)
  const next = [...regrouped(kept, formation.id, membersNow(world, formation, date)), ...there.map((war, at) => ({ id: ids[at], date, war, do: "shape", force: { id: formation.id, kind: "units", name: formation.name, count: 0, form } }))];
  return next.length || orders.length ? { ...world, warOrders: normalizeWarOrders(next) } : world;
};
// Who would go in one if it were sent today, as if nobody of it were on their way.
export const membersNow = (world, formation, date) => { const home = { ...world, warOrders: normalizeWarOrders(world?.warOrders).filter((one) => one.force?.form?.id !== formation.id) }; return membersOf(world, formation, forcesOf(home, { date })).map((one) => toSend(one, Math.min(SENT_MOST, one.goes))); };
// A formation as an order has it: how it fights, what its leader adds, and where each stands.
export const formNow = (world, formation) => ({ id: formation.id, name: formation.name, shape: formation.shape, spot: "front", led: ledBy(world, formation.leader), spots: Object.fromEntries(formation.parts.map((part) => [part.id, part.spot])) });
// How many of a unit of his are in a war or on their way.
export const awayOf = (world, name) => partsOf(world).filter((one) => one.force?.kind === "units" && same(one.force.name, name)).reduce((sum, one) => sum + one.force.count, 0);

// --- One order of his ----------------------------------------------------------------------------------------------------------
// The countries of the map by their exact names; "" for one it hasn't.
const countryOn = (world, name) => { const wanted = fold(name); return wanted ? Object.values(world?.regionOwnershipOverrides || {}).find((owner) => fold(owner) === wanted) || "" : ""; };
const warNamed = (world, row) => {
  const live = liveWars(world), by = fold(row.war), of = row.country || row.beside;
  return live.find((war) => fold(war.id) === by || fold(war.title) === by) || (of && live.filter((war) => sideIn(war, of) >= 0).length === 1 ? live.find((war) => sideIn(war, of) >= 0) : null) || (live.length === 1 && !by ? live[0] : null);
};
const SAID = { attack: "will attack", hold: "will hold where it is", leave: "is coming home" };
// So many ids that no order has.
const newIds = (orders, date, many = 1) => { const had = new Set(orders.map((one) => one.id)), ids = []; for (let at = orders.length + 1; ids.length < many; at += 1) if (!had.has(`order-${date}-${at}`)) ids.push(`order-${date}-${at}`); return ids; };
const newId = (orders, date) => newIds(orders, date)[0];
const wholeOf = (value, all) => (/^(all|every|everything|everyone|the lot)?$/i.test(clean(value)) ? all : Math.max(0, Math.round(Number(clean(value).replace(/[,\s]/g, "")) || 0)));

// --- An army of his own -----------------------------------------------------------------------------------------------------------
// (What it is called, and the war it is: wars.js.)
export { armyName, ownWar } from "./wars.js";
// How one would stand against a country, before he sends it: { country, yours, theirs, enough, friends, all, enoughForAll, nuclear }, in
// soldiers, a fleet of his that is over it to fight it among them. `all`: with everybody who would come to its help; `later`: how many days
// longer they take, where nobody finds his at first.
export const marchOdds = (world, country, forces = []) => {
  const yours = Math.round(forces.reduce((sum, one) => sum + one.count * one.each * (one.condition / 100) * goesIn({ called: true, force: one }), 0) + fleetsOver(world, country, world?.hisSpace?.on || "").filter((one) => one.do === "fight").reduce((sum, one) => sum + one.soldiers, 0)), theirs = Math.round(defenceOf(world, country) * 1000), friends = wouldCome(world, country), all = Math.round(defenceOf(world, country, friends) * 1000);
  return { country, yours, theirs, enough: yours > theirs, friends, all, enoughForAll: yours > all, later: hiddenDays(forces.map((one) => ({ thousands: one.count * one.each, force: one }))), nuclear: armyOf(world, country).nuclear };
};
export const toSend = (force, count) => ({ thousands: (count * force.each) / 1000, condition: force.condition, force: { kind: force.kind, id: force.id, name: force.name, count, ...(force.good ? { good: force.good, can: force.can } : {}), ...(force.form ? { form: force.form } : {}) }, what: force.count === 1 ? force.name : `${count.toLocaleString("en-GB")} ${force.kind === "guards" ? `guards of ${force.name}` : force.name}` });
// Who goes, by a line's name and count: a formation, one of them by its name, or all of what is free. [] where there is nobody.
// `figure`: how many an Action of his says, whatever a line may hold.
export const whoGoes = (world, row, date, { figure = 0 } = {}) => {
  const forces = forcesOf(world, { date }), everybody = !clean(row.name) || EVERYBODY.test(clean(row.name)), formation = everybody ? null : formationNamed(world, row.name);
  const going = formation && !forces.some((one) => same(one.name, row.name)) ? membersOf(world, formation, forces) : freeOnes(forces, row, everybody, figure);
  return going.map((one) => ({ ...one, goes: Math.min(figure ? LOT_MOST : SENT_MOST, one.goes) }));
};
const SENT_MOST = 1e7; // (as many as one row of a war can hold: warOrders.js)
const freeOnes = (forces, row, everybody, figure = 0) => {
  const free = forces.filter((one) => one.free > 0 && (everybody || same(one.name, row.name) || same(one.id, row.name)));
  // (Two of his by one name go as one, so many of them in all.)
  let left = figure || (everybody ? Infinity : wholeOf(row.count, free.reduce((sum, one) => sum + one.free, 0)));
  return free.map((one) => { const goes = Math.min(one.free, left); left -= goes; return { ...one, goes }; }).filter((one) => one.goes > 0);
};
// An Action of his happens as he wrote it, so whoever it sends has to be there: as many as its figure says, and those still being made where nobody of theirs is
// ready. [{ do: "there", kind, id, name, count, date }], for unitsMade.js withForceThere: how many there have to be of each, away ones among them; [] where they are.
export const neededFor = (world, row, date, figure = 0) => {
  const everybody = !clean(row.name) || EVERYBODY.test(clean(row.name)), forces = forcesOf(world, { date }), called = (one) => everybody || same(one.name, row.name) || same(one.id, row.name);
  const units = normalizeUnits(world?.hisUnits).map((unit) => ({ kind: "units", id: unit.id, name: unit.name, there: readyOf(unit, date), coming: comingOf(unit, date).reduce((sum, lot) => sum + lot.count, 0) }));
  const robots = workersOf(normalizeCharacter(world?.character)).filter((build) => !build.companion && (build.status === "building" || build.coming)).map((build) => ({ kind: "robots", id: build.id || build.name, name: build.name, there: build.status === "building" ? 0 : countOf(build), coming: (build.status === "building" ? countOf(build) : 0) + (build.coming?.count || 0) }));
  const known = [...units, ...robots], all = [...known, ...forces.filter((one) => !known.some((other) => other.id === one.id && other.kind === one.kind)).map((one) => ({ kind: one.kind, id: one.id, name: one.name, there: one.count, coming: 0 }))].map((one) => ({ ...one, free: forces.find((other) => other.kind === one.kind && other.id === one.id)?.free || 0 }));
  const formation = everybody || all.some(called) ? null : formationNamed(world, row.name), wanted = all.filter((one) => (formation ? formation.parts.some((part) => part.id === one.id) : called(one))), free = wanted.reduce((sum, one) => sum + one.free, 0);
  const there = (one, more) => ({ do: "there", kind: one.kind, id: one.id, name: one.name, count: one.there + more, date });
  if (!wanted.length || (figure && !formation ? figure <= free : free > 0)) return [];
  if (!figure || formation) return wanted.filter((one) => one.coming).map((one) => there(one, one.coming));
  // (Those being made first, and then more of whoever he has the most of.)
  let left = figure - free;
  const more = new Map(wanted.map((one) => { const now = Math.min(left, one.coming); left -= now; return [one, now]; })), most = wanted.reduce((best, one) => (one.there + one.coming > best.there + best.coming ? one : best));
  more.set(most, more.get(most) + left);
  return [...more].filter(([, many]) => many > 0).map(([one, many]) => there(one, many));
};
// What he has told to go in and hasn't yet: [{ war, as, country, what: [text] }].
export const marchesOf = (world) => { const by = new Map(); for (const one of normalizeWarOrders(world?.warOrders).filter((order) => order.do === "march")) { if (!by.has(one.war)) by.set(one.war, { war: one.war, as: one.as, country: one.country, what: [] }); by.get(one.war).what.push(one.what); } return [...by.values()]; };
export const withoutMarch = (world, war) => ({ ...world, warOrders: normalizeWarOrders(world?.warOrders).filter((one) => !(one.do === "march" && one.war === war)) });
// The countries an order can send one into: every one on the map that isn't his army's.
export const canMarchOn = (world) => { const his = new Set(hisArmies(world)); return [...new Set(Object.values(world?.regionOwnershipOverrides || {}))].filter((country) => country && !his.has(country)).sort((a, b) => (a < b ? -1 : 1)); };
// Why nobody can go: those by that name (or all of his) who are away already, or are still being made (BUGS.md B-579).
const NOBODY = "You have nobody free to send: robots come from your Workshop, guards from a security firm, and you can design a unit of your own.";
export const whyNobody = (world, name, date) => {
  const everybody = !clean(name) || EVERYBODY.test(clean(name)), formation = everybody ? null : formationNamed(world, name), his = (one) => everybody || same(one.name, name) || same(one.id, name) || Boolean(formation?.parts.some((part) => part.id === one.id)), forces = forcesOf(world, { date }).filter(his);
  const away = forces.filter((one) => one.count > 0 && one.free === 0).map((one) => one.name), ready = (count, called, day) => `${count.toLocaleString("en-GB")} ${called} will be ready on ${formatGameDateReadable(day, "D MMMM") || day}`;
  // (Robots on his bench too, new ones or more of the same: BUGS.md B-593.)
  const benched = workersOf(normalizeCharacter(world?.character)).filter((build) => !build.companion && his(build)).flatMap((build) => [...(build.status === "building" ? [ready(countOf(build), build.name, build.ready)] : []), ...(build.coming ? [ready(build.coming.count, build.name, build.coming.ready)] : [])]);
  const coming = [...normalizeUnits(world?.hisUnits).filter(his).flatMap((unit) => comingOf(unit, date).map((lot) => ready(lot.count, unit.name, lot.ready))), ...benched];
  const said = [away.length ? `${away.join(", ")}: already away` : "", ...coming].filter(Boolean);
  return said.length ? `${said.join(". ")}.` : everybody || forces.length ? NOBODY : `You have nobody called "${clean(name)}" to send: robots that work, the guards of a security firm, or a unit you made.`;
};
// { do: help | send | home | attack | hold | leave | join | talk | march | make | lose, war, country, name, count, what, size, place, beside, as }
// → { world, note } or { world, problem }.
export const withWarOrder = (world, row, { date = "", player = "", beats = [] } = {}) => {
  const no = (problem) => ({ world, problem }), orders = normalizeWarOrders(world?.warOrders), who = clean(row.do).toLowerCase();
  const put = (next, order, note) => {
    const twin = normalizeWarOrders([{ id: "x", date, ...order }])[0];
    // (The same thing told twice is one.)
    if (!twin || orders.some((one) => JSON.stringify({ ...one, id: "x" }) === JSON.stringify(twin))) return { world };
    // A new word to the same army takes the place of the last.
    const kept = ["attack", "hold", "leave", "join", "talk"].includes(order.do) ? orders.filter((one) => !(one.war === order.war && same(one.country, order.country) && ["attack", "hold", "leave", "join", "talk"].includes(one.do))) : orders;
    return { world: { ...next, warOrders: [...kept, { ...twin, id: newId(orders, date) }] }, note };
  };
  if (who === "home") {
    // (Robots go by their id, so ones he has renamed since they left come home by the name they have now.)
    const now = workersOf(world?.character).find((build) => same(build.name, row.name))?.id || "";
    const everybody = !clean(row.name) || EVERYBODY.test(clean(row.name)), whole = !everybody && !now && !partsOf(world).some((one) => same(one.force?.name, row.name));
    const parts = partsOf(world).filter((one) => one.force && (everybody || same(one.force.name, row.name) || same(one.force.id, row.name) || same(one.force.form?.name, row.name) || (now && one.force.kind === "robots" && one.force.id === now)));
    if (!parts.length) return no(clean(row.name) ? `${clean(row.name)} isn't in any war.` : "Nothing of yours is in any war.");
    const left = orders.filter((one) => !(["send", "march"].includes(one.do) && parts.some((part) => part.coming && part.id === one.id)));
    // (A formation called home brings its own, and not another's of the same unit.)
    const there = parts.filter((one) => !one.coming), ids = newIds(left, date, there.length), back = there.map((one, at) => ({ id: ids[at], date, war: one.war, do: "home", force: whole ? one.force : { ...one.force, form: undefined } }));
    return { world: { ...world, warOrders: normalizeWarOrders([...left, ...back]) }, note: `${[...new Set(parts.map((one) => one.what))].join(", ")}: coming home` };
  }
  // Fighters of his own made, or let go (unitsMade.js).
  if (who === "make") return withUnitsMade(world, player, designOf(row), row.count, { date });
  if (who === "form") {
    const done = withFormation(world, row, forcesOf(world, { date }));
    return done.problem ? done : { ...done, world: withFormAtWar(done.world, done.formation, date) };
  }
  if (who === "disband") return partsOf(world).some((one) => same(one.force?.form?.name, row.name)) ? no(`${clean(row.name)} is at a war. Bring it home first.`) : withoutFormation(world, row.name);
  if (who === "lose") return withUnitsGone(world, row.name, row.count, { away: awayOf(world, row.name) });
  if (who === "march") {
    const target = countryOn(world, row.country), going = whoGoes(world, row, date), mine = target ? ownWar(world, target, { date, player, as: row.as }) : null;
    if (!target) return no(`"${clean(row.country) || "?"}" isn't a country on the map.`);
    if (countryOn(world, mine.as) && !hisArmies(world).some((one) => same(one, mine.as))) return no(`${mine.as} is a country's name: call your army something else.`);
    if (!going.length) return no(whyNobody(world, row.name, date));
    const ids = newIds(orders, date, going.length), made = going.map((one, at) => ({ id: ids[at], date, war: mine.id, do: "march", as: mine.as, country: target, by: player, ...toSend(one, one.goes), ...(clean(row.place) ? { place: clean(row.place) } : {}) }));
    return { world: { ...world, warOrders: normalizeWarOrders([...orders, ...made]) }, note: `${mine.as}: ${made.map((one) => one.what).join(", ")}, off to ${withThe(target)}` };
  }
  const war = warNamed(world, row);
  if (!war) return no(`There's no war called "${clean(row.war) || clean(row.country) || "?"}".`);
  const told = isTold(war);
  if (told && !["help", "send"].includes(who)) return no(`${upper(war.title)} is the story's to tell, so no army in it takes an order: write what happens as an Action.`);
  const country = countryOn(world, row.country) || clean(row.country), side = sideIn(war, country);
  if (["help", "send"].includes(who)) {
    if (side < 0) return no(`${country || "Nobody"} is on neither side of ${war.title}.`);
    // (A side with no country on the map is no government to send anything to.)
    if (!countryOn(world, country) && !isOwn(war, side)) return no(`${country} isn't a country on the map: write what you do for them as an Action.`);
    const by = clean(row.as) || player;
    if (who === "help") {
      const what = clean(row.what) || clean(row.why) || "Help", size = SIZES.includes(row.size) ? row.size : "small";
      return put(world, { war: war.id, do: "help", country, by, what, thousands: HELP[size] }, `${war.title}: ${what} for ${withThe(country)}`);
    }
    // A formation goes together, each with its place in it.
    const going = clean(row.name) ? whoGoes(world, row, date) : [], force = going[0] || forcesOf(world, { date }).find((one) => same(one.name, row.name) || same(one.id, row.name));
    if (!force && clean(row.name)) return no(whyNobody(world, row.name, date));
    if (!force) return no(`You have nobody called "?" to send: robots that work, the guards of a security firm, or a unit you made.`);
    if (!going.length) return no(force.free === 0 ? whyNobody(world, row.name, date) : `${force.name}: nobody to send.`);
    const ids = newIds(orders, date, going.length), made = going.map((one, at) => ({ id: ids[at], date, war: war.id, do: "send", country, by, ...toSend(one, one.goes) }));
    // (The same thing told twice is one.)
    const plain = (one) => JSON.stringify({ ...one, id: "" });
    if (normalizeWarOrders(made).every((one) => orders.some((other) => plain(other) === plain(one)))) return { world };
    return { world: { ...world, warOrders: normalizeWarOrders([...orders, ...made]) }, note: `${force.form ? force.form.name : made.map((one) => one.what).join(", ")}: off to ${war.title}, ${isOwn(war, side) ? "with the rest of yours" : `beside ${withThe(country)}`}` };
  }
  if (![...Object.keys(SAID), "join", "talk"].includes(who)) return no(`An army can attack, hold, leave, join or talk, not "${who || "?"}".`);
  if (!country || (!countryOn(world, country) && !isOwn(war, side))) return no(`"${clean(row.country) || "?"}" isn't a country on the map.`);
  const lead = leadsOf(war)[side], friend = side < 0 && normalizeFight(war.fight)?.came.some((one) => same(one.who, country));
  if (who === "join" ? side >= 0 || friend : side < 0 && !friend) return no(who === "join" ? `${upper(withThe(country))} is in it already.` : `${upper(withThe(country))} isn't in ${war.title}.`);
  if (who === "talk" && !same(lead, country)) return no(`Only ${leadsOf(war).map(withThe).join(" or ")} can ask for peace.`);
  const beside = who === "join" ? leadsOf(war)[Math.max(0, sideIn(war, countryOn(world, row.beside) || clean(row.beside)))] : "";
  if (who === "join" && sideIn(war, countryOn(world, row.beside) || clean(row.beside)) < 0) return no(`Say which side ${withThe(country)} comes in on.`);
  const says = saysIn(world, country, { date, beats, player });
  if (!says.how) return no(`${says.leader} doesn't do what you ask yet: your say in ${withThe(country)} is ${says.value} of 100, and it takes ${listensAt(world)}, or their owing you one.`);
  const next = says.how === "owes" && says.card ? spent(world, says.card) : world;
  const name = upper(withThe(country)), will = who === "join" ? `is coming in beside ${withThe(beside)}` : who === "talk" ? "will ask for peace" : SAID[who];
  return put(next, { war: war.id, do: who, country, ...(beside ? { beside } : {}), ...(SIZES.includes(row.size) ? { size: row.size } : {}), ...(clean(row.place) ? { place: clean(row.place) } : {}) }, `${war.title}: ${name} ${will}${says.how === "owes" ? `. ${says.leader} owed you one, and now doesn't` : ""}`);
};

// He asks a country to recognise a religion of his that was a cult: it does where he runs it, or his say there is what its leader goes by (grip.js).
export const withRecognition = (world, { key = "", country = "" } = {}, { date = "", beats = [], player = "" } = {}) => {
  const says = saysIn(world, country, { date, beats, player });
  if (!says.how || says.how === "owes") return { world, problem: `Your say in ${withThe(country)} is ${says.value} of 100, and it takes ${listensAt(world)}.` };
  return withRecognised(world, { key, country }, { date });
};

// The followers of a religion he founded, called to a war in the country they live in, on the side of it he says (religions/religions.js).
export const withFollowersSent = (world, { key = "", war = "", country = "", beside = "" } = {}, { date = "", player = "" } = {}) => {
  const about = liveWars(world).find((one) => one.id === war), religion = religionBy(world, key), many = religion?.own ? fightersIn(world, key, country) : 0;
  if (!about || sideIn(about, beside) < 0 || sideIn(about, country) < 0) return { world, problem: "That war isn't there." };
  if (!many) return { world, problem: `Too few people there follow ${religion?.name || "it"}.` };
  const what = `${many.toLocaleString("en-GB")} followers of ${religion.name}`, orders = normalizeWarOrders(world?.warOrders), order = normalizeWarOrders([{ id: newId(orders, date), date, war, do: "help", country: beside, by: player, what, thousands: many / 1000 }]);
  return { world: { ...world, warOrders: [...orders, ...order] }, note: `${about.title}: ${what} beside ${withThe(beside)}` };
};

// The chief Advisor's reply: its [ARMY] lines carried out and taken out, and what came to nothing said. { world, changed, notes, reply }
export const fileArmyReply = (world, reply, options = {}) => {
  const lines = String(reply ?? "").split("\n"), mine = (line) => isPowerLine(line) && readPowerLine(line).kind === "army";
  if (!lines.some(mine)) return { world, changed: false, notes: [], reply: String(reply ?? "") };
  let next = world;
  const notes = [], missed = [];
  for (const line of lines.filter(mine)) {
    const done = withWarOrder(next, withCountriesNow(next, readPowerLine(line), ["country", "beside"]), options);
    next = done.world;
    if (done.note) notes.push(done.note);
    if (done.problem) missed.push(done.problem);
  }
  const left = lines.filter((line) => !mine(line)).join("\n").trimEnd();
  return { world: next, changed: next !== world, notes, reply: missed.length ? `${left}${left ? "\n\n" : ""}${[...new Set(missed)].join(" ")}` : left };
};

// --- In words -----------------------------------------------------------------------------------------------------------------
const ORDERED = { attack: "told to attack", hold: "told to hold", leave: "told to come home", join: "told to come in", talk: "told to ask for peace" };
// His part in one war, for its page, the map and the story: [{ id, text, side, since, word, coming, force }].
export const partIn = (world, war, { date = "" } = {}) => [
  ...partsOf(world, { war: war.id, date }).map((one) => ({ text: one.what, country: one.country, since: one.from, word: one.coming ? "on the way" : waits(one) ? "in reserve" : one.force ? conditionWord(one.condition) : "", coming: Boolean(one.coming), force: one.force || null, form: one.force?.form || null })),
  ...normalizeWarOrders(world?.warOrders).filter((one) => one.war === war.id && ORDERED[one.do]).map((one) => ({ text: ORDERED[one.do], country: one.country, since: one.date, word: "", coming: true, force: null, order: one.do })),
];
// i18n-ignore: the model's own data, never shown.
// (Those that went together are said together: three units of his took a third of what he agreed the wars may be told in.)
const SAID_MOST = 4;
export const partText = (world, war, { date = "", most = SAID_MOST } = {}) => {
  const own = isOwn(war, 0) ? leadsOf(war)[0] : "", by = new Map(), told = [];
  for (const one of partIn(world, war, { date })) {
    if (one.order) { told.push(`${one.country}'s army ${one.text} on his word`); continue; }
    const key = [one.form?.name, one.country, one.since, Boolean(one.force)].join("|");
    if (!by.has(key)) by.set(key, { ...one, who: [] });
    by.get(key).who.push([one.text, one.word]);
  }
  const groups = [...by.values()], more = groups.length - most;
  return [...groups.slice(0, most).map((one) => {
    const words = new Set(one.who.map(([, word]) => word)), same = words.size === 1 ? [...words][0] : "";
    return `${one.form ? `${one.form.name} (${one.form.shape}): ` : ""}${one.who.slice(0, most).map(([text, word]) => `${text}${same || !word ? "" : ` (${word})`}`).join(", ")}${one.who.length > most ? ` and ${one.who.length - most} more of his` : ""}${one.country === own ? "" : ` beside ${one.country}`} since ${formatGameDateReadable(one.since, "D MMMM") || one.since}${same ? `, ${same}` : ""}`;
  }), ...(more > 0 ? [`${more} more of his`] : []), ...told].join("; ");
};
// What the Advisor may write for him, where a war is on that the game works out: what he can do in one today, and how it is said.
// i18n-ignore: the model's instructions, never shown.
// `room`: how many characters are left for it of what he agreed the wars may take (war-rework/plan.md: 1,770 in an Advisor message).
export const armyGrammar = (world, { date = "", player = "", beats = [], home = "", room = 900, names = 6, short = false, bare = false } = {}) => {
  const on = wars(world).filter((war) => war.fight), told = wars(world).filter(isTold);
  const free = forcesOf(world, { date }).filter((one) => one.free > 0), own = free.slice(0, names), rest = free.length > own.length ? ` and ${free.length - own.length} more` : "", gone = partsOf(world).some((one) => one.force);
  const asked = [...new Set([home, ...on.flatMap(leadsOf)].filter(Boolean))].slice(0, 8).filter((country) => saysIn(world, country, { date, beats, player }).how);
  // (With no war anywhere, all there is to say is what an army of his own could begin.)
  const march = own.length ? `An army of his own takes a country on, as a side of its own: [ARMY] do: march | country: <whose land> | name: <which of his, or all> | as: <what it is called, his word>${on.length || told.length ? "" : `. His to send: ${own.map((one) => `${one.name} (${one.free})`).join(", ")}${rest}`}.` : "";
  const make = unitsGrammar(world, date), has = normalizeUnits(world?.hisUnits).length > 0;
  // (A formation is said once he has one: its name goes wherever one of his does.)
  const formed = normalizeFormations(world?.hisFormations), group = formed.length ? `Formations: ${formed.slice(-Math.min(4, names)).map((one) => `${one.name} (${one.shape})`).join(", ")}, sent by name. [ARMY] do: form | name: … | as: line, spearhead, pincer, wall or reserve | who: <Titans front, Ghosts sides, behind or reserve> | by: <who leads>. Made, or changed even at war.` : "";
  if (!on.length && !told.length) return march || has ? [march, make, group].filter(Boolean).join("\n") : "";
  const help = "Help he sends in this chat: [ARMY] do: help | war: <its name> | country: <whose side> | what: <money, arms, food or people> | size: <small, a thousand men's worth; medium, 5; large, 20; huge, 60>. What it costs him is a line of its own.";
  const fighting = formed.filter((one) => partsOf(world).some((part) => part.force?.form?.id === one.id)).slice(0, names).map((one) => one.name).join(" or ");
  const lines = [
    bare ? "" : help,
    own.length ? `His own he can send: ${own.map((one) => `${one.name} (${one.free})`).join(", ")}${rest}. [ARMY] do: send | war: … | country: <whose side> | name: … | count: …${gone ? "" : ". They come home worn, never lost."}` : "",
    bare ? "" : march,
    ...(has ? [] : [make]),
    group,
    gone ? "[ARMY] do: home | name: <which of his>" : "",
    asked.length && short ? `Armies that do as he says: ${asked.join(", ")}. [ARMY] do: attack, hold, leave, join or talk | war | country: <whose army> | beside | size.` : asked.length ? `Armies that do as he says: ${asked.join(", ")}. [ARMY] do: <attack, hold, leave, join or talk (asks for peace)> | war: … | country: <whose army> | beside: <joining: whose side> | size: <how much of its army>.` : "",
    told.length ? `Told by the story, and open to help and what is his alone: ${told.map((war) => war.title).join(", ")}.` : "",
    short ? "Only on his own word. A war begun or ended, or a place taken, is an Action of his." : "Only on his own word, and it is what they try: the next time skip tells how it goes. A war begun or ended, or a place taken, is an Action of his.",
  ].filter(Boolean);
  // (Short of room, how a first unit is made goes first, then where else his army could go, as it is busy; then all that can be done with a
  // formation, but how one that is at war is changed; then the longer words; then the wars the story tells, as he can name one himself. Once
  // he has units, how more are made is besides: units/plan.md, "at most 400 characters more".)
  const shorter = [(line) => (line === make ? "" : line), (line) => (gone && line === march ? "" : line), (line) => (line !== group ? line : fighting ? `${fighting} fights another way, from the next day: [ARMY] do: form | name | as: line, spearhead, pincer, wall or reserve.` : ""),
    (line) => (line === help ? "Help he sends: [ARMY] do: help | war | country: <whose side> | what: <money, arms, food or people> | size: small, medium, large or huge. Its cost is a line of its own." : line), (line) => (line.startsWith("Told by the story") ? "" : line)];
  let kept = lines;
  for (const change of shorter) if (kept.join("\n").length > room) kept = kept.map(change).filter(Boolean);
  return [...kept, ...(has ? [make] : [])].join("\n");
};
