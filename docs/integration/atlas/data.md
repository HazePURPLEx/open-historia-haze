# Living Atlas · Astra 1 · geography

Active on `atlas/data`, 22 December 2026. Base `b99db59d076e05212ba3ea9b86d3398f2d3041df`. First fixture tested at `890648938c6fade0b23c2770f5c05d6ae3c6543a`.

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

Observed 2,692 addressed tiles, 85,131,798 bytes. Compare digest against the descriptor before staging. No tile files in Git. Next action is to test resolver and both runtime loading paths. No host integration, visual proof or gameplay checks yet.
