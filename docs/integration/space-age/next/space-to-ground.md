# From space to the ground and back

28 December 2026. The owner said yes at 18:00 to one unbroken way from space to standing on the ground and back, and at 19:13 to linking everything together. It is in the flight of the game (`src/Game/Space/fly/Flight.jsx`) on every world; the Earth has its real ground since 29 December ([landing.md](../../earth-globe/landing.md)). The test page stays beside it. It has not joined `try/editor`.

## In the game

- `land/inGame.js` stands between `Flight.jsx` and `scene.js`: it makes the ground of the place nearest to him ready while he is still in space, changes over where the air begins, and makes the next place ready when he flies on to it.
- He comes down anywhere (`src/Game/Space/open/`). At a place of his it is the very city he walks through (`walk/hisCity.js`).
- **Out of his ship he has all he has under "Walk here".** `Flight.jsx` gives `scene.js` its `feet`: `walk/afoot.js` with `useFoot.js` and `FootScreen.jsx`, the ground and his ship as `outdoors`. Who is about, and how they look, is `walk/company.js`, the same for both. On open ground nobody is about; his weapons and things are with him all the same. There is one seat (`useSeat`, kind "ship").
- **One clock.** The Sun stands over his place by the hour (`talk/night.js` `sunWay`), from space as on the ground, and goes on with it. Worlds that always show their star the same side, and moons with their giant beside them, keep it where it is (`turns` of `fly/places.js`). Over the Earth the clock is London's and the Sun stands where it truly does (`sunOverEarth`).
- His hands are shaped while the ground is made (`arms/hands.js` `readyHands`): done as he got out it held the picture up for a second.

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

- The nearer a planet, the slower he flies. He loses his ship only when he forces it into the ground for a while ("Pull up" is said first), and has a new one at once.
- He sets down from 260 m or lower, where it is flat and free for 11 m round him: not on roofs, in water or on a slope. Within 100 m of a pad he lands on the pad.
- He can shoot any way on the way down. Shots from the ship break nothing there.
- **The ground near him** is photographed sand, crust and gravel, and rock where it is steep (`walk/scans.js`, `walk/groundLook.js`), without colour of their own: each world gives them its own. They lie in his way of measuring (`spot`), each twice and turned, so nobody sees them come again, and further off the same again larger. The stones are four scanned ones; they lie in groups, with pieces broken off round them and sand against their feet (`walk/outdoors.js`). What it was made from: `scripts/space-age/ground/README.md`. 4 MB to fetch, about 22 MB for the graphics card; until it has come the ground is even and the old stones lie there.
- From some hundred metres up, where the trees themselves are not set down any more, their crowns are drawn on the ground from a map of how thickly they stand (`walk/woods.js`), and further up they run together into one dark green.
- A city whose site lies under its world's sea stands on an island as high over it as over its own sea (`pavedAt` in `open/height.js`), so there is one level of water and no step in it.
- Where the air has a strong colour of its own, as on Titan, the light on the ground has it too, the ice there lies under the same dust, and the eye makes up for only a little of it (`walk/heavensOn.js`, `walk/scene.js`).
- High up his ship is drawn larger than it is, as in space: over Mars 1.05 times at 5 km, 1.4 times at 10 km, 60 times at 50 km; over the Moon, whose way down is shorter, 1.5 times at 5 km and 6 times at 10 km. It has its true size from a few kilometres up to the ground, and in the picture it never changes size.
- Near a world (within a fifth of its radius over its air) he is slow along its ground as well as towards it, and goes on round it. Who points away from it gets his speed back at once.
- No tree, bush or large stone stands within 11 m of where his ship stands.
- A ship left standing is there again when he steps into it, to the metre and its nose the same way.
- The towns of the Liss, white from space, aren't on the ground yet: under them are the sea and the islands.
- Stones lie elsewhere every 8 km or so, always the same ones at the same place.
- At night the ground, and the night side of a world he is over, are a little lighter than they would be.
- No landing on gas giants. Nothing here offers it.

## The test page

```bash
node scripts/space-age/land-test/build.mjs <folder> [moon]
node scripts/space-age/land-test/shoot.mjs <folder> <folder for pictures> scripts/space-age/land-test/shots.json [names]
```

## Checked on 28 December

In a real game in Chromium: from the space map to Ares on Mars, down, landed, out on foot. With `Flight.jsx` by itself: Mars and the Moon, by day, in the evening and at night, his own designed ship, open ground, the lock into a dome, talking, his things, in and out again, M, Tab and Esc.

Not known: how fast it runs on a real graphics card.

## Seen on 29 December, for later

- "Too low to go further down" is still written there while he lifts off.
- The grass ends in a ring about 34 m round a ship that stands.
- From 4 to 8 km up the land is rather even.
