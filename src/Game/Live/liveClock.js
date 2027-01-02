/*! Open Historia — the clock of time that runs by itself © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// { speed, day, waits, why, news }: what whoever runs time (Game/AI/liveTime.js) tells the screen (LiveTime.jsx).
//   speed   one of DAY_MS, or "" while it stands still
//   day     the day it has come to, "" while the game's own date stands
//   waits   why it holds for a moment, "" when it doesn't
//   why     why it stopped by itself, till it goes on; `read`: it has been on the screen long enough, or he closed it (whoever asks why time stands still finds it here)
//   on      the day it stood still on, "" where it never set off: once the game's date is another (an Undo, a skip) its news is over
//   news    what these days brought, the newest first: [{ id, date, title }]
//   told    the same with their words ({ id, date, title, description }) till time stands still, whatever box he closes: for the map, as they are only in the save days later
// Its own small store, so that the page isn't drawn again for every day. Whoever wants the date and the hour asks Live/clock.js.
//
// How long a day lasts, in milliseconds, at each speed. "slow" is for whoever flies or walks: an hour of the day is a minute. "trip" is a flight to another
// world: as fast as its days can be worked out. "way" is one he steers himself (Space/fly/system): it stands but for what of its days tellWay says he has covered.
export const DAY_MS = Object.freeze({ slow: 24 * 60000, play: 1000, fast: 1000 / 30, trip: 2, way: Infinity });
const STILL = Object.freeze({ speed: "", day: "", on: "", waits: "", why: "", read: false, news: Object.freeze([]), told: Object.freeze([]) });
const NEWS_KEPT = 4, TOLD_KEPT = 24;
// Where in the day a game opens, or an evening left off: only for the light and for who is up and about, so it isn't saved.
const MORNING = 11 / 24;
const listeners = new Set();
let now = STILL, part = MORNING, since = 0, way = 0;
const put = (next) => { now = next; for (const listener of [...listeners]) listener(); };
export const liveNow = () => now;
export const liveSpeed = () => now.speed;
export const onLive = (take) => { listeners.add(take); return () => listeners.delete(take); };
export const tellLive = (part) => put({ ...now, ...part });
export const tellNews = (events) => { if (events.length) put({ ...now, news: [...events.map(({ id, date, title }) => ({ id, date, title })).reverse(), ...now.news].slice(0, NEWS_KEPT), told: [...now.told, ...events.map(({ id, date, title, description = "" }) => ({ id, date, title, description }))].slice(-TOLD_KEPT) }); };
// The boxes on the screen (LiveTime.jsx), "why" among them, go by themselves once they have been seen for so long, the lowest and oldest first and one at a
// time. `ids`: those there, from the top down; `ms`: how long they were seen since the last time. Answers the one to go now, or "". Only the box goes: the
// events themselves are the game's.
const SEEN_MS = 10000, WHY_SEEN_MS = 20000, NEXT_MS = 1000;
let seen = new Map(), wait = 0;
export const seeBoxes = (ids, ms) => {
  wait = Math.max(0, wait - ms);
  for (const id of ids) seen.set(id, (seen.get(id) || 0) + ms);
  const goes = wait ? "" : ids.findLast((id) => seen.get(id) >= (id === "why" ? WHY_SEEN_MS : SEEN_MS)) || "";
  if (goes) wait = NEXT_MS;
  return goes;
};
export const boxGoes = (id) => put(id === "why" ? { ...now, read: true } : { ...now, news: now.news.filter((one) => one.id !== id) });
// Held by whoever has something open over a flight or a walk (clock.js holdTime): counted, so that two that hold it both have to let go.
let holds = 0;
export const heldNow = () => holds > 0;
export const holdLive = (by) => { const gone = partGone(), was = holds; holds = Math.max(0, holds + by); if (Boolean(was) !== Boolean(holds)) { tellPart(gone); put({ ...now }); } };
// How much of the day has gone, 0 to 1: told now and then by whoever runs time, and gone on from there.
export const tellPart = (gone) => { part = gone; since = performance.now(); };
// Days of a way he has covered since the last picture, and those not yet gone through, for whoever runs time.
export const tellWay = (days) => { if (now.speed && !holds) way += days; };
export const wayLeft = () => way;
export const takeWay = () => { const days = way; way = 0; return days; };
// (For whoever runs time: without the days of a way it hasn't taken yet. It takes those itself, and they must count once only.)
export const partGone = () => (now.speed && !now.waits && !holds && now.day ? Math.min(0.9999, part + (performance.now() - since) / DAY_MS[now.speed]) : part);
export const partOfDay = () => (now.speed && now.day ? Math.min(0.9999, partGone() + way) : part);
// The part of the day left once `passed` days of `part` have gone by. What he has covered beyond that counts for the next stretch.
export const runOver = (part, passed, speed) => { if (!passed) return part; const over = part - passed; if (speed !== "way") return Math.min(0.999, over) % 1; if (over >= 1) tellWay(Math.floor(over)); return over % 1; };
export const stillAgain = (why = "") => { part = partOfDay(); way = 0; seen = new Map(); put({ ...now, speed: "", day: "", on: now.day, waits: "", why, read: false, told: STILL.told }); };
export const forgetLive = () => { part = MORNING; holds = 0; way = 0; seen = new Map(); put(STILL); };
