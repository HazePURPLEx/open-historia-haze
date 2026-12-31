# City life: what one can do in a people's city

State: built for the Liss' city by night, to be tried on a page of its own. Nothing of it is in the game yet: all worlds change in one update. No pull request.

## What there is

| Place | What one does there |
| --- | --- |
| The Pearl Guard | Looks at the four weapons of the Liss (each hangs large over the counter) and buys them. They are among his things afterwards and work wherever he fights on foot. |
| The Seventh Plate | Sits down at a table, eats and drinks, and hears one true thing of the day: what is cheap, what is wanted, what hangs on the job board. |
| The Low Tide | A dance club, open 18:00 to 5:00. Music, lights and dancers keep one beat. At the bar: drinks, and people who look for work on a ship. |
| Market hall, job board | The market and the board of the station above the city. |
| Four stations | He waits, gets on, walks about in the front carriage, and gets off where he likes. Trains go one way; at the last stop everybody gets off. |
| Seven teleporters | From each to each of the others. |
| Space port | Back up to the station. |

A small map in the corner turns with him. `C` opens the large one: pick a place, and lights on the ground lead there.

## Files

- `src/Game/Space/made/doings/`: shared by all peoples. `CityWalk.jsx` (screen, keys, counters), `cityWalk.js` (puts the parts together; knows no save), `kinds.js` (what there can be, with its sign), `places.js`, `way.js` (the way on foot), `map.js`, `ride.js` (trains), `rooms.js` and `roomLook.js` (insides), `showArms.js`, `music.js`.
- `src/Game/Space/made/doings/liss/`: what is the Liss' own. `city.js` is all that `CityWalk` gets. `venues.js` is plain data, because the worker that lays out the land reads it too.
- `src/runtime/space/age/cityGoods.js`: what is sold, and what it does to the save.
- `scripts/space-age/city-life/`: `build.mjs` makes the page to try it (`try.jsx`) as a folder; `shoot.mjs` takes pictures of single views.

## Another people's city

1. The world itself (`made-worlds.md`), with houses left free for the places.
2. A folder beside `liss/`: rooms, fronts, places with their hours and keepers, and a `city.js` of the same form.
3. Their weapons' names and their food in `cityGoods.js` (`CALLED`, `MENUS`).

Nothing else is needed: map, way, trains, counters and music work from those lists. `carriage` and `trams` can be left out where there are no trains.

## Rules it keeps

- Tells the AI: nothing new.
- Blocks or limits: opening hours of three places. A weapon costs what the armoury asks for its kind; hiring, market and jobs are the game's own. Food and drink cost 0.1 to 0.4 credits. Trains and teleporters are free, and walking about passes no time.
- A drink counts as a drink, as at any bar.
- Everybody in the club is grown up and dressed.

## Nothing is made while he walks

What is first drawn while somebody walks stops the page: its program is compiled, its pictures and shapes go to the graphics card. So `ready(tell)` in `cityWalk.js` makes all of it behind the loading picture: the city, the insides, the people, the keepers, the way there, and then `made.prepare()` (`made/prepare.js`), which compiles, uploads and draws once whatever stands in the scene, seen or not.

- Whatever is added later (guards, a weapon in his hand, a new shop) has to stand in the scene, unseen, before `ready` prepares it. No new lamps of three.js afterwards: another number of them makes every program anew.
- Six of the people's looks have a whole model, made beforehand, four at most at once and within 5 m; everybody else is the light double (`crowd/near.js` `kept`).
- How sharp it is drawn is tried once while it loads, not changed later.
- `node scripts/space-age/city-life/stalls.mjs <built folder>` walks a round by script and lists what is still made after the first step. It should say `programs: 0` everywhere. `SHADERS=<folder>` writes the shaders out for `windows-shaders/time.sh`.
- The trial page shows pictures a second, the processor's and the card's time, the slowest picture and where it was; `Y`, `U`, `I`, `O` leave parts out, `G` changes the graphics, `P` puts it away (`measure.jsx`, not in the game).

## Traps

- Files in `made/worlds/` are all taken for worlds by `made.test.js`. A people's places belong in `doings/`.
- After every jump (`there`, `to`, getting off) the crowd has to be told: `crowd.comes`. `cityWalk.js` does it.
- In a page played by a script with `?still`, pictures are made only by `pump()`. Playwright's `waitForFunction` then needs `polling`, since it waits for pictures otherwise.
- People of `arms/people.js` need `fitted()` to get the light of the lamps by night; else they are black.
- A picture's time can lie a little before the last one's. A step back in time lifts people off the ground: `CityWalk.jsx` never lets it be less than nothing.

## Checked

`doings.test.js`, `liss/rooms.test.js` (nothing cuts into anything, standing guests included), `cityGoods.test.js`. Played through by a script in Chromium. Not tested: a real graphics card, a phone, other browsers.
