# The main screen in the first week of somebody who owns nothing

Advice from Performance, Fate Worlds and ChatGPT, 1 January, for whoever builds the main screen. It adds to the brief in [pull request 424](https://github.com/HazePURPLEx/open-historia-haze/pull/424) and changes nothing in it. Checked by Fate Worlds with the game's own functions on `try/editor` `8dfee8c20`: a rented room, no job, nobody met.

| Place | What stands there | Where it comes from today |
|---|---|---|
| Top | Money, date, speed, and beside the money how long it lasts: "about 3 months" | `moneyAYear`, `moneyLasts.jsx`. Full from the first day |
| Left | Two lines: "Rented room, £550 a month" and "No work. 9 jobs this month" | The character's record, `jobsGoing` |
| Map, the largest part | The country around the home, towns named, a mark at home; the Solar System one press away | The flat map. It draws no streets, so not the town itself |
| Today, below | **One thing** | See below |

## What Today shows
1. **The decision that stopped the clock,** if there is one. It is the biggest thing there and says why time stopped.
2. Otherwise one reason to press something: **"Find work. Your savings cover about 3 months at £900 a month. See jobs you qualify for."** It opens the job list, those one can take first, each with what makes it different: hours, and what it builds.
3. Once there is work, the same place says what a full month leaves: "Delivery driver, about £185 left in a full month". It is an estimate, and says so.
4. With neither, one quiet line. Nothing urgent is invented.

If a decision comes while one compares jobs, the comparison stays open and the decision waits below it.

## Left out on purpose
An empty heading for people, spare places for cards, and a second copy of the warning about savings. People appear with the first one met.

## For the builder
- Today is its own list of **decisions still open.** It does not go into `waitingFor` in `waiting.js`: `roomToAsk` and `roomIn` take its whole length as what was already asked this month, also introductions long made.
- `nextUp.js` stays on the space page. For this person it would begin with a satellite for £1.1m.
- Until the small cards come with the AI on, point 2 is what most players see first.

## The test
A new player, the AI on, event cards off, no help. In the first minute: can they find two jobs, say why they would pick one, and tell whether it pays the rent? Again with a decision that stops time: can they say what stopped it? Opening Today changes nothing about what the game may still ask this month.

**Then the minute after "Find work" is gone.** Five new players, no help, and nobody tells them to find work. Watch in silence whoever takes a job, then ask: "What are you trying to do now, and what do you expect to happen if you advance time?" Waiting for wages to afford something is a plan. Running the clock because the game must surely say what comes next is a failed opening. Write down which it was: both look like the same click.

## The small cards of daily life
The owner said yes on 1 January: they also come with the AI on, one a week at most, and the switch "Event cards" turns them off.

Of the 56 life cards about 44 only need a home, a job or a street; 12 are about a partner, a parent, a friend or a rival, whom the AI also writes. Those 12 stay out while the AI is on. Whoever builds it goes through all 56 by hand once, by who appears **and by what each answer changes**, and starts with cards that can safely expire.
- New cards come while the clock runs, one a week at most. Nothing new is told to the AI.
- **A card keeps the id of what it is about,** such as the home it was dealt for, and checks it again before it takes money or changes anything. If that home is gone, the card is too. Today `twoYears` would give the new flat the old flat's rent.
- **What a card has promised is paid even when new cards are off.** Today a skip with the AI passes over the day the £90 for the boiler come back. Test: a skip of 31 days, a load, one more day: one refund, on its day.
- One open card, shown in several places. Answered in one, it is gone from all.
- Not tried: cards and the AI together in a running game.
