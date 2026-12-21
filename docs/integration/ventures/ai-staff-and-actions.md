# Ventures: AIs as staff, growth brought back, and his own Actions

**21 December 2026 · Claude B · `fix/ai-run-ventures`.** Built on trunk `304b121a`. Bugs B-1 to B-5 of `BUGS.md` on `agents/board`.

## For the owner
JAX or any AI running an app or an online business now does the work of the staff it replaces, so it helps instead of holding it back. Apps your manager runs grow as fast as they used to, and the crowd at quality 90 is back. When an Action of yours hires people or changes the marketing, it happens, even with a CEO, and those people stay. Journalists' cards go to your press officer. None of it was tested with your real AI.

## What changed
- `src/runtime/ventures.js`
  - `withAiStaff`: a venture an AI of his runs is marked `aiRun`, never a place people visit. `staffNeeded`, `staffCover`, `capacityOf` and `clientRoom` read the mark (B-3, B-5). A `capacity` or `market` he set still holds.
  - `workBoost`, a manager's updates as releases, rising momentum and `launchCrowd` once at quality 90, as before `e413a3f1` and `c76560bc` (B-1). `launchChecked` is gone.
  - A skip's venture line may carry `action: <id>`. Where that is one of his queued Actions, its staff and marketing win over the company's manager, JAX and an AI (B-2). `staffOrder` keeps those he hired.
- `src/Game/AI/gameplay.js`: the settlement is given the ids of his Actions, and the ventures from before the managers' turn, so "+20" counts from what he had.
- `src/Game/GameUI/ventures.jsx`, `src/runtime/phoneLife.js`: the card and the phone use the same mark.
- `src/runtime/nativeEvents/host/encounters.js`: `47c6cc38` reverted (B-4).
- `scripts/demo/nativeEvents.mjs`: `NE_VARIANT=ordered`, a whole skip with his Action to hire under a CEO.

## Figures, before and after
| Case | Before | After |
|---|---|---|
| 5,000 users, JAX managing, 26 weekly skips | 19,671 | 209,186 |
| Hire 20 onto 40 staff, with a CEO | 41 | 60 |
| Shop with ten staff's work, run by a Core, 30 days | 214 orders served | 5,417 |
| 50,000 users, quality 70, JAX running it, 13 weekly skips (ten staff: 55,522) | 54,408 | 103,479 |

## Tests
- `npm test`, the full suite: 13,849 pass, 24 fail, the 24 known ones and no others (22 language packs, institution translations, the multiplayer projection test). The notice, its words and this report were added while it ran; their own tests pass, 22 of 22.
- New: `aiStaff.test.js` (5), `ventureOrders.test.js` (6), one more in `ventureGrowth.test.js`. Each fix's tests fail with the old `ventures.js`. `host/session.test.js`: 23 of 23.
- `NE_VARIANT=ordered scripts/demo/nativeEvents.sh <file>`: a whole skip with the stand-in AI ends on 60 staff, all paid, with heavy marketing. `NE_VARIANT=managed` still ends on 41.
- `npx vite build` passes.

- AI requests: unchanged. The sentence that asks for his figure was reworded to ask for the id in no more characters. In a whole skip before and after, the prompt and the answer's format are the same size (`NE_VARIANT=ordered` and `managed`, against `304b121a`).

## Players see
Notice `2026-12-ventures-grow`. A line of the unreleased `2026-12-company-week` said growth reflects assigned work; it is no longer true and was taken out. No visual change.

## Open
- **Not tested with his real AI.** B-2 depends on it adding the Action's id to the line, as it is asked to. Without the id the line counts as the story's own, and a manager's decision stands as before.
- Only staff and marketing were in B-2. An Action that changes a price, a subscription or a wage is still ignored by a skip's line: listed as a new bug on the board.
- An Action that lets staff go happens, but a manager who needs them hires again at the next skip.
- The third block of `repro/business.mjs` calls the growth sum by hand with no staff and no AI, so it still prints 1,355. `repro/jax-runs-an-app.mjs` shows the fix.
