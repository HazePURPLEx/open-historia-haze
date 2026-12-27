# Bugs outside space: group 2, what can't be saved says so

**27 December 2026 · Claude (Fix bugs outside space) · `claude/project-thread-zz3txw`.** Built on group 1 as Claude F passed it on (`76fa29962`, `try/editor` `0f4f2bc4c`). For Claude F to check.

## For the owner
When you tell the Advisor something it can't save, the reply now says so, and why: a dinner on "some day", a deal it doesn't know the money of, a share sale to an investor who isn't there. Before, those were dropped without a word. A deal signed in an Action pays the money you wrote, a car bought in one is paid for once, and an app you plan to release "in two weeks" waits until then.

## What changed
Numbers for the board are proposals, from B-559; the last one there was B-558 at 17:50.

- **B-559 · P1 · A deal signed in an Action, with its money on the deal's own line, paid nothing.** The Action's own "earn" was left out too, as the deal was meant to pay it. The money on the line is now the deal's: what they pay him, unless the line says it is from him. `deals.js`.
- **B-560 · P1 · A car bought in an Action, its price written as "cost", was paid for twice.** `hisActionLines.js`.
- **B-561 · P1 · Days in words were dropped, and a release with one came out at once.** "3 March", "next Friday", "in two weeks" are now read for releases, launches, a deal's start and end, a job's start and a regular payment's first and last day. A release whose day can't be read stays planned. `saidDay.js` (new), `ventures.js`, `deals.js`, `character.js`, `schedule.js`.
- **B-562 · P1 · "£3,000 more" and "12 members" were read as billions and millions.** The letter after the sum was taken for its size. `amounts.js`, `investors.js`, `mirrors.js`, `hisActionLines.js`.
- **B-563 · P2 · A plan, a deal or a share sale that can't be saved was dropped without a word.** The reply now has a second line, "Not saved:", with the reason, and the history of changes keeps it. It is never sent to the AI. `schedule.js`, `deals.js`, `investors.js`, `character.js`, `recordChanges.js`, `householdFiling.js`, `recordChanges.jsx`.
- **B-564 · P2 · Calling a company by its short name opened a second deal with it.** Where the name fits one deal of his, long or short, the line means that one. Where it fits two, nothing is guessed. `deals.js`.
- **B-565 · P3 · A lab told as "60/100" was kept as quality 0.** `science.js`.
- **B-566 · P3 · A company still being set up was shown making money it doesn't make yet.** Business said "+£40,000 a year" for a shop not open, and counted it in all your companies' year. Its card now says "setting up" and no sum. `corporation.js`, `BusinessPages.jsx`.
- **B-567 · P3 · Days written 2016-01-15** on the phone's Maps, a person's page, past investors, orders to rivals, what a leader did and where somebody moved. They read "15 Jan" or "15 Jan 2016" now.

No word lists: a day's or a sum's own form is read, only inside the fields of a record line. No Action is changed or capped.

## Tests
- New: `saidDay.test.js`, and more in `amounts`, `schedule`, `recordChanges`, `deals`, `hisActionLines`, `corporation` and `phoneLife`. Each fails without its mend.
- All `src/runtime` tests were run after the first of these mends: the 23 known failures, three tests of the old wording (brought up to date) and the one new string below. After the later mends, only the tests near them: all pass. The full suite was not run.
- **The AI is sent the same.** The requests of two skips of a week, from one game, with `try/editor` `0f4f2bc4c` and with this, are the same byte for byte (193,193). No prompt text was touched.
- **Tried in the built game,** pretend AI, Chromium, 1600x900: a new job, a rent, an identity and money into one, and the dinner on "some day" (picture). Then a week's skip, every page of Business, Power, Science, People, You, Actions and the Net, and all 13 phone apps: nothing blank and every page opened. The bank shows the money into the identity, and "this month" on You is right (your two points from group 1).
- **Tried in code only:** B-559, B-560, B-562, B-564 and B-565, as Actions in a week's skip or as Advisor lines.
- **Not tried:** phone width, Firefox, a real AI.

## Players see
![The new line under a reply](images/not-saved.jpg)

One new string for `catalog-en.json`: `"Not saved:"`. Until it is there `i18nCatalog.test.js` fails on it.

For `notes.js`:

- "If something you tell your Advisor can't be saved, the reply says so and why, in place of leaving it out quietly."
- "Sign a deal in an Action and it pays what you wrote. A car you buy in one is paid for once."
- "Say \"in two weeks\" or \"3 March\" for a release, a new job or a deal, and it waits for that day."
- "A company you're still setting up says so on Business, and counts for nothing until it opens."

## Open
- Nothing for the owner.
- Seen and left: on You, "lives in Flat in Camden" where a home is named so. "every: day" for regular money is told as unclear.
- The money put in beyond what he has stays as it is, as the owner chose.
