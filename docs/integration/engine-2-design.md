# Open Historia Engine 2.0 | Single-player design

**Proposal · 20 December 2026 · Fate London, Roboticist**  
Reviewed against [roboticist-6.5 at 75ec1904](https://github.com/HazePURPLEx/open-historia-haze/tree/75ec1904529bd33a63bc585df00eb1e9971abddb). Keep existing 6.3 campaigns playable. This document proposes changes and tests. It ships no gameplay changes.

**Begin with [the first development task](#first-development-task).** Prove that one four-week skip and four weekly skips keep the same commitments when the same things happen. Then investigate a specific long-skip risk where the schedule and household can see different days.

## What the player should experience

> Jax, set aside £20 million for a London robotics company. Hire the best available CEO. When the prototype passes its tests, have Sophie arrange a launch. Keep Tuesday evenings free for my existing plans.

Jax checks the available funds, confirms what he actually set up and tells the player which decisions remain open. The company receives its capital once. The CEO can hire within the approved budget. The lab reports a dated test result. Sophie looks at that result and the player's diary before booking anything. If the prototype fails, the company can keep working within its authority and the launch stays pending.

Six months later the player can ask “Why haven't we launched?” A useful answer might be “The prototype passed on 18 May. Sophie found a venue for 26 May, but its deposit is £5,000 above her limit. Shall I approve it?” Every claim should lead back to a saved fact. The player can give one answer and carry on playing.

The player remains an exceptionally powerful time traveller. Foresight can improve choices, advanced AI can handle routine operations and Mirrors can do work independently. A quiet month should stay quiet. Avoid arbitrary penalties, compulsory check-ins and new bookkeeping screens.

## Design decisions

- Keep JavaScript, React, Node and current save formats. Make small changes behind existing entry points. Defer language migrations and worker threads until measurements justify them.
- The engine owns dates, eligibility, authority, balances, ownership and completed actions. AI can interpret requests, propose events and write scenes. Validate proposals before applying them. Narration alone cannot spend money or complete a project.
- Keep one player clock. An ordinary conversation advances no time. An authorised immediate action may change records on the current date. Time passes through the existing skip controls.
- Keep domestic political simulation tied to the player's residence. The wider world can still report scheduled elections and relevant events. Avoid running a full domestic simulation for every country.
- Reuse the existing diary, Advisor, event reveal, company and character views. A fact can be saved before the player sees it. Jax, the header and other characters must respect what has been revealed and what each person could know.
- Scope this programme to single-player. Leave shared-game behaviour alone. Use mocked AI only in development and QA, with no paid calls.

## What the engine already does

These are observations from the reviewed branch. The proposals below build on them.

| Existing code | What to preserve |
| --- | --- |
| [Gameplay](../../src/Game/AI/gameplay.js) · `simulateTimelineJump`, `applySimulationResult` | A skip may have several generated segments. The merged result advances one player round. The turn already coordinates many specialist systems. |
| [Calendar](../../src/runtime/gameDates.js) | Use `diffGameDays`, `addGameDays`, `addGameMonths` and date comparisons. A month is a calendar operation. |
| [Schedule](../../src/runtime/schedule.js) and [household](../../src/runtime/household.js) | Schedule settlement supplies dates away to household arrangements. A missed night must stay missed after reload. |
| [Company management](../../src/runtime/companyDesk.js) and [ventures](../../src/runtime/ventures.js) | Company policies run before venture payments and costs in each company window. Existing owner and account rules determine where money goes. |
| [Domestic politics](../../src/runtime/domesticPoliticsIntegration.js) and [election obligations](../../src/runtime/electionObligations.js) | Campaign decisions and wider election coverage have distinct responsibilities. A deadline alone cannot invent a winner. |
| [Game state](../../src/runtime/gameState.js) and [unseen events](../../src/runtime/unseenEvents.js) | The turn prepares a rollback snapshot and uses `writeCanonicalTurnState` for game, world, actions, chats, events and colours. Preserve campaign checks, recovery and staged reveal. |

The main risk is the order of work. For example, the schedule must know about travel before the household logs an evening together. Moving every system into one daily loop could repeat a charge, consume a plan early or count one AI reply several times. Start with a small dependency that can be checked in a save.

## First development task

**Ticket 1A · Prove the schedule and household agree across skips.** Deliver a test-only change first. Add `src/runtime/skipConsistency.test.js` using Node's test runner. Do not change production files, prompts, scenario ZIPs or save formats in this ticket.

### Reproduce a month in London

1. Start two independent copies of the same small world on **1 January 2016**. Use the fixture patterns in [schedule.test.js](../../src/runtime/schedule.test.js). Set home to London, add one active Tuesday household arrangement with a stable ID and mark **12 January** away before either run. Add one-off plans for the evenings of 1, 8 and 29 January. Give each plan a different ID.
2. Run A directly to **29 January**. Run B to **8, 15, 22 and 29 January**. After each stop, serialize, parse and normalize the world with `normalizeWorldState` before continuing. Keep the same starting records, with no new instructions or generated events.
3. In each step call the production `settleSchedule`, derive `awayDays` from the returned world, then call `settleArrangements` with those dates as `skip`. Carry its returned household into the next step as gameplay does. This isolated test checks the two modules. A later test must also exercise the real turn writer.
4. Assert the expected values below separately for A and B, then compare them. Equal but wrong results must fail. Check intermediate stops as well as the last save.

| Saved fact | Expected value |
| --- | --- |
| Elapsed time | 28 days. The diary contains 2–29 January once each. |
| Household record for the chosen arrangement and person | Exactly 5, 19 and 26 January. No entry on 12 January. Check the original row count before comparing dates so duplicates fail. |
| Plan on 1 January | Done by the first stop. |
| Plan on 8 January | Still planned when B lands on the 8th. Done when B reaches the 15th and in both final saves. |
| Plan on 29 January | Still planned in both final saves, available for the player to play. |
| No elapsed days | A second quiet settlement from the 29th to the 29th adds no diary rows, nights or routine progress. |

Compare stable fields by person, arrangement, date and plan ID. Preserve amounts and multiplicity. Exclude presentation text, real-world timestamps, generated message IDs, the number of rounds and summaries that describe only the last skip. A different player decision, AI event or intervening approval can legitimately change the outcome. For later eventful tests, give both runs the same dated inputs and deliver each input once.

### Probe the long-skip risk

The schedule's `periodDays` keeps the **last 400 days**. Its `awayDays` uses that same range. The household's `occasionsOf` starts at the **beginning** and stops after **400 matches**. These limits describe different things. A household occasion near the start may lose its travel exclusion. This is a risk identified by reading the code, pending reproduction.

- Create an away record on Saturday **2 January 2016** and a Saturday arrangement restricted to that date. Start on 1 January. Derive the end with `addGameDays(start, n)` for 399, 400 and 401 days. Test a single interval against intervals split after day seven.
- In all cases the away date should produce zero household entries. Remove the away record as a control and expect exactly one entry across the run. Capture the dates returned by both helpers and the resulting household log. Check the earliest affected step before any history pruning.
- Check which lengths the real skip path accepts. If it splits or limits long requests, distinguish a helper mismatch from a player-visible bug. Record the smallest failing case and its inputs. Keep a known failure as an explicit regression case with its fix before merging.
- If confirmed, separate the dates needed for eligibility from the diary's display limit. Check an arrangement's actual date against the existing travel rules. Keep storage bounded. Increasing both caps would only move the boundary.

### How to start locally

Use a checkout based on the reviewed Roboticist code with dependencies installed. From the repository root, run the existing checks first.

```powershell
node --test src/runtime/schedule.test.js src/runtime/companyDesk.test.js src/runtime/domesticPolitics.test.js src/runtime/domesticPoliticsIntegration.test.js
node --test src/runtime/roboticist63.test.js src/runtime/roboticist65.test.js src/Game/AI/skipRecords.test.js
```

After adding the proposed test file, run it separately.

```powershell
node --test src/runtime/skipConsistency.test.js
```

**Handover for 1A** — Record the commit tested, exact command, pass or fail per case, first divergent date and a small expected versus actual record diff. Include any environment failure separately. Leave production code unchanged.

## How to introduce the clock

### 1B. Verify real saves before moving any code

Replay the small fixture in isolated test campaigns through `simulateTimelineJump`. Supply fixed replies at the AI boundary and fail on any unexpected provider request. Keep the real validators, settlement, canonical writer and load path. Start with a fresh 6.5 scenario after the opening choice. Repeat against a 6.3 save without importing new scenario rules into it.

Close and reopen the campaign at every stop. Read the persisted date, diary, plan statuses and household log. A successful chat reply or an in-memory comparison cannot establish that a turn survived saving. Compare one round for A against four for B, with no extra rounds for internal segments. Use the same assertions as 1A for gameplay outcomes.

If the two runs differ, inspect the first recorded difference. Check the supplied inputs, accepted events, settlement output and reloaded records in that order. Fix the smallest responsible function under a regression test. Keep behaviour fixes separate from extraction work.

### 1C. Introduce a small, read-only time context

Add a helper only after the tests establish the current behaviour. A proposed `src/runtime/turnPeriod.js` takes the validated start and **actual** landing dates and returns the elapsed calendar days plus named date checks. It owns no persistent state. Keep round, campaign and source IDs in the caller. An auto skip that stops early must use the earlier stop.

| Operation | Calendar rule | Example for 1–8 January |
| --- | --- | --- |
| Requested jump | Keep [jumpDates.js](../../src/runtime/jumpDates.js) as the authority for rounding. | A six-hour request stays on its date. Twelve hours moves to the next date. |
| Elapsed days and ordinary recurring occasions | After the start, through the landing date, written `(from, to]`. | 2–8 January, seven days. |
| Automatic completion of unanswered one-off plans | Include the start, exclude the landing date, written `[from, to)`. | Tonight on the 1st is eligible. Dinner on the 8th stays playable. |
| Monthly reviews | Preserve current company windows during extraction. For newly defined recurring dates, calculate each occurrence from its original anchor. | A 31 January anchor gives 29 February and 31 March in 2016. |
| Explicit same-day actions | An accepted action can change the current day without earning another day's progress. | Buying a watch does not run payroll. |

Reject invalid or backwards bounds before periodic work. Undo restores an earlier state through the existing rollback path. Never simulate a negative interval. Keep the current distinction between a quiet zero-day interval and a submitted same-day event.

First migrate only the schedule date checks. Compare the old and proposed decisions on independent test copies. Only the established path writes a live save during comparison. Keep the helper if it removes duplicated date logic and matches the agreed cases. Avoid a second clock or a second save writer.

### 1D. Expand one dependency at a time

1. **Schedule and household.** Keep date exclusions available until all consumers finish. Keep existing limits for what the player sees. For repeated work use the person's stable ID where available, source arrangement and due date to distinguish occurrences. Check existing duplicate protection first.
2. **Domestic deadlines and wider elections.** Reuse [domestic split-skip tests](../../src/runtime/domesticPolitics.test.js) and [Roboticist election cases](../../src/runtime/roboticist63.test.js). Run a held and an omitted Taiwan election through the real skip. In the held fixture the saved leader is Tsai Ing-wen with next date 11 January 2020. In the omitted fixture the same obligation returns overdue. Recheck a home council campaign's stage, deadline and spending limit after reload.
3. **Company money.** Start with a fixed-rate venture, no shocks, no decisions and no adaptive hiring. Compare personal funds, company cash, owed costs, ownership and payment totals in the existing units. Then add a delegated manager. Today `companyWindows` can divide a long skip into monthly reviews while each short skip also has an end. Investigate whether stops change hiring frequency. Choose and test a review cadence before promising equal management decisions.
4. **Research and delegation.** A completion on day 18 can make a launch eligible from day 18 onward. Store the triggering completion ID. A retry must find the existing launch. If the date is unknown, keep the result at the confirmed stop and avoid inventing work earlier in the interval.

As dependencies grow, process dated facts in time order. For facts on the same day, resolve prerequisites before dependent work and use stable source IDs to break unrelated ties. Apply each accepted update once. Keep undated end-of-turn updates at the final stop. Aggregate quiet spans where the maths is equivalent. Internal dates must never cause extra AI requests, player rounds or independent saves.

### Release checks for priority 1

| Exercise | Evidence required |
| --- | --- |
| Cross a leap day, year end and 28, 29, 30 and 31-day month boundaries | Calendar helpers and the actual saved dates agree. No skipped or repeated occurrence. |
| Retry after a failed response, an interrupted save and a lost acknowledgement | The old complete turn or the new complete turn reloads. One accepted purchase means one charge and one item. A new intentional purchase still works. |
| Undo, replay and Intervene | Restore funds, plans and related records together. Reapplying the events already seen excludes future outcomes. |
| Switch campaigns during a pending skip | Neither the late reply nor its follow-up writes to the newly opened campaign. |
| Move home during a staged reveal | The header and Jax keep the old location until its event is revealed. The correct new location survives reopening. |
| Load an older campaign | Existing identity, funds, arrangements, deadlines and company data survive. No silent scenario upgrade. |
| Skip 7, 28 and 365 days | Measure local settlement, save time, save size and provider request count under identical mocks. No extra provider calls for internal steps. |

Run focused tests, the full `npm test` suite and `npm run build` before promoting engine changes. Keep before-and-after save excerpts in the QA report using synthetic data. For player-visible changes follow [the repository update guidance](../../AGENTS.md). If a migration fails, leave that system on the original path. Never run both writers as a fallback. A future save-format change needs its own compatibility and recovery tests.

## Roadmap after the clock

These are proposed increments in priority order. Each should produce a playable demonstration before the next large expansion.

| Priority | First implementation | What proves it works |
| --- | --- | --- |
| 2. NPC intelligence and memory | Give a small set of active characters a goal, a next decision date, known facts and current commitments. Reuse contacts and relationship history. Evaluate distant people only when something relevant changes. | Sophie remembers the player's Tuesday rule after reload and suggests a different day. Someone absent from a private meeting cannot repeat it without learning about it. |
| 3. Connected systems | Link existing project, company and schedule records by stable references. Pass the completion date and source to the consumer. | A lab result unlocks a demonstration for the owning company. Cancelling the project prevents a launch and leaves unrelated bookings alone. |
| 4. Jax and delegation | Split a request into authorised immediate actions, dependent tasks and decisions that need approval. Check spending ceilings, reserve funds and clear cancellation rules. | Starting the company transfers £20m once. If no CEO qualifies, report the funded company and pending hire. Retrying the hire cannot fund the company again. |
| 5. Dynamic events | Start from recorded changes, group related updates and select by relevance, urgency and novelty. Give the narrator only facts available to that viewpoint. | One prototype success produces one meaningful opportunity. Quiet skips produce no invented crises or repeat congratulations. |
| 6. Locations and map | Link existing home, property and company records to a location ID. Start with one London headquarters and a travel-aware diary. | Selecting the headquarters shows its real owner. Travel changes availability. A permitted teleport can change location immediately without creating a phantom travel day. |
| 7. Economy | Pilot one robotics product with capacity, orders, unit cost and delivery dates. Reuse accounts and ownership. Add competitors after the cash flow reconciles. | A delivered order records one payment and its costs. The CEO, company view and Jax agree on cash and remaining orders. |
| 8. Performance and AI cost | Measure from 1A onward. Profile comparable campaigns, reduce repeated normalization and send only relevant facts to the AI. Consider background work only for measured bottlenecks. | Publish timings, prompt sizes and request counts alongside equivalent saved outcomes. Show where time was saved. |

### Operating rules for later work

**Memory and privacy.** Separate what happened, who witnessed it and who has learned about it. A rumour may change an opinion without becoming a world fact. Keep the Emperor's public fame distinct from the player's identity until the link is established. Remember promises, preferences and boundaries in subsequent scenes through existing records.

**Money and authority.** A payment and its purchased asset succeed together or neither does. Services use their own completion records. Separate independent steps of larger instructions and report completed, waiting, blocked and cancelled work accurately. Use the originating instruction and step for retry protection. Two deliberate purchases with the same wording are different instructions.

**Performance.** Record the runtime version, hardware, fixture, save size and elapsed dates. Warm up, repeat each case and compare medians and slow runs separately for calculation, storage and rendering. Mock latency cannot predict live provider latency. Track prompt length and call counts separately. No numerical speedup is assumed.

**First playable milestone.** From London, set up the Tuesday arrangement with Jax, go away on the 12th and leave a plan on the 29th. Play the month both ways. Reopen each save and ask which evenings were kept and what is planned tonight. The intended answer in both games is the 5th, 19th and 26th kept, the 12th away, and tonight's plan still open. The player should never have to repair the diary by hand.
