/*! Open Historia — the clock of time that runs by itself © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// { speed, day, waits, why, news }: what whoever runs time (Game/AI/liveTime.js) tells the screen (LiveTime.jsx).
//   speed   "play" (a day a second), "fast" (a month a second), or "" while it stands still
//   day     the day it has come to, "" while the game's own date stands
//   waits   why it holds for a moment, "" when it doesn't
//   why     why it stopped by itself, till it goes on
//   news    what these days brought, the newest first: [{ id, date, title }]
// Its own small store, so that the page isn't drawn again for every day.
const STILL = Object.freeze({ speed: "", day: "", waits: "", why: "", news: Object.freeze([]) });
const NEWS_KEPT = 4;
const listeners = new Set();
let now = STILL;
const put = (next) => { now = next; for (const listener of [...listeners]) listener(); };
export const liveNow = () => now;
export const liveSpeed = () => now.speed;
export const onLive = (take) => { listeners.add(take); return () => listeners.delete(take); };
export const tellLive = (part) => put({ ...now, ...part });
export const tellNews = (events) => { if (events.length) put({ ...now, news: [...events.map(({ id, date, title }) => ({ id, date, title })).reverse(), ...now.news].slice(0, NEWS_KEPT) }); };
export const stillAgain = (why = "") => put({ ...now, speed: "", day: "", waits: "", why });
export const forgetLive = () => put(STILL);
