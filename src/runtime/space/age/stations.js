/*! Open Historia — stations: who has one where, what can be done there, who is let in, and building one © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Yes, build it as shown" (jj, 28 December 2026). One list for everybody's, the player's and anybody else's: who owns one is a field.
//
//   age.stations  [{ id, name, size, owner, place, since, begun, parts: [{ kind, since }], people, free }]
//      size     a key of SIZES            owner   a party (parties.js): "you", "other:…", "faction:…", "country:…"
//      place    the world it goes round: "earth", or a key of places.js or stars.js
//      begun    the day it was ordered     since   the day it opens. One that a scenario brings has no `begun`: it is as full as its `people` say
//      look     how it looks from outside, where it isn't one of ours: a key of LOOKS in Game/Space/stations/look.js
//      parts    what can be done there (DOES), each from a day on     free    it takes anybody, whatever its owner thinks of them
//
// The smallest round the Earth is the station the game had before (a base with `place: "orbit"`, program.js), and stays one: stationBy and stationsOn give it as well,
// so that nobody has to ask twice. What it costs and brings is program.js's. The prices, times and earnings of the others are his to change (rules/numbers.js STATION_NUMBERS).
// Nothing here knows any station by name: a scenario brings them, or somebody builds them. Nothing is told to the AI. Pure.
import { spacePower } from "../../powerSpace.js";
import { devModeOn } from "../../devMode.js";
import { addGameDays } from "../../gameDates.js";
import { ruleHolds, ruleNumber } from "../../rules/numbers.js";
import { baseOn, clean, normalizeSpace } from "../atWork.js";
import { placeAt, placeSaid, PLACES } from "../places.js";
import { priceOf, siteOf, waysTo } from "../program.js";
import { payCredits, spaceHolds } from "./credits.js";
import { payBuilders } from "../../links/firmsBuild.js";
import { isGone } from "./gone.js";
import { knows } from "./knows.js";
import { priceFor } from "./law.js";
import { isYou, partyOf, partyThinks, YOU } from "./parties.js";
import { ageOf, newAgeId, told, withAge, withAgeOn } from "./record.js";
import { roadOn } from "./roads.js";
import { standing, stageOf, colonyBy } from "./standing.js";
import { anybodyAt } from "./there.js";

/** All that can be done at a place, in the order it is shown. */
export const DOES = Object.freeze(["dock", "mend", "jobs", "crew", "market", "black", "bar", "yard", "bed"]);
const SMALL = Object.freeze(["dock", "mend", "jobs", "crew", "market"]);
// `people`: how many there is room for; `across`: metres; `walk`: there is a street to walk along (Game/Space/stations).
export const SIZES = Object.freeze({
  outpost: Object.freeze({ key: "outpost", name: "Outpost", people: 50, across: 100, tech: "Life Support", walk: false, does: SMALL }),
  wheel: Object.freeze({ key: "wheel", name: "Wheel", people: 2000, across: 270, tech: "Orbital Dock", walk: true, does: Object.freeze([...SMALL, "bar", "bed"]) }),
  twin: Object.freeze({ key: "twin", name: "Twin wheel", people: 20000, across: 540, tech: "Turning Cities", walk: true, does: Object.freeze([...SMALL, "bar", "yard", "bed"]) }),
});
/** What pirates live in (lairs.js). Nobody builds one, so it isn't among SIZES. */
export const LAIR = Object.freeze({ key: "lair", name: "Hollow asteroid", people: 600, across: 3000, walk: true, does: Object.freeze(["dock", "mend", "jobs", "market", "bar"]) });
export const sizeOf = (row) => (row?.size === LAIR.key ? LAIR : SIZES[row?.size] || SIZES.outpost);
const FIRST = 6;

// --- What there is -----------------------------------------------------------------------------------------------------------------------------------
const list = (value) => (Array.isArray(value) ? value : []), monthly = (date) => `${date.slice(0, -2)}01`, monthAfter = (date) => monthly(addGameDays(monthly(date), 32));
const asStation = (base, date) => ({ id: base.id, name: base.name, size: "outpost", owner: YOU, place: "earth", since: base.since, people: baseOn(base, date)?.people ?? base.people, base: true });
/** Every station that is open on a day, the player's first: rows as above. With `building`, those not open yet as well. `place`: only those round one world. */
export const stationsOn = (world, date, { place = "", building = false } = {}) => {
  const old = normalizeSpace(world?.hisSpace).bases.filter((one) => one.place === "orbit" && baseOn(one, date)).map((one) => asStation(one, date)), all = [...old, ...ageOf(world).stations.filter((one) => building || one.since <= date)];
  return all.filter((one) => !place || one.place === place).sort((a, b) => Number(isYou(b.owner)) - Number(isYou(a.owner)));
};
export const stationBy = (world, id, date = "9999-12-31") => stationsOn(world, date, { building: true }).find((one) => one.id === id) || null;

/** What can be done at a station, a colony or a base, by its id, on a day: some of DOES. */
export const doesAt = (world, id, date) => {
  const station = stationBy(world, id, date), pick = (has) => DOES.filter((one) => has.includes(one));
  if (station) return station.since > date ? [] : pick(station.parts?.length ? station.parts.filter((one) => !one.since || one.since <= date).map(({ kind }) => kind) : sizeOf(station).does);
  const colony = colonyBy(world, id);
  if (colony && colony.since <= date) {
    const built = new Set([...standing(colony, date).values()].map(({ what }) => what)), rings = stageOf(colony.people).rings, port = built.has("port"), yard = built.has("shipyard");
    return pick(["dock", "bed", ...(rings > 1 || yard ? ["mend"] : []), ...(colony.people >= 100 || port ? ["jobs", "crew", "market"] : []), ...(rings > 1 ? ["bar"] : []), ...(yard ? ["yard"] : [])]);
  }
  const base = normalizeSpace(world?.hisSpace).bases.find((one) => one.id === id); return base && baseOn(base, date) ? ["dock", "bed"] : [];
};

/** Whether nobody would know him: he wears the face of an identity of his, by a power for it. */
export const otherFace = (world) => Boolean(world?.character?.wearing && spacePower(world, "face"));
/** Whether the player is let in there: { in, why }, `why` one sentence for him to read. His own and free ones always do. Others don't while they have a price on his head (wanted.js); and whoever has no opinion of him yet does. So does anybody while he goes by one of his identities with a power for it (powerSpace.js). */
export const letsIn = (world, id, date, player = "") => {
  const one = stationBy(world, id, date); if (!one || isYou(one.owner) || one.free || otherFace(world)) return { in: true, why: "" };
  if (priceFor(world, one.owner, date)) return { in: false, why: `${partyOf(world, one.owner)?.name || "Its owner"} won't let you in while there is a price on your head.` };
  const thinks = partyThinks(world, one.owner, date, player), least = ruleNumber(world, "s-refuse"); if (!thinks || thinks.mood >= least) return { in: true, why: "" };
  return { in: false, why: `${partyOf(world, one.owner)?.name || "Its owner"} won't let you in. They think ${Math.round(thinks.mood)} of 100 of you, and it takes ${least}.` };
};

// --- Building one --------------------------------------------------------------------------------------------------------------------------------------
/** Whether he can build at a world: he, or anybody of his, has been there. */
export const reachedWorld = (world, place, date) => place === "earth" || devModeOn(world) || Boolean(ageOf(world).been[place]) || anybodyAt(world, place, date) || ageOf(world).stations.some((one) => isYou(one.owner) && one.place === place && one.since <= date);
const worldName = (place) => (place === "earth" ? "Earth" : place === "ceres" ? "Ceres" : (PLACES[place]?.name || placeAt(place)?.name || placeSaid(place)).replace(/^The /, ""));
/** "the Earth", "Mars". */
export const roundSaid = (place) => (place === "earth" ? "the Earth" : placeSaid(place));
/** The name one gets where he gives it none: "Mars Wheel", then "Mars Wheel 2". */
export const stationName = (world, size, place) => { const had = new Set([...ageOf(world).stations, ...normalizeSpace(world?.hisSpace).bases].map(({ name }) => clean(name).toLowerCase())), first = `${worldName(place)} ${SIZES[size].name}`; let name = first; for (let n = 2; had.has(name.toLowerCase()); n += 1) name = `${first} ${n}`; return name; };
/** What one costs, how long it takes, and what it brings a month once it is full: { price, opens, month, people, lacks (a technology), problem }. */
export const stationPlan = (world, size, place, date) => {
  const it = SIZES[size], free = devModeOn(world), lacks = !free && (size === "outpost" || ruleHolds(world, "s-needs")) && !knows(world, it.tech, date) ? it.tech : "";
  if (size !== "outpost") return { price: free ? 0 : ruleNumber(world, `s-${size}-price`) * 1e9, opens: free ? date : addGameDays(date, Math.round(ruleNumber(world, `s-${size}-months`) * 30.4375)), month: ruleNumber(world, `s-${size}-month`) * 1e6, people: it.people, lacks };
  // (The small one goes up in one piece, as it always did: what it costs and when it is there goes by the way to that world.)
  const way = place === "earth" ? waysTo(world, "orbit", date, { people: true })[0] : roadOn(world, "earth", place, date) || (PLACES[place] ? waysTo(world, place, date, { people: true })[0] : null);
  return { price: free ? 0 : priceOf.base(world, "orbit", FIRST, date) + (place === "earth" ? 0 : priceOf.part(world, "orbit", "homes", date) * 4), opens: way?.arrives || "", month: 0, people: it.people, lacks, ...(way ? {} : { problem: "Nothing you have can reach it." }) };
};
/** He orders one round a world. { world, id } or { world, problem }. */
export const withStation = (world, player, { size = "wheel", place = "earth", name = "" } = {}, when) => {
  const { date } = when, it = SIZES[size]; if (!it || (place !== "earth" && !placeAt(place))) return { world, problem: "That can't be built there." };
  if (isGone(world, place)) return { world, problem: "That world is gone. Only asteroids are left." };
  if (!reachedWorld(world, place, date)) return { world, problem: `Nobody of yours has been to ${roundSaid(place)} yet.` };
  const plan = stationPlan(world, size, place, date); if (plan.lacks) return { world, problem: `You need ${plan.lacks} first.` }; if (plan.problem) return { world, problem: plan.problem };
  if (size === "outpost" && !devModeOn(world) && !siteOf(world)) return { world, problem: "Choose where your rockets leave from first." };
  const called = clean(name, 40) || stationName(world, size, place), paid = payBuilders(world, player, plan.price, `${called}, a station round ${roundSaid(place)}`, date); if (paid.problem) return { world, problem: paid.problem };
  const id = newAgeId(world, "station"), row = { id, name: called, size, owner: YOU, place, begun: date, since: plan.opens, parts: it.does.map((kind) => ({ kind, since: plan.opens })), people: 0 };
  const next = withAgeOn(paid.world, date, ({ stations }) => ({ stations: [...stations, row] })); return { world: plan.opens <= date ? opened(next, date).world : next, id };
};
export const withStationNamed = (world, id, name, when) => { const said = clean(name, 40), one = ageOf(world).stations.find((row) => row.id === id && isYou(row.owner)); return !one || !said ? { world, problem: "It needs a name." } : { world: withAgeOn(world, when.date, ({ stations }) => ({ stations: stations.map((row) => (row.id === id ? { ...row, name: said } : row)) })) }; };

// --- Its days (parts.js) --------------------------------------------------------------------------------------------------------------------------------------
const his = (age) => list(age.stations).filter((one) => isYou(one.owner) && one.begun);
// How many live there on a day: they move in on the first of each month, as many each time, until it is full.
const livesOn = (world, one, date) => {
  const room = sizeOf(one).people, most = Math.max(1, ruleNumber(world, "s-fill")), from = one.size === "outpost" ? FIRST : 0, firsts = (Number(date.slice(0, -6)) - Number(one.since.slice(0, -6))) * 12 + Number(date.slice(-5, -3)) - Number(one.since.slice(-5, -3));
  return date < one.since ? 0 : Math.min(room, from + Math.floor(((room - from) * (firsts + 1)) / most));
};
const opened = (world, day) => {
  const happened = [], stations = ageOf(world).stations.map((one) => {
    if (!isYou(one.owner) || !one.begun || one.since > day) return one; const people = livesOn(world, one, day);
    if (!one.open) happened.push({ on: one.since, what: "station", id: one.id, place: one.place, says: `${one.name} is open, round ${roundSaid(one.place)}. You can dock there now` });
    return one.open && one.people === people ? one : { ...one, open: true, people };
  });
  return stations.every((one, n) => one === ageOf(world).stations[n]) ? { world, happened } : { world: withAge(world, (age) => ({ stations, ...(happened.length ? told(age, ...happened) : {}) })), happened };
};
/** What one of his brings a month as it stands: less while people still move in. */
export const monthOfStation = (world, one) => (one.size === "outpost" ? 0 : Math.round(ruleNumber(world, `s-${one.size}-month`) * 1e6 * (Math.min(sizeOf(one).people, one.people || 0) / sizeOf(one).people)));
/** All that is being built, open today (Dev mode). */
export const withStationsOpen = (world, date) => (his(ageOf(world)).some((one) => one.since > date) ? opened(withAge(world, ({ stations }) => ({ stations: stations.map((one) => (isYou(one.owner) && one.begun && one.since > date ? { ...one, since: date, parts: list(one.parts).map((part) => ({ ...part, since: date })) } : one)) })), date).world : world);
export const stationsPart = Object.freeze({
  key: "stations",
  nextDay: (age, from) => { const all = his(age); return [...all.filter((one) => !one.open).map((one) => (one.since > from ? one.since : addGameDays(from, 1))), ...(all.some((one) => one.open && one.people < sizeOf(one).people) ? [monthAfter(from)] : [])].sort()[0] || ""; },
  onDay: (world, day) => (his(ageOf(world)).length ? opened(world, day) : { world }),
  month: (world, date) => his(ageOf(world)).filter((one) => one.open && one.since <= date).map((one) => ({ key: one.id, name: one.name, amount: monthOfStation(world, one) })),
  moved: (was, now) => { const had = new Map(list(was.stations).map((one) => [one.id, one])), has = new Map(list(now.stations).map((one) => [one.id, one])); return was.stations === now.stations ? [] : [...[...has.values()].flatMap((one) => { const old = had.get(one.id); return !old ? [`${one.name}, a station round ${roundSaid(one.place)}`] : old.owner !== one.owner ? [`${one.name} has a new owner`] : old.name !== one.name ? [`${old.name} is called ${one.name} now`] : !old.open && one.open ? [`${one.name} is open`] : []; }), ...[...had.values()].filter((one) => !has.has(one.id)).map((one) => `${one.name} is gone`)]; },
});
/** Whether he could pay for one: null where the game keeps no fortune of his. */
export const affords = (world, player, price) => { const has = spaceHolds(world, player); return !Number.isFinite(has) || has === null || has >= price; };
