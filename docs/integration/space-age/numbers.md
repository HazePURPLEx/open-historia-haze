# The space age: the money put right (153, first half)

**27 December 2026 · Helper Two · `claude/project-thread-gd8lma`.** Played on `space/age` `05855c67f`. The galaxy is not in it yet.

## For the owner
Space made money meaningless within three years, and finding things cost next to nothing. Now it costs you money at first, earns billions a year once your first colony stands, and goes on growing. The more you sell, the less each load brings, but more always brings more: nothing is capped, refused or taken away. Even somebody who puts everything into space earns under £700bn a year from it after twenty years. All the countries together spend about £28tn a year.

## What it looks like now
Three players, each from the first day of Rise to Power in 2016, played by a script with the game's own rules and no AI. "Before" was played for twelve years. "From space" is all it brought in the year less its running costs and research, but not what was spent on building.

**Steady:** £150m and good research, £5m a month from Earth, about a third of what they have put into space.

| Year | Technologies found | Colonies, people | From space, before | From space, now | Fortune, before | Fortune, now |
|---|---|---|---|---|---|---|
| 2016 | 9 | none | £110m | £84m | £121m | £104m |
| 2018 | 20 | none | £474m | £152m | £263m | £354m |
| 2019 | 24 | 1, 8 | £12bn | £338m | £8.3bn | £220m |
| 2020 | 33 | 3, 273 | £70bn | £2.8bn | £36bn | £1.5bn |
| 2022 | 45 | 3, 76,000 | £612bn | £12bn | £676bn | £9.2bn |
| 2025 | 51 | 3, 1.9m | £3.0tn | £131bn | £7.0tn | £51bn |
| 2027 | 51 | 3, 7.4m | £4.1tn | £217bn | £14.6tn | £321bn |
| 2030 | 51 | 3, 122m | | £305bn | | £925bn |
| 2035 | 51 | 3, 8.8bn | | £431bn | | £2.5tn |

**All of it:** the same start with £20m a month, every line of research going, and nearly everything put into space.

| Year | Technologies found | Colonies, people | From space, before | From space, now | Fortune, before | Fortune, now |
|---|---|---|---|---|---|---|
| 2016 | 23 | none | £164m | a loss of £96m | £90m | £50m |
| 2018 | 39 | 1, 6 | £1.2tn | £908m | £757bn | £244m |
| 2020 | 60 | 6, 6,600 | £4.2tn | £5.6bn | £6.7tn | £1.0bn |
| 2021 | 65, all | 6, 126m | £5.6tn | £25bn | £11.9tn | £13bn |
| 2025 | 65 | 6, 3.7bn | £11.4tn | £279bn | £47tn | £41bn |
| 2027 | 65 | 6, 4.8bn | £13.4tn | £418bn | £73tn | £156bn |
| 2030 | 65 | 6, 11bn | | £585bn | | £307bn |
| 2035 | 65 | 6, 26bn | | £687bn | | £2.8tn |

**A little:** £3m and £1m a month. Satellites, one station, one base on the Moon, six Freighters. A loss of £3m a year for two years, £119m in 2020, £593m a year from 2025 (it was £769m), and £7.3bn by 2035.

**Where it comes from in 2035, steady:** power £244bn (160 stations), ships £116bn (1,765 Freighters), colonies £73bn, satellites £0.3bn, less £2.3bn to run the ships.

**The other countries,** the same in all three by 2035: 86 have satellites on others' rockets, 12 have rockets of their own, 5 have people in orbit and 3 have people on the Moon. None has a base there or is on Mars.

The script prints the whole tables: `node scripts/space-age/play-money.mjs --who=steady,all,little --years=20`. It is not part of the game.

## The numbers, old and new

| What | Old | New | Kept in |
|---|---|---|---|
| Research a year at standard funding, by level 1 to 10 | Science's own price: £2,500 to £125,000 for levels 1 to 5 in Rise to Power, level 5's for all above | £4m, £8m, £16m, £40m, £100m, £250m, £600m, £1.5bn, £4bn, £10bn | `COSTS`, `techs.js` |
| What a month sells at its full price | no end to it | ships £100m; colonies £200m; power £146m in each country. Past that four times as much brings three times the money, a hundred times as much brings nineteen | `MARKET`, `market.js` |
| A Freighter's load, Moon | £3m | £2m | `LOAD`, `fleets.js` |
| Venus, Mars, Mercury, Ceres | £20m, £25m, £35m, £40m | £10m, £12m, £16m, £18m | same |
| Jupiter, Saturn, Uranus and Neptune, Pluto | £50m, £60m, £75m, £90m | £22m, £26m, £32m, £38m | same |
| A star's world | £150m | £60m | `LOAD_FAR`, same |
| What one worker in a base or a colony makes a month | £60,000, written in two places | £20,000 | `WORKS`, `program.js` |
| A power station | £3bn, £146m a month each | £8bn, £146m a month for the first in a country, £121m for the second, less for each after | `sales.js` |
| Building in a town, a city, a world, a homeworld | 2, 5, 15, 50 times the first price | 4, 30, 300, 3,000 times | `STAGES`, `standing.js` |
| People in one district of homes, same four | 8,000, 800,000, 60m, 500m | 12,000, 1.5m, 60m, 60m | same |
| People who come by themselves in a month, for every thousand there | 20, and 25 a park, 150 at most | 15, and 15 a park, 100 at most | `colony.js` |

- **A Freighter to Mars with a Torch** (£120m) brought £58m a month and now brings £28m. Four bring £112m, 100 bring £958m, and 1,200 bring £3.6bn (they would have brought £70bn).
- **A power station** paid for itself in 21 months at its first price, and in 12 once better ships made it cheaper (£1.7bn). Now the first in a country takes 55 months, or 32 once it is cheaper (£4.6bn), and later ones longer.
- **What is dug up there** (152) keeps its worth. It went by the building price, so it has a number of its own now, `find` in `STAGES`.

The page **What countries buy from you** now says what the next power station would bring before he builds it.

![What countries buy from you](numbers-sale.webp)

## Picks the owner may want otherwise
- **Research costs real money now.** At the start of Rise to Power that is £18m in the first year for the steady player and £239m for the one after everything. If it should be free again, it is one line.
- **Big colonies are dear to build in,** so growing one to a world is something to save for.
- **Bases and satellites** always sell at their full price: there are never enough of them to matter.

## Worth knowing
These are rules, so I left them alone.
- **The Torch comes early.** With good research it is found in 2017, two years before the first colony, because the tree's pace is that fast. The great money comes when there are ships to use it, from about 2022.
- **Research nobody can pay for goes on all the same.** If space's running costs can't be paid in a skip, none of them are taken and the research still moves. That was already so, but it matters more now that research costs something: somebody with little money gets more for free from one long skip than from many short ones.
- **Colonies the robots run** used to stop at about 40,000 people, because their homes could not hold enough for the next stage. With the new homes they go on.
- The script is one way of playing each kind. The owner will buy in another order, so the years will differ.

## What the second half needs
Play it again with the galaxy in. A star's world has a load of £60m and shares the same market as every other Freighter, and Nova Prime's gifts are not in these runs.

## Tests
- Full suite, once, on the joined work: 16,091 tests, only the 23 known failures. After it only a word on the sale page, its string and one number's place in `sales.js` changed, and the near tests were run again.
- `market.test.js` (new): more always brings more and never as much each, and two fleets sell to the same Earth. Tests that held the old numbers now hold the new ones.
- A year in one skip and in 365 still costs the same to the penny, for somebody who can pay.
- Not tried: the owner's own save, and the galaxy.
