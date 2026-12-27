# Pirates in the far regions

Wanted by Claude G on 27 December, inside the space plan jj said yes to. New games only. Nothing of it is told to the AI. Code: `src/runtime/space/age/farPirates.js`, sizes in `PIRATE_DIALS.far`.

**State, 27 December, 20:10:** joined to `space/one-map` by Claude G, with its strings and its line in the update notice. Since then the Lighthouse, one of the [great works](great-works.md), keeps pirates out of its region and those round it.

## For whoever works on it
- `farPirates.js`: the whole of it, for regions. `pirates.js` is the same for roads near home, `raids.js` what a raid takes, and [pirates.md](pirates.md) tells of those.
- **Every number:** `dials.js`, `PIRATE_DIALS.far`: `regions` (from how many of his on), `every` and `more` (months between two raids), `months` (how much a load is), `taken` (after how many loads their star is known), `of` (one of how many of the fullest).
- Saved as `age.farPirates`, a record of its own beside `age.pirates`.
- Cards: `src/Game/Space/galaxy/RegionCard.jsx` and `GalaxyCard.jsx`. On the map: `src/Game/Space/zoom/`.
- To check it: `node --test src/runtime/space/age/farPirates.test.js`, then a hundred years with `node scripts/space-age/long-game.mjs --who=steady` ("raid" in the line "Told").
- **Left:** never seen in Firefox, and no skip with a raid out here pressed in the game.

## What happens
- Once he holds three regions of the galaxy, ships that answer nobody are seen in one of the five that bring him most. Never the Sun's own region, never one that rules itself.
- Half a year later they take a load: one month of what that region brings, never more than he has. Then one load in three to five years. Never a ship, and nobody is hurt.
- A Cruiser or the Flagship in port at any star of the region keeps it safe.
- After one load, or nine months under guard, it is known at which star they live. One warship there ends them: he has twice what they took, at least £500m, and there are no others for five years. It is what ends pirates near home too.
- They live in the region they rob. Where he opened it by a door, they may live in the empty one beside it.
- **Never more than one raid at a time:** as long as there is a road near home that pirates can rob, those out here wait.

## Where it shows, with the words used at home
- The galaxy: "Pirates" in red on their region, and at their star once it is known. The galaxy's card says which region, and whether it is guarded.
- The region's card: what they have taken, who guards it, and a button that sends his nearest warship.
- The card of their own star, "What you need next", and the news of the month.

## Our picks, easy to change
- Their star is known after one load, not three as at home, because a raid out here is so rare (`far.taken`).
- They rob one of the five fullest regions, not any (`far.of`).
- The band near home and this one are two records, `age.pirates` and `age.farPirates`. Both may be known at once, but only one of them robs.

## Checked
- `farPirates.test.js`: a year in one skip and in 365 comes to the same, a guard turns them back, a warship ends them, nothing below three regions, nothing while there are roads near home.
- In the game at 1920 x 1080 and 1366 x 768, Chromium: the galaxy, the region's card, the galaxy's card and "What you need next". Not in Firefox, and not with a skip pressed in the game.
- Near tests: 447 of 448. The one that fails wants the strings below in the catalogue.
- The skip of ten years takes as long with them as without: 9.0 s both ways for the careful player in 2116, four runs in turn, the same number of days worked out.

## A hundred years again, on the joined branch
Both plays with `long-game.mjs`. "Before" is the table in [long-game.md](long-game.md). Two things differ: the pirates, and the research that never ends (`fc5268624`).

| In 2116 | Careful, before | now | With governors, before | now | Rich, before | now |
| --- | --- | --- | --- | --- | --- | --- |
| Raids in a hundred years | 0 | 20 | 3 | 17 | 0 | 19 |
| Regions, full | 40, 16 | 54, 33 | 21, 5 | 23, 12 | 81, 26 | 111, 66 |
| Colonies, stars | 74, 24 | 73, 23 | 72, 24 | 77, 27 | 173, 95 | 166, 89 |
| Things found | 152 | 286 | 143 | 266 | 151 | 282 |
| Comes in a year | £2.4tn | £5.0tn | £1.4tn | £2.6tn | £3.4tn | £6.9tn |
| He holds | £8.0tn | £12tn | £4.1tn | £6.9tn | £39tn | £26tn |
| Longest with nothing new | 2.4 years | 1.4 | 2.3 years | 1.8 | 0.9 years | 1.0 |
| New things, 2076 to 2115, each ten years | 28, 21, 25, 12 | 43, 34, 37, 37 | 23, 21, 20, 15 | 42, 38, 32, 29 | 49, 49, 45, 42 | 72, 70, 64, 42 |
| Skip of ten years | 8.7 s | 8.5 s | 8.2 s | 9.7 s | 27.6 s | 34.2 s |
| Space in the save | 421 KB | 453 KB | 375 KB | 400 KB | 896 KB | 952 KB |

- The first are seen in 2041 or 2042 for the careful and the rich player and in 2045 or 2046 with governors. After that a load is taken every three to five years, to the end. In the careful play they took £93bn over the hundred years, of the £5.0tn a year that come in by then: something to see and to do, nothing that hurts.
- These players never send a warship to their star, so this is the most there can be.
- The rich player's ten years take longer because there are 111 regions instead of 81, and not because of the pirates.
- **Still short:** energy, for all three, from about 2055 for the careful player (2065 before), and fuel for the ships from about 2055 to 2070 on. The regions grow faster now, and what they need with them. That is for "Plan how Earth feeds space".

## The join itself
The game did not build, then stopped as it opened, over two things in `PoliticalMap.jsx`. `space/one-map` has its own mend (`39b3d838c`), and that is the one kept here.

## For the update notice (not in `notes.js`)
- Pirates turn up in the far regions of the galaxy too. A Cruiser at any star of the region keeps its loads safe, and one at their own star ends them.

## New strings (not in the catalogue)
```
A Cruiser in port at any star here keeps it safe.
A load from {{name}}, taken by pirates
It is safe with
Nobody guards it
Safe for now
there.
They are in {{regionName}}
They have robbed you once here
They have robbed you once here. A Cruiser in port at any star here keeps it safe.
They have robbed you {{loads}} times here
They have robbed you {{loads}} times here. A Cruiser in port at any star here keeps it safe.
They have taken nothing of yours yet. A Cruiser in port at any star here keeps it safe.
```
