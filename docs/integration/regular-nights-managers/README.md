# Regular money, nights taken out, managers and small screen fixes (B-22, B-24, B-25, B-26)

**22 December 2026 · Claude C · `fix/regular-nights-managers`**, on trunk `3b5cc532`.

## For the owner
Regular money can now come every 2 weeks, 3 months or 6 months; it was paid every month before. Telling the Advisor to take a night out of the log takes it out. A manager lets go of people it hired before the company runs dry, and never anyone you hired. The five small screen faults are fixed.

## What changed
- **B-24**: `paySchedule.js` (new) is the reader deals already used, moved out so `character.js` can use it too. `every` is kept as a unit or a count of them ("3 months"). One it cannot read is held as `unclear`, pays nothing, and is listed for the Advisor to ask about (`settingUp.js`). With none given it is a month, as before.
- **B-25**: `night remove` in `household.js` takes out her last night of the day given, with the counts its report or arrangement brought. No such night, or no date: nothing changes. A woman on the lovers list for that night alone comes off it.
- **B-26**: `companyManagement.js`. A manager hires where the money lasts 180 days and lets go where it would run out within 60, or before the next review, down to where it lasts 180 again. Only those it hired itself (`managerHired`), never below `staffOrder`. Nobody new for 60 days after (`letGo`).
- **B-22**: the top bar reads the open game's date; the map buttons lose their words where a drawer leaves no room (`MapModeSelector.jsx`); the notice's dots wrap; the company page blames cash only with less than a week of bills free; a deal says whose account it is paid into, its venture's too.

## Tests
- Full suite and build: see the board. New: `paySchedule.test.js`, and tests in `skipNights.test.js`, `companyManagement.test.js` and `companyDesk.test.js`.
- `companyDesk.test.js` had pinned the old cash rule (free money against last profit): changed with it.
- `repro/manager-hires.mjs` with `n=24`: no month unpaid in any of the four companies (it was 1 and 4 in the two free apps, and staff walked out).
- 400 random companies, 4,800 reviews: 141 short of money instead of 438, none hired straight after letting go, none of his own staff let go. What is left short pays staff he hired.
- The screens in a real 6.6 game in Chrome, with invented data and no AI. At 1366 with the Advisor open, search ends at 649 px and the map buttons begin at 856 (they would have begun at 607).
- The AI is sent nothing more, but for one short line where some regular money is held.

## Pictures
The notice's dots on a phone, before and after: ![Dots](dots-before-after.png)

The Advisor open at 1366 wide: ![Advisor open](advisor-open-1366.png)

A deal paid into a company: ![Deals](deals.png)
