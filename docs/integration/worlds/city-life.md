# City life: what one can do in a people's city

State: built for the Liss' city by night, to be tried on a page of its own. Nothing of it is in the game yet: all worlds change in one update. No pull request.

## What there is

| Place | What one does there |
| --- | --- |
| The Pearl Guard | Looks at a weapon on the wall and buys it right there, or picks from all four at the counter. They are among his things afterwards and work wherever he fights on foot. |
| The Seventh Plate | Sits down at a table, eats and drinks, and hears one true thing of the day: what is cheap, what is wanted, what hangs on the job board. |
| The Low Tide | A dance club, open 18:00 to 5:00. Music, lights and dancers keep one beat. At the bar: drinks, and people who look for work on a ship. |
| Market hall, job board | The market and the board of the station above the city. |
| Four stations | He waits, gets in at the door he stands at, walks about in the carriage, and gets off where he likes. Trains go one way; at the last stop everybody gets off. |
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

## Whatever looks solid is solid

Each shape says beside itself what of it is solid (the fourth entry in a kit: `kitCanal.js`, `kitLiss.js`, `kitSpires.js`, `street.js`, `doings/liss/solid.js`):

- `0`: nothing. A number: a round in its middle, so many times its width.
- Or a list of rounds `[x, z, r, up]` and boxes `{ x, z, w, d, turn, y, high }` in the shape's own measures (`w`, `d` half as wide and deep). `made/solids.js` makes them: `wall`, `along`, `bent`, `round`.
- The shops of `made/inside/` have their lists in `inside/stops.js`.

`made/stops.js` keeps him out of all of it, `walk/walker.js` lets him slide along and out of narrow chinks, `crowd.clear` does the same with people, before the walls. Ways of light, the crowd's ways and the halts ask the same solids, so a wall across a way shows at once.

- `node scripts/space-age/city-life/solid.mjs [part,…]` goes everywhere he can get to and lists what is drawn where he can stand, places he can't get back from, and places of `doings` he can't reach. All parts should say 0 and 0 (a leaf or two is all right). Run it after every change of a shape or a way.
- What flies and comes down (ships with a `halt` in `ships.js`) is solid too while it is low and near: `stops.lands` before each picture, and `stops.makesRoom` moves whoever stands under it gently out. Small ships say their solids in `kitShips.js` (`grows`: heights grow with the shape). Parked ones hover a hand and a half over their light.
- `node scripts/space-age/city-life/play.mjs <built folder> <pictures> [ids of places]` walks to every place along the lights with the keys held, uses it, rides, beams, and says where he stood still. Give it three to six places a run: a run takes minutes.
- Narrow doors: the points of `way.js` lie 3 m apart, so shops give `narrow` (`aboutHouse` in `doings/rooms.js`), where they lie closer.
- The station's roof is open below: glass only over his head, ribs every six metres, both ends open.

## To any place on the map at once

- The map (C) has "Go there now" beside "Show me the way": free, from anywhere, on foot or out of a boat, a train or a seat (`cityWalk.js` `to`, in the light of the teleporters). Other islands are on the same map everywhere, not only out at sea: `boat/Sea.jsx` `flies` keeps the light before everything until he can walk there. Sailing there is as it was.
- `doings/firm.js` finds where he stands: level, dry, free on most sides, no edge beside him, as near to the place as there is such ground. A place under another floor says how high it lies (`y`, places.js).
- Two exceptions (`stays`): not while guards are after him, and not out of a prison. Then the map offers "Back to firm ground" (`frees`: the nearest from which a way leads on; the guards don't lose him by it) or "Back to your cell".
- `node scripts/space-age/city-life/travel.mjs <built folder> [places]` goes to every place of the city and of all islands and looks whether he stands well there. Run it for every new place.

## Trains

- He gets off at any stop: E while the train stands there, or out of an open door on foot; E on the way says it before. People get on and off only at open doors, by the world's own seconds (`crowd/mind.js` `clocked`), and whoever sits in a carriage that is in the tunnel isn't drawn.

## Bought straight from the display

He looks at something on show, it gets a light frame and comes a little towards him, and a card beside it says name, price and the numbers that matter. `E` buys it (food is eaten or drunk there), `F` takes a weapon he owns in his hand. `doings/wares.js` does it for any shop: a room gives `wares: [{ id, at, size }]` in its own metres (`FOOD_SHOWN` in `liss/rooms.js`; weapons: `showArms.js`). `id` is one of `cityGoods.js`. Only what is really sold belongs in the list.

The shops of `made/inside/` are shaped beforehand, so a script reads where everything lies: `python3 scripts/space-age/made-worlds/inside/wares.py` writes `made/inside/wares.js`; run it again after `food()` or `clothes()` in `liss.py` changed. Which of them are open for business, and where: `SHOPS` in `liss/venues.js` and `lissShops()` in `liss/doings.js`. Clothes come in cuts and colours (`clothOf` in `cityGoods.js`); what he buys is among his things and is worn as any other piece of clothing.

- `node scripts/space-age/city-life/buy.mjs <built folder> <pictures> arms|food|train` looks at every ware, buys, takes in hand, and rides from one station to the next.

## NEXT (for whoever goes on)

0. State of 31 December, 08:35 (the trial page shows exactly this). Joined: the law (`o6qh1j`), railings, rings and the drawing in one go (`7gh6fi`, `heap.js`), dusk (`5zzemz`: `hour: "dusk"`, a choice on the trial page), the craft under water (`6gocqz`), the bug hunt's ten mends (`astra/bug-hunt`), three homes to buy (`fdbh6g`, a trial), the new shopfronts and the new insides of restaurant, club and trains (`mfzfm4`: halls `plate` and `tide`, `car0`, `car1`, passengers in `crowd/riders.js`), people drawn in batches (`astra/crowd-speed`). Files of halls, shops and trains are squeezed (`inside/squeeze.py`, opened with `inside/squeezed.js`). Golden lamps stand along the canal and round the squares; at dusk and by night the paving is grey stone with their light in streaks (`fine.js`, `of_==14.`). Since then also: the planted strip, shell shops with keepers, tables and flowing clothes on the west bank (`5zzemz`), the homes' new insides (`fdbh6g`), fish, flyers and the clear canal by day (`cfuqai`), the restaurant's second pass, the lighter station roof and the weapon shop's mirroring floor (`mfzfm4`), the boats one can drive and the way across the sea to the islands (`7aoq9a`, [liss-boats.md](liss-boats.md)). The five shell shops sell eight small dishes (`doings/liss/doings.js`, `SHELLS`). Street lamps mirror in the wet stone as one streak each (`gleam.js` `layLamps`), and lamps light the people beside them (`crowd/figures.js` `GLOW`). By evening and night people's shadows are half as long, light, and fade towards the head (`shadeOf`). The trial page puts 750 people into the streets.
1. Open: one spot of 15 cm each in the club (-28, -640), at the homes (168, -69) and at the flats (-118, -14), (-113, -26) lets nobody out again. Two old spots for talking have no way to them (35.0, -203.7 and 33.6, -234.8). The far towers across the water could be warmer by dusk. Not tested: a real graphics card with all of it, dusk as the clock runs on (the hour of the light is chosen before one walks in).
2. Joined at 08:15: the market hall, the lighter drawing of shops, homes and weapons (`7gh6fi`), seated skirts (`5zzemz`). Joined at 09:17, after the page: the round halls under the towers, the port and the hall of the seven (`mfzfm4` 97d6a0336); walked to by script, nothing made late in hall, port, restaurant, club and train. Joined at 09:47: the garden of pools; at 10:05: the far towers' new shapes, mended (`mfzfm4` 5c6adeeb8). Played whole after that (play.mjs with boats, home.mjs, crime.mjs with and without PART=high, stalls.mjs, sailing to Velisse and back), all eleven islands loaded from the page's own files. Mended on the way: the boat landings (a boat could not be boarded where the map says one has arrived; the guide line led up the quay wall instead of the stair, now `stands` and `narrow` in `doings/liss/city.js`). The trial page shows this state since 11:23 (code d6c8f9433). Joined after it, for the next version: `mfzfm4` 61b2c94fc (the club's front, lit rooms over the shops, vaults of the bridges; a boat was sailed under all three). Merge, then run the checks below; at most two pages in Chromium at once, each takes 5 to 6 GB. The newest islands (`0bim5m`, 08:49, with a room to walk into in Seyara and Velisse) are joined since 09:10, after the page; `inside/insides.js` and `seen.js` are those of `sd66se`, which measure houses on terraces from where they stand. The islands have been loaded one by one and sailed to, but not checked with `stalls.mjs`. Under a script without a graphics card the crossing back into the city lasts five minutes, because both are drawn by the processor. `crime.mjs` needs two runs: `PART=street`, and `PART=high` for the attack on the Tidemother (after the first half his weapons are gone).
3. State of 31 December, evening: joined since are the solid islands and their new things (`0bim5m`, `5zzemz`), the time of day (`7gh6fi`: `moves: true`), the three homes at 100,000 / 350,000 / 1,000,000 (`fdbh6g`), the way down from space, the prison in the game and the rover (`sd66se`). Way out of a nook between a tree and a railing: `NOOK` in `doings/way.js`. Two traps of that day: large piles of pictures must never change `mipmapsAutoUpdate` between two pieces (three.js then begins a new, empty pile: black bark, clothes and shopfronts), and `landWorker.js` and `crossingWorker.js` belong to the page's changed files too.
   The trial page shows this state since 20:14 (code 77ed1de6e). Played by script before: every shop, home and hall, fast travel to every place of the city and the eleven islands, homes bought, crimes, prison and out of it, nothing made late.
4. Open after that: fewer people at night (longer stays `inside` by the hour in `crowd/mind.js`; some have to stay out, see `follows` and `puts`), keepers who come and go, columns, shopfronts and paving, streaks of lamplight that stop at the joints of the slabs (`slabs()` in `fine.js`), a slit of 4 cm in the garden flat. Not measured: a shoot-out at a station at maximum on a real graphics card since the new lamps (about 11.3 million triangles in the canal street, 9.7 before).
5. Later: council vote, Ilvane's court, other peoples' cities.

Making the page: `node scripts/space-age/city-life/build.mjs <folder>`; copy its files into the folder of the page, and out of `public/` whatever a page of this folder asks for (serve it with `serve()` of `build.mjs`: it copies what is missing, but never renews what is there, so begin with an empty folder). Then `stalls.mjs` (0 programs late), `solid.mjs`, `buy.mjs`, `crime.mjs`, and publish the folder to the same artifact.

## Nothing is made while he walks

What is first drawn while somebody walks stops the page: its program is compiled, its pictures and shapes go to the graphics card. So `ready(tell)` in `cityWalk.js` makes all of it behind the loading picture: the city, the insides, the people, the keepers, the way there, and then `made.prepare()` (`made/prepare.js`), which compiles, uploads and draws once whatever stands in the scene, seen or not.

- Whatever is added later (guards, a weapon in his hand, a new shop) has to stand in the scene, unseen, before `ready` prepares it. No new lamps of three.js afterwards: another number of them makes every program anew.
- Six of the people's looks have a whole model, made beforehand, four at most at once and within 5 m; everybody else is the light double (`crowd/near.js` `kept`).
- How sharp it is drawn is tried once while it loads, not changed later.
- `node scripts/space-age/city-life/stalls.mjs <built folder>` walks a round by script and lists what is still made after the first step. It should say `programs: 0` everywhere. `SHADERS=<folder>` writes the shaders out for `windows-shaders/time.sh`.
- The trial page shows pictures a second, the processor's and the card's time, the slowest picture and where it was; `F2` to `F5` leave parts out, `F6` changes the graphics, `F7` puts it away (`measure.jsx`, not in the game).

## Traps

- A name in a piece of shader that goes into every material must be ours alone (`mf…`): `lines` was also a picture in the skin of people, and their skin wasn't drawn.
- Files in `made/worlds/` are all taken for worlds by `made.test.js`. A people's places belong in `doings/`.
- After every jump (`there`, `to`, getting off) the crowd has to be told: `crowd.comes`. `cityWalk.js` does it.
- In a page played by a script with `?still`, pictures are made only by `pump()`. Playwright's `waitForFunction` then needs `polling`, since it waits for pictures otherwise.
- People of `arms/people.js` need `fitted()` to get the light of the lamps by night; else they are black.
- A picture's time can lie a little before the last one's. A step back in time lifts people off the ground: `CityWalk.jsx` never lets it be less than nothing.

## Checked

`doings.test.js`, `liss/rooms.test.js` (nothing cuts into anything, standing guests included), `cityGoods.test.js`. Played through by a script in Chromium. Not tested: a real graphics card, a phone, other browsers.
