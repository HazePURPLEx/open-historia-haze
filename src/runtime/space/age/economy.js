/*! Open Historia — what every place in space makes, needs and has in store © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The sums behind the four lines (lines.js). A colony makes some of each by the districts on its ground, and needs some by its size. What it makes of Energy
// is its own; the rest goes round one star by itself, into one store, and to another star by a route of his or a road that takes no time. Round the Sun the
// Earth sells what is short. A star is the sum of its worlds and a region the sum of its stars, by the same two figures: { made, need }.
//
// `age.goods`: { <star, or a store several share>: { <line>: loads in store, buys: { <line>: loads a month from the Earth }, short: { <line>: hundredths of its need it goes without }, slow: { <line>: the same, of what goes to fleets and to worlds being made green } } }
// `age.routes`: [{ id, from, to, line, on }], stars; `on` the day the first of it is there.
// Both change only on the first of a month, so a year in one skip and in 365 is the same. What it means in numbers is dials.js. Nothing is told to the AI. Pure.
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { backedPeople, backedPull } from "./backing.js";
import { spaceHolds } from "./credits.js";
import { luxuryPull } from "./luxuries.js";
import { ECONOMY_DIALS as DIALS, GOVERNOR_DIALS, PEOPLE_DIALS } from "./dials.js";
import { barsOf, giftsAt, greensOf, stageOfWorld, worksOn } from "./green.js";
import { lessBy, moreBy } from "./gains.js";
import { auroraFor, buildsFor, drawsMore, exoticSaid, fillsUp, makesMore } from "./exoticGifts.js";
import { asKept, keptBy } from "./kept.js";
import { knows } from "./knows.js";
import { leaving } from "../../links/leaving.js";
import { goodAt, LINES, richOf } from "./lines.js";
import { burnersOf } from "./fleets.js";
import { raidOn, waitsOn, withTaken } from "./raids.js";
import { aiAt, ledBy, likeSaid } from "./governed.js";
import { ageOf, withAge } from "./record.js";
import { roadOn } from "./roads.js";
import { coloniesOf, doesOf, stageOf, STAGES, standing, wideOf } from "./standing.js";
import { regionOfStar, starNamed, starOf } from "./stars.js";
import { growsAt, leftWith, sendsAt } from "./theirs.js";
import { isHole } from "./gone.js";
import { inReach, worksSaid } from "./workDone.js";

const SUN = "sun", month1 = (date) => `${date.slice(0, -2)}01`, near = (value) => Math.round(value * 10) / 10;
const sizeOf = (colony) => STAGES.indexOf(stageOf(colony.people));
const roundStars = new Map(), ROUND_MOST = 5000;
export const starAt = (place) => { let star = roundStars.get(place); if (!star) { if (roundStars.size >= ROUND_MOST) roundStars.clear(); roundStars.set(place, star = starOf(place) || SUN); } return star; };
// Whether a line goes from one place to another at all, or is used where it is made.
const shared = (lines) => lines.filter((line) => line.from && !line.stays);

// --- What stage a line is at --------------------------------------------------------------------------------------------------------------------------
// 0 is the first. It takes the find that opens it, and to have come there: `where` (lines.js).
const been = Object.freeze({
  stars: (world, date) => coloniesOf(world, date).some((one) => starOf(one.place)),
  galaxy: (world, date) => Object.values(ageOf(world).regions).some((one) => one.begun && one.begun <= date),
});
// (Asked for every colony of every month, so what is worked out of a world on a day is kept while that world is looked at.)
const keptOf = (make) => { const kept = new WeakMap(); return (world, date) => { const was = kept.get(world); if (was?.date === date) return was.of; const of = make(world, date); kept.set(world, { date, of }); return of; }; };
const stagesOf = keptOf(() => new Map());
export const lineStage = (world, line, date) => {
  const on = month1(date), had = stagesOf(world, on); if (had.has(line)) return had.get(line);
  let at = 0;
  for (let n = 1; n < line.opens.length; n += 1) if (knows(world, line.opens[n], on) && (!line.where?.[n] || been[line.where[n]](world, on))) at = n;
  had.set(line, at); return at;
};

// (How good a place's ground is never changes, and is asked for every colony of every month.)
const riches = new Map(), richHere = (place) => { if (!riches.has(place)) riches.set(place, richOf(place) || {}); return riches.get(place); };

// --- One colony ------------------------------------------------------------------------------------------------------------------------------------------
// { <line>: { made, need } }, loads a month. (People who have stopped work keep to themselves what they have to spare; those who have left live by their own,
// and what they still trade is all there is of them here: theirs.js.)
// (Asked over and over in a month in which one colony after another is gone through, and only that one is another: so each is kept with what it goes by.)
const flows = new WeakMap(), starsSince = new WeakMap();
const firstStar = (world) => { const { colonies } = ageOf(world); if (!starsSince.has(colonies)) { let first = ""; for (const { place, since } of coloniesOf(world)) if ((!first || since < first) && starAt(place) !== SUN) first = since; starsSince.set(colonies, first); } return starsSince.get(colonies); };
// What they all go by on a day, the same list for as long as none of it is another.
let lately = { world: null, date: "", of: [] };
const goesBy = (world, date) => {
  if (lately.world === world && lately.date === date) return lately.of;
  const { posts, factions, worlds, regions, tree, holes } = ageOf(world), on = month1(date), star = firstStar(world), now = [date, posts, factions, worlds, holes, on, regions, tree.found, tree.steps, world?.science, Boolean(star) && star <= on, worksSaid(world, on), exoticSaid(world, on), world?.builtInRules, likeSaid(world)], { of: had } = lately;
  lately = { world, date, of: had.length && now.every((one, n) => one === had[n]) ? had : now }; return lately.of;
};
export const flowOf = (world, colony, date, lines = LINES) => {
  if (lines !== LINES) return flowNow(world, colony, date, lines);
  const all = goesBy(world, date), had = flows.get(colony), again = () => flowNow(world, colony, date, lines); if (had?.all === all) return asKept("a colony's goods", had.of, again);
  const [, posts, factions, worlds, ...rest] = all, by = [posts, factions, ...rest, standing(colony, date), worlds[colony.place]?.bars || worlds[colony.place]?.shade || worlds[colony.place]?.hollow ? stageOfWorld(barsOf(world, colony.place)) : null, sendsAt(world, colony.id, date), leftWith(world, colony.id)];
  if (had && had.by.every((one, n) => one === by[n])) { had.all = all; return asKept("a colony's goods", had.of, again); }
  const of = again(); flows.set(colony, { all, by, of }); return of;
};
const flowNow = (world, colony, date, lines) => {
  const size = sizeOf(colony), each = DIALS.sizes[size], rich = (lines === LINES ? richHere(colony.place) : richOf(colony.place, lines) || {}), on = month1(date), gifts = giftsAt(world, colony.place, on), { green } = gifts, sends = sendsAt(world, colony.id, date), left = Boolean(leftWith(world, colony.id)), uses = lessBy(world, "colonyKeep", on);
  return Object.fromEntries(lines.filter((line) => line.from).map((line) => {
    const stage = lineStage(world, line, date), better = DIALS.stage ** stage, does = Object.entries(line.from).reduce((sum, [what, share]) => sum + share * doesOf(colony, what, date), 0) + (line.key === "ships" && gifts.water ? 1 : 0);
    // (Light counts for the Sun's power alone. From fusion on it is the same everywhere, and never less than the light gives.)
    const more = makesMore(world, colony.place, line.key), good = line.stays ? Math.max(rich[line.key] ?? 1, stage ? better : 0) : (rich[line.key] ?? 1) * better * (green ? DIALS.green[line.key] ?? 1 : 1);
    const made = each * wideOf(colony) * ((line.stays ? DIALS.ownPower : 0) + does * good * more * ledBy(world, colony.place, line.key)), need = each * wideOf(colony) * (DIALS.needs[line.key]?.[size] ?? 0) * (line.stays && aiAt(world, colony.place) ? 1 + GOVERNOR_DIALS.aiPower / 100 : 1) * uses, over = Math.max(0, made - need);
    // (In reach of the Cage of Light, and round a black hole a Black Seed made, nobody is short of power, and in reach of the Star Well nobody needs fuel from anywhere: works.js.)
    // (The Errant Moon feeds itself.)
    if (colony.moon && need > made) return [line.key, { made: need, need }];
    if (!left && line.key === "energy" && need > made && (inReach(world, "cage", colony.place, on) || isHole(world, starAt(colony.place)))) return [line.key, { made: need, need }];
    // (And an aurora world of his gives power to all round its star: exoticGifts.js.)
    const lit = !left && line.key === "energy" && need > made ? auroraFor(world, colony.place, on) : 0; if (lit) return [line.key, { made: made + (need - made) * lit, need }];
    if (!left && line.key === "ships" && need && inReach(world, "well", colony.place, on)) return [line.key, { made: made - over * (1 - sends), need: 0 }];
    return [line.key, left ? { made: line.stays ? 0 : over * sends, need: 0 } : { made: line.stays ? made : made - over * (1 - sends), need }];
  }));
};
const adding = (all) => { const sum = {}; for (const one of all) for (const key in one) { const to = (sum[key] ??= { made: 0, need: 0 }); to.made += one[key].made; to.need += one[key].need; } return sum; };

// --- A place, a star, a region ----------------------------------------------------------------------------------------------------------------------------
const greenId = (place) => `green:${place}`;
// The same for any of them: a colony's id, a place's key, a star's ("sun" is ours) or a region's number. Null where nothing of his is.
const isRegion = (key) => /^\d+$/.test(String(key ?? ""));
const isAt = (key) => { const region = isRegion(key); return ({ id, place }) => id === key || place === key || starAt(place) === key || (region && regionOfStar(starOf(place)) === Number(key)); };
// What the worlds that are being made green take (green.js) and what his fleets burn (fleets.js), as rows of the same shape: they make nothing.
// [{ id, place, takes: { <line>: loads a month } }]
// (What a world takes is another where Air works are ready, not where a colony only grows: and one after another grows on the first of a month.)
const airy = new WeakMap(), hasAir = ({ plots }) => { if (!airy.has(plots)) airy.set(plots, plots.some(({ what, was }) => what === "air" || was === "air")); return airy.get(plots); };
const airSaid = new WeakMap(), airOn = (one, date) => { const had = airSaid.get(one); if (had?.date === date) return had.says; const says = hasAir(one) ? `${one.place} ${doesOf(one, "air", date)}|` : `${one.place}|`; airSaid.set(one, { date, says }); return says; };
const airOf = (world, date) => { let all = ""; for (const one of coloniesOf(world, date)) all += airOn(one, date); return all; };
const greens = keptOf(keptBy("what green worlds take", (world, date) => { const { worlds, fleets, stars, tree } = ageOf(world); return [date, worlds, fleets, stars, tree.found, tree.steps, world?.science, airOf(world, date)]; }, (world, date) => greensOf(world, date))), takers = keptOf((world, date) => [...greens(world, date).map((one) => ({ ...one, id: greenId(one.place) })), ...burnersOf(world).filter(({ place }) => !inReach(world, "well", place, date)).flatMap((one) => { const free = fillsUp(world, one.calls, date); return free >= 1 ? [] : [free ? { ...one, takes: { ships: one.takes.ships * (1 - free) } } : one]; })]), needing = ({ takes }) => Object.fromEntries(Object.entries(takes).map(([key, need]) => [key, { made: 0, need }]));
// How far each world has come and what it takes, in a word: for a sum that goes by that, and not by every day it is a little greener.
export const greenSaid = (world, date) => { const { worlds } = ageOf(world); return JSON.stringify([greens(world, date), Object.keys(worlds).map((place) => (worlds[place]?.bars || worlds[place]?.shade || worlds[place]?.hollow) && stageOfWorld(barsOf(world, place)).key)]); };
export const flowsAt = (world, key, date, lines = LINES) => {
  const all = key ? [...coloniesOf(world, date).filter(isAt(key)).map((one) => flowOf(world, one, date, lines)), ...takers(world, date).filter(isAt(key)).map(needing)] : [];
  return all.length ? adding([Object.fromEntries(lines.filter((line) => line.from).map((line) => [line.key, { made: 0, need: 0 }])), ...all]) : null;
};

// --- Stores, routes and the Earth ----------------------------------------------------------------------------------------------------------------------------
// The stars that are as one for goods have one store: "gates" for those with a star gate open, "all" for every star once goods go through a wormhole. Any
// other star's is its own. `of` is a star, or a store there was before.
const GATES = "gates", ALL = "all";
export const storeKey = (world, of, date) => {
  if (of === ALL || knows(world, "First Wormhole", date) || knows(world, "The Far Door", date)) return ALL;
  if (of === GATES) return of; const gate = ageOf(world).stars[of]?.gate; return gate && gate <= date ? GATES : of;
};
const somewhere = (world, star, date) => (star === SUN ? "earth" : coloniesOf(world, date).find((one) => starAt(one.place) === star)?.place || "");
// How many days goods take from one star to another, or null where nothing he has can reach.
export const daysBetween = (world, from, to, date) => { if (from === to) return 0; const road = roadOn(world, somewhere(world, from, date), somewhere(world, to, date), date, { goods: true }); return road ? Math.max(0, diffGameDays(date, road.arrives)) : null; };
// What so many loads cost from the Earth, a month.
export const earthPrice = (loads) => Math.round(loads * DIALS.load * (1 + loads / DIALS.climbs) ** 2);
// As many of what is lacking as he can pay for.
const affords = (needs, holds) => {
  const lack = Math.min(needs, DIALS.most);
  const most = Math.max(holds * DIALS.spends, Math.min(holds, earthPrice(DIALS.always))); if (earthPrice(lack) <= most) return lack;
  let low = 0, high = lack; for (let n = 0; n < 40; n += 1) { const mid = (low + high) / 2; if (earthPrice(mid) <= most) low = mid; else high = mid; } return Math.floor(low * 10) / 10;
};
const goodsOf = (world, star) => ageOf(world).goods?.[star] || {};
// What a star has in store: { <line>: loads }.
export const storeAt = (world, star, date) => { const has = goodsOf(world, storeKey(world, star, date)); return Object.fromEntries(shared(LINES).map(({ key }) => [key, has[key] || 0])); };
// How much of what it needs a star gets of a line, 0 to 1.
export const coverAt = (world, star, line, date) => 1 - (goodsOf(world, storeKey(world, star, date)).short?.[line] || 0) / 100;
// How long what is in store lasts, for each store his people live on: [{ store, stars, line, months, cover }], the lines they make less of than they need. `months`
// is Infinity where something brings the rest: the Earth round the Sun, or a route from a store that has some. (A place whose first month hasn't been counted yet isn't in it.)
export const lastsOn = (world, date) => {
  const homes = new Map(), age = ageOf(world), sun = storeKey(world, SUN, date);
  for (const one of coloniesOf(world, date)) if (one.got && !leftWith(world, one.id)) { const key = storeKey(world, starAt(one.place), date); homes.set(key, [...(homes.get(key) || []), one]); }
  return [...homes].flatMap(([store, all]) => {
    const flows = adding(all.map((one) => flowOf(world, one, date))), stars = [...new Set(all.map((one) => starAt(one.place)))], has = goodsOf(world, store);
    return shared(LINES).filter(({ key }) => flows[key].need > flows[key].made).map(({ key }) => {
      const fed = store === sun || (age.routes || []).some((one) => one.line === key && one.on <= date && storeKey(world, one.to, date) === store && storeKey(world, one.from, date) !== store && goodsOf(world, storeKey(world, one.from, date))[key] > 0);
      return { store, stars, line: key, months: fed ? Infinity : (has[key] || 0) / (flows[key].need - flows[key].made), cover: 1 - (has.short?.[key] || 0) / 100 };
    });
  });
};
// The same for one colony: those who have left see to themselves.
export const coverFor = (world, colony, line, date) => (leftWith(world, colony.id) ? 1 : coverAt(world, starAt(colony.place), line, date));
// What the Earth sends a month: { <line>: loads }, and what it asks for it.
const NOTHING = Object.freeze({});
export const fromEarth = (world, date) => goodsOf(world, storeKey(world, SUN, date)).buys || NOTHING;
export const earthBill = (world, date) => Object.values(fromEarth(world, date)).reduce((sum, loads) => sum + earthPrice(loads), 0);
// The part of that bill that is one colony's, one fleet's, or one world's that is being made green: by what it lacks.
const billsOf = keptOf((world, date) => {
  const buys = Object.entries(fromEarth(world, date)), bills = new Map(); if (!buys.length) return bills;
  const store = storeKey(world, SUN, date), all = coloniesOf(world, date).filter((one) => storeKey(world, starAt(one.place), date) === store).map((one) => ({ id: one.id, flow: flowOf(world, one, date) }));
  for (const one of takers(world, date)) if (storeKey(world, starAt(one.place), date) === store) all.push({ id: one.id, flow: needing(one) });
  for (const [key, loads] of buys) {
    const lacks = all.map(({ id, flow }) => [id, Math.max(0, (flow[key]?.need || 0) - (flow[key]?.made || 0))]), sum = lacks.reduce((many, [, one]) => many + one, 0), price = earthPrice(loads);
    if (sum) for (const [id, one] of lacks) if (one) bills.set(id, (bills.get(id) || 0) + (price * one) / sum);
  }
  return bills;
});
export const billOf = (world, colony, date) => billsOf(world, date).get(colony.id) || 0;
export const greenBill = (world, place, date) => billsOf(world, date).get(greenId(place)) || 0;

// --- A world being made green -------------------------------------------------------------------------------------------------------------------------------
// Whether there is anybody to give what it takes: the Earth round the Sun, and people of his in reach of that star's store anywhere else.
export const suppliedAt = (world, place, date) => { const star = starAt(place); if (star === SUN) return true; const store = storeKey(world, star, date); return store === storeKey(world, SUN, date) || coloniesOf(world, date).some((one) => storeKey(world, starAt(one.place), date) === store); };
// How much of what it takes anything but a colony gets at a star, 0 to 1: that comes after what people live on.
export const restAt = (world, star, line, date) => 1 - (goodsOf(world, storeKey(world, star, date)).slow?.[line] || 0) / 100;
// How much of what a bar takes it gets, 0 to 1. Power is what the colonies on that world have over, and Builders have their own.
export const greenShare = (world, place, line, date, { takes, works: { ground, builders } }) => {
  if (!LINES.find(({ key }) => key === line)?.stays) return restAt(world, starAt(place), line, date);
  const over = coloniesOf(world, date).filter((one) => one.place === place).reduce((sum, one) => { const { made, need } = flowOf(world, one, date)[line]; return sum + Math.max(0, made - need); }, 0);
  return Math.min(1, builders / (ground + builders) + over / takes);
};

// Routes: what one star has to spare goes to another. { world, on } or { world, problem }.
export const routesOf = (world) => ageOf(world).routes || [];
// What the people of a store make and need, and have in it.
const livesOn = (world, store, line, date) => { const { made = 0, need = 0 } = adding(coloniesOf(world, date).filter((one) => storeKey(world, starAt(one.place), date) === store).map((one) => flowOf(world, one, date)))[line] || {}; return { made, need, has: goodsOf(world, store)[line] || 0 }; };
/** How much a route could bring in a month as things stand: what its one end has over what it needs itself, and has in store. 0 where nothing goes. */
export const givesOn = (world, { from, to, line }, date) => { const store = storeKey(world, from, date); if (store === storeKey(world, to, date)) return 0; const { made, need, has } = livesOn(world, store, line, date), over = has + made - need; return over >= 0.05 ? over : 0; };
/** Where what a star lacks comes from, { <line>: a star }: only the lines of which its routes can bring all that is missing. An open route alone brings nothing. */
export const broughtTo = (world, star, date) => {
  const comes = {}; for (const one of routesOf(world)) { const goes = one.to === star && one.on <= date ? givesOn(world, one, date) : 0; if (goes) comes[one.line] = { from: one.from, goes: goes + (comes[one.line]?.goes || 0) }; }
  return Object.fromEntries(Object.entries(comes).filter(([line, { goes }]) => { const { made, need, has } = livesOn(world, storeKey(world, star, date), line, date); return goes + has + 0.05 >= need - made; }).map(([line, { from }]) => [line, from]));
};
export const withRoute = (world, { from, to, line }, date) => {
  if (!shared(LINES).some(({ key }) => key === line)) return { world, problem: "Choose what it carries." };
  if (from === to || ![from, to].every((star) => (star === SUN || starNamed(star)) && somewhere(world, star, date) && (star === SUN || coloniesOf(world, date).some((one) => starAt(one.place) === star)))) return { world, problem: "You need people at both ends." };
  if (routesOf(world).some((one) => one.from === from && one.to === to && one.line === line)) return { world, problem: "That route is open already." };
  const days = daysBetween(world, from, to, date); if (days === null) return { world, problem: "Nothing you have can reach it." };
  const last = routesOf(world).reduce((most, { id }) => Math.max(most, Number(String(id).split("-")[1]) || 0), 0), on = addGameDays(date, days);
  return { world: withAge(world, (age) => ({ routes: [...(age.routes || []), { id: `route-${last + 1}${world?.spaceBook ? `-${world.spaceBook.tag}` : ""}`, from, to, line, on }] })), on };
};
export const withoutRoute = (world, id) => ({ world: withAge(world, (age) => ({ routes: (age.routes || []).filter((one) => one.id !== id) })) });

// --- Goods he takes out of store: metal for what he builds, and whatever he gives away -------------------------------------------------------------------------------------------------------------------------------------
// It is taken from the store of the star it is built at, all but what a year of living there still needs, and what is lacking comes from the Earth that day.
const spareOf = keptOf(() => new Map());
const METAL = "building"; export const spareAt = (world, star, date, line) => {
  const store = storeKey(world, star, date), kept = `${store}:${line}`, had = spareOf(world, date); if (had.has(kept)) return had.get(kept);
  const has = goodsOf(world, store)[line] || 0; if (!has) return 0;
  if (store === storeKey(world, SUN, date)) { had.set(kept, has); return has; }
  const { made, need } = adding(coloniesOf(world, date).filter((one) => storeKey(world, starAt(one.place), date) === store).map((one) => flowOf(world, one, date)))[line] || { made: 0, need: 0 }, spare = Math.max(0, has - DIALS.brings * Math.max(0, need - made));
  had.set(kept, spare); return spare;
};
// { loads, has, price }: how many something takes, how many of them are in store, and what the rest costs from the Earth.
export const goodsFor = (world, star, line, loads, date) => { const has = Math.min(loads, spareAt(world, star, date, line)), rest = loads - has; return { loads, has, price: Math.round(rest * DIALS.load * (1 + Math.min(rest, DIALS.most) / DIALS.climbs) ** 2) }; };
export const withGoods = (world, star, line, loads, date) => {
  const { has } = goodsFor(world, star, line, loads, date), store = storeKey(world, star, date); if (!has) return world;
  return withAge(world, ({ goods }) => { const { [line]: was, ...row } = goods[store], left = near(was - has); return { goods: { ...goods, [store]: { ...row, ...(left ? { [line]: left } : {}) } } }; });
};
// What comes into a star's store at once.
export const withMore = (world, star, line, loads, date) => { const store = storeKey(world, star, date); return withAge(world, ({ goods }) => ({ goods: { ...goods, [store]: { ...goods[store], [line]: near((goods[store]?.[line] || 0) + loads) } } })); };
// Loads of metal all his colonies need in a month.
export const metalNeed = (world, date) => coloniesOf(world, date).reduce((sum, one) => sum + flowOf(world, one, date)[METAL].need, 0);
// (What somebody brings him: into the store of a star.)
export const withGoodsBrought = (world, star, line, loads, date) => { const store = storeKey(world, star, date); return withAge(world, ({ goods }) => ({ goods: { ...goods, [store]: { ...goods[store], [line]: near((goods[store]?.[line] || 0) + loads) } } })); };
export const metalFor = (world, star, loads, date) => goodsFor(world, star, METAL, loads, date);
export const withMetal = (world, star, loads, date) => withGoods(world, star, METAL, loads, date);
// (A mine digs what it is built of, so that whoever has none can always begin.)
export const districtMetal = (world, colony, what, date) => (what === "mine" ? 0 : DIALS.district) * DIALS.sizes[sizeOf(colony)] * giftsAt(world, colony.place, date).build * buildsFor(world, colony.place);

// --- How well a colony does -----------------------------------------------------------------------------------------------------------------------------------
// How much of its own need of power it makes, 0 to 1.
export const powerOf = (world, colony, date) => { const { made, need } = flowOf(world, colony, date).energy; return need ? Math.min(1, made / need) : 1; };
// How fast it grows, 0 to 1: by the worst of power, food and metal.
export const thrives = (world, colony, date) => Math.min(powerOf(world, colony, date), coverFor(world, colony, "people", date), DIALS.noMetal + (1 - DIALS.noMetal) * coverFor(world, colony, "building", date));
// What keeps it from the next size: { size, line, stage, good }, or null where nothing does.
export const heldBy = (world, colony, date) => {
  const next = STAGES[sizeOf(colony) + 1], [key, stage] = DIALS.opens[next?.key] || [], line = LINES.find((one) => one.key === key);
  return line && lineStage(world, line, date) < stage - 1 ? { size: next, line: key, stage: stage - 1, good: goodAt(line, stage - 1) } : null;
};

// --- People -----------------------------------------------------------------------------------------------------------------------------------------------------
// Children, in thousandths of a person a month.
export const bornIn = (world, colony, date) => colony.people * (2.5 + Math.min(2.5, doesOf(colony, "farm", date))) * PEOPLE_DIALS.births * PEOPLE_DIALS.slower[sizeOf(colony)] * (1 + ((PEOPLE_DIALS.green - 1) * Math.min(...barsOf(world, colony.place, date))) / 100) * thrives(world, colony, date) * growsAt(world, colony.id) * (aiAt(world, colony.place) ? 1 - GOVERNOR_DIALS.aiFewer / 100 : 1);
// How many would come if somebody sent them, in thousandths. They come in ships, so fuel counts.
export const asksFor = (world, colony, date) => { const parks = doesOf(colony, "park", date); return (colony.people * Math.min(100, 15 + 15 * parks) + 2000 * parks) * moreBy(world, "come", date) * thrives(world, colony, date) * coverFor(world, colony, "ships", date) * growsAt(world, colony.id) * backedPull(world, date) * luxuryPull(world, colony, date) * drawsMore(world, colony.place) * leaving(world).more; };
// Who goes where in a month: Map of a colony's id → people, in thousandths; less than nothing for one that sends more than it gets. They come from the Earth, and from
// his own cities and worlds; the smallest places are filled first. `left(colony)`: how many it still has room for.
const CITY = STAGES.findIndex(({ key }) => key === "city"), TOWN = CITY - 1;
export const movesOn = (world, date, left = () => Infinity) => {
  // (Those who have left send nobody, and nobody of his goes to them.)
  const all = coloniesOf(world, date).filter((one) => !leftWith(world, one.id)), sends = new Map(all.map((one) => [one.id, sizeOf(one) >= CITY ? one.people * PEOPLE_DIALS.own : 0])), own = [...sends.values()].reduce((sum, one) => sum + one, 0), earth = all.length ? (PEOPLE_DIALS.earth + backedPeople(world, date)) * 1000 * moreBy(world, "come", date) * leaving(world).more : 0, moves = new Map();
  // (Whether his people can come to another star goes by his engines, and is the same for all of them.)
  let pool = own + earth, far = null; const reaches = (place) => starAt(place) === SUN || (far ??= Boolean(roadOn(world, "earth", place, date)));
  for (const one of [...all].sort((a, b) => a.people - b.people)) {
    const get = reaches(one.place) ? Math.max(0, Math.min(pool, asksFor(world, one, date), left(one) * 1000)) : 0;
    moves.set(one.id, get); pool -= get;
  }
  const gone = own ? Math.max(0, own + earth - pool - earth) / own : 0;
  if (gone) for (const [id, some] of sends) if (some) moves.set(id, moves.get(id) - some * gone);
  return moves;
};

// --- What it is short of ---------------------------------------------------------------------------------------------------------------------------------------------
// What all the places make and need that have one store with a star: once goods go from star to star at no cost, each world can make what it is rich in and live on what the others send.
// (Whoever chooses what to build asks for it three times over, of the same world on the same day.)
const sharedKept = keptOf(() => new Map());
const sharedFlows = (world, star, date) => { const had = sharedKept(world, date), store = storeKey(world, star, date); if (!had.has(store)) had.set(store, sharedNow(world, store, date)); return had.get(store); };
const sharedNow = (world, store, date) => { const here = ({ place }) => store === ALL || storeKey(world, starAt(place), date) === store, all = [...coloniesOf(world, date).filter(here).map((one) => flowOf(world, one, date)), ...takers(world, date).filter(here).map(needing)]; return adding([Object.fromEntries(LINES.filter((line) => line.from).map((line) => [line.key, { made: 0, need: 0 }])), ...all]); };
// What a colony makes more of each line once all that is being built there is ready. (One colony after another asks it of all the others, and only one is another then: so what each is by then is kept for the day.)
const ready = new WeakMap(), whenReady = (colony, date) => { const had = ready.get(colony); if (had?.date === date) return had.of; const of = { ...colony, plots: colony.plots.map((plot) => (plot.on > date ? { at: plot.at, what: plot.what, since: plot.since, on: date } : plot)) }; ready.set(colony, { date, of }); return of; };
// The district that would help a colony most, for whoever builds there: its own power first, then what its star, and any it shares a store with, is shortest of and its ground is good for. "" where nothing is short.
export const lacksMost = (world, colony, date, spare = DIALS.spare) => {
  const own = flowOf(world, colony, date), rich = richHere(colony.place), airs = greens(world, date).find(({ place }) => place === colony.place)?.takes || {}, all = sharedFlows(world, starAt(colony.place), date), store = storeKey(world, starAt(colony.place), date), main = (line) => Object.keys(line.from)[0], building = (what) => colony.plots.some((one) => one.what === what && one.on > date);
  for (const line of LINES) if (line.stays && own[line.key].made < own[line.key].need) return building(main(line)) ? "" : main(line);
  // (And the power a world's air takes, once a colony is big enough for one district to count: no more than one plot in four.)
  for (const line of LINES) if (line.stays && airs[line.key] && sizeOf(colony) >= TOWN && colony.plots.filter(({ what }) => what === main(line)).length * 4 < colony.plots.length && greenShare(world, colony.place, line.key, date, { takes: airs[line.key], works: worksOn(world, colony.place, date) }) < 1) return building(main(line)) ? "" : main(line);
  // (On poor ground only where he lives on none that is better and shares its store.)
  let same = null; const homes = () => (same ??= coloniesOf(world, date).filter((one) => store === ALL || storeKey(world, starAt(one.place), date) === store)), worth = (key) => rich[key] >= 1 || !homes().some((one) => (richHere(one.place)[key] || 0) >= 1);
  // (And with what is being built already, there or at any other home of his that shares the store, so that they don't all build the same at once.)
  let atWork = null; const busy = () => (atWork ??= homes().filter((one) => one.plots.some(({ on }) => on > date)));
  const soon = (line) => busy().filter((one) => one.plots.some(({ what, on }) => what === main(line) && on > date)).reduce((sum, one) => sum + flowOf(world, whenReady(one, date), date)[line.key].made - flowOf(world, one, date)[line.key].made, 0);
  const short = shared(LINES).filter((line) => all[line.key].made < all[line.key].need * spare && worth(line.key) && all[line.key].made + soon(line) < all[line.key].need * spare).map((line) => ({ what: main(line), has: all[line.key].made / all[line.key].need / rich[line.key] })).sort((a, b) => a.has - b.has)[0];
  return short && !building(short.what) ? short.what : "";
};
// The plot a colony can best do without, for something it is short of: a district that makes what there would be plenty of without it too, and where there is none, one of three or more
// that nobody lives by. Null where it needs them all. `keeps`: what it is for, which keeps its part of the plots.
export const spareIn = (world, colony, date, keeps = []) => {
  const all = sharedFlows(world, starAt(colony.place), date), own = flowOf(world, colony, date), stand = colony.plots.filter(({ on }) => on <= date), many = (what) => stand.filter((one) => one.what === what).length, most = (what, least) => many(what) > (keeps.includes(what) ? Math.max(least, colony.plots.length * DIALS.keeps) : least);
  const over = LINES.filter((line) => line.from).flatMap((line) => {
    const what = Object.keys(line.from)[0], old = stand.findLast((one) => one.what === what), has = line.stays ? own[line.key] : all[line.key]; if (!old || !most(what, 1)) return [];
    const left = has.made - own[line.key].made + flowOf(world, { ...colony, plots: colony.plots.filter((one) => one !== old) }, date)[line.key].made; return left > has.need * DIALS.leaves ? [{ old, left: left / (has.need || 1) }] : [];
  }).sort((a, b) => b.left - a.left)[0];
  const [other] = ["works", "park", "lab"].filter((what) => most(what, 2)).sort((a, b) => many(b) - many(a));
  return over?.old || (other ? stand.findLast((one) => one.what === other) : null);
};
// The districts whoever builds at a colony leaves alone, as there is plenty of what they make: its own power, and what there is of the rest in reach of its store.
export const plentyAt = (world, colony, date) => {
  const own = flowOf(world, colony, date), all = sharedFlows(world, starAt(colony.place), date), enough = ({ made, need } = {}) => made > need * DIALS.plenty;
  return new Set(LINES.filter((line) => line.from && enough(line.stays ? own[line.key] : all[line.key])).map((line) => Object.keys(line.from)[0]));
};

// --- Its days (parts.js) ------------------------------------------------------------------------------------------------------------------------------------------
const nextMonth = (from) => month1(addGameDays(month1(from), 32));
// The first of a month: what was made and used, what went by the routes, and what the Earth sends for the month that begins.
export const goodsMonth = (world, day, player) => {
  const age = ageOf(world), lines = shared(LINES), stores = new Map(), at = (key) => { if (!stores.has(key)) stores.set(key, { all: [], green: {}, has: Object.fromEntries(lines.map((line) => [line.key, 0])) }); return stores.get(key); };
  for (const one of coloniesOf(world, day)) at(storeKey(world, starAt(one.place), day)).all.push(one);
  // (What fleets burn and worlds being made green take comes after what people live on.)
  for (const one of takers(world, day)) if (suppliedAt(world, one.place, day)) { const { green } = at(storeKey(world, starAt(one.place), day)); for (const [key, some] of Object.entries(one.takes)) green[key] = (green[key] || 0) + some; }
  // (What was in store at a star that is joined to others since comes into theirs.)
  for (const [key, row] of Object.entries(age.goods)) { const { has } = at(storeKey(world, key, day)); for (const line of lines) has[line.key] += row[line.key] || 0; }
  for (const one of stores.values()) {
    one.flows = adding(one.all.map((home) => flowOf(world, home, day))); const fresh = adding(one.all.filter((home) => !home.got).map((home) => flowOf(world, home, day)));
    for (const { key } of lines) one.has[key] += (fresh[key]?.need || 0) * DIALS.brings + (one.flows[key]?.made || 0) - (one.flows[key]?.need || 0);
  }
  let raided = null;
  for (const route of age.routes || []) {
    const { id, from, to, line, on } = route;
    const giver = stores.get(storeKey(world, from, day)), taker = stores.get(storeKey(world, to, day)); if (on > day || !giver || !taker || giver === taker || waitsOn(world, route, day)) continue;
    const goes = Math.min(Math.max(0, giver.has[line]), Math.max(0, -taker.has[line])); giver.has[line] -= goes;
    // (What pirates take is gone from the one, and never comes to the other: raids.js.)
    if (goes >= 0.05 && raidOn(world, route, day)) raided = { id, line, goes }; else taker.has[line] += goes;
  }
  const holds = spaceHolds(world, player), purse = Number.isFinite(holds) && holds !== null ? Math.max(0, holds) : Infinity, sun = storeKey(world, SUN, day), goods = {};
  let left = purse;
  for (const [store, { flows, has, green }] of stores) {
    const row = {}, buys = {}, short = {}, slow = {}, hundredths = (lack, need) => Math.min(100, Math.round((100 * lack) / (need || 1)));
    for (const { key } of lines) {
      const { made = 0, need = 0 } = flows[key] || {}, takes = green[key] || 0, over = Math.max(0, Math.min(takes, has[key] - DIALS.brings * Math.max(0, need - made)));
      let lack = Math.max(0, -has[key]), wants = takes - over; has[key] -= over; if (has[key] >= 0.05) row[key] = near(has[key]);
      if (lack + wants > 0 && store === sun) { const some = affords(lack + wants, left); if (some >= 0.05) { buys[key] = near(some); left -= earthPrice(some); wants -= Math.max(0, some - lack); lack = Math.max(0, lack - some); } }
      if (hundredths(lack, need)) short[key] = hundredths(lack, need); if (hundredths(wants, takes)) slow[key] = hundredths(wants, takes);
    }
    for (const [key, one] of Object.entries({ buys, short, slow })) if (Object.keys(one).length) row[key] = one;
    if (Object.keys(row).length) goods[store] = row;
  }
  return withAge(world, (now) => ({ goods, ...(raided ? withTaken(now, raided.id, raided.line, raided.goes) : {}), colonies: now.colonies.some((one) => !one.got && one.since <= day) ? now.colonies.map((one) => (one.got || one.since > day ? one : { ...one, got: 1 })) : now.colonies }));
};
export const ECONOMY = Object.freeze({
  key: "goods",
  nextDay: (age, from) => (age.colonies.length || age.fleets?.some(({ order }) => order?.do) ? nextMonth(from) : ""),
  onDay: (world, day, { player }) => ({ world: day === month1(day) && (coloniesOf(world, day).length || takers(world, day).length) ? goodsMonth(world, day, player) : world, happened: [] }),
  // (What goes by a road, as the page of the roads names it: replicated food, and not "People", the name of the bar it fills.)
  moved: (was, now, world) => {
    const goes = (key) => { const line = LINES.find((one) => one.key === key); return line ? goodAt(line, lineStage(world, line, String(world?.hisSpace?.on || ""))) : "Goods"; }, said = (one) => `${goes(one.line)} from ${starName(one.from)} to ${starName(one.to)}`, had = was.routes || [], has = now.routes || [];
    return [...has.filter((one) => !had.some(({ id }) => id === one.id)).map((one) => `A route opened: ${said(one)}`), ...had.filter((one) => !has.some(({ id }) => id === one.id)).map((one) => `A route closed: ${said(one)}`)];
  },
});
const starName = (key) => (key === SUN ? "the Sun" : starNamed(key)?.name || key);
