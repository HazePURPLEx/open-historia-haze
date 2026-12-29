/*! Open Historia — what he builds in his workshop © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "A Robotic Master: can build robotic devices at hyper speed, something unique that he can use to build devices and lead
// into the business side" (HazePURPLEx, 2026-12-16). A build is a thing he describes: the game charges its parts, says
// when it is done, puts it among his possessions, and keeps its marks (Mark 2, Mark 3). One is quick; selling many is a
// business, and that is the Ventures tab's (productOf). Kept on the character sheet (character.js `builds`). Pure.

import { armFields, armOf } from "./carriedArms.js";
import { keptOf } from "./rules/numbers.js";
import { addGameDays, diffGameDays, isGameDate } from "./gameDates.js";

const oneLine = (value, most) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
const fold = (value) => oneLine(value, 120).toLowerCase();

// How long each takes him and what its parts cost; and what one would sell for and cost to make, once it is a product.
export const BUILD_SIZES = Object.freeze({
  gadget: { label: "Gadget", takes: "an evening", days: 0, parts: 60, price: 80, unitCost: 25 },
  robot: { label: "Robot", takes: "two days", days: 2, parts: 450, price: 900, unitCost: 380 },
  machine: { label: "Big machine", takes: "a week", days: 7, parts: 4000, price: 12000, unitCost: 6500, market: 20000 },
  // Only with the room for one (homeRise.js NEEDS_HOME).
  giant: { label: "Giant", takes: "three weeks", days: 21, parts: 60000, price: 250000, unitCost: 120000, market: 2000 },
  colossus: { label: "Colossus", takes: "two months", days: 60, parts: 2000000, price: 12000000, unitCost: 5000000, market: 200 },
});
// How many small things are kept. A robot, a big machine or what is on the bench is never dropped to make room (keepBuilds): the
// eighty-first thing he built took the first one off his sheet for good.
export const BUILDS_MOST = 80;
export const MARK_MOST = 20;
export const sizeOf = (value) => { const said = fold(value); return Object.hasOwn(BUILD_SIZES, said) ? said : /big|large|huge|vehicle|machine/.test(said) ? "machine" : /small|gadget|device/.test(said) ? "gadget" : "robot"; };
// What makes one of them a robot of his (workers.js): how many there are, its job, and what it has done.
const wholeCount = (value) => Math.min(keptOf("m-robots"), Math.max(1, Math.trunc(Number(value)) || 1));
export const countOf = (build) => wholeCount(build?.count);
const workerFields = (raw) => {
  const history = (Array.isArray(raw.history) ? raw.history : []).map((row) => ({ date: isGameDate(row?.date) ? row.date : "", text: oneLine(row?.text, 200) })).filter((row) => row.text);
  const what = oneLine(raw.job?.what, 200), coming = Math.trunc(Number(raw.coming?.count)) || 0;
  return {
    ...(typeof raw.worker === "boolean" ? { worker: raw.worker } : {}),
    ...(countOf(raw) > 1 ? { count: countOf(raw) } : {}),
    ...(what ? { job: { what, place: oneLine(raw.job.place, 120), with: oneLine(raw.job.with, 120), since: isGameDate(raw.job.since) ? raw.job.since : "" } } : {}),
    ...(raw.companion === true ? { companion: true } : {}),
    ...(oneLine(raw.voice, 200) ? { voice: oneLine(raw.voice, 200) } : {}),
    ...(history.length ? { history: history.slice(raw.companion === true ? -40 : -12) } : {}),
    ...(coming > 0 ? { coming: { count: Math.min(keptOf("m-robots"), coming), ready: isGameDate(raw.coming.ready) ? raw.coming.ready : "" } } : {}),
  };
};
export const keepBuilds = (builds) => {
  let over = builds.length - BUILDS_MOST;
  return over <= 0 ? builds : builds.filter((build) => !(over > 0 && build.size === "gadget" && build.status === "ready" && !build.companion && !build.job && !build.product && build.worker !== true && (over -= 1) >= 0));
};
export const normalizeBuild = (raw) => {
  const name = oneLine(raw?.name, 80);
  if (!name) return null;
  return {
    id: oneLine(raw.id, 60), name, does: oneLine(raw.does, 400), size: sizeOf(raw.size),
    mark: Math.min(MARK_MOST, Math.max(1, Math.trunc(Number(raw.mark)) || 1)),
    started: isGameDate(raw.started) ? raw.started : "", ready: isGameDate(raw.ready) ? raw.ready : "",
    status: ["ready", "broken"].includes(raw.status) ? raw.status : "building",
    ...workerFields(raw), ...armFields(raw),
    ...(oneLine(raw.product, 80) ? { product: oneLine(raw.product, 80) } : {}),
  };
};
export const findBuild = (builds, name) => (builds || []).find((build) => fold(build.name) === fold(name)) || null;
// What a new build, or the next mark of one he has, takes: { cost, days }. A mark is half the work of a new one. With his discoveries
// (techAtWork.js): `workshop`, how many times faster he has it done, a day at the least; `parts`, how much of the price he pays.
export const buildTerms = (size, { next = false, workshop = 1, parts: priced = 1 } = {}) => {
  const { parts, days } = BUILD_SIZES[sizeOf(size)], cost = next ? Math.round(parts / 2) : parts, takes = next ? Math.ceil(days / 2) : days;
  return { cost: Math.round(cost * priced), days: workshop > 1 && takes > 0 ? Math.max(1, Math.round(takes / workshop)) : takes };
};
// And in words, for the screen: "two days", or how long it is now.
export const buildTakes = (size, terms) => { const { takes, days } = BUILD_SIZES[sizeOf(size)], now = buildTerms(size, terms).days; return now === days ? takes : now === 1 ? "a day" : `${now} days`; };
// A build begun, or its next mark: { build, cost, next } for the sheet to keep and charge; null for no name, or for one
// still on the bench.
//
// `quantity`: so many of one design, a squad; the parts are paid for each, and the days are one's (forty robots cost what one did:
// found 2026-12-22). Of one he has, a quantity is that many more of it, beside it until they are done; none is its next mark,
// which every one of a squad is given.
// `workshop`, `parts`: as buildTerms has them.
export const beginBuild = (builds, { name, does = "", size = "", arm = "", quantity = 0, workshop = 1, parts = 1 }, date) => {
  const had = findBuild(builds, name), many = Math.min(keptOf("m-robots"), Math.max(0, Math.trunc(Number(String(quantity).replace(/[,\s]/g, ""))) || 0));
  if (!oneLine(name, 80) || ["building", "broken"].includes(had?.status)) return null;
  if (had && many) {
    const { cost, days } = buildTerms(had.size, { workshop, parts });
    const coming = { count: (had.coming?.count || 0) + many, ready: isGameDate(date) ? addGameDays(date, days) : date };
    return { build: normalizeBuild({ ...had, ...(armOf(had) ? {} : { worker: had.worker ?? true }), coming }), cost: cost * many, next: false, more: many };
  }
  const { cost: each, days } = buildTerms(had?.size || size, { next: Boolean(had), workshop, parts });
  const cost = each * (had ? countOf(had) : many || 1);
  const build = normalizeBuild({
    ...(had || {}), name: had?.name || name, size: had?.size || size,
    does: had && does && !had.does.toLowerCase().includes(oneLine(does, 400).toLowerCase()) ? `${had.does}; ${does}` : had?.does || does,
    ...(had ? {} : { count: many || 1, ...(armOf({ arm }) ? { arm, worker: false } : sizeOf(size) === "robot" || many > 1 ? { worker: true } : {}) }),
    mark: had ? had.mark + 1 : 1, started: date, ready: isGameDate(date) ? addGameDays(date, days) : date, status: "building",
  });
  return { build, cost, next: Boolean(had) };
};
const reached = (day, date) => !day || (isGameDate(date) && diffGameDays(day, date) >= 0);
export const isDone = (build, date) => (build.status === "building" && reached(build.ready, date)) || Boolean(build.coming && reached(build.coming.ready, date));
// As it stands once done: finished, or with the others joined to it.
export const asDone = (build, date) => {
  const joined = build.coming && reached(build.coming.ready, date), { coming, ...rest } = build;
  return normalizeBuild({ ...(joined ? { ...rest, count: countOf(build) + coming.count } : build), status: build.status === "building" && reached(build.ready, date) ? "ready" : build.status });
};
export const buildTitle = (build) => `${build.name}${build.mark > 1 ? ` Mark ${build.mark}` : ""}`;
// What stands of it among his possessions once done.
export const itemOfBuild = (build) => ({ name: build.name, category: armOf(build) ? "Weapons" : "Gear", ...(armOf(build) ? { ...armFields(build), slot: "right-hand" } : {}), quantity: countOf(build), value: BUILD_SIZES[build.size].price, notes: oneLine(`Built by him, Mark ${build.mark}. ${build.does}`, 400) });
// One of them as a product of his, for the Ventures tab: made, not yet selling. Each mark makes it better.
export const productOf = (build, { owner = "" } = {}) => ({
  name: build.name, kind: "business", stage: "building", about: build.does, quality: Math.min(95, 60 + build.mark * 7), audience: 0,
  orders: 0.02, price: BUILD_SIZES[build.size].price, unitCost: BUILD_SIZES[build.size].unitCost, market: BUILD_SIZES[build.size].market || 2000000, ...(owner ? { owner } : {}),
});
export const buildsText = (builds) => ((builds || []).length ? `What he has built (his own work, which he can show, use, give away or sell): ${builds.map((build) => `${buildTitle(build)}${build.does ? `, ${build.does}` : ""}${build.status === "building" ? ` (still building, done ${build.ready})` : ""}${build.product ? ` (sold as ${build.product})` : ""}`).join("; ")}.` : "");
