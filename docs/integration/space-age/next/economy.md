# The space economy: the design and its trial

**For how it works now, read [economy-and-governors.md](economy-and-governors.md).** This page keeps the design it was built from and how its numbers were tried.

Replaces the five-goods design that stood here before. The owner agreed the lines and stages, energy as the
fourth line, pirates, and "each zoom level is a stage, one rule at every level". Everything else is our pick.

**Built** (27 December 2026, after the owner's yes to all of the plan; test version only). Below this section is the design it was built from.

| Where | What |
| --- | --- |
| `age/lines.js` | The lines and stages, as a list; `barsAt` for a colony, a world, a star or a region. |
| `age/economy.js` | The sums: what is made and needed, stores, routes, the Earth's goods, who moves where, metal for what he builds. |
| `age/green.js` | Going green: which worlds, what each bar takes. |
| `age/fleets.js` | Metal for ships, fuel for fleets, who goes aboard an Ark. |
| `age/nextUp.js` | "What you need next": `nextUp(world, player, date)` gives `{ line, place, key, words, go }`. |
| `age/dials.js` | Every number: `ECONOMY_DIALS`, `PEOPLE_DIALS`, `GREEN_DIALS`, `NEXT_DIALS`. |

- **Kept in a save:** `goods` (a few numbers for each store), `routes`, and `got` and `hungry` on a colony. An older game gets a year of goods for every colony.
- **Order in a month:** what people live on, then routes, then fleets and worlds going green. The Earth sells what is short round the Sun, 1,000 loads of a line at most.
- **Metal:** a district takes 3 loads times its colony's size, a ship one for each £10m of its price. What isn't in store comes from the Earth that day for its price: nothing is refused for it, or slower.
- **Fuel:** a fleet with an order burns a load a month for each £1bn of ships. Its trade brings half without any.
- **Arks** take a quarter of a colony at most, or from the Earth those who asked to go since that fleet was last there (2,000 a month, a year's worth at most).
- **Played** (`scripts/space-age/play-money.mjs`, 60 years): the steady player has 129,000 people in 2030, 2m in 2040, 32m in 2050, 1.9bn in 2060; all-in 724,000, 29m, 2.2bn, 19bn. Fortunes keep growing.
- **Ten years with 40 colonies:** 4.5 s, 3.3 s before the economy. The difference is what runners build now that something is short.
- **Not built:** routes that open by themselves, prices of regions in people, pirates.

| Stage | People | Building | Ships | Energy (names not confirmed) |
| --- | --- | --- | --- | --- |
| 1 Earth | Crops | Steel | Rocket fuel | Solar power |
| 2 Solar system | Hydroponics | Titanium | Fusion fuel | Fusion power |
| 3 First stars | Cultured food | Starsteel | Antimatter | Star power |
| 4 Galaxy | Replicated food | Neutronium | Exotic matter | Black hole power |

The owner has since decided: a planet's resources are unlimited, with no caps; only suited planets can go green, for good,
which gives less metal (rare metal least of all) and more food and people; people are grown, and spent to expand; buildings
feed the four bars and going green takes all four lines (air: energy, warmth: building, water: ships, life: people).

## The sum

- `made = districts of that kind x size x rich x 1.5^(stage - 1)`. Green: food x 2, metal / 3. Nothing runs down.
- `need = districts needed x size`.
- Size: camp 1, outpost 2, town 10, city 60, world 400, homeworld 2,500. Rich 3, fair 1, poor 1/3.
- Districts needed in this trial (the game's own are in [governors.md](governors.md), "Each line matters"), by size: food 1, 1, 2, 6, 12, 18; metal 0.5, 1, 1.5, 5, 10, 14; fuel 0.5, 0.5, 1, 3, 6, 8; energy 1, 1, 2, 4, 6, 9.
  (With the lower needs tried first, nothing was ever short after 2035 once mines no longer ran down.)
- Food, metal and fuel are shared along the routes. Energy is each colony's own: `(0.7 + power districts) x sun`, and from
  fusion on the same everywhere. Sun: Mercury 3, Moon 1, Mars 0.5, asteroids 0.33, Jupiter 0.1, Saturn 0.05.
- Growth is multiplied by the worst of 1, energy and food (made / need) and half of the metal gap. It never turns negative.
- The lower of the food and energy stages says how big a colony can get: a better stage opens the next size.
- People. Born: twice today's, and up to four times that as the lowest of a world's four green bars reaches 100. Arrivals no
  longer come from nowhere: `growthOf`'s `come` is only what a colony asks for. It is met from what the Earth sends (2,000 a
  month a backer) and from 3 in 1,000 a month of every city and world of his, smallest place first, and taken off the senders.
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
Run `BIRTH=2 KIDS=4 STEEP=2 BACK=2000 NEED='{"food":[1,1,2,6,12,18],"metal":[0.5,1,1.5,5,10,14],"fuel":[0.5,0.5,1,3,6,8],"energy":[1,1,2,4,6,9]}' node
scripts/space-age/play-money.mjs --who=steady --years=80`; for `--who=all` add `EACH=2` (a backer more every two years, not
five). `ECO=0` is the game as it is, `EARTH=0` takes away the Earth's goods. What stands on standard error is the economy.

- Steady: first city April 2028 (now October 2029), world January 2048 (January 2037), homeworld January 2062 (January 2046).
- All-in: September 2024 (April 2024), September 2032 (July 2029), January 2043 (April 2034).
- Steady is short of metal from 2048: Mars as a world needs more than the Moon and Ceres dig. Slowed, not stopped.
- Steady without the Earth's goods: the same first city and world, short of food 2019 to 2023.
- The pick is a steady homeworld at about 2065. `KIDS` (how much faster families grow on a green world) moves it most: at 3
  it came in 2085. The numbers go in `dials.js`.
- The Earth's price is `£1m x gap x (1 + gap / 1000)^2`. With the power at 1 it sold steady £4.1tn of metal for whole
  worlds; now £92bn in 80 years.
- With today's births and 1,000 a month from a backer, the first world came only in 2063: too slow.
- Regions, a separate sum: from 1bn people growing 6% a year and sending 2%, region n costs 100m x (1 + n / 10) people:
  22 begun after 50 years, 72 after 100, 480 between 200 and 225. At a flat 10m each all are begun within 50 years.
- The pretend player builds what is short, so the earlier steady city is its doing, not easier rules.
- Not in the trial: pirates, factions, ships that use up fuel (fuel is counted, but slows nothing), rocket fuel from the
  Earth, reaching the place, crews for mines and ships, robots, rare metals.
