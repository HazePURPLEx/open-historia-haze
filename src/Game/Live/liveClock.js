/*! Open Historia — the clock of time that runs by itself © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// { speed, day, waits, why, news }: what whoever runs time (Game/AI/liveTime.js) tells the screen (LiveTime.jsx).
//   speed   one of DAY_MS, or "" while it stands still
//   day     the day it has come to, "" while the game's own date stands
//   waits   why it holds for a moment, "" when it doesn't
//   why     why it stopped by itself, till it goes on
//   on      the day it stood still on, "" where it never set off: once the game's date is another (an Undo, a skip) its news is over
//   news    what these days brought, the newest first: [{ id, date, title }]
// Its own small store, so that the page isn't drawn again for every day. Whoever wants the date and the hour asks Live/clock.js.
//
// How long a day lasts, in milliseconds, at each speed. "slow" is for whoever flies or walks: an hour of the day is a minute. "trip" is a flight to another
// world: as fast as its days can be worked out.
export const DAY_MS = Object.freeze({ slow: 24 * 60000, play: 1000, fast: 1000 / 30, trip: 2 });
const STILL = Object.freeze({ speed: "", day: "", on: "", waits: "", why: "", news: Object.freeze([]) });
const NEWS_KEPT = 4;
// Where in the day a game opens, or an evening left off: only for the light and for who is up and about, so it isn't saved.
const MORNING = 11 / 24;
const listeners = new Set();
let now = STILL, part = MORNING, since = 0;
const put = (next) => { now = next; for (const listener of [...listeners]) listener(); };
export const liveNow = () => now;
export const liveSpeed = () => now.speed;
export const onLive = (take) => { listeners.add(take); return () => listeners.delete(take); };
export const tellLive = (part) => put({ ...now, ...part });
export const tellNews = (events) => { if (events.length) put({ ...now, news: [...events.map(({ id, date, title }) => ({ id, date, title })).reverse(), ...now.news].slice(0, NEWS_KEPT) }); };
// Held by whoever has something open over a flight or a walk (clock.js holdTime): counted, so that two that hold it both have to let go.
let holds = 0;
export const heldNow = () => holds > 0;
export const holdLive = (by) => { const gone = partOfDay(), was = holds; holds = Math.max(0, holds + by); if (Boolean(was) !== Boolean(holds)) { tellPart(gone); put({ ...now }); } };
// How much of the day has gone, 0 to 1: told now and then by whoever runs time, and gone on from there.
export const tellPart = (gone) => { part = gone; since = performance.now(); };
export const partOfDay = () => (now.speed && !now.waits && !holds && now.day ? Math.min(0.9999, part + (performance.now() - since) / DAY_MS[now.speed]) : part);
export const stillAgain = (why = "") => { part = partOfDay(); put({ ...now, speed: "", day: "", on: now.day, waits: "", why }); };
export const forgetLive = () => { part = MORNING; holds = 0; put(STILL); };
