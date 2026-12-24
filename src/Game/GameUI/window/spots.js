/*! Open Historia — what a name leads to © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One kind of link for a person, a company, a place, a law, a vote and an event (Link.jsx): { kind, id, name, country }. What it leads to is
// found by the records' own ids and names, as they are kept, and never by looking for a name in what is written. "null" where the game keeps
// nothing of it: then a name is only a name. Pure.
import { lawsOf } from "../../../runtime/laws.js";
import { castOf } from "../../../runtime/inPower/index.js";
import { tableProvince } from "../../../runtime/regions/provinces.js";
import { votesOf } from "../../../runtime/votes.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLowerCase();
const theOne = (rows, { id, name }) => (clean(id) && list(rows).find((row) => clean(row?.id) === clean(id))) || (clean(name) && list(rows).find((row) => fold(row?.name ?? row?.title) === fold(name))) || null;

const FINDS = {
  // Somebody he knows has a page of their own; somebody in power, where they are in power (`country`).
  person: (world, link, { date }) => {
    const known = theOne(world?.circle?.people, link) || ["brides", "girlfriends", "contacts", "lovers"].map((kept) => theOne(world?.household?.[kept], { name: link.name })).find(Boolean);
    if (known) return { screen: "people", person: clean(known.name) };
    const inPower = clean(link.country) && theOne(castOf(clean(link.country), date), link);
    return inPower ? { screen: "power", place: clean(link.country), tab: "politicians", person: inPower.id } : null;
  },
  // Where somebody is in power, whether he knows them or not.
  office: (world, link, { date }) => { const politician = theOne(castOf(clean(link.country), date), link); return politician ? { screen: "power", place: clean(link.country), tab: "politicians", person: politician.id } : null; },
  followers: () => ({ screen: "people", tab: "followers" }),
  week: () => ({ screen: "week" }),
  // A company he runs himself, and one of the group's.
  company: (world, link) => {
    if (theOne(world?.ventures?.ventures, link)) return { screen: "character", tab: "ventures" };
    return theOne(world?.character?.businesses, link) ? { screen: "character", tab: "corporation" } : null;
  },
  // A province by its id ("France|Corsica"), a country by its name, or a spot on the globe.
  place: (world, link) => {
    const province = tableProvince(clean(link.id));
    if (province) return { screen: "map", province: province.id };
    if (Number.isFinite(link.lng) && Number.isFinite(link.lat)) return { screen: "map", lng: link.lng, lat: link.lat };
    const country = clean(link.country || link.name), kept = Object.keys(world?.politicalActors?.byPolity || {}).find((one) => fold(one) === fold(country));
    return kept ? { screen: "map", country: kept } : null;
  },
  law: (world, link) => (clean(link.country) && theOne(lawsOf(world?.laws || [], link.country), link) ? { screen: "power", place: clean(link.country), tab: "votes" } : null),
  vote: (world, link, { beats }) => { const vote = theOne(votesOf(world, beats), link); return vote?.country ? { screen: "power", place: vote.country, tab: "votes" } : null; },
  // (An event is only ever named by its id: two can have one title.)
  event: (world, link) => (clean(link.id) ? { screen: "events", event: clean(link.id) } : null),
};
export const LINK_KINDS = Object.freeze(Object.keys(FINDS));
export const spotOf = (world, link, { date = "", beats = [] } = {}) => (Object.hasOwn(FINDS, link?.kind ?? "") ? FINDS[link.kind](world, link, { date, beats }) : null);
