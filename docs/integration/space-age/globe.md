# The space age: the real Moon, and fleets on the 3D globe (after jobs 145 and 156)

**27 December 2026 · Helper Three · `space/ground`.** Built on `space/age` with Nova Prime (156) in it.

## For the owner
- **The Moon has its real ground.** From space, and while you turn it green, it is drawn from the heights NASA measured with a laser from orbit. Its dark plains go green and then become seas, and its craters fill up as round lakes.
- **Your fleets are on the 3D globe too.** A fleet that guards, fights for, helps or stands over a country flies above it, small, with its name. Press it and its page opens. From far off one ship stands for the fleet.
- **Mars opens from space again.** It had stopped when Nova Prime went in. That never reached the test version.

![The Moon, from bare to green](moon.webp)
![Fleets on the globe](fleets-globe.webp)

## What changed
- `public/moon/{heights,rivers,clouds}.webp`, 1.9 MB, fetched when the Moon is first looked at from space, or its ball has turned green. The map is LOLA's (LRO), as the US Geological Survey publishes it; `look/moon.py` fetches it, `public/moon/CREDITS.txt` says whose it is.
- `world/worldMaps.js`: the worlds with maps of their own are one list, `FILES`. `stars/worldBall.js`: a world round another star that wears the Moon's skin keeps the made ground, so it is not a copy of our Moon.
- `ships/overLand.js`: which fleets are over a country, for both maps (moved out of `FleetsOver.jsx`), and how they are drawn on the globe. `Map/SpaceLayer.jsx` lays them on the canvas the satellites are on.
- `openSpace.js`: what was asked for is read while the page is first drawn and let go of once it stands. Before, the first press on a fleet could open Space on its front page.
- Tests: `world/turning.test.js` opens the real globe component with a pretend screen and clock: it turns, comets fall, and with Reduce motion neither happens. With the old fault put back, two of its four fail. `world.test.js` fetches every world's own maps.

## What was chosen
- **The Moon stands 500 m lower than measured,** all of it, so that the same water covers as much as on Mars, about a third. The shape is as measured.
- **On the globe a country is where the globe writes its name:** the list the place search has already, so nothing new is worked out.
- **Cheap:** with no fleet over a country nothing of it is fetched or drawn. With some, the ship pictures are the ones the Political map uses, and it draws again fifteen times a second only while one is on the side he sees, and not with Reduce motion.

## Where the globe is
A game played as one person on the usual map has the flat Political map in its place, always. The 3D globe of the Earth is what other maps have, with "Globe" switched on.

## Tried
- The Moon and Mars in the page's globe, bare and green. Not played in the built game: the Moon there, and a skip while it turns green.
- Fleets in the built game at 1366 by 768, on the globe with the usual countries (the flat map's file held back, so that the game fell back to it): over France, Russia, Nigeria and Australia from far off, over France from near and from very near, and a press that opened First Fleet's page. The fleets were put into the save by hand.
- Not known: frames a second on a real graphics card.
- **What the AI is sent:** nothing new; nothing here writes to it.
