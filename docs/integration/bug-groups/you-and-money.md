# Bug fixing, group 2: You and money

**2026-12-27 · Claude (game helper) · `fix/you-and-money`.** Built on `try/editor` `60d88ef66`. B-419, B-402 and B-173 part 3.

## For the owner
You now shows the seats and offices you hold and the companies that pay you, under Education & Work. An MP is paid what an MP was really paid that year (£74,000 in January 2016), a member of Congress $174,000. "Your month" has a line for what The Emperor took in, kept out of your own total. The same gym session put in your week twice for one morning counts once.

## What changed
- **Posts** (`src/runtime/posts.js`, `characterScreen.jsx`): his offices, his seats of any kind (parliament, council, party leader) and his paid directorships. One that is already a job of his isn't said twice. A long title goes onto a second line. "Pay a year" under Wealth counts them too.
- **Pay** (`src/runtime/seatPay.js`, `settleCharacterPeriod`): a line of its own in the bank, "Pay as MP for Hackney South, 30 days", for the days he held the seat, taxed as a salary is. A rise counts from its own day. Won again or given up on the way, the old seat pays up to that day. It is in the year's sums on You, Wealth and the phone's Bank.
- **Where the pay is known:** the House of Commons from April 2010 ([IPSA](https://theipsa.org.uk/mps-pay-and-pensions)) and both houses of Congress from January 2009 ([Congressional Research Service, RL30064](https://www.everycrsreport.com/reports/RL30064.html)). The last figure stands for later years. Only where his Fortune is kept in that country's money. Anywhere else the post stands with no figure and pays nothing.
- **Another identity's income** (`character.js`, `recap.js`, `YourWeek.jsx`): what comes into its wallet or its bank is marked in the ledger, and "Your month" adds it up on its own line. His own money moved into it isn't counted.
- **Training** (`schedule.js`, `trainingKept`): two sessions he put in the planner himself, with the same words, day and part of the day, count once for his body. Two that came from anywhere else are never merged, so what an Action says stands.

## Tests
- 266 of 267 tests near the change passed. The one that fails is `i18nCatalog.test.js`, on the two new strings below.
- New tests: the pay by year and country, a rise in the middle of a skip, a seat won again or given up on the way, two seats, a job that is the seat already, somebody else's seat, money kept in another currency; The Emperor's wallet and bank against his own; training put in twice, and the same from elsewhere.
- Played in the built game with a pretend AI and a save set up for it (an MP and director, The Emperor with two businesses, the gym twice on one morning): You (Overview) and a month's skip from 15 January 2016. The pay came in as £6,082 for 30 days, The Emperor's line said £11,836 and was in neither In nor Out, and training counted one session.
- **What the AI is sent:** `scripts/demo/nativeEvents.sh` before and after is the same to the byte. That game has nobody with a seat, so a test also checks that the character text the AI reads is the same with a seat as without.
- Not run or looked at: the full suite (Alpha's), the Wealth page and the phone's Bank in the built game, an election or a resignation played by hand, an Action that says a session twice played through a skip, a game in dollars.

## Players see
Screens: `/mnt/project-files/bugs/you-posts.png`, `/mnt/project-files/bugs/month-emperor.png`. **New strings, not in the catalog yet, so `i18nCatalog.test.js` fails until they are:** "took in" and "Pay as {{title}}, {{daysSaid}}". Notice lines, for Claude F:
- "Your seats, offices and paid posts stand on your page, and a seat in the House of Commons or in Congress pays what it really paid that year."
- "Your month says what your other identities took in, on a line of their own."
- "The same training put in your week twice for one morning counts once."

## Open
- The page "Work and study" still says "No job": it is the list he edits himself, and a seat isn't in it.
- Germany, France and the rest have no figure yet: none was checked. Each needs one line in the table.
- A second seat in the same parliament pays nothing more, and a seat isn't paid beside a job with exactly its title or exactly its pay.
- What ministers and heads of government are paid on top isn't in: the post stands without a figure.
- "Your month" still lists both of the merged gym sessions under his plans: both were in his week.
- Money an identity took in before this change isn't marked, so the line starts with the first skip after it.
