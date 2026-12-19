# Handover: Opus | Event intelligence and time skips (`rework-event-intelligence`)

The branch starts from `intimacy-integration` at `cb6e0ae`, the newest integrated state, which contains `rework-candidate` and `space-layer`. No shared branch was changed.

## The playable example, before and after

The example is the Roboticist save with a robotics company (£2m), a world-class CEO and an Advanced AI working for it, and a six-month skip. Run `node scripts/demo/skipKnowsDemo.mjs`; the output is in [event-intelligence-demo.txt](event-intelligence-demo.txt).

**Before:**
- The firm passed its pilot on 15 January and then sat at "Launch needs your approval" for the remaining five and a half months. The CEO only cost salary (about £59,000). The AI did nothing. The result was the same as having neither.
- The skip's request named the firm and the AI, but not the CEO or the waiting launch. It called the firm "setting up… worth 0" and invited the story to open it.
- One invented story line, `business update | name: Northgate Robotics | status: open | income: 5000000`, turned the firm "running" and paid £2.49m into its account over six months, beside an engine that had produced nothing.

**After:**
- **The CEO acts for him.** The CEO approves the launch on 15 January, from the firm's own free money, and signs the standing distribution contract.
- **The firm produces.** ATLAS runs the line: five production runs, 1,900 units, and the account goes from £2m to £9.11m.
- **Without a CEO or AI, nothing changes.** The firm still waits for him, exactly as before.
- **The skip is told what happened.** Before the request, the period is run for his firms (as wars and projects already are), and the request gets the dated outcome. It matches the settlement to the penny.
- **The invented line is refused.** The note on his sheet says why, and six months pay it nothing.
- **Research is told in advance.** A Core AI on research makes 48 breakthroughs in six months against 33 without. The skip is told the period's breakthroughs on their dates, the same ones the game then adds to the timeline.

## Changes

| Commit | What |
| --- | --- |
| `d5eb049` | His people act for him; the firms forecast; engine-run businesses; the firm panel's hold; notice; screenshots |
| `028f70a` | Research forecast |
| `7c0d46f` | Demonstration output; the notice covers research |

- **`src/runtime/enterprise.js`**
  - `runnerOf` and `runFor`: whoever runs the firm for him is its CEO, or else a powered Advanced or Core AI set to run it (or to run everything). That runner approves the launch once the pilot passes and signs the standing distribution contract, using the firm's own free money only.
  - The runner never acts while he has put the firm on hold (Defer), and never re-signs a contract he ended himself.
  - New `resume` command hands the decision back.
  - An AI set to run the firm operates its line unless he chose the operator himself.
  - Launch sets the business's status to "running" on his sheet.
  - `firmsForecastText` runs the period on a copy and reports per segment of a long skip.
- **`src/runtime/engineRun.js` (new):** which businesses an engine runs (robotics firms, and companies whose earnings are their ventures').
- **`src/runtime/character.js`**
  - A line from the story never sets an engine-run business's status or income, and the note says why.
  - The period never pays such a business a story-set income.
  - The skip's sheet never asks the story to open or pay one.
  - The player's own edits keep their authority.
- **`src/runtime/skipForecast.js` (new):** `researchForecastText`. It lists the highest-tier breakthroughs with dates, counts the rest, marks secret ones, and gives the pace and the AI on research.
- **`src/Game/AI/gameplay.js`:** `buildJumpLiveState` adds both forecasts and passes the engine-run set to his sheet. It's two blocks and one argument; nothing else in the pipeline changed.
- **`src/Game/GameUI/enterprise.jsx`:** at the pilot stage, the panel says who will launch the firm during the next skip, with "Keep this decision for me" and "Hand it back". Screenshots are in `docs/screenshots/event-intelligence/` (`firm-before.png`, `firm-runner.png`, `firm-held.png`).
- **Update notice:** "Your firms keep working while time passes" (minor), with its catalog strings.

## Audit of the time-skip pipeline (what I found, and what I left)

The pipeline is mature and mostly sound, so I didn't rewrite it.

**Already working:**
- Wars and projects are run before the request.
- Segments are merged into one round.
- Held and parked turns, receipts, integrity screens, de-duplication of literal repeats, the curator request, and restore and undo are all in place.
- Settlement in code covers:
  - ventures under their company managers, deals, investors and the market (through `settleInvestors` → `settleEnterprise`);
  - research, his trading AIs, schedule, circle, Mirrors, cults, commitments, press, taxes and character periods.

**Gaps I found and fixed:**
- His firms waited idle while a CEO and AI sat on the payroll.
- The request asked the story to open, and set an income for, a business the engine runs.
- Story lines could fabricate status and income, and the period then paid it.
- Neither firms nor research were told to the story before it was written, so the story and the game's own events could disagree.

**Checked; already fixed on `space-layer`, which is in this base:**
- The recorded malformed-JSON failure: a repeated `storylineUpdates` field in GLM's answer. The repair accepts only a single exact echo.
- Auto skips jumping to the maximum date when the stop was invalid (C-10).
- Canned fallback events resolving his orders (C-11): canned recovery is now off by default and can never clear actions.
- The existing tests for these pass here.

**Interrupted skips:**
- The forecasts run on copies and write nothing, so an interrupted or held skip has nothing of theirs to undo.
- Application still settles from the stored dates.
- A later segment is told only its own days, counted from the skip's start, as the engine settles them.
- An auto skip (stop date unknown) gets dated lines. The instruction says that if the period stops earlier, only what is dated up to then happened. That's the approach audit item C-12 recommends.

**Left for a decision (not changed):**
1. **Tokens.**
   - His stats block repeats each stat's full scenario description on every request: about 9,600 characters, of which the values are a small part.
   - The powers block is about 10,400 characters.
   - Moving the unchanging descriptions into the cacheable opening would save most of that per request. Those modules belong to other workers, so this is a recommendation only.
   - The two forecasts add about 1,000 to 1,500 characters each, and only when there is something to tell.
2. **Filler and repetition.** De-duplication follows the owner's rule against likeness and word-list heuristics (exact restatements only), and the curator request judges the rest. I didn't add a similarity filter against that rule. My changes reduce filler by giving the story real, dated material instead.
3. **The CEO's authority.** A hired CEO, or an Advanced or Core AI set to run the firm, now launches it and signs distribution by default. That fits "simulate their contributions without the player repeatedly explaining", and the player can hold it from the firm panel. If you'd rather a CEO needs an explicit delegation first, change `runFor` to require `f.policy`.

## Tests

```bash
node --test src/runtime/eventIntelligence.test.js src/runtime/enterprise.test.js
```

- **`eventIntelligence.test.js` (5 tests, on the Roboticist save):**
  - six months with the CEO and AI, against with nobody;
  - the firms forecast names the CEO and AI, is dated, gives a later segment its own days, and matches the settlement to the penny;
  - nothing is asked of or paid to engine-run businesses, a story line can't set them, the player's edit stands, and a legacy income is never paid;
  - the research forecast equals the settlement's breakthroughs, the AI makes the difference, and nothing is kept;
  - the gameplay wiring.
- **`enterprise.test.js` (28 tests):**
  - the runner's authority, including that a Minor AI doesn't run a firm, hold and resume, an ended contract staying ended, and never his own money;
  - three existing tests updated for the new authority.

Full suite (`npm test`, at `02c2836`): 13,445 tests, 13,398 pass and 44 fail. None is from this branch:
- 43 are the known baseline: translation packs, prompt-order source checks, multiplayer keys and others.
- The 44th, "she takes more of him the more used to him she is…" in `sizeImpact.test.js`, fails on the starting commit `cb6e0ae` too. It came in with the integration.
- The JSON repair, skip pipeline and date tests pass: 82 of 82.

## For Integration

Merge `rework-event-intelligence` (a fast-forward from `cb6e0ae` if nothing else has landed). There are no patches to apply: the gameplay change is two record blocks and one argument in `buildJumpLiveState`.
