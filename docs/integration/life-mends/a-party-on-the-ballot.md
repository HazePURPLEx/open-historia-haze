# A party on the ballot (30 December 2026)

Whole lives in politics were played in 13 countries, plus new parties in four more. Two faults:

- **A party said without its country** (`runtime/countrySaid.js` `oneSaid`, used by `races.js` and `votes.js`). The record has "Liberal Party of Canada", "Liberals". Whoever stood for "the Liberal Party" stood against the Liberals, and couldn't lead them: "Liberal Party couldn't be founded." A party is now found by its very name first, else by the only one it can be when its own country's name at the end and a last "s" are left out of both. Where two would fit, neither is taken. The same holds for a side of a vote.
- **A party of his own that was never on the ballot** (`races.js` `standingIn`). Only the seven biggest parties of a country stand in its election. In the Netherlands seven stand already, so a party he founded was left out of every election for good, though the game said he leads it into the next one. A party that he or somebody of his leads now stands beside the seven.

Left as they are, for the owner to say:

- 23 smaller parties have no support in the record (the National Party of Australia, Shiv Sena, Brazil's Progressive Party). Whoever leads one is told that he leads it into the election, and it isn't on the ballot. It needs a figure to begin with.
- In 156 of the 179 countries that vote, the record has no day for the next election, so nobody can stand to lead them until the story gives one a day.

No visual change. Tests: pretend AI only.
