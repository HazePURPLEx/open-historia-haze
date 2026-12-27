# A hundred years of space, played by script

By "Build the galaxy map", 27 December 2026, on top of `space/one-map` `e654399fc`. Not in the test version yet; jj hasn't seen it.

Three players begin a new game of Rise to Power on 1 January 2016 and play to 2116:

- **Careful** (`steady`): £150 million and £5 million a month from the Earth. He puts about a third of what he has into space.
- **Rich** (`all`): the same start with £20 million a month. Every line of research goes at once, and nearly all he has goes up.
- **Governors** (`governors`): starts like the careful one, puts a governor in every place and does only what nobody else can: the first bases, an Ark now and then, a door.

These are scripts: they answer every question at once and never want to look at anything. A person will be slower, and will do odder things.

```bash
node scripts/space-age/long-game.mjs --who=steady          # or all, or governors: 3 to 5 minutes each
node scripts/space-age/long-game.mjs --who=all --years=25 --json=out.json --keep=some/folder
```

## What the first play showed, and what was done

| What was wrong | What was done |
| --- | --- |
| Metal was made 5 to 33 times over from year 25 on and was never short | Towns and bigger need far more of it (`needs.building`), worlds and homeworlds more food and water (`needs.people`) |
| A question he never answered held its place among the two a month for good. Two asks from countries in 2016 kept every other question away for a hundred years | It holds its place for 90 days (`ASK_DIALS.counts`). It can still be answered after that |
| "Study it" made all research a tenth quicker, for ever, each time | 2% (`ASK_DIALS.mind`) |
| Pirates were gone for ten years once he had beaten them, and by then goods between stars take no time, so nobody met them twice | Five years (`PIRATE_DIALS.quiet`, 60 months, was 120) |
| Ten years took 56 seconds for the rich player at the end | An Ark on a road of ten days or less set off again and again, and the skip stopped for each trip. After its first trip it waits for the first of the month |
| Found after the factions and regions were joined: a colony that had gone on to ten lands made ten times as much and needed no more than one land | It needs as many times over what it makes as many times over |

## Before and after

Before: `space/one-map` `088c1f563`. After: this branch, which also has the factions, the regions of every world and the Earth's maps, so not every difference is from here.

| Player | Years | Metal made for each needed | He holds | Ten years take |
| --- | --- | --- | --- | --- |
| Careful | 50 | 5.87, now 1.97 | £10tn, now £3.1tn | 8 s, now 6 s |
| Careful | 100 | 10.59, now 2.11 | £11tn, now £51tn | 16 s, now 7 s |
| Rich | 50 | 10.18, now 1.86 | £868bn, now £2.3tn | 28 s, now 13 s |
| Rich | 100 | 11.24, now 1.49 | £15tn, now £16tn | 56 s, now 33 s |
| Governors | 50 | 33.06, now 1.88 | £581bn, now £947bn | 6 s, now 7 s |
| Governors | 100 | 18.64, now 1.98 | £5.4tn, now £16tn | 15 s, now 8 s |

The times are with three plays running at once on a slow machine; alone they are shorter.

## Not mended: money late in the game

With the research as it is, the careful player holds £19tn at 75 years and £51tn at 100, and the rich one £16tn. For the careful one and the one with governors that is more than before. The only thing that size is a door to another region. Late research costs next to nothing beside it.

I tried dearer research, and put it back: `TREE_DIALS` belongs to "Build the space technology tree", whose new days and costs (`741fc0803`) wait to be joined. The trial, for them to use or not:

- `costs: [1e6, 4e6, 1.6e7, 4e7, 1.5e8, 1e9, 5e9, 2.5e10, 6e10, 1.2e11]` (the last five are 4 to 17 times dearer), and `days` for the last three levels 240,000, 450,000 and 800,000.

| He holds, careful | 50 years | 75 | 100 |
| --- | --- | --- | --- |
| As it is on this branch | £3.1tn | £19tn | £51tn |
| With the new research of `741fc0803` merged in | £2.9tn | £13tn | £46tn |
| With the dearer research of the trial | £2.4tn | £4.1tn | £6.4tn |

With the trial he also opens fewer doors (29 regions at 100 years, not 52), and has 72 finds at 50 years, not 78.

## Not mended: the quiet after about 2076

- Every player has made nearly all the finds he ever will (78 to 81) by year 50. From then on it is steps past the end of a line, regions and doors.
- The careful player and the one with governors have 11 to 28 new things in ten years after 2076, where the ten years from 2046 have 139 and 136. The longest with nothing new is about 2 years. The rich one has 38 to 50.
- The dearer research didn't mend it: there the longest was 3.1 years. It wants something new to do, not a number.

## What else the tables show

- **Pirates have a short life.** Two to five raids in a hundred years, all before 2041. Once First Wormhole is found goods take no time between stars, so there is no road to rob and no need of a Cruiser. A suggestion, not built: pirates in regions far from any door.
- **Ships run short late for the rich one** (2106 to 2115) and with governors in the 2060s. That is the one line that still pinches at the end by itself.
- **Governors never replace a district** on a full colony. Some colony or other of theirs is short of energy nearly every year from 2055 to 2070, while the Sun as a whole has enough. For "Plan how Earth feeds space".
- **The save doesn't grow without end.** The Sun's lands are full by about year 50. After that it is a colony for each new star, about 4 KB each. Space is 380 to 400 KB of 1.9 MB at 100 years, 870 KB of 2.4 MB for the rich one with 168 colonies.
- **A skip of ten years** takes 7 to 8 seconds at 100 years, and 33 for the rich one. It grows with his colonies.

## The numbers changed in `dials.js`

| Number | Was | Is |
| --- | --- | --- |
| `ECONOMY_DIALS.needs.people` | 1, 1, 2, 6, 12, 18 | 1, 1, 2, 6, 20, 40 |
| `ECONOMY_DIALS.needs.building` | 0.5, 1, 1.5, 5, 10, 14 | 0.5, 1, 6, 30, 65, 90 |
| `PIRATE_DIALS.quiet`, in months. No script goes and beats them, so the tables don't show this one | 120 | 60 |
| `ASK_DIALS.counts` | none, it held its place for good | 90 |
| `ASK_DIALS.mind` | 10, in `choices.js` | 2 |

`ASK_DIALS.mind` touches the pace of finds a little, so it is for the technology tree's thread to say no to.

## Changed outside `dials.js`

- `fleets.js`: the Ark that waits for the first of the month (`ARK_WAITS`). A year in one skip and in 365 still come to the same.
- `economy.js`: a colony on several lands needs as many times over.
- `waits.js`, `programmes.js`, `choices.js`: what counts among the two a month.
- `nextUp.js`: the row about pirates goes once no road of his takes time.

## A skip with a raid in it, in the game

Three months from 1 January 2016 with the pretend AI, in Chromium at 1920x1080 and in Firefox 162 at 1366x768. Both times "What changed for you" said: "Pirates took 53.4 loads of starsteel on the road from the Sun to Tau Ceti. Nobody was hurt." Everything saved of the space age was the same as the script's. No errors on the page in Firefox. Undo gave back the whole of `world.json`, as compared in Chromium.

In Chromium the page went white once, after the skip was worked out: the development server had found a library it hadn't packed yet and reloaded every page. It doesn't happen in a built game, and the skip was saved.

## For the update notice (not in `notes.js`)

- Towns and cities in space need much more metal as they grow, so mines matter all the way.
- A question you leave unanswered no longer keeps other news from reaching you.
- Long time skips with many colonies are quicker.

No new strings for the catalogue.

## When this is joined

`scripts/space-age/play-money.mjs` was changed here and in `741fc0803`, and will clash: theirs has the players `new` and `rich` and `--finds`, this one has `governors` and what `long-game.mjs` asks of it (`PLAYERS`, `begun`, `act`, `holds`, `pounds`, `people`). Keep both. `tree.test.js` clashed too, in a trial copy made before I put that test back as it was.

## Every table

### Careful

| First | When |
| --- | --- |
| Hydroponics | 2016-11 |
| Titanium | 2017-02 |
| base | 2018-02 |
| colony | 2018-02 |
| Fusion fuel | 2020-12 |
| Fusion power | 2020-12 |
| town | 2023-01 |
| another star | 2023-09 |
| region | 2023-09 |
| Star power | 2027-10 |
| Antimatter | 2028-04 |
| Cultured food | 2028-07 |
| city | 2033-01 |
| Starsteel | 2034-07 |
| Exotic matter | 2037-01 |
| green world | 2037-10 |
| Replicated food | 2038-04 |
| Neutronium | 2042-01 |
| Black hole power | 2042-01 |
| second region | 2044-07 |
| world | 2047-01 |
| homeworld | 2054-01 |
| full region | 2094-07 |

| After | Colonies, stars | People | Regions, full | Found | Comes in a year | Goes out | Spent on building | He holds | A door costs | Made for each needed: people, building, ships, energy | Save: space, all | Month, year, ten years |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 10 | 6, 3 | 19k | 1, 0 | 41 | 25bn | 6.3bn | 10bn | 14bn | 80bn | 1.18, 5.59, 1.52, 1.17 | 53, 1532 KB | 38, 599, 3011 ms |
| 25 | 16, 6 | 2.8m | 1, 0 | 66 | 374bn | 85bn | 68bn | 1.6tn | 80bn | 4.03, 3.28, 2.08, 1.44 | 110, 1590 KB | 60, 674, 7364 ms |
| 50 | 59, 12 | 148.0bn | 14, 0 | 78 | 950bn | 207bn | 1.5tn | 3.1tn | 1.7tn | 2.01, 1.97, 0.97, 1.38 | 331, 1812 KB | 44, 744, 6049 ms |
| 75 | 64, 17 | 991.3bn | 32, 0 | 78 | 1.9tn | 161bn | -1.9bn | 19tn | 8.2tn | 1.98, 2.21, 1.1, 1.44 | 368, 1849 KB | 42, 755, 6515 ms |
| 100 | 69, 22 | 1390.7bn | 52, 14 | 78 | 2.6tn | 163bn | 150bn | 51tn | 21tn | 2.12, 2.11, 1.12, 1.52 | 397, 1877 KB | 47, 843, 7238 ms |

- People short: never. From the Earth: 2020
- Building short: never. From the Earth: 2018, 2021 to 2022
- Ships short: 2064. From the Earth: 2018 to 2023, 2064 to 2070
- Energy short: 2022 to 2025, 2033, 2039, 2044, 2048 to 2049, 2051, 2055 to 2063. From the Earth: never
- Told: life 1175, power 287, stage 238, choice (wish) 219, built 213, wish 187, found 128, choice (dig) 127, dug 125, country 85, ask 81, crop 76, colony 56, region 32, storm 30, choice (rich) 21, world 14, faction 12, idea 12, star 9, choice (sea) 8, fetched 6, raid 5, choice (runner) 3, traded 2, you 2, pirates 2, full 2, vault 1, reached 1, landed 1, galaxy 1
- Longest with nothing new: 2.0 years from 2108-07; 2.0 years from 2112-06; 2.0 years from 2087-09; 1.4 years from 2103-05; 1.3 years from 2091-02; 1.2 years from 2096-02
- New things a ten years: 58, 41, 81, 139, 115, 45, 28, 19, 20, 20

### Rich

| First | When |
| --- | --- |
| Hydroponics | 2016-11 |
| Titanium | 2017-02 |
| base | 2017-08 |
| colony | 2017-08 |
| Fusion fuel | 2019-12 |
| Fusion power | 2019-12 |
| another star | 2022-12 |
| region | 2022-12 |
| town | 2023-01 |
| Star power | 2025-04 |
| city | 2025-10 |
| Antimatter | 2025-10 |
| Cultured food | 2027-04 |
| Starsteel | 2031-10 |
| green world | 2033-10 |
| Exotic matter | 2034-01 |
| Replicated food | 2035-04 |
| world | 2037-07 |
| Neutronium | 2038-10 |
| Black hole power | 2038-10 |
| second region | 2041-04 |
| homeworld | 2044-04 |
| full region | 2090-01 |

| After | Colonies, stars | People | Regions, full | Found | Comes in a year | Goes out | Spent on building | He holds | A door costs | Made for each needed: people, building, ships, energy | Save: space, all | Month, year, ten years |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 10 | 10, 3 | 91k | 1, 0 | 46 | 28bn | 8.1bn | 12bn | 12bn | 80bn | 1.89, 1.78, 1.35, 1.39 | 62, 1545 KB | 38, 586, 4663 ms |
| 25 | 54, 9 | 134.5m | 1, 0 | 75 | 680bn | 94bn | 11bn | 1.1tn | 80bn | 4.97, 3.57, 1.53, 2.05 | 214, 1698 KB | 73, 1294, 14151 ms |
| 50 | 115, 37 | 695.3bn | 21, 0 | 81 | 1.5tn | 158bn | 1.7tn | 2.3tn | 3.6tn | 2.02, 1.86, 1.14, 1.36 | 606, 2091 KB | 73, 1316, 12526 ms |
| 75 | 145, 67 | 1998.6bn | 50, 1 | 81 | 2.6tn | 160bn | 4.9bn | 12tn | 20tn | 2.39, 1.63, 0.97, 1.39 | 748, 2233 KB | 116, 1893, 20199 ms |
| 100 | 168, 90 | 3002.8bn | 81, 23 | 81 | 3.4tn | 209bn | 569bn | 16tn | 50tn | 2.69, 1.49, 0.85, 1.45 | 872, 2356 KB | 175, 3481, 32581 ms |

- People short: never. From the Earth: 2018 to 2023
- Building short: 2033. From the Earth: 2017 to 2019, 2021 to 2022
- Ships short: 2058 to 2060, 2106 to 2115. From the Earth: 2017 to 2023, 2057 to 2060, 2105 to 2115
- Energy short: 2022 to 2026, 2028, 2033 to 2036, 2040 to 2041, 2046 to 2047, 2052 to 2066, 2068 to 2071, 2073 to 2076, 2078 to 2081, 2083 to 2086, 2088 to 2091, 2093 to 2096, 2098. From the Earth: never
- Told: life 1181, power 647, stage 498, choice (wish) 387, built 229, wish 193, found 131, colony 95, country 85, crop 78, ask 61, choice (sea) 61, region 49, storm 44, choice (dig) 37, dug 37, choice (runner) 36, spread 27, world 22, star 17, faction 12, choice (rich) 10, idea 9, fetched 7, traded 2, you 2, raid 2, full 2, vault 1, reached 1, landed 1, pirates 1, galaxy 1
- Longest with nothing new: 1.1 years from 2019-11; 1.0 years from 2087-12; 1.0 years from 2106-12; 0.9 years from 2099-03; 0.8 years from 2083-03; 0.8 years from 2100-08
- New things a ten years: 74, 74, 202, 162, 152, 62, 49, 38, 50, 38

### Governors

| First | When |
| --- | --- |
| Hydroponics | 2016-11 |
| Titanium | 2017-09 |
| base | 2017-09 |
| colony | 2017-09 |
| Fusion fuel | 2021-04 |
| Fusion power | 2021-04 |
| town | 2023-01 |
| another star | 2024-03 |
| region | 2024-03 |
| Star power | 2028-04 |
| Antimatter | 2028-07 |
| Cultured food | 2030-01 |
| city | 2032-01 |
| Starsteel | 2034-04 |
| Exotic matter | 2037-07 |
| Replicated food | 2038-10 |
| green world | 2039-01 |
| Neutronium | 2042-04 |
| Black hole power | 2042-04 |
| world | 2044-07 |
| second region | 2044-10 |
| homeworld | 2051-07 |
| full region | 2096-01 |

| After | Colonies, stars | People | Regions, full | Found | Comes in a year | Goes out | Spent on building | He holds | A door costs | Made for each needed: people, building, ships, energy | Save: space, all | Month, year, ten years |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 10 | 6, 3 | 13k | 1, 0 | 42 | 8.9bn | 2.0bn | 5.0bn | 2.5bn | 80bn | 0.75, 5.32, 1.6, 1.13 | 43, 1514 KB | 23, 354, 3082 ms |
| 25 | 20, 8 | 3.8m | 1, 0 | 65 | 97bn | 77bn | 9.2bn | 272bn | 80bn | 3.7, 3.41, 2.01, 1.58 | 90, 1563 KB | 52, 676, 8216 ms |
| 50 | 62, 15 | 201.9bn | 5, 0 | 78 | 539bn | 204bn | -628m | 947bn | 360bn | 1.9, 1.88, 0.86, 1.16 | 313, 1786 KB | 44, 945, 7004 ms |
| 75 | 67, 20 | 1136.2bn | 17, 0 | 78 | 1.1tn | 156bn | -438m | 7.2tn | 2.4tn | 2, 2.07, 1.01, 1.3 | 350, 1823 KB | 43, 849, 7050 ms |
| 100 | 72, 25 | 1659.8bn | 31, 6 | 78 | 1.6tn | 156bn | -738m | 16tn | 7.7tn | 2.25, 1.98, 1.02, 1.39 | 379, 1852 KB | 52, 864, 7562 ms |

- People short: 2036. From the Earth: 2019 to 2020, 2025 to 2026
- Building short: 2022. From the Earth: 2017, 2021 to 2022
- Ships short: 2063 to 2070. From the Earth: 2021 to 2023, 2062 to 2080, 2098 to 2104, 2108 to 2109
- Energy short: 2022, 2024 to 2027, 2032, 2034, 2038, 2040 to 2041, 2044, 2049, 2051, 2055 to 2070. From the Earth: never
- Told: life 1180, choice (wish) 278, stage 244, wish 186, found 121, choice (dig) 110, dug 108, country 85, ask 71, crop 70, colony 59, built 47, storm 34, power 22, choice (rich) 18, region 17, world 16, idea 13, faction 12, star 12, choice (sea) 10, fetched 9, landed 5, choice (runner) 3, raid 3, you 2, pirates 2, vault 1, reached 1, galaxy 1, full 1
- Longest with nothing new: 2.2 years from 2095-10; 1.6 years from 2085-07; 1.5 years from 2098-03; 1.5 years from 2076-12; 1.4 years from 2099-09; 1.3 years from 2106-02
- New things a ten years: 56, 38, 98, 136, 109, 47, 25, 21, 16, 11
