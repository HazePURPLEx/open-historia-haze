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

**Where people walk is kept in a file** (`doings/liss/folk/capital.js`, `ismere.js`): it took 12 seconds behind the clouds and takes 0.04 now. After any change to either city: `node scripts/space-age/city-life/folk.mjs`. A test fails if it was forgotten; the city still works then, only slower.

## What is measured and what is not
Without a graphics card (this is all there is here) the way takes minutes, and most of the stops come from the graphics part of the browser, which page and worker share: uploading about 1 GB of shapes and 0.7 to 0.9 GB of pictures and linking the programs can hold up the clouds too. **Only a computer with a graphics card can say how long the clouds last and whether they ever stop.** For that the trial app takes the time of every picture (`scripts/space-age/trial-app/meter.js`, only in that app, the game knows nothing of it): ten seconds after the landing it shows the numbers and writes them into "The way down.txt" beside the program.

## NEXT
1. The numbers from a real graphics card. If the clouds stop there: hand over shapes and pictures in smaller portions.
2. Sailing between the islands, fast travel and the way back up into space in the same manner.
3. The hour: `lightAt(hourNow())` picks day, dusk or night for the clouds. With the moving light of `claude/project-thread-7gh6fi` it has to follow that instead.
4. There is no sound of wind or entry.

Not tried: a real graphics card, Windows, a phone, ships of his own design.
