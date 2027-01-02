/*! Open Historia — who rules a place in space, and what nobody may bring there © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The laws are a scenario's: `age.laws`, { <party>: [keys of goods] }. The engine bans nothing by itself, so a scenario without laws has no smuggling.
// A pirate band keeps no law, whatever is written. Nothing here is told to the AI. Pure.
import { partyOf, partyRead, placesOf, ROAD_PIRATES, YOU } from "./parties.js";
import { otherBy } from "./others.js";
import { ageOf } from "./record.js";

const NONE = Object.freeze([]);
/** Everybody's places as jobs and laws read them: [{ id, name, world, party, kind, partyName, people }]. `kind`: what its owner is ("band", "firm", "power", "you" …). */
export const placesNow = (world, date) => placesOf(world, date).filter(({ at }) => at.world).map((one) => { const read = partyRead(one.owner); return { id: one.id, name: one.name, world: one.at.world, party: one.owner, kind: one.owner === ROAD_PIRATES ? "band" : read?.kind === "other" ? otherBy(world, read.id)?.kind || "" : read?.kind || "", partyName: partyOf(world, one.owner)?.name || "", people: one.people }; });
/** { party, bans: [keys] }, or null where nobody rules. `at`: the id of a place. */
export const lawAt = (world, at, date, places = placesNow(world, date)) => {
  const here = places.find(({ id }) => id === at); if (!here?.party || here.kind === "band") return null;
  const bans = ageOf(world).laws?.[here.party]; return { party: here.party, bans: Array.isArray(bans) ? bans : NONE };
};
/** The price a party has put on the player's head, a row of age.jobs (wanted.js), or null. */
export const priceBy = (world, party, date) => { const { jobs } = ageOf(world); return (Array.isArray(jobs) && jobs.find((one) => one.goal?.target === YOU && one.from === party && one.until > date)) || null; };
/** The price somebody goes by when he comes to them: their own, or one that everybody who keeps a law goes by (`wide`). Pirates go by none but their own. */
export const priceFor = (world, party, date) => { const own = priceBy(world, party, date), read = partyRead(party), { jobs } = ageOf(world); return own || (read && party !== ROAD_PIRATES && !(read.kind === "other" && otherBy(world, read.id)?.kind === "band") && Array.isArray(jobs) && jobs.find((one) => one.wide && one.goal?.target === YOU && one.until > date)) || null; };
export const isBanned = (world, at, key, date, places) => Boolean(lawAt(world, at, date, places)?.bans.includes(key));
