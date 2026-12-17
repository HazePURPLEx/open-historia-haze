/*! Open Historia — what he builds in his workshop © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "A Robotic Master: can build robotic devices at hyper speed, something unique that he can use to build devices and lead
// into the business side" (HazePURPLEx, 2026-12-16). A build is a thing he describes: the game charges its parts, says
// when it is done, puts it among his possessions, and keeps its marks (Mark 2, Mark 3). One is quick; selling many is a
// business, and that is the Ventures tab's (productOf). Kept on the character sheet (character.js `builds`). Pure.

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
export const BUILDS_MOST = 80;
export const MARK_MOST = 20;
export const sizeOf = (value) => { const said = fold(value); return Object.hasOwn(BUILD_SIZES, said) ? said : /big|large|huge|vehicle|machine/.test(said) ? "machine" : /small|gadget|device/.test(said) ? "gadget" : "robot"; };
export const normalizeBuild = (raw) => {
  const name = oneLine(raw?.name, 80);
  if (!name) return null;
  return {
    id: oneLine(raw.id, 60), name, does: oneLine(raw.does, 400), size: sizeOf(raw.size),
    mark: Math.min(MARK_MOST, Math.max(1, Math.trunc(Number(raw.mark)) || 1)),
    started: isGameDate(raw.started) ? raw.started : "", ready: isGameDate(raw.ready) ? raw.ready : "",
    status: raw.status === "ready" ? "ready" : "building",
    ...(oneLine(raw.product, 80) ? { product: oneLine(raw.product, 80) } : {}),
  };
};
export const findBuild = (builds, name) => (builds || []).find((build) => fold(build.name) === fold(name)) || null;
// What a new build, or the next mark of one he has, takes: { cost, days }. A mark is half the work of a new one.
export const buildTerms = (size, { next = false } = {}) => {
  const { parts, days } = BUILD_SIZES[sizeOf(size)];
  return next ? { cost: Math.round(parts / 2), days: Math.ceil(days / 2) } : { cost: parts, days };
};
// A build begun, or its next mark: { build, cost, next } for the sheet to keep and charge; null for no name, or for one
// still on the bench.
export const beginBuild = (builds, { name, does = "", size = "" }, date) => {
  const had = findBuild(builds, name);
  if (!oneLine(name, 80) || had?.status === "building") return null;
  const { cost, days } = buildTerms(had?.size || size, { next: Boolean(had) });
  const build = normalizeBuild({
    ...(had || {}), name: had?.name || name, size: had?.size || size,
    does: had && does && !had.does.toLowerCase().includes(oneLine(does, 400).toLowerCase()) ? `${had.does}; ${does}` : had?.does || does,
    mark: had ? had.mark + 1 : 1, started: date, ready: isGameDate(date) ? addGameDays(date, days) : date, status: "building",
  });
  return { build, cost, next: Boolean(had) };
};
export const isDone = (build, date) => build.status === "building" && (!build.ready || (isGameDate(date) && diffGameDays(build.ready, date) >= 0));
export const buildTitle = (build) => `${build.name}${build.mark > 1 ? ` Mark ${build.mark}` : ""}`;
// What stands of it among his possessions once done.
export const itemOfBuild = (build) => ({ name: build.name, category: "Gear", quantity: 1, value: BUILD_SIZES[build.size].price, notes: oneLine(`Built by him, Mark ${build.mark}. ${build.does}`, 400) });
// One of them as a product of his, for the Ventures tab: made, not yet selling. Each mark makes it better.
export const productOf = (build, { owner = "" } = {}) => ({
  name: build.name, kind: "business", stage: "building", about: build.does, quality: Math.min(95, 60 + build.mark * 7), audience: 0,
  orders: 0.02, price: BUILD_SIZES[build.size].price, unitCost: BUILD_SIZES[build.size].unitCost, market: BUILD_SIZES[build.size].market || 2000000, ...(owner ? { owner } : {}),
});
export const buildsText = (builds) => ((builds || []).length ? `What he has built (his own work, which he can show, use, give away or sell): ${builds.map((build) => `${buildTitle(build)}${build.does ? `, ${build.does}` : ""}${build.status === "building" ? ` (still building, done ${build.ready})` : ""}${build.product ? ` (sold as ${build.product})` : ""}`).join("; ")}.` : "");
