# Native events: integrator's review of the QA, Agent 1 and Agent 2 reports

**21 December 2026, morning.** Agent 4 (integrator, Claude Opus 5.5). Reports read:
- QA review: `native-events/qa` `038da033`
- Agent 2's follow-up: `native-events/effects` `9b14d775`, `adapters/qa-follow-up.md`
- Agent 1's review and handoff: `native-events/core` `dadde6fe`, `fixtures/README.md`

## Verdict

**I agree with all three: checkpoint 2 must not be promoted.** The trunk is still `0d467a9e` and nothing was merged into it. The reports agree on the main blocker, and I reproduced it myself. Every other finding is either already fixed in the builders' new commits, or is mine to fix in the host.

## What I checked myself

All in a local trial branch (`integration` + effects `9b14d775` + core `dadde6fe`), not pushed:

| Check | Result |
|---|---|
| Merge both new branches into integration | No conflicts. Core `dadde6fe` already carries my three host facts in `conditions.js`. |
| All native events tests, my translation layer kept | 54 pass, **6 fail**, every one `Native events: invalid memory calendar` (QA's P0-1, exactly as reported) |
| The same, with the registry built directly from the pack, as Agents 1 and 2 propose | All 7 host tests pass, including events 1 to 3 played through, reload and the weekly-versus-one-skip replay |
| `NativeEventsHost.jsx` | Confirmed: it passes only `{ campaignId }` (P2-3), and a refusal goes only into a `data-refused` attribute (P2-2) |
| Where a native event payment takes money from | `fortuneOf` reads the person's Fortune stat first. For the Roboticist that is in `person`, which rewind already restores (see Agent 2's money finding below). |

## Finding by finding

| Finding | Who | My view | What happens |
|---|---|---|---|
| **P0-1** New core refuses my translated pack; the skip landing has no `try` | Me (with Agent 1) | **Agree, reproduced.** My translation layer was right for `528465e5` and is wrong for `dadde6fe`, which now validates the pack as authored. | Merge core `dadde6fe` and effects `9b14d775`. Delete `host/roboticistContract.js` and its test. Register with `createRegistry(ROBOTICIST_PACK.definitions, { effectIds, templateIds })`. Wrap registry building, the landing in `gameplay.js` and the card build in `NativeEventsHost` so an error logs and leaves the turn and the panel unchanged. |
| **P1-1** A card gets stuck "cancelled" when its research stalls or finishes | Agent 2, Agent 3 | Agree. Agent 2 fixed it in `9b14d775`: "Leave it for now" always works, with `projectPaused` and `projectFinished` reasons. | After merging: Agent 3's wording for the two new reasons. Then I add the strings to the catalog and recheck with a stalled project. |
| **P1-2** Event 14's diary choice can never work | Fixed by P0 | Agree: my layer stripped `milestones`. | Goes away with direct registration. Recheck: the 23 June reminder lands in the diary. |
| **P2-1** The Emperor's statement could lose its speaker | Fixed by P0 + Agent 2 | Agree, a serious one in principle: it is the one thing event 12 must never do. Agent 2 now fails closed. | Goes away with direct registration. Keep Agent 2's test. |
| **P2-2** A refused choice tells the player nothing | Me + Agent 3 | Agree, confirmed in my code. | I make `onChoose` fail with the reason code; Agent 3 shows the text under the options. |
| **P2-3** Cards still clickable after a game becomes shared | Me | Agree, confirmed. | The cards and the choice get the same `shared` and `activeId` as the skip. |
| **P2-4** Clicking a card while a skip runs | Me | Agree it is untested. | Simplest safe fix: shut the cards while a turn is running, then test that a choice made just before a skip survives it. |
| **P3-1** A chosen card shows a raw date | Agent 2 | Agree, fixed in `9b14d775` with the game's date format. | Recheck after merging. |
| **P3-2** Event 9 can never fire; the 60% cap became 80% | Fixed by P0 | Agree (I had logged the cap difference). | Goes away with direct registration. |
| **P3-3** Field names differ between effects and planner | Fixed by P0 | Agree. | Goes away. |
| **P3-4** No home city means the test choice wrongly says "no free time" | Me + Agent 3 | Agree. A Fate start always records a home city, so it is rare, but the wording is wrong when it happens. | A `noWorkshop` reason with its own text. |
| **P3-5** Events 4 to 15 can't be reached in a game | Me | Agree, and already in my log. Direct fixtures pass, but nothing in the game supplies their facts yet. | A stage of its own (see "After that"). |
| **P3-6** No update notice yet | Me | Agree: right while it is switched off. | Written in the same change that switches it on. |
| **P3-7** Events 6 and 9 ("A rival takes notice", "A familiar face") | **The owner** | Your decision. You said earlier you didn't want rivals or women turning up. Both need someone he already knows, and event 6 is never a setback, but they are in the pack. | Keep or remove: removing is two definitions and their texts. |
| Agent 2: rewinding after a paid booking left money wrong | Agent 2 | Agree it is a real gap, **but not for this scenario.** Fortune is in his person stats, which rewind restores. It only happens where money is a country stat, and native events don't run there. | Keep Agent 2's guard. No rewind change needed before the Roboticist trial. |
| Agent 1: research finished inside one skip loses its weekly rolls | Me | Agree. I reproduced it at checkpoint 2 (a 42-day skip lost event 1). Core now supports `eligibleThrough`. | The landing passes the research rows from before the skip, paired with the discovery date from after it (`active: false`, `eligibleThrough`). Never inferred from a missing row. |
| Agent 1: the Advisor's own request with the feature on | Closed | Agent 1 recorded an Advisor turn with and without native events: identical prompt and history. That closes my open item 4. | Repeat on the final build. |

## Order of work

1. **Next merge (P0):**
   - Merge core `dadde6fe` and effects `9b14d775`.
   - Switch to direct registration and delete the translation layer.
   - Add the three error guards.
   - Then: the native and host tests, the 40-choice and 15-pair scripts, `verifyHost.mjs`, `verifyQA.mjs`, the request comparison, the full suite and a build.
2. **Host fixes:** P2-2, P2-3, P2-4, P3-4 and long-skip research. Add the catalog strings for the new reasons once Agent 3 has worded them.
3. **A real save in the game window,** switched on, with screenshots of the Advisor and the timeline at desktop and phone width.
4. **The owner's decision** on events 6 and 9.

**After that:** wiring the facts for events 4 to 15 into the game. That means contacts, demos held, press, photos, footage, the June and July checkpoints and reviewers, and each needs your rules, as events 1 to 3 did. It is a stage of its own. It is not needed to try events 1 to 3.

Still switched off for everyone. Nothing goes to the trunk until step 3 passes.
