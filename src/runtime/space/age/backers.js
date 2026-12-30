/*! Open Historia — the countries that back him in space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Where ministers take his calls (a grip of BACKER_DIALS.grip, grip.js) he can ask a country to back him, and choose what it sends (backing.js SENDS).
// It says yes: he asks nobody who wouldn't. If he loses his say there it stops, he keeps all it has sent, and it begins again by itself the day he has it
// back. His say is read once as a skip begins, so it is a rule he can see before he presses. A country may still ask him for things of its own
// (programmes.js); neither goes by the other. Nothing here is told to the AI. Pure.
import { addGameDays } from "../../gameDates.js";
import { gripOf, gripsWorth } from "../../grip.js";
import { provincesOf } from "../../regions/provinces.js";
import { withThe } from "../../withThe.js";
import { readingWorld } from "../../worldLookups.js";
import { backsOf, SENDS } from "./backing.js";
import { BACKER_DIALS as DIALS } from "./dials.js";
import { PROGRAMME_COUNTRIES, withBacks } from "./programmes.js";
import { ageOf, told, withAge } from "./record.js";

const same = (a, b) => String(a ?? "").trim().toLowerCase() === String(b ?? "").trim().toLowerCase();
const gone = (world, country) => same(world?.polityOverrides?.[country]?.status, "dissolved");
const says = (country) => withThe(country).replace(/^the /, "The ");
export const BACKS_AT = DIALS.grip;
export const backerOf = (world, country) => backsOf(world).find((one) => same(one.country, country)) || null;
export const sayIn = (world, country, { date = "", player = "" } = {}) => (gone(world, country) ? 0 : gripOf(world, country, { date, player }).value);
// How a country stands with him: { back: its record or null, say: his grip there, may: whether it backs him if he asks }.
export const backingOf = (world, country, when) => { const say = sayIn(world, country, when); return { back: backerOf(world, country), say, may: say >= DIALS.grip }; };
// Every country there is: those on the map, and where the game has no map he can look at, those with a programme of their own and his home.
const landsNow = (world) => { const all = [...new Set(provincesOf(world).map((one) => one.country))]; return all.length ? all : [...new Set([world?.person?.home, ...PROGRAMME_COUNTRIES.filter((name) => name !== "Soviet Union")])].filter(Boolean); };
// All that back him or would, and those he is nearest to: [{ country, say, back, may }], the most of a say first.
// (In one reading of the world: asked country by country, who is who was worked out again for each, and the map waited for it at every change.)
export const backersAmong = (world, when, countries = landsNow(world)) => readingWorld(world, () => {
  const back = backsOf(world), names = new Set([...gripsWorth(world, countries, when), ...back.map((one) => one.country)]);
  return [...names].map((country) => ({ country, ...backingOf(world, country, when) })).filter((one) => one.back || one.say > 0).sort((a, b) => b.say - a.say || a.country.localeCompare(b.country));
});

// He asks one, or has one that backs him send something else.
export const withBacker = (world, player, country, sends, when) => {
  if (!SENDS[sends]) return { world, problem: "Choose what it sends." };
  const { back, say, may } = backingOf(world, country, { date: when.date, player });
  if (!country || (!may && !back)) return { world, problem: `They back you once your grip there is ${DIALS.grip}. It is ${say}.` };
  return { world: withBacks(world, (backs) => (back ? backs.map((one) => (same(one.country, country) ? { ...one, sends } : one)) : [...backs, { country, sends, since: when.date }])) };
};
// He wants no more of it. What it has sent stays.
export const withoutBacker = (world, country) => ({ world: withBacks(world, (backs) => backs.filter((one) => !same(one.country, country))) });

// --- The part (parts.js) -----------------------------------------------------------------------------------------------------------------------------
// The first whose sending goes against his say there: { one, holds }.
const turning = (backs, kept) => backs.map((one) => ({ one, holds: kept.get(one.country) ?? !one.off })).filter(({ one, holds }) => holds === Boolean(one.off));
const backsIn = (age) => backsOf({ hisSpace: { age } });
export const backersPart = {
  key: "backers",
  begin: (world, player, from) => new Map(backsOf(world).map(({ country }) => [country, sayIn(world, country, { date: from, player }) >= DIALS.grip])),
  nextDay: (age, from, kept) => (age.countries?.backs && turning(backsIn(age), kept).length ? addGameDays(from, 1) : ""),
  onDay: (world, day, { kept }) => {
    const turned = turning(backsIn(ageOf(world)), kept); if (!turned.length) return { world, happened: [] };
    const now = new Map(turned.map(({ one, holds }) => [one.country, holds])), happened = turned.map(({ one, holds }) => ({ on: day, what: "country", id: one.country, says: holds ? `${says(one.country)} backs you in space again` : `${says(one.country)} no longer backs you in space: you have lost your say there` }));
    const next = withBacks(world, (backs) => backs.map(({ off, ...one }) => (now.has(one.country) ? (now.get(one.country) ? one : { ...one, off: day }) : { ...one, ...(off ? { off } : {}) })));
    return { world: withAge(next, (age) => told(age, ...happened)), happened };
  },
  moved: (was, now) => {
    const before = backsIn(was), after = backsIn(now), find = (all, country) => all.find((one) => one.country === country);
    return [...after.flatMap((one) => { const had = find(before, one.country); return !had ? [`${says(one.country)} backs you: it ${SENDS[one.sends].sent}`] : had.sends !== one.sends ? [`${says(one.country)} ${SENDS[one.sends].sent} now`] : Boolean(had.off) !== Boolean(one.off) ? [one.off ? `${says(one.country)} no longer backs you` : `${says(one.country)} backs you again`] : []; }),
      ...before.filter((one) => !find(after, one.country)).map((one) => `${says(one.country)} no longer backs you`)];
  },
};
