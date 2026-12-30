# Worlds: all of space in credits

**2026-12-30 · Worlds team, Claude Opus 5.6 · `worlds/space-credits`.** Built on the market (pull request 342), with everything Alpha has joined for 0.0.58 (5b229d5f4) in it.

## For the owner
Everything in space is paid and earned in credits now; the Earth stays money of home. A price of £120m is 120,000 cr, and 1,000 cr is worth £1m both ways, for nothing. Money is changed on the Space screen, at any market, and beside a ship or station he can't pay for yet. Old games keep all he owns and begin with no credits.

## What changed
- `src/runtime/space/coins.js`: sums in the code of space keep their size and are thousandths of a credit (`PER_CREDIT`); `credited` and `creditsShort` say them.
- `age/credits.js`: `spaceHolds`, `payCredits`, `withCreditsFor` and `withCreditsPaid` for those sums; `withCreditsIn` and `withCreditsOut` for whole credits. A played country, or a game without a fortune, has one purse as before (`hasTwoPurses`).
- Rows of the month with `home: true` are money of the Earth: what countries pay, satellites, first bases, fuel, rent, and research on the Earth. All others are credits (`money.js`, `settle.js`, `program.js`).
- `age/tree.js`: research on the Earth is paid from home, research in space in credits, each side by itself. One stands still without the other.
- `rules/numbers.js`: thirty rule texts and more name credits; no value has changed.
- `src/Game/Space/ChangeMoney.jsx`: changing money. The solar system's card has a button with what he has, which opens it.
- About forty pages of space say credits.
- `runtime/recap.js`, `YourWeek.jsx`: "Your week" says how many credits he has more or less.
- What is left of ships brought down, and the stores of pirates, are credits as well; the loot itself already was.

## Tests
- `npm test`: see the pull request.
- What the AI reads, compared over three played years with the build before: the galaxy Advisor's sheet, the Liss, the ship's computer and the line of space. Only the lines of the owner's plan differ.

## Players see
Update notice `2027-01-space-pays-in-credits`. Pictures are in the project thread.

## Open
- What is earned in credits is not taxed, and credits are not in the net worth on the You page or in the Bank.
- Every game begins with no credits. What space brings in pays for its research from the first day; where it brings too little, that research waits until some money is changed.
- The galaxy Advisor's sheet no longer says what space brings at home; the approved words have no place for it.
- Stations that sell the new weapons and armor, once those are in `try/editor`.
