/*! Open Historia — what a woman of his in politics does for him © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The politics door of the Architect's web (docs/integration/the-architect/plan.md, part 4): what he does for a side in a vote counts more where
// she is, 10% in her town or borough, 20% in her region, 30% in her country, and half as much again with a second beside her. At the national
// level a law he wants is put forward: she carries it for him. On top of his own stats, and said to nobody. Pure.
import { doorAt, NATIONAL, openerOf } from "./theWeb.js";
import { addedBy, atDoor, placeSaid } from "./webPlaces.js";

const PUSH_ADDS = Object.freeze([0, 0.1, 0.2, 0.3, 0.3]);
const adds = ({ level, strength }) => PUSH_ADDS[level] * strength;

// How many times over what he did counts in a vote: 1 with nobody there. `place`: the one region he did it in, or "". A seat of one town, or
// a mayor's office, is won in that town.
export const pushedBy = (world, vote, place = "") => {
  if (!vote?.country || !atDoor(world, "politics").length) return 1;
  const said = vote.city || vote.race?.town || vote.race?.place || place, spot = said ? placeSaid(world, said, vote.country) : null;
  return 1 + addedBy(world, "politics", vote.country, adds, spot?.country === vote.country ? spot : null);
};
// Whoever of them would put a law of his forward in a country: her name, or "".
export const carriesLaw = (world, country) => {
  const { level, women } = atDoor(world, "politics").length ? doorAt(world, "politics", { country }) : { level: 0, women: [] };
  return level >= NATIONAL ? women.map((id) => openerOf(world, id)).filter(Boolean).sort((a, b) => b.level - a.level)[0]?.name || "" : "";
};
