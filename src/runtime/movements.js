/*! Open Historia — a movement of his, and how many are behind it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Start a movement: your own party and your own cause. It grows, takes seats and eats the old ones. It only ever starts because you start
// it" (docs/integration/politics-rework/plan.md, "Four ways to the top"; docs/integration/the-map/README.md, step 10). The movements are
// the ones on his Paragon's Ledger (paragonsLedgerRecords.js), which until now had a word for how strong they were and no people.
//
// `backers` on a movement: { began, starts: [{ place, date }], gains: [{ size, place, date }], given: { "<country>": the word its people have
// come for }, by: { "<province id>": people } }, begun
// where he begins it. On the 1st of each month it grows where it is, faster where people are unhappy with their government and the better
// he is known, slower as it gets big, and it reaches the provinces next door. What he does for it wins more at once: the AI says how big
// that was, by one of four words, and the game does the sum. It never shrinks by itself.
//
// Its strength in a country is how many of its people are behind it. One that is a party there has the votes of those people: its
// support on the country's own record follows, and the other parties' falls. A strength somebody set higher (an Action of his, the
// story) is made true: the people for it come. EVERY SIZE HERE IS A FIRST GUESS. Pure, and no chance in it.
import { normalizeCharacter } from "./character.js";
import { feelingOf } from "./countrySums.js";
import { compareGameDates, isGameDate } from "./gameDates.js";
import { withParagonStage } from "./paragonsLedgerRecords.js";
import { personStatValue } from "./person.js";
import { getPoliticalProfile, getPoliticalProfileKey } from "./politicalActors.js";
import { reachOf, withPush } from "./votes.js";
import { figuresOf } from "./regions/figures.js";
import { mapKnown, placeNamed, provincesOf, tableProvince } from "./regions/provinces.js";
import { countsNow } from "./regions/moved.js";
import { realCountry } from "./regions/real.js";
import { techAtWork } from "./techAtWork.js";
import { statsAtWork } from "./yourStats.js";

const BEGINS = 500, FAME_BRINGS = 100;    // how many come on the first day, and how many more for each point he is known by
const FASTEST = 0.12, UNHAPPY = 60;       // a month's growth, and how happy a place must be to add nothing to it
const FULL = 0.03;                        // of a place's people behind it, how many slow it to half
const CARRIES_FROM = 4000, CARRIES = 0.02, MOST = 0.6;
const VOTERS = 0.47;                      // of a country's people, how many vote: those behind it all do
// Of a country's people, how many a thing he does for it wins.
export const GAINS = Object.freeze({ small: 0.0002, medium: 0.001, large: 0.004, huge: 0.015 });
// How strong it is in a country, by how many of its people are behind it, and the least a word somebody gave it means.
const BANDS = Object.freeze([["seeded", 0], ["rising", 0.003], ["mainstream", 0.03]]);
const FLOORS = Object.freeze({ seeded: 0, rising: 0.003, mainstream: 0.03, party: 0.03, "in government": 0.12 });
const RANK = Object.freeze({ seeded: 0, rising: 1, mainstream: 2, party: 3, "in government": 4 });
const STILL = new Set(["banned", "faded"]);
const SIDE_SIZE = Object.freeze({ seeded: "small", rising: "small", mainstream: "medium", party: "large", "in government": "huge" });

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLowerCase();
const same = (a, b) => Boolean(fold(a)) && fold(a) === fold(b);
const total = (by, ids = Object.keys(by || {})) => ids.reduce((sum, id) => sum + (by[id] || 0), 0);
const countryOf = (id) => id.slice(0, id.indexOf("|"));

// (A save from before a country had its real regions: those behind it are where they live now, regions/moved.js.)
const moved = new WeakMap();
const whereNow = (one) => {
  const by = one.backers?.by, now = countsNow(by);
  if (now === by) return one;
  if (!moved.has(one)) moved.set(one, { ...one, backers: { ...one.backers, by: Object.fromEntries(Object.entries(now).map(([id, n]) => [id, Math.round(n)])) } });
  return moved.get(one);
};
export const movementsOf = (world) => list(world?.character?.movements).filter((one) => clean(one?.name)).map(whereNow);
const movementNamed = (world, name) => movementsOf(world).find((one) => same(one.name, name)) || null;
// The provinces of a country as it is now, and how many live in each.
const landOf = (world, country, date) => {
  const ids = provincesOf(world).filter((one) => same(one.country, country)).map((one) => one.id), figures = new Map();
  const people = (id) => { const from = countryOf(id); if (!figures.has(from)) figures.set(from, figuresOf(world, from, date)); return figures.get(from).at.get(id); };
  const at = new Map(ids.map((id) => [id, people(id)]).filter(([, one]) => one?.people > 0));
  return { ids: [...at.keys()], at, people: [...at.values()].reduce((sum, one) => sum + one.people, 0) };
};
// How many live in a country now, none where the game has no map.
export const landPeople = (world, country, date = "") => (mapKnown(world) ? landOf(world, country, date).people : 0);
// How many are behind it in a country, and what part of its people that is: { n, share }.
export const behindIt = (world, movement, country, date = "") => {
  if (!movement?.backers || !mapKnown(world)) return { n: 0, share: 0 };
  const land = landOf(world, country, date), n = total(movement.backers.by, land.ids);
  return { n, share: land.people ? n / land.people : 0 };
};
export const backersOf = (movement) => total(movement?.backers?.by);
const partyIn = (world, country, movement) => list(getPoliticalProfile(world, country)?.parties).find((party) => [party.name, party.shortName].some((name) => same(name, movement.party || movement.name))) || null;
const rules = (world, country, party) => { const government = getPoliticalProfile(world, country)?.government || {}; return Boolean(party) && (party.ruling === true || list(government.rulingPartyIds).includes(party.id)); };
// By province, who is behind the party a movement of his is there: null for any other party.
export const partyBackers = (world, country) => {
  const by = new Map();
  for (const movement of movementsOf(world)) { const party = movement.backers && partyIn(world, country, movement); if (party) by.set(party.name, movement.backers.by); }
  return by.size ? { of: (name) => by.get(name) || null, share: (name, id, people) => (people > 0 ? (100 * (by.get(name)?.[id] || 0)) / (people * VOTERS) : 0) } : null;
};

// --- What comes to it at once ----------------------------------------------------------------------------------------------
export const famed = (world) => Math.max(0, Math.min(100, Number(personStatValue(world, "Public profile")) || 0));
const homeCity = (world, country) => placeNamed(clean(world?.schedule?.settings?.home).split(",")[0], country)?.id || "";
// Where it begins in a country nobody named a place in: his own town, its capital, or where most people live.
const firstPlace = (world, country, land) => {
  const home = homeCity(world, country), capital = realCountry(country)?.capital;
  return (land.at.has(home) && home) || (capital && land.at.has(`${country}|${capital}`) ? `${country}|${capital}` : [...land.at].sort((a, b) => b[1].people - a[1].people)[0]?.[0]) || "";
};
const added = (by, id, n, land) => ({ ...by, [id]: Math.round(Math.min((by[id] || 0) + n, land.at.get(id) ? land.at.get(id).people * MOST : Infinity)) });
// Shared out over a country: half to where it is already, by how many are behind it there, and half to everywhere, by its people. (All of
// it where it is already kept a movement of millions inside one county.)
const spread = (by, n, land) => {
  const now = total(by, land.ids), weigh = (id) => { const people = land.at.get(id).people / land.people; return now ? ((by[id] || 0) / now + people) / 2 : people; };
  return land.ids.reduce((next, id) => (weigh(id) > 0 ? added(next, id, n * weigh(id), land) : next), by);
};
// What was asked of it up to a day, done: places it begins in, what he won it, and a strength somebody gave it.
const settled = (world, movement, date) => {
  const was = movement.backers, due = (one) => !isGameDate(one.date) || compareGameDates(one.date, date) <= 0;
  let by = { ...was?.by }, starts = list(was?.starts), gains = list(was?.gains);
  const given = was && !was.given && total(was.by) ? Object.fromEntries(movement.countries.map((one) => [one.name, one.strength])) : { ...was?.given }, lands = new Map(), land = (country) => { if (!lands.has(country)) lands.set(country, landOf(world, country, date)); return lands.get(country); };
  const come = BEGINS + FAME_BRINGS * famed(world), joined = [];
  for (const one of starts.filter(due)) {
    const id = placeNamed(one.place, one.country || "")?.id;
    if (id) { const country = provincesOf(world).find((each) => each.id === id)?.country || countryOf(id); by = { ...by, [id]: Math.max(by[id] || 0, come) }; joined.push(country); }
  }
  starts = starts.filter((one) => !due(one));
  const countries = [...movement.countries, ...joined.filter((name) => !movement.countries.some((one) => same(one.name, name))).map((name) => ({ name, strength: "seeded" }))];
  for (const { name, strength } of countries) {
    const here = land(name);
    if (!here.ids.length) continue;
    if (!total(by, here.ids)) by = added(by, firstPlace(world, name, here), come, here);
    // (Somebody says it is stronger there than it was: the people for that come, everywhere.)
    // (Once for each word: fewer of them later, the police having been, are fewer.)
    const least = given[name] === strength ? 0 : FLOORS[strength] * here.people, n = total(by, here.ids);
    given[name] = strength;
    if (n < least) for (const id of here.ids) by[id] = Math.max(by[id] || 0, Math.round(FLOORS[strength] * here.at.get(id).people));
  }
  for (const one of gains.filter(due)) {
    const id = one.place ? placeNamed(one.place)?.id || "" : "", all = id ? [provincesOf(world).find((each) => each.id === id)?.country || countryOf(id)] : countries.map((each) => each.name), here = all.map(land).filter((each) => each.ids.length);
    const everybody = here.reduce((sum, each) => sum + each.people, 0);
    for (const each of here) { const n = (GAINS[one.size] || 0) * each.people * (everybody ? each.people / everybody : 1) * reachOf(world); by = id ? added(by, id, n, each) : spread(by, n, each); }
  }
  gains = gains.filter((one) => !due(one));
  return { ...movement, countries, backers: { began: was?.began || date, ...(starts.length ? { starts } : {}), ...(gains.length ? { gains } : {}), ...(was?.spoke ? { spoke: was.spoke } : {}), given, by } };
};
// How it stands now, by its numbers and by whether it is a party there: a word only ever goes up here.
const stoodUp = (world, movement, date) => {
  const now = movement.countries.map((one) => {
    const { share } = behindIt(world, movement, one.name, date), party = partyIn(world, one.name, movement), counted = rules(world, one.name, party) ? "in government" : party ? "party" : BANDS.findLast(([, least]) => share >= least)[0];
    return RANK[counted] > RANK[one.strength] ? { ...one, strength: counted } : one;
  });
  const best = Math.max(0, ...now.map((one) => RANK[one.strength])), status = ["founded", "growing", "national", "party", "in government"][best], order = ["founded", "growing", "national", "party", "in government"];
  // (A word its own numbers earned asks for nobody.)
  const next = now.some((one, at) => one !== movement.countries[at]) ? { ...movement, countries: now, ...(movement.backers ? { backers: { ...movement.backers, given: { ...movement.backers.given, ...Object.fromEntries(now.map((one) => [one.name, one.strength])) } } } : {}) } : movement;
  return order.indexOf(movement.status) >= 0 && order.indexOf(status) > order.indexOf(movement.status) ? withParagonStage("movement", next, status, { date }) : next;
};

// --- Its month ---------------------------------------------------------------------------------------------------------------
// How fast one grows by who he is, and in a place as happy as this with whoever governs it. (Religions go by the same two: religions/religions.js.)
// (His Charm, and the Paragon he is, bring them sooner: yourStats.js.)
export const paceOf = (world, date) => { const he = statsAtWork(world); return (0.5 + famed(world) / 100) * techAtWork(world, { date }).movement * he.movement * he.followers * he.herFollowers; };
export const pullOf = (happy) => FASTEST + Math.max(0, UNHAPPY - happy) / 100;
const monthOf = (world, movement, date) => {
  const by = movement.backers.by, figures = new Map(), fame = paceOf(world, date), next = {};
  const at = (id) => { const from = countryOf(id); if (!figures.has(from)) figures.set(from, figuresOf(world, from, date)); return figures.get(from).at.get(id); };
  const add = (id, n) => { next[id] = (next[id] || 0) + n; };
  for (const [id, n] of Object.entries(by)) {
    const here = at(id), people = here?.people || 0, table = tableProvince(id);
    if (!people || !table) { add(id, n); continue; }
    const happy = here.happy ?? feelingOf(world, countryOf(id))?.support ?? 50;
    add(id, n * (1 + (pullOf(happy) * fame) / (1 + n / people / FULL)));
    const near = table.near.filter((other) => tableProvince(other)?.from === table.from || movement.countries.some((one) => same(one.name, tableProvince(other)?.from)));
    if (n > CARRIES_FROM) for (const other of near) add(other, (n * CARRIES) / near.length);
  }
  return { ...movement, backers: { ...movement.backers, by: Object.fromEntries(Object.keys(next).sort().map((id) => [id, Math.round(Math.min(next[id], (at(id)?.people || Infinity) * MOST))])) } };
};
// The votes of those behind it, on the country's own record: up by them, never down, and the others share what is left.
const withVotes = (world, movement, date) => {
  let next = world;
  for (const { name } of movement.countries) {
    const party = partyIn(next, name, movement), share = party ? behindIt(next, movement, name, date).share : 0, now = Number(party?.support?.percent) || 0, then = Math.min(95, Math.round((1000 * share) / VOTERS) / 10);
    if (!party || then <= now) continue;
    const key = getPoliticalProfileKey(next, name), profile = key && next.politicalActors.byPolity[key], rest = (100 - then) / Math.max(1, 100 - now);
    if (!profile) continue;
    const parties = profile.parties.map((one) => { const percent = Number(one.support?.percent); return one.id === party.id ? { ...one, support: { basis: "generated-estimate", ...one.support, percent: then } } : Number.isFinite(percent) ? { ...one, support: { ...one.support, percent: Math.round(percent * rest * 10) / 10 } } : one; });
    next = { ...next, politicalActors: { ...next.politicalActors, byPolity: { ...next.politicalActors.byPolity, [key]: { ...profile, parties } } } };
  }
  return next;
};
const withMovements = (world, movements) => ({ ...world, character: { ...world.character, movements } });

// What he has just said of them, done at once (a chat, the screen); and the day of them all, for the loop (countryDays.js).
export const movementsNow = (world, date) => {
  if (!isGameDate(date) || !movementsOf(world).length || !mapKnown(world)) return world;
  const movements = normalizeCharacter(world.character).movements;
  let next = world, moved = false;
  const done = movements.map((one) => {
    // (One from before they had people begins here, as strong as it was said to be.)
    const now = stoodUp(world, settled(world, one, date), date);
    if (JSON.stringify(now) !== JSON.stringify(one)) moved = true;
    return now;
  });
  if (moved) next = withMovements(world, done);
  for (const one of done) next = withVotes(next, one, date);
  return next;
};
export const movementsDay = (state, { date, from }) => {
  if (!movementsOf(state.world).length || !mapKnown(state.world)) return state;
  // (Between months there is only what was asked of it, on its own day.)
  const month = date.endsWith("-01"), asked = movementsOf(state.world).some((one) => !one.backers || [...list(one.backers.starts), ...list(one.backers.gains)].length > 0);
  if (!month && !asked && date !== from) return state;
  let world = movementsNow(state.world, date);
  if (month && compareGameDates(date, from) > 0) {
    const grown = movementsOf(world).map((one) => (one.backers && !STILL.has(one.status) && compareGameDates(date, one.backers.began) > 0 ? stoodUp(world, monthOf(world, one, date), date) : one));
    world = withMovements(world, grown);
    for (const one of grown) world = withVotes(world, one, date);
  }
  return world === state.world ? state : { ...state, world };
};

// --- By his word ---------------------------------------------------------------------------------------------------------------
// So many join one of his in a country, because a channel of his spoke for it that month (links/channels.js).
export const withJoinedMovement = (world, name, { channel, month, n, country }, date) => {
  const land = mapKnown(world) ? landOf(world, country, date) : null; if (!land?.ids.length || !movementsOf(world).some((one) => one.name === name && one.backers)) return world;
  return withMovements(world, movementsOf(world).map((one) => (one.name === name ? { ...one, backers: { ...one.backers, spoke: { ...one.backers.spoke, [channel]: month }, by: spread(one.backers.by, n, land) } } : one)));
};
// Fewer behind every one of them in a country: some stay at home (standoff.js). `spared`: how much of a province's lose nobody (policeDoor.js).
export const withFewer = (world, country, part, spared = () => 0) => {
  const ids = new Set(provincesOf(world).filter((one) => same(one.country, country)).map((one) => one.id));
  return withMovements(world, movementsOf(world).map((one) => (one.backers ? { ...one, backers: { ...one.backers, by: Object.fromEntries(Object.entries(one.backers.by).map(([id, n]) => [id, ids.has(id) ? Math.round(n * (1 - part * (1 - spared(id)))) : n])) } } : one)));
};
// Begun, or begun in one more place: { world, note } or { world, problem }.
export const withMovementIn = (world, { name = "", creed = "", place = "" } = {}, { date = "" } = {}) => {
  const called = clean(name).slice(0, 80), found = movementNamed(world, called), at = placeNamed(clean(place) || clean(world?.schedule?.settings?.home).split(",")[0]);
  if (!called) return { world, problem: "What is it called?" };
  if (!at) return { world, problem: `"${clean(place)}" isn't a place on the map.` };
  const country = provincesOf(world).find((one) => one.id === at.id)?.country || countryOf(at.id), where = clean(place) || tableProvince(at.id).name, character = normalizeCharacter(world?.character);
  const start = { place: where, country: countryOf(at.id), date }, first = found || { name: called, creed: clean(creed) ? [clean(creed)] : [], countries: [], status: "founded", stages: [{ date, status: "founded", why: "" }] };
  const next = { ...first, countries: first.countries.some((one) => same(one.name, country)) ? first.countries : [...first.countries, { name: country, strength: "seeded" }], backers: { began: date, by: {}, ...first.backers, starts: [...list(first.backers?.starts), start] } };
  const movements = normalizeCharacter({ ...character, movements: found ? character.movements.map((one) => (same(one.name, called) ? next : one)) : [...character.movements, next] }).movements;
  return { world: movementsNow({ ...world, character: { ...character, movements } }, date), note: found ? `${called}: begun in ${where}` : `${called} is founded, in ${where}` };
};
// It comes out for a side of a vote, once, as hard as it is strong there. `open`: the votes still to come (votes.js openVotes).
export const sideTaken = (movement, vote) => vote.pushes.some((push) => push.what === cameOut(movement));
const cameOut = (movement) => `${movement.name} came out for it`;
export const withMovementSide = (world, { name = "", vote = "", side = "" } = {}, { date = "", open = [] } = {}) => {
  const movement = movementNamed(world, name), about = open.find((one) => one.id === vote || same(one.name, vote));
  if (!movement || !about) return { world, problem: "That vote isn't open to it." };
  if (sideTaken(movement, about)) return { world, problem: `${movement.name} has taken a side in it already.` };
  const strength = movement.countries.find((one) => same(one.name, about.country))?.strength;
  if (!strength) return { world, problem: `${movement.name} isn't in ${about.country} yet.` };
  return withPush(world, { vote: about.name, side, size: SIDE_SIZE[strength], what: cameOut(movement) }, { date, open });
};
