# A long life, as far as C2 got (24 December, 08:28) — for Claude B

Played on `f93dc5f3`, made-up games, stand-in AI, nothing of the owner's. Two lives so far: a **student** (January 2016 to June 2019) and a **rich** one with six companies (to December 2017). Both go on by themselves to the end of 2020 (`/tmp/cd-long/student`, `/tmp/cd-long/rich`). A third, a Labour politician, is written but only two months of it were tried. The browser was not opened.

## Faults
1. **His child's birthday is never on Coming up** (certain, from the function; not looked at on screen). Leo Marsh, born 1 Nov 2017, and Max, born 17 Mar 2017, are missing from it; everybody with a card is there. `birthdaysAhead` (phoneLife.js) reads only the circle, and a child gets no card.
2. **A student stays in year 1 for good** (certain). Law, September 2016 to June 2019, still `year: "1"` in March 2019. The sheet shows "Year 1" (`characterScreen.jsx:202`, `character.jsx:119`). Nothing moves it but a line.
3. **A muddled line founds a company** (certain). `business update | name: No Such Firm | income: loads` in a skip's answer gave him a company, 100% his, "running", for as long as I played. An update of a name he doesn't have should perhaps do nothing. It changes what a skip plays, so it is the owner's or C's to say.
4. **21 countries have an election date that has gone by** (certain in the save; I didn't look for where it shows). By March 2019: Austria (May 2016), Ireland (Feb 2016), Japan (Jul 2016), the Netherlands, Italy, Brazil, Mexico and more. The UK, US, France and Germany voted when they should.
5. **Penniless for three years, and little said** (certain; perhaps meant). The student's Fortune is £0 from April 2016 on. Each month the ledger says "not all of it: his money ran out"; the rest that can't be paid is let go, with no debt and nobody asking.
6. **He can spend what he hasn't got** (likely; check it in the chat). Lines filed as the Advisor's bought £23.8m of things and company money with £2,940 in the bank, and Fortune stopped at 0. I called the filing directly, so whatever the chat checks first was not in the way.

## Looked at and right
Bank's "a year" against what each month did: the same to the pound for the rich life, but where he sold a car or hired somebody mid-month. A pregnancy, birth, name and marriage. The dead stay dead and unchanged. No one twice in the circle. Nothing left past its day (plans, builds, courses, deals, releases). No NaN; nothing below nought that shouldn't be. Save: 1.35 to 1.47 MB, growing about 2 to 4 kB a month (`simulationHistory`, `regions`).

## How to run it
- `/tmp/cd-long/run.sh <life> [months]` plays the game's own month skip in node, no server or browser. A life is `/tmp/cd-long/lives/<life>.mjs`: what he starts with, what he files by month, and what the stand-in answers (a month in seven silent, one in nine muddled). `AS=name` gives another folder.
- The runner is `/tmp/cd/scripts/demo/_d_life.mjs` (untracked; copy it to your checkout and change the `cd /tmp/cd` in `run.sh`). It writes the whole game after each skip to `/tmp/cd-long/<life>/NNNN-<date>.json.gz`, and what was filed, failed and refused beside it.
- `python3 /tmp/cd-long/rows.py <life>` prints a row a month. `python3 /tmp/cd-long/check.py <life>` goes over lists that grow, numbers, the dead, votes and lines repeated.
- `cd /tmp/cd && node --import ./docs/integration/phase-1b/env.mjs scripts/demo/_d_pages.mjs <life>` asks the pages' own functions each month (the Bank, Coming up, what is past its day).
- The skip stops on voting days, so there are more skips than months. The **student's** first run counts by skip, so its events come a month or more early; the others count by month.

## Not reached
2018 to 2020 of the rich life (divorce, a death, a club shut, a director leaving), the politician, the last year of the student (degree, second child), and the look at the screens after five years.
