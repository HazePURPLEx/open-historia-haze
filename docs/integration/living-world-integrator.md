# Living World • integration handover

Prepared 19 December 2026 for HazePURPLEx/open-historia-haze. This is the job for the fresh integration agent. Read this once, then keep a short progress log in this branch so a replacement can resume without the chat.

## Start here

- Work on `living-world-integration`. This branch was created from `intimacy-integration` at `cb6e0ae265062fa0ba4e2ede791fcabf39894816`. At handover it contains this guide and no Phase 2 gameplay changes. The three worker names below are proposed destinations. Confirm actual names and heads with GitHub before using them.
- Use `scenarios/Fate-London-Roboticist-5.4.1-Scenario.zip`. Ignore the obsolete original Fate document. The raw world lacks the player birth date until setup. The start form sets 19 March 1997. Use the chosen player name and identity. Do not hardcode either.
- Read `AGENTS.md`, `docs/integration/one-to-one-integration.md`, the latest worker handovers, and any local instructions. The previous integrated code already includes private scene continuity, affairs, autonomous invitations, drive and campaign-switch fixes. Preserve them.
- Single-player only. Use disposable campaigns, synthetic people, fixed replies and mock providers. No paid AI calls, real player uploads or multiplayer work. Leave `intimacy-integration`, `rework-candidate`, `space-layer`, worker branches and the scenario archive untouched. Promotion and scenario edits are separate owner decisions.
- This protagonist is intentionally exceptionally capable. Keep authored strengths effective. Avoid invented penalties, automatic scandals, betrayal or new manual bookkeeping. Other scenarios must still work without these traits.

## Who owns what

| Role | Proposed branch | Expected working result |
| --- | --- | --- |
| Opus • events and timeskips | `rework-event-intelligence` | Ground events in real assets and decisions, validate structured effects and dates, recover from malformed replies and keep the prompt concise. |
| Advisor worker | `rework-advisor-execution` | Start with one multi-step order, real execution, duplicate prevention and honest partial failure. Then extend references, cancellation and recurring orders as time permits. |
| Astra • autonomous life | `rework-autonomous-life` | Independent initiatives from existing people, staff and recruited Mirrors. Produce dated actions or proposals with private audiences, availability and cooldowns. |
| Fresh integration agent | `living-world-integration` | Reconcile the shared write paths, fix cross-system defects, test real entry points and publish the verified combined candidate. |

If the outgoing agent takes the first Advisor slice, give only the remaining Advisor work to a second agent after the first push. A spare agent can independently test the candidate. Do not have two workers rewrite the same command router.

At inspection `event-quality` pointed to `567e2d47b618668f9510f946005098fdd6f649bf`, 28 commits behind the baseline, zero ahead. Its earlier work was paused. Check again for later pushes. Do not merge that old base or infer unpublished changes.

## First 15 minutes

1. Check the active branch, remote and dirty files. Use a clean separate checkout if other work is present. Fetch and compare each worker with the pinned baseline. Record the exact SHA, merge base, changed files, tests, open issues and unapplied patches. A chat report is a lead, not verification.
2. Classify each item as waiting, ready, integrated, verified or blocked. For every branch check that the changed code is reachable from the game. An exported helper with only a unit test is unfinished. Reproduce the current issue before changing it.
3. Establish a test baseline and one mock campaign. Snapshot world, game date, account balances, active orders, planner, private threads, drive, public events and provider call counts. Run worker tests on their own revisions before comparing the combined result.

Example Bash inspection from a clean checkout. Substitute actual remote branch names.

```bash
git status --short --branch
git remote -v
git fetch origin
git branch -r
git switch living-world-integration
git pull --ff-only origin living-world-integration
BASE=cb6e0ae265062fa0ba4e2ede791fcabf39894816
git merge-base --is-ancestor "$BASE" HEAD
git log --oneline "$BASE"..origin/rework-advisor-execution
git diff --stat "$BASE"...origin/rework-advisor-execution
```

## Integration order and boundaries

1. **Agree on evidence first.** Map each worker's fields to existing records. For an action identify campaign, actor, source request or order, occurrence date, target ID, accepted outcome and audience. Reuse current receipts and journals. Resubmitting the same occurrence must do nothing. Two distinct orders on the same date must remain distinct. Names can be ambiguous or change.
2. **Advisor execution.** Trace `src/Game/GameUI/advisor.jsx` into `src/runtime/advisorCommands.js` and `commitments.js`. Check `src/Game/AI/main.jsx`, `householdFiling.js` and `src/runtime/advisorProposals.js` for a second model-driven write. Questions and roleplay may update the conversation only. A real command may update records or queue a plan. It must not advance the clock by itself. An explicit event submission is separate. Check campaign, actor, conversation and cancellation again after awaited replies, including A → B → A.
3. **Autonomous settlement.** Trace the actual order in `src/Game/AI/gameplay.js`. Look for `settleCommitments`, `settleSchedule`, `settleCompanyPolicies` and `settleMirrors`. Check their nested calls into `personalLife.js`, `relationshipFollowUp.js` and other domain modules before adding another loop. Planner attendance, CEO work, outreach and costs must each have one writer. Use elapsed game dates and stable decisions. Preserve the difference between offered, booked, attended and completed.
4. **Events and effects.** Check `finishTimelineJump`, `applyParkedTurn` and the actual event application code. Give the narrator relevant verified facts, including who may know them. A narrated result already settled by the engine cannot charge money, grant progress or create a second event. Apply genuinely new validated effects through native domain writers. Reject unknown targets, inconsistent dates, unauthorised disclosures and malformed payloads. Never pass arbitrary model text as trusted evidence. A failed recap must leave accepted facts recoverable.
5. **Save, undo and user interface.** Review `src/runtime/gameState.js`, `recordChanges.js`, `src/Game/GameUI/recordChanges.jsx` and whole-turn rollback. For each new field check defaults, normalization, display label, change description, restoration and size limits. A previous integration crashed because a new journal section had no description function. Verify the real Changes action. Combine notices and theme registrations, retain each worker's strings and check `public/lang/catalog-en.json`.
6. **Resolve conflicts by behaviour.** Prefer small merge checkpoints on the integration branch. Preserve parent history. Inspect shared files hunk by hunk, especially gameplay.js. Check each supplied patch with `git apply --check` and inspect whether its behaviour already landed. Never blindly apply an entire replacement file, force-push or reset someone else's work. Recheck remote heads before publishing.

## Minimum playable acceptance tests

Use the same fixed reply while changing one fact. Record the input, before and after values, record IDs and visible result. Include at least one combined test through the real command and timeskip entry points.

| Test | Expected evidence |
| --- | --- |
| Ask “Could we afford a £20m robotics company?” | Answer reflects available funds. Zero purchases, queued jobs or clock changes. |
| Order “Start a robotics business, invest £20m, appoint the best available CEO and ask Sophie to organise a launch next month.” | One company, reconciled funding, a real eligible appointment and one dated plan where supported. If a capability or person is unavailable, report exactly what succeeded and what remains. Never invent staff or an event. |
| Retry that request, then place a separate same-day order | Retry adds nothing. The distinct request has its own receipt. Undo restores affected accounts, appointments, plans and pending work consistently. |
| Change only Sophie’s recruitment, CEO skill or AI assignment | Initiative, progress or timing changes for the documented reason. A proposal is never reported as an attended event. Disabled abilities add no bonus. |
| Run a 30-day skip, 30 daily steps and a day-three interruption followed by reload and resume | Same accepted facts and totals where deterministic. No work beyond the stop date. Explain any expected rounding or scheduling difference. Reapplying a parked turn cannot double-pay. |
| Inject malformed JSON, incomplete tool arguments, a duplicate effect and a fictional company ID | No partial corruption, duplicate effects or phantom companies. Record retry count and recovery. Preserve the last valid state. |
| Hold an Advisor reply and switch campaign, actor or thread, including switching away and back | No stale preview, memory, execution or final write. Private knowledge stays out of unrelated prompts, public news and group dialogue. Inspect the request payload, not only the generated answer. |
| Quiet month, quiet year and six-month business expansion | No forced relationship events or filler. Staff and AI contribute only when eligible. Measure engine milliseconds separately from mock latency, prompt size, calls and save growth. Compare with the pinned base on identical fixtures. |

## Commands and evidence

Use the repository's package manager and pinned dependencies. The following Bash run reproduces the previous focused selection. Add every new worker suite and the cross-system tests. A green subset does not prove that the full suite passed.

```bash
node --test --test-concurrency=2 tests/intimacy-qa/scene.test.js src/runtime/{sceneContinuity,sceneDrive,sceneDrive.play,continuityLive,privateContinuity,personalLife,affairs,relationshipDecisions,relationshipUpdate,relationshipFollowUp,scene,sceneHer,sceneLedger,sceneNights,recordChanges,commitments,roboticistIntegration}.test.js src/Game/GameUI/updates/updateNotices.test.js src/noGradients.test.js src/runtime/i18nCatalog.test.js
node scripts/demo/sceneDriveDemo.mjs
node scripts/demo/affairs.mjs join
node scripts/demo/affairs.mjs pass
NODE_OPTIONS=--max-old-space-size=8192 npm run build
```

The last focused run on cb6e0ae passed 186 checks. The production build had passed on its parent before the last two scene fixes. Rerun on the exact combined head. The old multiplayer classification failure is out of scope. Do not hide new failures under an old baseline count. Compare each failure on the pinned revision.

For a local PowerShell smoke test use a separate data directory. Import a copy of the scenario, keep providers mocked or disabled, and avoid the owner's existing saves.

```powershell
$env:OH_DATA_DIR = Join-Path $env:TEMP ("oh-living-" + [guid]::NewGuid())
$env:OH_HOST = "127.0.0.1"
$env:PORT = "3001"
node server/server.js
```

Verify a fresh game and an older disposable save. Check desktop and phone layouts, the Advisor reply, Changes and the first post-skip briefing. Capture redacted screenshots for visible changes per AGENTS.md. Distinguish a rendered component, a server import and an actual browser playthrough.

## When usage runs low

After each checkpoint commit the working changes and append this entry to `docs/integration/living-world-progress.md`. Use the previous code commit SHA in the log.

```text
Date and integration branch head
Worker heads inspected and last merged SHAs
What changed in play and which files own it
Test command, pass/fail count and reproduction for each failure
Build, scenario, browser and performance results actually observed
Unmerged patches, blockers and exact next action
Remote SHA verified after push
```

Push only to living-world-integration. Verify the remote head, worker ancestry and changed files. If approval review blocks a GitHub write, report the rejected action immediately, preserve a reviewable diff and identify the last verified remote SHA. A local build, an uploaded blob or an unattached commit does not mean the user can pull it.

Finish with the branch link, exact SHA, PowerShell launch instructions, a short playable demonstration, known limitations and any owner decisions. Keep rollback available on the untouched baseline. No automatic promotion.
