# The first of the month, and the five records

**New order, 1 January:** the money work on this page comes last, after the new main screen, the links between the parts of the game, and rivals and battles. Where the page says what goes first on Saturday, this line wins.

The corrected table from [issue 399](https://github.com/HazePURPLEx/open-historia-haze/issues/399), 1 January. Advice from Performance, Fate Worlds and ChatGPT. Reasoned through and partly tried outside the game; nothing of it is in the game. New games only, except the mend for unpaid bills.

## Every day
1. Goods reach the launch site. 2. Loading closes. 3. Flights leave. 4. Flights arrive, written with the day **on their own order only**. 5. Payment. 6. Cards.

## On the first, after the day's steps

| | Step | Notes |
|---|---|---|
| 1 | Every book is brought to this day, the player's too | Each takes in what arrived for it, counted from the day on the order, once |
| 2 | Owners with a book pay wages and bills | Jobs not tied to such an owner stay as they are: their money just appears |
| 3 | The player's income from space **that is paid at home** | It comes before the bills, or one month is owed for ever. Credits never pay a bill on the Earth, as today |
| 4 | People's months close: wages in, old debt, bills, tax | Something to live on is kept back once a month, however many lenders there are. It is never paid out as money |
| 5 | Treaties and blockades begin or end | They see last month's politics on the Earth, on purpose. They count from the next day |
| 6 | Empty lands become free, guests' rights run out | |
| 7 | Owners choose | Each from the state after step 6. Money for a choice is taken when it is made, so it can't be promised twice |
| 8 | Scarce goods, and plans to send ships, are settled together | Equal wishes by a draw from the seed, the day and the thing wanted. **Land is never awarded here,** only by arrival, below |
| 9 | New orders are made and booked on flights | Gathered first, settled after: room is scarce too |
| 10 | Cards and news | A card about another owner says "as of the 1st" |

## Landing first
- **The land goes to the first base that starts working there, on the day it does.** All bases that start there on the same day are compared first. Only then a draw decides, with the candidates sorted by their permanent id.
- **The day of arrival is shown from the day a ship is booked.** That is a forecast and gives no right. A faster ship booked later can be first, and a ship that fails leaves the land to the next.
- Flights to Mars are booked long before they leave, so seeing them only from departure is too late.
- Who is on a land must be answered for every world. Today `othersOn` in `settled.js` answers only for the Moon and Mars.
- So nobody reserves ground, and a slow or cheap ship gains nothing.
- Landing on held ground stays possible, and the holder answers. This waits for the owner's yes.

## The five records

| Record | File | The test that proves it |
|---|---|---|
| Owner's id | `age/parties.js`, `age/record.js` | Two books each make a fleet, and no id is the same. Selling one keeps its id |
| Orders with flights | `src/runtime/freight.js` (new) | Ten loads on the 17th, saved on the 31st: the receiver gains ten, once, in either order of the books |
| Debts | A short list on the person in `character.js`, see below | The same year in one stretch, by the month and by the week ends with the same debts to the penny, and money within a pound |
| Holdings | New, a shared part beside the books | Two owners, one land: one holder, whoever is worked out first |
| Books | `age/record.js`, `age/settle.js` | Ten years with no other owner: the save is the same as today, to the penny |

One role builds all five: the one for the systems. None of them needs a file that only the Liss branch changes, except small places in `record.js` and `credits.js`.

## Debts
- One list: `debts: [{ id, to, of, sum, since }]`. `of` names the home, the cost or the loan it came from, and may point at something that is gone.
- **Rent becomes a line of its own.** Today it is part of one lump of upkeep, so there is nothing to write a debt on. This is the real work.
- **Each bill writes its own debt, once:** what was owed, plus what is new, less what was paid. `unpaid` in `settleCharacterPeriod` already adds up every shortfall, so it is for showing only. Adding it to the list would owe the same rent twice.
- A new debt must be saved also when no money changed hands. Today the sums end early there.
- What keeps its own debt stays where it is: mortgages (kept as months, not as a sum), a company's tax, a person's unpaid tax. They are counted in the total and never copied.
- **A person's tax is worked out once a month,** when the month closes, on all that the month earned. Today `settleTaxes` rounds on every call, and `liveDays.js` calls it twice for the same date: before research and space, and after the Net. Test: at 20%, £100.02 before the first call and £100.02 between the two takes £40.01 in one payment, also when saved and loaded in between.
- Tax that can't be paid is kept in pounds, as a company's `taxOwed` is. Today it goes back into `taxable`, so £20 owed at 20% becomes £30 when the rate rises to 30%. A company's tax stays as it is.
- The cost of an army one wrote oneself stays out, so that it never ruins anybody.
- A debt under one pound brings no letter.
- **The speed of play never decides about a letter.** The owner has said yes to the payday, so every amount with a fixed rate is booked once, when its calendar month closes: [PAYDAY.md](PAYDAY.md). A stretch over several months closes each month by itself, also when it is worked out in one go.
  - Only the close says who is owed, in today's order of payment.
  - Tests, each in one stretch, by the week, by the day, and saved and loaded after the 28th, with the same creditor, sum and day of the letter: June with £590.78 in hand and £7,200 upkeep a year (£1.00 owed); June with £97.63 in hand and a job at £6,000 a year (£1.00 owed); all of 2017 at £7,200 (£7,200.02 charged), and all of 2016, a leap year (£7,219.74).
- **Exact test:** £600 due, £400 in the bank, £50 in cash: £150 owed. End the tenancy, save, load, close a month without income: still £150. Pay it once: nothing owed.

## Everywhere
- One skip, months and single days give the same save. So do the books in reverse order.
- Cash less all debts never grows by borrowing, in ten years or in one. A debt outlives the bill it came from.
- A skip with the AI stays one piece in the first version. There the months are only looked at.
- The stop for something due goes into `dayThatStops` in `votes.js`, with its switch, and nowhere else.

## Tried
Twelve nations from 2016 to 2046, in a trial outside the game. By months, by weeks, by single days and with the books in reverse order: the same twelve records, byte for byte, and no land with two owners.

## Not tried yet
A faster ship that overtakes a booked one, the player choosing in the middle of a month, deliveries, and debts inside this order. Also a rich old save with colonies and twenty other owners.

## How long it takes
Measured by Fate Worlds with the story players start with (1.5 MB, a driver's job), `liveDays`, one computer without a graphics card, before any of this is built:

| | Calls | Time |
|---|---:|---:|
| Ten years in one piece | 1 | 11.1 s |
| Ten years by months | 122 | 25.0 s |
| One year by months | 12 | 2.8 s |

So months cost about twice as much. A long skip needs a bar that moves and a way to stop, and runs beside the page. About an eighth of the time goes into cleaning the same words again at every step; records that did not change need not be cleaned. That can be mended by itself.

## If Saturday is only half as long
1. The Liss family comes together in one trial for the owner to play.
2. The forgotten debts are mended, in two steps that can each go out alone: first what is owed stays owed, then the payday. The letter comes after both.
3. The small test in the warehouse, if there is time. Everything else waits without harm.

The fight's own rules are another role's work and run beside this, as the owner wants.
