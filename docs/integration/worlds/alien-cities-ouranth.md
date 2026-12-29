# The city of the Ouranth

The owner agreed to the third look on 29 December. Nothing in the game opens it yet. Folder `src/Game/Space/walk/shell/`, test page `scripts/space-age/walk-test/shell.js`.

## The Ouranth's city
The second look (houses shaped like sleepers) was turned down: rows of one shape are not a city. It is built with the look of their station: pearl feathers, thin gold, violet glass, slate.

A long valley with eleven terraces, each a street with houses on one side and a view on the other. The avenue on its floor leads north to the crown: a round hall that opens like a flower, and over it two horns, 700 m high, that hold the dim star between them. A small white sun behind the viewer gives the light; neither moves, so there is no evening.

- `plan.js`: where everything stands, pure sums: `round(off)` is a line round the valley, `STANDING` the houses, `GREAT` the great towers, `HALO` the feathered ring.
- `built.js`: eleven kinds of building (`KINDS`), each fine and plain: long houses with a wing folded on the roof, towers of flats, small houses, rows, domed halls, slim and great towers; lamp posts and flights of steps. `body` is a round or square form with storeys, `roof` and `plumes` lay feathers on it.
- `landmarks.js`: the valley, the bridges, the halo, the crown. `lights.js`: lamps seen from afar.
- `look.js` (kinds 210 to 219): pearl, gold, slate, walls with niches, windows with rooms behind them, feathers near (`feather`) and far (`plumage`). `heaven.js`: sky, star and shell; `seenHere` is this city's own haze.
- About 8.6 million triangles in 78 calls, a bit over one second to put together here. Still too many for an ordinary computer.

## To begin from here
Branch from `try/editor` and take only this city's files and the shared ones out of `worlds/alien-cities`: `src/Game/Space/walk/shell/`, `scripts/space-age/shell/`, `scripts/space-age/walk-test/shell.js`, `src/Game/Space/walk/many.js`, `src/Game/Space/walk/marks.js`, `public/space-age/hold/cracks.webp`, `public/space-age/shell/`, this file. The same file added unchanged by several branches doesn't clash. Material numbers: 210 to 219.

## To do
1. Up close: the avenue, a terrace with its view, the round hall under the star, at the height of whoever walks there, as pictures for the owner before all is built.
2. Far fewer triangles: at most about 2 million a picture (`many.js`), a lighter setting (`set({ full: false })`) for weak computers, under two seconds to put together.
3. `plan.test.js`: what one can walk, and that nothing stands in the way.
4. Pictures anew, ESLint, the tests of this folder, a pull request into `try/editor` that nobody merges here. The main team opens the city in the game.

## The part all three cities share
Finished in one go so that nobody changes it twice; whoever needs something else in it says so first.

- `src/Game/Space/walk/many.js`: `createMany(scene, stuff, { casts })` draws many of one thing in several finenesses, leaves out what the camera doesn't see (`look(camera)` before every picture) and lets a plainer shape throw the shadow. `pieces(net, side)` cuts one great net into pieces, so that those out of sight are left out. `hold/scene.js` shows how both are used; with them the Hurn's street went from 10.4 to 3.2 million triangles a picture, and looks the same.
- `src/Game/Space/walk/marks.js`: fetches a city's surface pictures.
- `public/space-age/hold/cracks.webp` and `public/space-age/shell/grown.webp` are used by more than one city.

## Traps
- The far side of the shell lies before the star in the picture, for the star is drawn with the sky: `heaven.js` leaves out what lies behind the star.
- In `grow.js` a point where all of a row meet has no direction of its own and turns grey: never begin a net with a row of no size.
- `body` in `built.js` adds `off` in metres along the outward direction; as a factor it made huge slabs on oval forms.
- The avenue must not turn brown: little shine on the deck, thin gold lines. Too bright an ember loses its colour.
- In three.js r188 the surface colour in the light's sums is `material.diffuseContribution`.
