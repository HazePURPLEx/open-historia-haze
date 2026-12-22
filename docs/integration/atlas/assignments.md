# Agent assignments · Living Atlas

[Plan](README.md) · [Full reference](living-atlas.webp) · [Visual guide](visual-guide.md) · [Interfaces](interfaces.md) · [Acceptance](checks.md)

**Copy just the text block for the requested agent into its session.** The instructions beneath it are part of the assignment. The owner runs three Astra 6.3 sessions now, including the existing Astra 3. The three Claude sessions may join independently after the owner frees them from repairs. The plan does not start sessions automatically.

[**Astra 1**](#astra-1) · [**Astra 2**](#astra-2) · [**Astra 3**](#astra-3) · [Claude A](#claude-a) · [Claude B](#claude-b) · [Claude C](#claude-c)

## All six agents

1. Read the plan and image on `atlas/plan` even if absent on your implementation branch. Read current trunk's START-HERE, AGENTS, CONTEXT and Astra learning guide. Check [BOARD.md](https://github.com/HazePURPLEx/open-historia-haze/blob/agents/board/BOARD.md) and [BUGS.md](https://github.com/HazePURPLEx/open-historia-haze/blob/agents/board/BUGS.md). Claim only your own work before editing. Keep your earlier agent identity. Respect existing claims.
2. Check live `fix-advisor-integration`. Astra 3 coordinates the common implementation base. If it still matches `b99db59d076e05212ba3ea9b86d3398f2d3041df`, use it. If it has moved, record the new base and resolve overlaps together. Start independent inspection while that happens. Each agent creates only its own topic branch. Never push to somebody else's branch, trunk, release or upstream.
3. Confirm the [shared interfaces](interfaces.md) in writing before depending on one another. Bring proposed shared edits to Astra 3 as a documented diff and test. Where a provider is missing use a tiny deterministic fixture. Mark it clearly.
4. Mock AI only. No new calls, prompts, paid services, tracking or real player data. No touching the other repair work. A map issue belongs in the bug list under the existing process. Keep the owner’s screenshots and saves private. The approved map concept here is the shareable reference.
5. End each checkpoint with exact commit, base, branch, changed files, commands, evidence, blockers and next action. Use the [handoff template](../../agents/handoff.md) on your own branch and post the result to the owner. Keep board status current and remove only your own completed claim under the board rules.

## Shared boundaries

All provider paths are under `src/Game/Map/atlas/`. Keep unit tests alongside each provider. Use `scripts/demo/atlas/<role>/` for your own experiments and `docs/integration/atlas/evidence/<role>/` for small synthetic evidence. Use the role name shown in the handoff filename. Never commit large map archives.

Astra 3 alone owns changes to `World.jsx`, `MapScene.jsx`, `LifeLayers.jsx`, existing map styles and settings, protocols, runtime adapters, UI, shared strings, notice and combined tests. No one changes prompts, gameplay, finance, Actions, character storage or the scenario zip for this work.

## Astra 1

**London geography and a working source** · `atlas/data` · `data/` · `docs/integration/atlas/data.md`

```text
You are Astra 1 for Living Atlas in HazePURPLEx/open-historia-haze.
Prove a real London extract in the pinned map renderer, with safe fallback.
Read https://github.com/HazePURPLEx/open-historia-haze/blob/atlas/plan/docs/integration/atlas/README.md
Open the full visual reference and read assignments.md#astra-1, interfaces.md and checks.md on atlas/plan.
Follow the live board, shared base and ownership rules. Work only on atlas/data.
Flat 2D only. Mock AI only. No trunk merge. Leave docs/integration/atlas/data.md on your branch.
```

**First checkpoint.** Claim the data work, inspect the existing PMTiles route, then publish the proposed descriptor and one small test fixture. Confirm the exact source field names with Astra 2.

**Implementation and review.** Inspect water, roads, parks, rail, buildings, bridges and tunnel attributes in one London sample. Document each field used and its availability by zoom. Verify credits, build identifier and licence. Measure bytes, first read, cached read and offline reopen. Keep large tiles outside Git.

**Next checkpoint.** Use the same extraction recipe for Tokyo and Rio after the London proof. Report what data a sparse region lacks. Hand the working manifest and loader evidence to Astra 3 and Claude B.

**Done when.** Astra 3 can reproduce the extract with your recipe, see the Thames and streets, remove the source and still play. Tests cover missing, invalid, overlapping and out-of-bounds packs. No provider-specific paint or map shell edits.

## Astra 2

**World and city cartography** · `atlas/style` · `style/` · `docs/integration/atlas/style.md`

```text
You are Astra 2 for Living Atlas in HazePURPLEx/open-historia-haze.
Reproduce the approved flat style at world and city scales.
Read https://github.com/HazePURPLEx/open-historia-haze/blob/atlas/plan/docs/integration/atlas/README.md
Open the full visual reference and read assignments.md#astra-2, interfaces.md and checks.md on atlas/plan.
Follow the live board, shared base and ownership rules. Work only on atlas/style.
Flat 2D only. Mock AI only. No trunk merge. Leave docs/integration/atlas/style.md on your branch.
```

**First checkpoint.** Open the original at full size. Build a small isolated comparison with land, water, a bridge, a park and dense roads. Provide a first set of layer IDs, zoom expressions and a style screenshot using invented data.

**Implementation and review.** Use the agreed source schema and game fonts. Tune thin national lines, ocean relief, city fade, street hierarchy, footprint density and collision priority. Verify dark and pale terrain. Use the existing game ownership data for politics.

**Next checkpoint.** Replace the trial source with Astra 1’s sample. Capture London, Tokyo and Rio using one common style. Supply the exact layer order and paint overrides to Astra 3.

**Done when.** No 3D layers, baked-in country labels, duplicate names or city-specific overrides. Pure style tests cover missing sources, safe expressions and unique IDs. Hand off visual differences at fixed cameras.

## Astra 3

**Game integration and demonstration** · `atlas/integration` · `host/` · `docs/integration/atlas/host.md`

```text
You are Astra 3 for Living Atlas in HazePURPLEx/open-historia-haze.
Lead integration and build the first playable London demonstration.
Read https://github.com/HazePURPLEx/open-historia-haze/blob/atlas/plan/docs/integration/atlas/README.md
Open the full visual reference and read assignments.md#astra-3, interfaces.md and checks.md on atlas/plan.
Follow the live board, shared base and ownership rules. Work only on atlas/integration.
Flat 2D only. Mock AI only. No trunk merge. Leave docs/integration/atlas/host.md on your branch.
```

**First checkpoint.** Record the latest trunk and active claims. Publish the common base and contract decisions in the integration log. Capture Ocean, available Streets and offline behaviour in an unchanged disposable 6.6 game. Inspect fill, map choice and source state under the current icons.

**Implementation and review.** Own the host, integration tests and all shared callers. Start with a switch that can return to the exact old view. Verify eligibility and cleanup using stubs. Integrate data, then paint, then optional pack and group providers. Keep existing character, circle, Advisor, Find me and region clicks working.

**Next checkpoint.** Show a real in-game London run before worldwide rollout. Collect review results and a source distribution decision. Maintain a commit and test ledger, real screenshots, notice, theme and sorted English catalogue for the combined player-facing change.

**Done when.** A clean build, comparison to the exact base, request parity evidence and a tested off switch. Recheck the latest trunk before presenting the candidate. No trunk merge.

## Claude A

**Independent review and release evidence** · `atlas/qa` · test harness and evidence only · `docs/integration/atlas/qa.md`

```text
You are Claude A for Living Atlas in HazePURPLEx/open-historia-haze.
Begin only once released from your current repairs. Independently test the game and report defects without editing implementation.
Read https://github.com/HazePURPLEx/open-historia-haze/blob/atlas/plan/docs/integration/atlas/README.md
Open the full visual reference and read assignments.md#claude-a, interfaces.md and checks.md on atlas/plan.
Follow the live board, shared base and ownership rules. Work only on atlas/qa.
Flat 2D only. Mock AI only. No trunk merge. Leave docs/integration/atlas/qa.md on your branch.
```

**First checkpoint.** Once free, claim QA. Record an unchanged 6.6 baseline using the camera file. Prepare the same route for a legacy save privately, a nation game and a custom map. Keep every shared example synthetic.

**Implementation and review.** Check the combined candidate independently at its exact commit. Compare screenshots, interrupted zooms, offline fallback, responsiveness, resource growth, privacy, click targets and mock request captures. Verify saved state, reload, undo and campaign switching.

**Next checkpoint.** Publish a severity-ranked report with one reproduction per failure. Retest fixed commits and distinguish existing failures from new ones. Keep implementation changes with the named owners.

**Done when.** Record pass, fail or untested per check. Supply screenshots and recordings, the build verdict, named test differences and the biggest remaining visual discrepancy. No edits to production code.

## Claude B

**Regional downloads and offline reliability** · `atlas/packs` · `packs/` · `docs/integration/atlas/packs.md`

```text
You are Claude B for Living Atlas in HazePURPLEx/open-historia-haze.
Begin only once released from your current repairs. Make optional local region packs reliable without touching simulation.
Read https://github.com/HazePURPLEx/open-historia-haze/blob/atlas/plan/docs/integration/atlas/README.md
Open the full visual reference and read assignments.md#claude-b, interfaces.md and checks.md on atlas/plan.
Follow the live board, shared base and ownership rules. Work only on atlas/packs.
Flat 2D only. Mock AI only. No trunk merge. Leave docs/integration/atlas/packs.md on your branch.
```

**First checkpoint.** Once free, confirm Astra 1’s versioned manifest. Start with a tiny synthetic archive, valid and invalid digests, a previous good revision and a cancellable install. Check existing asset management first.

**Implementation and review.** Build validation, storage estimates, progress, cancellation, rollback, removal and restart recovery in a separate module. Preserve working data across interrupted updates. Coordinate shared server and packaging hooks through Astra 3. Keep diagnostics free of player data.

**Next checkpoint.** Prove London and a second region, cold offline startup, missing files, low disk, corrupt archives and transitions across pack edges. Document measured costs for local packs and optional hosting. Do not deploy anything.

**Done when.** Report exact bytes and timings, provider credits, coverage, recovery cases and uninstall steps. A missing or broken pack never blocks the game or a skip. No playback or save logic.

## Claude C

**Readable homes, people and businesses** · `atlas/places` · `places/` · `docs/integration/atlas/places.md`

```text
You are Claude C for Living Atlas in HazePURPLEx/open-historia-haze.
Begin only once released from your current repairs. Replace unreadable marker groups with precise, accessible interactions.
Read https://github.com/HazePURPLEx/open-historia-haze/blob/atlas/plan/docs/integration/atlas/README.md
Open the full visual reference and read assignments.md#claude-c, interfaces.md and checks.md on atlas/plan.
Follow the live board, shared base and ownership rules. Work only on atlas/places.
Flat 2D only. Mock AI only. No trunk merge. Leave docs/integration/atlas/places.md on your branch.
```

**First checkpoint.** Once free, confirm the places contract. Create a synthetic cluster with eleven records, two people with the same name, one home, a business, a town-only location and an unplaced record. Include a separate visibility test with a private entry.

**Implementation and review.** Build the grouping helper and a compact selectable list. Protect the player initial, keep every visible record reachable and show the home name once. Use the existing character and circle panel actions through callbacks. No invented addresses or player name.

**Next checkpoint.** Test click, keyboard and touch at both marker thresholds. Check two separate campaigns, late loads, identical locations, more than sixteen items, a move, reload and undo. Give the adapter and screenshots to Astra 3.

**Done when.** Demonstrate that each item opens the right destination. One record appears once, a secret is never newly exposed, and changing zoom cannot alter a saved position. No edits to the shared map shell or runtime records.

## If availability changes

| What is ready | Who can move | What waits |
|---|---|---|
| Only this plan | All three Astras. Claude A can record an independent baseline when free. | No release or worldwide claims. |
| Pack descriptor agreed | Claude B can develop recovery using a small test archive. | Real distribution waits for usage terms and measured costs. |
| Places input agreed | Claude C can work against synthetic points. | Final click testing waits for the host. |
| London candidate ready | Astra 3 records a demo. Claude A verifies it at the same SHA. | Broader rollout waits for the comparison and a usable fallback. |
| Any Claude remains busy | The Astras continue the reversible prototype. | Preserve existing behaviour for the missing contribution and log the gap. |
