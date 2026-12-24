/*! Open Historia — the world a new game starts from © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The pure part of the new game picker (GameUI/libraryBar.jsx): which
// countries a scenario offers, and the world a game led by an invented faction
// or by a group starts with. The picker reads the new game's world (seeded
// from its scenario), merges the player's polity into it and writes it back
// whole; a merge that dropped anything here would wipe every other country
// from the first save of the campaign.
import { isContactNotCountry } from "./contacts.js";
import { normalizeGroups } from "./groups.js";

// Owner codes that are no country anyone can play: no-data and disputed
// placeholders in the stock world.
const TECHNICAL_OWNER_CODES = new Set([
  "NA",
  "XCA",
  "Z01",
  "Z02",
  "Z03",
  "Z04",
  "Z05",
  "Z06",
  "Z07",
  "Z08",
  "Z09",
]);

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;
const FALLBACK_COLOR = "#a1a1aa";

// Build the start-country list for a scenario: only the factions that actually
// exist in it (world.ownerCodes), named as era polities where defined. Falls
// back to every country for scenarios without an owner list.
export const buildScenarioCountryOptions = (world, allCountries, nameOverrides = {}) => {
  const entries = Array.isArray(allCountries) ? allCountries : [];
  const entriesByCode = new Map();
  for (const entry of entries) {
    const code = String(entry?.code ?? "").trim();
    const name = String(entry?.name ?? "").trim();
    if (!code || !name || TECHNICAL_OWNER_CODES.has(code)) continue;
    const existing = entriesByCode.get(code);
    if (!existing || existing.name === code) entriesByCode.set(code, { code, name });
  }
  const list = [...entriesByCode.values()];
  const ownerCodes = Array.isArray(world?.ownerCodes) ? world.ownerCodes : null;
  const nameByCode = new Map(list.map((entry) => [entry.code, entry.name]));
  const polity = world?.polityOverrides ?? {};
  const overrides = nameOverrides ?? {};
  const resolveOption = (code, fallbackName = code) => {
    const scenarioName = overrides[code] || overrides[fallbackName];
    const polityName = polity[code]?.name;
    return {
      code,
      name: (polityName && polityName !== code ? polityName : null) || scenarioName || fallbackName,
    };
  };
  // ownerCodes lists only owners that hold territory (it is the deduped values of
  // regionOwnershipOverrides). A LANDLESS faction — a polity that owns no regions,
  // e.g. a government-in-exile — is defined in polityOverrides but appears in no
  // ownership override, so it would never reach this list. Union the two: a
  // faction is playable if it holds land OR exists as a polity. The map surface
  // needs no change — a landless faction has nothing to click, and the list
  // button is selection enough.
  const codes = new Set(ownerCodes && ownerCodes.length ? ownerCodes : list.map((e) => e.code));
  for (const code of Object.keys(polity)) codes.add(code);
  // (Somebody he writes to is kept among them too, JAX: no country, unless land is theirs.)
  const holds = new Set(Object.values(world?.regionOwnershipOverrides ?? {}));
  const options = [...codes]
    .filter((code) => !TECHNICAL_OWNER_CODES.has(code) && (holds.has(code) || !isContactNotCountry(world, code)))
    .map((code) => resolveOption(code, nameByCode.get(code) || code));
  return options
    .sort((left, right) => left.name.localeCompare(right.name));
};

// Whether a player country typed into the editor is one the map offers
// (buildScenarioCountryOptions), by its key or its shown name, exactly: the
// HUD, diplomacy and every turn key on this string, and a typo makes the
// player a polity that owns nothing. Blank, or no list to check against, is
// not flagged.
export const isOfferedCountry = (value, options) => {
  const wanted = String(value ?? "").trim();
  const list = Array.isArray(options) ? options : [];
  if (!wanted || !list.length) return true;
  return list.some((option) => option.code === wanted || option.name === wanted);
};

// The world a new game's details (loadGameDetails) hold, to merge the player's
// polity into. A read that failed must stop the start: merged into an empty
// world and written back whole, it replaced the seeded world with the player's
// polity alone, and the campaign began on an empty map.
export const seededWorldOf = (details, name) => {
  const world = details?.data?.world;
  if (!world || typeof world !== "object" || Array.isArray(world)) {
    throw new Error(`The game was created, but its world could not be read, so ${name} was not added to it. Delete this game and start a new one.`);
  }
  return world;
};

// The world of a game led by a player-invented faction: the faction joins the
// polity registry under its exact name, takes the regions it claimed, and is
// listed as playable even when it holds none. Everything else is kept. A
// faction named like a polity already there takes over that polity's record.
// The world without the person record (runtime/person.js), for a game whose player is not one person: a scenario that
// offers a country or a group beside a person carries the record into every new game, and the game reads a Fortune,
// research money and skills from it wherever it is (review, 2026-12-11). Only a person's game keeps it.
export const withoutPersonRecord = (world) => {
  if (!world || typeof world !== "object" || !Object.hasOwn(world, "person")) return world;
  const { person: _dropped, ...rest } = world;
  return rest;
};

export const worldWithFaction = (world, faction) => {
  const next = { ...(withoutPersonRecord(world) ?? {}) };
  const name = String(faction?.name ?? "");
  const color = HEX_COLOR.test(faction?.color ?? "") ? faction.color : FALLBACK_COLOR;
  const regionIds = Array.isArray(faction?.regionIds) ? faction.regionIds : [];

  next.polityOverrides = {
    ...(next.polityOverrides ?? {}),
    [name]: { name, aliases: [], color, note: faction?.lore || "" },
  };
  next.regionOwnershipOverrides = { ...(next.regionOwnershipOverrides ?? {}) };
  for (const regionId of regionIds) {
    next.regionOwnershipOverrides[regionId] = name;
  }
  // ownerCodes lists who is playable — include the faction even when landless.
  next.ownerCodes = [...new Set([...(next.ownerCodes ?? []), name])].sort();
  // A faction that claimed drawn/overridden territory needs the custom-region
  // renderer on so its regions paint; a landless faction leaves the flag as-is.
  if (regionIds.length) next.customRegions = true;
  return { world: next, name, color };
};

// The world of a game led by a group rather than a country (runtime/groups.js),
// or played as one person (group.kind "person": the same landless polity and
// group record, marked as a person's).
// The player's polity is a LANDLESS polity and the group of the same name: the
// polity carries everything keyed by the player (flag, colour, diplomacy,
// orders), the group the area the map draws and what the story knows the player
// is. One of the scenario's own groups (matched without case, as the registry
// does) keeps its name, area and polity record; a new one is added with the
// starting area it was given.
export const worldWithPlayerGroup = (world, group) => {
  const next = { ...(world ?? {}) };
  const name = String(group?.name ?? "").trim();
  const groups = normalizeGroups(next.groups);
  const known = Object.keys(groups).find((key) => key.toLowerCase() === name.toLowerCase());
  const color = HEX_COLOR.test(group?.color ?? "") ? group.color : (known ? groups[known].color : FALLBACK_COLOR);
  const description = String(group?.lore ?? group?.description ?? "").trim() || (known ? groups[known].description : "");
  const key = known || name;

  // "Play as a person" (group.kind "person"): one private person, told to the AI as one (groups.js).
  const kind = group?.kind === "person" ? { kind: "person" } : {};
  if (!kind.kind) delete next.person;
  next.groups = { ...groups, [key]: { ...(groups[key] ?? {}), name: key, description, color, ...kind } };
  if (!group?.existing) {
    next.groupAreas = { ...(next.groupAreas ?? {}) };
    for (const regionId of group?.regionIds ?? []) next.groupAreas[regionId] = key;
  }
  next.polityOverrides = {
    ...(next.polityOverrides ?? {}),
    [key]: { name: key, aliases: [], color, note: description, ...(next.polityOverrides?.[key] ?? {}) },
  };
  // ownerCodes lists who is playable — a group owns nothing, so name it here.
  next.ownerCodes = [...new Set([...(next.ownerCodes ?? []), key])].sort();
  // A person's home, as he picked it (runtime/person.js): the scenario's own where he picked none.
  const home = String(group?.home ?? "").trim();
  if (kind.kind === "person" && home) {
    const changed = String(next.person?.home ?? "").trim().toLowerCase() !== home.toLowerCase();
    next.person = { ...(next.person ?? {}), home };
    // A different starting country has no known town yet. Keep the scenario's other plans.
    if (changed) {
      delete next.person.at;
      if (next.schedule?.settings?.home) next.schedule = { ...next.schedule, settings: { ...next.schedule.settings, home } };
      if (next.character?.settings) next.character = { ...next.character, settings: { ...next.character.settings, country: home } };
    }
  }
  return { world: next, key, color };
};
