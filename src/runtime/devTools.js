/*! Open Historia — what he presses in Dev mode © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The page is Game/GameUI/devMode.jsx, what the switch itself changes is devMode.js. Each gives the world as it is after it, or the same one where there was nothing
// to do, and is entered in the history of changes by the page. Pure.
import { fortuneOf, withBuildsDone, withFortune } from "./character.js";
import { withPlotsBuilt } from "./plots.js";
import { applyScienceOps, isDiscovered, normalizeScience } from "./science.js";
import { withAllBuilt } from "./space/age/allBuilt.js";
import { knows } from "./space/age/knows.js";
import { TREE, withFound } from "./space/age/tree.js";
import { normalizeUnits } from "./units.js";

// (As much as is still counted to the penny.)
export const MONEY_MOST = 5e13;
export const withMoney = (world, player, amount) => {
  const has = fortuneOf(world, player), wants = Math.round(Math.min(MONEY_MOST, Math.max(0, Number(amount))));
  return !Number.isFinite(has) || has === null || !Number.isFinite(wants) || has === wants ? world : withFortune(world, player, wants - has, world.character?.settings?.fortuneStat || "fortune").world;
};

const scienceLeft = (world) => { const science = normalizeScience(world?.science); return science.tree.filter((one) => !isDiscovered(science, one.name)); };
/** What is still to be found: { science: on his Science screen, space: on the space tree }. */
export const leftToFind = (world) => ({ science: scienceLeft(world).length, space: TREE.filter((one) => !knows(world, one.name)).length });
export const withAllFound = (world, { date = "", round = 0 } = {}) => {
  const left = scienceLeft(world), next = left.length ? { ...world, science: applyScienceOps(world.science, left.map(({ name }) => ({ kind: "discovery", op: "add", fields: { name } })), { date, round }).science } : world;
  return withFound(next, TREE.map(({ name }) => name), date).world;
};

const later = (on, date) => Boolean(on) && on > date;
const withUnitsReady = (world, date) => { const units = normalizeUnits(world?.hisUnits); return units.some(({ made }) => made.some(({ ready }) => later(ready, date))) ? { ...world, hisUnits: normalizeUnits(units.map((one) => ({ ...one, made: one.made.map((lot) => (later(lot.ready, date) ? { ...lot, ready: date } : lot)) }))) } : world; };
const withWorkshopReady = (world, date) => {
  const builds = world?.character?.builds || [], coming = ({ status, ready, coming: more }) => (status === "building" && later(ready, date)) || later(more?.ready, date); if (!builds.some(coming)) return world;
  const sooner = builds.map((one) => (coming(one) ? { ...one, ...(one.status === "building" ? { ready: date } : {}), ...(one.coming ? { coming: { ...one.coming, ready: date } } : {}) } : one));
  return { ...world, character: withBuildsDone({ possessions: [], ...world.character, builds: sooner }, date) };
};
/** All he is building, finished today: in space, the units he designed, what is made in his workshop, and on his plots. */
export const withEverythingBuilt = (world, date) => [withAllBuilt, withUnitsReady, withWorkshopReady, withPlotsBuilt].reduce((next, finish) => finish(next, date), world);
