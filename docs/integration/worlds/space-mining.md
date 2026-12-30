# Mining ore by hand

**30 December 2026 · Worlds team · branch `worlds/space-mining`,** on top of `worlds/space-trade` (pull request 342), which has to be joined first.

## For the owner

Some of the asteroids you fly among have veins of ore. Hold G close to one: a beam from your ship breaks pieces loose and draws them aboard. Where you land and get out, five rocks with ore lie near your ship. G takes out a cutter, the left mouse button cuts, and you pick up what falls off by walking to it. Over a giant planet the beam draws helium-3 out of the clouds. Four pieces make a load in the hold, and the markets on stations buy it.

## Where it is

| File | What |
| --- | --- |
| `runtime/space/age/ores.js` | Which ore lies where, how long each takes, and pieces into loads |
| `Game/Space/fly/mine/mine.js` | The beam of the ship, the pieces, the clouds |
| `Game/Space/fly/mine/ore.js`, `look.js` | What asteroids with veins look like |
| `Game/Space/fly/mine/useMining.jsx`, `mine.css` | What stands on the screen, and the pieces into the save |
| `Game/Space/walk/dig/` | The rocks where he lands, and cutting them |
| `Game/Space/arms/cutter.js` | The cutter in his hands |
| `scripts/space-age/mine-test/` | A page of its own to look at rocks and beam |

Pieces that make no whole load yet are kept in `age.pilot.dug`. Names and prices are those of `goods.js`.

## Tells the AI, blocks or limits

- Tells the AI: nothing.
- New numbers on the Rules & AI page: `m-pace`, `m-pieces`, `m-rocks`. The hold is `n-hold`, which existed.
- Nothing is mined on the Earth on foot, during a job, or with the hold full. A rock that is shot to bits gives no ore. A rock that has been cut out is whole again at the next landing.

## What it brings

A full hold of 20 loads, worked out from the numbers with ten seconds from rock to rock.

| Ore | Minutes | Credits |
| --- | --- | --- |
| Ice | 8 | 2,000 |
| Iron | 10 | 4,000 |
| Copper | 11 | 6,000 |
| Titanium | 14 | 10,000 |
| Rare earth | 20 | 18,000 |
| Crystal | 25 | 26,000 |
| Platinum | 31 | 36,000 |
| Helium-3 | 48 | 44,000 |

## Tested

- In the game in Chromium: on foot on Mars (24 pieces of two ores dug, and all of them in the save, as five loads and four pieces over), the beam at an asteroid by Ceres, helium-3 over Jupiter.
- Windows' own shader compiler: 1.0 s for the asteroids, 2.4 s for the rocks on the ground. Both are made beside the game before they are seen.
- `ores.test.js`, `mine.test.js`, `dig.test.js`.

## Not tested

- A real graphics card, a real Windows computer, a phone, and the sound by ear.
- A full hold dug by hand from beginning to end: the times are worked out.
- In the game itself, no piece was seen coming aboard the ship; on its test page and in the tests it does.
- On foot on ice, on the Moon and by other suns.
