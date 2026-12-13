/*! Open Historia — provinces: their lines filed against the map's own regions © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The [PROVINCE] lines of an Advisor's reply and the "province" lines of a time skip (provinces.js), filed against the
// map's region catalog (assets.js): a region by its exact id, by its exact name where only one region has it, or as
// "Name (Country)" where it is held by that country. Anything else is not filed.
import { getPrimedScenarioRegionCatalog } from "./assets.js";
import { applyProvinceOps, boxArea, citiesByRegion, estimateDevelopment, estimatePopulation, normalizeProvinces, provinceEffects, readProvinceLines, withoutProvinceLines } from "./provinces.js";
import { getWorldPlaceIndex } from "./placeSearch.js";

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

// A stat sheet's GDP times `factor`: its territorial components' GDP a head where it is mapped by them (its GDP is
// their sum), else its economy's GDP.
const withGdpFactor = (sheet, factor) => {
  if (!sheet || !(factor > 0) || factor === 1) return sheet;
  if (Array.isArray(sheet.territorialComponents) && sheet.territorialComponents.length) {
    return { ...sheet, territorialComponents: sheet.territorialComponents.map((row) => (Number(row?.gdpPerCapita) > 0 ? { ...row, gdpPerCapita: Math.round(row.gdpPerCapita * factor * 100) / 100 } : row)) };
  }
  const gdp = Number(sheet.economy?.gdp);
  return Number.isFinite(gdp) && gdp > 0 ? { ...sheet, economy: { ...sheet.economy, gdp: Math.round(gdp * factor) } } : sheet;
};

// A time skip's province effects (provinces.js provinceEffects) on the countries whose provinces the story has given
// details or unrest: their GDP and stability moved over the period's days, and the provinces' revolt counts. Every
// other country is left as it was. { world, notes }
export const applyProvinceEffects = (world, { days = 0, catalog = getPrimedScenarioRegionCatalog() ?? [], cities = getWorldPlaceIndex().cities } = {}) => {
  const kept = normalizeProvinces(world?.provinces);
  if (!Object.keys(kept).length || !(days > 0) || !catalog.length) return { world, notes: [] };
  const { holderOf } = provinceLookups(world, catalog);
  const holders = new Map(catalog.map((entry) => [entry.id, holderOf(entry.id)]));
  const touched = new Set(Object.keys(kept).map((id) => holders.get(id)).filter(Boolean));
  const citiesIn = citiesByRegion(catalog, cities);
  const areas = new Map(catalog.map((entry) => [entry.id, boxArea(entry.bounds)]));
  const countries = {};
  for (const country of touched) {
    const regions = catalog.filter((entry) => holders.get(entry.id) === country).map((entry) => entry.id);
    const people = Number(world?.countryStats?.[country]?.population?.total) || 0;
    const estimate = new Map(regions.map((id) => [id, people > 0 ? estimatePopulation({ regionId: id, regions, people, citiesIn, areaOf: (rid) => areas.get(rid) ?? 0 }) : 1]));
    countries[country] = { regions, populationOf: (id) => estimate.get(id) ?? 0, baseDevelopmentOf: (id) => estimateDevelopment(citiesIn.get(id)) };
  }
  const { effects, provinces } = provinceEffects(kept, { countries, days });
  let countryStats = world?.countryStats;
  const notes = [];
  for (const [country, effect] of Object.entries(effects)) {
    const sheet = countryStats?.[country];
    if (!sheet) continue;
    let next = withGdpFactor(sheet, effect.gdpFactor);
    if (effect.stability && Number.isFinite(Number(sheet.stability))) next = { ...next, stability: Math.max(0, Math.min(100, Math.round(Number(sheet.stability) + effect.stability))) };
    countryStats = { ...countryStats, [country]: next };
    notes.push(`${country}: growth ${effect.growth >= 0 ? "+" : ""}${effect.growth} a year${effect.stability ? `, stability ${effect.stability}` : ""} (${effect.reasons.slice(0, 4).join("; ")})`);
  }
  return { world: { ...world, countryStats, provinces }, notes };
};
