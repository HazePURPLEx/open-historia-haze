# From space to the ground and back (a trial, not in the game)

28 December 2026. Nothing in the game opens this yet. The owner said yes at 18:00 to one unbroken way from space to standing on the ground and back, Mars first, as a test page. It joins the flying (`src/Game/Space/fly/`, `flying.md`) and the walking (`src/Game/Space/walk/`, `walking.md`).

## How it works

There is no moment where one picture takes the place of another. The world as `fly/` draws it stays there all the way down. The ground of `walk/` lies over it in its true place, and comes in while it is only a few points of the picture wide (from 0.48 to 0.2 of the lowest height `fly/` allows). So nothing needs to be hidden, and it works without air too.

| File in `src/Game/Space/land/` | What it does |
| --- | --- |
| `way.js` | The way down and up: speed, braking, turning, landing, lifting off. Pure, tested. Metres, x east, y up, z south, the ground at 0. |
| `lie.js` | How high the roofs are, and where the pads are. |
| `scene.js` | `createLanding({ fly, on, canvas, place, mark, city, craft, … })`: `prepare(ms)` makes the ground a little at a time while he is still in space, `goesDown()` says when to take over, `begin()`, `frame()`, `land()`, `goOut()`, `goIn()`, `rise()`. When `frame` gives `out`, he is back in `fly/`'s flight. |
| `ship.js` | His ship as it stands on the ground, in the light of the place, with three legs. |
| `glow.js`, `clouds.js`, `lamps.js` | The glow round his ship, clouds from 2.3 to 3.7 km, the city's lights from far above. |

The order of a picture: the world and sky (`fly.beyond`), the ground (`walk`, laid over it), his ship, the glow. Between 420 and 170 m his ship goes over from the light of space to the light of the place.

In space a ship is drawn far too large, or it couldn't be seen. On the way down it and the distance to the camera shrink together to its real size (6.4 m to a length), so nothing seems to change.

## What it asks of the others

All of it is off unless asked for.

- `fly/scene.js`: `on` (a renderer made elsewhere), `beyond`, `rise`, `ship`, `look`, `lit`. `fly/planet.js`: finer ground close up, `open` and `hue`.
- `walk/scene.js`: `makeWalk`, the same as `createWalk` but a step at a time, with `on`, `rim` and `late` (0 by day to 1 as the Sun goes down). `walk/city.js`: `makeCity`. `walk/air.js`: `thins`, `late`. `walk/finish.js`: `over`, `much`, `veil`.

## Limits a player meets

He sees each of these on the page, except where it says so.

- He can go down only near the place (75 lengths of `fly/`), and low down he can't leave it sideways, only by going up. The page says the first, not the second.
- The nearer the ground, the slower he gets, and the less steeply he can dive. He can't crash.
- He sets down from 260 m or lower, where it is flat and free for 11 m round him: not on roofs, in water or on a slope. Within 100 m of a pad he lands on the pad.
- While domes stand he can't get out: there is no air outside. The trial city has none.
- No landing on gas giants. Nothing here offers it.

## The test page

```bash
node scripts/space-age/land-test/build.mjs <folder> [moon]
node scripts/space-age/land-test/shoot.mjs <folder> <folder for pictures> scripts/space-age/land-test/shots.json [names]
```

## Checked on 28 December

The whole round in Chromium with real keys and the mouse, all four ships, fuller and lighter, and with reduced motion. From the top of the air to the pad takes about 40 seconds. The Moon in pictures, from 70 km to standing on its pad. The last picture before the hand-over and the first after it are the same.

Not known: how fast it runs on a real graphics card.

## Next

- `walk/isles/scene.js` (the Liss sea world) needs `on` and a step at a time as well.
- Wild worlds need a ground without a city.
- In the game: `Flight.jsx` `down(to)` is where this goes in.
