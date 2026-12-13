/*! Open Historia — a province's details on its region card © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The province a region is (runtime/provinces.js; the map redesign, docs/map-redesign.md) on the card the map opens for
// it: its population (estimated from its country's, by size), development, terrain, resources, unrest, the strongest
// foreign influence on it (runtime/influence.js), and the structures that stand in it. Read from what the card already
// has: the world, and the map's region catalog.

import React, { useMemo } from "react";
import { getPrimedScenarioRegionCatalog } from "../../runtime/assets.js";
import { getWorldPlaceIndex } from "../../runtime/placeSearch.js";
import { STRUCTURE_FLOOR, influenceWord, normalizeInfluence } from "../../runtime/influence.js";
import { markerFamilyOf } from "../../runtime/markerFamily.js";
import { CHARACTER_WORDS, TERRAIN_WORDS, provinceView } from "../../runtime/provinces.js";

const label = { color: "rgba(255,255,255,0.42)" };
const value = { color: "rgba(255,255,255,0.86)", wordBreak: "break-word" };
const unrestTone = (n) => (n >= 60 ? "#f87171" : n >= 40 ? "#fb923c" : n >= 20 ? "#fbbf24" : "#86efac");
const people = (n) => (n >= 1e6 ? `${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1)} million` : n >= 1e3 ? `${Math.round(n / 1e3).toLocaleString("en-GB")},000` : String(n));
const fold = (text) => String(text ?? "").trim().toLowerCase();

const ProvinceDetails = ({ regionId, world, holderOverrides = {}, displayPolity = (name) => name }) => {
  const view = useMemo(() => {
    const catalog = getPrimedScenarioRegionCatalog() ?? [];
    const holderOf = (id) => String(holderOverrides?.[id] ?? catalog.find((entry) => entry.id === id)?.bakedOwner ?? "");
    const populationOf = (country) => {
      const total = Number(world?.countryStats?.[country]?.population?.total);
      return Number.isFinite(total) && total > 0 ? total : null;
    };
    // (Its cities, which the map has already published for the search bar: placeSearch.js.)
    const made = provinceView(world, regionId, { catalog, cities: getWorldPlaceIndex().cities, holderOf, populationOf });
    if (!made) return null;
    // The strongest foreign hand: its country's influence over the whole country, over this region, or what its
    // structures here hold up (influence.js STRUCTURE_FLOOR).
    const influence = normalizeInfluence(world?.influence);
    let best = null;
    const offer = (by, n) => { if (by && n > 0 && fold(by) !== fold(made.holder) && (!best || n > best.n)) best = { by, n }; };
    for (const [by, n] of Object.entries(influence.countries[made.holder] ?? {})) offer(by, n);
    for (const [by, n] of Object.entries(influence.regions[made.id] ?? {})) offer(by, n);
    const floors = {};
    for (const marker of (Array.isArray(world?.markers) ? world.markers : [])) {
      if (!made.structures.some((s) => s.name === String(marker?.name ?? "").trim())) continue;
      const owner = String(marker.ownerCode ?? "");
      floors[owner] = (floors[owner] ?? 0) + (STRUCTURE_FLOOR[markerFamilyOf(marker)] ?? 0);
    }
    for (const [by, n] of Object.entries(floors)) offer(by, Math.min(100, n));
    return { ...made, influence: best };
  }, [regionId, world, holderOverrides]);
  if (!view) return null;
  return (
    <div data-oh-province="" style={{ display: "grid", gridTemplateColumns: "76px minmax(0, 1fr)", gap: "3px 7px", fontSize: "11px", lineHeight: 1.35, marginTop: "6px" }}>
      {view.population !== null && (<><span style={label}>Population</span><span style={value}>about {people(view.population)}</span></>)}
      <span style={label}>Development</span>
      <span style={value}>
        <span aria-label={`Development ${view.development} of 10`} style={{ display: "inline-flex", gap: "2px", verticalAlign: "middle" }}>
          {Array.from({ length: 10 }, (_, at) => <span key={at} style={{ background: at < view.development ? "#60a5fa" : "rgba(255,255,255,0.12)", borderRadius: "1px", display: "inline-block", height: "7px", width: "6px" }} />)}
        </span>
        {" "}{view.development}/10
      </span>
      {view.character && (<><span style={label}>Character</span><span style={value}>{CHARACTER_WORDS[view.character]}</span></>)}
      {view.terrain && (<><span style={label}>Terrain</span><span style={value}>{TERRAIN_WORDS[view.terrain]}</span></>)}
      {view.resources.length > 0 && (<><span style={label}>Resources</span><span style={{ ...value, textTransform: "capitalize" }}>{view.resources.join(", ")}</span></>)}
      <span style={label}>Unrest</span>
      <span style={{ ...value, color: unrestTone(view.unrest), fontWeight: 700 }}>{view.unrestWord}{view.unrest ? ` (${view.unrest})` : ""}</span>
      {view.influence && (<><span style={label}>Influence</span><span style={value}><span data-no-translate>{displayPolity(view.influence.by)}</span>: {influenceWord(view.influence.n)} ({view.influence.n})</span></>)}
      {view.structures.length > 0 && (<><span style={label}>Built here</span><span style={value}>{view.structures.slice(0, 6).map((s) => s.name).join(", ")}{view.structures.length > 6 ? ` and ${view.structures.length - 6} more` : ""}</span></>)}
      {view.note && (<><span style={label}>Note</span><span style={value}>{view.note}</span></>)}
    </div>
  );
};

export default ProvinceDetails;
