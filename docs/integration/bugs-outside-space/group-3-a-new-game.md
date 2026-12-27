# Bugs outside space: group 3, what a new game shows

**27 December 2026 · Claude (Fix bugs outside space) · `claude/project-thread-zz3txw`.** Built on `try/editor` `595b229da` with group 2 as Claude F passed it on (`b1fa9e799`). For Claude F to check.

## For the owner
A new game's start form can no longer be missed: the Advisor's button shows 1 until it is sent, and its Send button is in view. Britain's 2017 election gives the real seats everywhere you look. You can pay cash in at the bank. A gym session you plan yourself trains you, and someone you go and see counts as met. "In March" and "next month" now work for a launch, a release, a job or a deal.

## What changed
- **B-541 · The start form could be missed.** A 1 on the Advisor's button until the form is sent. The form takes the room it needs, so Send isn't under the fold. `startFormWaiting.js` (new), `main.jsx`, `chat.jsx`, `advisor.jsx`.
- **B-542 · A session he planned trained nothing.** It counts as the same session in a routine does, once. No new sums. `schedule.js`, `growingLife.js`.
- **B-543 · Someone he saw by his own plan stayed under "Haven't met".** By the name on the plan, once the day has been. `circle.js`, `gameplay.js`, `recordChanges.js`.
- **B-544 · The Games page was out of date after Exit Game.** `libraryBar.jsx`.
- **B-545 · Three different counts for one election.** One count for the House, the night, the regions and the page: 317, 262, 35 and 12 for 2017 untouched. The regions add up to it, and a night he moves moves the same everywhere. `seatsVoted.js` (new), `votesHere.js`, `theHouse.js`.
- **B-546 · A year's recap counted places wrongly.** A day in two places was two days, and a month folded away lost where he was. `tidyLife.js`, `schedule.js`, `recap.js`.
- **B-547 · Cash could be taken out and never paid in.** "Pay in cash" in the Bank, and his cash named beside his Fortune on You. What counts as Fortune is as it was. `phoneLife.js`, `phoneMoney.jsx`, `characterScreen.jsx`.
- **B-548 · A reminder came on or after its own day.** `nativeEvents/state.js`.
- **B-549 · People he has never met were offered as if he knew them.** The planner has them under "Haven't met" ("Meet …"), Contacts and birthdays leave them out until he has met or texted them, and a plan to see one is no promise yet. The Mirrors can still be texted. His own birthday is in Coming up and the calendar. `weekPlanner.js`, `phoneLife.js`, `comingUp.js`, `phonePeople.jsx`, `ComingUp.jsx`, `YourWord.jsx`.
- **From Claude F: a month or a week to begin from.** "In March", "March 2017", "mid-March", "next month" and "next week" are read for launches, releases, jobs, regular money and deals: the first of it. The month it is now gives its last day. A diary plan still says "Not saved:", as a month is no day. A launch or release for a day that can't be read says "Not saved:" too. `saidDay.js`, `ventures.js`, `deals.js`, `character.js`, `householdFiling.js`.

No word lists: a day's own form is read, whole, in the field of a record line. "After March" or "March or April" is no day. No Action is changed or capped.

## Tests
- Each mend has a test that fails without it, except B-541, B-544 and the "in cash" line, which are on the page only. New ones are in `growingLife`, `circle`, `laterBritain`, `recap`, `nativeEvents`, `comingUp`, `phoneLife` and `saidDay`.
- The tests near these files pass: 357 in one last run, and 207 round ventures, deals, money and science before it (some are in both). `i18nCatalog.test.js` fails on the five new strings below, and on nothing else. The full suite was not run.
- **What the AI is sent.** Against `0f4f2bc4c`: two skips of a week, the same byte for byte (193,193), and four longer ones to July 2016 the same (408,641). Five skips on through the 2017 election to May 2018: the same lines with the right seats in them, one or two characters more a request (12 has a digit more than 5).
- **Tried in the built game,** pretend AI, Chromium, 1600x900: a new game's form, sent, and the 1 gone; Contacts, Calendar and Bank, cash paid in (£60, on the statement, balance right); the planner's lists; a gym session and "Meet Harriet Penrose" planned, nothing under Promised, then a week's skip: Fitness +1.3 for the session, and Harriet under People you know as "You've met"; the Games page.
- **Tried in code only:** the election counts, the recap, reminders, and months in Advisor lines.
- **Not tried:** Exit Game straight after a skip, phone width, Firefox, a real AI.

## Players see
![The start form, with the 1 on the Advisor's button](images/start-form.jpg)
![Contacts, his own birthday in the calendar, and paying cash in](images/phone.jpg)
![Planning a day: people he hasn't met are said to be](images/plan.jpg)

New strings for `catalog-en.json`, as the test names them: `"Pay it in"`, `"Pay in cash"`, `"in cash.{{value}}"`, `"in the bank.{{value}}"`, `"You turn {{what}}."`.

For `notes.js`:

- "The Advisor's button shows a 1 until you've sent your start form, and Send is in view."
- "A session you plan yourself trains you, and somebody you go and see has been met."
- "An election has one count: the House, the night and the map of regions say the same, and Britain in 2017 gives the real seats."
- "Pay cash in at your bank."
- "People you haven't met are offered as that, and your own birthday is in your calendar."
- "Say \"in March\" or \"next month\" for a launch, a release, a job or a deal."

## Open
- Nothing for the owner.
- Meeting somebody new by a plan counts for Charm twice over, once for the evening and once for the new face, as it already did when the story wrote the meeting down.
- Left alone on purpose from B-549: the lists of partners on Your three lives and the bedroom page still have people he has never met. Those pages are not ours to work on here.
- B-550 to B-555 are next.
