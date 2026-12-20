# Native event engine for Open Historia Haze

**Implementation plan and agent handover · 20 December 2026**  
**Reference build** · `roboticist-6.5` at [75ec1904](https://github.com/HazePURPLEx/open-historia-haze/commit/75ec1904529bd33a63bc585df00eb1e9971abddb) · **Status** · Proposed, no gameplay changes in this document.

**Start here.** Build one complete event chain that works with the provider disconnected. Then expand to 15 events. The engine should work across scenarios. Roboticist supplies the first content pack. The integrator should confirm the current target branch and commit before assigning work. This document branch is a reference, not the integration target.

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

## What already exists in 6.5

| Existing system | Reuse it for |
| --- | --- |
| [Time skips](../../src/Game/AI/gameplay.js) | Segment planning, accepted results, `applySimulationResult`, event reveal and the existing save boundary |
| [Scripted events](../../src/Game/AI/scriptedEventResolution.js) and [feature settings](../../server/gameFeatures.js) | Authored dates, conditions, pending decisions and fired/skipped history |
| [Life events](../../src/runtime/lifeEvents.js) and [unseen events](../../src/runtime/unseenEvents.js) | Private witnesses, public news, reveal order and the distinction between proposed and known outcomes |
| [Science](../../src/runtime/science.js), [factory milestones](../../src/runtime/factoryResearch.js) and [forecasts](../../src/runtime/skipForecast.js) | Dated discoveries, prototypes and production. A forecast is not proof of completion. |
| [Personal life](../../src/runtime/personalLife.js), [relationships](../../src/runtime/relationshipDecisions.js) and [schedule](../../src/runtime/schedule.js) | Contact identity, availability, boundaries, existing invitations and bookings |
| [Game state](../../src/runtime/gameState.js), [changes](../../src/runtime/recordChanges.js) and [rewind](../../src/runtime/rewind.js) | Normalisation, change history, campaign isolation and restoration |

The [6.5 scenario](../../scenarios/Fate-London-Roboticist-6.5-Scenario.zip) contains **20 dated events in 2016**. All 20 use generated text, empty trigger conditions and a 100% setting. Their prose allows history to change. The calendar alone does not tell the engine whether Cameron still holds office in July. Existing scripted events also feed AI instructions, so putting hundreds of new definitions there would undermine the token budget.

Read [AGENTS.md](../../AGENTS.md), the [Advisor gameplay guide](../Astra-Learning.md) and the [event intelligence handover](event-intelligence-handover.md) before coding. Check what has landed since the reference commit. The [First Impressions patch](https://github.com/HazePURPLEx/open-historia-haze/blob/281c971fbb000c4715956951f2734cfd653a4de1/Roboticist-6.5-First-Impressions.patch) is a separate handoff. It adds conditional Advisor text. Do not assume it is installed or count its approach as token-free.

## Split the work

Suggested workstreams. Each agent starts on a separate branch from the same agreed base. Add tests beside each module. Only the integrator edits shared integration points once the contracts below are agreed.

| Owner | Deliverable and proposed files | Can start now |
| --- | --- | --- |
| A1 · Engine | Under `src/runtime/nativeEvents/`, own `engine.js`, `registry.js`, `conditions.js` and `scheduler.js`. Validate packs, index triggers, select dated candidates and handle cooldowns. | Yes, with small fixtures |
| A2 · Save and effects | Own `state.js`, `effects.js`, `choices.js` and `chains.js` in that folder. Supply pure adapters to existing game operations, migrations and replay checks. | Yes, agree IDs with A1 |
| B · Interface | Own `src/Game/GameUI/nativeEvents/` and the local card renderer. Implement pending choices, history, private visibility and keyboard and phone layouts. | Yes, with fixture cards |
| C · Roboticist | Own `src/runtime/nativeEvents/packs/roboticist/`. Write the first 15 definitions, authored text variants, eligibility tests and a balancing report. | Yes, use the sample schema |
| D · Timeline | Own `src/runtime/nativeEvents/history/`. Map dependencies, remembered history and alternatives for the UK example. Test with synthetic political states. | Yes, as a standalone fixture |
| QA · Independent verification | Own `scripts/demo/nativeEvents.mjs` and cross-system tests. Capture provider baselines, replay saves and compare different skip lengths. | Yes, record baseline first |
| Integrator | Own the skip, state, Advisor, UI and scenario wiring, release notice, translation catalog and final combined tests. Publish the exact integration SHA and results. | First publish base SHA and contract version |

**First shared fixture** · A1 and A2 publish one synthetic London save with a working arm, an active research project, a free workshop slot, a named reviewer and a fixed campaign seed that selects event 1. Include an alternative seed that leaves the week quiet. B renders that offer, C supplies the copy, and QA plays the same save through both outcomes. The fixture should be reproducible from source without distributing a real player save.

**Merge order** · A1 + A2 behind a disabled feature flag → B with one playable chain → C with 15 events → D with one alternate timeline. QA runs at each step. Agents can work against fixtures while another patch is in review. Keep pack definitions separate from engine code. Agree any contract changes with all affected owners before merging.

## Contract v1

These are proposed interfaces. The names below are not existing game APIs.

| Operation | Result |
| --- | --- |
| `plan(snapshot, from, to, seed)` | Ordered occurrences and the earliest blocking decision. Pure, with no writes, model calls or wall-clock reads. |
| `resolve(snapshot, occurrenceId, optionId)` | A validated set of domain operations, or a reason the option is unavailable. The UI supplies IDs only. |
| `commit(snapshot, operations, receipt)` | Updated state and dated outcomes together, or no changes on failure. The integrator persists them through the existing save path. |
| `cardsFor(snapshot, viewer, asOf)` | Localised cards visible to this viewer on this date. Future, hidden and private records stay out of public views. |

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
| 15 | A different July | Resolved referendum and current leadership facts → original succession, an alternative, or no change |

**Character strengths.** Use saved looks, Magnetism settings, powers and individual preferences. A proposed weekly encounter starts at 5%. Apply one looks multiplier, for example ×1.5 at 8 or ×3 at 10. Full Magnetism and a social gathering could each double it, giving 60% at the high end. Apply a cap and cooldown. No eligible audience means zero. Attention cannot establish mutual interest, consent or a relationship. Respect refusals, existing commitments and age checks. A public appearance must not expose the Emperor’s identity.

**Pacing.** Trial display ranges are 0–2 cards per day, 1–4 per week, 3–8 per month, 6–15 per quarter and 15–35 per year. These are display targets only. Group routine results into recaps. Never invent filler, suppress a required choice or change an underlying result to meet a quota.

## Historical pilot · Britain in 2016

Store what the character remembers separately from what happened in this save. On 24 June, inspect the actual referendum outcome. On 13 July, recheck the officeholder and succession facts. The existence of a referendum card does not prove Leave won.

| Saved facts | July behaviour |
| --- | --- |
| Leave won, Cameron resigned and May is the confirmed successor | Allow the original succession once |
| Remain won and Cameron remains in office | Suppress the Brexit-driven succession. Mark this memory as diverged. |
| Another prime minister is already in office | Preserve that officeholder and retire the conflicting event |
| Result or successor unknown | Keep the outcome unresolved. Never infer a vacancy or appoint a leader from a headline. |

Use one owner for each historical outcome. Route the original scripted entry through the same eligibility decision before generation so it cannot contradict the native result. If the current save has no structured referendum result, implement that fact and its source first. Test both dates inside one long skip. Unrelated memories remain reliable. Extend the historical calendar only after this example works.

## Prove the AI budget

**Acceptance target** · No additional provider calls, input tokens or generated narration required for native events. No new simulation rules. Use local templates and translated text. The player may still initiate ordinary Advisor conversations.

- Keep definitions, queues, private memories and card descriptions out of provider-bound histories, summaries, retrieval indexes and prompts. A local card can appear beside an AI event without being fed back to the model.
- Route fixed choices through local actions. If the player types an unambiguous choice in the main Advisor, resolve it against the pending option locally. Ask for clarification locally when two offers match. A question such as “What would a demo cost?” changes nothing.
- Compare feature off and on with identical inputs and mocked transport. Count requests and compare the final serialized provider payloads for the skip, the next skip and the next Advisor turn. Include tools and retries. Unchanged world facts should produce identical requests.
- A genuine change to a saved fact, such as a new appointment, may lengthen an existing prompt. Measure this separately against a control with the same appointment created normally. Also compare total usage with the feature off. Enforce an existing fixed budget or replace redundant context before claiming zero growth. Report any remaining delta explicitly.

## Integration and evidence

Use disposable solo campaigns, a fresh 6.5 start with a chosen name and a pre-feature save. Use mock AI only. Run the existing checks from the repository root.

```sh
node --test src/runtime/roboticist65.test.js src/runtime/lifeEvents.test.js src/runtime/unseenEvents.test.js src/runtime/recordChanges.test.js
node --test src/Game/AI/scriptedEventResolution.test.js src/Game/AI/scriptedEventBindings.test.js src/Game/AI/advisorRoute.test.js
node --test src/Game/GameUI/updates/updateNotices.test.js src/noGradients.test.js src/runtime/i18nCatalog.test.js
```

**Baseline on 20 December 2026** · All 115 tests across these ten files passed together on the local 6.5 reference snapshot. These cover existing behaviour only. The proposed engine and its token budget still need implementation and testing.

Add native tests alongside the implementation. Compare a 30-day skip against thirty one-day skips with identical external facts, decisions and seed. Outcomes, dates and balances must match even if recap grouping differs. Exercise retry, double acceptance, cancellation, rewind, a campaign switch while a card is open, an unavailable contact and a non-Roboticist save. Benchmark a year with a synthetic 1,000-definition pack and report elapsed time, saves and card counts.

**Every agent hands back** branch and SHA, owned files, the player action tested, before/after saved facts, exact test commands and results, AI usage delta, unresolved dependencies and known limitations. Include desktop and phone screenshots for visible changes. The integrator owns the combined notice and verifies the final build through the actual Advisor and time-skip entry points before promotion.
