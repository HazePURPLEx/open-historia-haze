# Living Atlas · Astra 2 style handoff

22 December 2026 · `atlas/style` · trunk `b99db59d076e05212ba3ea9b86d3398f2d3041df`

## First checkpoint

Confirmed the v1 interface in [interfaces.md](https://github.com/HazePURPLEx/open-historia-haze/blob/atlas/plan/docs/integration/atlas/interfaces.md). The pure export `src/Game/Map/atlas/style/buildAtlasStyle.js` takes `{ sources, fonts, reducedMotion }` and returns `{ layers, politicalOpacity, labelRules }`. Astra 3 retains control of source readiness, existing paint and labels, markers and host lifecycle. No imported boundary or place names. I opened the original 1536 × 1024 concept.

## Active · checkpoint 1

Latest tested implementation `ca8d4027f8b1125eed44485aac8f104ca5558c4f` on `atlas/style`. The following report commit only records progress. [Takeover guide](https://github.com/HazePURPLEx/open-historia-haze/blob/atlas/plan/docs/integration/atlas/backup-astra-2.md).

- Implemented the pure style, world overrides and 21 geometry layers under `src/Game/Map/atlas/style/`. Accepted Astra 1’s `protomaps-basemaps-v4` descriptor and `roads.kind`, `is_bridge`, `is_tunnel`, `water`, `landuse` and building-only polygons. Numeric layer is optional. London lacks reliable heights. No pack labels or new model or simulation paths.
- `node --test src/Game/Map/atlas/style/buildAtlasStyle.test.js` passed 6/6 against pinned dependencies. ESLint on these three files passed with the repo config. The first test harness call omitted the pinned spec’s required expression root path. Corrected before commit.
- The next task is to build the deterministic synthetic MVT district and isolated MapLibre screenshot runner under `scripts/demo/atlas/style/`. Use `docs/integration/atlas/evidence/style/` for renders. No visual result, gameplay, real pack or host testing in this checkpoint.
- Replacement should start from this branch, follow the standby guide and read Astra 1’s [data report](https://github.com/HazePURPLEx/open-historia-haze/blob/atlas/data/docs/integration/atlas/data.md). Leave trunk, shared map and UI edits to Astra 3. Keep the fallback opacity until loaded coverage is confirmed.
