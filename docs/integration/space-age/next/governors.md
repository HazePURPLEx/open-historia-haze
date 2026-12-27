# Governors, and what they do by themselves

**New here? Read [economy-and-governors.md](economy-and-governors.md) first.** This page keeps what was measured and seen.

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
| Automatic | Builds up to 10% of it at once, begins colonies on the best free region (`freeBest`, spread.js), opens supply routes, chooses which find is dug first and sends a Cruiser of their own against pirates. |

Always asked for, until he has answered it for good: making a world green, and settling a new star. A no is remembered for two years, and takes 4 off their loyalty. A question left open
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

Seen later, in Chromium: a region's card with its governor, and two supply routes that governors opened, food one way and metal the other ([picture](governors/region-and-route.webp)). Not seen: Firefox.

# Ground, growth and needs, after the play-test

- **Plots** open one by one from a town on, each at about a quarter more people than the one before (`PLOT_DIALS`). A town had 19 at once and then nothing for
  years; now it begins with 10 and has 28 as it becomes a city, 48 as a world and 61 as a homeworld. The colony's card says at how many people the next opens.
- **Growth** is slower above a town: children are 55%, 42% and 32% of what they were in a city, a world and a homeworld (`PEOPLE_DIALS.slower`).
- **Needs** of big places are higher, up to three times for a homeworld (`ECONOMY_DIALS.needs`). How they were set: "Each line matters" below.
- **What a governor builds** is a mix. A world called a Factory still has most Works, 18 of 61 plots where it had 28.

By `long-game.mjs` on `space/one-map` `371a65c5a` with the numbers of today, the first colony is a city in July 2028, a world in January 2047 and a homeworld (a billion people) in
**July 2066** for the careful player; July 2030, July 2046 and January 2063 where governors do it all; October 2028,
January 2047 and January 2065 for the rich one. Money hardly brings the first homeworld nearer: people set the pace. It brings more of everything, 148 colonies and 245bn people in 2090 to the
careful player's 67 and 121bn. The pick, as the owner was told, is about 2065. The script looks twice a year by then.
`PEOPLE_DIALS.slower` moves it most: 0.1 less on each of the three is about three years later.

# Each line matters

Before this metal never ran short after 2023, food never after 2030, and fuel for thirty years on end. Now, with one skip after another for a hundred years:

| Less made than needed, for a tenth of his people or more | Careful | Governors do it all | Rich (80 years) |
| --- | --- | --- | --- |
| Food | 2018 to 2021, 2028, 2065, 2092 to 2093 | 2018 to 2023, 2030, 2064, 2093 | 2017 to 2020, 2023, 2028, 2094 |
| Metal | 2018 to 2021, 2069 | 2018 to 2022, 2089, 2091 | 2017 to 2023, 2064 to 2067 |
| Fuel | 2018, 2069 | 2018, 2056, 2090 to 2091, 2093 | 2017 to 2020, 2023, 2064 to 2066 |
| Power | 2018 to 2021 | 2018 to 2022 | 2017 to 2023, 2028, 2066 |

After the first years the careful player and the governors put every one of them right within two years. The rich one takes up to four from 2064 on, as forty stars grow at once. Hardly anybody goes without meanwhile, as what is in store lasts that long. Power is each colony's own: some small place is
short of it in most years, and mends it. Food is short as the first worlds become homeworlds, metal and fuel as the next ones do.

What it took:

- **Needs** (`ECONOMY_DIALS.needs`), camp to homeworld, in districts: food 1, 1, 2, 9, 27, 55; metal 0.5, 1, 2, 8, 25, 43; fuel 0.5, 0.5, 1, 4, 8, 13; power 1, 1, 2, 5, 10.5, 17. A colony on several
  lands needs as many times over, which came from "Build the galaxy map" and stays. Works make a fifth of a mine's metal, not half (`lines.js`), and a district takes twice the metal.
- **A mine takes no metal**, so that whoever has none can always begin.
- **Governors stop building what there is plenty of** (`plenty`, a fifth more than is needed) unless it is what the place is for, and count what is on its way at every other colony, so that forty of
  them don't all build the same (`spare`, `soon`).
- **With every plot built on, they give up what there is too much of for what runs short**, one at a time: `spareIn` in `economy.js`. What goes must leave a little more than is needed (`leaves`), and
  what the place is for keeps a fifth of its plots (`keeps`). By hand, the colony's card points at the same plot and says why.
- **Once goods go from star to star at no cost, each world makes what it is rich in**: they look at everything in reach of one store (`sharedFlows`), where each star used to farm and dig for itself on
  poor ground, and lived short for good.

To look again: `node scripts/space-age/long-game.mjs --who=steady` (or `governors`, `all`), the lines "made is less than is needed". `play-money.mjs` says for each year how many of each were begun.

# What a big empire asks of him

Counted by `scripts/space-age/presses.mjs`: the governors' game of `play-money.mjs` after fifty years, 62 colonies, every governor on Automatic, played on for five years a month at a time. Whatever waits is answered, then the next skip.

| What asked for a press | Before | Now | Now, each kind answered for good | A real choice? |
| --- | --- | --- | --- | --- |
| People up there want goods | 10 | 10 | 1 | The first time. After that the same answer |
| Which of two finds is dug first | 8 | 1 | 1 | Not where a governor has a goal: they choose |
| A world to be made green | 3 | 3 | 1 | Yes, it is for good; or once for all of them |
| Two colonies want the same find | 2 | 2 | 1 | Hardly |
| A sea wants a name | 2 | 2 | 1 | Only for whoever likes naming |
| A faction wants a say | 1 | 1 | 1 | Yes |
| Who governs a new town | 1 | 1 | 1 | Once |
| A new star | 1 | 0 | 0 | Yes. None came up in the second play |
| **All** | **28** | **20** | **7** | |
| **A month** | **0.47** | **0.33** | **0.12** | |

- Never more than two on one day. In 45 of 61 skips nothing asked; with standing answers in 55.
- In a smaller game (20 colonies, 2041) 28 things asked in five years, seven of them countries: with standing answers 6.
- "What you need next" said that pirates were after his loads on 53 of 61 skips. A governor sees to it now: once. Short of power: 7, now 1.
- What he does unasked, for a game that goes on growing: about 23 presses in the five years, each his own idea.
- What a country asks stands in the same list as everything else now, and no longer on a card of its own.

![Three things to decide, with the tick that answers for good](governors/decide.webp)
![What he always answers](governors/always.webp)
![What they did for him, on a region's card](governors/did.webp)
