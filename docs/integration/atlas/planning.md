# Living Atlas planning handoff

**22 December 2026 · Astra 3 · `atlas/plan` · planning base `b99db59d076e05212ba3ea9b86d3398f2d3041df`**  
[Plan and reference](README.md) · [Role briefs](assignments.md) · [Branch history](https://github.com/HazePURPLEx/open-historia-haze/commits/atlas/plan)

## For the owner

The plan keeps the game in a single flat view as you zoom from countries to streets. The first demonstration should let you find a home in Hackney and open the same character screen you already use. Two other Astra sessions can work alongside Astra 3 now. The Claude sessions can take separate assignments when their repairs are complete.

## What changed

- Documentation, a camera fixture and the original approved visual reference under `docs/integration/atlas/` only. Six copyable assignments are ready. No implementation branch was claimed for another session.
- Audited the current renderer, map options, markers, zoom thresholds and 6.6 archive. The initial snapshot was `499be3f5`. Trunk advanced to `b99db59d` during planning. Its changes did not touch map code. Recheck shared notices and catalogue before integration.
- The 6.6 scenario inspected has Git blob `8e77feee50e6569717a66dd29755e106793a9844`. The London source diagnosis, exact colour tuning, data size and worldwide coverage still need experiments.

## Tests

- Checked the reference at 1536 × 1024, SHA-256 `f78d73db3950eadd0ac7d3a6c9abc0ab55d225a1743dbfd87dd498dfb83f1bfb`. The asset is an unchanged WebP. Read the scenario ZIP and checked city points and region geometry.
- Documentation checks cover camera JSON, role links, repository paths and agreement between the six briefs. Gameplay tests, known-failure comparison, request traces, performance, build and live browser checks belong to the implementation candidate. None is claimed for this plan.
- No change to AI requests, game saves or scenario data. No gameplay AI calls.

## Players see

No visual change in the game yet. The image is the target. The first player-facing candidate must include its own screenshots, motion demonstration and notice.

## Open

Start with [Astra 3](assignments.md#astra-3), [Astra 1](assignments.md#astra-1) and [Astra 2](assignments.md#astra-2). Confirm a current common base and record it in `docs/integration/atlas/host.md` on `atlas/integration`. Record each contributor’s actual tested SHA as it arrives. The plan branch is the reference for all agents.

The remaining design review is a real gameplay comparison for London. The distribution decision comes after measuring real packs. No world archive, paid tile service, external deployment, new AI behaviour or merge is implied.
