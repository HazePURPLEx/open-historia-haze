# Governors, and what they do by themselves

Each world, each star and each region of the galaxy has a post. A person holds it, or an AI, or nobody. Whoever holds it builds there as far as the
player's switch lets them. Every number is in `GOVERNOR_DIALS` in `src/runtime/space/age/dials.js`.

![Choosing who governs Mars](governors/choose.webp)
![Mars on Automatic](governors/mars.webp)
![A governor promoted from a world to its star](governors/star.webp)

## Where a player finds it

- "What you need next" on the Earth's card says "Choose who governs Mars" as soon as there is a colony, and leads to that world's card.
- The same card, "Who governs ...", is on a colony (People), a world, a star, the Sun and a region of the galaxy.
- What a governor asks stands first on the Earth's card and the Sun's, under "For you to decide". The number on the Space button counts it.
- In chat or as an Action: a line `run by`, with the world and the name.

## Who

- **Somebody he knows**, **somebody who lives there** (three grown-ups for every five years, made from the world's name and the year, so nothing is saved
  until one is chosen), or **an AI**.
- A person is good at one line or at money: 15% more of it wherever they govern. They have loyalty from 0 to 100, are paid, grow old and are followed by a
  local. Some want to rise.
- An AI is steady. It takes 5% more power, and people have 5% fewer children.
- After a year on a world somebody can be promoted to its star, and then to its region. Their old post is empty then, and goes by the new one's switch.

## What they do

| Switch | What it does |
| --- | --- |
| By hand | Nothing. |
| Help me (the first) | Builds what costs no more than 1% of what he holds. Asks before a new colony or a supply route it takes. |
| Automatic | Builds up to 10% of it at once, begins colonies on the best free region (`freeBest`, spread.js) and opens supply routes. |

Always asked for: making a world green, and settling a new star. A no is remembered for two years, and takes 4 off their loyalty. A question left open
costs nothing.

Three more settings: what they work towards, how much they may spend a month, and how many new colonies they may begin. Each is taken from the post itself,
or else from the star's, or else from the region's (`ruleAt`, governed.js).

Round another star a world stays one colony however many regions it spreads to: `lands: [{ id, on }]` on its row, and it makes and needs that much more
(`wideOf`, standing.js).

All that governors build in a month is one line in his books: "Built by your governors: 3 districts".

## For other parts

- `age.posts`: `{ <key>: { run, since, who, loyal, mode, goal, spend, spent, more, may, green } }`. The key is a world's, `s:<star>` or `r<region>`.
- `governedReport(was, now, place)` in governors.js: what changed on one world between two days, for the one report a planet.
- `ledBy(world, place, line)` and `aiAt(world, place)`: what a governor does to a sum. economy.js and colony.js use them.
- What the AI is told is as it was: who governs a world, by name, where it said "run by" before.

## How it was checked

- `governors.test.js`; a year in one skip and in 365 is the same; Undo.
- In the browser with a stand-in AI: choosing, a skip of a month and one of three, answering, promoting a world's governor to its star. After Undo the whole
  saved world was the same to the byte.
- Ten years, 40 colonies, all on Automatic: 6.5 s, as they grow to 119. By hand: 1.1 s.
- The same game for ten years from 2031 with £60bn, a city on Mars and a town on the Moon: by hand £25bn left; Help me £98bn; Automatic £105bn.

Not seen in the browser: a supply route opened by a governor, a region's card, Firefox.

# Ground, growth and needs, after the play-test

- **Plots** open one by one from a town on, each at about a quarter more people than the one before (`PLOT_DIALS`). A town had 19 at once and then nothing for
  years; now it begins with 10 and has 28 as it becomes a city, 48 as a world and 61 as a homeworld. The colony's card says at how many people the next opens.
- **Growth** is slower above a town: children are 85%, 70% and 50% of what they were in a city, a world and a homeworld (`PEOPLE_DIALS.slower`).
- **Needs** of big places are higher, up to three times for a homeworld (`ECONOMY_DIALS.needs`).
- **What a governor builds** is a mix. A world called a Factory still has most Works, 18 of 61 plots where it had 28.

`scripts/space-age/play-money.mjs --who=steady,all --years=65`. The first colony on Mars reaches:

| | Steady | All-in |
| --- | --- | --- |
| City (50,000) | June 2028 | October 2026 |
| World (10m) | August 2048 | March 2042 |
| Homeworld (1bn) | August 2066 | August 2058 |

All colonies together, before the change and now:

| Year | Steady, before | Steady, now | All-in, before | All-in, now |
| --- | --- | --- | --- | --- |
| 2040 | 1.9m | 2.2m | 30.9m | 10.3m |
| 2050 | 43.9m | 31.9m | 2.1bn | 239m |
| 2060 | 3.0bn | 661m | 53bn | 4.1bn |
| 2070 | 89bn | 11bn | 389bn | 45bn |

"Before" is from before factions, other countries' bases and warp from star to star were joined, so not all of the difference is these numbers.

A homeworld comes at about 2065 for a steady player, as the owner was told. With `slower` at 0.9, 0.8, 0.6 it is July 2063; at 0.7, 0.5, 0.3 it is October 2076.
