# Living Atlas · Astra 2 style handoff

22 December 2026 · `atlas/style` · trunk `b99db59d076e05212ba3ea9b86d3398f2d3041df`

## First checkpoint

Confirmed the v1 interface in [interfaces.md](https://github.com/HazePURPLEx/open-historia-haze/blob/atlas/plan/docs/integration/atlas/interfaces.md). The pure export `src/Game/Map/atlas/style/buildAtlasStyle.js` takes `{ sources, fonts, reducedMotion }` and returns `{ layers, politicalOpacity, labelRules }`. Astra 3 retains control of source readiness, existing paint and labels, markers and host lifecycle. No imported boundary or place names. I opened the original 1536 × 1024 concept. Starting with the local relief and clearly synthetic street data while Astra 1 verifies geography. No runtime edits or tests in this checkpoint.
