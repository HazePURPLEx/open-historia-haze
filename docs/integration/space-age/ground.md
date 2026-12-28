# The ground of a colony (job 144, first part): the trial

**The trial and its address were taken out on 27 December: the ground is in the one map now.** What follows is how it was tried.

It could be opened with `?spaceTrial=ground` in the address; that is gone since 27 December. It is a made-up city on Mars. It reads no game and keeps nothing.

**What to try on the owner's PC:** press "World" (all 61 plots), then "A second Earth", and turn the land with the mouse. The frames a second stand in the top right corner. Then press "From above" for the flat drawing.

## What is there

| File | What it is |
|---|---|
| `src/runtime/space/age/plots.js` | Plots 0 to 60, going round from the middle. One place for who lies beside whom: the page in 3D, the page from above and the rules all read it. |
| `src/runtime/space/age/districts.js` | The twelve districts: name, what each does, what it is better beside. |
| `src/Game/Space/Ground.jsx` | What a page uses: `plots, free, pick, bars, towers, place, seed`, and `onPick`. It chooses 3D or from above itself. |
| `src/Game/Space/ground/land.js` | The land as sums (no three.js): height, sea, trees, all the same each time for the same `seed`. |
| `ground/scene.js`, `buildings.js`, `soils.js` | The 3D, the twelve models, and the colours of ten worlds. Fetched only when somebody opens the page. |
| `ground/flat.js`, `GroundFlat.jsx` | The same land and city from straight above. |

## Choices made

- **3D first, from above as the fallback.** It goes over by itself where there is no 3D, and where the computer stays under 8 frames a second with the least of everything. He can also choose it.
- **Five steps of detail** (how fine the picture, how many trees). It goes down a step when a frame takes over 24 thousandths of a second and up again only after a good while of quick ones.
- **Nothing is drawn while nothing moves.** On a dead world the page costs nothing until he touches it. With sea or cloud it draws all the time, unless Reduce motion is on.
- **Shadows are drawn again only when something is built or changes,** not each frame.
- **Each colony has its own piece of land** (`seed`), but the ground under the 61 plots is always level and dry. The outermost plots of a full colony can stand at the water's edge on their slabs.
- **Domes come down when the air can be breathed,** and the homes in the middle then grow into towers.
- **Moon and other airless worlds** keep a black distance and hard light.

## Measured

This machine has no graphics card, so frames a second here say nothing (1 to 2). What a card has to do, shadow pass included:

| | Triangles | Draw calls |
|---|---|---|
| Bare Mars, 19 plots | 1.1 million | 45 |
| Second Earth, 19 plots, full forest | 2.9 million | 45 |
| Full colony, 61 plots, least detail | 0.8 million between shadow passes | 65 |

Working out the land takes about half a second, a little at a time, and the whole page about a second.

## Checked

By eye at 1920 by 1080 and 1366 by 768: five moments of Mars, 31 and 61 plots, both drawings, building on a free plot, turning and coming closer, Reduce motion, a browser with no 3D, and the Moon, Saturn's, Pluto's and Venus's ground. Tests: `ground.test.js`, `plots.test.js`.

**Not checked:** frames a second on a real graphics card. That is what the trial is for.
