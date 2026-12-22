# Astra 2 backup · Cartography and rendering

**Standby only.** The original agent has started. Reading this guide does not transfer the work. The owner activates one replacement when the original has paused or run out of usage. This role is independent of Claude A, B and C’s later assignments.

## Copy into the replacement session when needed

```text
Take over the Living Atlas Astra 2 role in HazePURPLEx/open-historia-haze.
Read https://github.com/HazePURPLEx/open-historia-haze/blob/atlas/plan/docs/integration/atlas/backup-astra-2.md and follow its recovery steps.
Work only on atlas/style. Preserve all existing commits and report the last verified SHA before continuing.
Read the current handoff and compare actual work with the approved reference image.
Coordinate with the current integration lead. Mock AI only. No trunk merge.
```

## For the original agent · before you pause

Keep working on your assigned task. At the first useful checkpoint, push a small, reviewable commit on `atlas/style`. Update `docs/integration/atlas/style.md` on that branch even if work is incomplete. Include this short block. The tested SHA is the code commit before the report commit.

```text
Status   Active / paused for transfer / ready for integration
Base and last tested code SHA
Last working result and exact command to reproduce
Files, fixtures and evidence paths
Contract agreed with the other agent and lead, including any pending question
Failures, limitations and untested cases
Next single action
```

Push the report and verify the remote branch contains both commits. Tell the owner the branch, remote SHA and any local-only work. Update your own board row to reflect your actual status. A checkpoint alone does not hand over the branch.

## For the replacement · recover first

1. Read [START-HERE](https://github.com/HazePURPLEx/open-historia-haze/blob/fix-advisor-integration/START-HERE.md), [AGENTS](https://github.com/HazePURPLEx/open-historia-haze/blob/fix-advisor-integration/AGENTS.md), the [live board](https://github.com/HazePURPLEx/open-historia-haze/blob/agents/board/BOARD.md) and [bug list](https://github.com/HazePURPLEx/open-historia-haze/blob/agents/board/BUGS.md). Read [the plan](README.md), [your assignment](assignments.md#astra-2), [interfaces](interfaces.md), [visual guide](visual-guide.md) and [checks](checks.md) on `atlas/plan`.
2. Confirm the owner has transferred the role. If the outgoing agent might still be writing, resolve the overlap with the owner and integration lead before making changes. Identify yourself on the board under your own name as Astra 2 cover. Preserve everyone else's rows.
3. Inspect GitHub directly or run the commands below in a clean checkout. Substitute the fork's actual remote name for `origin`. Never reset a dirty checkout, force-push or replace a branch with a fresh copy of trunk.

```bash
git status --short --branch
git ls-remote --heads origin fix-advisor-integration atlas/style atlas/data atlas/integration
# When atlas/style exists
git fetch origin refs/heads/atlas/style
git log -5 --oneline FETCH_HEAD
git show FETCH_HEAD:docs/integration/atlas/style.md
```

4. Compare the report with later commits and tests. Check `docs/integration/atlas/host.md` on `atlas/integration` and `data.md` on `atlas/data` when available. Confirm the shared base, interface version and any agreed changes. Treat the lead as the person currently covering Astra 3, even after a transfer.
5. **Existing branch:** resume from its latest remote commit. If the report is absent, inspect the diff against the agreed base, reproduce the smallest existing check and document the verified state. **No branch:** check with the owner for unpushed work or another branch first. Only if none exists, start from the current agreed trunk SHA. The plan commit is a documentation reference.
6. Send the owner a short recovery summary with branch, SHA, what still works, what remains unverified and the next action. Resume the first incomplete step below. Avoid repeating successful work without a reason.

## Role-specific work

**First playable result.** The world has deep water, lighter shelves, muted country colours and clear labels. The same continuous flat map reveals the Thames, parks, streets and quiet building footprints when zoomed in. The player remains easy to find.

[Open the approved full-size reference](living-atlas.webp)

![The approved world, London, Tokyo and Rio comparison.](living-atlas.webp)

1. **Recover the last render.** Find the latest screenshot and its tested commit, scene fixture, renderer version, viewport, camera, fonts and weather. Re-render that exact scene first. The reference is a design target. Use the real renderer for evidence and keep all four views in one continuous map.
2. **Preserve the agreement.** In `style/buildAtlasStyle.js` under the Atlas root, keep `buildAtlasStyle({ sources, fonts, reducedMotion })` returning `{ layers, politicalOpacity, labelRules }`. Check the country and city fade ranges and `selectedOnlyAt`. Maintain unique `atlas-` layer IDs and the actual source IDs from Astra 1. Return pure style data.
3. **Start with the smallest working scene.** Without a real pack, use invented water, land, a park, a bridge and dense streets. Check the world style with no regional source. When the London schema arrives, verify layer names, zoom availability, bridge and tunnel ordering, and missing fields before changing the palette.
4. **Tune the same views.** Use [cameras.json](cameras.json) at 1536 × 1024 and 390 × 844. Check the transitions around zooms 9 and 14 and inspect 16. Country labels should fade before they obscure London. Roads must survive rain. Leave the player’s gold badge readable. Keep the game’s political boundaries and suppress duplicate imported labels. No 3D buildings, forced camera tilt, city-specific styling or concept art as a map texture.
5. **Test and compare.** Check empty sources, unique layer IDs, valid zoom expressions, reduced motion, pale and dark ground and missing fonts. Capture the same route through London before and after. When data permits, compare Tokyo and Rio with the exact same rules. Label fixture, standalone renderer and integrated game evidence separately.

**Save first if usage is low.** Prioritise a reproducible render command, a small screenshot and the exact style settings that produced it. Include layer order, palette, zoom stops, source schema revision, known visual issues and one next adjustment. If the renderer cannot run, save the fixture and test output. Mark the visual check untested.

**Do not take over** data extraction, host integration or marker interactions. Send insertion points, paint overrides, label collision risks and restoration requirements to the integration lead.

## Boundaries and handback

Own `src/Game/Map/atlas/style/` and its tests, `scripts/demo/atlas/style/`, `docs/integration/atlas/evidence/style/` and `docs/integration/atlas/style.md`. Send proposed shared edits and a reproduction to the lead. Keep the existing renderer, game panels, records, scenario files and map choices intact. No new simulation logic, provider calls, prompt content, paid services, uploads of private saves or commits of large tiles. Use synthetic evidence.

Run the role’s exact targeted tests and demo, then update the same handoff using the [project template](../../agents/handoff.md). Record what ran, what failed and what still needs the integrated game. Leave shared wiring, full-suite comparison, release and merge to the lead. If the original agent returns, explicitly hand back at a verified commit before either session edits again.
