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
| Agent 2, state and choices | `native-events/effects` | `073694d2` | not yet reported; trial merge only |
| Agent 3, cards and events | `native-events/cards` | `2c720ea2` | merged at checkpoint 1 |

## Checkpoint 1: Agents 1 and 3 merged

- Both branches start from `0d467a9e`. No file is touched by two builders, so neither merge had a conflict.
- Native events tests together: 26 pass, 0 fail. With a trial merge of Agent 2's `073694d2` as well: 39 pass, 0 fail.
- Effect check: all 24 effects named by Agent 3's Roboticist pack are among the 31 Agent 2 provides. Seven are provided but not yet used: schedulePrivateDemo, scheduleFeedback, scheduleResponse, rescheduleInvitation, acknowledge, offerConversation, writtenReply.
- Agent 3's 172 interface strings were added to `public/lang/catalog-en.json`. The catalog and no-gradients tests pass.
- Nothing is connected to the game yet, so no provider request can have changed. The request comparison is run again once the cards are mounted.

Next: once Agent 2 reports, merge `native-events/effects`, then mount the card in the Advisor and timeline behind a disabled flag. Register `world.nativeEvents` as private, then run events 1 to 3 with the provider disconnected.
