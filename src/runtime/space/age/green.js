/*! Open Historia — making a world green © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Each world has four bars, 0 to 100: air, warmth, water and life (`worlds: { <place>: { bars, first, named } }`). What he sees of it, from space and on
// the ground, is drawn from those four numbers and from nothing else. A world nobody has touched has no row, and stands as START says.
//
//   who does it    Air works on the ground (colony.js), and Builders with the order to make it green (fleets.js); the more there are, the quicker
//   what for       each bar needs its own technology, and water a Builder to steer the ice
//   how fast       WORK points a year for one full work, twice that for four times as many, and faster with what he has found
//
// `first` is the day of the first rain, of the first green and of a second Earth; `named` what he called the sea. Nothing up there goes back. Pure.
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { placeAt, placeName, placeSaid } from "../places.js";
import { coloniesOf, doesOf } from "./colony.js";
import { shipsAt } from "./fleets.js";
import { giftIn, giftOf } from "./gifts.js";
import { knows } from "./knows.js";
import { ageOf, told, withAge, withAgeOn } from "./record.js";
import { placeOf } from "./roads.js";

export const BARS = Object.freeze([["air", "Air"], ["warmth", "Warmth"], ["water", "Water"], ["life", "Life"]]);
// As they are found, from the plan's sums (docs/integration/space-age/sums.mjs) and the look agreed for Mars.
export const START = Object.freeze({ moon: [0, 45, 5, 0], mercury: [0, 100, 2, 0], venus: [100, 0, 2, 0], mars: [1, 30, 5, 0], ceres: [0, 10, 30, 0], jupiter: [0, 8, 40, 0], saturn: [90, 5, 25, 0], uranus: [0, 4, 40, 0], neptune: [1, 2, 40, 0], pluto: [1, 1, 40, 0] });
const NONE = Object.freeze([0, 0, 0, 0]);
// How a world is found: the Sun's own by START, one round another star as it is made (stars.js).
export const asFound = (place) => START[place] || placeAt(place)?.bars || NONE;
export const barsOf = (world, place, _date = "") => { const raw = ageOf(world).worlds[place]?.bars; return Array.isArray(raw) && raw.length === 4 && raw.every(Number.isFinite) ? raw : asFound(place); };
// The stages, in order: each is reached when all of its bars are. `gives`: what it does for every colony there.
export const WORLD_STAGES = Object.freeze([
  Object.freeze({ key: "dead", name: "Dead and frozen", needs: NONE, gives: "" }),
  Object.freeze({ key: "thin", name: "Thin air", needs: Object.freeze([20, 0, 0, 0]), gives: "Building here costs a quarter less." }),
  Object.freeze({ key: "rain", name: "First rain", needs: Object.freeze([40, 55, 35, 0]), gives: "The first sea. Nobody needs a Water district any more." }),
  Object.freeze({ key: "green", name: "Green", needs: Object.freeze([65, 75, 65, 50]), gives: "Twice the room for people." }),
  Object.freeze({ key: "earth", name: "A second Earth", needs: Object.freeze([95, 95, 90, 90]), gives: "No domes, ten times the room, and nothing to pay to keep it." }),
]);
export const stageOfWorld = (bars) => WORLD_STAGES.findLast((stage) => stage.needs.every((need, n) => bars[n] >= need)) || WORLD_STAGES[0];
const AT = Object.fromEntries(WORLD_STAGES.map(({ key }, n) => [key, n]));
// What a world as far as this gives a colony on it: { build, water, room, free, open }. `anywhere`: he has found At Home Anywhere.
export const giftsOf = (bars, anywhere = false) => { const at = AT[stageOfWorld(bars).key], open = at >= (anywhere ? AT.green : AT.earth); return { build: at >= AT.thin ? 0.75 : 1, water: at >= AT.rain, room: open ? 10 : at >= AT.green ? 2 : 1, free: at >= AT.earth, open }; };
export const giftsAt = (world, place, date) => giftsOf(barsOf(world, place, date), knows(world, "At Home Anywhere", date));

// --- How fast -------------------------------------------------------------------------------------------------------------------------------------
const WORK = 0.8, MILLION = 1e6, FULL = 100 * MILLION, YEAR = 365.25;
const FASTER = Object.freeze([["Worldmaker", 24], ["Second Earths", 4], ["Weather Making", 2]]);
// What each bar needs him to have found, in the order of BARS.
export const BAR_TECHS = Object.freeze(["Air Makers", "Sky Mirrors", "Ice Steering", "First Green"]);
const WATER = 2, LIFE = 3;
// What a world itself needs before anything can be done there: "" for Mars. (Too small to hold air: a roof with a sky under it.)
export const worldTech = (place) => ({ mars: "", venus: "Cool Skies" })[place] ?? (placeAt(place)?.roof === false ? "" : "Roofed Worlds");
export const canGreen = (place) => asFound(place) !== NONE;
// { ground, builders }: what works on it on a day.
export const worksOn = (world, place, date) => ({ ground: coloniesOf(world, date).filter((one) => one.place === place).reduce((sum, one) => sum + doesOf(one, "air", date), 0), builders: shipsAt(world, place, "builder", date, { green: true }) });
// What is missing, for each bar and for the world: { world, bars: [tech, "builder", "works" or ""] }.
export const lacksOf = (world, place, date, { ground, builders } = worksOn(world, place, date)) => {
  const need = worldTech(place), shut = need && !knows(world, need, date) && !knows(world, "Moved Worlds", date) ? need : "";
  return { world: shut, bars: BAR_TECHS.map((tech, n) => (!knows(world, tech, date) ? tech : !(ground + builders) ? "works" : n === WATER && !builders ? "builder" : "")) };
};
// How much each bar rises in a day, in whole millionths of a point.
export const paceOf = (world, place, date) => quicker(plainPace(world, place, date), giftOf(world, "green"));
// (What the wonders he has found add to it, gifts.js: apart, as one may be found on a day after this has been worked out for it.)
const quicker = (pace, gift) => (gift > 1 ? pace.map((one) => Math.round(one * gift)) : pace);
const plainPace = (world, place, date) => {
  const works = worksOn(world, place, date), all = works.ground + works.builders; if (!all || !canGreen(place)) return NONE;
  const lacks = lacksOf(world, place, date, works); if (lacks.world) return NONE;
  const day = Math.round((WORK * 4 * Math.sqrt(all / 4) * (FASTER.find(([tech]) => knows(world, tech, date))?.[1] || 1) * MILLION) / YEAR);
  return lacks.bars.map((one) => (one ? 0 : day));
};
// Whether there is anything to show of it yet: he lives there, or something of it is found or done.
export const showsGreen = (world, place, date) => canGreen(place) && (Boolean(ageOf(world).worlds[place]) || coloniesOf(world, date).some((one) => one.place === place) || BAR_TECHS.some((tech) => knows(world, tech, date)) || shipsAt(world, place, "builder", date) > 0);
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
const stageAfter = (bars) => WORLD_STAGES[AT[stageOfWorld(bars).key] + 1] || null;

// Everything a page shows of one on a day: { bars, stage, next, on, pace, works, lacks, first, sea }. `pace` in points a year, `on` the day the next stage
// is reached as things stand, or "".
export const greenOn = (world, place, date) => {
  const bars = barsOf(world, place, date), day = paceOf(world, place, date), next = stageAfter(bars), days = next ? daysUntil(bars, day, next.needs) : Infinity, row = ageOf(world).worlds[place];
  return { bars, stage: stageOfWorld(bars), next, on: Number.isFinite(days) ? addGameDays(date, days) : "", pace: day.map((one, n) => (bars[n] >= 100 ? 0 : (one * YEAR) / MILLION)), works: worksOn(world, place, date), lacks: lacksOf(world, place, date), first: row?.first || {}, sea: row?.named?.sea || "" };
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
// (Round another star only where somebody of his is, or was at work: there are nearly two hundred of those.)
const placesOf = (world) => { const { worlds, colonies, fleets } = ageOf(world); return new Set([...Object.keys(START), ...Object.keys(worlds), ...colonies.map(({ place }) => place), ...fleets.filter(({ order }) => order?.do === "green").map(({ order }) => placeOf(world, order.to))]); };
const pacesOf = (world, date) => new Map([...placesOf(world)].filter(canGreen).map((place) => [place, plainPace(world, place, date)]).filter(([place, pace]) => pace.some((one, n) => one && barsOf(world, place)[n] < 100)));
const hurried = (age, kept) => { if (!kept) return []; const gift = giftIn(age, "green"); kept.now = gift > 1 ? new Map([...kept.paces].map(([place, pace]) => [place, quicker(pace, gift)])) : kept.paces; return kept.now; };
export const GREEN = Object.freeze({
  key: "worlds",
  // (How fast each is going is what the days after go by, and is looked at again at the end of every day on which something happens.)
  begin: (world, _player, from) => ({ paces: pacesOf(world, from) }),
  nextDay: (age, from, kept) => [...hurried(age, kept)].map(([place, pace]) => { const bars = age.worlds[place]?.bars || asFound(place), next = stageAfter(bars), days = next ? daysUntil(bars, pace, next.needs) : Infinity; return Number.isFinite(days) ? addGameDays(from, Math.max(1, days)) : ""; }).filter(Boolean).sort()[0] || "",
  onDay: (world, day, { from, kept }) => {
    const happened = [], days = diffGameDays(from, day); let next = world;
    for (const [place, pace] of kept?.now || kept?.paces || []) {
      const was = barsOf(next, place), bars = barsAfter(was, pace, days), passed = WORLD_STAGES.slice(AT[stageOfWorld(was).key] + 1, AT[stageOfWorld(bars).key] + 1);
      const rows = passed.map(({ key }) => ({ on: day, what: "world", id: place, stage: key, says: `${placeName(place)} ${SAYS[key]}` })), first = Object.fromEntries(passed.filter(({ key }) => FIRSTS.has(key)).map(({ key }) => [key, day]));
      next = withAge(next, (age) => ({ worlds: { ...age.worlds, [place]: { ...age.worlds[place], bars, ...(Object.keys(first).length ? { first: { ...age.worlds[place]?.first, ...first } } : {}) } }, ...(rows.length ? told(age, ...rows) : {}) }));
      happened.push(...rows);
    }
    if (kept) kept.paces = pacesOf(next, day);
    return { world: next, happened };
  },
  moved: (was, now) => Object.entries(now.worlds).filter(([place, row]) => row.named?.sea && row.named.sea !== was.worlds[place]?.named?.sea).map(([place, row]) => `The sea on ${placeSaid(place)} is called ${row.named.sea}`),
});
