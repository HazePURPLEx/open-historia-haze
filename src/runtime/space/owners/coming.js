/*! Open Historia — somebody else's ships on their way to him, and the day they are there © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Who comes for a land of his, for a price (quarrels.js) or for what he owes (loans.js), as the map of space shows it (map/others.js) and as time stops for it (dueStops.js). Read off those records as they
// are, and nothing is written. Nothing is told to the AI. Pure.
import { addGameDays } from "../../gameDates.js";
import { withThe } from "../../withThe.js";
import { ruleNumber } from "../../rules/numbers.js";
import { homeOf } from "../age/homes.js";
import { roadOn } from "../age/roads.js";
import { HOUSES } from "../age/throneHurn.js";
import { placeSaid } from "../places.js";
import { wholeSaid } from "../coins.js";
import { openBook } from "./books.js";
import { LOAN_NEVER, loanOpen } from "./loans.js";
import { monthsOn, quarrelOpen } from "./quarrels.js";
import { ownerRow } from "./rows.js";

const KESSARI = "other:kessari", HURN = "other:hurn", CARD = { space: { place: "orbit", form: "choices" } };
/** The fleets that come, as rows of fleetsOfOthers: [{ id, party, owner, name, ships, from, to, left, due, engine, flying, comes: true }]. One that hasn't left yet stands at `from`, and has the day it will. */
export const comingTo = (world, date) => {
  if (!world?.spaceShared?.rivals) return []; const one = quarrelOpen(world), owed = loanOpen(world), all = [];
  // (A house of the Hurn sets out as it names its price; the others wait at the Earth for the day that gets them there in time.)
  if (one && one.how === "tribute") all.push({ id: one.id, party: HURN, owner: ownerRow(HURN).name, name: HOUSES.find(({ id }) => id === one.house)?.name || "", ships: one.ships, from: homeOf("hurn"), to: one.place, left: one.since, due: one.due, engine: "" });
  if (one && one.how === "comes") { const { name } = ownerRow(one.by); all.push({ id: one.id, party: one.by, owner: name, name: `Warships of ${withThe(name)}`, ships: one.ships, from: "earth", to: one.place, left: one.leaves, due: one.due, engine: roadOn(openBook(world, one.by), "earth", one.place, one.leaves)?.engine || "" }); }
  if (owed?.comes) all.push({ id: owed.id, party: KESSARI, owner: ownerRow(KESSARI).name, name: "Ruzhan", ships: owed.ships, from: homeOf("kessari"), to: owed.place, left: monthsOn(owed.comes, -Math.max(1, ruleNumber(world, "k-warns"))), due: owed.comes, engine: "" });
  return all.filter(({ due }) => due > date).map((each) => ({ ...each, flying: each.left <= date, comes: true }));
};
/** The last day on which he can still do something about each: [{ id, date, name, go }]. */
export const lastDays = (world, date) => {
  if (!world?.spaceShared?.rivals) return []; const owed = loanOpen(world);
  return [
    ...comingTo(world, date).map(({ id, name, to, due }) => ({ id: `due:comes:${id}`, date: addGameDays(due, -1), name: `${name}, tomorrow at ${placeSaid(to)}`, go: CARD })),
    ...(owed && !owed.comes && owed.due !== LOAN_NEVER ? [{ id: `due:owed:${owed.id}`, date: addGameDays(owed.due, -1), name: `Last day to pay the Kessari ${wholeSaid(owed.back)}`, go: CARD }] : []),
  ];
};
