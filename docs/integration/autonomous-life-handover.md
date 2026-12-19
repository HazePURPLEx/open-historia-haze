# Living World · autonomous life

Astra Medium 2 on `rework-autonomous-life`. Based on `cb6e0ae265062fa0ba4e2ede791fcabf39894816`. Last gameplay commit `5afdc3d4847395a77f451eb20e7ba3cca1594742`. The following commit adds the demo and this handover. No shared branch or scenario archive was changed.

## Try it

From the repository root with dependencies installed, run a disposable offline simulation.

```powershell
node scripts/demo/autonomousLife.mjs join
node scripts/demo/autonomousLife.mjs pass
node scripts/demo/autonomousLife.mjs unrecruited
node scripts/demo/autonomousLife.mjs benchmark
```

This reads scenario.json directly from the Roboticist 5.4.1 archive. It supplies a birth date like setup, synthetic contacts, an existing plant and a simulated market. It executes a real family-evening command, issues a private assignment through the path writer and calls the domain settlement functions. It doesn't run an AI timeline or use existing saves. In the recruited fixture the following happened.

| Date in January 2016 | Result |
| --- | --- |
| 2 | Seraphina posted protection at the held Assembly plant. A partner suggested a planning afternoon. |
| 8 | Sophie held her open day. Valeria prepared a private shortlist. |
| 9 | Joining the planning lunch counted as time together. Passing booked nothing. Neither choice bought travel. |
| 11 | A trusted contact checked Servo Holdings at £40.62 a share. The phone notification did not contain the quote. |
| 18 | Sophie hosted 60 guests and raised £15,000 for charity. Valeria reviewed Ashlar plc at £31.01 per share. |
| 31 | Thirty family evenings kept. The unrelated observer had no network report. |

The same six-month business fixture reached three sites and 18 staff with £151,984.80 in the company account. CEO speed and authority are tested separately in `expansionTeam.test.js`. The six-month fixture uses the existing café simulation.

## In the game

- In **Household → Personal life**, select a close friend and record an ambition under **What you know about them**. They can prepare a shortlist independently. Attending brings review forward by seven days. Passing leaves them free to continue without sending another request. A partner who likes travel can suggest planning a weekend, and a close relative who likes family meals can propose lunch. Answer before the day passes. The planner decides attendance.
- Recruited Mirrors need an active card, recognition and a return date that has arrived. A humanitarian Paragon can follow the open day with a benefit. Sponsorship and attending the first event extend the audience. The proceeds belong to the cause. The event does not credit the player. An Architect needs an existing market with eligible, profitable, growing issuers. The review uses dated quotes and shares held. Its 30% premium is an indicative cost. Buying remains a separate action in Ventures.
- A returned Warlord can cover a held facility. A named site manager must independently qualify as an agent and have a security remit. Losing control or the remit recalls protection. Choose **Recall protection** under the contact's **Private reports** to stand down. That facility's automatic order stays withdrawn. Manual orders remain available.
- Give a trusted Circle contact an access assignment targeting an exact listed name or ticker. After access they can provide a dated quote and debt assessment. A busy contact waits. The report is under **Private reports**. The contact notification omits target and price. A chapter service order lets officers rotate eligible adult members and prioritise relevant skills. A specialist improves progress and leading earns devotion. Only existing members serve.
- In the robotics company operations, appoint a CEO, delegate with a sufficient limit and reserve, and establish demand exceeding capacity. A signed delegated expansion has one review after four days. CEO rating can save up to four days, a COO another two and an assigned, working production specialist AI one more. Manual projects retain their own dates. If money is tight at an early installation, the original date remains available. Only actual commissioning pays and adds capacity.

## Integration boundaries

1. Keep one settlement path. Existing gameplay calls commitments, schedule, business settlement, cults and Mirrors. `settleCults` schedules protection before `advancePaths`. That writer resolves commands, service and network reports. `settleMirrors` calls Home and Personal Life. Enterprise settlement owns installation, payroll, costs and capacity. Never repeat these effects from generated event text.
2. Use existing projects, orders, access records, command posts, messages and firm expansion records. New optional fields include Mirror nextActivity, channel watch and reviewed, order intel, chapter history lead, and expansion holder, review and originalDate. Old saves need no synthetic appointments. Existing projects retain keys. A completed old open day is not retroactively replayed.
3. Keep private projections out of public events. The private report selector requires matching agent identity. Network reports remain scoped through briefFor. Joining an acquisition review writes a generic appointment title. Preserve the Personal life world selector for paths and the journalled recall action. Keep the notice, theme history and nine catalogue additions when combining updates.
4. Existing Advisor path parsing recognises Mirror names. Contact and officer tests use the native order writer. Coordinate natural-language support for Circle and member IDs with the Advisor worker. No extra Advisor router was added. Keep proposals separate from bookings and confirmed attendance.
5. Whole-turn rollback still belongs to Integration. Changes tracks contact heat separately from full phone content. Verify the combined save snapshot restores private messages, private reports, paths, the planner and enterprise balances on rollback. The integrated browser, parked-turn and campaign-switch tests remain with Integration.

## Evidence

315 checks passed serially on the gameplay revision. This is a focused suite in a targeted checkout. It includes the ZIP, mock scene QA, relationship, paths, enterprise, company, schedule, Changes, notice, gradients and English catalogue tests. No paid calls or provider latency. Bash reproduction follows.

```bash
OH_TEST_SCENARIO_JSON="$PWD/scenario.json" node --test --test-concurrency=1 src/runtime/{affairs,autonomousLife,commitments,companyDesk,continuityLive,delegateInitiative,enterprise,expansionTeam,homeLife,household,i18nCatalog,mirrorInitiative,mirrors,pathOrders,personalLife,privateContinuity,recordChanges,relationshipDecisions,relationshipFollowUp,relationshipUpdate,roboticistIntegration,scene,sceneContinuity,sceneDrive.play,sceneDrive,sceneHer,sceneLedger,schedule,threeForms}.test.js src/Game/GameUI/updates/updateNotices.test.js src/noGradients.test.js tests/intimacy-qa/scene.test.js
```

The demo compares project results, private reports, posts and family evenings across one 30-day step, daily steps and interruption after day three with JSON reload. Additional tests compare Circle deeds and check a second quiet year, duplicate prevention, muted phones and withdrawal. Baseline generated one deed per invocation. The new schedule checks elapsed weeks and exhausts authored events. It batches writes to each card.

| Quiet fixture | Baseline median | Branch median | Save growth before → after | Mirror prompt characters before → after |
| --- | --- | --- | --- | --- |
| 30 days | 12.90 ms | 11.79 ms | 415 → 1,243 bytes | 1,240 → 1,430 |
| 365 days | 12.61 ms | 10.55 ms | 372 → 3,510 bytes | 1,197 → 1,440 |

One warmup and five measured runs on a variable-load host. Baseline used the pinned original runtime modules and the same demo. Measurements cover the demo's settlement calls and the Mirror block only. More authored activity is retained in a single year than before. They do not predict full application performance.

Chromium rendered the real Personal life and notice components inside a test shell, with a synthetic facility and reduced motion. Both widths fit, and clicking recall showed withdrawn. [Phone](../screenshots/autonomous-life/report375.png) · [Desktop](../screenshots/autonomous-life/report1100.png) · [Notice](../screenshots/autonomous-life/notice.png). A full Vite build and end-to-end server playthrough have not been run on this worker branch.

## Gameplay checkpoints

- `5b80e8b59a01455611389b478a4dcd630603434a` — ambitions and invitations
- `f5d67157dbd39f9521a373bc0b7b76e03fa36979` — Mirrors, fundraiser, market and security
- `608afa0d3223969444a651f4ba5888ecc57e768d` — delegated expansion review
- `f7b37b62003fac65daf37d903de563c93a5d8aa8` — private intelligence and chapter duties
- `3656e793dfc4cf1f41d825e85c5c58cc3cb8fcf2` — player controls, notice, catalogue and screenshots
- `2b29efc5cf94029a62e8e09de913baf9adbcc336` — weekly activity
- `5afdc3d4847395a77f451eb20e7ba3cca1594742` — identity, availability, privacy and batching
