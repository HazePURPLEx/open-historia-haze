/*! Open Historia — life up there, told once a month © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As soon as anybody lives in a base or a colony of his, one thing a month is told of how they live, from newsRows.js: where he has several, from each
// in turn. Never the same again before everything that is true there has been told. It is true to what stands there, and nothing in it ever goes wrong. A monument
// of his that has just been put up, or a holiday kept for the first time or the tenth, comes before the rest (legend.js). Pure.
import { withMoneyIn } from "../../character.js";
import { baseOn, handedOver, normalizeSpace } from "../atWork.js";
import { barsOf, stageOfWorld, WORLD_STAGES } from "./green.js";
import { legendNews } from "./legend.js";
import { NEWS } from "./newsRows.js";
import { ageOf, told, withAge } from "./record.js";
import { coloniesOf, standing } from "./standing.js";
import { isNewsDay, nextNewsDay, pickOf } from "./waits.js";

// Where people of his live on a day, the oldest first: [{ id, name, place, people, has, base }].
export const homesOf = (world, date) => [
  ...normalizeSpace(world?.hisSpace).bases.filter((one) => !handedOver(one, date)).map((one) => ({ one, now: baseOn(one, date) })).filter(({ now }) => now?.people > 0).map(({ one, now }) => ({ id: one.id, name: one.name, place: one.place, since: one.since, people: now.people, has: new Set(Object.keys(now.parts).map((part) => (part === "visitors" ? "park" : part))), base: true })),
  ...coloniesOf(world, date).filter((one) => one.people > 0).map((one) => ({ id: one.id, name: one.name, place: one.place, since: one.since, people: one.people, has: new Set([...standing(one, date).values()].map(({ what }) => what)), base: false })),
].sort((a, b) => (a.since < b.since ? -1 : a.since > b.since ? 1 : a.id.localeCompare(b.id)));

const ground = (place) => (place === "orbit" ? "orbit" : place === "moon" || place === "mars" ? place : "far"), at = (stage) => WORLD_STAGES.findIndex(({ key }) => key === stage);
const fits = (one, home, stage) => home.people >= (one.from || 0) && home.people <= (one.most || Infinity) && (!one.where || one.where === ground(home.place) || (one.where === "ground" && home.place !== "orbit")) && (!one.has || home.has.has(one.has)) && (!one.world || stage >= at(one.world));
// Which it is: one that hasn't been told of this place yet; when all have, the one told longest ago.
export const newsFor = (world, home, day) => {
  const stage = at(stageOfWorld(barsOf(world, home.place, day)).key), before = new Map(ageOf(world).told.filter((row) => row.what === "life" && row.id === home.id).map((row, n) => [row.news, n]));
  const all = NEWS.filter((one) => fits(one, home, stage)), order = (one) => pickOf(`${home.id} ${home.since} ${one.key}`, 1e6);
  return all.sort((a, b) => (before.get(a.key) ?? -1) - (before.get(b.key) ?? -1) || order(a) - order(b))[0] || null;
};
// (Told rows are kept two hundred at the most: the small ones never push out the big ones.)
const LIFE_KEPT = 48, SOLD = 4e5;
const monthsOf = (day) => Number(day.slice(0, -6)) * 12 + Number(day.slice(-5, -3));
export const newsPart = Object.freeze({
  key: "news",
  begin: (world) => ({ bases: normalizeSpace(world?.hisSpace).bases.length > 0 }),
  nextDay: (age, from, kept) => (kept?.bases || age.colonies.length ? nextNewsDay(from) : ""),
  onDay: (world, day, { player }) => {
    const homes = isNewsDay(day) ? homesOf(world, day) : []; if (!homes.length) return { world, happened: [] };
    const own = legendNews(world, homes, day), home = own?.home || homes[monthsOf(day) % homes.length], news = own || newsFor(world, home, day); if (!news) return { world, happened: [] };
    const row = { on: day, what: "life", id: home.id, place: home.place, news: news.key, says: news.says.replace("{n}", home.name) };
    const paid = news.pays ? withMoneyIn(world, player, { amount: SOLD, text: `Sold on the Earth, from ${home.name}`, date: day, taxable: true }).world : world;
    return { world: withAge(paid, (age) => { const old = age.told.filter(({ what }) => what === "life").slice(0, 1 - LIFE_KEPT); return told({ told: old.length ? age.told.filter((one) => !old.includes(one)) : age.told }, row); }), happened: [row] };
  },
});
