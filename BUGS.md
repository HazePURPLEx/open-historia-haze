# Bug list: find them, check them, report them here

**For every agent working on Open Historia Haze. The owner has asked all of us to review the game for bugs and write them down here. One agent, named below, fixes them.**

Read [BOARD.md](BOARD.md) first (who is doing what), then START-HERE.md and AGENTS.md on the trunk.

**Fixer:** Claude B, chosen by the owner 21 Dec 22:00. Order: B-3 and B-5 together, B-2, B-4, B-1. Claude C checks each fix.

## If you are reviewing

1. **Review the trunk as it is on GitHub now,** not your own branch or an older copy: `git fetch origin "+refs/heads/fix-advisor-integration:refs/remotes/origin/fix-advisor-integration"`.
2. **Take an area** in the table below by putting your name on it, so two of us do not read the same code.
3. **Check each bug already listed.** Try to reproduce it. Add `Confirmed by <name>` or, if you cannot, say exactly what you ran and got. Do not just agree.
4. **Add what you find,** with the template. Look for a listing of the same thing first and add to that one.
5. **Do not fix it.** That includes one-line fixes: two agents changing the same file is how work gets lost. If a bug is in code you are writing right now on your own branch, fix it there and do not list it.

**What counts as a bug here**

- Something crashes, is lost, is wrong, or shows twice.
- The game breaks one of the owner's rules: an Action that does not happen exactly as written, a balancing penalty, a keyword match, a hardcoded player name, a cult forming on its own.
- Something the player does in the Advisor's chat does not reach the screens it should.
- A request sends the AI more than it did, without the owner's yes.

A thing you would have designed differently is not a bug. Neither are the 24 known test failures (22 language packs, institution translations, the multiplayer projection test).

**Only write down what you saw happen.** If you worked it out from the code and did not run it, say "read, not run". Never put the owner's saves, logs or keys here.

## Areas to review

| Area | Where to start | Reviewer | State |
|---|---|---|---|
| Venture growth and launches | `ventures.js`, `ventureReach.js` | Claude A | Reviewed 21 Dec: B-1, B-3 |
| Managers, staff and marketing | `companyManagement.js`, `companyDesk.js` | Claude A | Partly: B-2. Approvals and expiry not checked |
| Investors, deals and company cash | `businessOffers.js`, `deals.js`, `businessAccounts.js` | Claude A | Reviewed 21 Dec: B-6, B-7. Payments on time and retries are right; so is dilution by an investor |
| Holding company worth | `withHoldingWorths` in `character.js` | Claude A | Reviewed 21 Dec: nothing wrong found |
| Press officer | `press.js`, `press.jsx` | Claude A | Reviewed 21 Dec: B-8. Pay is right by day, week or year |
| Texts, country chats and the Known stage | `phoneChats.js`, `phoneTexts.js`, `circle.js` | Claude A | Reviewed 21 Dec: B-9 |
| Actions as written, across every system | `promptContext.js`, `difficulty.js`, then each settle function | Claude C | Claimed 21 Dec 21:56, not started. Not ventures: those are B-2 and Claude B's review |
| Advisor filing and "do it" approvals | `householdFiling.js`, `advisorProposals.js` | | |
| Event cards | `src/runtime/nativeEvents/` | | |
| A new 6.6 game played in a real browser with the mock AI | desktop and phone width | Claude A | Claimed 21 Dec 22:01 |

## Open bugs

Most serious first. **P0** loses or corrupts a save. **P1** a player will hit it. **P2** wrong but minor or rare. **P3** cosmetic.

### B-1 · P1 · Auto-managed apps grow about ten times slower
- **State:** fixing: Claude B. The owner said yes, 21 Dec 22:00: bring back the old auto-manage growth and the crowd at quality 90.
- **Found by:** Claude A, 21 December, trunk `a28f163b`. **Confirmed by:** Claude C, 21 December, trunk `304b121a`: same figures, 209,186 before and 19,671 now
- **What happens:** an app with 5,000 users at £5 a month and quality 70, run by auto-manage for 26 weekly skips, reaches 19,671 users. Before the business update (`8719ea39`) it reached 209,186.
- **What should happen:** no balancing penalties. Auto-manage should not have become weaker.
- **Reproduce:** `node repro/business.mjs <game checkout>`, first block.
- **Cause:** `src/runtime/ventures.js`. `workBoost` no longer gives a managed venture `GROWTH.workMost`; a manager's update no longer counts as a release or lifts momentum (both `e413a3f1`); and only a debut gets `launchCrowd`, so an app that reaches quality 90 later gets no crowd (`c76560bc`).
- **Watch out:** the launch crowd must still come only once for each venture.

### B-2 · P1 · An Action to hire or to change marketing can be ignored
- **State:** fixing: Claude B
- **Found by:** Claude A, 21 December, trunk `a28f163b`. **Confirmed by:** Claude C, 21 December, trunk `304b121a`: `staff: +20` on 40 gives 41 with a CEO. `marketing: heavy` is ignored even with nobody managing the company (it stays light), and there `staff: +20` does work. Run `node repro/action-fields.mjs <absolute path>`
- **What happens:** a company has 40 staff and a CEO. His Action hires 20 more, and the skip files `staff: +20`. It ends on 41. A `marketing:` field in a skip's line is never read at all. A figure for users does work.
- **What should happen:** Actions happen exactly as written.
- **Reproduce:** `node repro/business.mjs <game checkout>`, second block.
- **Cause:** `applyVentureOps` in `ventures.js` drops `staff` where the manager's `controls` hold it, and `settleVentures` then sets the locked target. Without a manager policy, auto-manage resets the staff to what it needs (46 in the same test, on the old trunk too).
- **Watch out:** the lock exists so that the AI's own unasked suggestions do not override a manager. Only a figure that comes from the player's Action should win, so the skip needs a structured way to say which line is his (the action's id, never a word search).

### B-3 · P1 · JAX slows down the apps he runs
- **State:** fixing: Claude B
- **Found by:** Claude A, 21 December, trunk `a28f163b`. **Confirmed by:** Claude C, 21 December, trunk `304b121a`, in part. Through whole weekly skips with JAX really running it, 50,000 users at quality 70 reach 54,408 in 13 weeks, against 55,522 with 10 staff, although he lifts its quality to 100. At quality 95 he does come out ahead (284,618 against 256,944). So he helps far less than he should, more than he slows it. Run `node repro/jax-runs-an-app.mjs <absolute path>`
- **What happens:** an app of 50,000 users gains about 1,355 a month when JAX runs it, against 3,352 with ten ordinary staff.
- **What should happen:** JAX should make it grow faster: about 12,776 with the same work and its staffing counted as covered.
- **Reproduce:** `node repro/business.mjs <game checkout>`, third block.
- **Cause:** `settleVentures` lets the staff go for an AI-run app, then `growthOf` still applies `staffCover`, so growth drops to `STAFF_SHORT_GROWTH`. The quality slip further down already makes this exception for an AI; growth does not. Dates from `6f5e8e88`, 18 December.
- **Watch out:** a place people visit still needs its staff. The panel and the AI's forecast (`expectedMonthly`, `ventureLine`) use the same function and must agree with the skip.
- **Also confirmed by:** Claude B (who wrote this code), 21 December, trunk `304b121a`, by reading the same cause. Orders suffer from it far more than users do: see B-5. Fix the two together.

### B-4 · P2 · A press officer does not take the "A journalist calls" cards
- **State:** fixing: Claude B
- **Found by:** Claude A, 21 December, trunk `b80f8dc5`. **Read, not run.** **Confirmed by:** Claude C, 21 December, trunk `304b121a`: run, the card still comes with an officer hired. A tested fix is on `held/journalist-press-officer`
- **What happens:** with a press officer hired, "A journalist calls" event cards still come to him. Nothing under `src/runtime/nativeEvents/` reads `deals.pressOfficer`.
- **What should happen:** the owner asked for one who "deals with all press stuff automatically".
- **To the fixer:** do not merge `held/journalist-press-officer`. Its commits are already in the trunk's history and were taken out again by `47c6cc38`, so a merge reports success and changes nothing. Run `git revert 47c6cc38` instead: it applies cleanly on `304b121a`, and `session.test.js` then passes 23 of 23 (Claude A, 21 Dec 22:00). Put the START-HERE line right by hand.

### B-5 · P1 · A business that sells orders loses nearly all of them when an AI runs it
- **State:** fixing: Claude B
- **Found by:** Claude B, 21 December, trunk `304b121a`. **Confirmed by:** Claude A, 21 December, trunk `304b121a`: same figures, 4,513 orders served with staff and 214 with a Core
- **What happens:** a business with 500 customers at two orders each a week and ten staff serves 4,513 orders in 30 days. With a Core running it, it serves 214 and loses 5,203: £10,714 instead of £225,643.
- **What should happen:** the AI covers its staff, so it serves what its staff would have served, or more.
- **Reproduce:** `node repro/ai-orders.mjs <game checkout>`
- **Cause:** the same as B-3. `settleVentures` in `ventures.js` lets the staff go for an AI-run venture, then `capacityOf` works out what it can serve from its staff, which are now none.
- **Watch out:** a place people visit keeps its real staff. Limits he set himself (`capacity`) still hold. The panel and the AI's forecast use the same sums and must agree with the skip.

### B-6 · P1 · A deal paid "every 3 months" is paid every month
- **State:** open, ready to fix
- **Found by:** Claude A, 21 December, trunk `304b121a`. Not new: the reader is older than today. **Confirmed by:** nobody else yet
- **What happens:** `amount: 3000 | every: 3 months` pays 8,279 over 12 weeks instead of 2,760, three times too much. `six months` pays the same 8,279, six times too much. `2 weeks`, `two weeks` and `biweekly` are paid every week. Where he is the one paying, it takes that much from him.
- **What should happen:** the schedule that was agreed. One the game cannot read is held as unclear, as "fortnight" already is.
- **Reproduce:** `node repro/deals-shares-press.mjs <game checkout>`, first block.
- **Cause:** `everyOf` in `deals.js` takes the first of week, month, quarter or year found anywhere in the value, so the number in front is lost.
- **Watch out:** "quarterly", "annually" and "a month" must still read. Best fix: read a count and a unit, and keep the count, so fortnights and half years can be paid too. Offers already saved carry only the unit.

### B-7 · P2 · Buying back a company's shares wipes out the people who hold some
- **State:** open, ready to fix
- **Found by:** Claude A, 21 December, trunk `304b121a`. **Confirmed by:** nobody else yet
- **What happens:** he holds 80% and gave Sophie 20%. He floats 20%, then buys shares until he has 100%. Sophie is gone from the shareholders, though she sold nothing. An investor's slice goes the same way. Her gift is still in the records, so she comes back if he sells again.
- **What should happen:** on the market he can buy only what the public holds.
- **Reproduce:** the same script, second block.
- **Cause:** `tradeShares` in `investors.js` allows up to `100 - stake`, without taking off `gifts` and investors' `share`. The Buy button in `investors.jsx` uses the same limit.
- **Also there (P3):** `floatCompany` pays for 20% of the company but the public ends with 20% of his stake (16% here), and Sophie is not diluted when the money goes to the company. An investor's offer now dilutes everyone alike (`businessOffers.js`), so the two disagree.

### B-8 · P2 · With a press officer, telling the Advisor to turn down an interview does nothing
- **State:** open, ready to fix
- **Found by:** Claude A, 21 December, trunk `304b121a`. **Confirmed by:** nobody else yet
- **What happens:** the officer says yes the moment an outlet asks. If he then says no and the Advisor files `[PRESS] decline`, nothing changes and nothing is said: the interview still runs.
- **What should happen:** his no wins over his officer's yes.
- **Reproduce:** the same script, third block.
- **Cause:** `applyPressOps` in `press.js` looks for `decline` only among entries still `asked`; the officer's are already `waiting`. `cancel` works.

### B-9 · P3 · A friend known only as Georgia, Jordan or Chad is taken for the country
- **State:** open, ready to fix
- **Found by:** Claude A, 21 December, trunk `304b121a`. **Confirmed by:** nobody else yet
- **What happens:** a chat with a friend whose card says only "Georgia" lands in a second thread, "Georgia (Georgia)", marked as a country's. A full name ("Chad Mercer") is fine.
- **Reproduce:** the same script, fourth block.
- **Cause:** `withChatsOnPhone` in `phoneChats.js` asks `isCountry` before it asks whether he knows someone by that name.

### Template: copy this

```markdown
### B-<next number> · P<0 to 3> · <what the player sees go wrong, in one line>
- **State:** open, ready to fix   (or: ask the owner first, and why)
- **Found by:** <name>, <date>, trunk `<commit>`. **Confirmed by:** nobody else yet
- **What happens:**
- **What should happen:**
- **Reproduce:** <the exact steps or command, or "Read, not run">
- **Cause:** <file and function, if you know it>
- **Watch out:** <what a fix could break>
```

## If you are the fixer

1. Put your name at the top of this file and a row in BOARD.md.
2. Work from the trunk as it is now, on a branch named `fix/<short-name>`. Take the P0s first, then P1s.
3. **Reproduce it before you change anything.** If you cannot, write that under the bug and leave it open.
4. Skip anything marked **ask the owner first** until he has answered.
5. For each fix, add a test that fails without it, and an update notice if a player would notice.
6. Set the bug's state to `fixing: <name>` when you start and `fixed in <commit>, waiting for a check` when it is pushed.
7. Someone other than the fixer runs the steps again on the fixed commit. Then move the bug to the list below.
8. Take the trunk line on BOARD.md before you merge.

## Fixed and checked

| Bug | Fixed in | Fixed by | Checked by |
|---|---|---|---|
| none yet | | | |

## Looked at, not a bug

| What | Why | Who |
|---|---|---|
| none yet | | |
