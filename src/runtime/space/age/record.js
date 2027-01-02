/*! Open Historia — the space age, as it is kept © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// `world.hisSpace.age`: what he has beyond the satellites, craft and bases of atWork.js. Settled in docs/integration/space-age/build.md:
//
//   on        the last day it was all worked out to
//   pence     { in, out, home }: what was left under a penny, in thousandths of one, for the next day (money.js)
//   unpaid    the day since when he hasn't had the money for his research, which stands still till he has (settle.js)
//   unpaidHome                 the same of his research on the Earth, which is paid at home
//   tree      { found: [{ name, on }], going: [{ name, since, done }], goal, funding }
//   yards     [{ id, at, what, count, since, on }]                ships being built; at: "earth" or a colony's id
//   fleets    [{ id, name, colour, lead, ships, at, order, leg, aboard }]
//   design                     what his ships are built to (design.js)
//   colonies  [{ id, name, place, site, spot, land, since, base, calling, people, plots, next }]
//   posts                       who governs each world, star and sector, and what they may do (governed.js)
//   always, did                  what he always answers (always.js), and what his governors did for him (did.js)
//   goods, routes                what each star has in store and is short of, and what goes between stars (economy.js)
//   port                       where on the Earth his Freighters land what they bring (port.js)
//   sells, helped              what countries take from him up there, and whom his ships have helped (sales.js)
//   pirates, surprise           who is after his loads, and what nobody planned (raids.js)
//   farPirates                  who robs one of his regions (farPirates.js)
//   works                       the great works of his (workDone.js)
//   weapons, gone, were         his superweapons (weapons.js), the worlds that are no more, and how green each was on its last day (gone.js)
//   craters, holes              the regions a Long Stone has struck, and the stars that are black holes now (gone.js)
//   swept, eaten                the ground the Scythe, the Knell or the Grasp has emptied, and the moons and fields that are no more (gone.js)
//   wares                       { <key>: loads }: the rare goods he has (wares.js)
//   credits                     his money in space (credits.js)
//   markets                     { <place>: { on, <good>: how far he has moved its price } } (buying.js)
//   crystals                    { <black hole>: { on } }: the crystal works he has built (wares.js)
//   homes                       { <people>:<home>: { on, item } }: homes he bought in the cities of other peoples (cityHomes.js)
//   charts, relics              the star charts he bought, and what was dug up out there (relics.js)
//   outings                     what he has found on empty planets on foot (outings.js)
//   fuels                       which countries buy starlight fuel (spareGoods.js)
//   worlds, stars, regions      by their own key          towards
//   vault                       what only he knows of, where a scenario has it (vault.js)
//   him, been, stood            where he himself is, and the first day he was at each world, and stood on it (him.js)
//   pilot                       the ships he flies himself, and which of them he flies (pilot.js)
//   stopped                     { since, round, with: [name], had }: the Earth stands still from that day, while he works up here (stopped.js)
//   factions  [{ id, kind, name, since, of, mood, … }]        who has come to want something of their own (theirs.js)
//   signs, others             the first signs that somebody else is out there (meetings.js), and whoever he has seen or met (others.js, young.js)
//   powers                    how the great peoples live by themselves: goods, treaties, wars (powers.js)
//   life                      what he has found alive on other worlds (lifeFound.js)
//   names     [{ id, name, … }]                            who matters up there: admirals and governors with a wish of their own (named.js), and who works aboard his ships (crewed.js)
//   legend    [{ id, on, what, place, … }]                   his great days, and what he put up for each (legendKept.js)
//   stands    { id, on, day, chose, saw }                     who of them wants his job, and the day the colonies choose (stands.js)
//   battles, vessels         every fight that ended, and ships with a name of their own that are in no fleet of his
//   jobs                     work that is offered, taken or done          stations    everybody's stations, his among them (`owner`, stations.js)
//   troubles                 what has gone wrong on a colony and waits for somebody
//   told      [{ on, what, id, … }]: the last 200 things that happened
//   counts    { <kind>: the last number an id of it had }, in a game where others have a book of their own (space/owners/books.js)
//
// In such a game what is the same for everybody (SHARED) stands in `world.spaceShared` and not in anybody's record. It is read and written here as if it did, so nobody else has to know.
//
// Saved as small as it is: a part with nothing in it is left out, and a game with nothing at all has no `age`. Read with ageOf, every part is
// there. Each part's own file knows what is in its rows; here a row keeps all it came with, so a part nobody has built yet, or one from a newer
// game, is never lost. What makes no sense (a row with no name to it, a day that is no day) is left out. Nothing here is told to the AI. Pure.
import { isGameDate } from "../../gameDates.js";
import { normalizeSpace, spaceWithAge } from "../atWork.js";

const object = (value) => (value && typeof value === "object" && !Array.isArray(value) ? value : null);
const list = (value) => (Array.isArray(value) ? value : []);
const day = (value) => (isGameDate(value) ? value : "");
export const TOLD_MOST = 200;

const NONE = Object.freeze([]), NOTHING = Object.freeze({});
const NO_TREE = Object.freeze({ found: NONE, going: NONE, goal: "", funding: "" });
const EMPTY = Object.freeze({ on: "", counts: NOTHING, pence: Object.freeze({ in: 0, out: 0 }), unpaid: "", unpaidHome: "", tree: NO_TREE, yards: NONE, fleets: NONE, design: null, colonies: NONE, goods: NOTHING, routes: NONE, sells: NONE, helped: NOTHING, worlds: NOTHING, stars: NOTHING, regions: NOTHING, works: NOTHING, weapons: NONE, gone: NOTHING, were: NOTHING, craters: NOTHING, holes: NOTHING, swept: NOTHING, eaten: NOTHING, wares: NOTHING, crystals: NOTHING, homes: NOTHING, charts: NOTHING, relics: NOTHING, outings: NOTHING, fuels: NOTHING, posts: NOTHING, always: NOTHING, did: NOTHING, towards: "", port: null, galaxy: NOTHING, him: null, stood: NOTHING, been: NOTHING, pilot: null, vault: null, pirates: null, farPirates: null, surprise: null, factions: NONE, signs: NOTHING, others: NOTHING, powers: null, life: null, names: NONE, legend: NONE, stands: null, credits: 0, markets: NOTHING, battles: NONE, vessels: NONE, jobs: NONE, stations: NONE, troubles: NONE, stopped: null, told: NONE });

// Lists kept by a key of each row's own, the first of two alike.
const rows = (value, key, fits = () => true) => { const had = new Set(), all = list(value), good = all.filter((one) => { const id = object(one)?.[key]; return typeof id === "string" && id && !had.has(id) && fits(one) && had.add(id); }); return good.length === all.length ? all : good; };
const under = (value) => Math.max(0, Math.min(999, Math.floor(Number(value)) || 0));
const READ = {
  on: day, counts: object,
  pence: (raw) => { const all = { in: under(raw?.in), out: under(raw?.out), ...(under(raw?.home) ? { home: under(raw.home) } : {}) }; return all.in || all.out || all.home ? all : null; },
  unpaid: day, unpaidHome: day,
  tree: (raw) => {
    if (!object(raw)) return null;
    const { found, going, goal, funding, ...more } = raw, has = rows(found, "name", (one) => day(one.on)), under_way = rows(going, "name", (one) => day(one.since));
    const all = { ...more, ...(has.length ? { found: has } : {}), ...(under_way.length ? { going: under_way } : {}), ...(goal ? { goal } : {}), ...(funding ? { funding } : {}) };
    return Object.keys(all).length ? all : null;
  },
  yards: (raw) => rows(raw, "id"), fleets: (raw) => rows(raw, "id"), colonies: (raw) => rows(raw, "id"), factions: (raw) => rows(raw, "id", (one) => day(one.since)), weapons: (raw) => rows(raw, "id", (one) => day(one.since)), gone: object, were: object, craters: object, holes: object, swept: object, eaten: object,
  design: object, goods: object, routes: (raw) => rows(raw, "id", (one) => day(one.on)),
  names: (raw) => rows(raw, "id", (one) => day(one.since)), legend: (raw) => rows(raw, "id", (one) => day(one.on)),
  credits: (raw) => Math.max(0, Math.round(Number(raw) * 1e5) / 1e5 || 0), markets: object,
  stands: (raw) => (day(raw?.day) && raw.id ? raw : null),
  sells: (raw) => rows(raw, "id", (one) => typeof one.country === "string" && day(one.on)), helped: object,
  pilot: (raw) => { const ships = rows(raw?.ships, "id", (one) => day(one.on) && typeof one.kind === "string"); if (!ships.length) return null; const { at, stays, ...rest } = raw, sure = typeof at?.place === "string" && at.place && Number.isFinite(at.lng) && Number.isFinite(at.lat); return { ...rest, ships, ...(sure ? { at } : {}), ...(typeof stays?.place === "string" && stays.place && day(stays.due) ? { stays } : {}) }; },
  him: object, been: object, stood: object, vault: object, pirates: object, farPirates: object, works: object, wares: object, crystals: object, homes: object, charts: object, relics: object, outings: object, fuels: object, surprise: object, worlds: object, stars: object, regions: object, posts: object, always: object, did: object, port: object, galaxy: object, signs: object, others: object, powers: object, life: object,
  battles: (raw) => rows(raw, "id", (one) => day(one.on)), vessels: (raw) => rows(raw, "id", (one) => day(one.since)), jobs: (raw) => rows(raw, "id", (one) => day(one.on)), stations: (raw) => rows(raw, "id", (one) => day(one.since)), troubles: (raw) => rows(raw, "id", (one) => day(one.since)),
  stopped: (raw) => (day(raw?.since) ? { since: raw.since, round: Math.max(1, Math.floor(Number(raw.round)) || 1), with: (Array.isArray(raw.with) ? raw.with : []).filter((one) => typeof one === "string" && one), ...(Number.isFinite(raw.had) ? { had: raw.had } : {}) } : null),
  told: (raw) => { const all = list(raw).filter((one) => day(one?.on) && typeof one.what === "string" && one.what); return all.length > TOLD_MOST ? all.slice(-TOLD_MOST) : all; },
};
// (Some hold hundreds, and are asked each time anything of the record changes: so each is looked at once.)
const held = new WeakMap(), holds = (value) => { let any = held.get(value); if (any === undefined) held.set(value, any = Object.keys(value).length > 0); return any; };
const hasAny = (value) => (Array.isArray(value) ? value.length > 0 : object(value) ? holds(value) : value !== undefined && value !== null && value !== "" && value !== false);
// (Days and pence alone are no space age.)
const COUNTS = (key) => !["on", "pence", "unpaid", "unpaidHome"].includes(key);
// (Each part is read once: what has been read is known by itself, so a big one costs nothing the second time.)
const read = new Map(Object.keys(READ).map((key) => [key, new WeakMap()]));
const partOf = (key, raw) => {
  if (!READ[key]) return raw;
  if (!raw || typeof raw !== "object") return READ[key](raw);
  const kept = read.get(key);
  if (!kept.has(raw)) { const made = READ[key](raw); kept.set(raw, made); if (made && typeof made === "object") kept.set(made, made); }
  return kept.get(raw);
};
const ages = new WeakMap();
// The record as it is saved, or null where there is nothing in it.
export const normalizeAge = (raw) => {
  if (!object(raw)) return null;
  if (ages.has(raw)) return ages.get(raw);
  const all = Object.entries(raw).map(([key, value]) => [key, partOf(key, value)]).filter(([, value]) => hasAny(value)), made = all.some(([key]) => COUNTS(key)) ? Object.fromEntries(all) : null;
  ages.set(raw, made);
  if (made) ages.set(made, made);
  return made;
};

const whole = new WeakMap(), shared = new WeakMap();
// What is one and the same for all who have a book: the great peoples, and what has been destroyed.
export const SHARED = Object.freeze(["powers", "gone", "were", "craters", "holes", "swept", "eaten"]);
// The record as it is read: every part there, empty or not. Never changed in place.
export const ageOf = (world) => {
  const kept = normalizeSpace(world?.hisSpace).age, both = world?.spaceShared;
  if (!kept && !both) return EMPTY;
  if (kept && !whole.has(kept)) whole.set(kept, { ...EMPTY, ...kept, tree: kept.tree ? { ...NO_TREE, ...kept.tree } : NO_TREE });
  const own = kept ? whole.get(kept) : EMPTY; if (!both) return own;
  let had = shared.get(own); if (!had) shared.set(own, had = new WeakMap());
  if (!had.has(both)) had.set(both, { ...own, ...Object.fromEntries(SHARED.map((key) => { const value = partOf(key, both[key]); return [key, hasAny(value) ? value : EMPTY[key]]; })) });
  return had.get(both);
};
// The world with some of it changed: `change` is given the record as it is read, and gives the parts that are different.
export const withAge = (world, change) => {
  const made = change(ageOf(world)), both = world?.spaceShared, was = normalizeSpace(world?.hisSpace).age;
  if (!both) return { ...world, hisSpace: spaceWithAge(world?.hisSpace, normalizeAge({ ...was, ...made })) };
  const own = counted(world, { ...was, ...made }, made), moved = SHARED.filter((key) => key in made && made[key] !== both[key]); for (const key of SHARED) delete own[key];
  return { ...world, hisSpace: spaceWithAge(world?.hisSpace, normalizeAge(own)), ...(moved.length ? { spaceShared: { ...both, ...Object.fromEntries(moved.map((key) => [key, partOf(key, made[key])])) } } : {}) };
};
// The same as he presses something, on a day of the game: his space is known to have got at least that far.
export const withAgeOn = (world, date, change) => { const next = withAge(world, change), { on } = next.hisSpace; return date > on ? withAge({ ...next, hisSpace: { ...next.hisSpace, on: date } }, () => ({})) : next; };

// An id nothing of his has, or had while it is still told of: "fleet-1", "colony-4".
export const LISTS = Object.freeze({ fleet: "fleets", colony: "colonies", yard: "yards", sale: "sells", faction: "factions", weapon: "weapons", battle: "battles", vessel: "vessels", job: "jobs", station: "stations", trouble: "troubles" });
// (In somebody else's book with their tag at the end, "fleet-3-cn": the number stays where the flags and the names of fleets read it.)
const NUMBERED = /^(\d+)(?:-[a-z0-9]+)?$/, numberIn = (id, start) => (typeof id === "string" && id.startsWith(start) ? Number(NUMBERED.exec(id.slice(start.length))?.[1]) || 0 : 0), mostIn = (rows, start) => list(rows).reduce((most, one) => Math.max(most, numberIn(one?.id, start)), 0);
export const newAgeId = (world, kind) => {
  const age = ageOf(world), { craft, bases } = normalizeSpace(world?.hisSpace), start = `${kind}-`, tag = world?.spaceBook?.tag;
  return `${start}${Math.max(age.counts[kind] || 0, mostIn([...list(age[LISTS[kind]]), ...age.told, ...craft, ...bases], start)) + 1}${tag ? `-${tag}` : ""}`;
};
// (How far each kind has been counted, so that no number comes twice once what had it is long gone.)
const counted = (world, age, made) => { const counts = { ...age.counts }; let more = false; for (const [kind, key] of Object.entries(LISTS)) if (key in made) { const last = mostIn(made[key], `${kind}-`); if (last > (counts[kind] || 0)) { counts[kind] = last; more = true; } } return more ? { ...age, counts } : { ...age }; };
// Something that happened, put with the rest: what withAge's `change` can give back as it is.
//   row   { on, what, id, …, says }     `says`: the line he reads, one sentence without its full stop
export const told = (age, ...more) => ({ told: [...list(age?.told), ...more.filter(Boolean)].slice(-TOLD_MOST) });
