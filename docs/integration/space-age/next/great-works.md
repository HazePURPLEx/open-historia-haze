# The great works

**27 December 2026 · thread "Build the galaxy map" · branch `claude/project-thread-jgl6m7`, on top of `space/one-map` `d56c35120`.** jj's yes, 18:39: "Yes, the great works". New games only.

## For the owner
There are twelve enormous things to build in space, one of each in the whole galaxy, and you say where each stands. The first opens with your seventh region and the last with your fortieth. Each costs one to three years of all that space brings you and takes four to twelve years. Each has a look of its own on the galaxy, beside its star and on its card. A governor may build them for you if you say so. There is something new about every year, all the way to 2116.

![The galaxy with all twelve finished](great-works-galaxy.webp)
![The Great Library beside its star, and its card](great-works-star.webp)
![After a skip in which two were finished](great-works-skip.webp)

## The twelve

| | Name | Where | What it brings | Opens at | Costs, takes |
| --- | --- | --- | --- | --- | --- |
| 1 | The Lighthouse | a region | No pirates in its region or any that touches it | 7 regions | 1 year of income, 4 years |
| 2 | The Ring | a star where people of his live | The largest colony there has ten times the room, makes ten times as much and needs ten times as much | 7 | 1, 4 |
| 3 | The Star Well | a star | All the fuel ships and worlds burn, in its region and those that touch it | 7 | 1, 4 |
| 4 | The Long Bridge | a region | On the day it opens every region that touches it begins to fill, with no door to pay | 10, and 2 works finished | 2, 5 |
| 5 | The Cage of Light | a star | No world short of power in its region or those that touch it | 10, 2 | 2, 5 |
| 6 | The Great Library | a star | Each 1 January its readers finish one thing he is researching. He may say which. A step past the end of a line only once in three years | 10, 2 | 2, 5 |
| 7 | The Mother Yard | a star | Every other 1 January a Worldship begins a colony, with 20,000 people, at a star of his regions where he has none | 16, 5 | 3, 6 |
| 8 | The Cradle | a region | Its own region is full that day, and all others fill a quarter faster | 16, 5 | 3, 6 |
| 9 | The Voice | a star | In its region and those that touch it nobody stops work or leaves him, and no governor grows unhappy | 16, 5 | 3, 6 |
| 10 | The Road of Lanterns | a region | Each 1 January a door opens to one region more, the way his people spread, for nothing | 28, 8 | 3, 8 |
| 11 | The House of All Worlds | a star | The galaxy brings a quarter more, and countries need him a quarter more | 28, 8 | 3, 8 |
| 12 | The Crown | the centre of the galaxy, once he holds it | From then on each region that fills up sends people on to one more | 40, 10 | 3, 12 |

## The looks: made as they would be, not drawn
jj, 27 December, 20:17, of the first drawings: "they very cartooney". The Ring was made anew first, as the planets are, and shown to jj; at 20:47 jj chose "Yes, make all eleven" for the rest. jj saw the pictures of all twelve and chose "Yes, put all twelve in" at 21:55. The old drawings are gone from the code. The rules were not changed.

![All twelve on their cards](great-works-real.webp)

- Each is one thing in 3D, the same on its card and on the map, lit by its own star alone, so it has a dark side. Nothing is fetched: plates, windows, craters and clouds are worked out on the graphics card.
- **Three have a new design:** the Great Library (a dark moon split open, reading rooms lit down both walls of the crack), the House of All Worlds (a moon that is one city, with a spire at its top), the Road of Lanterns (small stars caught in hoops, a trail of light from one to the next).
- **While one is being built,** what stands is finished and the rest is a bare frame. The Cage has no frame: its plates come row by row. The Library's shelves light up from the top down.
- **On the map** the Ring, the Well, the Cage and the Crown go round their star; the others stand outside the last of its worlds. They are drawn far larger than life, as the planets are.
- **A still picture** of each (`public/space-age/works/<key>.webp`, 10 to 43 KB) is on the card under Reduce motion, with the lighter picture of space, after a skip, where there is no 3D, and until the moving one is there. On the map nothing of them moves under Reduce motion.

| What | Where (`src/Game/Space/`) |
| --- | --- |
| What they are made of: plates, beams, lights, the star that hides what is behind it | `works/real/kit.js` (`hull`, `many`, `lights`, `HEART`, `workOf`) |
| The works | `works/real/`: `tower.js` Lighthouse, `mast.js` Voice, `yard.js` Mother Yard, `cage.js`, `well.js`, `crown.js`, `moon.js` Library and House, `lanterns.js`, `bridge.js`, `cradle.js`, `ring.js` (by itself: it has ground, and needs more than `kit.js` can do) |
| Which key is which | `works/real/index.js` (`MADE`; `AROUND`: those that go round their star, but for the Ring) |
| The card | `works/real/card.js` (`FROM`: from where each is seen, where its star is, `world`: the planet behind the Yard), `works/WorkPicture.jsx` |
| On the map | `zoom/sky.js` (`drawWorks`, `TURNED`: how each is turned to him), `zoom/worksOn.js` (`worksNear` where and how large, `SHARE`, `UNDER` and `FEET` for their names) |

**Added without being asked for:** the planet behind the Mother Yard on its card, so that its size can be seen. Nothing else beside the looks themselves.

**To change how one looks,** open its file: the numbers at the top are its shape, in half heights (in sizes of its star for those round one). **After any change make its still picture again:** take its card at twice its size (736 by 336) and save it as webp under its key.

**Speed:** in Firefox 162 with no graphics card at all, one picture of a card took 9 ms (Crown) to 107 ms (Library), and the first one 0.2 to 1.7 seconds. Somebody without a graphics card gets the still pictures by themselves. **Not checked:** a PC with a graphics card, where it should cost next to nothing.

## The rules
- **Price:** so many years of what space brings in, as it stands on the day he begins. It never changes after that. A year counts for £100bn at the least.
- **Paid by the month,** on the first. A month he can't pay, it stands still. Nothing is owed or lost. He may build as many at once as he can pay for.
- **It all happens on the first of a month** (the yearly ones on 1 January). That is why a year in one skip and in 365 is the same. Keep it so.
- **Governors:** the governor of a star or a region has "Great works: Leave them to me / Begin them by themselves". They leave them until told. Told to, they begin one at a time, once a year of its price is in hand.
- **Nothing is told to the AI.**

## Where it shows
- **The galaxy's card:** every work, what each needs, and where those that stand are. From his first region of the galaxy on.
- **A star's or a region's card, and the Sun's:** what stands there, how far it is, and "Great works you can build here". While he reads one, the map shows what it would reach.
- **The galaxy:** what each does, lying on the ground of the map. **At its star:** the work itself, with its name.
- **After a skip:** a picture of one that was finished, pressed to go to its star; a line when his builders can build a new one; "Building the Lighthouse" among what goes out each month.
- **"What you need next"** has a line while there is one he can begin.

## Files, for whoever works on it
| What | Where (`src/runtime/space/age/` and `src/Game/Space/`) |
| --- | --- |
| The list, the prices, beginning one, its days, governors | `works.js`: `WORKS`, `FINISHED` (done once, that day), `YEARLY` (each 1 January), `worksPart` |
| Which stand, and what one reaches. Any file may ask this one | `workDone.js`: how it is saved is at its top (`age.works`) |
| **Every number** | `dials.js`, `WORK_DIALS` |
| What they do elsewhere | `gains.js` (Cradle, House), `standing.js` (Ring), `economy.js` (Well, Cage), `farPirates.js` and `pirates.js` (Lighthouse), `theirs.js`, `factions.js`, `governors.js` (Voice), `galaxy.js` (Bridge, Lanterns, Cradle, Crown) |
| Sums that are kept between days | `kept.js`, `economy.js` |
| Pictures and the look beside a star | `works/real/`, see "The looks" above; `works/WorkPicture.jsx` |
| The look on the galaxy, sizes beside a star | `zoom/worksOn.js` (`FAR`, `SHARE`) |
| Cards | `works/Works.jsx`, in `StarCard.jsx`, `RegionCard.jsx`, `GalaxyCard.jsx`, `OverviewCard.jsx`, `Governor.jsx`, `HappenedPicture.jsx` |

### To add another
1. A row in `WORKS`: key, name, where it stands, step, what it is, what it brings, what is said when it is done.
2. What it does. Once on the day: `FINISHED`. Each year: `YEARLY`. A share more of something: a row in `WORK_DIALS.gains`. Anything else: ask `workDone`, `reaches` or `inReach` where that sum is made. If it reaches the regions round it, add it to `REACHING`.
3. **If it changes a sum that is kept, that sum's key must have `worksSaid` in it.** `byFinds` and `byColonies` have it already, and so has a day's money in `economy.js`. Forget it, and the game goes on with yesterday's figure.
4. Its look: a file in `works/real/` and its row in `MADE`, a row in `FROM` (`card.js`), a still picture, and one in `FAR` (`worksOn.js`) for the galaxy; one that goes round its star also in `AROUND` and `UNDER`. No gradients, no purple, no flashing. `turn` stands still under Reduce motion.
5. A test in `works.test.js`. `allAtOnce.test.js` finishes every work in the list by itself and compares one skip with a day at a time.

### To check it
```bash
node --test src/runtime/space/age/works.test.js src/runtime/space/age/allAtOnce.test.js src/noGradients.test.js
node scripts/space-age/long-game.mjs --who=steady              # or all, governors: 3 to 8 minutes
node scripts/space-age/long-game.mjs --who=steady --works=no   # the same player, who builds none
```

## A hundred years with them
Played by script on the joined version, 27 December, 20:00. "Without" is the same player who builds none, played on the version of an hour before. No run without works was made for the rich player.

| In 2116 | Careful, without | with | Governors, without | with | Rich, with |
| --- | --- | --- | --- | --- | --- |
| Regions, full | 83, 50 | 150, 66 | 52, 28 | 70, 35 | 263, 88 |
| Colonies, stars | 72, 24 | 88, 40 | 72, 24 | 75, 34 | 200, 126 |
| Comes in a year | £5.8tn | £6.5tn | £3.5tn | £3.5tn | £8.8tn |
| He holds | £123tn | £89tn | £45tn | £36tn | £131tn |
| A door costs | £53tn | £171tn | £21tn | £38tn | £523tn |
| Longest with nothing new | 1.3 years | 1.3 | 1.7 years | 1.2 | 0.7 years |
| New things, 2096 to 2105 and 2106 to 2115 | 39, 38 | 82, 101 | 34, 34 | 69, 74 | 142, 170 |
| Skip of ten years | 7.1 s | 9.4 s | 6.3 s | 7.8 s | 35.7 s |
| Space in the save | 453 KB | 532 KB | 380 KB | 404 KB | 1115 KB |

When each was built, and for how much:

| | Careful | Governors | Rich, three at a time |
| --- | --- | --- | --- |
| The Lighthouse | 2044 to 2048, £610bn | 2060 to 2064, £260bn | 2043 to 2047, £940bn |
| The Ring | 2048 to 2052, £710bn | 2064 to 2068, £340bn | 2043 to 2047, £940bn |
| The Star Well | 2057 to 2061, £1.0tn | 2073 to 2077, £770bn | 2043 to 2047, £940bn |
| The Long Bridge | 2052 to 2057, £1.6tn | 2068 to 2073, £980bn | 2049 to 2054, £2.1tn |
| The Cage of Light | 2061 to 2066, £2.4tn | 2077 to 2082, £2.0tn | 2049 to 2054, £2.1tn |
| The Great Library | 2072 to 2077, £4.3tn | 2088 to 2093, £3.2tn | 2049 to 2057, £2.1tn |
| The Mother Yard | 2077 to 2083, £7.9tn | 2093 to 2099, £6.1tn | 2055 to 2061, £3.8tn |
| The Cradle | 2066 to 2072, £4.6tn | 2082 to 2088, £3.9tn | 2055 to 2064, £3.8tn |
| The Voice | 2091 to 2097, £12tn | 2107 to 2113, £9.0tn | 2062 to 2068, £4.9tn |
| The Road of Lanterns | 2083 to 2091, £9.8tn | 2099 to 2107, £7.4tn | 2070 to 2078, £7.4tn |
| The House of All Worlds | begun 2109, not finished by 2116, £18tn | not begun by 2116 | 2070 to 2078, £7.4tn |
| The Crown | 2097 to 2109, £14tn | begun 2113, not finished by 2116, £10tn | 2080 to 2092, £11tn |

The times of a skip were measured while other plays ran beside them, so they are rough.

## Our picks, easy to change
- They open at 7, 10, 16, 28 and 40 regions, not at 3, 6, 12, 20 and 30 as in the first list, because regions come faster now than when that was written.
- They cost more from the fourth on (2 and 3 years, not 1.5 to 3).
- The Cradle fills a quarter faster, not half: with half, the careful player held over 200 regions in 2116.
- The Crown sends on only from regions that fill up after it stands, for the same reason.
- The House brings a quarter, not half.

## Checked
- `works.test.js` 17, `allAtOnce.test.js` 3; all of `src/runtime/space/age` 364 of 364; all of `src/Game/Space`, no gradients and the catalogue: 77 of 78. The one that fails wants the strings below in the catalogue. The full suite was not run.
- In the game, Chromium: all twelve on the galaxy and each beside its star, at 1366x768 or 1920x1080; reading one, "Build it here", a skip of three months that finished two, and the picture after it. **Undo of that skip gave back the saved world to the byte.**
- What the game sends the AI, caught with a pretend AI over three skips, an Advisor question and the posts that go with them: not a word of the works.

## Open
- **Not tried:** Reduce motion in the game itself; the governor's row pressed in the game (its rule is tested); the full suite.
- **Beside its star** a work may cover the name of a planet behind it (the Library does, a little).
- **A skip of ten years takes about 24 s for the rich player** at the end, with 200 colonies at 126 stars (32 s before 28 December, measured on the same machine). It goes by how many colonies he has.
- **Money still piles up** late in the game, though less than without the works. The price of a door grows with the square of how many regions he holds, so late on nobody can pay one: more regions come from the Bridge, the Lanterns and the Crown then.
- The careful player begins the first in 2044, a little sooner than the 2050 that was wanted. `WORK_DIALS.steps[0].regions` moves it.
- Fuel reads 0 in the tables of [long-game.md](long-game.md) for a player who has the Star Well: the big stars in its reach need none brought.

## For the update notice (not in `notes.js` yet)
- Twelve great works, one of each in the galaxy: a ring round a star, a lighthouse no pirate dares come near, a library that finishes your research. You choose where each stands.
- They take years to build, and you see each on the galaxy and beside its star.
- A governor can build them for you, if you say so.

## New strings (not in the catalogue yet)
`node scripts/i18n/build-catalog.mjs` finds them all. The names and descriptions in `WORKS` are not among them: the test doesn't ask for them.
```
Begin them by themselves
Build it here
Building {{midway}}
Finished in
Go to a star where people of yours live, and build it there.
Great works
Great works you can build here
It has stood still since {{daySaid}}: there wasn't the money for it. It goes on by itself once there is.
It takes
Leave them to me
Nothing you are researching can be finished by them on 1 January {{year}}.
Nothing you are researching can be finished by them on 1 January {{year}}. One of the steps past the end of a line only once in three years.
On 1 January {{year}}.
On 1 January {{year}}. One of the steps past the end of a line only once in three years.
One of the steps past the end of a line only once in three years.
Press a region of yours, and build it there.
Press the middle of the galaxy, and build it there.
Stands at {{starSaid}}
There is only ever one. A month you can't pay it stands still, and nothing is lost.
They finish next
Whatever is furthest along
Your builders need {{needSaid}} first.
a month,
the middle of the galaxy
{{brings}} Go to a star where people of yours live, and build it there.
{{brings}} Press a region of yours, and build it there.
{{brings}} Press the middle of the galaxy, and build it there.
{{brings}} Your builders need {{needSaid}} first.
{{moneySaid}} a month, {{moneySaid2}} in all
{{regions}} regions
{{round}}% built
{{round}}% built, finished in {{spanSaid}}
{{works}} great works finished
```
