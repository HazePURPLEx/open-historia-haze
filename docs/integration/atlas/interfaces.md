# Shared implementation agreement

[Overview](README.md) · [Who edits what](assignments.md) · [Visual guide](visual-guide.md) · [Checks](checks.md)

The names in the first table exist on the planning snapshot. The functions and paths under `atlas/` below are proposed. Before coding against a shared interface, each owner confirms this version in their handoff or records a precise change with Astra 3. Start independent baseline and fixture work immediately.

## Where the feature fits

| Current code | Evidence and consequence |
|---|---|
| [World.jsx](../../../src/Game/Map/World.jsx) and [assets.js](../../../src/runtime/assets.js) | The camera supports zoom 2.25–16. Ocean declares 13 and Streets 19 for their source limits. An enlarged Ocean tile cannot add new street geometry. Test opacity, source failures, offline fallback and the actual selected map before attributing the grey screen to one cause. |
| [mapLibreSetup.js](../../../src/Game/Map/mapLibreSetup.js) | The game registers a PMTiles protocol. Use the existing registry and the pinned Open Historia MapLibre build. Test both range and whole-archive loading paths. |
| [MapScene.jsx](../../../src/Game/Map/MapScene.jsx) | Nations, seasons, weather, cities, markers, people, transport and other game layers share a scene. Inspect actual style order after load and style replacement. Add geography under the live game symbols. Preserve hit testing and existing overlay order. |
| [lifeOnMap.js](../../../src/runtime/lifeOnMap.js), [LifeLayers.jsx](../../../src/Game/Map/LifeLayers.jsx), [lifeLayerStyle.js](../../../src/Game/Map/lifeLayerStyle.js) | The runtime already resolves places, distinguishes known spots from town-level results and groups coincident records. The view builds clickable sources, opens existing panels and supports Find me. Read precision before conversion to GeoJSON. The current point properties omit the spot flag. |
| [Roboticist 6.6](../../../scenarios/Fate-London-Roboticist-6.6-Scenario.zip) | The checked export uses Ocean, `fault-lines-2014-v1`, 4,848 regional features and 2,527 city features. London is a region and a city point. The archive supplies no street network or building footprints. These need a separate source. |

## Version 1 · proposed seams

All module paths below are relative to `src/Game/Map/atlas/`. Geography flows through the renderer. The simulation neither receives nor waits for tile data.

### 1. Regional data · Astra 1 and Claude B

Astra 1 owns `data/` and supplies a sample manifest, validation and a resolver. Claude B later owns `packs/`. The installer stages and verifies a pack before handing the resolver a descriptor. A descriptor has the following shape. The bounds are an initial London trial, in west, south, east, north order. Placeholder values must fail production validation.

```json
{
  "version": 1,
  "id": "london",
  "revision": "<data build identifier>",
  "bounds": [-0.35, 51.38, 0.16, 51.66],
  "minZoom": 9,
  "maxZoom": 15,
  "schema": "<verified source schema and version>",
  "bytes": 0,
  "sha256": "<64 lowercase hex characters>",
  "attribution": "<required credit and link>",
  "assetKey": "<installed archive key>"
}
```

- `resolveAtlasSource({ packs, viewport, zoom, enabled })` returns `{ state, sources, reason }`. States are `off`, `missing`, `ready` or `error`. Each source has `{ id, url, bounds, minZoom, maxZoom, schema, attribution }`. URLs refer to the existing registered local archive route. No network or world reads inside this resolver.
- Source IDs include pack ID and revision. Reject unsupported versions, malformed bounds, missing credits or invalid lengths. Split a date-line viewport into two queries. Choose one revision per pack, document overlaps, test duplicate roads at adjoining edges. Never flatten the whole world into browser memory.
- `ready` means a registered source can be requested. Astra 3 separately observes the map's loaded tiles before fading underlying detail. On partial coverage keep uncovered geography usable. Do not switch the entire viewport to a blank city layer.
- Claude B exposes `installAtlasPack(manifest, { signal, onProgress })` returning a verified local descriptor. No untrusted path or arbitrary remote URL in a save. Check expected bytes and available space, stage atomically, verify the approved digest, support cancellation and remove incomplete files. Preserve a previous working revision. Reuse existing installation facilities where possible. Agree any server, desktop or native changes with Astra 3 before touching shared files.

### 2. Paint and labels · Astra 2

`style/buildAtlasStyle.js` exports `buildAtlasStyle({ sources, fonts, reducedMotion })` returning `{ layers, politicalOpacity, labelRules }`. The three values are ordered MapLibre layer specifications, a zoom expression for the display-only political wash, and presentation rules for existing country and city labels. Define `labelRules` as `{ countryFade: [start, end], cityFade: [start, end], selectedOnlyAt: number }` in map zoom units. The first pair fades out, the second fades in. The last threshold suppresses nonessential location names. Commit a small example for Astra 3.

- Return values are pure style data. No map instance, file requests, settings writes or data mutations. Prefix new IDs with `atlas-` and use each declared source ID. Map source-specific fields through a versioned schema adapter agreed with Astra 1.
- Draw land and parks, water, road casings, roads and bridge decks in the appropriate local order. Respect tunnels and transport levels. Show footprints when available. Suppress imported political boundaries, duplicate places and address noise. Preserve game ownership and current borders.
- Ensure the world treatment works with no city packs. Trial existing shaded relief first. Never stretch the image across the game as a tile or hardcode the four reference views.

### 3. Map host · Astra 3

`host/` and shared callers own the opt-in switch, current-map eligibility, source lifecycle, layer insertion, paint restoration and panel integration. Use the existing game-local map preference pattern. Key it by game and reset listeners on switch. Keep the selected basemap available as a fallback and do not overwrite a player's saved selection.

- Limit the initial prototype to a compatible real-Earth map in flat view. Pitch stays zero. Preserve the original terrain and projection settings on exit. Respect the scenario's permitted maps. Leave custom, fictional, Moon, Mars, globe and unsupported modes alone.
- When toggling, changing game or replacing the map style, cancel stale callbacks and clean up only Atlas-owned resources. Use generation IDs so a late load cannot attach a previous campaign's features. Avoid rebuilding the style every frame.
- Keep country and region selection functional even when visual fills fade. Restore the original paint on disable. Route all shared edits, catalogue strings, tests involving multiple providers and release notices through Astra 3.

### 4. Places · Claude C

`places/groupAtlasPlaces.js` exports `groupAtlasPlaces({ visible, zoom, selectedKey })` returning `{ pins, groups }`. Astra 3 passes previously filtered, projected records from the existing view. Each has `{ key, kind, lng, lat, x, y, precision }`. Coordinates are display inputs only. Precision is `spot` or `town`. Unresolved records stay in the existing unplaced flow. No new persistent IDs.

- Return `pins` as original keys and `groups` as `{ anchorKey, memberKeys }` arrays in deterministic order. Map keys to names and panel targets privately in the host. Never merge by display name. Never send locations or character names to a third-party geocoder.
- Keep the player clickable above groups. Keep approximate places approximate, even on a street map. Ensure large groups can be opened without endless zooming. Respect visibility, hidden fields, pending reveals and the user's current panel. Support focus return, Escape, tap, keyboard and reduced motion.
- Claude C owns component and fixture tests under `places/`. Astra 3 connects them in `LifeLayers.jsx`. No edits to character, Advisor or venture storage.

## Choosing the source

Start with a small, reproducible OpenStreetMap-derived Protomaps PMTiles extract, subject to checking the exact build and usage terms. [Regional downloads](https://docs.protomaps.com/basemaps/downloads) and the [PMTiles command reference](https://docs.protomaps.com/pmtiles/cli) describe extraction. Check the [layer schema](https://docs.protomaps.com/basemaps/layers) and [MapLibre integration](https://docs.protomaps.com/pmtiles/maplibre) against real tiles. Individual building detail depends on zoom and coverage. Test z15 data at camera z16.

Record source URL, build date, schema version, extract command, bounds, byte count, checksum, licence, required visible attribution and offline credits. Keep the large files outside Git and Git LFS under the [map asset convention](../../conventions.md). Do not bulk-download public map tiles, hotlink a build server as a production service, add an API key or enable external hosting. Distribution costs, attribution, privacy and hosting need a documented decision before rollout.

If a real extract cannot be obtained, keep the synthetic developer demo labelled and report the blocker. The existing Streets option can provide a comparison where allowed. It cannot establish custom styling, offline operation or worldwide availability.
