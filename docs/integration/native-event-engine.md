# Native event engine for Open Historia Haze

**Implementation plan and agent handover · 20 December 2026**  
**Integration baseline** · `event-improvements` at [0d467a9e](https://github.com/HazePURPLEx/open-historia-haze/commit/0d467a9e04510619882b2ee2da5372d43505380e) · **Scenario** · Roboticist 6.5 · **Status** · Design only

**Start here.** Build one complete event chain that works with the provider disconnected. Then expand to 15 events. The engine should work across scenarios. Roboticist supplies the first content pack. Start implementation from the pinned integration commit or a verified descendant. It includes the life office fix, Politics Stage 1, the diary and travel fix, and the event updates. The integrator publishes one base SHA for every worker. This document branch is a reference, not the integration target.

## What the player should experience

Rowan tells the main Advisor, “I spend the next fortnight testing the arm in my workshop.” The existing game records the work. Seven days into an active robotics project, Absolute Mind helps Rowan spot a flaw. A private card appears.

> **An elegant solution**  
> The arm passes every test except the first lift of the morning. Looking back at the readings, you realise the sensor drifts as the workshop warms up.
>
> - **Recalibrate it.** Book a test at the next free workshop session.
> - **Ask a colleague to check it.** Offer a review if a suitable contact is available.
> - **Leave it for now.** Carry on without changing the schedule.

If Rowan picks recalibration, the schedule shows one test. A successful test on a working prototype can unlock a demonstration. A public demonstration might attract an investor, a journalist or a rival. A private test stays private. If the project was cancelled before the choice, the game explains why the test can no longer be booked.

Rowan is an example. Always use the chosen player, active identity, actual project and saved calendar. A hypothetical question about doing research must never start a project.

## What the integration build already does

| Existing system | Reuse it for |
| --- | --- |
| [Time skips](../../src/Game/AI/gameplay.js) | Segment planning, accepted results, `applySimulationResult`, event reveal and the existing save boundary |
| [Scripted events](../../src/Game/AI/scriptedEventResolution.js) and [feature settings](../../server/gameFeatures.js) | Authored dates, conditions, pending decisions and fired/skipped history |
| [Life events](../../src/runtime/lifeEvents.js) and [unseen events](../../src/runtime/unseenEvents.js) | Private witnesses, public news, reveal order and the distinction between proposed and known outcomes |
| [Science](../../src/runtime/science.js), [factory milestones](../../src/runtime/factoryResearch.js) and [forecasts](../../src/runtime/skipForecast.js) | Dated discoveries, prototypes and production. A forecast is not proof of completion. |
| [Personal life](../../src/runtime/personalLife.js), [relationships](../../src/runtime/relationshipDecisions.js) and [schedule](../../src/runtime/schedule.js) | Contact identity, availability, boundaries, existing invitations and bookings |
| [Game state](../../src/runtime/gameState.js), [changes](../../src/runtime/recordChanges.js) and [rewind](../../src/runtime/rewind.js) | Normalisation, change history, campaign isolation and restoration |

The [6.5 scenario](../../scenarios/Fate-London-Roboticist-6.5-Scenario.zip) contains **20 dated events in 2016**. All 20 use generated text, empty trigger conditions and a 100% setting. Their prose allows history to change. The government record already tracks who holds office as events settle. Read it at the decision date. An unconditional calendar entry cannot override it. Existing scripted events also feed AI instructions, so putting hundreds of new definitions there would undermine the token budget.

Follow the [Engine 2.0 single-player design](engine-2-design.md) and [Phase 1B save checks](phase-1b/README.md). Reuse the existing game clock, actual landing date and save writer. Preserve [the player’s recorded words](../../src/runtime/happenedWords.js) and [event locations](../../src/Game/AI/eventPlaces.js) when joining existing timeline entries. Never infer a choice from either field.

Read [AGENTS.md](../../AGENTS.md), the [Advisor gameplay guide](../Astra-Learning.md) and the [event intelligence handover](event-intelligence-handover.md) before coding. Check what has landed since the reference commit. The [First Impressions patch](https://github.com/HazePURPLEx/open-historia-haze/blob/281c971fbb000c4715956951f2734cfd653a4de1/Roboticist-6.5-First-Impressions.patch) is a separate handoff. It adds conditional Advisor text. Do not assume it is installed or count its approach as token-free.

## Split the work

Three builders can start in parallel. The fourth agent integrates their branches into the agreed trunk. Each builder owns the tests for their files. All paths below are proposed. Use the same base commit and Contract v1. The integrator checks the current trunk before work starts and records any change from `0d467a9e`. Use mock AI only.

| Assignment | Suggested branch | First handoff |
| --- | --- | --- |
| [1 · Astra High 6.3 · Core engine](#agent-1-core-engine) | `native-events/core` | Shared fixture, occurrence format and deterministic planner |
| [2 · Astra High 6.3 · Saves and consequences](#agent-2-saves-and-consequences) | `native-events/effects` | One validated choice that books a test exactly once |
| [3 · Claude Opus 5.5 · Cards and content](#agent-3-cards-and-content) | `native-events/cards` | One playable card and the first three event definitions |
| [4 · Claude Opus 5.5 · Integration](#agent-4-integration) | `native-events/integration` | Pinned base SHA, baseline measurements and one combined build |

### Agent 1 Core engine

**Astra High 6.3 · this session.** Own `src/runtime/nativeEvents/{engine,registry,conditions,scheduler}.js`, `history/`, `fixtures/` and their tests. Implement `plan`, trigger indexing, definition validation, deterministic selection, priorities, cooldowns and scheduled follow-ups. Read accepted dates from the existing game clock. Return candidate occurrences and due work without writing to saves.

- Publish the shared fixture first. Supply one seed that selects the sensor fault and one that produces a quiet week. Supply a precomputed pending occurrence so the other builders can test without the planner.
- Implement the read-only UK history checks for events 14–15 using the settled government record. Give Agent 3 the supported fact names and possible outcomes. Agent 3 writes the cards. Agent 2 persists the resulting memory state.
- Prove the same opportunities occur across one 30-day skip and thirty daily skips with identical inputs. Cover early stops, duplicate triggers, cooldowns, retries, missing political facts and an unrelated scenario. Benchmark one year with 1,000 synthetic definitions.

### Agent 2 Saves and consequences

**Astra High 6.3 · second session.** Own `src/runtime/nativeEvents/{state,effects,choices,chains}.js`, `adapters/` and their tests. Implement `resolve`, `commit` and the saved shape of `world.nativeEvents`. Supply pure helpers for migration, accepted occurrences, pending choices, receipts, chain transitions, cancellation, pruning and rewind. Agent 4 connects them to the existing save writer.

- Start with the three option IDs below. Publish an effect list to Agent 3 showing required facts, valid outcomes and disabled reasons. Reuse domain operations for schedules, research, relationships and finances. No second ledger for facts already owned elsewhere.
- Revalidate the player, campaign, occurrence, option, prerequisites and resources at acceptance. Return the complete updated snapshot or leave it untouched. A successful receipt may request a follow-up. Agent 1 determines when it becomes due.
- Prove that retries and double clicks create one booking. Cover a stale card, cancellation, no free slot, insufficient funds, reload, rewind, campaign switching and an old save with no feature data. Show the before and after records.

### Agent 3 Cards and content

**Claude Opus 5.5 · builder.** Own `src/Game/GameUI/nativeEvents/`, `src/runtime/nativeEvents/cards.js`, `src/runtime/nativeEvents/packs/roboticist/` and their tests. Implement `cardsFor`, the local template renderer, accessible card controls, pending and resolved views, and all 15 authored event definitions below. Keep scenario content out of the generic engine.

- Start with a fixture-driven preview of events 1–3. Show enabled, unavailable, pending and resolved states. Use the same occurrence for the Advisor and timeline views. Send only the bound IDs through a callback. No typed-choice matching, prompt additions or model calls.
- Expand to events 4–15 using the condition and effect lists from Agents 1 and 2. Submit unsupported operations as dependencies. Do not simulate a successful outcome in the UI. For events 14–15, display the comparison Agent 1 supplies without assigning leaders.
- Provide eligibility, ineligibility, visibility and replay cases for each event, balancing notes, keyboard checks, desktop and phone screenshots, and a list of new interface strings for Agent 4.

### Agent 4 Integration

**Claude Opus 5.5 · integrator.** Own shared entry points, including `gameplay.js`, `gameState.js`, the existing timeline and Advisor containers, feature registration, scenario selection, update notice, translation catalog, `scripts/demo/nativeEvents.mjs` and combined tests. Only this agent promotes the combined candidate into trunk.

1. Confirm the common base, record the baseline tests and capture mock provider payloads before wiring anything. Publish the builder SHAs used at each checkpoint.
2. Connect Agents 1 and 2 behind a disabled flag. Verify preview, acceptance, save and rollback against the real skip path. Preserve early stops and the existing save boundary.
3. Mount Agent 3’s card in both views. Play events 1–3 with the provider disconnected. Confirm one click produces one booking and both views update after reload. Verify the quiet seed produces no card.
4. Load the remaining definitions. Test the UK pilot, unknown facts, privacy, non-Roboticist saves, unchanged multiplayer behaviour and the AI budget below. Coordinate fixes with the relevant owner. Merge only the verified candidate and report the resulting trunk SHA.

### Shared handoff for day one

Use this synthetic case while the other branches are in progress. These IDs are test data. Production IDs must come from the active campaign and records.

| Field | Agreed fixture |
| --- | --- |
| Window | London, 1–15 January 2016, first weekly opportunity on 8 January |
| Subject | Active robotics project `arm-01`, working prototype, Absolute Mind, one free workshop slot and one eligible reviewer |
| Definition and occurrence | `roboticist.sensorDrift` v1 and fixture occurrence `demo-arm-01-week-1` |
| Options → effect IDs | `test` → `scheduleCalibration`, `review` → `offerPeerReview`, `defer` → `dismiss` |
| Interface callback | `onChoose({ occurrenceId, optionId })` with viewer and campaign taken from the trusted host |
| Test result | The test option creates exactly one booking. Booking alone cannot complete the test. Deferral changes no schedule. An unavailable reviewer disables review. |

Agent 1 owns the fixture source. Agents 2 and 3 can use the table immediately, then import the shared fixture at integration. Agent 3 supplies the authored definition, Agent 1 validates it and Agent 2 checks its effects. If the contract changes, agree on the revision before editing another branch’s files. No builder needs to wait for the full content pack.

## Contract v1

These are proposed interfaces. The names below are not existing game APIs.

| Operation | Result |
| --- | --- |
| `plan(snapshot, from, to, seed)` | Ordered occurrences and the earliest blocking decision. Pure, with no writes, model calls or wall-clock reads. |
| `resolve(snapshot, occurrenceId, optionId)` | A validated set of domain operations, or a reason the option is unavailable. The card supplies exact IDs only. |
| `commit(snapshot, operations, receipt)` | Updated state and dated outcomes together, or no changes on failure. The integrator persists them through the existing save path. |
| `cardsFor(snapshot, viewer, asOf)` | Localised cards visible to this viewer on this date. Future, hidden and private records stay out of public views. |

### Choice input · card only in v1

A player selects an option on the pending card by click, tap or keyboard activation. Its handler submits the bound `occurrenceId` and `optionId`. Validate the active campaign, viewer, pending status, offered IDs and live prerequisites before committing. Reject stale, duplicate, unknown or cross-campaign submissions without side effects. Both the main Advisor and the timeline can display the same card, backed by one pending occurrence.

**Never read the player’s words to resolve a choice.** No keyword rules, regex, fuzzy matching, ordinals, option labels, raw IDs in chat or parsing the Advisor’s prose. Even if only one option remains, a message leaves the choice pending. Ordinary Advisor conversation continues through its existing path. The native feature issues no clarification or classification call.

A later integration may accept a structured option ID returned by the Advisor in an existing response, bound to a specific pending occurrence and validated like the card. Leave that adapter disabled in v1. It needs separate evidence of no extra calls or token growth.

**QA case** · Send “Recalibrate it”, “first one”, “test”, “I do not want to recalibrate” and a pasted valid ID. Check that none of them consumes the offer or books a test through this subsystem. Activate the actual button once, retry on the second view, save and reopen. Exactly one booking and one receipt survive.

Example definition for the first test. The registry resolves the template and effect IDs locally. Conditions and effects come from an allowlist. Reject duplicate IDs, unknown operations, invalid dates, missing follow-ups and unbounded cycles at load time.

```json
{
  "id": "roboticist.sensorDrift",
  "version": 1,
  "category": "intelligence",
  "trigger": "research.weekCompleted",
  "subject": "projectId",
  "requires": {
    "activeResearchTag": "robotics",
    "minimumActiveDays": 7,
    "power": "Absolute Mind"
  },
  "chancePerWeek": 0.15,
  "cooldownDays": 60,
  "audience": "private",
  "template": "sensorDrift",
  "choices": [
    { "id": "test", "effect": "scheduleCalibration" },
    { "id": "review", "effect": "offerPeerReview" },
    { "id": "defer", "effect": "dismiss" }
  ]
}
```

The numbers are starting values for balancing. Map the research tag to a verified project ID. A job title or a mention in chat is insufficient. If a required domain operation does not exist, reject the definition during development rather than showing a successful outcome that did nothing.

### State, scheduling and replay

1. **Read actual changes.** Index events by date, domain trigger and relevant subject. Evaluate a project when its milestone arrives, not every project on every day. Keep definitions in the pack. Save only the pack version, campaign seed, pending occurrences, due follow-ups, cooldowns, resolved IDs and compact outcomes under a proposed `world.nativeEvents` field. An old save starts empty without replaying past years.
2. **Use game time.** Process `(from, to]` in chronological order. Anchor weekly opportunities to the first eligible day. For 15% per week, roll once per completed eligible week. Carry partial weeks across skips. Do not roll 15% every day or once per button press.
3. **Make retries stable.** Derive a roll from campaign seed, definition ID and version, subject ID and opportunity date. Include the parent occurrence for follow-ups. Use a stable tie-break by priority and ID. Never use the number of skip clicks. Persist pending offers so reopening a save shows the same options.
4. **Respect the timeline.** Plan locally before settlement. If a decision would change the remaining period, stop at its date using the existing interruption path. Never settle future days and then ask the player to change the past. If splitting a skip would create another provider call, use a nonblocking end-of-skip offer for the first release. Its effects may start only after acceptance.
5. **Apply once.** Recheck campaign, date, subject, permissions, funds and availability at acceptance. Use the existing owner of each balance, booking, discovery or relationship. Make the operation and its receipt atomic. Double-clicks, retries and duplicate AI descriptions cannot award it again. Rewind or intervention must restore the queue and receipts with the world.
6. **Continue the chain.** A successful booking schedules a future check. Only a recorded completed test unlocks the demo. A cancelled plan closes the branch. Bound chain length and forbid immediate self-triggering. Retain enough resolved IDs to prevent replay after history compaction.

## First 15 playable events

Each row is one definition. Start with 1, 2 and 3 as the end-to-end demonstration. Every row needs an eligible fixture, an ineligible fixture, an outcome the player can inspect and a duplicate-delivery test.

| # | Event | Trigger → consequence |
| --- | --- | --- |
| 1 | An elegant solution | Active robotics research and Absolute Mind → book calibration, request a review or defer |
| 2 | The cold-start test | Completed calibration booking → show the recorded result or offer another test |
| 3 | An audience for the prototype | Passed calibration and a verified working prototype → choose public demo, private viewing or secrecy |
| 4 | A second pair of eyes | Reviewer accepts → schedule feedback without duplicating their existing booking |
| 5 | The overlooked engineer | Talent Eye and a known candidate → reveal a supported skill and offer an interview |
| 6 | A rival takes notice | Public demo and a known competitor → schedule a competitive response |
| 7 | A funding introduction | Verified demo and suitable investor → offer a meeting, never grant money automatically |
| 8 | A journalist calls | Public coverage → choose an interview, a written reply or silence |
| 9 | A familiar face | Shared public venue and a free adult contact → offer a conversation |
| 10 | An invitation for two | Adult mutual interest and availability → accept, reschedule or decline |
| 11 | A photograph circulates | Public photo with a visible face → eligible publicity, attributed to the visible identity |
| 12 | The wrong silhouette | Inconclusive Emperor footage → a rumour without revealing the civilian identity |
| 13 | A witness recognises a detail | Credible linked evidence → private suspicion for that witness alone |
| 14 | A date he remembers | Approaching authored milestone → private reminder of the original timeline |
| 15 | A different July | Settled UK government and verified referendum facts → compare the current timeline with the memory |

**Character strengths.** Use saved looks, Magnetism settings, powers and individual preferences. A proposed weekly encounter starts at 5%. Apply one looks multiplier, for example ×1.5 at 8 or ×3 at 10. Full Magnetism and a social gathering could each double it, giving 60% at the high end. Apply a cap and cooldown. No eligible audience means zero. Attention cannot establish mutual interest, consent or a relationship. Respect refusals, existing commitments and age checks. A public appearance must not expose the Emperor’s identity.

**Pacing.** Trial display ranges are 0–2 cards per day, 1–4 per week, 3–8 per month, 6–15 per quarter and 15–35 per year. These are display targets only. Group routine results into recaps. Never invent filler, suppress a required choice or change an underlying result to meet a quota.

## Historical pilot · Britain in 2016

The player remembers a Leave result on 24 June and May taking office on 13 July. Keep those memories private. The live timeline comes from **settled game records**. This feature can mark a memory as matched, diverged or unresolved. It does not appoint anyone.

1. On the June checkpoint, read a validated referendum outcome if available. The scheduled event firing, a headline or a later leadership change cannot establish the vote. If there is no structured result, leave the referendum comparison unresolved.
2. On the July checkpoint, use the state after accepted political changes through that day. Read the office even if the referendum result is unknown. For a long skip, use the existing dated settlement sequence. If only a later snapshot exists, defer the July comparison rather than backdating a later leader.
3. Reuse [the political profile reader](../../src/runtime/politicalActors.js). The saved office may be a string or an object. Use the government office, not the head of state, the party leader or an event title.

```js
import { getPoliticalProfile, normalizeOfficeholder } from "../../politicalActors.js"

// From src/runtime/nativeEvents/history/ on the settled decision date.
const government = getPoliticalProfile(worldAtDate, "United Kingdom")?.government
const holder = normalizeOfficeholder(government?.headOfGovernment)
const holderName = typeof holder === "string" ? holder : holder.name
```

Prefer a stable holder ID where available. A missing or ambiguous holder means unknown. The [office change handler](../../src/runtime/officeChanges.js) converts accepted office changes to political operations. The existing [manual correction](../../src/Game/GameUI/recordOfficeChange.jsx) can also update the record. Re-read after a correction or rewind. Never create a parallel leadership ledger or parse news text to repair a discrepancy.

| July government record | Expected behaviour |
| --- | --- |
| Theresa May already holds office | The office memory matches. No duplicate succession, appointment or headline. |
| David Cameron still holds office | Preserve him. A Leave result alone cannot remove him. Mark the July memory as diverged once the checkpoint has settled. |
| A different person holds office | Preserve that person and mark the succession memory as diverged, independently of the referendum comparison. |
| No reliable office record | Leave the memory unresolved. Never infer a vacancy. |

Test both dates in a single long skip and in two shorter skips. Include a change of party leader alone, a rejected office operation, a manual correction, and a leadership change after July. Conflict checks on the existing July script belong in scripted eligibility and settlement. The native pack must never emit a second political outcome.

## Prove the AI budget

**Acceptance target** · No additional provider calls, input tokens or generated narration required for native events. No new simulation rules. Use local templates and translated text. The player may still initiate ordinary Advisor conversations.

- Keep definitions, queues, private memories and card descriptions out of provider-bound histories, summaries, retrieval indexes and prompts. A local card can appear beside an AI event without being fed back to the model.
- Resolve card selections locally. No option list, choice instructions, classifier or follow-up request goes to the provider. The Advisor may show a local card beside a message without adding it to the conversation payload.
- Compare feature off and on with identical inputs and mocked transport. Count requests and compare the final serialized provider payloads for the skip, the next skip and the next Advisor turn. Include tools and retries. Unchanged world facts should produce identical requests.
- A genuine change to a saved fact, such as a new appointment, may lengthen an existing prompt. Measure this separately against a control with the same appointment created normally. Also compare total usage with the feature off. Enforce an existing fixed budget or replace redundant context before claiming zero growth. Report any remaining delta explicitly.

## Integration and evidence

Use disposable solo campaigns, a fresh 6.5 start with a chosen name and a pre-feature save. Use mock AI only. Run the existing checks from the repository root.

```sh
node --test src/runtime/roboticist65.test.js src/runtime/lifeEvents.test.js src/runtime/unseenEvents.test.js src/runtime/recordChanges.test.js
node --test src/Game/AI/scriptedEventResolution.test.js src/Game/AI/scriptedEventBindings.test.js src/Game/AI/advisorRoute.test.js
node --test src/runtime/politicsStage1.test.js src/Game/AI/lifeOrderLevers.test.js src/runtime/eventImprovements.test.js src/Game/AI/eventPlaces.test.js src/runtime/skipConsistency.test.js
node --test src/Game/GameUI/updates/updateNotices.test.js src/noGradients.test.js src/runtime/i18nCatalog.test.js
```

**Baseline on 20 December 2026** · All 160 existing tests across these 15 files passed together on the local snapshot of `0d467a9e`. The 19 skip consistency tests also passed separately with `OH_QA_ROBOTICIST=6.5`. The profile reader returned Cameron in the fresh scenario, May after `recordOfficeChange`, and no name for a missing record. These cover existing behaviour only. The proposed engine and its token budget still need implementation and testing.

Add native tests alongside the implementation. Compare a 30-day skip against thirty one-day skips with identical external facts, decisions and seed. Outcomes, dates and balances must match even if recap grouping differs. Exercise retry, double acceptance, cancellation, rewind, a campaign switch while a card is open, an unavailable contact and a non-Roboticist save. Benchmark a year with a synthetic 1,000-definition pack and report elapsed time, saves and card counts.

**Every agent hands back** branch and SHA, owned files, the player action tested, before/after saved facts, exact test commands and results, AI usage delta, unresolved dependencies and known limitations. Include desktop and phone screenshots for visible changes. The integrator owns the combined notice and verifies the final build through the actual Advisor and time-skip entry points before promotion.
