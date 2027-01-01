# The first of the month, and the five records

The corrected table from [issue 399](https://github.com/HazePURPLEx/open-historia-haze/issues/399), 1 January. Advice from Performance, Fate Worlds and ChatGPT. Reasoned through and partly tried outside the game; nothing of it is in the game. New games only, except the mend for unpaid bills.

## Every day
1. Goods reach the launch site. 2. Loading closes. 3. Flights leave. 4. Flights arrive, written with the day **on their own order only**. 5. Payment. 6. Cards.

## On the first, after the day's steps

| | Step | Notes |
|---|---|---|
| 1 | Every book is brought to this day, the player's too | Each takes in what arrived for it, counted from the day on the order, once |
| 2 | Owners with a book pay wages and bills | Jobs not tied to such an owner stay as they are: their money just appears |
| 3 | The player's income from space | It comes before the bills, or one month is owed for ever |
| 4 | People's months close: wages in, old debt, bills, tax | Something to live on is kept back once a month, however many lenders there are. It is never paid out as money |
| 5 | Treaties and blockades begin or end | They see last month's politics on the Earth, on purpose. They count from the next day |
| 6 | Empty lands become free, guests' rights run out | |
| 7 | Owners choose | Each from the state after step 6. Money for a choice is taken when it is made, so it can't be promised twice |
| 8 | Wishes for land and goods are settled together | First by day, then by a draw from the seed, the day and the land |
| 9 | New orders are made and booked on flights | Gathered first, settled after: room is scarce too |
| 10 | Cards and news | A card about another owner says "as of the 1st" |

## Landing first
- **The first working base holds the land.** An earlier departure gives no right to it, only grounds to complain.
- **Every ship for a land can be seen from the day it is booked, with its day of arrival.** Flights to Mars are booked long before they leave. Other owners choose on the first, so whatever lands in a month is known on its first day, and nothing is taken back later.
- Who is on a land must be answered for every world. Today `othersOn` in `settled.js` answers only for the Moon and Mars.
- So nobody reserves ground, and a slow or cheap ship gains nothing.
- Landing on held ground stays possible, and the holder answers. This waits for the owner's yes.

## The five records

| Record | File | The test that proves it |
|---|---|---|
| Owner's id | `age/parties.js`, `age/record.js` | Two books each make a fleet, and no id is the same. Selling one keeps its id |
| Orders with flights | `src/runtime/freight.js` (new) | Ten loads on the 17th, saved on the 31st: the receiver gains ten, once, in either order of the books |
| Debts | On the bill itself in `character.js`, as mortgages do it | The same year in one stretch, by the month and by the week ends with the same money and the same debts |
| Holdings | New, a shared part beside the books | Two owners, one land: one holder, whoever is worked out first |
| Books | `age/record.js`, `age/settle.js` | Ten years with no other owner: the save is the same as today, to the penny |

One role builds all five: the one for the systems. None of them needs a file that only the Liss branch changes, except small places in `record.js` and `credits.js`.

## Everywhere
- One skip, months and single days give the same save. So do the books in reverse order.
- Cash less all debts never grows by borrowing, in ten years or in one. A debt outlives the bill it came from.
- A skip with the AI stays one piece in the first version. There the months are only looked at.
- The stop for something due goes into `dayThatStops` in `votes.js`, with its switch, and nowhere else.

## Tried
Twelve nations from 2016 to 2046, in a trial outside the game. By months, by weeks, by single days and with the books in reverse order: the same twelve records, byte for byte, and no land with two owners.

## Not tried yet
The player choosing in the middle of a month, deliveries, and debts inside this order. Also how long ten years take, cut into months, in a real big save. In a tiny one, 12 months cost 260 ms and one stretch 41 ms.
