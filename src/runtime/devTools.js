/*! Open Historia — what he presses in Dev mode © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The page is Game/GameUI/devMode.jsx, what the switch itself changes is devMode.js. Each gives the world as it is after it, or the same one where there was nothing
// to do, and is entered in the history of changes by the page. Pure.
import { fortuneOf, withBuildsDone, withFortune } from "./character.js";
import { normalizeGameDate } from "./gameDates.js";
import { withPlotsBuilt } from "./plots.js";
import { applyScienceOps, isDiscovered, normalizeScience } from "./science.js";
import { withAllBuilt } from "./space/age/allBuilt.js";
import { closedTo, noColony, noRegion } from "./space/age/theirSpace.js";
import { knows } from "./space/age/knows.js";
import { withColony } from "./space/age/colony.js";
import { withBegun, withFull } from "./space/age/galaxy.js";
import { REGIONS } from "./space/age/galaxyShape.js";
import { ageOf, withAgeOn } from "./space/age/record.js";
import { freeBest } from "./space/age/spread.js";
import { worldsRound } from "./space/age/stars.js";
import { TREE, withFound } from "./space/age/tree.js";
import { isGone } from "./space/age/gone.js";
import { PLACE_KEYS, placeName } from "./space/places.js";
import { normalizeUnits } from "./units.js";

// (As much as every sum of the game still counts to the pound: from nine thousand million million on, a computer can't.)
export const MONEY_MOST = 1e15;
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

// --- Places in space ----------------------------------------------------------------------------------------------------------------------------------
/** The worlds round a star a colony can still be put on, and those in the space of other peoples: their keys. */
export const worldsFor = (world, star, date) => (star === "sun" ? PLACE_KEYS.filter((key) => !["orbit", "earth"].includes(key)) : worldsRound(star).map(({ key }) => key)).filter((key) => !isGone(world, key) && (freeBest(world, key, date).length > 0 || noColony(world, key, date)));
export const COLONY_PEOPLE = 1000;
/** A colony of his on a world, on the best ground still free there. */
export const withColonyOn = (world, place, date) => {
  const [land] = freeBest(world, place, date); if (!land) return { world, problem: noColony(world, place, date) || "There is no room left there." };
  const known = land.named ? land.name : placeName(place), taken = ageOf(world).colonies.some(({ name }) => name === known);
  return withColony(withAgeOn(world, date, () => ({})), { name: taken ? land.name : known, place, site: land.name, spot: { lng: land.lng, lat: land.lat }, land: land.id, good: land.good, people: COLONY_PEOPLE, exact: true }, date);
};
/** The regions of the galaxy that are nobody's yet. */
export const regionsLeft = (world, date) => { const { regions } = ageOf(world), theirs = closedTo(world, date); return REGIONS.filter(({ n }) => !regions[n] && !theirs[n]); };
/** A region of his, full from today: one, or all of them with no `n`. */
export const withRegion = (world, n, date) => {
  const left = regionsLeft(world, date).filter((one) => !n || one.n === Number(n)); if (!left.length) return { world, problem: (n && noRegion(world, n, date)) || "It is yours already." };
  return { world: left.reduce((next, one) => withFull(next, one.n), withBegun(withAgeOn(world, date, () => ({})), left.map((one) => [one.n, "door"]), date).world) };
};

// --- The date -----------------------------------------------------------------------------------------------------------------------------------------------
// The game's own document, not the world: { ...game, gameDate, devDate: { was, to } }. `was` is the day it was before, for the press that puts it back.
export const withDate = (game, date) => {
  const { devDate, ...rest } = game, to = normalizeGameDate(date); if (!to || to === game.gameDate) return game;
  const was = devDate?.to === game.gameDate ? devDate.was : game.gameDate;
  return { ...rest, gameDate: to, ...(to === was ? {} : { devDate: { was, to } }) };
};
/** The day it was before he changed it, while no time has passed since; or "". */
export const dateBefore = (game) => (game?.devDate && game.devDate.to === game.gameDate ? game.devDate.was : "");
