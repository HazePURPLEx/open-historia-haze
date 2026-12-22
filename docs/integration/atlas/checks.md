# Playable demonstration and acceptance

[Plan](README.md) · [Visual reference](living-atlas.webp) · [Camera file](cameras.json) · [Assignments](assignments.md)

This checklist describes future implementation tests. Leave a check marked **untested** until someone records a result at a named commit.

## First demonstration · London

Use a disposable game from the current Roboticist 6.6 scenario on 25 March 2016, or record the closest available game date. Use invented people and places. The fixed cameras are for testing. They never override the actual player's location.

1. Capture the old view at world, Britain, London, Thames and Hackney. Record device, browser, viewport, pixel ratio, selected basemap, offline state, terrain, weather, source errors and political opacity. Recheck with reduced political opacity and the existing Streets option if the scenario permits it. Restore the original preferences.
2. Enable Atlas. Record an uninterrupted scroll from Britain across zooms 9, 12, 14 and 16, pan over the Thames, then return to Britain. The world should retain colour and terrain. Water, parks, rail and streets should emerge beneath the game controls. Check that the last usable detail stays visible as tiles load.
3. Use an invented test home with a known pin near Hackney, one company, two people who share a name and several town-only contacts. Tap a group, select a person, open the home and press Find me. Confirm each opens the expected existing panel once. Zoom and pan alone leave the player's position, money, orders and ownership unchanged.
4. In the main Advisor, use a supported mocked move and a hypothetical in separate copies. For example, “Could I move to another flat in Hackney?” should leave the save alone. “I move into the Hackney flat I already own today” should reflect the same saved outcome as the unmodified game. Verify the actual record before judging the map. If the base cannot file the action, log that separately and use a valid saved fixture to test the map. No new command parsing.
5. Reload, undo the supported move, switch campaigns with a tile still loading, then return. Check the panel, location and map agree with the active save. A late callback cannot restore a stale marker. Disable Atlas and confirm the previous map, camera, panels and preferences work.
6. Remove the London pack and repeat. Try offline startup with and without a pack, a corrupt archive, cancelled install and interrupted update. The existing map must still work. Never make a turn or a load wait on a regional download.

## Regression matrix

| Check | Required observation | Primary check |
|---|---|---|
| World, country, city, street | Same continuous map, recognisable rivers and roads. No blank grey close-up with good data. Show a city with no pack as well. | Astra 2 / Claude A |
| London, Tokyo, Rio | Identical style rules, different geography, no duplicate official city labels. Test after zooming back out. | Astra 1 / Astra 2 |
| Location precision | Pinned, town-only, missing, shared address, 11 records, 17+ records, long names, accents, secret and hidden until revealed | Claude C |
| Game interactions | Country, region, character, circle, Find me, event marker and existing map modes remain clickable. No panel opens twice. | Astra 3 |
| Different worlds | Fresh and legacy Roboticist, ordinary nation, fictional map, custom picture, globe, Moon, Mars. Earth packs stay off in incompatible modes. | Claude A |
| Delivery | Checksum, limited space, cancellation, cache reuse, upgrade rollback, uninstall, organisation of attribution, edge of two packs, crossing ±180° | Claude B |
| Interface | 1536 × 1024 and 390 × 844, keyboard focus, touch, reduced motion, rain and snow. Date and Advisor usable. Check different platforms actually affected. | Claude A |
| Time and money | Mock turn with a map-visible location change and a business payment. Compare actual saved values against base. Panning and toggles trigger zero model requests or extra game commits. | Astra 3 / Claude A |

## How to measure

Use the same game, camera path, machine, zoom speed, viewport and build mode. Run each cold and warm route three times. Keep raw samples. Cold means the test map cache starts empty. Warm means the second visit with the same installed pack. Leave the player's real data untouched.

- Record time to first usable map, time to detailed streets, p95 frame time while zooming, peak memory, request count and bytes. Repeat ten round trips and five on/off cycles. Count active map sources, layers and listeners after each. Investigate growth or duplicate IDs.
- **Proposed investigation thresholds** for the first desktop trial are p95 frame time over 33 ms during the warm route, or a median first-usable-map regression above 10% against base. These are engineering targets. Establish phone targets from real devices. Record exact hardware and missing measurements.
- **Hard failures** include a changed save from navigation, a broken existing action, a newly visible private record, a previous campaign's marker, extra AI calls or prompt content, blocked time skips, a frozen blank map or loss of the off switch. Hold the affected candidate and assign the failure to its owner.
- Measure matched seven-day skips on base, candidate off and candidate on. Compare provider call count, task, payload size and hashes of prompt, history and schema. Check token counts only when available. Separate changed gameplay state from overhead with an identical-save run. Time matched skips separately from renderer work.

## Commands and evidence

Run from the repository root on the exact base and on the combined candidate. Use the project's normal dependency setup. Keep all provider calls mocked. The demo runner below checks **6.5**. Capture **6.6** separately using the main Advisor, background checks and timeline skip.

```bash
node --test src/runtime/lifeOnMap.test.js src/runtime/mapSettings.test.js
node --test src/Game/GameUI/updates/updateNotices.test.js src/noGradients.test.js src/runtime/i18nCatalog.test.js
npm test
npm run build
bash scripts/demo/nativeEvents.sh "/tmp/atlas-$(git rev-parse --short HEAD).jsonl"
```

Also run each provider's new tests by exact filename. Recheck the [known failures](../../../AGENTS.md) by name on the same base. The documented count is 24. Report every difference. Use a separate clean checkout for browser proof. Check the desktop build as well as development mode.

Astra 3 records the integrated candidate SHA, input SHAs, unresolved issues, and evidence links. Include before and after images at matched cameras and the zoom recording in any visual pull request. Include a major-update notice, theme, English strings, phone preview and reduced-motion check under [the notice guide](../../update-notices.md). The documentation branch itself needs no notice.

| Result | Record |
|---|---|
| Build and platform | Branch, base and tested SHA, environment, date, device and viewport |
| Scenario | Scenario version and archive hash, synthetic fixture ID, camera ID, pack revision and weather |
| Outcome | Expected, observed, pass / fail / untested, severity, owner and retest SHA |
| Evidence | Commands, screenshots, recordings, metrics, request diff and any untested path |

**Rollback.** Disable the Atlas preference, stop its own requests, detach its own layers and restore the prior map settings. Confirm the same save works in the unchanged build. Keep pack deletion independent of save deletion. Only the designated integrator may later merge under the live board procedure.
