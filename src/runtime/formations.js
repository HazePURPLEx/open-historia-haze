/*! Open Historia — formations © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "How can we create formations as well?" (HazePURPLEx, 2026-12-23 14:25; docs/integration/units/plan.md, step 2.) A named group of what is
// his, with somebody in command and one way of fighting. He gives it one order, and the war decides the rest, with no luck in it: each way of
// fighting is a real difference in wars.js, and none of them makes anybody weaker.
//
//   world.hisFormations   [{ id, name, shape, leader, parts: [{ id, count, spot }] }]
//     parts    who is in it: a unit, his robots or his guards by their id (hisPart.js forcesOf), how many (0: all there are), and where they
//              stand: in front, at the sides, behind, or in reserve
//     leader   somebody of his circle by name; "" is him
//
// Whoever is sent in one carries it on their row of the war: `force.form` { id, name, shape, spot, led }, `led` how much its commander helps;
// and `called`, the day somebody who waited in reserve went in, `held` the day they began to, where that isn't the day they came. EVERY SIZE HERE IS A FIRST GUESS. Pure.
import { keptOf, mostOf } from "./rules/numbers.js";
import { normalizeCircle, worksForHim } from "./circle.js";
import { diffGameDays } from "./gameDates.js";
import { slugOf } from "./units.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value, most = 80) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
const fold = (value) => clean(value).toLowerCase();
export const SHAPES = Object.freeze({
  line: { label: "Line", says: "Goes forward in five places at once, and takes the most ground." },
  spearhead: { label: "Spearhead", says: "Puts its weight on one place at a time, and goes through it three times as fast." },
  pincer: { label: "Pincer", says: "Goes round. A place it has on two sides falls twice as fast, and one that's cut off far sooner." },
  wall: { label: "Wall", says: "Digs in. Standing its ground it's worth over half as much again, and wears half as fast." },
  reserve: { label: "Reserve", says: "Waits behind the others, and doesn't wear. Once they aren't winning at full speed it goes in, worth a quarter more if it waited a week." },
});
export const SPOTS = Object.freeze({ front: "In front", side: "At the sides", back: "Behind", reserve: "In reserve" });

// --- The record ------------------------------------------------------------------------------------------------------------------
const shapeSaid = (value, or = "line") => (Object.hasOwn(SHAPES, fold(value)) ? fold(value) : or);
export const EVERYBODY = /^(all|every|everything|everyone|everybody|the lot)$/i;
const spotSaid = (value) => ({ front: "front", side: "side", sides: "side", back: "back", behind: "back", reserve: "reserve" })[fold(value)] || "front";
export const normalizeFormation = (raw) => {
  const name = clean(raw?.name), seen = new Set();
  if (!name) return null;
  const parts = list(raw.parts).map((part) => ({ id: clean(part?.id), count: Math.max(0, Math.floor(Number(part?.count)) || 0), spot: spotSaid(part?.spot) })).filter((part) => part.id && !seen.has(part.id) && seen.add(part.id));
  return { id: clean(raw.id) || `form-${slugOf(name)}`, name, shape: shapeSaid(raw.shape), leader: clean(raw.leader, 60), parts: parts.slice(0, 30) };
};
export const normalizeFormations = (raw) => {
  const seen = new Set();
  return list(raw).map(normalizeFormation).filter((one) => one && !seen.has(fold(one.name)) && seen.add(fold(one.name))).slice(0, keptOf("m-formations"));
};
export const formationNamed = (world, name) => (clean(name) ? normalizeFormations(world?.hisFormations).find((one) => fold(one.name) === fold(name) || fold(one.id) === fold(name)) || null : null);
// What goes with somebody sent in one: { form }; {} for whoever isn't.
export const formOf = (raw) => (clean(raw?.form?.id) ? { form: { id: clean(raw.form.id), name: clean(raw.form.name), shape: shapeSaid(raw.form.shape), spot: spotSaid(raw.form.spot), led: Math.max(0, Math.min(LED_MOST, Number(raw.form.led) || 0)), ...(raw.form.spots && typeof raw.form.spots === "object" ? { spots: Object.fromEntries(Object.entries(raw.form.spots).slice(0, 30).map(([id, spot]) => [clean(id), spotSaid(spot)])) } : {}) } } : {});
// Somebody in one that fights another way, or stands elsewhere in it, from a day on (an order `shape`): the row or the order they are on.
export const reshaped = (row, form, date = "") => {
  if (row?.force?.form?.id !== form.id || row.to) return row;
  const { called: _called, held: _held, ...rest } = row, { spots, ...now } = form, force = { ...row.force, form: { ...row.force.form, name: now.name || row.force.form.name, shape: now.shape, led: now.led, spot: spots?.[row.force.id] || row.force.form.spot } };
  return waits({ force }) && waits({ force: row.force }) ? { ...row, force } : { ...rest, force, ...(date && waits({ force }) ? { held: date } : {}) };
};

// Those of one on their way, as `members` now (what each sends: hisPart.js toSend). Where parts of it are off to two places, they go as told.
export const regrouped = (orders, id, members) => {
  const mine = list(orders).filter((one) => ["send", "march"].includes(one.do) && one.force?.form?.id === id), [first] = mine;
  if (!first || !list(members).length || mine.some((one) => one.war !== first.war)) return orders;
  return [...orders.filter((one) => !mine.includes(one)), ...members.map((member, at) => ({ ...first, ...member, id: at ? `${first.id}~${at}` : first.id }))];
};

// --- Who can lead one, and how much it helps: a tenth more at most, and never less ---------------------------------------------------------
const LED_MOST = 0.1, LED = 0.05, A_DEED = 0.01;
const READY = new Set(["active", "wounded"]);
export const leadersOf = (world) => normalizeCircle(world?.circle).people.filter((person) => worksForHim(person) && READY.has(person.status)).map((person) => ({ name: person.name, helps: Math.min(LED_MOST, LED + A_DEED * person.deeds.length) }));
export const ledBy = (world, leader) => (clean(leader) ? leadersOf(world).find((one) => fold(one.name) === fold(leader))?.helps ?? 0 : LED_MOST);

// --- What it does in a war (wars.js) ---------------------------------------------------------------------------------------------------
const FRESH = 1.25, WAITED = 7, WALL = 1.6; // (fresh only for somebody who waited, a week at least)
const WEARS_AT = Object.freeze({ front: 1.5, side: 1, back: 0.5, reserve: 0.5 });
export const PLACES = 2;        // more places at once, in a line
export const THROUGH = 1.5;     // more of a pace on the one place, for a spearhead that would have had no more than one or two
export const ROUND = 1, CUT_OFF = 4; // and for a pincer, on a place held on two sides, and on one with nobody of its own beside it
export const shapeOn = (row) => row?.force?.form?.shape || "";
// Somebody told to wait, who hasn't been needed yet: not in the fight, and not worn by it.
export const waits = (row) => Boolean(row?.force?.form) && !row.called && (row.force.form.shape === "reserve" || row.force.form.spot === "reserve");
// What being in one makes of somebody going forward, and standing.
export const goesIn = (row) => { const form = row?.force?.form; return !form ? 1 : waits(row) ? 0 : (1 + form.led) * (form.shape === "reserve" && row.from && diffGameDays(row.held || row.from, row.called) >= WAITED ? FRESH : 1); };
export const standsIn = (row) => goesIn(row) * (shapeOn(row) === "wall" ? WALL : 1);
// How fast somebody in one wears beside the usual: those in front first, those behind last, and no more in all than anybody would.
export const wearsIn = (row, rows, holding) => {
  const form = row?.force?.form;
  if (!form) return 1;
  if (waits(row)) return 0;
  const beside = list(rows).filter((one) => one.force?.form?.id === form.id && !one.to && !waits(one)), all = beside.reduce((sum, one) => sum + one.thousands, 0);
  const usual = all ? beside.reduce((sum, one) => sum + one.thousands * WEARS_AT[one.force.form.spot], 0) / all : WEARS_AT[form.spot];
  return (WEARS_AT[form.spot] / usual) * (form.shape === "wall" && holding ? 0.5 : 1);
};

// --- Made, changed, broken up ------------------------------------------------------------------------------------------------------------
// "Titans front, Echo Legion sides": who is in one, each by the exact name of somebody of his, and the last word where they stand.
const partsSaid = (value, forces, missed) => clean(value, 400).split(/[,;]/).flatMap((said) => {
  const words = clean(said, 200), named = (text) => forces.find((one) => fold(one.name) === fold(text)), whole = named(words), [, name = "", spot = ""] = words.match(/^(.*\S)\s+(\S+)$/) || [];
  const force = whole || (/^(front|sides?|behind|back|reserve)$/i.test(spot) ? named(name) : null);
  if (!force && words) missed.push(words);
  return force ? [{ id: force.id, count: 0, spot: whole ? "front" : spotSaid(spot) }] : [];
});
// `said`: { name, shape, leader, parts } from the page, or { name, as, who, by } from a line. One he has already is changed by what is said of
// it, and by nothing else. `forces`: whoever he has (forcesOf). { world, formation, note } or { world, problem }.
export const withFormation = (world, said, forces) => {
  const all = normalizeFormations(world?.hisFormations), had = formationNamed(world, said.name), name = clean(said.name), no = (problem) => ({ world, problem });
  if (!name) return no("Give the formation a name.");
  if (EVERYBODY.test(name)) return no(`"${name}" means everybody of yours: call the formation something else.`);
  if (!had && all.length >= mostOf("m-formations")) return no(`You have ${mostOf("m-formations")} formations already, the most there can be.`);
  const missed = [], parts = said.parts ?? (clean(said.who) ? partsSaid(said.who, forces, missed) : had?.parts ?? []), wanted = said.shape ?? said.as, leader = said.leader ?? said.by;
  if (!parts.length) return no(`Say who is in ${name}: units, robots or guards of yours.`);
  if (clean(wanted) && !shapeSaid(wanted, "")) return no(`A formation fights as a line, spearhead, pincer, wall or reserve, not "${clean(wanted)}".`);
  const who = leader === undefined ? had?.leader ?? "" : clean(leader), him = !who || /^(him|himself|he|me)$/i.test(who) || fold(who) === fold(world?.person?.name), person = him ? null : leadersOf(world).find((one) => fold(one.name) === fold(who));
  // (One who led it and is gone leaves it to him; only somebody named now can be refused.)
  if (!him && !person && clean(leader)) return no(`${who} doesn't work for you, so can't lead it.`);
  const ids = new Set(all.map((one) => one.id)), base = `form-${slugOf(name)}`;
  let id = had?.id || base;
  for (let turn = 2; !had && ids.has(id); turn += 1) id = `${base}-${turn}`;
  const formation = normalizeFormation({ ...had, id, name: had?.name || name, shape: clean(wanted) ? wanted : had?.shape, leader: person?.name || "", parts });
  return { world: { ...world, hisFormations: had ? all.map((one) => (one.id === had.id ? formation : one)) : [...all, formation] }, formation, missed, note: `${formation.name}: ${SHAPES[formation.shape].label.toLowerCase()}${formation.leader ? `, led by ${formation.leader}` : ""}${missed.length ? `. You have nobody called ${missed.join(" or ")}` : ""}` };
};
export const withoutFormation = (world, name) => {
  const had = formationNamed(world, name), rest = normalizeFormations(world?.hisFormations).filter((one) => one.id !== had?.id), { hisFormations: _had, ...bare } = world;
  return had ? { world: rest.length ? { ...world, hisFormations: rest } : bare, note: `${had.name}: broken up` } : { world, problem: `You have no formation called "${clean(name) || "?"}".` };
};
// Who goes when one is sent: each part of it that is free, with its place in it. [{ …force, goes, form }]
export const membersOf = (world, formation, forces) => formation.parts.flatMap((part) => {
  const force = forces.find((one) => one.id === part.id), goes = force ? Math.min(force.free, part.count || force.free) : 0;
  return goes > 0 ? [{ ...force, goes, form: { id: formation.id, name: formation.name, shape: formation.shape, spot: part.spot, led: ledBy(world, formation.leader) } }] : [];
});
