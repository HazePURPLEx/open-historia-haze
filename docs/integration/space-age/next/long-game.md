# A hundred years of space, played by script

**Read this first (27 December, 20:10).** The tables below are the FIRST play, of the afternoon. The numbers have changed since: the second play is in [far-pirates.md](far-pirates.md), and **the newest, with the great works, in [great-works.md](great-works.md)**. What this page is still good for is how to play it, what was mended and why.

## For whoever works on it
- `scripts/space-age/play-money.mjs` holds the players (`PLAYERS`) and what each does on a day (`act`). `long-game.mjs` plays them for a hundred years and writes the tables. No AI and no browser.
- **Whatever is added to space that a player would do must be added to `act`,** or the script plays a game without it. `--works=no` leaves the great works out, to see what they are worth.
- Play all three after any change of numbers in `dials.js`, one after another if the time of a skip matters.
- What to look at: "New things a ten years" (none far under 40), "Longest with nothing new" (under two years), "short" (a line now and then, never always), "He holds" (it should not only grow), and the save's size.
- **Still open:** money piles up late (£89tn for the careful player in 2116), and energy was short in many years to about 2065. Prices of research belong to `TREE_DIALS` and `RESEARCH`, needs to `ECONOMY_DIALS.needs`.

By "Build the galaxy map", 27 December 2026, on top of `space/one-map` `a4e982d37`. Not in the test version yet; jj hasn't seen it.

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
| A question he never answered held its place among the two a month for good. Two asks from countries in 2016 kept every other question away for a hundred years | It holds its place for 90 days (`ASK_DIALS.counts`). It can still be answered after that |
| "Study it" made all research a tenth quicker, for ever, each time | 2% (`ASK_DIALS.mind`) |
| Pirates were gone for ten years once he had beaten them, and by then goods between stars take no time, so nobody met them twice | Five years (`PIRATE_DIALS.quiet`, 60 months, was 120) |
| Ten years took 56 seconds for the rich player at the end | An Ark on a road of ten days or less set off again and again, and the skip stopped for each trip. After its first trip it waits for the first of the month |
| A colony that had gone on to ten lands made ten times as much and needed no more than one land | It needs as many times over what it makes as many times over |

## Before and after

Before: `space/one-map` `088c1f563`, this afternoon. After: this branch on `a4e982d37`. Most of the difference is what others have joined since: factions, regions on every world, the pace of research, slower growth of big places.

| Player | Years | Metal made for each needed | He holds | Ten years take |
| --- | --- | --- | --- | --- |
| Careful | 50 | 5.87, now 2.12 | £10tn, now £4.4tn | 8 s, now 7 s |
| Careful | 100 | 10.59, now 2.5 | £11tn, now £8.0tn | 16 s, now 9 s |
| Rich | 50 | 10.18, now 1.64 | £868bn, now £1.5tn | 28 s, now 14 s |
| Rich | 100 | 11.24, now 1.75 | £15tn, now £39tn | 56 s, now 28 s |
| Governors | 50 | 33.06, now 2.05 | £581bn, now £645bn | 6 s, now 6 s |
| Governors | 100 | 18.64, now 2.43 | £5.4tn, now £4.1tn | 15 s, now 8 s |

The times are with three plays running at once on a slow machine; alone they are shorter.

## Is each line ever short?

| Line | What the tables say |
| --- | --- |
| Food | Never short after 2023, for anybody. Two to eight times over |
| Metal | Never short after 2023. 8 to 24 times over at ten years, about twice over from year 50 on |
| Fuel | The careful player and the one with governors are short of it at every star, every month, from about 2070 to the end. The rich one never is |
| Energy | Short in one place or another every year from about 2047 (rich), 2059 (governors) and 2065 (careful) to the end, while there is about enough of it in all |

So two lines stop mattering early, and two stay short for fifty years, which is no more fun than never. It comes of two changes that met today: my mend, by which a colony on several lands needs as many times over, and the economy's higher needs, which were set without it.

| Careful, at 100 years | Food | Metal | Fuel | Energy | He holds |
| --- | --- | --- | --- | --- | --- |
| With the mend (as handed over) | 2.09 | 2.5 | 0.85 | 1.04 | £8.0tn |
| Without it, tried in a copy | 9.39 | 13.52 | 3.43 | 4.08 | £57tn |

Without the mend food, metal and fuel all overflow, so I kept it. **To decide, by "Plan how Earth feeds space":** `needs.ships` a little lower at the three biggest sizes (now 4, 10, 18), so that fuel is short now and then and not for ever. I have not tried a number.

I had changed the needs myself this afternoon and took that out when the economy's own new ones came in. What I had found about metal still holds, for "Plan how Earth feeds space": a town needs 1.5 and a city 6; with 6 and 30 metal was three times over at 25 years and not twelve.

## Not mended: money late in the game

The careful player holds £11tn at 75 years, the rich one £39tn at 100. The only thing that size is a door to another region; the last research costs next to nothing beside it.

I tried dearer research, and took it back out: `TREE_DIALS` belongs to "Build the space technology tree", whose new days and costs came in today. The trial was made before those, on an earlier version: with the last five `costs` at £1bn, £5bn, £25bn, £60bn and £120bn a year, and the last three `days` a fifth to a third longer, the careful player held £4.1tn at 75 years and £6.4tn at 100, where he held £19tn and £51tn without it.

## Not mended: the quiet after about 2076

- Everybody has made nearly all the finds with a name (78 to 81) by year 50. From then on it is steps past the end of a line, regions and doors.
- After 2076 the careful player and the one with governors have 12 to 28 new things in ten years. In the ten years from 2046 they had 134 and 141. The rich one has 42 to 49.
- The longest with nothing new is 2.4 years, from 2087.
- Dearer and longer research didn't mend it in the trial. It wants something new to do, not a number.

## What else the tables show

- **Pirates hardly matter.** Three raids in a hundred years with governors, none for the other two. Goods take no time between stars once First Wormhole is found, so there is no road to rob and no need of a Cruiser. A suggestion, not built: pirates in regions far from any door.
- **The save doesn't grow without end.** The Sun's lands are full by about year 50. After that it is a colony for each new star. Space is 375 to 421 KB of 1.9 MB at 100 years, 896 KB of 2.4 MB for the rich one with 173 colonies.
- **A skip of ten years** takes 8 to 9 seconds at 100 years, and 28 for the rich one. It grows with his colonies.

## The numbers changed in `dials.js`

| Number | Was | Is |
| --- | --- | --- |
| `PIRATE_DIALS.quiet`, in months. No script goes and beats them, so the tables don't show this one | 120 | 60 |
| `ASK_DIALS.counts`, in days | none, it held its place for good | 90 |
| `ASK_DIALS.mind`, in hundredths | 10, in `choices.js` | 2 |

`ASK_DIALS.mind` touches the pace of finds, so "Build the space technology tree" may say no to it.

## Changed outside `dials.js`

- `fleets.js`: the Ark that waits for the first of the month (`ARK_WAITS`). A year in one skip and in 365 still come to the same.
- `economy.js`: a colony on several lands needs as many times over.
- `waits.js`, `programmes.js`, `choices.js`: what counts among the two a month.
- `nextUp.js`: the row about pirates goes once no road of his takes time.
- `scripts/space-age/play-money.mjs`: the player `governors`, and what `long-game.mjs` asks of it. The players `new` and `rich` and `--finds` are kept.

## A skip with a raid in it, in the game

Three months from 1 January 2016 with the pretend AI, in Chromium at 1920x1080 and in Firefox 162 at 1366x768. Both times "What changed for you" said: "Pirates took 53.4 loads of starsteel on the road from the Sun to Tau Ceti. Nobody was hurt." Everything saved of the space age was the same as the script's. No errors on the page in Firefox. Undo gave back the whole of `world.json`, as compared in Chromium. This was on `e654399fc`, before the space skip and the new numbers came in; it wasn't pressed again after.

In Chromium the page went white once, after the skip was worked out: the development server had packed a library it hadn't met yet and reloaded every page. A built game has no such server, and the skip was saved.

## For the update notice (not in `notes.js`)

- A question you leave unanswered no longer keeps other news from reaching you.
- Long time skips with many colonies are quicker.

No new strings for the catalogue.

## Every table

### Careful

| First | When |
| --- | --- |
| Hydroponics | 2017-03 |
| Titanium | 2017-06 |
| base | 2018-06 |
| colony | 2018-06 |
| Fusion fuel | 2019-07 |
| Fusion power | 2019-07 |
| Cultured food | 2021-10 |
| Star power | 2021-10 |
| town | 2021-11 |
| Antimatter | 2022-04 |
| another star | 2023-03 |
| region | 2023-03 |
| Starsteel | 2024-10 |
| Exotic matter | 2027-10 |
| Replicated food | 2028-04 |
| city | 2029-01 |
| green world | 2031-07 |
| Neutronium | 2031-07 |
| Black hole power | 2031-07 |
| second region | 2035-01 |
| world | 2041-07 |
| homeworld | 2052-07 |
| full region | 2086-07 |

| After | Colonies, stars | People | Regions, full | Found | Comes in a year | Goes out | Spent on building | He holds | A door costs | Made for each needed: people, building, ships, energy | Save: space, all | Month, year, ten years |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 10 | 5, 2 | 30k | 1, 0 | 51 | 29bn | 15bn | 6.9bn | 23bn | 80bn | 2.73, 24.21, 1.93, 1.52 | 52, 1532 KB | 21, 235, 3413 ms |
| 25 | 27, 6 | 19.4m | 2, 0 | 72 | 449bn | 139bn | 59bn | 1.6tn | 180bn | 8.25, 12.17, 1.73, 1.92 | 128, 1609 KB | 61, 732, 7224 ms |
| 50 | 64, 14 | 110.9bn | 14, 0 | 78 | 1.0tn | 160bn | 390m | 4.4tn | 1.7tn | 3.13, 2.12, 0.98, 1 | 355, 1837 KB | 45, 768, 6533 ms |
| 75 | 69, 19 | 1750.1bn | 27, 5 | 78 | 1.9tn | 210bn | 1.2tn | 11tn | 5.9tn | 1.99, 2.51, 0.83, 0.97 | 393, 1875 KB | 48, 819, 7530 ms |
| 100 | 74, 24 | 2259.8bn | 40, 16 | 78 | 2.4tn | 212bn | 147bn | 8.0tn | 13tn | 2.09, 2.5, 0.85, 1.04 | 421, 1903 KB | 58, 1008, 8736 ms |

- People short: never. From the Earth: 2020
- Building short: never. From the Earth: 2018, 2020 to 2021
- Ships short: 2054, 2067 to 2115. From the Earth: 2018 to 2021, 2053 to 2057, 2067 to 2115
- Energy short: 2023 to 2024, 2029, 2031, 2034, 2041, 2046 to 2047, 2051, 2058, 2065 to 2115. From the Earth: never
- Told: life 1171, power 287, stage 249, choice (wish) 229, built 221, wish 192, found 152, choice (dig) 122, dug 120, country 85, ask 78, crop 72, colony 59, spread 48, storm 34, region 27, choice (rich) 18, world 14, faction 12, choice (sea) 10, star 9, idea 9, traded 3, fetched 3, you 2, full 2, vault 1, reached 1, choice (runner) 1, pirates 1
- Longest with nothing new: 2.4 years from 2087-02; 2.1 years from 2099-09; 2.0 years from 2108-06; 1.5 years from 2105-12; 1.4 years from 2024-09; 1.3 years from 2083-02
- New things a ten years: 66, 59, 110, 134, 50, 93, 28, 21, 25, 12

### Rich

| First | When |
| --- | --- |
| Hydroponics | 2017-02 |
| Titanium | 2017-05 |
| base | 2017-09 |
| colony | 2017-09 |
| Fusion fuel | 2019-01 |
| Fusion power | 2019-01 |
| Cultured food | 2021-01 |
| Star power | 2021-04 |
| Antimatter | 2021-10 |
| another star | 2023-03 |
| region | 2023-03 |
| town | 2023-04 |
| Starsteel | 2024-07 |
| city | 2025-10 |
| Exotic matter | 2026-10 |
| Replicated food | 2027-01 |
| Neutronium | 2030-07 |
| Black hole power | 2030-07 |
| green world | 2030-10 |
| second region | 2034-01 |
| world | 2037-04 |
| homeworld | 2047-07 |
| full region | 2084-01 |

| After | Colonies, stars | People | Regions, full | Found | Comes in a year | Goes out | Spent on building | He holds | A door costs | Made for each needed: people, building, ships, energy | Save: space, all | Month, year, ten years |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 10 | 11, 4 | 96k | 1, 0 | 55 | 22bn | 15bn | 6.2bn | 3.1bn | 80bn | 2.33, 8.05, 1.46, 1.21 | 64, 1546 KB | 41, 539, 5435 ms |
| 25 | 58, 12 | 89.8m | 3, 0 | 76 | 681bn | 139bn | 367bn | 386bn | 320bn | 7.52, 8.37, 1.64, 1.77 | 227, 1711 KB | 74, 960, 11337 ms |
| 50 | 120, 42 | 168.9bn | 24, 0 | 81 | 1.4tn | 159bn | 2.2tn | 1.5tn | 4.7tn | 2.85, 1.64, 0.83, 1.03 | 623, 2108 KB | 73, 1346, 14147 ms |
| 75 | 150, 72 | 2700.6bn | 51, 4 | 81 | 2.6tn | 160bn | 5.2bn | 10tn | 20tn | 2.29, 1.81, 1.01, 0.98 | 773, 2257 KB | 141, 2171, 21126 ms |
| 100 | 173, 95 | 3941.4bn | 81, 26 | 81 | 3.4tn | 161bn | 8.9bn | 39tn | 50tn | 2.5, 1.75, 0.97, 1.04 | 896, 2381 KB | 145, 2784, 27604 ms |

- People short: never. From the Earth: 2018 to 2020, 2022 to 2023
- Building short: never. From the Earth: 2017 to 2023
- Ships short: never. From the Earth: 2017 to 2022, 2068
- Energy short: 2023 to 2027, 2032 to 2034, 2037 to 2041, 2043 to 2045, 2047 to 2115. From the Earth: never
- Told: life 1180, power 647, stage 511, choice (wish) 399, built 234, wish 196, found 151, colony 93, country 85, crop 78, choice (sea) 66, ask 59, region 50, choice (runner) 48, storm 40, choice (dig) 30, dug 30, world 22, spread 21, star 15, faction 12, choice (rich) 9, idea 9, fetched 8, traded 4, you 2, full 2, vault 1, reached 1, landed 1, pirates 1, galaxy 1
- Longest with nothing new: 0.9 years from 2108-08; 0.9 years from 2114-09; 0.8 years from 2082-04; 0.8 years from 2073-03; 0.8 years from 2092-04; 0.7 years from 2111-04
- New things a ten years: 85, 86, 180, 170, 88, 137, 49, 49, 45, 42

### Governors

| First | When |
| --- | --- |
| Hydroponics | 2017-03 |
| Titanium | 2017-06 |
| base | 2017-12 |
| colony | 2017-12 |
| Fusion fuel | 2019-08 |
| Fusion power | 2019-08 |
| town | 2023-10 |
| Star power | 2024-01 |
| Cultured food | 2024-04 |
| another star | 2024-09 |
| region | 2024-09 |
| Antimatter | 2025-01 |
| Starsteel | 2028-10 |
| city | 2031-07 |
| Exotic matter | 2031-07 |
| Replicated food | 2032-04 |
| green world | 2036-10 |
| Neutronium | 2037-07 |
| Black hole power | 2037-07 |
| second region | 2041-04 |
| world | 2044-04 |
| homeworld | 2054-07 |
| full region | 2094-07 |

| After | Colonies, stars | People | Regions, full | Found | Comes in a year | Goes out | Spent on building | He holds | A door costs | Made for each needed: people, building, ships, energy | Save: space, all | Month, year, ten years |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 10 | 5, 2 | 8443 | 1, 0 | 46 | 3.5bn | 1.2bn | -40m | 3.9bn | 80bn | 0.78, 9.39, 1.99, 1 | 38, 1510 KB | 14, 193, 2522 ms |
| 25 | 20, 6 | 5.9m | 1, 0 | 68 | 82bn | 42bn | 5.5bn | 250bn | 80bn | 4.89, 13.92, 1.83, 1.64 | 85, 1558 KB | 42, 605, 7314 ms |
| 50 | 62, 14 | 32.0bn | 5, 0 | 78 | 364bn | 156bn | 251bn | 645bn | 360bn | 2.74, 2.05, 1.02, 0.97 | 300, 1773 KB | 34, 619, 5959 ms |
| 75 | 67, 19 | 1116.0bn | 12, 0 | 78 | 982bn | 204bn | 60bn | 1.4tn | 1.3tn | 1.89, 2.46, 0.9, 0.94 | 348, 1821 KB | 54, 795, 6873 ms |
| 100 | 72, 24 | 2127.2bn | 21, 5 | 78 | 1.4tn | 204bn | 1.0tn | 4.1tn | 3.6tn | 2.02, 2.43, 0.9, 1.03 | 375, 1848 KB | 54, 903, 8166 ms |

- People short: never. From the Earth: 2019 to 2020
- Building short: never. From the Earth: 2018, 2021 to 2023
- Ships short: 2071 to 2115. From the Earth: 2021 to 2023, 2071 to 2115
- Energy short: 2024 to 2025, 2028, 2030, 2032, 2035, 2039 to 2042, 2044 to 2045, 2051, 2059 to 2115. From the Earth: never
- Told: life 1177, choice (wish) 279, stage 243, wish 184, found 143, choice (dig) 118, dug 116, country 85, ask 76, crop 64, colony 59, built 44, storm 35, power 22, choice (rich) 16, world 14, region 13, faction 12, star 11, choice (sea) 10, idea 9, fetched 8, choice (runner) 3, landed 3, raid 3, you 2, pirates 2, vault 1, reached 1, galaxy 1, full 1
- Longest with nothing new: 2.3 years from 2107-04; 1.7 years from 2075-12; 1.5 years from 2099-04; 1.4 years from 2112-12; 1.4 years from 2090-10; 1.4 years from 2100-09
- New things a ten years: 59, 49, 92, 141, 61, 90, 23, 21, 20, 15

## 28 December 2026: the players pay tax and use the rare goods

The script's players now pay income tax as every skip takes it (`--tax=no` leaves it out) and use the seven rare goods (`--goods=no` leaves them out). Every table above was made without either. With both, over 100 years: 45 to 51 named finds by 2025, 76 to 81 by 2055, at most two after that. The first other star comes in 2023 to 2026, the second region in 2035 to 2049. Tax takes money but does not slow the first 25 years.
