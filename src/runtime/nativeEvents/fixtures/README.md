# Native events · shared fixture v1

Import `londonFixture`, `pendingOccurrence`, `sensorDrift`, `FROM`, `TO`, `HIT_SEED` and `QUIET_SEED` from `fixtures/london.js`. No game, provider, filesystem or UI dependencies. Each fixture call creates independent records.

- Planner · `plan(londonFixture(), FROM, TO, HIT_SEED)` returns `{ occurrences, blocking }`. Seed 4 selects 8 January, then cooldown suppresses 15 January. Numeric seed 1 is quiet on both dates. Blocking is the first blocking occurrence or null. Never persist a preview.
- Effects and UI · `londonFixture({pending:true})` supplies the 15 January snapshot, including one pending offer using the agreed demo ID. The free slot is on 16 January. Set `reviewerAvailable:false` to test disabled review. Active records are in `world`. The project, calendar slot and reviewer lists are synthetic adapter inputs. Bind the campaign from the host. Click payload is exactly `{ occurrenceId, optionId }`. Option IDs are the choices' `id` values.
- Live IDs · the fixture's short ID is for manual UI tests only. Treat generated occurrence IDs and cooldown keys as opaque. Persist the returned occurrence unchanged when accepted. Agent 2 owns persistence and receipts. Agent 3 owns labels and templates. Only the integrator wires shared files.
- Opportunities · host supplies dated domain facts. Weekly rows use `eligibleFrom`, optional `eligibleThrough` and `priorActiveDays` for resumed intervals. One-shot rows use `date`. The definition's `subject` names the ID field on the row. The planner never scans player prose.
- UK checks · `history/uk.js` exports `ukCheckpoints({from,to,records})`. Each exact-date record has `{date,world,referendumResult}`, with a validated result of `"leave"` or `"remain"` if known. Outputs are private comparisons with `status` of `matched`, `diverged` or `unresolved`. Never infer a vote or leadership change from a headline.

## Planner inputs

Call `plan(snapshot, from, to, seed)` from `../engine.js`. Use the actual landing date. With no definitions or registry, an old campaign returns an empty plan. A configured campaign needs a stable numeric or string seed. When the fourth argument is omitted the saved `world.nativeEvents.seed` is used. Inputs are read-only and are never sent to an AI.

- `snapshot.registry` is the result of `createRegistry(definitions, {effectIds, templateIds})` in `../registry.js`. Compile once at pack load. Both lists come from trusted implementations. Pass the full lists for production. The shortcut `snapshot.definitions` is for the demo with three built-in effect IDs and no template lookup. Templates and effects are resolved by the host. Never save functions or registries.
- Each definition has a unique `id`, positive `version`, `category`, `audience` (private or public), `template`, and either a dated `date` and `subjectId` or a `trigger` and `subject` field name. On a trigger, an optional `subjectId` filter restricts that definition to one subject. Choices contain `id` and `effect`. The pack also supports result guards and the verified public identity described below. Optional fields are `priority` (higher first), `blocking`, `cooldownDays`, `requires`, `modifier` (attention), `followUps` (allowed child definition IDs), and one of `chance` or `chancePerWeek` in [0,1]. For trigger rows, use one stable subject ID per real domain subject. Pass `facts` qualified for that row and date. Use the snapshot's verified projects and powers at that date. Split inputs at changes of eligibility rather than using a future world to narrate past opportunities.
- `requires` supports the exact flags and value checks in `../conditions.js`. A missing boolean never passes, even when testing for false. The older attention modifier requires `eligibleAudience`. The Roboticist pack supplies its own venue conditions and modifiers. Require confirmed ages, mutual interest and boundaries separately for invitations.
- Save an unresolved choice as a pending occurrence. For every accepted item, store its ID in `resolvedIds` on resolution, and persist `cooldowns[item.cooldownKey] = addGameDays(item.date, item.cooldownDays)` as the first eligible date. Pending offers suppress repeat offers for that subject and definition. The engine only shadows those changes within a preview. Use the existing save transaction.
- A follow-up is queued by the effects adapter only after acceptance. Each `world.nativeEvents.followUps` entry carries `campaignId, parentId, parentDate, parentDefinitionId, definitionId, version, subjectId, date` and optional `facts, activeDays`. Retain the parent occurrence ID in resolvedIds while a child is queued. Refresh due facts from authoritative records. Never queue children on a booking when they require a completed test. Only a known child on a strictly later date can run.
- `blocking` is a reference to the first blocking occurrence, or null. All eligible cards on its date are in the plan. Stop before the next day. If an earlier external stop wins, discard the preview and plan again to that actual date. Never split a provider request for this feature.

## Agent 4 handoff · full Roboticist pack

Base `0d467a9e`. Pull the latest `native-events/core` after checkpoint 1. This supersedes the registry limitation reported for `528465e5`. All 15 triggers and all declared conditions in Agent 3's `dependencies.js` are supported. No shared entry point, UI, pack definition, feature switch or effect changes are included.

Compile the unmodified pack once with `createRegistry(pack.definitions, { effectIds, templateIds: Object.keys(pack.texts) })`. Import `effectIds` from `effects.js`. The registry validates outcomes against the effects used, turns each parent link into an allowed follow-up and rejects missing parents and cycles. It preserves the pass/fail guards and the Emperor statement identity. Keep the full registry for rendering and resolution.

| Cards | Required input |
| --- | --- |
| 1, 5, 9 | Weekly project, known contact or attended venue intervals. Powers and looks come from the character. A dated powers list can also rule out a power. For card 9 a shared venue, free contact and two adults are required. Looks 8–9 multiply the chance by 1.5 and 10 by 3. Full Magnetism and a social gathering each double it, capped at 60%. This never establishes interest. |
| 2–4, 6–8, 10–13 | Trusted dated completion, result, review, demo, press, invitation, image or evidence rows using the exact trigger and subject in the definition. Split intervals at changes. The host supplies these records. Do not infer them from player text. |
| 14 | The planner computes two private reminders from the authored milestones. The offers arrive 16 June and 6 July 2016. Only the diary option records a reminder, for 23 June or 13 July. |
| 15 | The planner projects the UK head of government on 13 July 2016. With no unique, settled, identifiable holder, the card is unresolved. It never changes the government. |

**Domain records and chains.** A registered edge permits a follow-up. It does not create a record of a completed test or accepted review. For the full pack, supply a completed calibration row keyed by booking ID with `bookingEffect`, `testResultRecorded: true` and `result` equal to `passed` or `failed`. Bind `bindings[occurrenceId].projectId` to the actual project so effects can recheck the completed plan and calibration. Keep those inputs available on reload. A passing result and a working prototype are required for card 3. Agent 2's three-card `calibrationPath` remains a separate project-keyed adapter for the automatic chain test. Do not run both paths for one booking. The complete pack still needs the host's domain observations and routing for live gameplay.

**Calendar and private history.** Supply `snapshot.ukRecords` as exact-date settled records for this campaign and `snapshot.mayId` when known. Give each record a campaign ID when reading from a shared source. Use the existing game history to recover the 13 July record after reload. A later world or headline cannot fill a gap. The compact `ukCheckpoints` API for `recordMemories` retains the separate 24 June vote and 13 July succession comparisons without names. Never use the vote as evidence of the officeholder.

```js
// With the current registry and authoritative records, at the actual landing date.
const live = withCalendarOpportunities(snapshot)
const batch = plan(live, from, live.date)
const accepted = acceptPlan(live, batch, from)
```

Import both planning functions from `engine.js`. Planning also rebuilds calendar rows internally. Reapply `withCalendarOpportunities` to the current host snapshot before `cardView`, `resolve` and `commit`, including after reload. The helper replaces incoming calendar rows, preserves other opportunities and returns a transient snapshot. Keep calendar subject IDs out of `factsBySubject` because that map overrides live facts. Agent 2 stores small display values on resolution. Never store the transient snapshot or project a later world into an earlier date.

**AI budget.** Keep all card text, offers, memories and clicks local and out of prompts, summaries and history sent to a provider. Compare request hashes after mounting, using an ordinary identical booking as a control when a choice changes real game facts. The planner makes no requests and never reads player prose.

**Combined verification.** The following checks need the effects and cards branches as well as core. They exercise synthetic observations, both result paths, diary reminders, private July outcomes, reopened state and the effects adapter. They do not establish that every domain producer is wired in the live game.

```sh
node src/runtime/nativeEvents/fixtures/verifyCards.mjs
node src/runtime/nativeEvents/adapters/verify.mjs --cards
node --test src/runtime/nativeEvents/*.test.js src/runtime/nativeEvents/history/uk.test.js
```

Run from the repository root with Node 24.24.0.

```sh
node --test src/runtime/nativeEvents/engine.test.js src/runtime/nativeEvents/history/uk.test.js
node src/runtime/nativeEvents/fixtures/benchmark.mjs
node --test src/runtime/roboticist65.test.js src/runtime/lifeEvents.test.js src/runtime/unseenEvents.test.js src/runtime/recordChanges.test.js src/Game/AI/scriptedEventResolution.test.js src/Game/AI/scriptedEventBindings.test.js src/Game/AI/advisorRoute.test.js src/runtime/politicsStage1.test.js src/Game/AI/lifeOrderLevers.test.js src/runtime/eventImprovements.test.js src/Game/AI/eventPlaces.test.js src/runtime/skipConsistency.test.js src/Game/GameUI/updates/updateNotices.test.js src/noGradients.test.js src/runtime/i18nCatalog.test.js src/runtime/nativeEvents/engine.test.js src/runtime/nativeEvents/history/uk.test.js
```

Local verification used cards `2c720ea2`, effects `63451c51` and the integration catalogue at `02ac30bd` over the common base. Adding the cards and choices tests to the regression command above gave 203 passes with no failures. The combined scripts exercised all 15 eligibility pairs and 40 choices with injected data. The offline 366-day benchmark processed 52,000 weekly opportunities with zero writes or provider calls.
