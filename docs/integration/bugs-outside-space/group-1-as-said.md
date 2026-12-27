# Bugs outside space: group 1, what he says is what is saved

**27 December 2026 · Claude (Fix bugs outside space) · `claude/project-thread-zz3txw`.** Built on `try/editor` `6e420a337`. For Claude F to check.

## For the owner
Sums and days told to the Advisor are now saved as they were said. A rent "of £1,500 a month" is paid every month, "£1.2 million" is a million and not a pound, a dinner "tomorrow" is put on tomorrow, and a plan that is moved moves. Selling 10% of a company sells 10% and no longer the whole of it. A reply that saves a new job, a rent or an identity says which, not only "Records changed".

## What changed
Numbers for the board are proposals, B-535 to B-540; the next free one was B-535 at 17:20.

- **B-535 · P1 · A regular sum written as a cost was charged once, and the regular one kept at £0.** "regular add | name: Rent | cost: £500" took £500 there and then and nothing ever after. Its cost, price or income is now the amount each time, and the time may be in the sum ("£1,500 a month"). A wage, a company's income, an upkeep or a let said by the month or week is turned into the year the game keeps. `src/runtime/amounts.js` (new), `character.js`, `paySchedule.js`, `household.js`, `press.js`.
- **B-536 · P1 · Millions in deals and ventures were read as single pounds.** An offer of "£1.2 million" was £1.20, an audience of "1.2 million" was 1 person, "£3bn" was £3. `deals.js`, `ventures.js`, `investors.js`, `mirrors.js`.
- **B-537 · P1 · Selling part of a company sold all of it, bank account included.** "business sell | stake: 10 | price" now leaves him the rest. `character.js`.
- **B-538 · P1 · A plan told for "tomorrow" or "Friday" was dropped, and moving a plan did nothing.** The day is worked out from the game's date. An update names the one plan it can mean; where two fit, nothing moves. A time skip's own lines never do this. `schedule.js`.
- **B-539 · P2 · A new job, course, regular payment, cash, identity, outfit, AI, suit or place said only "Records changed"** under the reply and in the history of changes. `recordChanges.js`.
- **B-540 · P2 · Money put into an identity left his Fortune with no line in his bank,** so "this month" on You was too high by that much (£100,000 in the game played). Taken out, the same. `character.js`.

No word lists: a sum's own form and the named days of the week are read, only inside the fields of a record line.

## Tests
- New: `amounts.test.js` (7), and one more each in `schedule`, `recordChanges` and `character`. Each fails without its mend.
- Near tests (money, deals, ventures, household, schedule, press, Advisor, record changes, catalog): 508 pass, 0 fail. All `src/runtime` tests were run after the first mend: the 23 known failures and one string, since mended. The full suite was not run.
- **The AI is sent the same.** The requests of two skips of a week, captured before and after on the same game, are the same byte for byte (193,193). No prompt text was touched. The skip's government block leaves out the new notes of B-539 (tested).
- **Tried in the built game,** on a pretend AI in Chromium: one Advisor reply with the rent, the 10% sold, the £1.2 million deal, the audience of 1.2 million, dinner tomorrow and the debate moved. All six were saved right and shown on Business; Undo put every one back.
- Sixty days played in code four ways (1×60, 4×15): the same to within pennies. The bank's lines add up to the Fortune but for B-540, found by that.
- **Not tried:** B-539 and B-540 on the screen (mended after the build; tests only), phone width, Firefox, a real AI.

## Players see
No picture: no layout changed. For `notes.js` (no new interface strings):

- "Tell your Advisor a sum the way you would say it: £1,500 a month, £1.2 million, £120,000 a year. It's kept as you said it. Some of these were read as a single pound, or charged once and never again."
- "Selling part of a company sells just that part."
- "Say tomorrow, Friday or next Tuesday and the plan goes on that day. Move a plan and it moves."
- "When a reply saves a job, a course, a regular payment or an identity, it tells you which."
- "Money you move to one of your identities shows in your bank, and in your month."

## Open
- **A question of rules, for Claude F or the owner:** moving more than he has into an identity or a company puts the whole sum there while his Fortune only falls to nothing, so money appears from nowhere. Left as it is. The choices: only what he has moves, or it stays as a free hand for him.
- A regular payment "every day" is not understood, and is told as unclear.
