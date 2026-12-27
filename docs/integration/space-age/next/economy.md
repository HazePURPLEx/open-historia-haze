# The space economy: a design for the one space plan

27 December 2026. A design only: nothing of it is built, and the owner has not seen it yet. It goes into Claude G's one plan together with "How Earth feeds space", which the owner has approved. What the owner still has to say yes to is listed at the end.

## In short

Today everything up there turns into pounds from the Earth, and no place in space needs another. In this design **each world makes something the others need, and he spends it on one big thing at a time that he picks.** Money stays as it is. Goods come on top, and money can buy them.

## What there is today (read in the code)

| What | What it does now | What is missing |
|---|---|---|
| Works, Mine, Park (`colony.js`) | Pounds each month, sold to the Earth, less for each more (`market.js`) | It makes no difference which world they stand on, but for a quarter more on the right ground |
| Farm, Water | Make their own colony cheaper to keep | Never leave the colony. Water also saves fuel for a fleet that calls there |
| Mine | Cheaper building in its own colony | Its metal goes nowhere |
| Freighters (`fleets.js` `LOAD`) | A fixed sum for each trip, by how far away the place is | The same load comes from a camp of six and from a city |
| Metal from the asteroids, power stations (`sales.js`) | Sold to countries, who come to need him | The one real link, and it only goes to the Earth |
| Money | Ships, stations, research, doors | A steady player holds £1.6tn in 2040 and £20tn in 2100 (`numbers.md`) |

## The five goods

| Good | Made by | The worlds that are best at it |
|---|---|---|
| **Food** | Farm | Mars, Venus (gardens in the clouds), any green world |
| **Fuel** | Water | The Moon's poles, Jupiter's ice moons, Saturn's Titan |
| **Metal** | Mine | The asteroids |
| **Machines** | Works | Mercury: iron, and the strongest sun |
| **Helium** | Any Mine there makes it as well | Uranus, Neptune, Pluto, and giants round other stars |

- A world makes **three times as much** of what it is best at. That is what each world is for. Its other districts work as they do now.
- On the Moon and Mars the ground he picks decides (`spots.js`), so a second colony there can be for something else.
- A bigger colony makes more: camp 1, outpost 2, town 10, city 60, world 400, homeworld 2,500 for each district.
- Laboratories, parks, garrisons, ports and air works stay as they are. They are not goods.

## How he plays it

1. **He picks one thing to build.** "Mars into a city." The page shows what it takes, as up to five bars, and which world each comes from.
2. **His worlds fill the bars by themselves,** month by month. A place counts once one of his Freighters trades with it. One line is enough, however much it makes.
3. **What is short, the Earth sells,** with one press: "Buy the rest, £2.4bn". The more he buys at once, the dearer each load. This is what money is for.
4. **It is done, and he picks the next.** If he picks nothing, it goes on to his smallest colony by itself.

There is no store to look after, no price list, no route for each good and nothing to keep in balance. If he leaves it all alone, his game goes as it goes today.

**Goods never lock anything he can do today.** They make it come sooner or cost less. Only the new great works need them.

## What goods are for

| What he picks | What it takes | What he gets |
|---|---|---|
| **A colony's next size** | Food, fuel, metal, machines | It grows twice as fast until it is that size |
| **Ships** | Metal and machines | A batch of them for half the money |
| **A door to a region** | Helium, and more for each region he holds | The door for half the money |
| **A region of the galaxy** | The one good it lacks, by its number | It fills twice as fast |
| **A great work** | A lot, from at least three worlds | Something there is no other way to get |

**Three great works to begin with**, each seen on the map for as long as it stands:

- **The Sky Lift.** It stands at his own launch site, close to the equator, so the Atlas matters to the very end. Every launch costs a tenth of what it did.
- **The Long Road.** Fuel stations from Mercury to Pluto. Every ship between his worlds turns round without waiting, and fleets cost half as much to run.
- **The Great Ring.** A ring round a homeworld of his. It has room for a billion people, and docks that build ten ships at a time.

## The Earth

- It helps and is never needed: every good is made in space as well. In the trial, playing without it, the first city comes ten months later and the fourth fifteen.
- From the approved plan: a backer who gives **factories** sends machines each month as well. A backer who sends **people** works as planned. Countries still buy power and metal, and come to need him.
- The "What you need next" card and this page are one thing. The card shows what he is building and what is missing, on every map.

## The joined map

- One thin line for each trade, with small dots in the colour of the good. Each world shows the picture of what it is best at from day one, before he has been there, so that he sees why he would go.
- What he is building stands at the top, with its bars. Pressing a bar goes to the world it comes from.
- Under Reduce motion the dots stand still.

## The factions

- **On strike:** their places send no goods for those 90 days. **Happy:** a quarter more goods, as with money.
- **Gone:** a fifth still comes as trade, as job 4 has it.
- One more wish for the list: a company asks to run one of his trade lines, for a share.

## The trial

A script plays the game's own functions for 34 years (`economy-trial.diff` beside this page, and `economy-trial.mjs`, which goes in as `scripts/space-age/eco.mjs`). It has colonies growing and buying from the Earth. It leaves out ships, doors, regions, great works, helium, factions and backers, and takes every colony as reached by a Freighter. The robots choose what is built, so nobody planned these worlds.

| Steady player | Today | With goods | Goods, but nothing from the Earth |
|---|---|---|---|
| First town | January 2024 | October 2023 | January 2024 |
| First city | October 2029 | September 2028 | July 2029 |
| Four cities | October 2037 | April 2033 | July 2034 |
| First world of ten million | January 2037 | July 2034 | April 2035 |
| Longest with nothing new | 969 days | 601 days | 768 days |

- One thing to build takes from a season or less, with the Earth's help, to a little over three years.
- The Earth sold £120bn of goods in those 34 years, most of it for cities growing into worlds.
- Three times as fast instead of twice made the first city another fourteen months sooner. **Twice is my pick,** so that colonising stays work.
- The wait of 562 days from March 2020 stays. It falls before the first colony, and the Earth plan's backers and the Sky Lift have to fill it.
- The robots build far too many factories: ten times as many machines as metal by 2040. What they choose has to follow what he is building.

## What it costs

- **Speed:** the sums a month needs are kept already. The same 34 years took 15 seconds with it and 14 without, each run once.
- **The save:** what he is building, about 150 characters, and one short row for each great work. It doesn't grow with time.
- **The AI:** nothing is sent. Telling the Advisor to build something would need a rule in its text. That is measured and shown to the owner first, like the factions' facts.
- **Old games** open as they are, with nothing picked.
- **Same result however a skip is cut:** goods are counted on the first of the month, as settlers are.

## For whoever builds it

- `goods.js` for the sums and one key, `age.building`. A group `GOODS` in `dials.js` for every number.
- `growthOf` takes the doubling. `chooses` (what robots build) reads what he is building.
- Order: after the joined map and the factions. First the goods and colonies' sizes, then ships and doors, then the great works, then regions.
- Still to be tried in numbers before it is built: ships, doors, helium, regions and the great works.

## What the owner has to say yes to

1. Five goods, each world best at one.
2. One big thing at a time that he picks, filled by itself, with the Earth selling what is short.
3. Goods make things sooner or cheaper, and lock nothing he can do today.
4. The three great works.
