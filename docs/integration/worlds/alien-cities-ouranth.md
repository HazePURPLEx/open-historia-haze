# The city of the Ouranth

The owner agreed to the third look on 29 December. `src/Game/Space/cities/` opens it. Folder `src/Game/Space/walk/shell/`, test page `scripts/space-age/walk-test/shell.js`.

## The Ouranth's city
The second look (houses shaped like sleepers) was turned down: rows of one shape are not a city. It is built with the look of their station: pearl feathers, thin gold, violet glass, slate.

A long valley with eleven terraces, each a street with houses on one side and a view on the other. The avenue on its floor leads north to the crown: a round hall that opens like a flower, and over it two horns, 700 m high, that hold the dim star between them. A small white sun behind the viewer gives the light; neither moves, so there is no evening. At the south end a wall across the valley, as high over each terrace as over the avenue, with a gate that is always shut. The owner agreed to both, the gate and the black sky, on 29 December, 23:08.

- `plan.js`: where everything stands, pure sums: `round(off)` is a line round the valley, `STANDING` the houses, `GREAT` the great towers, `HALO` the feathered ring.
- `built.js`: eleven kinds of building (`KINDS`), each fine and plain: long houses with a wing folded on the roof, towers of flats, small houses, rows, domed halls, slim and great towers; lamp posts and flights of steps. `body` is a round or square form with storeys, `roof` and `plumes` lay feathers on it.
- `landmarks.js`: the valley, the bridges, the halo, the crown. `lights.js`: lamps seen from afar.
- `look.js` (kinds 210 to 219): pearl, gold, slate, walls with niches, windows with rooms behind them, feathers near (`feather`) and far (`plumage`). `heaven.js`: star, shell and sun, and behind them the stars and the Milky Way of `fly/wonder/heavens.js`, turned; `seenHere` is this city's own haze, dark, for there is no air outside.
- `end.js`: the gate and the wall (`gate`, `rampart`, in pieces, `RAMPARTS`, each in three finenesses), and `createOutside`: the plates of the shell with light in their seams and the ribs of `../masts.js`, which stand in no air. `TOWERS`, `GATE_HORNS`, `END` in `plan.js` say where; rails, lamps, porches and seats leave off there (`clearOfEnd`), and no house runs through the wall.

## Where it stands
Branch `claude/project-thread-yd1kif`, begun from `try/editor` with this city's files and the shared ones of `worlds/alien-cities`.

- What one sees at walking height, agreed to by the owner on 29 December: `kit.js` (porches before the niches, rails, lamps, seats, tables, stalls, sleepers in glass), stairs between all terraces, the round hall with its gate and its inside (`landmarks.js` `hall`), light on the ground (`lights.js` `createPools`).
- The sleepers: `scripts/space-age/shell/sleepers.js` lays the people's own body into four ways of sleeping and draws each from eight sides (`sleepers.webp`); `look.js` (`sleeper`) hangs that picture in the middle of the glass, always the side turned to whoever looks. Which one hangs where is told by a trace less red in the glass (`hex` in `plan.js` `ABOUT`).
- The windows: the glass lies 42 cm deep, behind it a room with floor, walls, a lamp, and a table, shelves or a sleeper (`look.js` `window`); no triangles.
- Four finenesses for each house (`built.js`), only what is seen (`many.js`), two shadows. A picture takes 0.7 to 1.6 million triangles without people (8.6 before), about twice that in the moment when the shadows are drawn anew. The lighter setting has smaller shadows that reach 80 m.
- `way.js`: what one can't walk through, worked out from the nets that are drawn, for each kind when one first comes near it. `way.test.js` walks up the avenue into the hall, up and down every stair, over every bridge, along every terrace, and runs and jumps about at random on worlds that pull more and less. A rail holds up to 9 m over it, the side of a stair at any height, so that nobody jumps over. No house stands under a bridge any more; one great tower (tier 2, west) moved from z 330 to 280, for the bridge ran into it.

What isn't tested: speed on a real graphics card; the gate and the new sky in the built game (they were looked at through `cities/inCity.js`, the way the game opens the city, with its people).

## For whoever opens it in the game
1. `createShell({ canvas })` gives what `createWalk` (`../scene.js`) gives: `follow(x, z, now, y)` (with the height, for the city lies in storeys), `ground(x, z, y)`, `solid()`, `edge`, `set({ full })`, `size`, `render`. Wait for `marksReady()` before the first picture.
2. Begin on the avenue, at about 0, 1100, looking north (turn 0). The city ends behind the last houses and before the gate (z 1144).
3. Its people come from `races/`; without them the avenue is wide and empty.
4. Its notice in the updates is written when it can be opened.

- Pictures: `scripts/space-age/walk-test/shell.js` is the page; what draws with it and the camera places lie in the project's files, `alien-cities/tools/`.

## The part all three cities share
Finished in one go so that nobody changes it twice; whoever needs something else in it says so first.

- `src/Game/Space/walk/many.js`: `createMany(scene, stuff, { casts })` draws many of one thing in several finenesses, leaves out what the camera doesn't see (`look(camera)` before every picture) and lets a plainer shape throw the shadow. `pieces(net, side)` cuts one great net into pieces, so that those out of sight are left out. `hold/scene.js` shows how both are used; with them the Hurn's street went from 10.4 to 3.2 million triangles a picture, and looks the same.
- `src/Game/Space/walk/marks.js`: fetches a city's surface pictures.
- `public/space-age/hold/cracks.webp` and `public/space-age/shell/grown.webp` are used by more than one city.

## Traps
- The star's layer in `heaven.js` is drawn over the far stars, which are points 13 km off: nearer, they shine through the ground beyond the wall.
- What the wall throws a shadow on: the sun stands behind it, so the first part of the avenue lies in its shade.
- `solid.clear` needs the height of the feet. Without it they count as standing on the avenue (0): there the first wall holds them, but on a terrace what stands on the avenue would hold them up.
- In the windows a look that goes neither up nor down has no floor to meet: divide by it and a dark line runs through every window at the height of the eyes.
- The far side of the shell lies before the star in the picture, for the star is drawn with the sky: `heaven.js` leaves out what lies behind the star.
- In `grow.js` a point where all of a row meet has no direction of its own and turns grey: never begin a net with a row of no size.
- `body` in `built.js` adds `off` in metres along the outward direction; as a factor it made huge slabs on oval forms.
- The avenue must not turn brown: little shine on the deck, thin gold lines. Too bright an ember loses its colour.
- In three.js r188 the surface colour in the light's sums is `material.diffuseContribution`.
