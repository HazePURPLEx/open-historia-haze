/*! Open Historia — police who look through the ship of somebody who docks © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Only at a place whose owner bans something (law.js: a scenario's laws), and never at the player's own. They look through one ship in so many (`j-search`, on the Rules & AI
// page). What they find goes: what is banned there, and what was stolen from that owner. A job those loads were for is lost, and there is a price on the player's head
// (wanted.js). Never the ship, never a fine and never prison. Which ships they look through goes by the day and the place, so doing it over again changes nothing.
// Nothing here is told to the AI. Pure.
import { ruleHolds, ruleNumber } from "../../rules/numbers.js";
import { himOn } from "./him.js";
import { holdOf, withUnloaded } from "./hold.js";
import { goodName, placeCalled, withJobLost } from "./jobs.js";
import { lawAt } from "./law.js";
import { YOU } from "./parties.js";
import { withLanding, withOwnArrival } from "./pilot.js";
import { shipWithHim } from "./shipStays.js";
import { otherFace } from "./stations.js";
import { spacePower } from "../../powerSpace.js";
import { ageOf, told, withAge } from "./record.js";
import { pickOf } from "./waits.js";
import { withPriceSet } from "./wanted.js";

// (With a power that brings luck, fewer; and 0, none at all, where the player deleted what holds that back.)
const oneIn = (world) => { const many = ruleHolds(world, "j-search") ? Math.max(1, Math.round(ruleNumber(world, "j-search") * (spacePower(world, "luck") ? Math.max(1, ruleNumber(world, "fp-police")) : 1))) : 0; return Number.isFinite(many) ? many : 0; };
const looksFor = ({ party, bans }) => (row) => bans.includes(row.key) || row.hot === party;
const said = (world, rows, date) => { const all = new Map(); for (const { key, many } of rows) all.set(key, (all.get(key) || 0) + many); return [...all].map(([key, many]) => `${many} ${many === 1 ? "load" : "loads"} of ${goodName(world, key, date)}`).join(" and "); };
// Whether there is a ship of his to look through, and they do: not while it is at another world, nor behind another face where the player deleted that they still take loads.
const finds = (world, date) => shipWithHim(world, date) && !(otherFace(world) && !ruleHolds(world, "fp-loads"));
/** What police do at a place: { bans: [goods, in words], oneIn, has: the loads aboard they would take, in words, or "" }, or null where nobody is looked through. */
export const policeAt = (world, at, date) => {
  const law = lawAt(world, at, date), many = oneIn(world); if (!law?.bans.length || law.party === YOU || !many) return null;
  return { bans: law.bans.map((key) => goodName(world, key, date)), oneIn: many, has: finds(world, date) ? said(world, holdOf(world).filter(looksFor(law)), date) : "" };
};
/** The player has docked there: { world, found }, `found` the sentences to read, or null where nothing was found. */
export const withSearched = (world, at, date) => {
  const now = policeAt(world, at, date); if (!now?.has || pickOf(`search ${date} ${at}`, now.oneIn) !== 0) return { world, found: null };
  const law = lawAt(world, at, date), fits = looksFor(law), jobs = [...new Set(holdOf(world).filter((row) => fits(row) && row.job).map(({ job }) => job))], row = { on: date, what: "police", id: at, says: `Police at ${placeCalled(world, at, date)} went through your ship and took ${now.has}` };
  const less = jobs.reduce((next, id) => withJobLost(next, id, date).world, withUnloaded(world, fits).world), after = withAge(less, (age) => told(age, row)), priced = otherFace(world) ? { world: after, row: null } : withPriceSet(after, law.party, "found", date); // (Whose head it would be on, nobody knows.)
  return { world: priced.world, found: [row, priced.row].filter(Boolean).map(({ says }) => says) };
};
/** Whether they took something out of the player's ship at that place on that day. */
export const searchedOn = (world, at, date) => ageOf(world).told.some(({ what, id, on }) => what === "police" && id === at && on === date);
/** Landing (pilot.js withLanding), and whoever waits at the dock: as that gives it, with `found` as above. */
export const withDocked = (world, key, when, player = "") => {
  const { date } = when, was = himOn(world, date), down = withLanding(world, key, when, player); if (down.problem || !key || (was?.at === key && was.state === "there")) return down;
  const now = himOn(down.world, date); return now?.at === key && now.state === "there" ? { ...down, ...withSearched(down.world, key, date) } : down;
};

/** He has steered himself to another world (pilot.js withOwnArrival), and is there today: as that gives it, with `found` as above. */
export const withCome = (world, when) => {
  const { date } = when, before = himOn(world, date), come = withOwnArrival(world, when), now = himOn(come.world, date);
  return come.problem || before?.state === "there" || now?.state !== "there" ? come : { ...come, ...withSearched(come.world, now.at, date) };
};

// Whoever comes from another world docks on the day they are there.
export const policePart = Object.freeze({
  key: "police",
  nextDay: (age, from) => (age.him && age.pilot?.hold?.length && age.him.due > from ? age.him.due : ""),
  onDay: (world, day) => { const { him } = ageOf(world); return him?.due === day && himOn(world, day)?.state === "there" ? { world: withSearched(world, him.at, day).world } : { world }; },
});
