# One solar system he flies through himself

The owner asked for a solar system one can explore without selecting where to fly. It is in the game on this branch.

![Looking back at the Earth, by Jupiter, the hyperdrive from Saturn to Mars, Mars from its night side: all in one flight](one-system.jpg)

![The hyperdrive towards the Earth: names, distances and which of his fleets are there](one-system-hyperdrive.jpg)
![Coming to Saturn, its shadow on the rings](one-system-saturn.jpg)

There is a page of the flight alone as well: `node scripts/space-age/system-test/build.mjs <folder>` (serve the folder over http).

## How it goes

- The Sun, the eight planets, Ceres, Pluto, our Moon and the four far moons one can land on are all there at once, as large and as far from each other as they are. Planets and our Moon stand where they really do that day. **The four far moons are at their real distance and pace, but where they stand on their way round is made up.**
- The space bar turns the hyperdrive on. He goes where his ship points, as fast as 1.1 times his height over the nearest world each second, quicker when he leaves it, three times the distance from the Earth to the Sun a second at most. So every world slows him down by itself. Mars takes about 15 seconds, Neptune half a minute.
- It turns itself off where the whole of a world can be seen. Turned on again from there, it takes him down to its clouds or air. It can be turned off anywhere between the worlds.
- An hour takes a minute, as in the game. **Days pass on the way: as many as his engine needs for the distance** (the owner's pick). With no time at all in Dev mode or with the Far Door.
- Beside every world he can see stand its name, how far it is, and which of his fleets are there; beside the one he points at also how long the way takes.
- M and "Fly there" on the map stay as a second way. Other stars are only reached that way.

## How large his ship looks

The owner: "my ship should be tiny compared to the sun". Ship and worlds had their real sizes already, but he always looked on from as near behind the ship, so before the Sun it was drawn as wide as the Sun.

- `fly/behind.js` says how far behind his ship the picture is: as near as it always was beside a station (within 120 lengths, all the way back at 420) and on the way down to the ground, 1.5 times as far between the worlds, 3 times before the Earth, 5 before Jupiter, 9 before the Sun. It gets there slowly. `land/scene.js` takes it over from there and comes nearer; `fly/battle/` has its own picture, as near as ever.
- He aims from near his ship, not from where the picture is. A rock between his eyes and his ship shrinks away. The engines' flames grow a little with the distance, so that the ship is found before the Sun.
- A rock he aims at tells how far it is in metres. (It said thousands of kilometres.)
- On the space map (`zoom/shipsOn.js`, `drawMarks` in `ships/drawFleet.js`) a small dart stands for each ship, in the colour of its fleet. The Sun is larger and the planets smaller (`STAR` in `zoom/levels.js`, `SIZES` in `zoom/zoomView.js`): not their real sizes, or none but the Sun could be seen, but the larger is always clearly the larger.

## The Earth by night

`public/earth/lights.webp` is a map of the real lights (made by `scripts/space-age/earth-lights.py`, credit in `public/earth/CREDITS.txt`). `fly/earth.js` puts single lamps along streets into it from close by, over faint land, sea and clouds, with a thin line of air round the edge; `world/globeGl.js` shows the same lights on the space map. The game's own towns get a small light where the map is dark.

## What it does to his game

- He leaves a world and points at another for 0.7 seconds: he is bound for it, as on any trip. He points at another: he is bound for that one instead.
- He comes to a world: he is there that day. What waits there (jobs, a battle, a meeting) begins as it does after "Fly there", and the ground under him is made ready.
- He leaves his ship on the way: the trip goes on to the world he was bound for.
- He comes back to it before he is there, or loads the game: he is out there still, as far on as the days have brought him, with no film (`helm.js` `road`, `inGame.js` `openOn`). The save keeps how far he was from the world he is bound for (`age.him.off`); a save from before has him on the road there, as far on as the days that have gone. Only on the way to another star, where there is nothing to be seen, the light goes by for the rest of it.
- Time can stop by itself on the way, as anywhere, for what needs him: the hyperdrive goes off and he is asked, "Fly on" or "See to it first".
- Rockets and nuclear engines need days by the distance here, without waiting for the planets to line up as his fleets do: 259 days to Mars at its mean distance by rocket, 166 by nuclear engine.
- An Earth he has stopped goes on as he comes home, as with "Fly home".

## Our own picks, for the owner to see

The speeds above; where it turns itself off; nothing to shoot at while it is on (asteroids are there again as soon as it stops); a job he is in the middle of ends when he turns it on; no waiting for planets to line up; the ship turns itself upright on the way; names of the far moons show from 30 million km.

Eight numbers are on the Rules & AI page, under "Flying between the planets" (`SPACE_WAY` in `rules/numbers.js`): how fast the hyperdrive is, how much faster straight away from a world, the most, how high over a world it turns itself off and never lower than, how long he points at a world before he is bound for it, and how many days a rocket and a nuclear engine take. A change counts from the next time he turns the hyperdrive on. A deleted one is that nothing holds it back, or that it takes no time.

![The eight numbers on the Rules & AI page](one-system-numbers.jpg)

## What is where

`src/Game/Space/fly/system/`: `worlds.js` (where every world is and how it is turned), `drive.js` (the hyperdrive, the days, and what the middle of the space is), `picture.js` (hangs the worlds up, makes each ready on the way), `sun.js`, `over.js` (names over the picture), `inGame.js` (between all that and `fly/Flight.jsx`: the clock and the save). `worlds.js` and `drive.js` know no picture; `drive.test.js` flies from the Earth to Saturn.

`fly/scene.js` takes it as a place with a `system`; everything else about flying is as it was. The world he is near is always the middle of the space and turned as its own maps are, as `land/` needs it. The days go through `Live/clock.js` `wayTime()`; the way itself through `runtime/space/age/pilot.js` `withOwnCourse` and `withOwnArrival`.

## How it looks

- Jupiter and Saturn each have a picture of their clouds, 4096 and 2048 points wide (`public/space/giants/`). `scripts/space-age/giants/bake.py` works them out: the colour of every latitude is written there by hand, and the bands are then stirred by winds and storms. Nothing comes from a photo. `worldMaps.js` `loadGiant` fetches them, `fly/planet.js` `createGiant` draws them; Uranus, Neptune and the giants of other stars are drawn as before.
- Saturn throws its shadow on its rings. From the Earth he comes with the Sun behind him, where that shadow lies out of sight behind Saturn: it shows from the side.
- In the hyperdrive the Milky Way is drawn long, blue ahead and gold behind (`fly/system/stream.js`), and the stars fade into lines. It comes from about eight half widths away from a world and is gone near the next; no line of dust is ever drawn over a world (`fly/scene.js` `rushing`).
- Saturn's rings light its night side a little. Close up they are hundreds of thin ones (from "Make space look less bland"). Jupiter and Saturn throw their light on the ship.
- Seen from farther off, the night side of a world with ground is dark. Low over it his eyes still find a little.
- The names have a dark edge, and Saturn's stands clear of its rings. Between worlds an arrow at the edge shows where the one he is bound for is.

## Not in it yet

His fleets' ships themselves (only their names stand by the worlds); stations; comets and the asteroid belt. When he leaves his ship beside Jupiter or Saturn and takes it again, he begins over the moon there he can land on (Callisto, Titan), not where he left it. While the worlds are made in the first seconds the picture can stop for up to a third of a second, seven times, on a computer without a graphics card.

## Tried

- In the built game, in a saved game with a pretend AI, in Chromium without a graphics card, steered by a script and not by hand: Venus, Mars (down to a city, landed, up again), Jupiter, the way to Titan, Neptune, Uranus, home to the Earth. The day, where he is and where he is bound for were right in the save each time.
- On the way: stopped between two worlds, M and back, left the ship and took it again, the EU referendum stopped time and "Fly on" went on. "Fly there" from the map to Venus, Neptune and Uranus. Taken up again standing on the ground. Tab on the ground. A rescue that waited at Venus could be begun on arrival, and turning the hyperdrive on put it back to be begun again.
- Mended on the way: straight down into the air at few pictures a second he stood still at the top of it (`land/way.js` `goesDown`).
- With changed numbers in the save (three times as near a second, five radii high): from Callisto to Mars, there at 4.99 radii and counted as arrived. Mended on the way: coming to Saturn or Jupiter itself he still counted as under way, so jobs there stayed hidden (`picture.js` `ground`); and with a great stopping height he never counted as arrived.
- Mended: with the hyperdrive turned on while he points at the ground it goes off again at once, and time stood still from there on (`Live/clock.js` `wayTime`). Tried again in the built game over Callisto: time goes on.
- In the version of 29 December (`c97d7b413`), with the rebuilt Orionis: Mars to Saturn (nine days) and home (ten days), stopped by itself each time, the day and the place right in the save. Kourou took the ship. On Mars it landed on open ground on a slope, stood there after leaving and coming back, and the place was kept. For the last few hundred metres the script set the ship lower by hand. Not tried: landing on the pad of a base with the Orionis.
- Still to make: a clip of Jupiter with its red spot in view, then Saturn, with the rebuilt Orionis. (Jupiter turns once in ten hours; at the hour of a flight that is ten minutes of waiting. Coming straight from Mars he always arrives on the lit side.)
- `rules.test.js` has two failures (the list of rules is older than the words in the code; three fixed rules where six are expected). Both are there without this work too.
- Tests: `fly/`, `land/`, `Live/`, `pilot.test.js`, the notice, the catalog. Not the whole suite.
- Nothing here asks the AI for anything or tells it anything.
- Not tried: a real graphics card, the Windows client, an Earth he has stopped, a rocket's long way (time stops often there), Dev mode.
