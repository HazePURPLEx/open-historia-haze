/*! Open Historia — what stands on a world, and in which of its lands © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Several colonies and bases of his can stand on one world, each in a land of its own (lands.js), beside the bases of countries. Whoever asks for "the
// colony there" asks here for the one in a land, or for all of them. Pure.
import { isGameDate } from "../../gameDates.js";
import { spaceBodyOf } from "../../markerFamily.js";
import { SPACE_SITES } from "../../spaceSites.js";
import { surfacePlaceOf } from "../../spaceSurface.js";
import { baseOn, handedOver, normalizeSpace } from "../atWork.js";
import { seedOf } from "./madeGround.js";
import { landsOn, landWhere, standsAt } from "./lands.js";
import { emptiedOn, isGone } from "./gone.js";
import { programmeBases } from "./programmes.js";
import { vaultOf } from "./vault.js";
import { coloniesOf, stageOf, STAGES } from "./standing.js";
import { leftWith } from "./theirs.js";

const clean = (value) => String(value ?? "").trim(), idOf = (one) => clean(one?.id) || clean(one?.name);
/** Everything of his on a world, on a day or (with none) ever begun, the ones on their way too: [{ id, name, people, since, land, lng, lat, colony, left }], `colony` false for a base, `also` the lands a colony round another star has gone on to, [{ id, on }] (standing.js wideOf), `left` the faction that has gone its own way with it (theirs.js). */
export const homesOn = (world, place, date = "") => {
  if (place === "orbit") return [];
  const row = (one, people, colony, marker = null) => { const { land, lng, lat } = standsAt(one, marker && surfacePlaceOf(marker)); return { id: one.id, name: one.name, people, since: one.since, colony, land: land?.id || "", lng, lat, ...(colony && one.lands?.length ? { also: one.lands.filter(({ on }) => !date || on <= date) } : {}), ...(colony && leftWith(world, one.id) ? { left: leftWith(world, one.id).id } : {}) }; };
  const bases = normalizeSpace(world?.hisSpace).bases.filter((one) => one.place === place && !one.colony && !handedOver(one, date) && (!one.closed || (date && one.closed > date)) && (!date || one.since <= date));
  return [...coloniesOf(world, date).filter((one) => one.place === place).map((one) => row(one, one.people, true)), ...bases.map((one) => row(one, baseOn(one, date || one.since)?.people || one.people, false, one.marker ? (world?.markers || []).find((each) => idOf(each) === one.marker) : null))];
};
/** Whether one of homesOn's stands in a land: where it began, or where it has gone on to. */
export const standsIn = (one, land) => one.land === land || Boolean(one.also?.some(({ id }) => id === land));
/** The one of his in a land, there already or on its way, or null. */
export const homeAt = (world, place, land) => (land && homesOn(world, place).find((one) => standsIn(one, land))) || null;
/** The lands of a world nobody of his is in. */
export const freeLands = (world, place) => { if (isGone(world, place)) return []; const homes = homesOn(world, place); return landsOn(place).filter(({ id }) => !homes.some((one) => standsIn(one, id))); };

// Not one that is only planned, or that is gone.
const GONE = new Set(["planned", "abandoned", "destroyed"]), HALF = new Set(["under_construction", "inactive"]);
// What everybody else with a book of their own has on a world (owners/books.js), by who it is: [{ id, name, owner, party, note, from, land, lng, lat, asked }]. `asked`: the day it was booked, as
// the shared record of who was where first has it. Read once for each of their records.
const theirHomes = new WeakMap();
const homesOf = (world, space, place) => { if (!space) return []; if (!theirHomes.has(space)) theirHomes.set(space, new Map()); const had = theirHomes.get(space); if (!had.has(place)) had.set(place, homesOn({ hisSpace: space, markers: world?.markers }, place)); return had.get(place); };
export const claimKey = (place, land) => `${place}:${land}`;
export const bookLands = (world, place) => Object.entries(world?.spaceOwners || {}).flatMap(([party, { name, space }]) => homesOf(world, space, place).flatMap((one) => [{ id: one.land, on: one.since }, ...(one.also || [])].map(({ id: land, on }, n) => ({
  id: `${party}:${one.id}${n ? `:${land}` : ""}`, name: one.name, owner: name, party, note: "", from: on, land, lng: one.lng, lat: one.lat, asked: world.spaceShared?.claims?.[claimKey(place, land)]?.on || on,
}))));
// The bases of the countries' own programmes, each in a land of its own: where nobody was the day it came, and always the same one. (One the story gave a base there has that.)
const theirOwn = (world, place, date, story) => {
  const rows = date ? programmeBases(world, place, date).filter(({ country }) => !story.some(({ owner }) => owner === country)) : []; if (!rows.length) return [];
  const books = bookLands(world, place), all = landsOn(place), homes = homesOn(world, place), taken = new Set(story.map(({ land }) => land));
  // (They take a quarter of a world between them, so that there is always somewhere left for him: whoever comes after that builds beside one that is there.)
  const most = Math.ceil(all.length / 4), first = [];
  return rows.map(({ country, on, name }, n) => {
    if (n >= most) { const { id, lng, lat } = first[n % most]; return { id: `programme:${place}:${country}`, name, owner: country, note: "", from: on, land: id, lng: lng + 1.5 * (Math.floor(n / most) % 3), lat: lat - 1.5 * Math.ceil(n / most / 3) }; }
    const free = all.filter(({ id }) => !taken.has(id) && !homes.some((one) => one.land === id && one.since <= on) && !books.some((one) => one.land === id && one.asked <= on)), { id, lng, lat } = (free.length ? free : all)[seedOf(`${place}:${country}`) % (free.length || all.length)]; taken.add(id); first.push({ id, lng, lat });
    return { id: `programme:${place}:${country}`, name, owner: country, note: "", from: on, land: id, lng, lat };
  });
};
/** The bases countries and companies have on the Moon and Mars, and those the story built him that he doesn't run yet: [{ id, name, owner, note, from, land, lng, lat }], `from` the day it was founded, with `faint` on one that isn't working. With a day, those of the countries' own programmes too. Those of whoever has a book of their own stand there from the day they work, or with `booked` from the day they are ordered, as whoever looks for a free land has to know. */
export const othersOn = (world, place, date = "", { booked = false } = {}) => {
  const books = world?.spaceOwners && !isGone(world, place, date) ? bookLands(world, place).filter(({ from }) => booked || !date || from <= date) : [], there = nearOn(world, place, date);
  return books.length ? [...there, ...books.filter(({ land, from }) => { const on = emptiedOn(world, place, land); return !on || from > on || (date && date < on); })] : there;
};
const nearOn = (world, place, date) => {
  if (!SPACE_SITES[place] || isGone(world, place, date)) return [];
  const his = new Set(normalizeSpace(world?.hisSpace).bases.map((one) => one.marker).filter(Boolean));
  const story = (world?.markers || []).filter((one) => spaceBodyOf(one) === place && clean(one?.name) && !GONE.has(clean(one?.status).toLowerCase()) && !clean(one?.id).startsWith("his-space:") && !his.has(idOf(one))).map((one) => { const { lng, lat } = surfacePlaceOf(one); return { id: idOf(one), name: clean(one.name), owner: clean(one.ownerCode), note: clean(one.note), from: isGameDate(one.foundedAt) ? one.foundedAt : "", land: landWhere(place, lng, lat)?.id || "", lng, lat, ...(HALF.has(clean(one.status).toLowerCase()) ? { faint: true } : {}) }; });
  // (What stood in a region the day a weapon of his emptied it is no more: weapons.js.)
  return [...story, ...theirOwn(world, place, date, story)].filter(({ land, from }) => { const on = emptiedOn(world, place, land); return !on || from > on || (date && date < on); });
};
// Who a land belongs to, by who is in it: he, wherever he has anybody; those of his who have gone their own way, where only they are; else whoever has the most bases there that work, the first of those with as many.
// (Where others have a book of their own, whoever's base there worked first has it, and a handful of people of his set down beside it don't change that; of two on one day, a draw that is always the same. What a
// war has settled stands before all of it.)
const heldBy = (his, others, world = null, place = "", land = "") => {
  if (world?.spaceOwners && land) {
    const won = world.spaceShared?.lands?.[claimKey(place, land)]?.by, all = [...his.map((one) => ({ on: one.since, by: one.left ? { kind: "left", name: one.left } : { kind: "his", name: "" }, party: "you" })), ...others.filter(({ owner, faint }) => owner && !faint).map((one) => ({ on: one.from, by: { kind: "other", name: one.owner }, party: one.party || `country:${one.owner}` }))];
    const draw = ({ party }) => seedOf(`${place}:${land}:${party}`); return (all.find(({ party }) => party === won) || all.reduce((best, one) => (!best || one.on < best.on || (one.on === best.on && draw(one) < draw(best)) ? one : best), null))?.by || { kind: "", name: "" };
  }
  if (his.length) return his.every(({ left }) => left) ? { kind: "left", name: his[0].left } : { kind: "his", name: "" };
  const many = new Map(); for (const { owner, faint } of others) if (owner && !faint) many.set(owner, (many.get(owner) || 0) + 1); const most = [...many].reduce((best, one) => (one[1] > best[1] ? one : best), ["", 0])[0];
  return most ? { kind: "other", name: most } : { kind: "", name: "" };
};
/** { kind, name }: "his"; "left" and which faction, for those of his who rule themselves; "other" and whose, for a country's or a company's; or "" where it is nobody's. */
export const holderOf = (world, place, land, date) => heldBy(homesOn(world, place, date).filter((one) => standsIn(one, land)), othersOn(world, place, date).filter((one) => one.land === land), world, place, land);

export const HIS_COLOUR = "#e0b04c", LEFT_COLOUR = "#6bccbd";
/**
 * What is drawn on a globe on a day, a row for each of its lands: { id, name, good, near, lng, lat, edge, his, others, people, holder, colour }.
 *   his      [{ id, name, people, colony, lng, lat }], with `size` for a colony, 0 (a camp) to 5 (a homeworld), for its lights; `due` for one on its way; `wide` where a colony has only gone on to, its people counted where it began
 *   others   othersOn's       holder  holderOf's       people  his there       colour  its holder's, "" where it is nobody's
 * What stands in no land (a base of the story's on a world with no map, or the Vault, `vault` true and for him alone) has a row of its own, with no id. `colourOf(owner)`: a country's own colour.
 */
export const spotsSeen = (world, place, date, { colourOf = () => "" } = {}) => {
  const own = homesOn(world, place), theirs = othersOn(world, place, date);
  const row = (land, his, others) => {
    const holder = heldBy(his.filter((one) => one.since <= date), others, world, place, land.id);
    return { ...land, his: his.map(({ since, land: _land, also: _also, ...one }) => ({ ...one, ...(one.colony ? { size: STAGES.indexOf(stageOf(one.people)) } : {}), ...(since > date ? { due: since } : {}) })), others, people: his.reduce((sum, one) => sum + (one.since <= date && !one.wide ? one.people : 0), 0), holder, colour: holder.kind === "his" ? HIS_COLOUR : holder.kind === "left" ? LEFT_COLOUR : holder.kind ? colourOf(holder.name) : "" };
  };
  const { lng, lat, ...vault } = vaultOf(world) || {}, alone = (name, at, his, others) => row({ id: "", name, good: "", near: "", lng: at.lng, lat: at.lat, edge: null }, his, others);
  return [...landsOn(place).map(({ beside: _beside, named: _named, ...land }) => row(land, own.flatMap((one) => (one.land === land.id ? [one] : one.also?.some(({ id, on }) => id === land.id && on <= date) ? [{ ...one, wide: true, lng: land.lng, lat: land.lat }] : [])), theirs.filter((one) => one.land === land.id))), ...own.filter((one) => !one.land).map((one) => alone(one.name, one, [one], [])), ...theirs.filter((one) => !one.land).map((one) => alone(one.name, one, [], [one])), ...(vault.place === place ? [{ ...alone("The Vault", { lng, lat }, [], []), vault: true }] : [])];
};
