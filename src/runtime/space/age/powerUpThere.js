/*! Open Historia — who has a say in space beside him © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For his Power page (Game/GameUI/power/UpThereTab.jsx): who waits for an answer of his, how far the countries have come and where they and the companies have homes, those of his who want something of their own, and
// the peoples he has met. Read off the same records as their cards on the map of space; of a star that is dark to him nothing is in it. Nothing is told to the AI. Pure.
import { ownersOf } from "../owners/books.js";
import { rivalsWaiting } from "../owners/waits.js";
import { sightOf } from "../map/sight.js";
import { normalizeSpace } from "../atWork.js";
import { placeSaid } from "../places.js";
import { asksSaid, factionName, factionsOf, moodSaid } from "./factions.js";
import { hasMet, othersOf, POWERS } from "./others.js";
import { askSaid, asksOf, programmeOf, PROGRAMME_STEPS, programmesOn } from "./programmes.js";
import { coloniesOf } from "./standing.js";
import { starOf } from "./stars.js";

const fold = (name) => String(name || "").trim().toLowerCase(), listed = (names) => (names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0] || ""), FEW = 3;
const homesOf = (world, { space }, date) => coloniesOf({ hisSpace: space }, date).filter(({ place }) => sightOf(world, starOf(place) || "sun", date) !== "dark");
const homesSaid = (homes) => { const places = [...new Set(homes.map(({ place }) => place))].map(placeSaid); return homes.length ? `${homes.length === 1 ? "1 home" : `${homes.length} homes`} on ${listed(places.length > FEW ? [...places.slice(0, FEW - 1), `${places.length - FEW + 1} more`] : places)}` : ""; };

/** What one country has up there, or null: { step, says, since, homes }. `homes`: in a game with others in it, where its people live, in words. */
export const countryUpThere = (world, country, date) => {
  const now = date ? programmeOf(world, country, date) : { step: 0 }, book = ownersOf(world).find(({ name }) => fold(name) === fold(country)), homes = book ? homesSaid(homesOf(world, book, date)) : "";
  return now.step || homes ? { step: now.step, says: now.step ? PROGRAMME_STEPS[now.step] : "", since: now.since || "", homes } : null;
};
/** { asks: [{ id, says, page, pick }], owners: [{ name, says, place }], countries: [{ name, says, homes }], factions: [{ id, name, mood, says }], peoples: [{ id, name, met }] }, the furthest or the most pressing first. */
export const powerUpThere = (world, date) => {
  if (!world?.hisSpace?.age || !date) return { asks: [], owners: [], countries: [], factions: [], peoples: [] };
  const rows = programmesOn(world, date), books = ownersOf(world).filter(({ ref }) => ref !== "you"), land = new Set(rows.map(({ country }) => fold(country)));
  return {
    asks: [
      ...rivalsWaiting(world).map(({ id, says }) => ({ id, says, page: "", pick: "" })),
      ...asksOf(world).map((one) => ({ id: one.id, says: askSaid(one), page: "countries", pick: one.country })),
      ...factionsOf(world).filter(({ wants }) => wants).map((one) => ({ id: one.id, says: `${factionName(world, one)} ${asksSaid(world, one, one.wants, date)}`, page: "factions", pick: one.id })),
    ],
    owners: books.filter(({ name }) => !land.has(fold(name))).map((one) => { const homes = homesOf(world, one, date); return { name: one.name, says: homesSaid(homes), place: homes[0]?.place || "" }; }).filter(({ says }) => says),
    countries: rows.filter(({ programme }) => programme).map(({ country, step }) => ({ name: country, says: PROGRAMME_STEPS[step], homes: countryUpThere(world, country, date)?.homes || "" })),
    factions: factionsOf(world).map((one) => ({ id: one.id, name: factionName(world, one), mood: moodSaid(one), says: one.wants ? asksSaid(world, one, one.wants, date) : "" })),
    peoples: othersOf(world).filter(({ id }) => POWERS[id] && hasMet(world, id, date)).map(({ id, met }) => ({ id, name: POWERS[id].name, met })),
  };
};
/** Whether his Power has a page for space: something of his is up there, or somebody there has to do with him. */
export const hasPowerUpThere = (world, date) => {
  if (!world?.hisSpace?.age || !date) return false;
  return normalizeSpace(world.hisSpace).bases.some(({ closed }) => !closed) || coloniesOf(world, date).length > 0 || asksOf(world).length > 0 || rivalsWaiting(world).length > 0 || factionsOf(world).length > 0 || othersOf(world).some(({ id }) => POWERS[id] && hasMet(world, id, date));
};
