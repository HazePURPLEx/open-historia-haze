# Native events · integration log (Agent 4)

Plan: [../native-event-engine.md](../native-event-engine.md). This log records each checkpoint: the base, the builder commits merged, the tests and the AI-budget comparison.

## Checkpoint 0: the common base

**Base for every builder: `fix-advisor-integration` at `0d467a9e`.** Branch your work from this commit. The integration branch is `native-events/integration`.

`normalizeWorldState` already keeps an unknown `world.nativeEvents` section through save and load (checked with `{"version":1,"pending":[{"id":"x"}]}`). It still has to be registered as private to the player for the multiplayer projection. That is done at integration, not by a builder.

### Baseline tests on the base

| Command | Result |
|---|---|
| `node --test src/runtime/roboticist65.test.js src/runtime/lifeEvents.test.js src/runtime/unseenEvents.test.js src/runtime/recordChanges.test.js src/Game/AI/scriptedEventResolution.test.js src/Game/AI/scriptedEventBindings.test.js src/Game/AI/advisorRoute.test.js src/Game/GameUI/updates/updateNotices.test.js src/noGradients.test.js src/runtime/i18nCatalog.test.js` | 115 pass, 0 fail |
| `npm test` | 13,655 tests: 13,628 pass, 24 fail, exactly the known 24 (22 language packs, institution translations, multiplayer projection) |

### What the AI is sent today (mock AI, no tokens)

`scripts/demo/nativeEvents.sh <out.jsonl>` starts a fresh Fate: London 6.5 game and runs two 7-day skips against a fixed mock answer. It records the size and SHA-256 of each request's prompt, history and answer format. Two runs gave identical results, so any difference later is caused by the change.

| Skip | Task | Prompt | History | Answer format |
|---|---|---|---|---|
| 1 Jan → 8 Jan 2016 | jumpForward | 101,452 chars `e7b8484646c8642d` | 7,104 `03d8ace7e3a835c6` | 15,338 `e84f4de9c80baa9d` |
| 8 Jan → 15 Jan 2016 | jumpForward | 102,355 chars `f181a71d05fba433` | 6,745 `7a3c32e17ecb856e` | 15,338 `e84f4de9c80baa9d` |

Raw records: [baseline-requests.jsonl](baseline-requests.jsonl).

**The budget rule at integration (plan, "Acceptance target"): zero growth.** With native events off, the same run must give the same hashes. With them on, it must give the same hashes too: definitions, queues, private memories and card text never go into a prompt, history, summary or index. A card can sit beside an AI event without being fed back to the model. The only exception is a real change to a saved fact (a new appointment, say). That one is measured against a control in which the same fact was created the ordinary way, and any remaining difference is reported here.

### Builder commits used

| Builder | Branch | Commit | Checkpoint |
|---|---|---|---|
| Agent 1, engine | `native-events/core` | `528465e5` | merged at checkpoint 1 |
| Agent 2, state and choices | `native-events/effects` | `63451c51` | merged at checkpoint 2 |
| Agent 3, cards and events | `native-events/cards` | `2c720ea2` | merged at checkpoint 1 |

## Checkpoint 1: Agents 1 and 3 merged

- Both branches start from `0d467a9e`. No file is touched by two builders, so neither merge had a conflict.
- Native events tests together: 26 pass, 0 fail. With a trial merge of Agent 2's `073694d2` as well: 39 pass, 0 fail.
- Effect check: all 24 effects named by Agent 3's Roboticist pack are among the 31 Agent 2 provides. Seven are provided but not yet used: schedulePrivateDemo, scheduleFeedback, scheduleResponse, rescheduleInvitation, acknowledge, offerConversation, writtenReply.
- Agent 3's 172 interface strings were added to `public/lang/catalog-en.json`. The catalog and no-gradients tests pass.
- Nothing is connected to the game yet, so no provider request can have changed. The request comparison is run again once the cards are mounted.

Next: once Agent 2 reports, merge `native-events/effects`, then mount the card in the Advisor and timeline behind a disabled flag. Register `world.nativeEvents` as private, then run events 1 to 3 with the provider disconnected.

## Checkpoint 2: all three merged, connected behind a switch, events 1 to 3 played with no AI

**Merged:** Agent 2 at `63451c51`. Native events tests together: 39 pass.

**The 15 definitions in the planner** (`host/roboticistContract.js`). The planner refused the pack as authored: draft condition names, `outcomes`, `parent` and per-choice guards. The translation renames each condition to the planner's own fact (`demoPublic` → `publicDemo`, `contactFree` → `contactAvailable`, and so on), merges `contactAdult` + `playerAdult` into `bothAdults`, turns `parent` into the parent's `followUps`, and keeps per-choice guards outside the planner, as `adapters/calibration.js` does. Three host facts were added to `conditions.js`: `civilianIdentityHidden`, `playerInformed` and `playerFree`. An unmapped condition refuses to load. All 15 compile with every effect provided. The first three equal Agent 2's bridge.

**Facts the game did not record, as the owner settled them (21 December):**

| Fact | Rule |
|---|---|
| Calibration result | Passes once its diary session is done. No failures. |
| Working prototype | From the project's first passed test |
| Workshop slots | At home (the diary's home city), the first free morning or afternoon in the next 14 days |
| Reviewers | None yet: the review choice shows "no reviewer" |
| Robotics research | A research row whose technology is Robotics or needs it, through the science tree's links. No words are read. |

**Connected** (`host/session.js`, `GameUI/nativeEvents/NativeEventsHost.jsx`):
- The landing runs in `applySimulationResult` after the diary and life have settled, and is saved with the turn by the regular writer.
- The cards show under "Your week" on the newest turn, and in the chief Advisor's thread above the message box. A click carries the two IDs only. The choice is taken again on the world as it stands when saved (`mutateWorldState`).
- `world.nativeEvents` is host-only in the multiplayer projection, and is restored by rewind (`MOMENT_SECTIONS`). A shared game is refused.

**The switch.** Off for everyone. `?nativeEvents=on` in the address once (remembered on the device; `=off` forgets it), then the next skip of a game whose player has every power the pack names switches that game on, from that day.

**Played offline** (`host/session.test.js`, 11 host tests):
- Event 1 came on the first weekly roll that hit. "Test" booked one home calibration, and a second click was refused (`resolved`).
- Once the session was marked done, event 2 showed it passed, with "noted" only. Event 3 offered a public demo, a private viewing or secrecy, and a private viewing booked one more session.
- A reload through `normalizeWorldState` showed the same cards. Twelve one-week skips and one 84-day skip gave the same events.

**AI budget, zero growth.** `NE_VARIANT=control` and `NE_VARIANT=on` (the same game, the same robotics research and funds; on switched on, with event 1 pending from 8 January), two 7-day skips:

| Skip | Prompt | History | Answer format |
|---|---|---|---|
| 1 → 8 Jan | 101,493 `0383f27d935a7cdc` both | 7,104 `03d8ace7e3a835c6` both | 15,338 `e84f4de9c80baa9d` both |
| 8 → 15 Jan (card pending) | 102,397 `2af0ffeeac377b90` both | 6,745 `7a3c32e17ecb856e` both | 15,338 `e84f4de9c80baa9d` both |

No prompt builder reads the section. `host/privacy.test.js` fails if any file outside the native event modules, the skip's landing, rewind and the projection starts to.

**Full suite at this checkpoint:** 13,705 tests: 13,678 pass, 24 fail, exactly the known 24. The base had 13,655 tests. `npx vite build` passes.

**Known limits, for the next checkpoint:**
1. Research that starts and finishes inside one skip gives no weekly roll, because the landing sees the settled world, where the project is already done. A long skip during fast research (he is from 2115) loses event 1. Fix: hand the planner finished projects with `eligibleThrough` set to the discovery date.
2. Events 4 to 15 load but get no opportunity rows yet (contacts, demos held, press, photos, footage, milestones, UK checkpoints). They never fire until the host supplies those facts.
3. The authored attention cap for event 9 is 60%. The planner's `modifier: "attention"` caps at 80%.
4. The Advisor's own requests were checked by source (no reader), not yet by a captured Advisor turn.
5. Not yet seen in a browser with a real save. Card screenshots are Agent 3's, in `screens/`.

## Checkpoint 3: the reviews acted on (21 December)

Reviews: [integrator-review.md](integrator-review.md) (QA `038da033`, Agent 2 `9b14d775`, Agent 1 `dadde6fe`).

| Builder | Branch | Commit | Checkpoint |
|---|---|---|---|
| Agent 1, engine | `native-events/core` | `dadde6fe` | merged at checkpoint 3 |
| Agent 2, state and choices | `native-events/effects` | `9b14d775` | merged at checkpoint 3 |
| Agent 3, cards and events | `native-events/cards` | `2c720ea2` | unchanged |

**The pack is registered as authored.** `host/roboticistContract.js` and its test are deleted, and the registry is `createRegistry(ROBOTICIST_PACK.definitions, { effectIds, templateIds })`. This closes QA P0-1, P1-2 (event 14's milestones), P2-1 (the Emperor's statement keeps its speaker), P3-2 (event 9's facts and cap) and P3-3 (field names).

**The owner removed events 6 and 9** ("A rival takes notice", "A familiar face"). That means their definitions, texts, test cases, picture keys and the two triggers only they used. 13 events remain. A test checks that both stay gone.

**Guards.**
- The registry is built once and fails closed: no pack, no native events, one error report.
- The skip's landing in `gameplay.js` is in a `try`, so an error logs and the turn goes on unchanged.
- `nativeEventCards` never throws.

**Host fixes.**
- **P2-2, refusals:** a refusal at save time shows the player's words under the cards (`refusalText`).
- **P2-3, shared games:** the cards and the choice use the skip's own campaign, active game and shared check, at render and again at save.
- **P2-4, clicks during a skip:** a choice takes the turn lock (`enterSimulation`). A click during a skip waits for the skip to land, then is checked against the settled world, so the skip's save can't undo it.
- **P3-4, no home city:** the test choice says "Your diary has no home set" instead of "no free time". "projectPaused" is now worded.
- **Long skips:** research finished inside one skip keeps the weeks it earned. The row from before the skip is paired with the settled discovery date (`eligibleThrough`), never inferred from a missing row alone. One long skip gives the same card as weekly skips (test).

**Checks.**
- 195 pass, 0 fail across all native tests, the plan's baseline set, notices, catalog, no-gradients, rewind and skip consistency.
- `verifyCards` (13 definitions), `verifyHost`, `verifyQA` and `verify --cards` all pass.
- Control against switched-on, two 7-day skips with a card pending: identical prompt, history and format, one request per skip, the same hashes as checkpoint 2 (`0383f27d935a7cdc`, `2af0ffeeac377b90`).
- `npx vite build` passes. Full suite: 13,716 tests, 13,689 pass, 24 fail, exactly the known 24.

**Still open:**
- A real save in the game window with screenshots, desktop and phone.
- Facts for events 4 to 13 in a real game (each needs the owner's rules).
- The update notice, at switch-on.

### Checkpoint 3b: a real setting instead of a hidden switch

The console and address switch is gone. "Event cards" is a toggle in the game's own setup, under Personal screens (`server/gameFeatures.js`, `personalScreens.nativeEvents`, on by default). It only ever switches on a game whose player has the pack's powers (the Roboticist); anywhere else it does nothing. Turned off, no new cards are planned and any waiting are hidden.

The request comparison's control game sets it off when it is created. Control against on, two 7-day skips: the control stays off, the on game has a card pending, and every request is identical.

Feature, catalog, notice, no-gradients and native tests: 201 pass. The pinned defaults in `gameFeaturesPersistence.test.js` now include `nativeEvents: true`.

## Checkpoint 4 · Roboticist 6.5 · 21 December

[Integration handoff and test results](final-review.md). The owner confirmed 13 events and approved local simulation for plausible encounters. The integration at `99ca0d5a` takes checkpoint 3b, the attraction description correction and trunk `d1735f67`. The earlier open items on real saves, encounter sources, diary reminders and the notice are covered in the handoff.
