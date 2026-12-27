# How research goes from a new game, and what the Research page says about it

All of it is in `src/runtime/space/age/dials.js` (`TREE_DIALS`, `RESEARCH`). The tables come from `node scripts/space-age/play-money.mjs --who=new,rich --years=10 --finds`, the game's own functions with no AI.

## What was wrong
Before this, a new player found a whole level of Earth on one day (five on 12 April 2016, five on 8 November), and then waited: the longest was 715 days. A very rich one found all of level 1 in 25 days and level 2 in 50 more, and later waited 526 days.

## What changed
- **A floor (`least`).** No find comes sooner than so many days after it is begun, whoever he is and whatever he spends: 60 at level 1, 90, 170, 270, 390, 540, 700, 900, 1,150, and 1,500 at level 10. Steps past the end of a line have it too.
- **Each line at its own length (`takes`).** Food and land takes 0.7 of its level's days, Energy 1.45, and so on, the floor included. So the lines no longer find something on the same day.
- **The middle nearer.** In space levels 3 to 9 take fewer days (4 to 8 about a third to two thirds of what they were), level 10 more, and levels 3 to 8 cost less (level 4 £30m a year for £40m, level 5 £60m for £100m). Earth's levels 5 and 6 are a little shorter and levels 3 to 6 cheaper: a normal player could not pay for all of it, and it went at half speed.
- **Steps past the end of a line** each take a tenth longer than the one before, not a quarter, so that there is still something to find after 60 years.
- The whole tree in space is some 150 years for a clever player at normal funding who has every line busy, where it was some 200.

## A new player
Nothing at first, then £200,000 a month more each month till it is £5m a month from what he has on Earth, and what space brings. Every line of Earth busy, all of space's once he has £50m. Never more than Normal; often Little, by what he can pay. No ring, so nothing from the Vault.

| Year | Finds | Which |
|---|---|---|
| 2016 | 12 | Better Seeds, Gene Reading, Rocketry, Helping Hands, Strong Glass, Better Batteries, Tower Farms, Reusable Rockets, Grown Organs, Thinking Machines, Life Support, Light Steel |
| 2017 | 7 | Power Roofs, Green Deserts, Orbital Dock, Quick Mending, Living off the Land, Robot Builders, Small Satellites |
| 2018 | 5 | Soft Armour, Orbital Works, Great Telescope, Ion Engine, Small Reactors |
| 2019 | 9 | Domes, Deep Probes, Sun Power, Town Charters, Nuclear Engine, No More Ageing, Robot Crews, Sky Mirrors, Moon Mines |
| 2020 | 5 | Star Map, Dark Factories, Clean Water Everywhere, Long Voyages, Shared Money |
| 2021 | 4 | Printed Houses, Moon Bricks, Fusion Engine, Asteroid Mines |
| 2022 | 8 | Star in a Bottle, Far Laboratories, Builder Ships, Air Makers, Open Courts, Turning Cities, Stronger Bodies, Lift Engine |
| 2023 | 3 | New Islands, Self-Building Machines, Machines That Learn |
| 2024 | 4 | Old Martian Water, Long Sleep, Ice Steering, Particle Ring |
| 2025 | 4 | Living Metal, Torch Engine, Free Harbours, Ark Ships |

The longest without a find: 210 days (from June 2024), then 204, 202 and 200. Over 25 years there is one year with none (2031).

## When each level is found

| Level of Earth | New player, first and last | Very rich, first and last |
|---|---|---|
| 1 | March to May 2016 | February to March 2016 |
| 2 | September 2016 to March 2017 | April to August 2016 |
| 3 | June 2017 to August 2018 | August 2016 to April 2017 |
| 4 | June 2019 to January 2022 | May 2017 to May 2018 |
| 5 | from November 2022, four of five by 2026 | April 2018 to November 2019 |
| 6 | after 2025 | October 2019 to February 2022 |

The very rich one begins with £10bn and £1bn a month, has a good laboratory, and has everything busy at Full. 28 finds the first year, 15, 12, 11, 9, 3, 9, 5, 5, 3; the longest without one 201 days. In a run of 60 years (with floors a little lower at levels 3 to 8) he still found something every year but two, and the longest wait was 659 days.

## When the four lines get better goods

| Line | Second good | New player | Very rich | Third good | Very rich |
|---|---|---|---|---|---|
| People | Hydroponics (Living off the Land) | September 2017 | April 2016 | Cultured food (City Gardens) | August 2019 |
| Building | Titanium (Orbital Works) | February 2018 | May 2016 | Starsteel (Star Metal) | August 2022 |
| Ships | Fusion fuel (Fusion Engine) | August 2021 | May 2018 | Antimatter (Antimatter Engine) | August 2020 |
| Energy | Fusion power (Fusion Engine) | August 2021 | May 2018 | Star power (Sun Swarm) | September 2019 |

In a run of 25 years the new player has the third goods in 2027 (Energy, People), 2028 (Ships) and 2034 (Building), and none of the fourth by 2041. The find is only the first half of it: a colony has to be there to make them.

## The Research page, seen as a new player at 1366 by 768
It said "Nothing under way" eight times over, and nothing about what to begin with or what it would give without pressing each. Now:
- **What opens better goods:** the next good of each of the four lines, what it is better than, and the find that opens it, to press.
- **Under way** has only what is under way. **You can begin these now** has one find for each idle line, how long it takes and what it does. Earth's page has it as well.
- **A white dot** on the tree marks each find that opens better goods.
- **Money that brings nothing is said:** under "How much you spend on it", and on a find's card, when it already comes as soon as it ever can. Full says "Up to twice as fast".

## For whoever joins this
`notes.js` and the catalogue were left alone, so `i18nCatalog.test.js` fails until these are in `catalog-en.json`. Nothing in the notice is made untrue by this. If it gets a line: "Each find takes its own time, so there is something new every few months."

New strings:

```json
[
 ". It opens better goods",
 "Opens better goods",
 "What opens better goods",
 ", better than",
 "Nothing yet. Each line can be on one find at a time.",
 "You can begin these now",
 "Up to twice as fast, for three times the money.",
 "All of these come as soon as they ever can",
 "It comes as soon as it ever can",
 "One of these comes as soon as it ever can",
 "already.",
 "All of these come as soon as they ever can with Normal already.",
 "All of these come as soon as they ever can with Little already.",
 "It comes as soon as it ever can with Normal already.",
 "It comes as soon as it ever can with Little already.",
 "One of these comes as soon as it ever can with Normal already.",
 "One of these comes as soon as it ever can with Little already.",
 "All of these come as soon as they ever can.",
 "It comes as soon as it ever can.",
 "One of these comes as soon as it ever can.",
 "As soon as it can be, whatever you spend.",
 "You have found all there was to find here. It goes on in steps, for ever: each takes a little longer than the one before, and gives a little.",
 "{{name}}: {{value}}. It opens better goods",
 "{{good}}, better than {{instead}}",
 "{{line}}, put aside",
 "Up to twice as fast, for three times the money. {{value}}",
 "{{full}} of these come as soon as they ever can",
 "{{full}} of these come as soon as they ever can with Normal already.",
 "{{full}} of these come as soon as they ever can with Little already.",
 "{{atOnce}} of these come as soon as they ever can."
]
```

No longer used by this page (look whether another still does):

```json
[
 "Nothing under way",
 ", and a step past it",
 ", and {{had}} steps past it",
 "Twice as fast, for three times the money.",
 "Twice as fast, for three times the money. {{value}}",
 "You have found all there was to find here. It goes on in steps, for ever: each takes a quarter longer than the one before, and gives a little."
]
```
