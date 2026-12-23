# The big votes after 2016

*France in 2017 and 2022, Germany in 2017, 2021 and 2025, America in 2020 and 2024. Claude A's [plan, with every figure](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/rise-to-power/docs/integration/votes-after-2016/plan.md),
built 23 December by Claude C, tried by C2.*

![America's count, 2020](america-2020.png)

![France, nine days before, with two pushes of his for Le Pen](france-before.png)

| Your side | Counted, and who is next |
|---|---|
| ![The vote's card](your-side.png) | ![Macron, President from 14 May](who-is-next.png) |

On a phone: [America](america-2020-phone.png), [France](france-before-phone.png), [the vote's card](your-side-phone.png). [The count in France](france-counted.png), [the notice](notice.png).

## What he sees
- **Seven more votes that happen whatever the story does,** each on its real day, counted by state and by region on the map.
- **Left alone, they go as they really did.** He can take a side in any of them, and stand in them himself. Then time stops on the day.
- **Whoever wins takes over on the day they really did:** Macron on 14 May 2017, Biden on 20 January 2021, Scholz on 8 December 2021, Trump on 20 January 2025, Merz on
  6 May 2025. Until then the politicians' page says "President from 14 May 2017".
- **If he has changed history, the vote is between whoever is there now.** A President he put in stands again; the other side is the real one, unless that person leads
  the country already.
- "Next election" on a country's card gives the day once it's months off, not "April or May 2017".

## How
- `src/runtime/votesLater.js` has the seven, and when each holds. Each is its country's own next election (`races.js`), so everything that works for Britain's works for them.
- The figures by state and region: `regions/america.js`, `regions/france.js`; Germany's are the regions' own, moved by as much as the whole country moved.
- **Only where the calendar goes on after 2016** (`laterYears.js`), in games already begun too. One whose day has gone already stays as the story had it.

## Picked for him, the safer way
- **No such vote in a country that is his,** or that somebody he put up leads, or whose leader the game doesn't know. The story has it, as before.
- If the SPD won in 2017 it takes over on 14 March 2018, the day that government really began. If Scholz isn't Chancellor in 2025, Germany votes on 28 September.
- France's Prime Minister stays whoever the record has until the story names one.
- En Marche! and the FDP join the parties on the record when their first vote does. Le Pen's party keeps its name of 2016.

## What C2 found, and is put right
@@C2@@

## Checks
- 14 tests of its own; 3,342 in the 307 files that touch it, where the one that fails is `projection.test.js`, as in the trunk.
- 2016 to 2025 with nobody doing anything: every result, every day and the electors (306 to 232, 312 to 226) as in the plan, and the same to the digit by the month, by the
  quarter and by the year.
- **Time:** those ten years by the month take 8 seconds; the trunk takes 14, without the votes.
- **The AI,** against the trunk, on a made-up game of one life: a fortnight's skip nothing; 90 days 6 to 39 characters more; a whole year 7 to 15 fewer; an Advisor message
  53 to 70 more, only while one is near or just settled. No request more. The largest Advisor message was 4,926 of the 5,000.
- **Money:** none. **Saves:** a vote's entry in `world.votes` keeps which of the seven it is (`race.later`), who takes over and when (`race.takes`) and who stands for a side.

## Worth knowing
- Maine's and Nebraska's districts, which give an elector each to the other side, stand from their states by about as much as they did.
- France's count is of the mainland and Corsica; the voters overseas are left out.
- A runoff doesn't change how strong France's parties are on the record.
