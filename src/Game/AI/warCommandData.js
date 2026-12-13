/*! Open Historia — War Command: the War Council's view of the game © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What the War Council screen (GameUI/warCouncil.jsx) needs from the game for War Command (runtime/warCommand/):
// the map's regions and which border which (worked out once a map and kept), who holds each region now (the map's
// owners with the game's changes over them, as the time skip reads them: frontTurn.js frontWorldReaders), each
// country's weight in a land war, the wars, and the War Command record; then councilView.
//
// Stage 2 of docs/war-command.md: the time skip does not fight with War Command yet, so this only shows what it would.

import { JSON_URLS, readJson } from "../../runtime/assets.js";
import { readGameStateBundle } from "../../runtime/gameState.js";
import { buildAdjacency } from "../../runtime/warCommand/adjacency.js";
import { councilView } from "../../runtime/warCommand/council.js";
import { armyPoints, attackArrows, frontLines } from "../../runtime/warCommand/mapShapes.js";
import { frontWorldReaders } from "./frontTurn.js";

let kept = null; // { key, regions: [{ id, name, owner }], neighbours, centres }

const mapOf = async () => {
  const geojson = await readJson(JSON_URLS.regionsGeojson, { defaultValue: null, clone: false }).catch(() => null);
  const features = Array.isArray(geojson?.features) ? geojson.features : [];
  const key = `${JSON_URLS.regionsGeojson}#${features.length}`;
  if (kept?.key === key) return kept;
  const regions = features
    .map((feature) => ({ id: String(feature?.properties?.id ?? feature?.id ?? "").trim(), name: String(feature?.properties?.name ?? "").trim(), owner: String(feature?.properties?.owner ?? "").trim(), geometry: feature?.geometry }))
    .filter((region) => region.id);
  const { neighbours, centres } = buildAdjacency(regions);
  kept = { key, regions: regions.map(({ id, name, owner }) => ({ id, name, owner })), geometries: new Map(regions.map((r) => [r.id, r.geometry])), neighbours, centres };
  return kept;
};

// The War Council of `country` as War Command sees the game now. null where there is no map yet.
export const readWarCouncil = async ({ country } = {}) => {
  const bundle = await readGameStateBundle({ force: true });
  const world = bundle.world ?? {};
  const map = await mapOf();
  if (!map.regions.length) return null;
  const baseOwners = new Map(map.regions.filter((r) => r.owner).map((r) => [r.id, r.owner]));
  const readers = frontWorldReaders(world, { baseOwners, groups: false });
  const owners = new Map();
  for (const region of map.regions) {
    const holder = readers.controllerOf(region.id);
    if (holder) owners.set(region.id, holder);
  }
  const wars = Array.isArray(world.wars) ? world.wars : [];
  const countries = new Set(wars.flatMap((war) => [...(war?.sideA ?? []), ...(war?.sideB ?? [])]));
  const weights = Object.fromEntries([...countries].map((name) => [name, readers.strengthOf(name)]));
  const names = new Map(map.regions.map((r) => [r.id, r.name || r.id]));
  const who = country || String(bundle.game?.country ?? "");
  const view = councilView({ state: world.warCommand, owners, neighbours: map.neighbours, wars, weights, country: who, regionName: (id) => names.get(id) ?? id, date: String(bundle.game?.gameDate ?? "") });
  return { view, centres: map.centres, owners, neighbours: map.neighbours, geometryOf: (id) => map.geometries.get(id) };
};

// War Command on the map for `country`: its fronts, every army on them, and the attacks planned next on both sides.
// { lines, armies, arrows } as GeoJSON (runtime/warCommand/mapShapes.js), or null.
export const readWarCommandMap = async ({ country } = {}) => {
  const read = await readWarCouncil({ country });
  if (!read?.view?.fronts?.length) return null;
  const { view, centres, owners, neighbours, geometryOf } = read;
  const attacks = view.fronts.flatMap((front) => [
    ...front.planned.map((p) => ({ ...p, attacker: view.country, mine: true })),
    ...front.threatened.map((t) => ({ ...t, attacker: front.enemy, mine: false })),
  ]);
  return {
    lines: frontLines({ fronts: view.frontShapes, geometryOf }),
    armies: armyPoints({ armies: view.armiesOnFronts, fronts: view.frontShapes, centres, player: view.country }),
    arrows: attackArrows({ attacks, neighbours, owners, centres }),
  };
};
