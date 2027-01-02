/*! Open Historia — where his property stands on the map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "2) let the player pick the location" (HazePURPLEx, 2026-12-22): a warehouse, a tower and an island he bought were all
// "London", so they stood in a ring on him (BUGS.md B-38, B-39). A property stands where he clicks the map, land or sea,
// and nowhere until he has: never where an AI says, and nobody is asked. Its spot is kept on the property itself (`lng`,
// `lat`), so a new name or a sale takes it along, and its town is worked out from the click for the AI to read.
//
// Pure, and runs in bare node. The map hands in its towns (Game/Map/placingProperty.js).
import { fileCharacterReply, normalizeCharacter, withHomeFollowed } from "./character.js";
import { normalizePlaceText } from "./placeSearch.js";
import { isProperty } from "./property.js";
import { normalizeVentures } from "./ventures.js";

const finite = (value) => typeof value === "number" && Number.isFinite(value);
const kmBetween = (a, b) => {
  const rad = Math.PI / 180;
  const h = Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lng - a.lng) * rad) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
};
// The town nearest a spot, by name; "" where the map has none.
export const nearestTown = (cities, spot) => {
  let best = null;
  for (const city of cities ?? []) {
    if (!city?.name || !finite(city.lng) || !finite(city.lat)) continue;
    const km = kmBetween(spot, city);
    if (!best || km < best.km) best = { name: String(city.name), km };
  }
  return best?.name || "";
};

// Whether the map has a spot for a property: his click, or a place pinned under its own name (a scenario's, as the room
// in Hackney is, or one the Advisor was asked for before he placed his own).
export const isPlaced = (character, item) => (finite(item?.lng) && finite(item?.lat))
  || (Array.isArray(character?.places) ? character.places : []).some((place) => finite(place?.lng) && finite(place?.lat) && normalizePlaceText(place.name) === normalizePlaceText(item?.name));

// How its place reads: its town, or off that town where it is out at sea. One he wrote himself for a place in that town
// ("Shoreditch, London") is kept the first time.
const placeSaid = (item, { town = "", atSea = false }) => {
  if (atSea) return town ? `Off ${town}` : "At sea";
  const parts = String(item?.location ?? "").split(/[,;]/).map(normalizePlaceText);
  return !town || (!finite(item?.lng) && parts.includes(normalizePlaceText(town))) ? item?.location || "" : town;
};

// The world with a property of his (`id`) at `spot`: { lng, lat, town, atSea }.
export const withPropertyAt = (world, id, spot) => {
  const before = normalizeCharacter(world?.character);
  const item = before.possessions.find((entry) => entry.id === id && isProperty(entry));
  if (!item || !finite(spot?.lng) || !finite(spot?.lat)) return world;
  const after = normalizeCharacter({ ...before, possessions: before.possessions.map((entry) => (entry === item ? { ...entry, lng: spot.lng, lat: spot.lat, location: placeSaid(entry, spot), near: spot.atSea ? spot.town : "" } : entry)) });
  return { ...withHomeFollowed(world, before, after), character: after };
};

// The world with a business of his (`id`, on his sheet or among his ventures) at `spot`, moved from wherever it was shown.
export const withBusinessAt = (world, id, spot) => {
  if (!finite(spot?.lng) || !finite(spot?.lat)) return world;
  const at = { lng: spot.lng, lat: spot.lat }, c = normalizeCharacter(world?.character), v = normalizeVentures(world?.ventures);
  if (c.businesses.some((one) => one.id === id)) return { ...world, character: normalizeCharacter({ ...c, businesses: c.businesses.map((one) => (one.id === id ? { ...one, ...at, location: placeSaid(one, spot) } : one)) }) };
  if (v.ventures.some((one) => one.id === id)) return { ...world, ventures: normalizeVentures({ ...v, ventures: v.ventures.map((one) => (one.id === id ? { ...one, ...at } : one)) }) };
  return world;
};

// The world with where he works (`id`, a job on his sheet) at `spot`: one of his own pins under the name of whoever he works for, which is what the map looks his job up by (lifeOnMap.js).
export const withWorkAt = (world, id, spot) => {
  const c = normalizeCharacter(world?.character), job = c.jobs.find((one) => one.id === id);
  if (!job || !finite(spot?.lng) || !finite(spot?.lat)) return world;
  const name = normalizePlaceText(job.name), had = c.places.find((one) => normalizePlaceText(one.name) === name);
  const pin = { ...(had?.id ? { id: had.id } : {}), name: job.name, near: "", lng: spot.lng, lat: spot.lat };
  return { ...world, character: normalizeCharacter({ ...c, places: [...c.places.filter((one) => normalizePlaceText(one.name) !== name), pin] }) };
};

// The world with a property bought for `buy` and put at `spot` in one go: { name, category, price, upkeep, homeKind, home }
// (`home`: he moves in; `value`: what it is worth, where that isn't what he pays). A second of one name is numbered, or the sheet would count it as two of the first.
export const withPropertyBought = (world, buy, spot, { player = "", date = "" } = {}) => {
  const said = (text) => String(text ?? "").replace(/[|\n]+/g, " ").replace(/\s+/g, " ").trim();
  const have = new Set(normalizeCharacter(world?.character).possessions.map((item) => item.name.toLowerCase()));
  const wanted = said(buy?.name).slice(0, 90);
  let name = wanted;
  for (let n = 2; have.has(name.toLowerCase()); n += 1) name = `${wanted} ${n}`;
  const where = placeSaid(null, spot);
  // i18n-ignore: a record line, read by the game.
  const line = [`[CHARACTER] item add | name: ${name} | category: ${said(buy.category)}`, where && `location: ${where}`, `price: ${buy.price} | value: ${buy.value ?? buy.price} | upkeep: ${buy.upkeep}`, buy.home && "home: yes", buy.homeKind && `kind of place: ${buy.homeKind}`].filter(Boolean).join(" | ");
  const next = fileCharacterReply(world, line, { player, date }).world;
  const made = normalizeCharacter(next?.character).possessions.find((item) => item.name === name);
  return made ? withPropertyAt(next, made.id, spot) : next;
};
