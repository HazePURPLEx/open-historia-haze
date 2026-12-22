# Living Atlas · Astra 1 · geography

London proof complete on `atlas/data`, 22 December 2026. Base `b99db59d076e05212ba3ea9b86d3398f2d3041df`. First fixture tested at `890648938c6fade0b23c2770f5c05d6ae3c6543a`.

## Agreement for Astra 2, Astra 3 and Claude B

I confirm [v1](https://github.com/HazePURPLEx/open-historia-haze/blob/atlas/plan/docs/integration/atlas/interfaces.md). Proposed concrete values below are available for review. No assumption of sign-off.

- [London descriptor](../../../scripts/demo/atlas/data/london.json) and [invented fixture](../../../scripts/demo/atlas/data/fixture.js). From root run `node --input-type=module -e 'import {fixture} from "./scripts/demo/atlas/data/fixture.js"; console.log(fixture().assetKey)'`. Expected and observed `island-20260101`.
- Named export `resolveAtlasSource({ packs, viewport, zoom, enabled })` in `src/Game/Map/atlas/data/resolveAtlasSource.js`. Pass verified local descriptors only, an array [west, south, east, north] in degrees, numeric zoom and a Boolean. Each returned source uses exactly id, url, bounds, minZoom, maxZoom, schema and attribution. Example ID `atlas-london-20261221`, schema `protomaps-basemaps-v4`, URL `pmtiles:///assets/atlas/london-20261221.pmtiles`.
- Register the inner path `/assets/atlas/london-20261221.pmtiles` with runtime/assets.js before passing a pack. Use the existing static /assets mount for a local desktop range file, or primePmtilesArchive with bytes under the same key. Never add the pack to a save or fetch during a turn. Retain underlying geography through partial coverage, tile load and failure. No change to the server whitelist for scenario archives.
- MVT fields confirmed on London tiles. Use **roads.kind** (highway, major_road, minor_road, path, rail), **kind_detail**, optional Boolean **is_bridge** and **is_tunnel** (true when present), optional **name**. **water.kind** with polygon and line geometry, **landuse.kind** including park, **buildings.kind** building polygons only, **places.kind** neighbourhood and macrohood with **name**. Ignore boundary imports, building parts and address points. No reliable numeric road level at both cameras.

## Extract outside the checkout

Run [go-pmtiles](https://docs.protomaps.com/pmtiles/cli) v1.31.2 in an empty directory. Protomaps Basemap 4.15.2, OSM replication 125109 at 2026-12-21 04:00 UTC, PMTiles v3 gzip MVT. This is modern geography for display only. [Builds](https://docs.protomaps.com/basemaps/downloads) rotate. Preserve a verified copy locally. Keep [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) visible with the copyright link, retain ODbL terms for derived data and credit Natural Earth (public domain). No distribution approval implied.

```sh
pmtiles extract https://build.protomaps.com/20261221.pmtiles london.pmtiles --bbox=-0.35,51.38,0.16,51.66 --minzoom=9 --maxzoom=15 --download-threads=4
pmtiles verify london.pmtiles
pmtiles show london.pmtiles
sha256sum london.pmtiles
```

Observed 2,692 addressed tiles, 85,131,798 bytes. Compare digest against the descriptor before staging. No tile files in Git. Two separate extractions matched byte for byte.

## Resolver checkpoint

Resolver code `4218465548836fc9069f65ae12e85d2e884e97b3` follows the initial report `23be0c9974e5fe447660d28c78994dda0fd3df36`. The resolver and adjacent test are in `src/Game/Map/atlas/data/`. Run `node --test src/Game/Map/atlas/data/*.test.js src/runtime/lifeOnMap.test.js src/runtime/mapSettings.test.js`. All 24 passed, including seven provider tests. No AI or game calls.

The build key uses eight digits and ID plus hyphen plus revision. Keep the most recent valid registration per ID. A conflicting digest or bounds at that revision invalidates that key. Zoom above native maximum overzooms. Between packs sharing whole tiles, prefer the larger visible area, breaking ties by ID. Keep the previous basemap under any uncovered portion. This deliberately sacrifices detail on the losing side of a seam. Later, tile-aligned packs can meet without overlap. No routing, protocol or renderer changes.

## London proof · ready for Astra 3 to try

Latest pushed and tested code `4d61a4531d58d5e4a9d0879f96280b2e37953da5`, following resolver report `44efa8491f0f4d62cdc48104dd1df8f0f53880e3`. No production caller yet. No notice on this data branch. Nothing in the game changes until Astra 3 connects the providers.

**For the owner.** Both ways of opening London produced the same visible detail in the test viewer. See the [Thames at 12](evidence/data/thames.webp), [Hackney at 14](evidence/data/hackney.webp) and [street at 16](evidence/data/hackney-street.webp). These are reduced screenshots from real geometry with a temporary inspection style. They show neither final paint nor a running save.

### Reproduce

With repository dependencies installed, Node 24.24.0 and a separate Playwright Core 1.66.1 install, run from root. Set NODE_PATH to the external node_modules directory and CHROME to a compatible executable. Output is a scratch directory. Do not run the diagnostic on the game origin.

```sh
node scripts/demo/atlas/data/inspect.mjs /path/to/london.pmtiles
NODE_PATH=/path/to/node_modules CHROME=/path/to/chromium node scripts/demo/atlas/data/proof.mjs /path/to/london.pmtiles /tmp/atlas-proof
```

The inspector verifies size, SHA-256, MVT type, bounds within one PMTiles coordinate unit, zooms and schema build. It counts the two unique camera tiles at each level (one if shared). Observations are samples, never a promise for every tile.

| Field | Camera zooms observed |
|---|---|
| water polygons and landuse park | 9–15 |
| water lines | 9–14 |
| roads major_road / highway | 9–15 / 9–10 |
| roads rail / minor_road and path | 11–15 / 12–15 |
| roads name, is_bridge, is_tunnel | 12–15. No numeric layer in these samples |
| buildings building polygons | 11–15, only 45 in the z14 sample and 1,510 at z15 |
| places with names, macrohood / neighbourhood | 10–15 / 12–15 |

**Browser pass.** Linux Xeon Platinum 8573C, headless Chromium 158.0.8127.0, pinned MapLibre 6.16.0-openhistoria.1, 1536 × 1024 DPR 1. Upright, no terrain, weather, overlays, scenario or HUD. The local esbuild harness uses the real mapLibreSetup and assets registration and worker. Browser requests restricted to loopback. Zero external requests, AI paths, save access or timeskip hooks. No changes to prompts. Both modes detached their layers and source successfully. The Thames reported 185 rendered bridge features and 358 rail features. Street view reported 1,151 footprints. These counts can include tile fragments.

| First z12 tile, milliseconds | Three page reloads | Repeat on same reader |
|---|---|---|
| Local HTTP 206 | 22.5, 16.6, 23.3 | 10.3, 11.9, 8.0 |
| Installed bytes, browser offline | 292.4, 260.8, 274.3 | 1.5, 1.5, 1.7 |

Each read returned 229,849 decoded bytes. The first range read transferred a 16,384-byte header and 159,702-byte tile. Repeat reused the directory but read the tile again with browser HTTP caching disabled. Subsequent map traversal used 36 requests totalling 2,885,572 bytes by range and zero archive requests when primed. Timing starts at registration or local byte retrieval. These are source checks, not full application startup measurements.

**Important for Claude B.** A trial Cache Storage bucket disappeared across reload. runtime/assets.js deletes unrecognised caches at startup and can sweep local preload entries. The working demo stages one verified file in disposable IndexedDB, reloads the page, switches the browser offline and reads the initial tile from the primed bytes. It then restores loopback for worker startup. This proves local data reuse, not full offline app boot. Whole files cost memory. Prefer range reads where available and avoid preloading other regions. No installer, quota handling or lifecycle changes here.

**Recovery and next task.** Use the [backup guide](https://github.com/HazePURPLEx/open-historia-haze/blob/atlas/plan/docs/integration/atlas/backup-astra-1.md) after an explicit transfer. Fetch atlas/data and reuse the extraction and proof above. Next run the same recipe against Tokyo, Rio and a sparse area. Astra 3 owns game removal/fallback during live loading, full suite against 24 known failures, build, HUD, matched saves and seven-day parity. These remain untested here.
