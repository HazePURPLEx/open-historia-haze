# Living Atlas · Astra 2 style handoff

22 December 2026 · `atlas/style` · trunk `b99db59d076e05212ba3ea9b86d3398f2d3041df`

## First checkpoint

Confirmed the v1 interface in [interfaces.md](https://github.com/HazePURPLEx/open-historia-haze/blob/atlas/plan/docs/integration/atlas/interfaces.md). The pure export `src/Game/Map/atlas/style/buildAtlasStyle.js` takes `{ sources, fonts, reducedMotion }` and returns `{ layers, politicalOpacity, labelRules }`. Astra 3 retains control of source readiness, existing paint and labels, markers and host lifecycle. No imported boundary or place names. I opened the original 1536 × 1024 concept.

## Checkpoint 1

Latest tested implementation `ca8d4027f8b1125eed44485aac8f104ca5558c4f` on `atlas/style`. The following report commit only records progress. [Takeover guide](https://github.com/HazePURPLEx/open-historia-haze/blob/atlas/plan/docs/integration/atlas/backup-astra-2.md).

- Implemented the pure style, world overrides and 21 geometry layers under `src/Game/Map/atlas/style/`. Accepted Astra 1’s `protomaps-basemaps-v4` descriptor and `roads.kind`, `is_bridge`, `is_tunnel`, `water`, `landuse` and building-only polygons. Numeric layer is optional. London lacks reliable heights. No pack labels or new model or simulation paths.
- `node --test src/Game/Map/atlas/style/buildAtlasStyle.test.js` passed 6/6 against pinned dependencies. ESLint on these three files passed with the repo config. The first test harness call omitted the pinned spec’s required expression root path. Corrected before commit.
- Replacement should start from this branch, follow the standby guide and read Astra 1’s [data report](https://github.com/HazePURPLEx/open-historia-haze/blob/atlas/data/docs/integration/atlas/data.md). Leave trunk, shared map and UI edits to Astra 3. Keep the fallback opacity until loaded coverage is confirmed.
## Active · checkpoint 2

Latest pushed code and tested SHA `1fdd1cc1b392d86521dc4ff024a9bd33d3390858`. [First synthetic district render](evidence/style/first-district.webp) at the Hackney z14 camera, downsampled for review. NOAA/NCEI ETOPO1 relief, Roboticist 6.6 colours, no actual street geography. Fixture and loopback-only harness in `scripts/demo/atlas/style/`.

- With external Playwright 1.62.1 and @sparticuz/chromium 131.0.1 installed outside the checkout, set ATLAS_PLAYWRIGHT to the absolute Playwright index.mjs path and ATLAS_CHROME to the Chromium build/index.js path. Run `node scripts/demo/atlas/style/render.mjs world thames hackney hackney-street`. Passed eight renders (1536 × 1024 and 390 × 844, DPR 1) with no renderer errors. The z12 desktop camera showed 34 bridge street fragments. At z14 and z16 it showed 7,059 and 582 footprint fragments. The full HUD and real packs remain untested.
- Replacement next action is to tune the dark ocean hue, clipped world labels and overly regular city blocks, then rerun every camera and attach the visual comparison. Keep the current six tests passing. No production map edits.
