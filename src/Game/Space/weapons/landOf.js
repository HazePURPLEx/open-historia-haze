/*! Open Historia — where on the Earth a country lies, for what comes down on it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { loadScenarioRegionCatalog } from "../../../runtime/assets.js";

const fold = (name) => String(name || "").trim().toLowerCase(), RAD = Math.PI / 180;
const number = (value) => typeof value === "number" && Number.isFinite(value);
// The middle of a region and about how large it is. (The box of one that goes over the date line runs on past 180.)
const middleOf = ({ bounds, lng, lat }) => {
  const [[west, south], [east, north]] = bounds || [[], []]; if (![west, south, east, north].every(number)) return number(lng) && number(lat) ? { lng, lat, size: 1e-6 } : null;
  const x = (west + east) / 2, y = (south + north) / 2; return { lng: x > 180 ? x - 360 : x, lat: y, size: Math.max(1e-6, (east - west) * (north - south) * Math.cos(y * RAD)) };
};
const pointed = ({ lng, lat }) => [Math.cos(lat * RAD) * Math.cos(lng * RAD), Math.cos(lat * RAD) * Math.sin(lng * RAD), Math.sin(lat * RAD)];

/** { lng, lat } of the region that lies nearest to all the land a country holds now, or null. `regions`: the map's own (loadScenarioRegionCatalog). Pure. */
// (Far islands don't draw it out to sea: it is the region with the shortest way to the others, and none counts for more than three of the usual size.)
export const landOf = (world, country, regions) => {
  const held = world?.regionOwnershipOverrides || {}, key = fold(country), own = (regions || []).filter((one) => fold(held[one.id] ?? one.bakedOwner ?? one.country) === key).map(middleOf).filter(Boolean); if (!key || !own.length) return null;
  const usual = own.map(({ size }) => size).sort((a, b) => a - b)[own.length >> 1], all = own.map((one) => ({ ...one, at: pointed(one), counts: Math.min(one.size, usual * 3) }));
  const away = ({ at }) => all.reduce((sum, one) => sum + one.counts * Math.acos(Math.max(-1, Math.min(1, at[0] * one.at[0] + at[1] * one.at[1] + at[2] * one.at[2]))), 0), ways = all.map(away), best = all[ways.indexOf(Math.min(...ways))]; return { lng: best.lng, lat: best.lat };
};
export const findLand = async (world, country) => { try { return landOf(world, country, await loadScenarioRegionCatalog()); } catch { return null; } };
