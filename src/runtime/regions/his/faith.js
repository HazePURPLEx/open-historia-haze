/*! Open Historia — those who follow him, place by place © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "perhaps secret stuff like spread of cult" (HazePURPLEx, 2026-12-23 02:29, and yes at 02:31: docs/integration/regions/plan.md,
// "What only he sees"). The number behind a cult of his (household.cults), by province. It never starts by itself: he starts it,
// in a place. On the 1st of each month it grows there, faster where people are on the losing side of a vote and slower as it gets
// big, and past a few thousand it seeds the provinces next to it. No chance in it, so one long skip comes to the same as four.
//
// Saved: world.following { cult, began, secret, by: { "<province id>": number } }. EVERY NUMBER IS A FIRST GUESS. Pure.
import { compareGameDates, isGameDate } from "../../gameDates.js";

export const FOLLOWING_BEGINS = 500;
const CARRIES_FROM = 4000;   // how many before it spreads next door
const CARRIES = 0.02;        // of those here, how many next door in a month, shared out
const MOST = 0.25;           // of a province's people, at the most
const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLowerCase();

export const normalizeFollowing = (raw) => {
  const by = Object.fromEntries(Object.entries(raw?.by && typeof raw.by === "object" ? raw.by : {}).flatMap(([id, n]) => (clean(id) && Number(n) > 0 ? [[clean(id), Math.round(Number(n))]] : [])));
  return clean(raw?.cult) && isGameDate(raw?.began) ? { cult: clean(raw.cult), began: raw.began, secret: raw.secret !== false, by } : null;
};
// (Gone with the cult it belongs to.)
export const followingOf = (world) => {
  const kept = normalizeFollowing(world?.following);
  return kept && list(world?.household?.cults).some((cult) => fold(cult?.name) === fold(kept.cult)) ? kept : null;
};
export const followersOf = (following) => Object.values(following?.by || {}).reduce((sum, n) => sum + n, 0);

// He starts it, or starts it in one more place. Only of a cult that is his already.
export const withFollowingBegun = (world, { cult, place, date, secret = true }) => {
  const his = list(world?.household?.cults).find((one) => fold(one?.name) === fold(cult));
  if (!his || !clean(place) || !isGameDate(date)) return world;
  const kept = followingOf(world);
  const now = kept && fold(kept.cult) === fold(his.name) ? kept : { cult: his.name, began: date, secret, by: {} };
  return { ...world, following: { ...now, by: { ...now.by, [place]: Math.max(FOLLOWING_BEGINS, now.by[place] || 0) } } };
};

// A place's month. `lean`: how far it was on the losing side of the last vote that counted there, in points, 0 with none.
const grown = (n, { people = 0, lean = 0 }) => {
  const rate = 1 + (0.3 + Math.max(0, lean) / 40) / (1 + n / 15000);
  return Math.min(people > 0 ? people * MOST : Infinity, n * rate);
};
// The day, for the shared loop (countryDays.js): `provinces` a Map of id to { people, lean, near: [ids] }.
export const followingDay = (following, date, provinces) => {
  if (!following || !isGameDate(date) || !date.endsWith("-01") || compareGameDates(date, following.began) <= 0) return following;
  const next = {};
  const add = (id, n) => { next[id] = (next[id] || 0) + n; };
  for (const [id, n] of Object.entries(following.by)) {
    const here = provinces?.get?.(id);
    add(id, grown(n, here || {}));
    const near = list(here?.near).filter((one) => provinces.has(one));
    if (n > CARRIES_FROM) for (const one of near) add(one, (n * CARRIES) / near.length);
  }
  return { ...following, by: Object.fromEntries(Object.keys(next).sort().map((id) => [id, Math.round(Math.min(next[id], (provinces?.get?.(id)?.people || Infinity) * MOST))])) };
};

// What it is there, by its share of the people.
export const FAITH_WORDS = Object.freeze([[0.002, "A few front rooms"], [0.01, "A hall in every town"], [0.05, "They fill the streets"], [Infinity, "They swing a vote"]]);
export const faithWord = (n, people) => (n > 0 && people > 0 ? FAITH_WORDS.find(([most]) => n / people < most)[1] : "");
