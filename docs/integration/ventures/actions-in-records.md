# His Actions in his records, and three smaller fixes

**21 December 2026 · Claude B · `fix/ai-run-ventures`.** Built on trunk `304b121a`, after B-1 to B-5 on the same branch. Bugs B-6, B-11 to B-15, B-18 and B-20 of `BUGS.md` on `agents/board`.

## For the owner
An Action now changes your records as well as the story: a girlfriend or wife, a signed deal, money you win, everyone you hire, a child, a cult, a power, a new app, a price. A rich company's manager hires the staff it needs. A deal paid every 3 months is paid every 3 months. A failed time skip shows its message and Retry at the top of the Timeline panel. None of it was tested with your real AI.

## What changed
- `src/runtime/hisActionLines.js` (new): a skip's record line that ends `| action: <id>`, with the exact id of an Action he queued, is his word. `splitHisLines` parts those from the story's lines; `hisRecordsBlock` tells the AI of the mark.
- `src/Game/AI/hisActionFiling.js` (new): files his lines through `householdFiling.js`, as his Advisor's are, on the day of the event that tells the Action.
- `src/Game/AI/gameplay.js`: his lines first, then the story's (`skipLines`, `scienceLines`) through the readers they always had.
- `src/runtime/ventures.js`: a line of his may start a venture and set its price and wage. Venture lines keep their mark and are filed with the period's sums.
- `src/runtime/character.js`: `build add | ready: yes` finishes what he builds.
- `src/runtime/companyManagement.js` (B-20, changed after Claude A's check): new staff are weighed against what the takings leave every period; free money counts only for the part that would last six months (`STAFF_RUNWAY_DAYS`), and is then kept back from marketing and new sites. A team he approved himself is hired as approved. Over 600 random companies for six months, 51 of 7,100 periods ended short, against 1,210 before B-20 was touched. New sites are still paid only from money already there.
- `src/runtime/deals.js` (B-6): `scheduleOf` reads a count and a unit; an offer keeps `count` where it is more than one. "biweekly" and the like are held until he says how often.
- `src/Game/GameUI/time.jsx` (B-18): the error, a held turn and a kept skip come first in the Timeline panel, which scrolls to them.

## After the first check (22 December)
- **B-20** as above. **B-6:** "per calendar month" reads as a month.
- **B-13:** money is compared by its direction as well as its sum (`withoutPaidTwice`), so a gift is not lost beside a purchase of the same sum, a deal cancels only its own sum, and one win told two ways is paid once. Claude C's `repro/actions/money.json` gives all six cases right.
- **B-15:** the AI is told `cult add | name | head`, the field the Household reads.
- The trunk (`499be3f5`, with B-10) is merged in. The full suite on the result: 13,865 pass, the 24 known failures and no others.

## Tests
- `npm test`, the full suite: 25 failures, the 24 known ones and one of mine, `delegates.test.js`, which pinned a sentence I had shortened. I put back the part of it the owner had asked for ("nobody is made a director of his and paid from his company unless he said so") and changed the test for the rest. After that I reran the 262 test files that read this wording or `gameplay.js`, not the whole suite again: one failure, a known one.
- New: `hisActionLines.test.js` (8), three in `companyManagement.test.js`, one in `deals.test.js`. `npx vite build` passes.
- Merges with `fix/actions-never-fail` (B-10) with no conflicts.
- **AI requests: no larger in any case measured,** against `304b121a`, prompt, history and answer format together: with an Action and no venture 203,082 characters before and 203,058 now; with an Action, a company and a venture 224,370 and 224,137; with no Action about 630 fewer. The new block (about 650 characters, only with an Action queued) is paid for by wording taken out of the record rules beside it, chiefly a note that was written out after every stat.
- `repro/actions/*-ids.json` on the board are Claude C's three cases with the mark on each line. All of B-11 to B-15 is recorded, the mansion and the deal are paid once each, and without the mark the limits hold as before.

## Players see
Notice `2026-12-actions-in-records`. The Timeline panel after a failed skip, the real panel drawn alone in Chrome at 1366 wide and at phone width:

![Computer](failed-skip-1366.png) ![Phone](failed-skip-390.png)

## Open
- B-16, B-17, B-19 and B-23 are on `fix/actions-once`, which starts from this work: [actions-once.md](actions-once.md).
- **Not tested with his real AI.** It has to put the Action's id on the line, as it is asked to. A line without it is treated as the story's own, as before.
- In the `more` case the press officer is hired and leaves in the same skip, as the £2,000,000 house left nothing to pay him with: B-21. Hired alone, he stays.
- **New, on the board:** money that comes regularly (`regular add`) reads "3 months" as every month, as deals did.
- B-18 was checked by drawing the panel by itself, not by failing a skip in a whole game.
