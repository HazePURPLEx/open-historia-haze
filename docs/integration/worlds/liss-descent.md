# Down to the Liss from space, without a loading screen

The owner's goal (31 December 2026): on the Liss' world there is no loading, only travel. The first piece is the way from space down to the city. It works only in a build with `VITE_MADE_WORLDS=1`, and nothing of it reaches players yet. Earth is not touched: nobody flies down there.

## What he sees
From the flight round Calal III he picks "The city of the Liss". The ship turns over the ball and dives at the place where the city lies (its islands are seen from up there), the air begins to glow, the glow turns white, he flies through clouds for as long as the city takes to be made, the clouds open, the city lies before him over the sea, the ship glides in over the landing pads and sets down, and the camera moves into his own eyes as he stands beside it. Then he walks. No bar, no still picture.

## How it works
| File (`src/Game/Space/made/travel/`) | What it does |
|---|---|
| `dive.js` | the way over the ball and down, until the clouds shut. Pure. |
| `phases.js` | how many seconds each part takes |
| `descent.js` | the picture: glow, clouds, his ship |
| `descentWorker.js`, `passage.js` | drawn by a worker on a canvas over the page, so that what the page has to do doesn't stop it. `beside(canvas, …)` is for any other such picture (the light of fast travel can use it) |
| `ahead.js` | fetches a place's files early, makes nothing |
| `glide.js`, `arrival.js` | from under the clouds to the landing pad, and from behind the ship into his eyes |

`fly/Flight.jsx` dives and hands over; `SpaceMap` → `AtStation` → `InCity` → `Sea` → `CityWalk` are told that he `falls`/`comes`; `CityWalk` says `ends()` when the city is ready and `opens()` once its first picture is drawn. `pad` in `doings/liss/city.js` says where the ship sets down. For the save he is docked at the station from the moment he dives, so nothing new is written. Where a browser can't draw beside the page, he comes down with the bar as before.

**Where people walk is kept in a file** (`doings/liss/folk/capital.js`, `ismere.js`): it took 12 seconds behind the clouds and takes a twentieth of a second now. After any change to either city: `node scripts/space-age/city-life/folk.mjs`. A test fails if it was forgotten; the city still works then, only slower.

## How long the clouds last
The first run on a real PC (RTX 3070, 1920 x 1009, 31 December 2026): 59 seconds in the clouds, 124 pictures a second meanwhile, the longest stop 1.6 seconds; 99 a second as the city comes nearer, 90 standing in it. A minute behind clouds is a loading screen by another name. What it was made of, and what is done about it:

| What | Before | Now |
|---|---|---|
| The people (skins, bodies, heads, clothes) | made after the city, and drawn before their shaders were there | `made/join/aheadIn.js` opens those of the keepers and the nearest passers-by in a worker while he still flies round that world (2.5 seconds after he came near); the city takes them over. The rest is made beside the shaders |
| The shapes of the city | worked out on the page, one after the other | asked of a worker (`made/shapeAsked.js`) |
| Shaders | asked for when everything stood, about 35 of them for the wrong kind of picture | asked for as each thing joins, never twice; nothing is drawn before its shader is there |
| Rooms and narrow places | worked out before landing | worked out when they are first asked for, and in the first seconds on foot (`made/doings/way.js`) |
| About 2 GB of shapes and pictures | sent in one go in 2.5 seconds, which held up whatever else was drawn | in portions of about 8 MB, and each waits for the one before (`zoom/madeReady.js` `cardDone`) |

A stopwatch page (nothing drawn, shaders ready after as long as Windows' own compiler took for them, four at once, four slow cores) says 50 seconds before and 25 now. By that the PC above should be at 10 to 15 seconds. **That is a guess until it is measured there**, and so is whether the longest stop is gone. The trial app takes the time of every picture (`scripts/space-age/trial-app/meter.js`, only in that app, the game knows nothing of it): ten seconds after the landing it shows the numbers and writes them into "The way down.txt" beside the program.

### Trial 4 on a real PC, and what changed after it (2 January)
jj, trial 4, RTX 3070, 1920 x 1009: dive and clouds 123 pictures a second, but 13 stops over 100 ms (longest 785 ms) and **35.7 seconds inside the clouds**; landing 97 and standing 92 pictures a second, no stop over 49 ms. And the shadows on the ship were blurred.

- **The city is made before he dives** (`made/join/cityAhead.js`): 2.5 seconds after he has come near their world, on a canvas nobody sees, all of it: shapes, insides, people, and the way to the graphics card. Once the clouds have closed it goes on at full speed, and `CityWalk.jsx` takes it over with its canvas, finished or not. If he flies on, all of it is let go of. Not on weak devices (`isConstrainedDevice`): there it is made in the clouds as before. If his weapons, his ship or the rules there have changed meanwhile, it is made anew.
- **Quietly** (`src/runtime/quiet.js`): while `quietly()` is on, whatever is made in breaths does about 4 ms with each picture. Whoever makes something long there should use `breathe`, `piece` and `inBreaths`. What can't be cut is worked out one piece at a time beforehand (`early`, `taken`; `earlyIn` in `made/scene.js`).
- **The ring's shapes are made in a worker** (`made/planet/ring/shapes.js`): about six seconds of work in pieces of up to 0.6 seconds were done in the page while he flew.
- **The ship's shadow on itself** is its own (`made/travel/ownShade.js`), 2048 points for the ship alone, thrown with every picture. Before, it came from the city's picture of the sun: 6 cm a point, smoothed over 13 cm, and only thrown anew now and then, so that on a moving ship it lay where the ship had been. The shadow it throws on the ground is thrown again and again in pieces as long as it comes (`throws` in `made/scene.js`).

Measured here (four slow cores, nothing drawn, shaders ready after Windows' own time): the whole city takes 49 seconds beside the flight. The flight's pictures stay at their pace, with about 35 single ones over 100 ms instead of half a minute at a standstill. **How it is on a real card is a guess until measured**; the trial app's numbers now have a line for the flight before the dive.

Only this way down had these causes. Landing on the ground of other worlds throws the shadow with every picture, and is not in the clouds.

## The ground of every other world
"The ground is being made ready" (`land/`) is the same wait for whoever flies down to a moon or a planet himself.
- It could last for ever: whatever went wrong while the ground was made, he hung over it. Now it is begun once more, and if that fails too his ship is back in its flight (`land/inGame.js` `work`). A worker that fails is replaced (`open/crew.js`).
- Every look at the map or the menus threw the ground away. Now it stays as long as the world, his places on it, his ship and the light are the same (`same`).
- It is begun as soon as his ship is bound for a world, and goes on while "On the way to" is shown (`ahead`, `makes`).
- He is told that he waits only after two and a half seconds of it.

Timed for TRAPPIST-1 b by itself: about 5 seconds, half of it for the shaders (6 seconds of Windows' compiler, four at once).

## NEXT
1. The numbers of the second app from a real graphics card. If shaders are still the longest part: have them made ready by a worker with a picture of its own while he flies (the browser keeps them for the page).
2. Sailing between the islands, fast travel and the way back up into space in the same manner.
3. The hour: `lightAt(hourNow())` picks day, dusk or night for the clouds. With the moving light of `claude/project-thread-7gh6fi` it has to follow that instead.
4. There is no sound of wind or entry.

Not tried: a real graphics card, Windows, a phone, ships of his own design.
