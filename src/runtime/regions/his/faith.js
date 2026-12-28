/*! Open Historia — those who follow him, place by place © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "perhaps secret stuff like spread of cult" (HazePURPLEx, 2026-12-23 02:29, and yes at 02:31: docs/integration/regions/plan.md,
// "What only he sees"). The number behind a cult of his (household.js), by province. It never starts by itself: he starts it,
// in a place. On the 1st of each month it grows there, faster where people are on the losing side of a vote and slower as it gets
// big, and past a few thousand it seeds the provinces next to it. No chance in it, so one long skip comes to the same as four.
//
// Saved on the cult: `followers` { began, starts: [{ place, date }], by: { "<province id>": number } }. A start is a place in his
// words until the day's loop, which knows the map, finds its province. EVERY NUMBER IS A FIRST GUESS. Pure.
import { compareGameDates, isGameDate } from "../../gameDates.js";
import { religionsOf } from "../../religions/kept.js";

export const FOLLOWING_BEGINS = 500;
const CARRIES_FROM = 4000;   // how many before it spreads next door
const CARRIES = 0.02;        // of those here, how many next door in a month, shared out
const MOST = 0.25;           // of a province's people, at the most
const STARTS_MOST = 12;
const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLowerCase();

export const normalizeFollowers = (raw) => {
  if (!raw || typeof raw !== "object" || !isGameDate(raw.began)) return null;
  const by = Object.fromEntries(Object.entries(raw.by && typeof raw.by === "object" ? raw.by : {}).flatMap(([id, n]) => (clean(id) && Number(n) > 0 ? [[clean(id), Math.round(Number(n))]] : [])));
  const starts = list(raw.starts).filter((one) => clean(one?.place) && isGameDate(one?.date)).slice(-STARTS_MOST).map((one) => ({ place: clean(one.place), date: one.date }));
  return { began: raw.began, ...(starts.length ? { starts } : {}), by };
};
// He sets it spreading, or in one more place (household.js, a cult's `place`).
export const withStart = (followers, { place, date }) => {
  const kept = normalizeFollowers(followers) || { began: date, by: {} };
  return { ...kept, starts: [...list(kept.starts).filter((one) => fold(one.place) !== fold(place)), { place: clean(place), date }] };
};
// Every cult of his that is spreading, and every religion that was one (religions.js withCultGrown): [{ cult, secret, followers }].
const cultsSpreading = (world) => list(world?.household?.cults).flatMap((cult) => { const followers = normalizeFollowers(cult?.followers); return followers ? [{ cult: cult.name, secret: cult.secret === true, followers }] : []; });
export const followingsOf = (world) => [...cultsSpreading(world), ...religionsOf(world).founded.filter((one) => one.cult).map((one) => ({ cult: one.name, secret: false, followers: { began: one.began, by: one.by } }))];
export const followersOf = (followers) => Object.values(followers?.by || {}).reduce((sum, n) => sum + n, 0);
// How many follow him in each province, whichever of them they belong to.
export const followersBy = (world) => followingsOf(world).reduce((all, { followers }) => { for (const [id, n] of Object.entries(followers.by)) all[id] = (all[id] || 0) + n; return all; }, {});

// What part of itself a cult of `n` in a place gains in a month: `part` while it is small, and less the bigger it is.
export const cultPace = (n, lean = 0, part = 0.3) => (part + Math.max(0, lean) / 40) / (1 + n / 15000);
// A place's month. `lean`: how far it was on the losing side of the last vote that counted there, in points, 0 with none.
const grown = (n, { people = 0, lean = 0 }) => {
  const rate = 1 + cultPace(n, lean);
  return Math.min(people > 0 ? people * MOST : Infinity, n * rate);
};
// One cult's day. `provinces`: a Map of id to { people, lean, near: [ids] }; `find(place)` a province's id by a place's name.
const cultDay = (followers, date, { provinces, find }) => {
  let now = followers;
  const due = list(now.starts).filter((one) => compareGameDates(one.date, date) <= 0);
  if (due.length) {
    const by = { ...now.by };
    // (One the map can't find stays, and is looked for again.)
    const lost = due.filter((one) => { const id = find?.(one.place) || ""; if (id) by[id] = Math.max(FOLLOWING_BEGINS, by[id] || 0); return !id; });
    const { starts: _done, ...rest } = now, starts = [...lost, ...list(now.starts).filter((one) => !due.includes(one))];
    if (lost.length < due.length) now = { ...rest, ...(starts.length ? { starts } : {}), by };
  }
  if (!date.endsWith("-01") || compareGameDates(date, now.began) <= 0 || !Object.keys(now.by).length) return now;
  const next = {};
  const add = (id, n) => { next[id] = (next[id] || 0) + n; };
  for (const [id, n] of Object.entries(now.by)) {
    const here = provinces?.get?.(id), near = list(here?.near).filter((one) => provinces.has(one));
    add(id, grown(n, here || {}));
    if (n > CARRIES_FROM) for (const one of near) add(one, (n * CARRIES) / near.length);
  }
  return { ...now, by: Object.fromEntries(Object.keys(next).sort().map((id) => [id, Math.round(Math.min(next[id], (provinces?.get?.(id)?.people || Infinity) * MOST))])) };
};
// The day for all of them, for the shared loop (countryDays.js). The same world back where nothing moved.
export const faithDay = (world, date, map) => {
  if (!isGameDate(date) || !cultsSpreading(world).length) return world;
  let moved = false;
  const cults = world.household.cults.map((cult) => {
    const was = normalizeFollowers(cult.followers), now = was && cultDay(was, date, map || {});
    if (!was || now === was) return cult;
    moved = true;
    return { ...cult, followers: now };
  });
  return moved ? { ...world, household: { ...world.household, cults } } : world;
};

// What it is there, by its share of the people.
export const FAITH_WORDS = Object.freeze([[0.002, "A few front rooms"], [0.01, "A hall in every town"], [0.05, "They fill the streets"], [Infinity, "They swing a vote"]]);
export const faithWord = (n, people) => (n > 0 && people > 0 ? FAITH_WORDS.find(([most]) => n / people < most)[1] : "");
