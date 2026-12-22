# Living Atlas · Astra 2 rendering

**Ready for Astra 3’s integration trial** · 22 December 2026 · `atlas/style`. Base `b99db59d076e05212ba3ea9b86d3398f2d3041df`. Latest tested [code 042e2ff45841cf8d74072a475a280ec7776b4310](https://github.com/HazePURPLEx/open-historia-haze/commit/042e2ff45841cf8d74072a475a280ec7776b4310). Latest pushed evidence [ee584860fed0f86ec4b4e14b433c3704dc6baf34](https://github.com/HazePURPLEx/open-historia-haze/commit/ee584860fed0f86ec4b4e14b433c3704dc6baf34). This report is the only change since that checkpoint. No trunk, host, save or simulation changes.

## For the owner

The preview shows sea-floor relief, country colours, bridges, railways, green spaces and individual flat buildings. London, Tokyo and Rio use the same drawing rules. The game still needs Astra 3’s integration before players will see them. No decision needed from the owner for this checkpoint.

## Reference and actual renders

I inspected the [approved 1536 × 1024 original](https://github.com/HazePURPLEx/open-historia-haze/blob/atlas/plan/docs/integration/atlas/living-atlas.webp) at full resolution. These comparisons pair the supplied artwork with **isolated MapLibre captures**. Only the comparison sheet uses the artwork. The renderer never receives it. The world uses scenario palette and regions. The three cities use separate verified Protomaps samples with one common style. No screenshot represents a live game session.

[First synthetic district](evidence/style/first-district.webp) at the Hackney z14 camera, code `1fdd1cc1`. The invented district exercises bridges, roads, rail, parks and flat footprints independently of any regional pack.

### World

![Approved world above. Scenario rendering below.](evidence/style/world.webp)

The shelf and sea-floor relief come from NOAA/NCEI ETOPO1. National colours follow the game palette and are softer than the concept. The lettering uses local Cinzel. Zoom 2.25 crops the Americas and Asia at this viewport. A whole 512-pixel Mercator world would fit horizontally at zoom 1.585 on a 1536-pixel screen, below the game minimum. Keep the current camera until the lead decides on a fit option. [Britain at 5.25](evidence/style/britain.webp) exposes how soft the bundled z3 relief becomes. Preview borders use a shared-edge approximation and can leave small fragments. Keep the live host’s border and polity placement code.

### London

![Approved London on left. Actual London vector tiles on right.](evidence/style/thames.webp)

The river, bridges and railway approaches are visible. The approved concept is framed closer and contains finer blocks. The first trial at z9 hid every main feature. The corrected stops show land, water and main roads immediately. [Wide London](evidence/style/sample-london-wide.webp) still has a hard coverage seam. Leave the existing base in place outside the pack. [Hackney at 14](evidence/style/sample-hackney.webp) has grouped footprints. [Street at 16](evidence/style/sample-hackney-street.webp) and [phone](evidence/style/phone.webp) overzoom native z15. The dense buildings stay flat.

### Tokyo

![Approved Tokyo on left. Actual Tokyo vector tiles on right.](evidence/style/tokyo.webp)

The palace moat, harbour and rail corridors are distinct. The waterfront is less textured. Japanese labels and live game collisions require the host label layer.

### Rio de Janeiro

![Approved Rio on left. Actual Rio vector tiles on right.](evidence/style/rio.webp)

The lagoon, coastal strip and forest are visible. The pack lacks detailed terrain shading. Detailed mountains would require a suitable offline relief source. No artificial hills or hand-drawn landmarks.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL, via Protomaps 4.15.2 and Natural Earth. Relief from NOAA/NCEI ETOPO1. The 20261221 samples depict modern geography. No historical street claims. No archives committed.

## What changed

- [buildAtlasStyle.js](../../../src/Game/Map/atlas/style/buildAtlasStyle.js) exports the agreed pure builder. [protomapsV4.js](../../../src/Game/Map/atlas/style/protomapsV4.js) handles `protomaps-basemaps-v4` only. [Tests](../../../src/Game/Map/atlas/style/buildAtlasStyle.test.js) use the pinned MapLibre spec.
- [Demo](../../../scripts/demo/atlas/style/) includes an invented MVT district, an isolated scenario preview, local archive verification and a loopback capture runner. Demo labels are generated from ownership and local fonts. Production must retain the live polity renderer. No imported labels, place points, political geometry or address markers.
- Astra 1’s [provider and pack report](https://github.com/HazePURPLEx/open-historia-haze/blob/623772e38a9bc068d1fcb2970cffe582768740df/docs/integration/atlas/data.md) supplies the v1 source contract. Astra 3 owns mounting, attribution, source readiness, UI, live selection and restoration. Leave the provider, Claude’s work and all shared files alone on this branch.

### Host example for Astra 3

```js
import { atlasTint, atlasWorldPaint, buildAtlasStyle } from "./atlas/style/buildAtlasStyle.js";

const fonts = { country: "Cinzel", city: "EB Garamond" };
const options = { fonts, reducedMotion };
const world = atlasWorldPaint(options);
const fallback = buildAtlasStyle({ ...options, sources: [] });
const view = buildAtlasStyle({ ...options, sources: resolved.sources });
const politicalOpacity = loadedAndCovering ? view.politicalOpacity : fallback.politicalOpacity;
const tint = atlasTint(ownerRgb);
```

Use the resolver’s exact ID. Translate minZoom and maxZoom to MapLibre minzoom and maxzoom. Register through the existing protocol. Attach `view.layers` in array order below the game’s live political, selection and symbol overlays. Leave the base and fallback opacity available during loading, errors and partial coverage. Never interpret a ready descriptor alone as proof of loaded tiles. Unsupported sources return no layers. Restore original paints on removal and reapply after style replacement.

- Use `world.ocean` as the background, `world.relief` on the bundled relief raster and `world.border` and `world.internal` on their matching lines. Apply `tint` only to ordinary ownership fill. Retain interactions, selected outlines, weather and the user’s settings. The full-coverage opacity stops are 0.45 at z2, 0.34 at z5, 0.18 at z9, 0.04 at z12 and zero by z14. Fallback holds 0.14 from z12.
- Apply the `world.country` and `world.city` tokens through existing label code. Fit the country text within the territory, reserve the player and selected marker first and drop colliding names. Fade countries out at 4.75–6.5 and capitals in at 4.25–5.75. From 14 suppress nonessential names. Fonts and reduced motion are host paint inputs. Regional layers contain no text or animations.
- The 22 IDs use `atlas-` + the unchanged source ID + `-` + each suffix below. Numeric road level is only supplementary. Use tunnel and bridge flags where levels are missing. Above level 1 the adapter groups elevated routes together. Complex junctions can still cross in the wrong order where levels are absent or within the same group.

```text
earth landcover landuse footprints tunnel
ground-casing ground-street ground-rail ground-sleepers
bank water shore channel pier
bridge-casing bridge-street bridge-rail bridge-sleepers
flyover-casing flyover-street flyover-rail flyover-sleepers
```

## Tests

Node 24.24.0, MapLibre 6.16.0-openhistoria.1, Linux Chromium with software WebGL. The scenario archive SHA-256 is `323152ab1585ff0114d82b1a44938b4b506c0966b3b854a9d268517fccc0ff15`. Final renders used the archive from the named base. An earlier local 6.6 archive differed, so I replaced it and reran both sequences. No date, HUD, weather or save state is simulated. Evidence images are reduced WebP copies of the captures at the fixed plan cameras.

Run from the checkout with lockfile dependencies installed. The tested environment used the repository ESLint configuration via `--config ../biz/eslint.config.js` in an isolated staging directory. On a checkout use the root configuration. Keep Playwright and Chromium external. Set the two paths to the external installs of Playwright 1.62.1 and @sparticuz/chromium 131.0.1. Copy the three JSON descriptors from `scripts/demo/atlas/data/` at Astra 1’s commit into a temporary directory with the matching locally extracted PMTiles files. Follow Astra 1’s recipe with go-pmtiles 1.31.2. Do not commit archives. The dated upstream snapshot may rotate.

```sh
node --test src/Game/Map/atlas/style/buildAtlasStyle.test.js
node_modules/.bin/eslint src/Game/Map/atlas/style/*.js scripts/demo/atlas/style/*.mjs
export ATLAS_PLAYWRIGHT="$TOOLS/node_modules/playwright/index.mjs"
export ATLAS_CHROME="$TOOLS/node_modules/@sparticuz/chromium/build/index.js"
unset ATLAS_PACKS
node scripts/demo/atlas/style/render.mjs
for city in london tokyo rio; do
  pmtiles verify "$PACKS/$city.pmtiles"
done
ATLAS_PACKS="$PACKS" node scripts/demo/atlas/style/render.mjs
```

The runner writes to /tmp/atlas-style unless ATLAS_OUT is set. Each real archive passed verification and matched Astra 1’s size and SHA-256. The renderer logs zoom, centre and rendered feature fragments. Fragments are not unique objects.

| Desktop camera | Water | Bridge streets | Footprints |
|---|---:|---:|---:|
| London z9 | 22 | 0 | 0 |
| Thames z12 | 49 | 185 | 0 |
| Hackney z14 | 20 | 82 | 113 |
| Hackney z16 | 1 | 4 | 1,151 |
| Tokyo z12 | 53 | 490 | 0 |
| Rio z12 | 32 | 95 | 0 |

The first camera harness reused its old page when only the URL fragment changed. The camera assertion caught this. The runner now navigates by camera ID and checks zoom and centre. I corrected the initial missing expression root path in the tests and the z9 opacity bug before the final runs. The seven source and demo files and ten images matched their remote Git blob IDs. The isolated demo allows browser requests to loopback only. The pure style imports only the adapter. It cannot send AI requests or contribute prompt text or turn work. Integrated request parity remains untested.

## Players see

Nothing changes until the host opts in. No notice ID here. Astra 3 owns the integrated notice and the before and after game screenshots.

## Open and recovery

- Confirm `atlas/style` contains `042e2ff45841cf8d74072a475a280ec7776b4310`, follow the [backup guide](https://github.com/HazePURPLEx/open-historia-haze/blob/atlas/plan/docs/integration/atlas/backup-astra-2.md) and keep all earlier checkpoints. Start from the remote branch. The working sources live in `src/Game/Map/atlas/style/`, the demo in `scripts/demo/atlas/style/` and evidence in `docs/integration/atlas/evidence/style/`.
- `node --test src/Game/Map/atlas/style/buildAtlasStyle.test.js` passed 7/7. ESLint passed on the seven source and demo files. `node scripts/demo/atlas/style/render.mjs` produced 12 captures. With ATLAS_PACKS pointing to the three verified manifests and matching archives, the same command produced 16 captures. Chromium 131.0.6778.0, DPR 1, 1536 × 1024 and 390 × 844, bearing and pitch zero. No renderer errors. No models.
- Next action for Astra 3 is to mount the style below game overlays in the disposable London build and test a slow zoom across the coverage edge at z9. Host, HUD, motion, offline lifecycle, full build and gameplay checks remain outstanding. Continuous zoom recording, overlay priority, user settings, attribution on mobile, save parity and weather must be checked in the host. The full suite and its 24 baseline failures were not evaluated on this isolated branch.
