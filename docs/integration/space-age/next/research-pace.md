# How research goes from a new game, and what the Research page says about it

How research is built and how to change it: [research-guide.md](research-guide.md). This page has the numbers as they were played.

All of it is in `src/runtime/space/age/dials.js` (`TREE_DIALS`, `RESEARCH`). The tables come from `node scripts/space-age/play-money.mjs --who=new,rich --years=10 --finds`, the game's own functions with no AI.

## What was wrong
Before this, a new player found a whole level of Earth on one day (five on 12 April 2016, five on 8 November), and then waited: the longest was 715 days. A very rich one found all of level 1 in 25 days and level 2 in 50 more, and later waited 526 days.

## What changed
- **A floor (`least`).** No find comes sooner than so many days after it is begun, whoever he is and whatever he spends: 60 at level 1, 90, 170, 270, 390, 540, 700, 900, 1,150, and 1,500 at level 10. Steps past the end of a line have it too.
- **Each line at its own length (`takes`).** Food and land takes 0.7 of its level's days, Energy 1.45, and so on, the floor included. So the lines no longer find something on the same day.
- **The middle nearer.** In space levels 3 to 9 take fewer days (4 to 8 about a third to two thirds of what they were), level 10 more, and levels 3 to 8 cost less (level 4 £30m a year for £40m, level 5 £60m for £100m). Earth's levels 5 and 6 are a little shorter and levels 3 to 6 cheaper: a normal player could not pay for all of it, and it went at half speed.
- **Steps past the end of a line** never end, and each can bring one of two things: "After the end", below.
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

## After the end
**What was wrong.** A step was as slow as its line's last find, so a space line had one every 14 to 31 years. Each brought less than the one before and all of them together ran into a limit, and there was nothing to choose.

**Now** (`dials.js` `RESEARCH.step` and `RESEARCH.steps`):
- The first step of any line takes 20,000 days at plain pace, never fewer than 400, times what its line takes (`takes`). Each after it takes a tenth of that more: the eleventh twice as long, the twenty-first three times. What they cost is in "Late money", below.
- **Each line's steps can bring two things, and he chooses** on the step's card, whenever he likes, also for the one under way; or has each in turn. No two lines have the same two. Each step brings as much as the last, and there is no limit.
- Only what is more of something is in the list: what costs less can't cost less for ever. Nothing that only quickens research is, since a step can't come sooner than its floor anyway. Colonies' keep, ships' keep, the green of worlds and research itself are therefore out of it; the finds that move those are as they were.
- New among what they bring: the regions of the galaxy fill faster (`fills`, `galaxy.js` `speedOf`).
- The news of one says what it brought: "Engines, step 3 is done. Your Freighters earn 5% more".

Kept in a save: `tree.steps.<line>` `{ n, on, did, last }`, and `tree.ways` where he has chosen. It doesn't grow with the years.

**Played by script** (`play-money.mjs --who=new,rich --years=200 --keep=...`), with each in turn. Things found, named finds and steps together:

| | 2050s | 2080s | 2100s | 2130s | 2160s | 2190s |
|---|---|---|---|---|---|---|
| New player | 47 | 30 | 26 | 34 | 25 | 22 |

So in the year 160 of the game there are still two or three a year. The longest wait in 200 years is 708 days. The seven he never finds need somebody at Venus, Mercury, Jupiter's moons and further, where the script's player never goes. The very rich one was still running when this was written; by 2116 it had 365 steps, held 121 regions, and paid £845bn a year for research out of about £7,900bn.

**Is one best for ever?** What one more step is worth a year, in £bn, by the script's games:

| | Freighters | Colonies | Power sold from space (at 3%) | The galaxy |
|---|---|---|---|---|
| New player, 2066 | 5 | 5 | 9 | 0 |
| New player, 2116 | 8 | 15 | 12 | 3 |
| New player, 2191 | 11 | 15 | 16 | 25 |
| Very rich, 2066 | 7 | 10 | 27 | 11 |
| Very rich, 2116 | 9 | 18 | 34 | 107 |

(In those games power went up by 4% and 5% a step. It was three to five times what the others brought, so it is 3% now.) Power is best early and the galaxy late, and the more he has of one the less the next adds beside it. The other ten things (people for his colonies, how fast the galaxy fills, soldiers, healing and so on) bring no money of their own, so they are a choice of another kind.

(These games were played before "Late money". By 2191 the new player held £257tn, but the script never bought a door for him.)

## The tree beside the Advisor
Where the page is narrower than the tree, it moves sideways: dragged, by the wheel or by its bar. The names of the lines and the two buttons at the top stay, and a find pressed anywhere is brought into view. Seen at 1366 by 768 with the Advisor open.

New strings of this part:

```json
[
 "You have found everything in this line. It goes on in steps, for ever, each a little longer than the one before.",
 "What each step brings",
 "None of it yet",
 "so far",
 "Each in turn",
 "The one you have least of comes next",
 "{{spanSaid}} to go",
 "{{pct}} so far"
]
```

No longer used by this page (look whether another still does):

```json
[
 "All of it is yours. It can go on",
 "All of it is yours, and a step past it. It can go on",
 "All of it is yours, and {{had}} steps past it. It can go on",
 "a step",
 "{{had}} steps",
 ", past the end of it",
 "{{line}}, past the end of it",
 "With this one:",
 "With this one: {{gainSaid}}.",
 "So far: {{gainSaid}}.",
 "You have found all there was to find here. It goes on in steps, for ever: each takes a little longer than the one before, and gives a little."
]
```

## Late money
**What it costs now** (`dials.js` `RESEARCH.late`, `tree.js` `lateCosts`). A step, or a find of space's levels 9 and 10, costs by what space brings in:

- One line of space costs 3.4% of what comes in a year, one of Earth 0.55%, once that is far more than £300bn. At £300bn it is half as large a part, and less below. All thirteen lines together can never pass 30%, or 33% at Full, which costs a tenth more for these and not three times.
- It is settled on the day one is begun and kept with it (`going[].costs`), so it doesn't move under him, and a skip comes to the same however it is cut. The next one goes by what he has then.
- Never less than £4bn a year for a step in space and £200m on Earth (it was £10bn and £500m), or than the level's own price. So somebody with little can still have one line going.
- Levels 6 to 8 cost what they did. All three players have found those by 2042, so a higher price there would only have slowed the first thirty years.

**What part of what comes in goes on research** (`play-money.mjs --who=new,steady,rich --years=100`), before and now:

| | 2030 | 2040 | 2050 | 2065 | 2090 | 2115 |
|---|---|---|---|---|---|---|
| New | 4%, now 3% | 6%, now 9% | 12%, now 16% | 11%, now 16% | 10%, now 20% | 10%, now 23% |
| Steady | 40%, now 17% | 49%, now 14% | 44%, now 18% | 34%, now 20% | 20%, now 23% | 17%, now 24% |
| Very rich | 23%, now 16% | 24%, now 22% | 24%, now 24% | 18%, now 25% | 13%, now 27% | 11%, now 27% |

The finds with a name come when they did or a little sooner: the steady player's last a year sooner, and the new player's last in 2093 and not 2102, for the regions his doors bring. The first thirty years are the same to within months.

**What he holds after so many years**, before and now. The steady one can afford more in the middle, because Full used to take half of what came in:

| | 25 | 50 | 75 | 100 |
|---|---|---|---|---|
| New | £2.5tn, now £2.5tn | £17tn, now £17tn | £44tn, now £13tn | £63tn, now £23tn |
| Steady | £1.1tn, now £2.6tn | £3.5tn, now £3.9tn | £25tn, now £29tn | £38tn, now £42tn |
| Very rich | £1.0tn, now £1.9tn | £11tn, now £11tn | £41tn, now £23tn | £51tn, now £78tn |

(The new player falls mostly because the script buys him doors now: it never did, and that was the whole of his £257tn. It buys at most one each time it looks.)

And by `long-game.mjs`, now, with what the next door costs him:

| | 25 | 50 | 75 | 100 |
|---|---|---|---|---|
| Steady holds | £2.6tn | £3.0tn | £25tn | £20tn |
| A door costs him | £180bn | £3.3tn | £14tn | £37tn |
| `all` holds | £1.5tn | £2.7tn | £4.2tn | £26tn |
| A door costs him | £320bn | £7.7tn | £38tn | £110tn |
| `governors` holds | £218bn | £2.5tn | £13tn | £29tn |
| A door costs him | £180bn | £1.1tn | £6.8tn | £20tn |

**So dearer research doesn't empty his pocket, and can't.** It takes a quarter, and three quarters are still there. What he holds late goes up and down with one thing, the next door: a door costs £20bn times the square of the regions he will have, so by year 75 it is three to eight years of all he earns, and by 100 six to sixteen, and what looks like a pile is what he has saved towards it. The steady script lets itself spend a third of what it holds, so it waits until it has three times the price; one that spends nine tenths of it (tried in a copy) still held £32tn at 100 years, with nine more regions.

What would help is something between a year's money and a door. That is a new thing to buy and not a number, so it isn't done here.

**Played in the browser** (Chromium, 1366 by 768, the pretend AI), with a line that brings the one thing he chose and one with "Each in turn", begun on the page: five skips, 6 January 2016 to 8 June 2017. "Living, step 1" was done on 22 December 2016 and "Engines, step 3" on 14 March 2017 with what he chose, and the next step of each had begun by itself that day. "Undo last turn" pressed twice gave back `world.json` to the byte each time. No errors on the page. He brought in little in that game, so both cost the least there is; that dearer ones come to the same in one skip and in 300 days is a test (`more.test.js`).

Two strings changed, for the catalogue:

```json
[
 "Up to twice as fast, for up to three times the money.",
 "Up to twice as fast, for up to three times the money. {{value}}"
]
```

They replace the same two with "for three times the money". For the notice, if it wants a line: "Late research costs a part of what space brings you, and never more than a third of it for all of it."
