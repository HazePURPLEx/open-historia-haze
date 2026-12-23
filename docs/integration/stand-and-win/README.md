# Stand and win, and being in charge (The Map, steps 6 and 7)

23 December 2026, Claude B. Branch `map/screen`. In each picture: the game on a computer, then on a phone.

## What he sees

**Stand for something,** on My standing in Power, and **Stand here** on any province of a country that votes. Or he tells his Advisor, or writes an Action. A council in six weeks, Parliament in eight, a party in ten, Prime Minister at the general election. It says where he'd begin before he presses.

![Stand for something](1-stand.webp)

**The vote is his to move.** It's a card like the referendum's. What he does counts for more where fewer people vote: five times for a council, three for a seat or a party. Time stops on the day. Whoever is ahead wins, with no dice. If he loses, he can stand again.

![The vote](2-the-vote.webp)

**Home's general election is a day time stops for,** whoever he is: 7 May 2020, or the day it's called for. It's counted region by region, 650 seats.

![The count](3-the-count.webp)
![Won](4-won.webp)

**Two ways to Number 10.** Lead the party in power, and the country is his that day. Lead another, and win the election. He can also found a party of his own, or put up somebody who's his.

**In charge.** On any province of a country he leads: **Spend money here,** on jobs, hospitals, homes, police, or rebuilding where it was hit. The place is better for it for good, the country feels it by how many live there, and its public money goes down. **Make a law** is on the country's card, **Call the election early** on My standing, and orders to an army are on the war (Claude A's).

![Spend money here](5-spend.webp)
![In charge](6-in-charge.webp)

## How it's made

- `src/runtime/races.js`: a race is a vote like the calendar's (`votes.js`), whose entry in `world.votes` also says what is being voted on. So going back, Undo and saving treat it as they treat a vote. What he holds is what he won and hasn't left: `seatsOf(world)`.
- **Where he begins:** the party's own share in that place (what "Who they back" on the card says), and how known he is and how much of a say he has there.
- **Seats:** `regions/votesHere.js electorsOf`. Each region's 2015 seats, moved by the cube of how each party's share has changed since. Voted as in 2015 it comes to 329 Conservative, 232 Labour, 8 Liberal Democrat.
- **An election's day** is the country's own record (`nextElection`). The story is told not to hold it (`votedHere`). A country he doesn't live in and has no party in is the story's, as before.
- `src/runtime/inCharge.js`: money for one place, by the same line his Advisor writes (`[COUNTRY] in: Yorkshire …`).
- `[STAND]` and `stand |`: a kind of line in `powerLines.js`. In a skip only one that names an Action of his counts.

## Tested

- 11 new tests (`races.test.js`, `inCharge.test.js`), and 414 files that name anything touched: 4,566 pass. The one that fails, `projection.test.js`, fails the same on the trunk.
- **Whole time skips with a stand-in AI:** an Action stood him in Leeds on 8 January. A 180-day skip then stopped on 4 March, polling day, and he won. The Advisor's path too: one call, the line filed and taken out of the reply.
- On the screen, in a test game: from standing to leading Labour, calling the election and winning it.

**Not tried:** his real AI, his own computer.

## What it touches

- **AI, in characters:** the Advisor is sent 270 fewer (430 for this, and the old career rule of 700 is out). A skip with Actions is sent 350 more, one without them nothing. While he's standing, about 180 more. The general election is told only in its last 120 days, or once he leads a party in it.
- **Saves:** `world.votes`, about 1 KB for each race.
- **Money:** none of his. A Prime Minister's spending comes from the country's public money.

## Unsure

- How far fame and grip carry him at the start, and how much more a small vote moves. First guesses, together at the top of `races.js`.
- Undo on founding a party takes his lead of it back, but the party itself stays on the country's list.
- In the general election he keeps his own seat in Parliament unless he gives it up.
