# Astra Medium 2 — Paths

Branch `rework-paths`. The tested gameplay tree ends at `a9c54ae5546803ea67d1a7a658bd3ef04ce43ee4`. The following handover commit includes this document and a correction to the proposed Changes UI patch. Base `f96ad3b1f7d6c835251a59e7caf5edb462daf345`. No shared branch was merged or updated.

## Player walkthrough

Use a single-person game. Original ledgers, cult editing and the scenario ZIP remain intact. All three Mirrors start away in 5.4.1. Returning a Mirror unlocks her own organisational role. The simulation reads the saved form and return flag.

1. Under Character → Secrets → Shadow Ledger, select the returned Architect or an active adult Circle ally with a birth record and either a secret agreement or close standing and recorded loyalty. Open a channel to a named organisation. After two days with the Architect, use the same ally and target for a one-day audience and then a one-day endorsement. A regular ally takes seven days for the first introduction and three for new introductions after reaching 30 trust on a channel. Brief reveals just that assignment. Personal and family records are untouched.
2. Under Character → Secrets → Warlord's Ledger, choose personal command, an ally or the returned Warlord. Escort once, stand guard until recalled, or secure a selected holding. Select a current rival only to confront them. A routine detail takes three days at strength one. The Warlord, an existing guard post or personal Bubble protection starts at five. Authority accumulates on completion. Strength three deters a routine challenge, five can end an active feud. A matching claimant standing down can restore contested turf. Existing income terms stay intact.
3. Under Household → Cults, use an existing group or found one. Give a member or the returned Paragon a goal. Run once, weekly or every 30 days. For gatherings, mark warm or close adult Circle contacts who have already agreed to join. Recruitment uses those records. The player records agreement. The engine never infers it from devotion. Mentoring raises devotion and promotes eligible junior members without assigning the top rank. Service triples progress. Each 25 points across chapter orders adds a recruitment place. Matching Circle interests and devotion increase output. A reserved private endorsement adds five impact to the first meeting only. Recall releases an unused reservation. Recent meetings show the last twelve outcomes.
4. Advance time and reopen the same panel. Orders show their next date or outcome. Recall stops pending work and can withdraw a posted detail. Existing progress remains. These controls are hidden in shared multiplayer.

## Integration

- The current person-mode skip calls `settleCults` in `src/runtime/threeForms.js`. It now runs `advancePaths(world, actualStop)` before the empty-cult check. No provider calls or second calendar. If moving it into the common scheduler, move that call and preserve actual-stop semantics. Chronological processing resolves ties in saved order.
- `src/runtime/pathOrders.js` exports `issuePath(world, input, date)`, `revisePath(world, id, date, inform)`, `briefFor(world, viewer)`, and selectors. The caller supplies one stable ID per instruction. Input uses kind, agent, task and target. Command can add rival and turf IDs. Chapter uses scope (cult ID), cadence (0, 7 or 30), volunteers (Circle IDs) and optional sponsor (channel ID). See pathOrders.test.js for fixtures. Do not accept orders from casual discussion.
- Keep `world.paths` in save and rollback snapshots. Orders are their own receipts. The chapter counters, trust, command posts and last devotion settlement survive JSON reload. Settlement also writes the existing household roster and character rival and turf stages. No second roster, wallet or market. No player display name is used as identity.
- The integrator owns shared history. Apply `git apply docs/integration/paths-undo.patch` on the integration branch or port the same section registration, normalizer, generic history note and UI label. Run `node docs/integration/paths-undo.mjs` and `node --test src/runtime/recordChanges.test.js`. This patch is intentionally separate. Until applied, Recall works but path-only changes do not have shared Changes-tab Undo. Use the normal whole-turn rollback for skips.
- For Advisor or character context pass only a trusted viewer ID to briefFor. The player sees their own network. A delegate or informed Circle contact sees only assignment facts. Do not serialize all of world.paths to a general prompt. The People worker should supply durable knowledge and decision events when ready. Mirror IDs use the mirror form. Other agents use Circle IDs. The current character dialogue does not consume the projection automatically.
- Preserve notice `2026-12-standing-orders-paths` and its theme when reconciling notices. The English catalog includes 73 path additions and 297 missing existing entries from the branch's extraction test. No translation provider ran.

## Verification

- 229 passed, zero failed with the command below. The separate journal patch passed its fixture and all 17 record-history tests when applied and was then removed from shared source.
- Final production build passed with a larger heap after the default 2 GB Node heap ran out. PowerShell can set `$env:NODE_OPTIONS = "--max-old-space-size=7400"` for the build. Vite warned about large chunks and mixed static and dynamic imports.
- Browser smoke at 390 and 1150 pixels used real React components with a mock store and no provider. Submitted all three paths, advanced a month, checked receipts and recalled a repeating assignment. Previewed the notice behind the door in the production build at phone width.
- Extracted 5.4.1 locally. Confirmed no returned Mirrors at start. In a disposable copy with all three returned and a test foundation, one month produced access, an escort and five weekly service meetings worth 90 points. A day-one stop, world normalization, reload, resume and replay matched the same path records. A year produced 53 meetings. No paid calls, real saves or private files uploaded.

```sh
node --test src/runtime/{pathOrders,threeForms,review20261217,cults,warlordsLedger,mirrors,i18nCatalog,recordChanges,household,character,circle,mirrorMoves,affairs,contacts}.test.js src/Game/GameUI/updates/updateNotices.test.js src/noGradients.test.js
```

## Remaining work

- Run a full server-backed campaign through the integrated Advisor, shared scheduler and whole-turn rollback. The mock response supplied an actual stop date, without running a live model.
- Network targets are player-entered organisation names. Access and endorsements are simulated records, without an independent world institution registry or financial transactions. Authority and guard posts affect these command operations. Other event producers still need to consult the protection records.
- Contact matching for interests uses words from roles and recorded feelings. Non-Mirror loyalty recognition uses a small set of English values. A stable People decision API would improve both. Reconcile same-day status changes with the shared scheduler since the current hook sees the end-of-window roster.
- User-assigned goals accumulate progress and increase recruitment capacity. They do not execute arbitrary free-text world changes. Keep completed order IDs during any future history compaction to preserve idempotency.
