# One solar system he flies through himself

A trial, not in the game. The owner asked for a solar system one can explore without selecting where to fly.

![The Earth, the Moon, the way to Mars, Jupiter, Saturn and the Sun, all in one flight](one-system.jpg)

`node scripts/space-age/system-test/build.mjs <folder>` makes a page (serve the folder over http). Keys and what is written over the picture are in `scripts/space-age/system-test/page.js`.

## How it goes

- The Sun, the eight planets, Ceres, Pluto, our Moon and the four far moons one can land on are all there at once, as large and as far from each other as they are. Planets and our Moon stand where they really do that day. **The four far moons are at their real distance and pace, but where they stand on their way round is made up.**
- The space bar turns the hyperdrive on. He goes where his ship points, as fast as 1.1 times his height over the nearest world each second, quicker when he leaves it, three times the distance from the Earth to the Sun a second at most. So every world slows him down by itself. Mars takes about 15 seconds, Neptune half a minute.
- It turns itself off where the whole of a world can be seen. Turned on again from there, it takes him down to its clouds or air. It can be turned off anywhere between the worlds.
- An hour takes a minute, as in the game. How days pass on the way is the owner's to pick; the page has all three: as many as his engine needs for that distance (as trips do now), one a second, or none.

## Our own picks, for the owner to see

The speeds above; where it turns itself off; nothing to shoot at while it is on (asteroids and drones are there again as soon as it stops); the ship turns itself upright on the way; names of the far moons show from 30 million km.

## What is where

`src/Game/Space/fly/system/`: `worlds.js` (where every world is and how it is turned), `drive.js` (the hyperdrive, the days, and what the middle of the space is), `picture.js` (hangs the worlds up, makes each ready on the way), `sun.js`. The first two know no picture; `drive.test.js` flies from the Earth to Saturn.

`fly/scene.js` takes it as a place with a `system`; everything else about flying is as it was. **In the game `Flight.jsx` doesn't use it yet.** The world he is near is always the middle of the space and turned as its own maps are, as `land/` needs it.

## Not in it yet

The way down to the ground, his colonies and stations, other fleets, the look of worlds he has made green, sounds. While the worlds are made in the first seconds the picture can stop for up to a third of a second, seven times, on a computer without a graphics card.

## Tried

All sixteen worlds in one flight, stopping between them, all three ways of passing days, by hand with real keys and mouse in Chromium. Not on a real graphics card and not in the Windows client.
