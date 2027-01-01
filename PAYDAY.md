# The payday

**Decided by the owner on 1 January: yes.** How it is built below is advice from Performance, Fate Worlds and ChatGPT. Nothing is built yet.

Everything with a fixed rate is booked once, when the calendar month closes: wages, regular income, rent, regular costs, upkeep, then tax, then debts. It takes the place of the daily drip, so the rules for steps inside a month in [THE-MONTH.md](THE-MONTH.md) are no longer needed.

## What it needs
- **A short list for the month:** `month: [{ of, kind, sum }]`. When something with a rate begins, changes or ends, its days so far this month are put there. Nobody is paid yet. The close adds the list, books it and empties it.
- **Each row has its own start,** the day its present rate began. The day of a change is the first day of the new rate.
- **One date for the person, `bookedTo`,** so that an old save isn't paid twice for the days before the update. It must never replace a row's own start.
- **The payer or creditor is kept with the sum,** also when the job or the home is gone.
- **Compared once per action that succeeded,** the person before and after, by one function in three places. An action that fails leaves the list as it was.
  1. `mutateWorldState` in `gameState.js`, beside `withNewLeaders`: every click, the Advisor, the phone. The game's date is read there, in the same queue.
  2. `liveDays.js`, once at the end of a stretch, around what can change a rate after the pay was worked out.
  3. `gameplay.js`, around the AI's lines of a skip.
  Never where a whole turn is saved (`mutateCanonicalTurnState`, `writeCanonicalTurnState`): those days are worked out already and would count twice.
- **Payments promised for a day are paid before the month they belong to closes.** Today the life cards (`state.pays` in `lifeCards/deal.js`) land after the person is settled, so a payment of 18 June could miss the close on 1 July. Each is taken off its queue once.
- **A closed month can't be undone.** The new `bookedTo` stands on the character before the entry "Time" is written, as `undoPlanFor` looks at the entries and not at `bookedTo`.
- A test watches that no new page saves past `mutateWorldState`. About 20 direct calls of `writeWorldState` exist, nearly all in the developer's page; not all were opened.
- Automatic spending, such as research, stops at what is already due this month. Only the player's own hand goes below it.
- A skip with the AI counts its changes from the last day of the skip, as today.

## What the player sees
What will come in and what is due by the 1st; the first payday when a job is taken; what a purchase leaves for the bills. The words in the game that promise wages with every skip change too.

## Tests
| Case | Right |
|---|---|
| June: £100 a day, from the 11th £200, from the 21st £100 again, a second job at £10 throughout, saved and loaded after each switch | £4,300 |
| The same with both switches on the 11th, or with a first switch that fails | £3,300 |
| July with £600 and no income: a £20 home left on the 30th for one at £10, all spent on the 31st | £580 owed to the old landlord, £20 to the new one |
| Left a job at £100 a day on 17 June | £1,600 on 1 July |
| The same, then undo the leaving after the month has closed | Refused, and £1,600 paid once |
| A month whose wages exactly cover the bills, then undo | Refused, though the balance never moved |
| June with £480, £600 due, a promised £120 on 18 June; in one stretch, and with a stop and a load on the 19th | One receipt dated the 18th, nothing owed, no letter |
| The same with the £120 on 2 July | £120 owed when June closes |
