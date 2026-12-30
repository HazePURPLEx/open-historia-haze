/*! Open Historia — what he has of the near stars © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// `age.stars`: { <star>: { seen, gate } }, and `sun` for the Sun's own gate. The stars and their worlds are stars.js's, the same for everybody; this is
// what is his: where a ship of his has been (`seen`, the first day), and where a ring stands (`gate`, the day it opens). A telescope shows how big a
// world is and what it looks like; what it is good for is known once a ship has been to its star, or from the Star Map (of the ten nearest, from the Great Telescope). Ships go there by the fleets' own orders (fleets.js), and
// an Ark that comes where nobody lives founds a colony there. EVERY SIZE HERE IS A FIRST GUESS. Nothing is told to the AI. Pure.
import { devModeOn } from "../../devMode.js";
import { addGameDays } from "../../gameDates.js";
import { AGE_ENGINE_KEYS, AGE_ENGINES } from "../orbits.js";
import { coloniesOf } from "./colony.js";
import { payCredits } from "./credits.js";
import { fleetAt, fleetsOf } from "./fleets.js";
import { knows } from "./knows.js";
import { NOVA_STAR } from "./novaWorld.js";
import { ageOf, told, withAge, withAgeOn } from "./record.js";
import { isFar, STARS, starNamed, starOf, worldsRound } from "./stars.js";
import { vaultSince } from "./vault.js";

// The technology he wants before a ship can leave for a star, or "" where he has one (a Torch takes a life to get to one).
export const engineNeeds = (world, date) => (AGE_ENGINE_KEYS.slice(1).some((key) => knows(world, AGE_ENGINES[key].tech, date)) ? "" : "Antimatter Engine");
const rowOf = (world, star) => ageOf(world).stars[star || "sun"] || {};
export const seenOn = (world, star, date = "") => { const { seen } = rowOf(world, star); return seen && (!date || seen <= date) ? seen : ""; };
/** The same, and a star round which people of his live has been seen as well, however they came there. */
export const beenOn = (world, star, date = "") => seenOn(world, star, date) || coloniesOf(world, date).filter((one) => starOf(one.place) === star).map(({ since }) => since).sort()[0] || "";
// Whether he knows what a star's worlds are good for: a ship of his has been, or he has the Star Map, which tells it of every star; or it is one of the
// ten nearest, and he has the Great Telescope.
const NEAREST = new Set([...STARS].sort((a, b) => a.ly - b.ly).slice(0, 10).map(({ key }) => key));
export const goodKnown = (world, star, date) => Boolean(beenOn(world, star, date)) || knows(world, "Star Map", date) || (NEAREST.has(star) && knows(world, "Great Telescope", date));
// The day a star's ring opens, or opened.
export const gateOn = (world, star) => rowOf(world, star).gate || "";
export const gateOpen = (world, star, date) => { const on = gateOn(world, star); return Boolean(on) && on <= date; };

// --- What a few of them give ------------------------------------------------------------------------------------------------------------------------------
// Those there is only one of make all his space research a tenth faster, each, from the day a ship of his gets there.
export const wondersSeen = (world, date) => { const { stars } = ageOf(world); let n = 0; for (const key in stars) if (starNamed(key)?.wonder && seenOn(world, key, date)) n += 1; return n; };

// --- A ship gets there (fleets.js) -------------------------------------------------------------------------------------------------------------------------------
const WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"];
// The first of his at a star: { world, row }, `row` what is told of it, or null where he has been before.
export const withSeen = (world, star, fleet, day) => {
  const one = starNamed(star); if (!one || seenOn(world, star)) return { world, row: null };
  if (one.hidden) return { world: withAge(world, (age) => ({ stars: { ...age.stars, [star]: { ...age.stars[star], seen: day } } })), row: { on: day, what: "star", id: star, place: star, fleet: fleet.id, says: `${fleet.name} is over ${worldsRound(star)[0].name}: seas, forests, and nobody at all` } };
  const worlds = worldsRound(star), green = worlds.find(({ kind }) => kind === "green"), sea = worlds.find(({ kind }) => kind === "sea");
  const more = green ? `, and ${green.name} has air, seas and forests` : sea ? `, and ${sea.name} is one great sea` : one.wonder ? ", and nothing like it anywhere near" : "";
  return { world: withAge(world, (age) => ({ stars: { ...age.stars, [star]: { ...age.stars[star], seen: day } } })), row: { on: day, what: "star", id: star, place: star, fleet: fleet.id, says: `${fleet.name} is the first ship at ${one.name}: ${(WORDS[worlds.length] || String(worlds.length)).toLowerCase()} worlds${more}` } };
};

// --- The gates ------------------------------------------------------------------------------------------------------------------------------------------------------
// A ring at the Sun and one at a star, and whole fleets step through on the day they set off. The one at a star has to be brought: a fleet of his has
// to be there. With rings at two stars it is one step between those too.
const GATE = 2e10, GATE_DAYS = 30;
export const gatePrice = () => GATE;
export const gateFleets = (world, star, date) => fleetsOf(world).filter((one) => { const now = fleetAt(world, one.id, date); return now.state !== "flying" && starOf(now.from) === star; });
export const withGate = (world, player, star, when) => {
  const { date } = when, one = starNamed(star), sun = star === "sun";
  if ((!one && !sun) || (one?.hidden && !vaultSince(world, date))) return { world, problem: "Choose a star." };
  if (!knows(world, "Star Gates", date)) return { world, problem: "You need Star Gates first." };
  if (gateOn(world, star)) return { world, problem: gateOpen(world, star, date) ? "There is a gate there already." : "It is being built." };
  if (!sun && !gateFleets(world, star, date).length) return { world, problem: "A fleet of yours has to bring the ring there first." };
  const paid = payCredits(world, player, GATE, `The gate at ${sun ? "the Sun" : one.name}`, date), on = addGameDays(date, GATE_DAYS);
  return paid.problem ? { world, problem: paid.problem } : { world: withAgeOn(paid.world, date, (age) => ({ stars: { ...age.stars, [star]: { ...age.stars[star], gate: on } } })), on };
};

// --- For the page ----------------------------------------------------------------------------------------------------------------------------------------------------
// Everything of his at each star, those of the galaxy's regions he has to do with among them (farStars.js), in one going over: { <star>: { seen, gate, people, colonies, fleets } }, the Sun's under "sun", and Nova Prime's from the day he knows of it (nova.js).
export const hisStars = (world, date) => {
  const { stars, colonies } = ageOf(world), theirs = [...Object.keys(stars), ...colonies.map((one) => starOf(one.place)), ...fleetsOf(world).map((one) => starOf(fleetAt(world, one.id, date).from))].filter(isFar);
  const all = Object.fromEntries([...STARS.map(({ key }) => key), ...(vaultSince(world, date) ? [NOVA_STAR.key] : []), "sun", ...theirs].map((key) => [key, { seen: seenOn(world, key, date), gate: gateOn(world, key), people: 0, colonies: [], fleets: [] }]));
  for (const one of coloniesOf(world, date)) { const row = all[starOf(one.place)]; if (row) { row.colonies.push(one); row.people += one.people; row.seen ||= one.since; } }
  for (const one of fleetsOf(world)) { const now = fleetAt(world, one.id, date); if (now.state !== "flying") all[starOf(now.from)]?.fleets.push(one); }
  return all;
};

// The same of any one star.
export const hisStar = (world, star, date) => hisStars(world, date)[star] || { seen: seenOn(world, star, date), gate: gateOn(world, star), people: 0, colonies: [], fleets: [] };
// The worlds a fleet can be sent to from a list: those round stars where a ship of his has been. (Any other is pressed on the map; in Dev mode all are listed.)
export const hisWorlds = (world, date) => [...STARS.map(({ key }) => key), ...Object.keys(ageOf(world).stars).filter(isFar)].filter((key) => devModeOn(world) || seenOn(world, key, date)).flatMap((key) => worldsRound(key).map((one) => one.key));

// --- Its days (parts.js) -----------------------------------------------------------------------------------------------------------------------------------------------
export const STAR_GATES = Object.freeze({
  key: "stars",
  nextDay: (age, from) => Object.values(age.stars).map((one) => one?.gate || "").filter((on) => on > from).sort()[0] || "",
  // (`from` is a day that was worked out already: each gate opens once.) A fleet still on its way there is fetched on through it: its engine is looked over again.
  onDay: (world, day, { from }) => {
    const opened = Object.entries(ageOf(world).stars).filter(([, one]) => one?.gate > from && one.gate <= day).map(([star, one]) => ({ on: one.gate, what: "gate", id: star, says: `The gate at ${star === "sun" ? "the Sun" : starNamed(star)?.name} is open` }));
    return opened.length ? { world: withAge(world, (age) => ({ ...told(age, ...opened), fleets: age.fleets.map((one) => (one.leg && (starOf(one.leg.from) || starOf(one.leg.to)) ? { ...one, knew: "" } : one)) })), happened: opened } : { world };
  },
  moved: (was, now) => Object.entries(now.stars).filter(([star, one]) => one?.gate && !was.stars[star]?.gate).map(([star]) => `A gate begun at ${star === "sun" ? "the Sun" : starNamed(star)?.name}`),
});
