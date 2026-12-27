# The space economy: four lines of four stages

Replaces the five-goods design that stood here before. The owner agreed the lines and stages, energy as the
fourth line, pirates, and "each zoom level is a stage, one rule at every level". Everything else is our pick.
Nothing is built: it waits for the owner's yes to the one plan for space.

| Stage | People | Building | Ships | Energy (names not confirmed) |
| --- | --- | --- | --- | --- |
| 1 Earth | Crops | Steel | Rocket fuel | Solar power |
| 2 Solar system | Hydroponics | Titanium | Fusion fuel | Fusion power |
| 3 First stars | Cultured food | Starsteel | Antimatter | Star power |
| 4 Galaxy | Replicated food | Neutronium | Exotic matter | Black hole power |

## The sum

- `made = districts of that kind x size x rich x 1.5^(stage - 1)`; metal and fuel also `x max(1/3, 0.5^(years / 25))`.
- `need = districts needed x size`.
- Size: camp 1, outpost 2, town 10, city 60, world 400, homeworld 2,500. Rich 3, fair 1, poor 1/3.
- Districts needed, by size: food 1, 1, 2, 4, 7, 10; metal 0.5, 1, 1.5, 3, 5, 7; fuel 0.5, 0.5, 1, 2, 3, 4; energy 1, 1, 2, 4, 6, 9.
- Food, metal and fuel are shared along the routes. Energy is each colony's own: `(0.7 + power districts) x sun`, and from
  fusion on the same everywhere. Sun: Mercury 3, Moon 1, Mars 0.5, asteroids 0.33, Jupiter 0.1, Saturn 0.05.
- Growth is multiplied by the worst of 1, energy and food (made / need) and half of the metal gap. It never turns negative.
- The lower of the food and energy stages caps the size: outposts to towns, cities, worlds, homeworlds.
- The same function takes a list of places and gives back `{ made, need }` per line, so a star is the sum of its planets and
  a region the sum of its stars. Nothing else is needed for the four bars at any zoom.

## Which find brings which stage (uses the tree there is now)

| Line | Stage 2 | Stage 3 | Stage 4 |
| --- | --- | --- | --- |
| People | Living off the Land | City Gardens | World Factories |
| Building | Orbital Works | Star Metal | Star Harvest |
| Ships | Fusion Engine | Antimatter Engine | Warp Two |
| Energy | Fusion Engine | Sun Swarm | Star Harvest |

The trial counts the find alone. The design also asks for the place (no Starsteel before another star): not in the trial.

## Building it so that it can grow

Lines, stages, worlds, events and factions are lists in one file; every number is in `dials.js`; the maps draw a bar for
each line in the list. A test adds a made-up line and stage and opens a save from before them.

## The trial

`economy-trial.diff` (against `space/age` `efbe1b5bd`) and `economy-trial.mjs` (goes in as `scripts/space-age/eco.mjs`).
Run `node scripts/space-age/play-money.mjs --who=steady --years=60` (or `all`); `ECO=0` is the game as it is,
`EARTH=0` takes away the Earth's goods. What stands on standard error is the economy.

- Steady: first city April 2028 (now October 2029), world January 2044 (January 2037), homeworld January 2049 (January 2046).
- All-in: September 2024 (April 2024), October 2029 (July 2029), July 2037 (April 2034).
- Steady is short of metal from 2049 to the end: one homeworld needs more than the Moon and Ceres dig. Slowed, not stopped.
- Steady without the Earth's goods: the same first city, short of food 2019 to 2023.
- The Earth sold £68bn to steady and £590bn to all-in in 60 years, at £1m a load, dearer the more is bought at once.
- Steady's fortune: £1.4tn in 2040 (£1.6tn now) and £15tn in 2075. Money still piles up;
  the pick is that it can't buy stage 2 goods or better.
- The pretend player builds what is short, so the earlier steady city is its doing, not easier rules.
- Not in the trial: pirates, factions, ships that use up fuel (fuel is counted, but slows nothing), rocket fuel from the
  Earth, reaching the place, and regions.
