# Life on Earth: small faults mended (1)

**30 December 2026 · Claude · `worlds/life-mends-1`.** Built on `try/editor` `29c335abc`.

## For the owner
A business that is still being built pays its staff, but the phone, the bank and the Business pages said it cost £0 a month. They now show what it takes. The month's report says "Your own bills paid", since it never looked at what a business owes. "Leave the ship" and Escape work from the first moment aboard.

## What changed
- `runtime/ventures.js` `monthInAll`: one sum for a business's month, with the wages of one not open yet. Used by `hisOwnBusinesses` (the bank's and the wealth page's year), `phoneLife.js`, `corporation.js`, `ventures.jsx`, `character.jsx` and `companyAccount.jsx`. What a company is worth is reckoned as before.
- `GameUI/phoneMoney.jsx`: "Regulars" and "Subscribers" with a capital, as on the Business page.
- `runtime/growing.js`: the reason in the month's report. What it gives is as before.
- `Space/fly/Flight.jsx`: the way out is known from the first drawing. Before, a press in the first moment gave "onEnd is not a function" and did nothing.

## Tests
- New: a café being built shows on the phone and in the year exactly what its books take in thirty days.
- `ventures`, `venturesRun`, `phoneLife`, `corporation`, `companyDesk`, `growing`, `growingLife`, `yourStats`, `character`, the Business pages: 177 pass. Notice, gradient, catalog, phone and flight tests: 72 pass.
- The full suite was run on the commit this starts from (26 known failures), not again with the change.
- AI requests: unchanged. The whole request of a 30-day skip and the Advisor's blocks about him and his businesses, in a game with such a café, are the same to the letter before and after.

## Players see
Notice `2026-12-life-small-faults-1`. Picture: `phone-before-after.png`.

## Open
- The press in the first moment aboard was found by pressing buttons at random and mended by reading the code; it was not made to happen again.
