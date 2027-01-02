/*! Open Historia — being on another world at once, by a power © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For whoever has a power that takes them there (powerSpace.js "go"), switched on: the same day, from anywhere, under way as well, with whoever is with them. No ship and no engine is asked for.
// To the Earth always, and to any world they have stood on (`age.been`), where they are let in. Their own ship stays behind (shipStays.js). Both can be deleted on the Rules & AI page
// (rules/numbers.js SPACE_POWERS). Arriving is him.js's, as by any other way.
//
// Used in words (POWER > …, powersInPlay.js), it takes them where the words are, exactly, the name of a world, a colony, a base or a station; and a power that heals somebody of the crew.
// Whatever else they say is as it was. Nothing here is told to the AI. Pure.
import { compareGameDates } from "../../gameDates.js";
import { powerInSpace, spacePower } from "../../powerSpace.js";
import { ruleHolds } from "../../rules/numbers.js";
import { normalizeSchedule, withoutAwayDay } from "../../schedule.js";
import { baseOn, clean, fold, normalizeSpace } from "../atWork.js";
import { PLACES, placeAt, placeName } from "../places.js";
import { canHeal, hisCrew, withCrewHealed } from "./crewed.js";
import { isGone } from "./gone.js";
import { heldOn } from "./held.js";
import { himOn, spotsOn, whoCanCome, withArrived, withHisDays } from "./him.js";
import { NOVA } from "./novaWorld.js";
import { withEscape } from "./prison.js";
import { ageOf, told, withAgeOn } from "./record.js";
import { shipWithHim, withShipAlong, withShipLeft } from "./shipStays.js";
import { coloniesOf } from "./standing.js";
import { worldsRound } from "./stars.js";
import { letsIn } from "./stations.js";
import { vaultSince } from "./vault.js";
import { worldOf } from "./whereHe.js";

export const EARTH = "earth";
// Where his ship is as he goes, and from when: on the way, it flies on to where it was bound.
const shipWas = (world, now, date) => (now?.state === "going" ? { place: worldOf(world, now.at, now.due), due: now.due } : now?.state === "coming" ? { place: EARTH, due: now.back.due } : { place: !now ? EARTH : worldOf(world, now.state === "waiting" ? now.from : now.at, date) || EARTH, due: date });
/** Why the player can't be there at once, or "". `to`: "earth", or a place as him.js `at` has it. */
export const cantTeleport = (world, to, date, player = "") => {
  if (!spacePower(world, "go")) return "You have no power that takes you there, or it is switched off.";
  const now = himOn(world, date); if (to === EARTH) return now && !(now.state === "waiting" && !now.from) ? "" : "You are on the Earth.";
  const place = to === "flagship" ? "" : worldOf(world, to, date); if (!place || (place !== EARTH && !placeAt(place)) || isGone(world, place)) return "That is not there any more.";
  if (now?.state === "there" && now.at === to) return "You are there already.";
  if (place === NOVA && !vaultSince(world, date)) return "Choose where.";
  if (place !== EARTH && ruleHolds(world, "h-been") && !(ageOf(world).been[place] && compareGameDates(ageOf(world).been[place], date) <= 0)) return `You haven't stood on ${placeName(place).replace(/^The /, "the ")} yet. A power takes you only where you have been.`;
  const open = letsIn(world, to, date, player); return open.in ? "" : open.why;
};
// (Whoever wrote down today that he was somewhere on the Earth: he isn't.)
const notAway = (world, date) => { const today = normalizeSchedule(world.schedule).away.filter((one) => one.date === date); return today.length ? { ...world, schedule: today.reduce((schedule, one) => withoutAwayDay(schedule, one.id), world.schedule) } : world; };
/** The player is there: { world } or { world, problem }. `along`: the ids of whoever comes, or null for whoever is with them. */
export const withTeleport = (world, how, when, player = "") => { const got = taken(world, how, when, player); return got.problem || !heldOn(world, when.date) ? got : { ...got, world: withEscape(got.world, { way: "power" }, when).world }; }; // (Out of a prison as well: then they look for the player.)
const taken = (world, { to = "", along = null } = {}, when, player) => {
  const { date } = when, problem = cantTeleport(world, to, date, player); if (problem) return { world, problem };
  const now = himOn(world, date), was = shipWas(world, now, date), goal = to === EARTH ? EARTH : worldOf(world, to, date), near = now ? now.with.map(({ id }) => id) : [], with_ = along ? [...new Set(along)] : near;
  if (!with_.every((id) => near.includes(id) || whoCanCome(world, date).some((one) => one.id === id))) return { world, problem: "Not everybody you chose can come." };
 
  const less = !shipWithHim(world, date) ? world : ruleHolds(world, "h-ship") && (was.place !== goal || was.due > date) ? withShipLeft(world, was.place, was.due) : withShipAlong(world, date), here = notAway(less, date);
  if (to === EARTH) return { world: withHisDays(withAgeOn(here, date, (age) => ({ him: null, ...told(age, { on: date, what: "you", id: "you", place: EARTH, says: "You are home on the Earth" }) })), date) };
  return { world: withHisDays(withArrived(withAgeOn(here, date, () => ({ him: { at: to, since: date, left: date, due: date, ...(with_.length ? { with: with_ } : {}) } })), date).world, date) };
};
/** Where the player comes to on a world at once: their first place there that lets them in, or its ground; "earth" for the Earth. "" where the power doesn't take them. */
export const teleportTo = (world, place, date, { to = "", player = "" } = {}) => {
  if (!spacePower(world, "go")) return ""; const key = place === "orbit" ? EARTH : place;
  if (key === EARTH && !to) return cantTeleport(world, EARTH, date, player) ? "" : EARTH;
  return (to ? [{ key: to }] : spotsOn(world, key, date)).find((one) => !cantTeleport(world, one.key, date, player))?.key || "";
};

// --- In words --------------------------------------------------------------------------------------------------------------------------------------------
const plain = (text) => fold(clean(text).replace(/^(?:go |back )?(?:to|into|on|for)\s+/i, "").replace(/^the\s+/i, ""));
// What the words are the name of: "earth", a place of the player's or anybody's station, a world (`{ world }`), or null.
const namedBy = (world, words, date) => {
  const said = plain(words), is = (name) => Boolean(name) && plain(name) === said; if (!said) return null; if (["earth", "home"].includes(said)) return { to: EARTH };
  const { stations, stars, been } = ageOf(world), own = [...coloniesOf(world, date), ...normalizeSpace(world?.hisSpace).bases.filter((one) => !one.colony && baseOn(one, date)), ...stations.filter((one) => one.since <= date)].find(({ name }) => is(name)); if (own) return { to: own.id };
  const place = [...new Set([...Object.keys(PLACES).filter((key) => key !== "orbit"), ...Object.keys(been), ...Object.keys(stars).filter((star) => stars[star]?.seen).flatMap((star) => worldsRound(star).map(({ key }) => key))])].find((key) => is(placeName(key))); return place ? { place } : null;
};
/** A power used in words, up in space: { world } or { world, problem }, or null where the words are nothing of space. `use`: powersInPlay.js readPowerUse's. */
export const usedInSpace = (world, { power, words }, when, player = "") => {
  const { date } = when, kind = powerInSpace(power); if (spacePower(world, kind) === null) return null;
  if (kind === "heal") { const one = hisCrew(world).find(({ name }) => plain(name) === plain(words)); return canHeal(world, one) ? withCrewHealed(world, one.id, when) : null; }
  if (kind !== "go") return null; const named = namedBy(world, words, date); if (!named || (named.to === EARTH && !himOn(world, date))) return null;
  return withTeleport(world, { to: named.to || spotsOn(world, named.place, date)[0]?.key || named.place }, when, player);
};
