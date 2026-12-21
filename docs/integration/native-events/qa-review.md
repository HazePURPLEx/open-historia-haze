# Native events: QA review

**21 December 2026, 00:54–01:30 (London).** Reviewer: Claude Opus 5.5, the Agent 3 session, run as a scheduled task while the owner was asleep. Plan: [native-event-engine.md](../native-event-engine.md), Contract v1.

## Summary

**Verdict: safe as it stands, because it is behind a switch. Fix two things before the next merge, and fix one bug before anyone plays it.**

- Every branch's own tests pass, and the combined candidate passes with only the 24 failures the baseline already had.
- No AI calls, no matching of the player's words and no gradients or purple anywhere in the new code. Native events are kept out of the multiplayer view and restored by rewind.
- Integration's own run shows zero growth in AI requests.

The problems are where the branches meet:

1. **P0 (next merge).** Integration has the core at `528465e5`, but core has since moved to `b6dfd47c`, and the two disagree on the pack. Merged as they are, the planner refuses to load (`invalid memory calendar`). The skip's landing is not wrapped in a `try`, so every time skip of a switched-on game would then fail.
2. **P1.** A pending card gets stuck when its research stalls or finishes. Every option shuts, "Leave it for now" included, all three show "The project was cancelled", and nothing ever expires the card.
3. **P1.** Event 14's "Add it to your diary" can never work, because the integration translation drops `milestones`, which the effect reads.

## Branches reviewed

| Branch | SHA | Reviewed | Tests run | Result |
| --- | --- | --- | --- | --- |
| `native-events/core` (Agent 1) | `b6dfd47c` | registry, conditions, engine, scheduler, history/uk, fixtures | `engine.test.js`, `history/uk.test.js`; noGradients, i18nCatalog, updateNotices | 19 / 19; 22 / 22 |
| `native-events/effects` (Agent 2) | `63451c51` | state, choices, effects, chains, adapters (domain, calibration, publicity, view) | `choices.test.js`; noGradients, i18nCatalog, updateNotices | 13 / 13; 22 / 22 |
| `native-events/cards` (Agent 3) | `2c720ea2` | the author's own work; reviewed where it meets the others | `cards.test.js` (11), inside the integration run | pass |
| `native-events/integration` (Agent 4) | `550f1948` | host/session, host/roboticistContract, host/switch, NativeEventsHost, gameplay.js, advisor.jsx, time.jsx, projection.js, rewind.js | all seven native-events test files; noGradients, i18nCatalog, updateNotices; multiplayer host and rewind tests | 50 / 50; 22 / 22; 351 / 352 (1) |
| integration + core `b6dfd47c` (trial merge, not pushed) | local only | the merge conflict in `conditions.js`, resolved to core's list | all seven native-events test files | **48 / 54: 6 fail** (P0-1) |

(1) The multiplayer projection test fails on `advisorSetup`, `domesticEligibility`, `domesticPolitics`, `game`, `moments` and `paths`. This is one of the known 24 and it fails on the baseline too. `nativeEvents` is correctly host-only (`projection.js:136`).

Integration's log reports the full suite at 13,705 tests with exactly the known 24 failing. This review did not run the full suite again.

## Findings

### P0: fix before integration merges core again

**P0-1. Core `b6dfd47c` and integration's translation step disagree. Merged, the planner throws at load.**
- **Where:** `host/roboticistContract.js:51` (integration) against `registry.js` `validatePackFields` (core `b6dfd47c`).
- **What goes wrong:**
  - Integration's translation step was written when core refused the pack's own field names. It renames conditions (`demoPublic` to `publicDemo`, `contactFree` to `contactAvailable`, `leadDays` to `milestoneApproaching`), merges the adult checks, and strips `milestones`, `chanceModifiers`, per-choice `requires` and `identity`.
  - Core `b6dfd47c` now accepts all of those as authored and checks them. The memory calendar must carry `milestones` and `leadDays`, and the attention modifiers must be exactly the pack's.
  - In a trial merge, the one conflict (the condition list in `conditions.js`) resolves easily. Then 6 integration tests fail with `Native events: invalid memory calendar`: the 15 events loading, parent and child, the calibration bridge, events 1–3 played, replay, and the shared-game refusal.
  - `gameplay.js:11565` calls `landNativeEvents` with no `try`, and `NativeEventsHost` builds the registry while rendering, so in a game that is switched on, the skip and the Advisor panel would both throw.
- **Fix (Agents 1 and 4, agree it first):** with core `b6dfd47c`, pass the pack's definitions to the registry directly and remove `plannerDefinitions` and `plannerRequires`, keeping only what core still lacks. Core's `verifyCards.mjs` already shows all 15 compiling and every case passing on core's own terms. Also wrap the landing in `gameplay.js` and the card build in `NativeEventsHost` so that any error logs and leaves the turn and panel unchanged. Native events must never be able to break a skip.

### P1: fix before anyone plays it

**P1-1. A card gets stuck when its research stalls or finishes.**
- **Where:** `effects.js:88` (`prerequisites`), through `adapters/domain.js:19` (`projectOf` returns nothing for stalled, finished or future research).
- **What goes wrong:** every choice, `dismiss` included, checks the definition's `requires` again. With the project gone, all three options on event 1 are refused with `project`, and `view.js` turns that into `projectCancelled`.
  - Reproduced: with the research stalled, the options read `test:projectCancelled review:projectCancelled defer:projectCancelled`.
  - An offer has no `expires`, so the card stays pending in the Advisor and on the timeline for the rest of the game, wrongly saying the project was cancelled.
- **Fix (Agent 2):** let `dismiss` (and any choice that changes no records) skip `prerequisites`. Report stalled research with its own reason, say `projectPaused`, worded by Agent 3. Optionally, expire an offer once its subject is gone.

**P1-2. Event 14's diary choice always fails.**
- **Where:** `effects.js:154` reads `d.milestones`; `host/roboticistContract.js:51` strips it, and `roboticistRegistry` restores the full definition only for events whose choices have their own `requires` (just coldStart).
- **What goes wrong:** `registry.get("roboticist.dateRemembered").milestones` is `undefined` (confirmed), so `addDiaryReminder` returns `stale`. The card shows "This has passed." and the reminder can never be added. This can't happen in a game today, because the host does not yet send calendar triggers, but it will as soon as it does.
- **Fix:** goes away with P0-1 (core keeps `milestones`). Until then, keep `milestones` in `plannerDefinitions`.

### P2

**P2-1. The UK statement on event 12 loses "The Emperor".**
- **Where:** `host/roboticistContract.js:52` keeps only `{id, effect}` per choice; `adapters/publicity.js:17` uses `choice.identity ?? facts.identity`.
- **What goes wrong:** the `statement` choice was authored with `identity: "The Emperor"`. Stripped of it, the statement is credited to whatever identity is in `facts.identity`. Today that refuses safely, because nothing sets it. But a host that ever filled in the civilian name would publish a statement linking him to the footage, the one thing this event must never do. It can't happen in a game today, because nothing sends the footage trigger.
- **Fix:** goes away with P0-1 (core accepts `identity`). Also add a test that `recordStatement` on `wrongSilhouette` never names anyone but the Emperor.

**P2-2. A refused choice tells the player nothing.**
- **Where:** `NativeEventsHost.jsx:31`.
- **What goes wrong:** when the engine refuses at save time, the reason goes only into a `data-refused` attribute. The card's buttons open again with no message, so to the player the click seems to have done nothing.
- **Fix (Agents 4 and 3):** reject the `onChoose` promise with the reason code. The card can then show that reason's text under the options. Agent 3 can add that state to `EventCard`.

**P2-3. Cards in a shared game.**
- **Where:** `NativeEventsHost.jsx:20` passes `{ campaignId }` only, with no `shared` or `activeId`.
- **What goes wrong:** a game can be switched on alone and later hosted. In that case the landing is refused (gameplay passes `shared: true`), but the Advisor still shows the old cards and still accepts a choice, because the guard is never told the game is shared.
- **Fix (Agent 4):** pass the same `shared` and `activeId` the skip uses, so cards and choices are refused in a shared game, as the plan says.

**P2-4. Clicking during a time skip (needs checking).**
- **Where:** `NativeEventsHost.jsx`.
- **What may go wrong:** the card stays clickable while a skip runs, and the host never sets `busy`. The choice and the skip both go through the canonical write queue, but the skip's result is worked out from the world as it was when it started. Whether a choice saved mid-skip survives the skip's own save was not tested.
- **Fix (Agent 4):** check it, or hide or shut the cards while a turn is running.

### P3

**P3-1. A chosen card shows a raw date.** `adapters/view.js:22` sets `facts.slot` to `"2016-01-16 morning"`, so the resolved card reads "A cold-start test is in your diary for 2016-01-16 morning." The open card shows "16 January 2016, morning" (confirmed). Fix (Agents 2 and 3): send `slotDate` and `slotPart` and let the cards format them, or format them in `view.js`. Agent 3 can make `factsFor` format a raw slot.

**P3-2. Event 9 can never fire on integration.** `conditions.js:63` at `528465e5` needs `facts.eligibleAudience`, which nothing sends, and the authored cap of 0.6 is replaced by 0.8. With the authored numbers the highest chance is exactly 0.6 anyway, so only the missing fact matters. Core `b6dfd47c` already reads the pack's own facts and cap. Goes away with P0-1.

**P3-3. Field names differ between the effects and the planner.** `adapters/publicity.js:19` checks `faceVisible` and `visibleIdentity`, the pack's names, while the integration planner has them as `visibleFace` and `publicPhoto`. `liveFacts` likewise maps `contactFree` and `demoVerified`. These only line up once core's names are used everywhere (P0-1).

**P3-4. "Recalibrate it" is never available without a home address.** `host/session.js:92` returns no workshop sessions when `schedule.settings.home` is empty, so the test choice always shows "There is no free time in your diary for it." That text is wrong in that case. Fix: a reason of its own (`noWorkshop`), or fall back to the scenario's start location.

**P3-5. Shown as possible but never live.** The owner settled that nobody can be asked to review yet (`reviewers: []`, `meetingSlots: []`, `host/session.js:111-112`). So "Ask a colleague to check it" is always unavailable. Event 4 and every meeting effect (events 5–10) cannot happen, and the host sends only `research.weekCompleted`, so events 4–15 are not reachable in a game. That is as planned for "events 1–3 playable", but it is worth knowing before testing.

**P3-6. Update notice.** None yet, which is right while native events are behind the switch (off for everyone). One is needed in the same pull request that turns them on.

**P3-7. For the owner: events 6 and 9.** The plan lists "A rival takes notice" (6) and "A familiar face" (9). The owner said earlier: "I dont want to add rivals or main women turning up". Both events need someone he already knows: a known competitor, or a known adult contact. Event 6 is worded as an introduction, never a setback. Even so, the owner should confirm that he wants them. If not, removing them is two definitions and their texts.

## Checked and fine

- **No AI or typed words.** A search of all native-events code found no provider, `fetch` or chat calls and no matching on the player's text. The only regexes fill `{{slot}}` patterns in the pack's own templates (`cards.js:116, 128`).
- **Privacy:**
  - `nativeEvents` is host-only in the multiplayer view.
  - `host/privacy.test.js` fails if a prompt builder starts reading it.
  - A private card shows only to its player, after its date, in its campaign (`cards.test.js`).
  - The guard (`state.js:19`) refuses the wrong campaign, the wrong player, a shared game, a stale date and an unknown identity.
- **18+ and consent:**
  - Every social effect checks that both are adults (`adapters/domain.js:36`) and that relationships allow it (`effects.js:140`).
  - `logConversation` records a memory only.
  - The attention chance changes who notices, never anyone's answer (`conditions.js` comment and code).
- **Money:** `scheduleInvestorMeeting` books a meeting only. A payment happens only if a slot has a price that the binding authorised (`effects.js:182-185`).
- **Replay:** the same days give the same events, whether skipped weekly or in one go (integration tests). Rolls are fixed per opportunity (`scheduler.js:5`).
- **Rewind:** `nativeEvents` is in `MOMENT_SECTIONS`.
- **Saves:** a refused choice writes nothing (`mutateWorldState` returns null).
- **Look:** no gradients or purple; flat surfaces and accent borders, and Reduce motion stops the spinner. Screenshots are in `screens/`.

## Not checked

- The full suite (about 13,700 tests) was not run again; integration's log gives 13,678 pass and 24 known fail.
- `npx vite build`; integration reports it passing.
- A real save in a browser with the switch on (integration lists this as open too).
- A real model: nothing here has been tried with DeepSeek V4.1 Flash or GLM, only the mock AI.
- The mid-skip click (P2-4).
- Core's 366-day benchmark was not run again.

## Suggested order

1. Agents 1 and 4: agree on P0-1, merge core `b6dfd47c`, remove the translation step, and wrap the landing and the card build.
2. Agent 2: P1-1, so dismissing always works, with a reason for paused research.
3. Agents 4 and 3: P2-2 and P2-3, so refusals are shown and shared games are refused.
4. Then a browser run with a real save, switched on.
