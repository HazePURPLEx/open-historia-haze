/*! Open Historia — what a name leads to © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One kind of link for each thing the records keep, a person, a company, a place, a law, a vote, an event and the rest (Link.jsx): { kind,
// id, name, country }. What it leads to is
// found by the records' own ids and names, as they are kept, and never by looking for a name in what is written. "null" where the game keeps
// nothing of it: then a name is only a name. Pure.
import { lawsOf } from "../../../runtime/laws.js";
import { castOf, inPowerNamed, inPowerWhere } from "../../../runtime/inPower/index.js";
import { regionNow } from "../../../runtime/regions/moved.js";
import { tableProvince } from "../../../runtime/regions/provinces.js";
import { votesOf } from "../../../runtime/votes.js";
import { companyKey, ventureKey } from "../business/keys.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLowerCase();
const theOne = (rows, { id, name }) => (clean(id) && list(rows).find((row) => clean(row?.id) === clean(id))) || (clean(name) && list(rows).find((row) => fold(row?.name ?? row?.title) === fold(name))) || null;

const FINDS = {
  // Somebody he knows has a page of their own; somebody in power, where they are in power (`country`).
  person: (world, link, { date }) => {
    const known = theOne(world?.circle?.people, link) || theOne(world?.household?.people, link);
    if (known) return { screen: "people", name: clean(known.name) };
    const country = clean(link.country) || inPowerWhere(link.name), inPower = country && (theOne(castOf(country, date), link) || (clean(link.country) ? null : inPowerNamed(link.name)));
    return inPower ? { screen: "power", place: country, tab: "politicians", person: inPower.id } : null;
  },
  // A company he runs himself, and one of the group's (`of` "company": his company, where what it sells may have the same name).
  company: (world, link) => {
    const sold = link.of !== "company" && theOne(world?.ventures?.ventures, link), firm = !sold && theOne(world?.character?.businesses, link);
    return sold ? { screen: "business", tab: "corporation", one: ventureKey(sold.id) } : firm ? { screen: "business", tab: "corporation", one: companyKey(firm.name) } : null;
  },
  // A province by its id ("France|Corsica"), or by its name in a country it was made in; a country by its name, or the one it has now, while it
  // holds land; or a spot on the globe.
  place: (world, link) => {
    const country = clean(link.country), name = clean(link.name), province = tableProvince(regionNow(clean(link.id))) || (country && name ? tableProvince(regionNow(`${country}|${name}`)) : null);
    if (province) return { screen: "map", province: province.id };
    if (Math.abs(link.lng) <= 180 && Math.abs(link.lat) <= 90 && [link.lng, link.lat].every(Number.isFinite)) return { screen: "map", lng: link.lng, lat: link.lat, ...(link.zoom > 0 ? { zoom: link.zoom, spot: link.spot === true } : {}) };
    const said = fold(name || country), held = world?.regionOwnershipOverrides;
    const kept = said && Object.keys(world?.politicalActors?.byPolity || {}).find((one) => fold(one) === said || fold(world?.polityOverrides?.[one]?.name) === said);
    return kept && (!held || Object.values(held).includes(kept)) ? { screen: "map", country: kept } : null;
  },
  law: (world, link) => { const law = clean(link.country) && theOne(lawsOf(world?.laws || [], link.country), link); return law ? { screen: "power", place: law.country, tab: "votes" } : null; },
  vote: (world, link, { beats }) => { const vote = theOne(votesOf(world, beats), link); return vote?.country ? { screen: "power", place: vote.country, tab: "votes" } : null; },
  // Somebody in power, as they are on Power, whoever he knows them as.
  office: (world, link, { date }) => { const one = theOne(castOf(clean(link.country), date), link); return one ? { screen: "power", place: clean(link.country), tab: "politicians", person: one.id } : FINDS.place(world, { country: link.country }); },
  // What one of his people leads to: a plan with them, a deal, one of his cults, a Mirror's own page, his children.
  plan: (world, link) => (theOne(world?.schedule?.plans, link) ? { screen: "plan", tab: "week" } : null),
  research: (world, link) => (list(world?.science?.research).some((one) => fold(one?.tech) === fold(link.name)) ? { screen: "science", tab: "working" } : null),
  build: (world, link) => (theOne(world?.character?.builds, link) ? { screen: "science", tab: "workshop" } : null),
  deal: (world, link) => (theOne(world?.deals?.deals, link) ? { screen: "business", tab: "deals" } : null),
  cult: (world, link) => (theOne(world?.household?.cults, link) ? { screen: "people", tab: "followers" } : null),
  mirror: (world, link) => (list(world?.household?.mirrors).some((one) => one?.form && one.form === clean(link.id)) ? { screen: "you", tab: `hers-${clean(link.id)}` } : null),
  enemy: (world, link) => (theOne(world?.character?.rivals, link) ? { screen: "you", tab: "ledger" } : null),
  identity: (world, link) => (theOne(world?.character?.identities, link) ? { screen: "you", tab: "identities" } : null),
  property: (world, link) => (theOne(world?.character?.possessions, link) ? { screen: "you", tab: "properties" } : null),
  family: () => ({ screen: "people", tab: "home" }),
  // (An event is only ever named by its id: two can have one title. `events`: those the game keeps.)
  event: (world, link, { events }) => (clean(link.id) && list(events).some((one) => clean(one?.id) === clean(link.id)) ? { screen: "events", event: clean(link.id) } : null),
};
export const LINK_KINDS = Object.freeze(Object.keys(FINDS));
export const spotOf = (world, link, { date = "", beats = [], events = [] } = {}) => (Object.hasOwn(FINDS, link?.kind ?? "") ? FINDS[link.kind](world, link, { date, beats, events }) : null);
