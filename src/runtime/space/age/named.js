/*! Open Historia — who matters in space, as it is kept © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// `age.names`: his admirals and governors who have a wish, loyalty and renown of their own (HazePURPLEx, 2026-12-28: "yes to all do them", and the page
// he said yes to the same day). How they come, what they ask and what they are known for is names.js; the shapes: /space-age/people/THE-PEOPLE.md.
//
//   id        "local:…", as whoever lives on a world has (locals.js)          name, born     who     "her" or "him": how they are drawn
//   from      where they come from, to read ("Osaka", "Ares")                  since          the day they began
//   good      what they do better as an admiral (OFFICER_SKILLS)               governs, keen  what they are good at as a governor, and whether they want to rise
//   wants     what they are after (names.js WANTS)
//   loyal     0 to 100       came   what it was when they began               why    [{ on, what, by }]: what he did that changed it
//   renown    0 to 100       first  the same of it                            deeds  [{ on, key, what, says, by }]: what they are known for
//   asked     the day they last asked for it                                  had    how many times he gave it
//   circle    their id among his People, once he has met them                 left   { on, how, fleet }: no longer with him ("retired", "home", "died" or "own": gone their own way)
//   wanted    what they were after before they came to want his job            stood  the day that was last settled (stands.js)
//   crew      of whoever works aboard a ship: { ship, job, skill, hurt, pay, likes, hates, … } (crewed.js); such a row has no `wants`, `good` or `governs`
//   second    the day he made them his second                                 away   { on, back, star }: on the way to a far star, and the day they are back
//
// What they do now is read off the fleets and the posts, and kept nowhere twice (jobOf). While somebody governs, their post has their loyalty (governed.js)
// and it is copied here on the first of each month. Only the record and what is read off it: it asks no file that asks it back. Pure.
import { isGameDate } from "../../gameDates.js";
import { ruleNumber } from "../../rules/numbers.js";
import { ageOf } from "./record.js";

const list = (value) => (Array.isArray(value) ? value : []), day = (value) => (isGameDate(value) ? value : ""), text = (value) => String(value ?? "");
const upTo100 = (value) => Math.max(0, Math.min(100, Number(value) || 0));
export const OFFICER_SKILLS = Object.freeze([
  { key: "speed", name: "Long roads", says: "gets everywhere {n}% sooner" },
  { key: "rescue", name: "Rescues", says: "help counts for {n}% more" },
  { key: "trade", name: "Trade", says: "trade brings {n}% more" },
  { key: "war", name: "War", says: "Cruisers count for {n}% more soldiers" },
  { key: "people", name: "Settlers", says: "Arks take {n}% more people" },
  { key: "thrift", name: "Saving", says: "crews and fuel cost {n}% less" },
].map(Object.freeze));

// --- As it is read --------------------------------------------------------------------------------------------------------------------------
const read = new WeakMap(), rows = new WeakMap(), NONE = Object.freeze([]);
const rowOf = (raw) => {
  if (read.has(raw)) return read.get(raw);
  const left = day(raw.left?.on) ? { on: raw.left.on, how: text(raw.left.how), fleet: text(raw.left.fleet) } : null;
  const made = {
    ...raw, name: text(raw.name), born: day(raw.born), who: raw.who === "her" ? "her" : "him", from: text(raw.from), good: OFFICER_SKILLS.some(({ key }) => key === raw.good) ? raw.good : OFFICER_SKILLS[0].key, governs: text(raw.governs), keen: Boolean(raw.keen), wants: text(raw.wants),
    loyal: upTo100(raw.loyal), came: upTo100(raw.came), why: list(raw.why).filter((one) => day(one?.on)), renown: upTo100(raw.renown), first: upTo100(raw.first), deeds: list(raw.deeds).filter((one) => day(one?.on)), asked: day(raw.asked), had: Math.max(0, Math.floor(Number(raw.had)) || 0), circle: text(raw.circle), left, stood: day(raw.stood), second: day(raw.second), wanted: text(raw.wanted), away: day(raw.away?.back) ? { ...raw.away } : null,
  };
  read.set(raw, made); return made;
};
/** Every row there is, those who have gone and a ship's crew among them. */
export const namesIn = (age) => { const raw = age?.names; if (!Array.isArray(raw) || !raw.length) return NONE; if (!rows.has(raw)) rows.set(raw, raw.filter((one) => one?.name && day(one.born)).map(rowOf)); return rows.get(raw); };
// (A ship's crew have a list of their own, crewed.js, and are no admirals or governors: they take none of their room, ask for nothing here and want nobody's job.)
const some = new WeakMap(), partOf = (all, crew) => { if (!all.length) return all; if (!some.has(all)) some.set(all, { crew: all.filter((one) => one.crew), rest: all.filter((one) => !one.crew) }); return some.get(all)[crew ? "crew" : "rest"]; };
/** The admirals and governors there ever were, those who have gone too. */
export const everNamed = (world) => partOf(namesIn(ageOf(world)), false);
/** All who were ever aboard a ship as its crew: rows with `crew`. */
export const everAboard = (world) => partOf(namesIn(ageOf(world)), true);
export const namesNow = (world) => everNamed(world).filter(({ left }) => !left);
export const nameBy = (world, id) => (id ? everNamed(world).find((one) => one.id === id && !one.left) || null : null);
// (A row keeps nothing that says nothing, and one of a ship's crew nothing of an admiral.)
const OFFICERS_ONLY = new Set(["good", "governs", "keen", "wants", "renown", "first", "deeds"]);
export const tidyName = (one) => Object.fromEntries(Object.entries(one).filter(([key, value]) => (!one.crew || !OFFICERS_ONLY.has(key)) && (["loyal", "came", "renown", "first"].includes(key) || (value !== "" && value !== null && value !== undefined && value !== false && value !== 0 && !(Array.isArray(value) && !value.length)))));

// --- What they do now -------------------------------------------------------------------------------------------------------------------------
/** { fleet } (his fleet they lead), { post } (governed.js) or {} . */
export const jobOf = (world, id) => {
  const { fleets, posts } = ageOf(world), fleet = fleets.find((one) => one.lead === id); if (fleet) return { fleet: fleet.id };
  const post = Object.keys(posts).find((key) => posts[key]?.run === id); return post ? { post } : {};
};
/** How many times as much of something a fleet makes with whoever leads it: 1 where they are good at something else. */
export const leadsBy = (world, fleet, skill) => { const one = fleet?.lead ? nameBy(world, fleet.lead) : null; return one?.good === skill ? 1 + ruleNumber(world, "p-good") / 100 : 1; };
