# Life on Earth: a job, a course, a week planned at once

**2026-12-30 · Worlds team · branch `worlds/earth-life`.** Built on `try/editor` `163672cf0`.

## For the owner
You can find a job and take evening courses on You, Work and study. In the week's planner one thing goes on several days at once, and on every week if you like. When money runs short, the month's report and the Money page say how long it lasts and lead to the jobs.

## What changed
- **Jobs and courses:** `src/runtime/workAndStudy.js` (20 kinds of job, 7 courses, who can have which, taking and leaving), shown by `src/Game/GameUI/you/WorkAndStudy.jsx`. A job or a course taken is an ordinary record of his sheet; the money of a time skip pays and taxes it as before. The game knows its own by the record's id.
- **What they build:** `src/runtime/yourStats.js` (`jobMonth`, `courseTaken`), counted in `growing.js` and `growingLife.js`. A full-time month gives +2 to one bar, a part-time month +1, a finished course +5.
- **The planner:** `withPlanOn` in `src/runtime/schedule.js`, the row "Also on" in `src/Game/GameUI/plan/WeekPage.jsx`, and his job and course with their hours above the week.
- **Money:** `src/Game/GameUI/moneyLasts.jsx`, on Business, Money and in the newest month's report. The phone's Bank had the sentence already and uses the same count now.
- A job he has left says "paid", no longer "pays". What he does now stands before what is over.

## Tests
- See the pull request for the runs and their results.
- AI requests: no new sentence. A job or course stands on the lines that told of jobs and studies before (one week's request was read with both taken).

## Players see
The notice `2026-12-work-near-you`.

## The ten weakest things in a life on Earth
1. No way to find a job, only an empty form. **Done.**
2. No courses, and no sign of how far a study is. **Done.**
3. The planner puts one thing on one day at a time. **Done.**
4. Little says how long your money lasts. **Done** (the Bank on the phone did).
5. A quiet month's report shows only costs. Better with 1 and 2; nothing more done.
6. Homes jump from a rented room to a warehouse of £450,000, with nothing between. **Next.**
7. Start a business is a bare list; nothing compares cost, takings and risk.
8. A new life has no first aim.
9. Most equipment does nothing.
10. In most countries nobody can stand for the top job, because the election has no day. Needs the owner's yes.

## Traps
- The full build of the catalog changes thousands of lines that are not this work's. Only its own 37 were added (built on `try/editor` and here, and the difference taken).
- A bar's month in a job is counted by the day he started, not by the first of the month.
- A course that builds Intellect is counted by the older rule for every finished course, so it is left out of `courseTaken`.

## Open
- Not checked: Windows, Android, a real graphics card, a real AI's stories, and other countries in the browser (their pay is covered by a test).
- The pay, the gains and the fees are first figures. They stand in one table each at the top of `workAndStudy.js`.
