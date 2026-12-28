/*! Open Historia — what he has told a war to do, till its next day © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The shape of world.warOrders (hisPart.js says what he can do, wars.js carries each out on the next day it works out), apart from
// both so that the history of changes and going back can keep it. Small, and empty but between his word and the next time skip:
//
//   { id, date, war, do, country, … }
//     help                  what, thousands, by            money, arms, food, people of somebody else's
//     send                  what, thousands, by, force: { kind: robots | guards | units, id, name, count }, condition     his own
//     home                  force: { id }                  his own, called back
//     attack, hold, leave   size, place                    a country's army, by whoever runs it for him
//     join                  size, beside                   a country that wasn't in it comes in on a side
//     talk                                                 its government asks for peace: thirty days of talks
//     march                 as, and the rest as `send`     an army of his own takes a country on, `as` what it is called; `war` is the war's
//                                                          id, which begins with it
//     shape                 force: { form }                a formation of his fights another way from here on (formations.js)
//
// Pure.
import { isGameDate } from "./gameDates.js";
import { formOf } from "./formations.js";
import { LOT_MOST, makeOf } from "./units.js";
import { EFFORT } from "./warFight.js";

const clean = (value, most = 160) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most);
const num = (value, least, most) => (typeof value === "number" && Number.isFinite(value) ? Math.max(least, Math.min(most, value)) : null);
export const ORDERS = Object.freeze(["help", "send", "home", "attack", "hold", "leave", "join", "talk", "march", "shape"]);
export const FORCE_KINDS = Object.freeze(["robots", "guards", "units"]);
export const forceSaid = (raw) => (clean(raw?.id, 80) ? { kind: FORCE_KINDS.includes(raw.kind) ? raw.kind : "robots", id: clean(raw.id, 80), name: clean(raw.name, 80), count: num(Number(raw.count), 0, LOT_MOST) ?? 0, ...makeOf(raw), ...formOf(raw) } : null);
export const normalizeWarOrders = (raw) => (Array.isArray(raw) ? raw : []).flatMap((one) => {
  if (!one || !clean(one.id) || !isGameDate(one.date) || !clean(one.war) || !ORDERS.includes(one.do)) return [];
  const force = forceSaid(one.force), thousands = num(one.thousands, 0, 1e5), condition = num(one.condition, 0, 100);
  if (["send", "home", "march", "shape"].includes(one.do) && !force || (one.do === "march" && (!clean(one.as) || !clean(one.country)))) return [];
  return [{
    id: clean(one.id), date: one.date, war: clean(one.war), do: one.do, ...(clean(one.country) ? { country: clean(one.country) } : {}), ...(clean(one.beside) ? { beside: clean(one.beside) } : {}),
    ...(clean(one.what) ? { what: clean(one.what) } : {}), ...(one.do === "march" ? { as: clean(one.as, 80) } : {}), ...(clean(one.by) ? { by: clean(one.by) } : {}), ...(thousands !== null ? { thousands } : {}), ...(condition !== null ? { condition } : {}), ...(force ? { force } : {}),
    ...(Object.hasOwn(EFFORT, one.size ?? "") ? { size: one.size } : {}), ...(clean(one.place) ? { place: clean(one.place) } : {}),
  }];
}).slice(-60);
