/*! Open Historia — his legend: the great days up there, and what he makes of them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The second part of "People who matter in space" (HazePURPLEx said yes to the page, 2026-12-28). A great day is one of these, each once:
//
//   first    people of his on a place round the Sun for the first time (he himself, or a crew, a base or a colony), and "you": the first time he stood there himself, after others
//   star     the first ship at a star                          green, earth   a world turned green, or a second Earth
//   met      the first people not of the Earth he speaks with, and the first of the young peoples (others.js, young.js)
//   saved    a pirates' base taken                             lost           people of his gone their own way, or a world of his destroyed with people living on it
//
// Each stays for good, and he can always come back to it. For each he can put up one monument, where it happened, and have the day kept every year. Nothing is asked of him
// and nothing is lost by leaving one alone. What comes of it: those a monument is of are more loyal and better known; one of himself makes him better known, and whoever
// did it remembers that; a holiday, or a monument to those who live there, makes them like him better (factions.js). No AI call. Every number is a rule on the Rules &
// AI page (rules/numbers.js LEGEND). The same in one long skip and in many short ones. What is kept: legendKept.js. Pure.
import { normalizeCircle } from "../../circle.js";
import { ruleNumber } from "../../rules/numbers.js";
import { baseOn, clean, normalizeSpace } from "../atWork.js";
import { groundName, PLACES, placeSaid } from "../places.js";
import { payCredits } from "./credits.js";
import { coloniesOf } from "./standing.js";
import { fleetNamed } from "./fleets.js";
import { governorAt } from "./governed.js";
import { GREAT, greatDay, legendIn, legendOf, STONES, tidyDay } from "./legendKept.js";
import { everNamed, nameBy } from "./named.js";
import { feels, wordsFor, withKnownFor } from "./names.js";
import { homesOf } from "./news.js";
import { hasMet, othersOf, POWERS } from "./others.js";
import { peopleNamed } from "./peoples.js";
import { ageOf, withAge, withAgeOn } from "./record.js";
import { starNamed, starOf } from "./stars.js";
import { leftWith } from "./theirs.js";
import { diffGameDays, isGameDate } from "../../gameDates.js";

const starSaid = (key) => starNamed(key)?.name || "a star", capital = (text) => text.slice(0, 1).toUpperCase() + text.slice(1);

// --- The days ----------------------------------------------------------------------------------------------------------------------------------------
// The first day anybody of his was on each place round the Sun: Map of place to day.
const firstThere = (world, date) => {
  const { craft, bases } = normalizeSpace(world.hisSpace), first = new Map(), put = (place, on) => { if (PLACES[place] && place !== "orbit" && on && on <= date && !(first.get(place) <= on)) first.set(place, on); };
  for (const one of craft) if (one.kind !== "satellites" && one.people > 0) put(one.to, one.due);
  for (const one of bases) if (baseOn(one, one.since)?.people > 0) put(one.place, one.since);
  for (const one of ageOf(world).colonies) put(one.place, one.since);
  return first;
};
// The day he stood on one himself, by a date, or "": and what that day says. (`over`: he has only flown there so far.)
const stoodOn = (age, place, date) => { const on = age.stood[place] || ""; return on && on <= date ? on : ""; };
const REACHED = (place, stood) => (stood ? { says: `You stood on ${placeSaid(place)} yourself` } : { says: `You reached ${placeSaid(place)} yourself`, over: true });
// One he had only flown to and has stood on since is that day from now on; with something put up for it, or kept each year, it stays the day it was.
const standsNow = (age, date) => { const rows = legendIn(age), now = (one) => (one.over && !one.stone && !one.yearly ? stoodOn(age, one.place, date) : ""); return rows.some(now) ? rows.map((one) => { const on = now(one); if (!on) return one; const { over: _over, ...rest } = one; return { ...rest, on, ...REACHED(one.place, on) }; }) : rows; };
const leader = (world, fleet) => (fleet && fleetNamed(world, fleet)?.lead) || "";
// Every great day there has been by a date, those that are kept already left out: rows as legendKept.js has them.
const greatNew = (world, date) => {
  const age = ageOf(world), had = new Set(legendIn(age).map(({ id }) => id)), all = [], add = (row) => { if (!had.has(row.id) && isGameDate(row.on) && row.on <= date) { had.add(row.id); all.push(tidyDay(row)); } };
  const been = age.been || {}, firsts = firstThere(world, date), on = (place) => stoodOn(age, place, date);
  for (const place of new Set([...firsts.keys(), ...Object.keys(been).filter((key) => PLACES[key] && key !== "orbit")])) {
    const his = been[place] <= date ? been[place] : "", theirs = firsts.get(place) || "", mine = Boolean(his) && (!theirs || his <= theirs);
    add({ id: `first:${place}`, on: mine ? his : theirs, what: "first", place, mine, says: mine ? `You were the first of all on ${placeSaid(place)}` : `The first people of yours stood on ${placeSaid(place)}` });
    if (his && !greatDay(world, `first:${place}`)?.mine && !mine) add({ id: `you:${place}`, on: on(place) || his, what: "you", place, ...REACHED(place, on(place)) });
  }
  // (Who led the ships, or governed the world, is known while the day is still told of.)
  const row = (what, id, on) => age.told.find((one) => one.what === what && one.id === id && one.on === on), seen = Object.entries(age.stars).filter(([key, one]) => key !== "sun" && one?.seen).map(([key, { seen: on }]) => [key, on]).sort((a, b) => (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : a[0] < b[0] ? -1 : 1));
  const begun = legendIn(age).some(({ what }) => what === "star");
  seen.forEach(([key, on], n) => { const said = had.has(`star:${key}`) ? null : row("star", key, on); add({ id: `star:${key}`, on, what: "star", place: key, mine: !n && !begun, says: said ? said.says.split(":")[0] : `The first ship of yours came to ${starSaid(key)}`, who: [leader(world, said?.fleet) || said?.who].filter(Boolean) }); });
  for (const [place, one] of Object.entries(age.worlds)) for (const what of ["green", "earth"]) if (one?.first?.[what]) { const id = `${what}:${place}`; if (!had.has(id)) add({ id, on: one.first[what], what, place, says: `${capital(placeSaid(place))} ${what === "green" ? "turned green" : "became a second Earth"}`, who: [row("world", place, one.first[what]) ? governorAt(world, place)?.run : ""].filter((run) => run && run !== "robots") }); }
  // (Whoever stands for him where they first spoke did it: the governor there, or whoever led the first ship.)
  const met = othersOf(world).filter(({ id }) => hasMet(world, id, date)), young = met.filter(({ kind }) => kind === "young").sort((a, b) => (a.met < b.met ? -1 : a.met > b.met ? 1 : 0))[0], people = young && peopleNamed(young.id);
  for (const { id, met: on } of met) if (POWERS[id]) { const them = POWERS[id].name.replace(/^The /, "the "), home = homesOf(world, date).find(({ name }) => name === age.signs.visit?.name), run = home && governorAt(world, home.place)?.run; add({ id: `met:${id}`, on, what: "met", home: them, place: home?.place || "", says: `You first spoke with ${them}`, who: run && run !== "robots" ? [run] : [] }); }
  if (people) add({ id: "met:young", on: young.met, what: "met", home: `the ${people.name}`, place: people.world, says: `You found the ${people.name}, the first of the young peoples`, who: [leader(world, row("star", people.star, young.met)?.fleet)].filter(Boolean) });
  for (const one of age.told) {
    if (one.what === "pirates" && one.fleet) add({ id: `saved:${one.id}:${one.on}`, on: one.on, what: "saved", place: one.id, says: one.says.slice(0, one.says.lastIndexOf(", and ")), who: [leader(world, one.fleet)].filter(Boolean) });
    if (one.what === "gone" && one.homes) add({ id: `lost:${one.id}:${one.on}`, on: one.on, what: "lost", place: one.id, home: capital(placeSaid(one.id)), says: `${capital(placeSaid(one.id))} is no more` });
    if (one.what === "left") add({ id: `lost:${one.id}:${one.on}`, on: one.on, what: "lost", home: one.says.split(" have gone")[0], says: one.says.split(",")[0] });
  }
  return all;
};

// --- Where a monument can stand, and who it can be of ----------------------------------------------------------------------------------------------------
const homesNow = (world, date) => homesOf(world, date).filter((one) => one.place !== "orbit" && !leftWith(world, one.id)).sort((a, b) => b.people - a.people || (a.id < b.id ? -1 : 1));
const THREE = 3;
/** Where it can stand: the three largest of those who live where it happened, or the three largest of all where nobody does. */
export const spotsFor = (world, one, date) => { const all = homesNow(world, date), near = all.filter(({ place }) => (["star", "saved"].includes(one.what) ? starOf(place) === one.place : one.what === "met" ? starOf(place) === starOf(one.place) : place === one.place)); return (near.length ? near : all).slice(0, THREE); };
/** Where it stands or is kept, by name, "" where that is no more. (A base that has become a colony since goes on as that.) */
export const homeNamed = (world, id, date) => { const base = normalizeSpace(world.hisSpace).bases.find((one) => one.id === id), key = base?.colony || id; return coloniesOf(world, date).find((one) => one.id === key)?.name || (base && !base.closed ? base.name : ""); };
const personOf = (world, id) => everNamed(world).find((one) => one.id === id) || normalizeCircle(world.circle).people.find((one) => one.id === id) || null;
/** Whoever did it, by name: [{ id, name, words }]; `words` null for one the game has no words for. */
export const didIt = (world, one) => one.who.map((id) => personOf(world, id)).filter(Boolean).map((each) => ({ id: each.id, name: each.name, words: each.who ? wordsFor(each) : null, still: Boolean(nameBy(world, each.id)) }));
export const nameOf = (world, of) => personOf(world, of)?.name || "";
/** Who it can be of, and what comes of each: [{ of, name, does }]. */
export const choicesFor = (world, one) => {
  const did = didIt(world, one), forgot = ruleNumber(world, "l-forgot"), first = did.find(({ still }) => still);
  return [
    ...did.map(({ id, name, still }) => ({ of: id, name, does: still ? `Renown +${ruleNumber(world, "l-renown")}, loyalty +${ruleNumber(world, "l-loyal")}` : "For what they did" })),
    { of: "you", name: "You", does: `Your renown +${ruleNumber(world, "l-you")}${first && forgot ? `. ${first.name} remembers who did the work: loyalty −${forgot}` : ""}` },
    { of: "people", name: one.what === "lost" ? "Those who lived there" : "The people who live there", does: `They like you ${ruleNumber(world, "l-people")} points better for ${ruleNumber(world, "l-years")} years` },
  ];
};
export const stonePrice = (world) => ruleNumber(world, "l-stone") * 1e6;
const STONE_NAME = Object.fromEntries(STONES.map(({ key, name }) => [key, name]));
/** "A statue of Mei Tanaka", "A garden for you", "An arch for those who lived there". */
export const stoneSaid = (world, one) => { const { kind, of } = one.stone, who = of === "you" ? "you" : of === "people" ? (one.what === "lost" ? "those who lived there" : "the people who live there") : nameOf(world, of) || "somebody"; return `${kind === "arch" ? "An" : "A"} ${STONE_NAME[kind].toLowerCase()} ${kind === "statue" ? "of" : "for"} ${who}`; };

// --- What he does with one ---------------------------------------------------------------------------------------------------------------------------------
const change = (world, id, to, date) => withAgeOn(world, date, (age) => ({ legend: legendIn(age).map((one) => tidyDay(one.id === id ? { ...one, ...to } : one)) }));
/** Puts up the monument of a day. { world } or { world, problem }. */
export const withStone = (world, player, id, { kind = "statue", of = "you", at = "" } = {}, when) => {
  const { date } = when, one = greatDay(world, id), spots = one ? spotsFor(world, one, date) : [], spot = at ? spots.find((each) => each.id === at) : spots[0], who = one && choicesFor(world, one).find((each) => each.of === of);
  if (!one || one.stone) return { world, problem: "Something stands for that day already." };
  if (!spot) return { world, problem: "Nobody of yours lives anywhere it could stand. Build a base first." }; if (!STONE_NAME[kind] || !who) return { world, problem: "Choose one of these." };
  const price = stonePrice(world), paid = price ? payCredits(world, player, price, `${capital(stoneSaid(world, { ...one, stone: { kind, of } }))}, at ${spot.name}`, date) : { world }; if (paid.problem) return { world, problem: paid.problem };
  let next = change(paid.world, id, { stone: { kind, of, at: spot.id, on: date } }, date);
  if (nameBy(next, of)) next = withKnownFor(feels(next, of, "stone", ruleNumber(world, "l-loyal"), date), of, { on: date, key: `stone:${id}`, says: `Has ${kind === "arch" ? "an" : "a"} ${STONE_NAME[kind].toLowerCase()} at ${spot.name}`, by: ruleNumber(world, "l-renown") }, date);
  else if (of === "you") { const first = didIt(world, one).find(({ still }) => still), by = ruleNumber(world, "l-forgot"); if (first && by) next = feels(next, first.id, "forgot", -by, date); }
  return { world: next };
};
/** Names it, and has it kept every year: at one colony of his, or (`at` "") at all of them. `name` "" ends it. { world } or { world, problem }. */
export const withHoliday = (world, id, { name = "", at = "" } = {}, when) => {
  const one = greatDay(world, id), called = clean(name, 40); if (!one) return { world, problem: "That day is not there any more." };
  if (!called) return { world: change(world, id, { name: "", yearly: null }, when.date) };
  if (!homesNow(world, when.date).some((each) => !at || each.id === at)) return { world, problem: "Nobody of yours lives anywhere it could be kept." };
  return { world: change(world, id, { name: called, yearly: { at, since: when.date } }, when.date) };
};
/** Leaves a day as it is: it waits for him no longer, and he can still come back to it. */
export const withLeftAlone = (world, id, when) => ({ world: change(world, id, { quiet: true }, when.date) });
/** Three names a holiday could have. */
export const holidayNames = (world, one) => {
  const did = didIt(world, one)[0]?.name.split(" ").at(-1), where = ["star", "saved"].includes(one.what) ? starSaid(one.place).replace(/.s star$/i, "") : one.place ? groundName(one.place).replace(/^the /, "") : "";
  return [did ? `${did} Day` : "", ...{ first: ["Landing Day", `${where} Day`, "First Step Day"], you: [`${where} Day`, "Visit Day", "Footprint Day"], star: [`${where} Day`, "New Star Day", "Arrival Day"], met: ["First Word Day", "Neighbours' Day", "Hello Day"], green: ["First Leaf Day", `${where} Day`, "Garden Day"], earth: ["Open Door Day", `${where} Day`, "Blue Sky Day"], saved: ["Safe Road Day", "Harbour Day", `${where} Day`], lost: ["Remembrance Day", "The Quiet Day", "Lantern Day"] }[one.what]].filter(Boolean).slice(0, THREE);
};

// --- In the news of a month (news.js) ----------------------------------------------------------------------------------------------------------------------
const yearly = (on, year) => `${String(year).padStart(4, "0")}-${on.slice(-5) === "02-29" && new Date(Date.UTC(year, 1, 29)).getUTCMonth() !== 1 ? "02-28" : on.slice(-5)}`;
// The last time a day was kept by a date, and how many times it has been: { on, times }.
const lastKept = (one, date) => { const year = Number(date.slice(0, 4)), on = yearly(one.on, year) <= date ? yearly(one.on, year) : yearly(one.on, year - 1), first = yearly(one.on, Number(one.yearly.since.slice(0, 4))), from = Number(one.yearly.since.slice(0, 4)) + (first > one.yearly.since ? 0 : 1); return { on, times: Number(on.slice(0, 4)) - from + 1 }; };
const MONTH = 31, TENTH = 10;
/** What the people of his talk of this month out of his legend: { home, key, says } or null. A monument once, in the month after it was put up; a holiday the first time it is kept, and every tenth. */
export const legendNews = (world, homes, day) => {
  const within = (on) => { const gone = diffGameDays(on, day); return gone >= 0 && gone < MONTH; }, at = (id) => homes.find((one) => one.id === id || one.id === normalizeSpace(world.hisSpace).bases.find((base) => base.id === id)?.colony), had = new Set(ageOf(world).told.filter(({ what }) => what === "life").map(({ news }) => news));
  for (const one of legendOf(world)) {
    const home = one.stone && within(one.stone.on) ? at(one.stone.at) : null; if (home && !had.has(`stone:${one.id}`)) return { home, key: `stone:${one.id}`, says: `Half of ${home.name} came to see what stands there now: ${stoneSaid(world, one).replace(/^A/, "a").replace("the people who live there", "them all")}` };
    if (!one.yearly) continue; const { on, times } = lastKept(one, day), key = `day:${one.id}:${times}`, where = one.yearly.at ? at(one.yearly.at) : spotsFor(world, one, day)[0] || homes[0]; if (!where || times < 1 || !within(on) || (times > 1 && times % TENTH) || had.has(key)) continue;
    return { home: where, key, says: times === 1 ? `${where.name} kept ${one.name} for the first time, and the whole place had the day off` : `${where.name} kept ${one.name} for the ${times}th time, and the children know the story by heart` };
  }
  return null;
};

// --- The part (parts.js) ------------------------------------------------------------------------------------------------------------------------------------
export const LEGEND = Object.freeze({
  key: "legend",
  // (A great day comes about on a day another part has, or is found on a skip's last one with the day it was on.)
  onDay: (world, day) => { const more = greatNew(world, day), age = ageOf(world), rows = standsNow(age, day); return { world: more.length || rows !== legendIn(age) ? withAge(world, () => ({ legend: [...rows.map(tidyDay), ...more] })) : world, happened: [] }; },
  moved: (was, now) => {
    const had = new Map(legendIn(was).map((one) => [one.id, one])), said = [];
    for (const one of legendIn(now)) { const old = had.get(one.id); if (!old) continue; if (one.stone && !old.stone) said.push(`${one.says}: ${one.stone.kind === "arch" ? "an" : "a"} ${STONE_NAME[one.stone.kind].toLowerCase()} for it`); if (one.yearly && !old.yearly) said.push(`${one.name}, kept every year`); if (!one.yearly && old.yearly) said.push(`${old.name}: no longer kept`); if (one.quiet && !old.quiet) said.push(`${one.says}: left as it is`); }
    return said;
  },
});
export { GREAT };
