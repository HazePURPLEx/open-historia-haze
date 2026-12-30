# The office a vote is for (30 December 2026)

Found while standing for office in many countries of a new game (Rise to Power, January 2016), pretend AI only.

## What was wrong
- **Austria (May 2016) and Portugal (January 2021)** vote for a president beside a Chancellor or a Prime Minister. "Stand for something" offered "Chancellor", and whoever won was told "becomes Chancellor" and got the president's office under that name. If a party won with somebody else, its record said that it governs from then on.
- **Brazil and Kenya** have no title for their president in the record, so the winner became "Head of state".
- **Russia, Argentina, Colombia and South Korea** have a vote for parliament as their next. It was offered as "President" (or "Head of state"), and leading a party to win it made nobody president.

## What it does now
- `races.js` `presidentTitle`: where a head of government leads the country, its presidential vote is for "President". The Chancellor stays. The player's own win still brings his party in, as before.
- Won by somebody else there, the government stays as it is, and nothing is said about the Chancellor.
- A vote for parliament that chooses no president is called "General election" in the list.

## Checked
A new test in `races.test.js`, which fails without the mend. Seen in the game in Russia and Austria. The win in Austria is in the test, not played.
