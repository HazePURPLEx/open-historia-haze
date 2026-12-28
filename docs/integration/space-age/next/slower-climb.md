# The slower climb

**28 December 2026, thread "Plan how Earth feeds space", branch `claude/project-thread-sr32pp`.** The owner asked for rarer discoveries and stars that feel earned, was shown one page with every limit on it, and said "Yes, as on the page" (17:13). Built, for the test version. Not joined.

![Warp Three says what it still needs](climb-1-warp-three.webp)
![The fifth star was settled, and the first region began the next day](climb-2-first-region.webp)
![Every number on the Rules & AI page](climb-3-rules-page.webp)

## Limits the owner did not ask for (all were on the page)

Each says on its own card what it needs and how far he is, and each number can be changed or deleted on the Rules & AI page ("The climb to the stars", 35 numbers). Deleted, there is no such limit.

| To begin this | He first needs |
| --- | --- |
| Antimatter Engine | 1,000 people on each of 2 worlds |
| Warp One | a colony of 50,000 |
| Warp Two, First Wormhole, Warp Three, The Far Door | people at 3, 5, 8, 12 other stars |
| Second Earths, Worldmaker | 1 and 3 worlds he has made green |
| City Seeds, Worldships | a world of 10 million, and of 1 billion |
| Star Gates, Seed Ships, A Thousand Doors | 1, 1 and 10 regions |
| His first region of the galaxy | people at 5 other stars |

- The shortest time a discovery takes, by level 3 to 10: 180, 330, 580, 950, 1,700, 2,800, 4,200, 5,400 days (was 170, 270, 390, 540, 700, 900, 1,150, 1,500). The same for research on Earth of those levels. Space's levels 5 to 10 also take more research in all.
- Opening a region costs £50bn times the square of how many he will have (was £20bn).
- The Vault gives Bending Space, not Warp One.

Easier than before: the great works take 3, 5, 10, 18 and 30 regions (were 7, 10, 16, 28, 40).

What is found, begun or settled stays so. Nothing is capped, and nothing is taken from him.

## How it works

- `src/runtime/space/age/deeds.js`: what each find waits for, how far he is, how it is said. `tree.js` asks it before anything begins.
- What he is after begins by itself once its need is met: looked at on the 1st of each month, and whenever something is found. So a year in one skip and in 365 is the same.
- While a need isn't met no day is promised for the find: neither on its card nor to the space Advisor.
- The first region begins the day after his people live at five stars, where he settled first.
- The usual numbers of `dials.js` are read by `numbers.js`, so each stands in one place. The needs stand in `numbers.js` alone.

## What the AI is told

No new words. The space Advisor's count no longer names a find under "Could begin" while its need isn't met, and says no day for it. So it does not know WHY, unless an order is refused: then the game's own answer says it. One line for that ("Warp Two needs people at 3 other stars first") would need the owner's yes.

## Long test games on this build

A script plays 100 years, with income tax: careful, rich, and by governors.

| | Before | Now |
| --- | --- | --- |
| First other star | 2023, 2024, 2026 | 2034, 2035, 2036 |
| First region | 2023, 2024, 2026 | 2041, 2039, 2041 |
| Second region | 2035, 2041, 2049 | 2055, 2054, 2057 |
| Four regions | 2043, 2047, 2058 | 2066, 2061, 2082 |
| First great work | 2052, 2054, 2074 | 2069, 2064, 2069 |
| Finds by 2025 | 48, 51, 45 | 45, 49, 43 |
| Finds after 2055 | 0, 0, 2 | 5, 6, 9 |
| Finds after 2075 | 0, 0, 0 | 1, 1, 2 |

The page said 2061 to 2066 for the second region. It comes sooner in the real build, because once the first region has begun he can fill another from any colony he has there.

Still weak: hardly any find after 2075 (the alien races and exotic planets are to bring those), and some fifteen years between the first and the second region (rivals who attack).

## Checked

- All space tests, with five new ones (`deeds.test.js`); 13 other test files that read these numbers; strings, gradients, notices; the build. The test of the great plan's length now expects about 200 years for the whole tree at usual money (was 150).
- 60 random plays: 25 with the skip cut up, 15 with the Earth stopped between, 20 with Undo. Nothing new. (`undo-fuzz` seed 18 names `age.pence` after a port; so it does without this work.)
- Played in Chromium with the pretend AI: a month skipped, two stars settled, the first region began the day after; Undo took it back. The game (2034) was set up by hand for it.
- `rules.test.js` test 1 fails as it did before (see goods.md).
- Not run: the whole suite. Not tried: a real AI, a new game played by hand from 2016 to the first star.

## For Claude G: the update notice

- The first years in space are as quick as ever. After that, great discoveries take longer, and each needs something you have done out there: people at other stars, green worlds, great cities.
- Each discovery's card shows what it needs and how far you are.
- Your first region of the galaxy begins once your people live at five other stars.
- The great works open sooner, from three regions on.
- The Vault gives you the way to faster than light, and you find Warp One yourself.
- Every one of these numbers can be changed on the Rules & AI page.

Two old sentences are no longer so, in files that are yours: `updates/notes.js` ("Your first colony round another star begins to fill its region") and `updates/themes/SpaceAge.jsx` ("Bending Space and Warp One are yours that day").
