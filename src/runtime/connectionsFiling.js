/*! Open Historia — connections: their places found by their exact names © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Where a connection's places are (connections.js): a city by its exact name (the most populous of those sharing it),
// a structure (world.markers) by its exact name, or a region of the map's catalog by its exact id, its name where only
// one region has it, or "Name (Country)", or a country by the name the game knows it by, meaning its capital as the
// map marks it (the capital city standing in a region the country holds). The same lookup files the lines (placeOf)
// and draws them (pointOf).
import { getPrimedScenarioRegionCatalog } from "./assets.js";
import { applyConnectionOps, readConnectionLines, withoutConnectionLines } from "./connections.js";
import { getWorldPlaceIndex } from "./placeSearch.js";
import { provinceLookups } from "./provincesFiling.js";
import { regionOfPoint } from "./provinces.js";
import { resolvePolityIdentity } from "./polityIdentity.js";

const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();

export const placeResolver = (world, { cities = getWorldPlaceIndex().cities ?? [], catalog = getPrimedScenarioRegionCatalog() ?? [] } = {}) => {
  const byName = new Map();
  const offer = (name, point, weight) => {
    const key = fold(name);
    if (!key || !Array.isArray(point) || !point.every(Number.isFinite)) return;
    const was = byName.get(key);
    if (!was || weight > was.weight) byName.set(key, { name: String(name).trim(), point, weight });
  };
  for (const city of cities) offer(city?.name, [Number(city?.lng), Number(city?.lat)], Number(city?.population) || 1);
  // A structure is preferred to a city of its name (it was named in play), a region's name the least.
  for (const marker of Array.isArray(world?.markers) ? world.markers : []) offer(marker?.name, [Number(marker?.lng), Number(marker?.lat)], Number.MAX_SAFE_INTEGER);
  const { regionIdOf, nameOf, holderOf } = provinceLookups(world, catalog);
  // Each country's capital as the map marks it: the capital city that stands in a region it holds.
  const capitals = new Map();
  for (const city of cities) {
    if (!city?.capital) continue;
    const holder = holderOf(regionOfPoint(catalog, city.lng, city.lat));
    if (holder && !capitals.has(fold(holder))) capitals.set(fold(holder), [Number(city.lng), Number(city.lat)]);
  }
  const centre = new Map(catalog.map((entry) => {
    const b = entry.bounds;
    const point = Number.isFinite(entry.lng) && Number.isFinite(entry.lat) ? [entry.lng, entry.lat] : Array.isArray(b) ? [(b[0][0] + b[1][0]) / 2, (b[0][1] + b[1][1]) / 2] : null;
    return [entry.id, point];
  }));
  const found = (name) => {
    const hit = byName.get(fold(name));
    if (hit) return hit;
    const id = regionIdOf(name);
    if (id && centre.get(id)) return { name: String(name).includes("(") ? String(name).trim() : nameOf(id), point: centre.get(id) };
    const country = resolvePolityIdentity(name, world, { allowUnknown: false }).resolved;
    if (country && capitals.get(fold(country))) return { name: country, point: capitals.get(fold(country)) };
    return null;
  };
  return { placeOf: (name) => found(name)?.name ?? "", pointOf: (name) => found(name)?.point ?? null };
};

// The Advisor's reply: its [CONNECTION] lines filed and taken out. { world, changed, notes, reply }
export const fileConnectionReply = (world, reply, { date = "" } = {}) => {
  const ops = readConnectionLines(reply, { tagged: true });
  if (!ops.length) return { world, changed: false, notes: [], reply: String(reply ?? "") };
  const done = applyConnectionOps(world?.connections, ops, { date, placeOf: placeResolver(world).placeOf });
  return { world: done.changed ? { ...world, connections: done.connections } : world, changed: done.changed, notes: done.notes, reply: withoutConnectionLines(reply) };
};

// A time skip's lines. { connections, notes }
export const settleConnections = (world, lines, { date = "" } = {}) => {
  const ops = readConnectionLines((Array.isArray(lines) ? lines : []).map(String).join("\n"), { tagged: false });
  if (!ops.length) return { connections: world?.connections ?? [], notes: [] };
  const done = applyConnectionOps(world?.connections, ops, { date, placeOf: placeResolver(world).placeOf });
  return { connections: done.connections, notes: done.notes };
};
