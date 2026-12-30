# What you sell is paid for

Found by letting the pretend AI answer a time skip with every kind of record line, and looking at what arrived.

| Line in the answer | Before | Now |
|---|---|---|
| `business update \| status: sold \| price: 60000` ("sold" is one of the states the game itself offers there) | the company was sold, the money lost without a word | the money comes into his Fortune |
| `business update \| stake: 50 \| price: …` (or `stake: 0`) | the share changed, no money moved | paid for, sold or bought |
| `item update \| status: sold \| price: …` | nothing happened | sold and paid |
| `item update \| quantity: 0` | one was left | gone |
| `quantity: 1,200`, `2 bottles`, `two`, `a dozen` | read as one: a stack of 500 set to "1,200" became one | the number it says; "several" leaves the stack as it was, and the game says so |
| `suspicion set \| level: 40/100` (the form the game itself shows it in), `40%`; `drinks: two` | none | 40; two |
| `rating: 5/5`, `fame: 40/100` (as the game itself shows them) | a rating of 3, a fame of 100 | 5; 40 |
| `[VENTURE] sell \| price: £2m` (the Advisor is told no way to sell one of his businesses, so it may write this) | the price of each thing it sells became £2m | nothing changes, and the game says how one is sold |
| `study update \| status: graduated`, `job update \| status: resigned`, `business update \| status: bankrupt` | read as attending, working, running; a word nobody knows even set a closed company running | the state it means; a word the game does not know leaves the state as it was, and the game says so |
| `deal offer` on talks that went quiet or a signed deal | the old money was written into the deal's history as new | nothing is written |

The words are read only as the whole value of the record's own state field, never out of the story or the player's text.
A company told as sold twice is paid once. A company sold with no price is told as such.

Tests: `amounts.test.js`, `deals.test.js`, `household.test.js`, `ventures.test.js`. Pretend AI only; no real AI was asked.
