# Living Atlas · Astra 1 · geography

London proof complete on `atlas/data`, 22 December 2026. Base `b99db59d076e05212ba3ea9b86d3398f2d3041df`. First fixture tested at `890648938c6fade0b23c2770f5c05d6ae3c6543a`.

## Ready for Astra 3 · latest checkpoint

**Latest pushed and tested code** `053e17943d36ee0dc7e712eaf6fb762050693773`. The following commit updates this report only. Previous browser evidence `c487ee5d71c5b740ae04a00ba06b3d1dc3798f3d`. Branch verified against the fork. No trunk changes. No pack binary in Git.

**For the owner.** The same flat style now draws the real [Thames](evidence/data/style-thames.webp), [Hackney streets](evidence/data/style-hackney-street.webp), [Tokyo](evidence/data/style-tokyo.webp) and [Rio](evidence/data/style-rio.webp) in the separate test viewer. The game still needs its switch and integration. The inspector found named neighbourhoods. Labels remain with the existing game.

**Next specific task for Astra 3.** In a disposable desktop build stage the verified London file as `dist/assets/atlas/london-20261221.pmtiles` after building. Confirm a byte request returns 206, then call registerPmtilesArchive with the inner path below. Only pass the descriptor after verification. Add a vector source using its URL and attribution, then the style layers beneath game symbols. Verify loaded geometry at the Thames before reducing the underlying map. Remove the file, restart without registering it and repeat with a missing tile mid-pan. The previous map and controls must stay usable. There is no dependency on an installer for that trial.

**Replacement.** Only take over on explicit transfer. Follow [Astra 3’s recovery guide](https://github.com/HazePURPLEx/open-historia-haze/blob/atlas/plan/docs/integration/atlas/backup-astra-1.md), fetch `atlas/data`, compare the latest remote log with the tested SHA and check the live board. Keep the existing branch. The provider and three-city proofs are complete. The next data task, if needed by Astra 3, is to retest the edge of two installed packs in the integrated host. Use the existing shared-tile and tile-aligned test cases. Do not replace the renderer, change host files or recapture the diagnostics unless the input changes. All local-only archives can be reconstructed below while the build remains published. If it rotates, obtain an available v4 build, verify its metadata, then produce a new revision and reviewed manifest. Never bypass digest validation.

## Agreement for Astra 2, Astra 3 and Claude B

I confirm [v1](https://github.com/HazePURPLEx/open-historia-haze/blob/atlas/plan/docs/integration/atlas/interfaces.md). Astra 2 accepted the schema in the style handoff. Host and installer sign-off remain open.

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

Initial browser code `4d61a4531d58d5e4a9d0879f96280b2e37953da5`, following resolver report `44efa8491f0f4d62cdc48104dd1df8f0f53880e3`. No production caller yet. No notice on this data branch. Nothing in the game changes until Astra 3 connects the providers.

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

## Cross-region checks and final tests

Astra 2’s unmodified style at `1fdd1cc1b392d86521dc4ff024a9bd33d3390858` was loaded from a temporary directory. The provider files are unchanged at `0b2595a1`. All three cities passed with both the diagnostic and the external style, each with range reads and primed bytes, matching feature counts, source removal and zero external browser requests. Final London rerun with external style also passed. The style images are reduced browser captures. No real game records or paid services were involved.

Repeat the London extract command with the corresponding filename and bbox. Use the same build, native zoom range and thread count. Each linked descriptor includes the exact digest.

| Region | bbox | Bytes | Tiles | Map range reads / bytes after probe |
|---|---|---:|---:|---:|
| [London](../../../scripts/demo/atlas/data/london.json) | -0.35,51.38,0.16,51.66 | 85,131,798 | 2,692 | 36 / 2,885,572 |
| [Tokyo](../../../scripts/demo/atlas/data/tokyo.json) | 139.62,35.58,139.91,35.75 | 51,162,318 | 761 | 12 / 1,405,872 |
| [Rio](../../../scripts/demo/atlas/data/rio.json) | -43.34,-23.06,-43.05,-22.87 | 10,259,890 | 768 | 12 / 490,995 |
| [Sparse Sahara trial](../../../scripts/demo/atlas/data/sparse.json) | 11.68,24.95,11.72,25.05 | 2,661 | 78 | Inspector only |

All four passed pmtiles verify and the inspector. The sparse camera at 11.7 E, 25 N returned no measured road, rail, park, water, footprint or neighbourhood features from z9 through z15. Preserve the existing geography when local detail is absent. The sparse extract truncated to 127 bytes failed the size check. Replacing the first byte with zero while preserving length failed the digest check. Both failures were expected.

```sh
node --test src/Game/Map/atlas/data/*.test.js src/runtime/lifeOnMap.test.js src/runtime/mapSettings.test.js src/Game/GameUI/updates/updateNotices.test.js src/noGradients.test.js src/runtime/i18nCatalog.test.js
node_modules/.bin/eslint scripts/demo/atlas/data/*.js scripts/demo/atlas/data/*.mjs src/Game/Map/atlas/data/*.js
git diff --check b99db59d
# Set NODE_PATH and CHROME as above. Supply DATA outside the checkout.
for city in london tokyo rio sparse; do
  node scripts/demo/atlas/data/inspect.mjs "$DATA/$city.pmtiles" "$city"
done
# Unset ATLAS_STYLE for the diagnostic. To repeat the style proof use
# buildAtlasStyle.js with its adjacent protomapsV4.js at the style SHA above.
export ATLAS_STYLE=/path/to/style/buildAtlasStyle.js
for city in london tokyo rio; do
  node scripts/demo/atlas/data/proof.mjs "$DATA/$city.pmtiles" /tmp/atlas-style "$city"
done
```

**Results.** 46 tests passed, zero failed, zero skipped. ESLint and diff check clean. Only the data resolver and its test live under src. The inspection, browser checks, fixtures and descriptors live under scripts/demo/atlas/data. No change to simulation or host imports.

**Outstanding.** No integrated game, build, phone, navigation, rendering performance, full-suite baseline comparison or matched seven-day request capture here. Astra 3 owns those checks and the combined notice. The 24 documented failures were not remeasured. Claude B owns integrity at installation, disk limits, rollback, removal and delivery. Source distribution still needs a decision. Never hotlink the build from gameplay. The resolver deliberately returns only one winner where whole tiles overlap. This prevents double drawing but can leave the other side on the original map. Rendering and game controls during live source loss still require host verification.
