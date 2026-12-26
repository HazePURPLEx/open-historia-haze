/*! Open Historia — what a woman of his in fame, the law, an army or science does for him © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Four doors of the Architect's web (docs/integration/the-architect/plan.md, part 4; fame-law-army-science.md). Each level has what those below it
// have, where it reaches, on top of his own stats:
//
//            local                         regional                      national                                 world
//   fame     his parties draw more         he gets known 10% faster      30%, and what he launches starts bigger  known abroad as he is at home
//   law      held, he's out in half        what was seized comes back    a contract torn up is honoured           another country's case against
//            the time                                                                                             him falls
//   army                                                                 soldiers never seize what is his there   the friends of whoever he
//                                                                                                                 attacks come later
//   science  her lab works for him         research 10% faster           15%                                      20%, and going up on others'
//                                                                                                                 rockets costs him nothing
//
// A second woman at a door makes its figures half as strong again (theWeb.js). With nobody at a door all is as it was. The sums are where they were:
// standoff.js asks here, and wars.js, science.js, press.js, ventures.js, techAtWork.js, grip.js and space/program.js by way of doorsSay.js. Pure.
import { doorsSay } from "./doorsSay.js";
import { homeSpot, spotOf } from "./policeDoor.js";
import { doorAt, LOCAL, NATIONAL, openDoors, placeFrom, REGIONAL, WORLD } from "./theWeb.js";
import { homeNow } from "./votes.js";

// EVERY FIGURE OF THESE FOUR. (The planner's, but for those marked: the plan gives those no figure.)
const KNOWN = Object.freeze([0, 0, 0.1, 0.3, 0.3]), FASTER = Object.freeze([0, 0, 0.1, 0.15, 0.2]);
const GUESTS = 0.5;             // mine: how many more come to a party
const LAUNCH = 0.3;             // mine: how much bigger what he launches starts, as with what makes him known
const LAB = 25;                 // mine: how good her lab is, of 50: the middle of what one of his own can be
const LATER = 30;               // mine: days more before the friends of whoever he attacks are there
export const COMES_BACK = 7;    // mine: days till a court has what was seized handed back

const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const more = (by, { strength }) => 1 + by * strength;
const at = (world, door, spot) => (world?.web ? doorAt(world, door, spot) : { level: 0, strength: 0, women: [] });
const inCountry = (world, said, country) => { const spot = spotOf(world, said); return spot.country === country ? spot : { country }; };
const first = (world, found) => openDoors(world).find((one) => one.id === found.women.at(-1))?.name || "";

// --- Fame: where he lives -------------------------------------------------------------------------------------------------------------------------
const fame = (world) => at(world, "fame", world?.web ? homeSpot(world) : null);
export const partyDraws = (world) => { const here = fame(world); return here.level >= LOCAL ? more(GUESTS, here) : 1; };
export const knownFaster = (world) => { const here = fame(world); return more(KNOWN[here.level], here); };
export const startsBigger = (world) => { const here = fame(world); return here.level >= NATIONAL ? more(LAUNCH, here) : 1; };
export const knownAbroad = (world) => fame(world).level >= WORLD;

// --- The law --------------------------------------------------------------------------------------------------------------------------------------
// `said`: where he is, as his record has it.
export const outInHalf = (world, country, said) => {
  if (!world?.web) return false;
  const spot = [clean(said) && placeFrom(clean(said), homeNow(world)), homeSpot(world)].find((one) => one?.province && one.country === country);
  return doorAt(world, "law", spot || { country }).level >= LOCAL;
};
// Who has what was seized at a place handed back: her name, or "".
export const handsBack = (world, country, said) => { if (!world?.web) return ""; const there = at(world, "law", inCountry(world, said, country)); return there.level >= REGIONAL ? first(world, there) : ""; };
export const contractStands = (world, country) => at(world, "law", { country }).level >= NATIONAL;
// Who has another country's warrant for him thrown out: her name, or "".
export const caseFalls = (world, country) => { if (!world?.web || homeSpot(world).country === country) return ""; const there = at(world, "law", { country }); return there.level >= WORLD ? first(world, there) : ""; };

// --- An army --------------------------------------------------------------------------------------------------------------------------------------
export const neverSeized = (world, country) => at(world, "army", { country }).level >= NATIONAL;
export const friendsLater = (world, country) => { const there = at(world, "army", { country }); return there.level >= WORLD ? Math.round(LATER * there.strength) : 0; };

// --- Science ------------------------------------------------------------------------------------------------------------------------------------
// A lab of hers works for him on what he researches with no lab of his own: one for each of them, the first begun first. Its place, or null.
export const labOfHers = (world, projects, project) => {
  if (!world?.web) return null;
  const labs = openDoors(world).filter((one) => one.door === "science").sort((a, b) => b.level - a.level), turn = projects.filter((one) => !one.lab && one.funding !== "paused").findIndex((one) => one.tech === project.tech);
  return turn >= 0 && labs[turn] ? { quality: LAB, spot: labs[turn].place } : null;
};
// How much faster research goes where it is done: in a lab of his where that says it is, in hers where hers is, or at home.
export const researchFaster = (world, { location = "", spot = null } = {}) => { if (!world?.web) return 1; const here = at(world, "science", spot || spotOf(world, location)); return more(FASTER[here.level], here); };
export const ridesFree = (world) => at(world, "science", world?.web ? homeSpot(world) : null).level >= WORLD;

doorsSay({ partyDraws, knownFaster, startsBigger, knownAbroad, friendsLater, labOfHers, researchFaster, ridesFree });
