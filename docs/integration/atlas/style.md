# Living Atlas · Astra 2 rendering

**Ready for Astra 3’s integration trial** · 22 December 2026 · `atlas/style`. Base `b99db59d076e05212ba3ea9b86d3398f2d3041df`. Latest pushed and tested [code 042e2ff45841cf8d74072a475a280ec7776b4310](https://github.com/HazePURPLEx/open-historia-haze/commit/042e2ff45841cf8d74072a475a280ec7776b4310). This next commit adds evidence and this report. No trunk, host, save or simulation changes.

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

## Recovery

- Confirm `atlas/style` contains `042e2ff45841cf8d74072a475a280ec7776b4310`, follow the [backup guide](https://github.com/HazePURPLEx/open-historia-haze/blob/atlas/plan/docs/integration/atlas/backup-astra-2.md) and keep all earlier checkpoints. Start from the remote branch. The working sources live in `src/Game/Map/atlas/style/`, the demo in `scripts/demo/atlas/style/` and evidence in `docs/integration/atlas/evidence/style/`.
- `node --test src/Game/Map/atlas/style/buildAtlasStyle.test.js` passed 7/7. ESLint passed on the seven source and demo files. `node scripts/demo/atlas/style/render.mjs` produced 12 captures. With ATLAS_PACKS pointing to the three verified manifests and matching archives, the same command produced 16 captures. Chromium 131.0.6778.0, DPR 1, 1536 × 1024 and 390 × 844, bearing and pitch zero. No renderer errors. No models.
- Next action for Astra 3 is to mount the style below game overlays in the disposable London build and test a slow zoom across the coverage edge at z9. Host, HUD, motion, offline lifecycle, full build and gameplay checks remain outstanding. No notice added by Astra 2.
