# Astra 1 backup · Geography and offline map data

**Standby only.** The original agent has started. Reading this guide does not transfer the work. The owner activates one replacement when the original has paused or run out of usage. This role is independent of Claude A, B and C’s later assignments.

## Copy into the replacement session when needed

```text
Take over the Living Atlas Astra 1 role in HazePURPLEx/open-historia-haze.
Read https://github.com/HazePURPLEx/open-historia-haze/blob/atlas/plan/docs/integration/atlas/backup-astra-1.md and follow its recovery steps.
Work only on atlas/data. Preserve all existing commits and report the last verified SHA before continuing.
Read the current handoff and compare actual work with the approved reference image.
Coordinate with the current integration lead. Mock AI only. No trunk merge.
```

## For the original agent · before you pause

Keep working on your assigned task. At the first useful checkpoint, push a small, reviewable commit on `atlas/data`. Update `docs/integration/atlas/data.md` on that branch even if work is incomplete. Include this short block. The tested SHA is the code commit before the report commit.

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

1. Read [START-HERE](https://github.com/HazePURPLEx/open-historia-haze/blob/fix-advisor-integration/START-HERE.md), [AGENTS](https://github.com/HazePURPLEx/open-historia-haze/blob/fix-advisor-integration/AGENTS.md), the [live board](https://github.com/HazePURPLEx/open-historia-haze/blob/agents/board/BOARD.md) and [bug list](https://github.com/HazePURPLEx/open-historia-haze/blob/agents/board/BUGS.md). Read [the plan](README.md), [your assignment](assignments.md#astra-1), [interfaces](interfaces.md), [visual guide](visual-guide.md) and [checks](checks.md) on `atlas/plan`.
2. Confirm the owner has transferred the role. If the outgoing agent might still be writing, resolve the overlap with the owner and integration lead before making changes. Identify yourself on the board under your own name as Astra 1 cover. Preserve everyone else's rows.
3. Inspect GitHub directly or run the commands below in a clean checkout. Substitute the fork's actual remote name for `origin`. Never reset a dirty checkout, force-push or replace a branch with a fresh copy of trunk.

```bash
git status --short --branch
git ls-remote --heads origin fix-advisor-integration atlas/data atlas/style atlas/integration
# When atlas/data exists
git fetch origin refs/heads/atlas/data
git log -5 --oneline FETCH_HEAD
git show FETCH_HEAD:docs/integration/atlas/data.md
```

4. Compare the report with later commits and tests. Check `docs/integration/atlas/host.md` on `atlas/integration` and `style.md` on `atlas/style` when available. Confirm the shared base, interface version and any agreed changes. Treat the lead as the person currently covering Astra 3, even after a transfer.
5. **Existing branch:** resume from its latest remote commit. If the report is absent, inspect the diff against the agreed base, reproduce the smallest existing check and document the verified state. **No branch:** check with the owner for unpushed work or another branch first. Only if none exists, start from the current agreed trunk SHA. The plan commit is a documentation reference.
6. Send the owner a short recovery summary with branch, SHA, what still works, what remains unverified and the next action. Resume the first incomplete step below. Avoid repeating successful work without a reason.

## Role-specific work

**First playable result.** Astra 3 can open a genuine London sample in the game's pinned MapLibre renderer, recognise the Thames and surrounding streets, then remove the sample and still use the existing map.

1. **Recover the source.** Check which archive, build and schema the original agent actually used. Read the existing PMTiles registration in `src/Game/Map/mapLibreSetup.js` and `src/runtime/assets.js`. If only a fixture exists, keep it available for Astra 2 while obtaining the real sample. Never claim a fixture proves London coverage.
2. **Preserve the agreement.** Confirm `resolveAtlasSource({ packs, viewport, zoom, enabled })` returns `{ state, sources, reason }` with `off`, `missing`, `ready` or `error`. The resolver is pure. A registered source can be ready while its tiles are still loading. The host decides when to fade the underlying map.
3. **Reproduce London.** If no bounds have been agreed, start with west −0.35, south 51.38, east 0.16 and north 51.66 at tile zooms 9–15. Check camera zoom 16 separately. Verify water, parks, rail, roads, tunnels, bridges and buildings. Record exact source-layer names, field types, observed values and available zooms. Give Astra 2 a tiny compatible fixture plus that field table.
4. **Test failure paths.** Exercise disabled, missing, malformed, out-of-bounds, partial coverage, duplicate revision, adjoining packs, a date-line viewport and offline reopening. Measure bytes, cold load and warm read. Ensure the source does not request data from a save. Leave install, rollback and removal tooling to the later packs agent.
5. **Next geography.** Once the London result is reproducible, apply the same recipe to Tokyo and Rio. Document missing detail honestly. Use the [fixed cameras](cameras.json) for comparisons with Astra 2.

**Save first if usage is low.** Prioritise an extract recipe and field table. Include source URL without credentials, build date, tool version, exact command, bounds, zooms, checksum, bytes, schema, usage terms, attribution and expected local asset key. A path on the outgoing agent’s machine alone cannot recover the data. When access is blocked, report the failing step and preserve the small test fixture.

**Do not take over** styling, shared protocols or the installer. The integration lead handles wiring. The later packs agent receives the validated descriptor and recovery cases.

## Boundaries and handback

Own `src/Game/Map/atlas/data/` and its tests, `scripts/demo/atlas/data/`, `docs/integration/atlas/evidence/data/` and `docs/integration/atlas/data.md`. Send proposed shared edits and a reproduction to the lead. Keep the existing renderer, game panels, records, scenario files and map choices intact. No new simulation logic, provider calls, prompt content, paid services, uploads of private saves or commits of large tiles. Use synthetic evidence.

Run the role’s exact targeted tests and demo, then update the same handoff using the [project template](../../agents/handoff.md). Record what ran, what failed and what still needs the integrated game. Leave shared wiring, full-suite comparison, release and merge to the lead. If the original agent returns, explicitly hand back at a verified commit before either session edits again.
