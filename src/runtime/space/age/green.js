/*! Open Historia — making a world green © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Each world has four bars, 0 to 100: air, warmth, water and life (`worlds: { <place>: { bars, first, named } }`). What he sees of it, from space and on
// the ground, is drawn from those four numbers and from nothing else. A world nobody has touched has no row, and stands as START says.
//
//   who does it    Air works on the ground (colony.js), and Builders with the order to make it green (fleets.js); the more there are, the quicker
//   what for       each bar needs its own technology, and water a Builder to steer the ice
//   how fast       WORK points a year for one full work, twice that for four times as many, and faster with what he has found
//   what it takes  each bar uses one of the four lines (BARS), so many loads for each point (dials.js GREEN_DIALS). Without them it waits; what the
//                  colonies need goes first
//   which worlds   those with soil or a thick sky (GREEN_DIALS suited). What was begun on another one, in an older game, goes on
//
// `first` is the day of the first rain, of the first green and of a second Earth; `named` what he called the sea. Nothing up there goes back. Pure.
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { placeAt, placeName, placeSaid } from "../places.js";
import { flying } from "./aloft.js";
import { coloniesOf, doesOf } from "./colony.js";
import { GREEN_DIALS } from "./dials.js";
import { greenBill, greenShare, suppliedAt } from "./economy.js";
import { shipsAt } from "./fleets.js";
import { moreBy } from "./gains.js";
import { knows } from "./knows.js";
import { sortOf } from "./lines.js";
import { ageOf, told, withAge, withAgeOn } from "./record.js";
import { placeOf } from "./roads.js";

// Each with the line (lines.js) it takes.
export const BARS = Object.freeze([["air", "Air", "energy"], ["warmth", "Warmth", "building"], ["water", "Water", "ships"], ["life", "Life", "people"]]);
// As they are found, from the plan's sums (docs/integration/space-age/sums.mjs) and the look agreed for Mars.
export const START = Object.freeze({ moon: [0, 45, 5, 0], mercury: [0, 100, 2, 0], venus: [100, 0, 2, 0], mars: [1, 30, 5, 0], ceres: [0, 10, 30, 0], jupiter: [0, 8, 40, 0], saturn: [90, 5, 25, 0], uranus: [0, 4, 40, 0], neptune: [1, 2, 40, 0], pluto: [1, 1, 40, 0] });
const NONE = Object.freeze([0, 0, 0, 0]);
// How a world is found: the Sun's own by START, one round another star as it is made (stars.js).
export const asFound = (place) => START[place] || placeAt(place)?.bars || NONE;
export const barsOf = (world, place, _date = "") => { const { bars: raw, shade, hollow } = ageOf(world).worlds[place] || {}, bars = Array.isArray(raw) && raw.length === 4 && raw.every(Number.isFinite) ? raw : asFound(place); return hollow ? NONE : shade ? [bars[0], 0, bars[2], bars[3], 100] : bars; };
// Whether a Core Thief has had the heart of it (weapons.js): nothing is ever made of it again, and it stands at 0 for good.
export const isHollow = (world, place) => Boolean(ageOf(world).worlds[place]?.hollow);
export const withHollow = (world, place, day) => withAge(world, ({ worlds }) => ({ worlds: { ...worlds, [place]: { ...worlds[place], hollow: day } } }));
// The Long Winter before a world (weapons.js): it has no warmth for as long as it hangs there (`shade`; the fifth number is the frost on it, for drawing), nothing is made of it, and what it had come to is kept for afterwards.
export const isShaded = (world, place) => Boolean(ageOf(world).worlds[place]?.shade);
export const withShade = (world, place, on) => withAge(world, ({ worlds }) => { const { [place]: was, ...rest } = worlds, { shade: _shade, ...row } = was || {}; return { worlds: on ? { ...rest, [place]: { ...row, shade: true } } : Object.keys(row).length ? { ...rest, [place]: row } : rest }; });
// The stages, in order: each is reached when all of its bars are. `gives`: what it does for every colony there.
export const WORLD_STAGES = Object.freeze([
  Object.freeze({ key: "dead", name: "Dead and frozen", needs: NONE, gives: "" }),
  Object.freeze({ key: "thin", name: "Thin air", needs: Object.freeze([20, 0, 0, 0]), gives: "Building here costs a quarter less." }),
  Object.freeze({ key: "rain", name: "First rain", needs: Object.freeze([40, 55, 35, 0]), gives: "The first sea, and fuel from it as from a Water district." }),
  Object.freeze({ key: "green", name: "Green", needs: Object.freeze([65, 75, 65, 50]), gives: "Twice the room for people and twice the food, but a third of the metal." }),
  Object.freeze({ key: "earth", name: "A second Earth", needs: Object.freeze([95, 95, 90, 90]), gives: "No domes, and ten times the room." }),
]);
export const stageOfWorld = (bars) => WORLD_STAGES.findLast((stage) => stage.needs.every((need, n) => bars[n] >= need)) || WORLD_STAGES[0];
const AT = Object.fromEntries(WORLD_STAGES.map(({ key }, n) => [key, n]));
// What a world as far as this gives a colony on it: { build, water, green, room, free, open }. `anywhere`: he has found At Home Anywhere.
export const giftsOf = (bars, anywhere = false) => { const at = AT[stageOfWorld(bars).key], open = at >= (anywhere ? AT.green : AT.earth); return { build: at >= AT.thin ? 0.75 : 1, water: at >= AT.rain, green: at >= AT.green, room: open ? 10 : at >= AT.green ? 2 : 1, free: at >= AT.earth, open }; };
// (Where it can't be made green a roof with a sky under it gives the room.)
export const giftsAt = (world, place, date) => { const gifts = giftsOf(barsOf(world, place, date), knows(world, "At Home Anywhere", date)); return sortOf(place) && !isSuited(place) && knows(world, "Roofed Worlds", date) ? { ...gifts, room: Math.max(gifts.room, GREEN_DIALS.roofed) } : gifts; };

// --- How fast -------------------------------------------------------------------------------------------------------------------------------------
const WORK = 0.8, MILLION = 1e6, FULL = 100 * MILLION, YEAR = 365.25;
const FASTER = Object.freeze([["Worldmaker", 24], ["Second Earths", 4], ["Weather Making", 2]]);
// What each bar needs him to have found, in the order of BARS.
export const BAR_TECHS = Object.freeze(["Air Makers", "Sky Mirrors", "Ice Steering", "First Green"]);
const WARMTH = 1, WATER = 2, LIFE = 3;
// What a world itself needs before anything can be done there: "" for most.
export const worldTech = (place) => ({ venus: "Cool Skies" })[place] || "";
export const isSuited = (place) => GREEN_DIALS.suited.includes(sortOf(place));
// Whether it can be made green: one that is suited, or that he had begun on.
export const canGreen = (place, world = null) => !(world && isHollow(world, place)) && (isSuited(place) || Boolean(world && asFound(place) !== NONE && ageOf(world).worlds[place]?.bars));
// { ground, builders }: what works on it on a day.
// (Every world is asked for on every day something happens: so the ground of all his colonies is gone through once for them all.)
const grounds = new WeakMap(), groundOn = (colonies, date) => { let had = grounds.get(colonies); if (had?.date !== date) { const by = new Map(); for (const one of colonies) by.set(one.place, (by.get(one.place) || 0) + doesOf(one, "air", date)); grounds.set(colonies, had = { date, by }); } return had.by; };
export const worksOn = (world, place, date) => ({ ground: groundOn(coloniesOf(world, date), date).get(place) || 0, builders: shipsAt(world, place, "builder", date, { green: true }) });
// What is missing, for each bar and for the world: { world, bars: [tech, "builder", "works", "people" or ""] }. ("people": none of his live round that star, to make what it takes.)
export const lacksOf = (world, place, date, { ground, builders } = worksOn(world, place, date)) => {
  const need = worldTech(place), shut = need && !knows(world, need, date) && !knows(world, "Moved Worlds", date) ? need : "", supplied = suppliedAt(world, place, date);
  return { world: shut, bars: BAR_TECHS.map((tech, n) => (!knows(world, tech, date) ? tech : !(ground + builders) ? "works" : !supplied ? "people" : n === WATER && !builders ? "builder" : "")) };
};
// How much each bar would rise in a day with all it takes, in millionths of a point.
const fullPace = (world, place, date) => {
  const works = worksOn(world, place, date), all = works.ground + works.builders; if (!all || !canGreen(place, world) || isShaded(world, place)) return NONE;
  const lacks = lacksOf(world, place, date, works); if (lacks.world) return NONE;
  const day = (WORK * 4 * Math.sqrt(all / 4) * (FASTER.find(([tech]) => knows(world, tech, date))?.[1] || 1) * moreBy(world, "green", date) * MILLION) / YEAR;
  return lacks.bars.map((one, n) => (one ? 0 : n === WARMTH && knows(world, "Moved Worlds", date) ? day * GREEN_DIALS.moved : day));
};
// Loads a month each bar takes as it rises, in the order of BARS. (A world put nearer its star warms by itself. Life that waits for air or water takes nothing.)
export const takesOf = (world, place, date) => {
  const pace = fullPace(world, place, date), bars = barsOf(world, place, date), waits = bars[LIFE] >= Math.min(bars[0], bars[WATER]) && [0, WATER].some((n) => bars[n] <= bars[LIFE] && !pace[n]);
  return pace.map((one, n) => (bars[n] >= 100 || (n === LIFE && waits) || (n === WARMTH && knows(world, "Moved Worlds", date)) ? 0 : (one * YEAR * GREEN_DIALS.takes) / 12 / MILLION));
};
// How much of that it gets, 0 to 1 for each bar.
export const sharesOf = (world, place, date) => takesOf(world, place, date).map((one, n) => (one ? greenShare(world, place, BARS[n][2], date, { takes: one, works: worksOn(world, place, date) }) : 1));
// How much each bar rises in a day, in whole millionths of a point.
export const paceOf = (world, place, date) => { const full = fullPace(world, place, date); if (!full.some(Boolean)) return NONE; const shares = sharesOf(world, place, date); return full.map((one, n) => Math.round(one * shares[n])); };
// Every world that takes something on a day: [{ place, takes: { <line>: loads a month } }].
export const greensOf = (world, date) => [...placesOf(world)].filter((place) => canGreen(place, world)).map((place) => ({ place, takes: Object.fromEntries(takesOf(world, place, date).map((one, n) => [BARS[n][2], one]).filter(([, one]) => one)) })).filter(({ takes }) => Object.keys(takes).length);
// Whether there is anything to show of it yet: he lives there, or something of it is found or done.
export const showsGreen = (world, place, date) => canGreen(place, world) && (Boolean(ageOf(world).worlds[place]) || coloniesOf(world, date).some((one) => one.place === place) || BAR_TECHS.some((tech) => knows(world, tech, date)) || shipsAt(world, place, "builder", date) > 0);
const inMillionths = (bars) => bars.map((one) => Math.round(one * MILLION));
// The bars some days on. Life rises by itself up to what air and water allow and no further, and nothing ever goes back: so it comes to the same however
// many days are taken at once.
export const barsAfter = (bars, pace, days) => {
  const was = inMillionths(bars), now = was.map((one, n) => Math.min(FULL, one + pace[n] * days));
  now[LIFE] = Math.max(was[LIFE], Math.min(now[LIFE], now[0], now[WATER]));
  return now.map((one) => one / MILLION);
};
// How many days until all of a stage's bars are there; Infinity where one of them stands still.
export const daysUntil = (bars, pace, needs) => {
  const was = inMillionths(bars), want = inMillionths(needs), days = (n, to) => (was[n] >= to ? 0 : pace[n] ? Math.ceil((to - was[n]) / pace[n]) : Infinity);
  const life = was[LIFE] >= want[LIFE] ? 0 : Math.max(days(LIFE, want[LIFE]), days(0, want[LIFE]), days(WATER, want[LIFE]));
  return Math.max(days(0, want[0]), days(1, want[1]), days(WATER, want[WATER]), life);
};
// The days until a bar is full, or life has come as far as it can: what it takes is another from then on, so a skip stops there (parts.js).
const turnsIn = (bars, pace) => {
  const fulls = [0, WARMTH, WATER, LIFE].filter((n) => pace[n] && bars[n] < 100).map((n) => daysUntil(bars, pace, NONE.map((_, at) => (at === n ? 100 : 0)))), most = Math.min(bars[0], bars[WATER]);
  return [...fulls, ...(pace[LIFE] && bars[LIFE] < most ? [daysUntil(bars, pace, [0, 0, 0, most])] : [])].filter(Number.isFinite);
};
/** The days of work still to do at so much a day until there is nothing more to gain by it: 0 where nothing is at work, or all is done. */
export const daysLeftOf = (bars, pace) => {
  // (Life comes as far as air and water will by then.)
  const most = bars.map((one, n) => (pace[n] ? 100 : one)); most[LIFE] = pace[LIFE] ? Math.max(bars[LIFE], Math.min(most[0], most[WATER])) : bars[LIFE];
  return daysUntil(bars, pace, most);
};
// Comets that come down on it (weapons.js): its water rises by a part of what is wanting, and with the last of them it has air and warmth enough for rain (`last`). What has come to be by it is told as it always is.
export const withComets = (world, place, part, last, day) => {
  const row = ageOf(world).worlds[place], was = row?.bars || [...asFound(place)], needs = WORLD_STAGES[AT.rain].needs, wet = Math.round((was[WATER] + (100 - was[WATER]) * part) * MILLION) / MILLION, bars = [last ? Math.max(was[0], needs[0]) : was[0], last ? Math.max(was[1], needs[1]) : was[1], last ? 100 : wet, was[LIFE]], rains = AT[stageOfWorld(bars).key] >= AT.rain && !row?.first?.rain;
  return withAge(world, ({ worlds }) => ({ worlds: { ...worlds, [place]: { ...row, bars, ...(rains ? { first: { ...row?.first, rain: day } } : {}) } } }));
};
const stageAfter = (bars) => WORLD_STAGES[AT[stageOfWorld(bars).key] + 1] || null;

// Everything a page shows of one on a day: { bars, stage, next, on, pace, works, lacks, takes, shares, first, sea }. `pace` in points a year, `on` the day the next stage
// is reached as things stand, or "".
export const greenOn = (world, place, date) => {
  const bars = barsOf(world, place, date), day = paceOf(world, place, date), next = stageAfter(bars), days = next ? daysUntil(bars, day, next.needs) : Infinity, row = ageOf(world).worlds[place];
  return { bars, stage: stageOfWorld(bars), next, on: Number.isFinite(days) ? addGameDays(date, days) : "", pace: day.map((one, n) => (bars[n] >= 100 ? 0 : (one * YEAR) / MILLION)), works: worksOn(world, place, date), lacks: lacksOf(world, place, date), takes: takesOf(world, place, date), shares: sharesOf(world, place, date), first: row?.first || {}, sea: row?.named?.sea || "" };
};

// --- The sea's name -----------------------------------------------------------------------------------------------------------------------------------
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, 40);
export const withSeaName = (world, place, name, when) => {
  const row = ageOf(world).worlds[place], sea = clean(name);
  if (AT[stageOfWorld(barsOf(world, place)).key] < AT.rain) return { world, problem: "There is no sea there yet." };
  return sea ? { world: withAgeOn(world, when.date, (age) => ({ worlds: { ...age.worlds, [place]: { ...row, named: { ...row?.named, sea } } } })) } : { world, problem: "Give it a name." };
};

// --- Its days (parts.js) --------------------------------------------------------------------------------------------------------------------------------
const SAYS = Object.freeze({ thin: "has air you can feel: building there costs a quarter less", rain: "has its first rain, and its first sea", green: "is green: there is twice the room for people", earth: "is a second Earth: nobody needs a dome there any more" });
const FIRSTS = new Set(["rain", "green", "earth"]);
/** Whether there is nothing left to do for a world: all four bars are full. */
export const isFinished = (world, place) => barsOf(world, place).every((one) => one >= 100);
// His fleets that still have the order to make a finished world green.
const doneWith = (world) => ageOf(world).fleets.filter(({ order }) => order?.do === "green" && isFinished(world, placeOf(world, order.to)));
// They have done what they were sent for: they stay where they are and wait for him, told once for each world.
const withRested = (world, day) => {
  const all = doneWith(world); if (!all.length) return { world, happened: [] };
  const by = new Map(); for (const one of all) { const place = placeOf(world, one.order.to); by.set(place, [...(by.get(place) || []), one.name]); }
  const rows = [...by].map(([place, names]) => ({ on: day, what: "finished", id: place, says: `${placeName(place)} is finished: ${names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)} wait` : `${names[0]} waits`} there for your next order` }));
  return { world: withAge(world, (age) => ({ fleets: age.fleets.map((one) => { if (!all.includes(one)) return one; const { order: _order, round: _round, leg, ...rest } = one; return flying(one, day) ? { ...rest, leg } : rest; }), ...told(age, ...rows) })), happened: rows };
};
// (Round another star only where somebody of his is, or was at work: there are nearly two hundred of those.)
const placesOf = (world) => { const { worlds, colonies, fleets } = ageOf(world); return new Set([...Object.keys(START), ...Object.keys(worlds), ...colonies.map(({ place }) => place), ...fleets.filter(({ order }) => order?.do === "green").map(({ order }) => placeOf(world, order.to))]); };
const pacesOf = (world, date) => new Map([...placesOf(world)].filter((place) => canGreen(place, world)).map((place) => [place, paceOf(world, place, date)]).filter(([place, pace]) => pace.some((one, n) => one && barsOf(world, place)[n] < 100)));
/** A world so many days of work further at `pace`, on `day`: { world, happened }, with whatever stages it comes to. (Also what seeds sown there do: wares.js.) */
export const withDaysOn = (world, place, pace, days, day) => {
  const was = barsOf(world, place), bars = barsAfter(was, pace, days), passed = WORLD_STAGES.slice(AT[stageOfWorld(was).key] + 1, AT[stageOfWorld(bars).key] + 1);
  const rows = passed.map(({ key }) => ({ on: day, what: "world", id: place, stage: key, says: `${placeName(place)} ${SAYS[key]}` })), first = Object.fromEntries(passed.filter(({ key }) => FIRSTS.has(key)).map(({ key }) => [key, day]));
  return { world: withAge(world, (age) => ({ worlds: { ...age.worlds, [place]: { ...age.worlds[place], bars, ...(Object.keys(first).length ? { first: { ...age.worlds[place]?.first, ...first } } : {}) } }, ...(rows.length ? told(age, ...rows) : {}) })), happened: rows };
};
export const GREEN = Object.freeze({
  key: "worlds",
  // (How fast each is going is what the days after go by, and is looked at again at the end of every day on which something happens: `after`.)
  begin: (world, _player, from) => ({ paces: pacesOf(world, from) }),
  nextDay: (age, from, kept) => (doneWith({ hisSpace: { age } }).length ? addGameDays(from, 1) : [...(kept?.paces || [])].map(([place, pace]) => { const bars = age.worlds[place]?.bars || asFound(place), next = stageAfter(bars), days = Math.min(next ? daysUntil(bars, pace, next.needs) : Infinity, ...turnsIn(bars, pace)); return Number.isFinite(days) ? addGameDays(from, Math.max(1, days)) : ""; }).filter(Boolean).sort()[0] || ""),
  onDay: (world, day, { from, kept }) => {
    const happened = [], days = diffGameDays(from, day); let next = world;
    for (const [place, pace] of kept?.paces || []) { const done = withDaysOn(next, place, pace, days, day); next = done.world; happened.push(...done.happened); }
    const rest = withRested(next, day); return { world: rest.world, happened: [...happened, ...rest.happened] };
  },
  after: (world, day, kept) => { kept.paces = pacesOf(world, day); },
  // What the Earth sends for it (economy.js).
  month: (world, date) => greensOf(world, date).map(({ place }) => ({ key: `green:${place}`, name: `Making ${placeSaid(place)} green`, amount: -greenBill(world, place, date) })).filter(({ amount }) => amount < 0),
  moved: (was, now) => Object.entries(now.worlds).filter(([place, row]) => row.named?.sea && row.named.sea !== was.worlds[place]?.named?.sea).map(([place, row]) => `The sea on ${placeSaid(place)} is called ${row.named.sea}`),
});
