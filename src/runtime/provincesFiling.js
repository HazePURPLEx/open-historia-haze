/*! Open Historia — provinces: their lines filed against the map's own regions © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The [PROVINCE] lines of an Advisor's reply and the "province" lines of a time skip (provinces.js), filed against the
// map's region catalog (assets.js): a region by its exact id, by its exact name where only one region has it, or as
// "Name (Country)" where it is held by that country. Anything else is not filed.
import { getPrimedScenarioRegionCatalog } from "./assets.js";
import { applyProvinceOps, readProvinceLines, withoutProvinceLines } from "./provinces.js";

const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();

export const provinceLookups = (world, catalog = getPrimedScenarioRegionCatalog() ?? []) => {
  const holderOf = (id, entry) => String(world?.regionOwnershipOverrides?.[id] ?? entry?.bakedOwner ?? entry?.country ?? "");
  const byId = new Map(catalog.map((entry) => [fold(entry.id), entry.id]));
  const byName = new Map();
  for (const entry of catalog) byName.set(fold(entry.name), [...(byName.get(fold(entry.name)) ?? []), entry]);
  const regionIdOf = (text) => {
    const said = fold(text);
    if (byId.has(said)) return byId.get(said);
    const named = said.match(/^(.+?)\s*\((.+)\)$/);
    if (named) return (byName.get(named[1]) ?? []).find((entry) => fold(holderOf(entry.id, entry)) === named[2])?.id ?? "";
    const rows = byName.get(said) ?? [];
    return rows.length === 1 ? rows[0].id : "";
  };
  const names = new Map(catalog.map((entry) => [entry.id, entry.name || entry.id]));
  return { regionIdOf, nameOf: (id) => names.get(id) ?? id, holderOf: (id) => holderOf(id, catalog.find((entry) => entry.id === id)) };
};

// The Advisor's reply: its [PROVINCE] lines filed and taken out. { world, changed, notes, reply }
export const fileProvinceReply = (world, reply, { date = "" } = {}) => {
  const ops = readProvinceLines(reply, { tagged: true });
  if (!ops.length) return { world, changed: false, notes: [], reply: String(reply ?? "") };
  const done = applyProvinceOps(world?.provinces, ops, { date, regionIdOf: provinceLookups(world).regionIdOf });
  return { world: done.changed ? { ...world, provinces: done.provinces } : world, changed: done.changed, notes: done.notes, reply: withoutProvinceLines(reply) };
};

// A time skip's lines. { provinces, notes }
export const settleProvinces = (world, lines, { date = "" } = {}) => {
  const ops = readProvinceLines((Array.isArray(lines) ? lines : []).map(String).join("\n"), { tagged: false });
  const done = applyProvinceOps(world?.provinces, ops, { date, regionIdOf: provinceLookups(world).regionIdOf });
  return { provinces: done.provinces, notes: done.notes };
};
