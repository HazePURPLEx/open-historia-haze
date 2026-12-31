# The one game: how the parts meet

28 December 2026. Kept by "Connect all the gameplay systems". Ask there before changing it. The owner, 19:13: link everything together. The owner, 19:15: one way to get anywhere, Earth stays the most detailed world and the others can grow up to it. The owner, 19:18: M and Tab. The owner, 19:21: the scenario and the game engine are different things.

## The branch

The owner, 28 Dec 23:14: get all this into the game and looking good in the test version. So: SMALL VERSIONS, ONE AFTER ANOTHER. A version leaves with what is finished and checked; nobody waits for somebody else's part, and what misses one takes the next.

| Version | What the owner sees | Commit | State, 29 Dec 02:00 |
|---|---|---|---|
| 1 | Everything linked: maps, landing, walking, battles, jobs, live time | `95d66105f` | OUT as 0.0.28 |
| The night's version, about 07:00 | Ships, crew, Vesper, one open solar system; calmer menus; stations with police; weapons; humanity's new look and the great cities; the Liss and the Hurn with their governments; real ground where one lands | tip of the branch, on top of `try/editor` `b8134c541` | with Alpha for the full test run; the swamp world only if clean by 04:00 |
| After it | The pirates' hideout, exotic planets, the next races, a few at a time | | waits |

- Only "Connect all the gameplay systems" pushes there. Begin from its tip and hand your work over merged with the newest tip, tested, with the list of what nobody asked for.
- The owner, 28 Dec 21:45: no card for each part any more. Every version has one plain list of what was added unasked (`/mnt/project-files/versions/`). Still ask before new words to the AI and what can't be undone.
- `notes.js`, `catalog-en.json` (one space of indent), `numbers.js`, `BuiltInRules.jsx`, `parts.js`, `record.js`: only add.
- `src/runtime/rules/catalog.js`: never run `scripts/rules/build.mjs` on the branch.
- Money in space: `runtime/space/purse.js`; prices: `runtime/space/coins.js`. Never `character.js` or a written pound sign.
- Arriving under his own power goes through `withOwnCourse` and `withOwnArrival` (`pilot.js`), not `withOwnTrip`: hang what happens on arrival on the arrival.

## One place for each thing

| What | Where it is kept | Whose |
|---|---|---|
| The day | `game.gameDate`, as saved | "Make Earth play like space" |
| The hour, and time running | `Game/Live/clock.js`: `timeNow()`, `slowTime()`, `passTime(date)`, `holdTime()`, `goOn()` | the same |
| Which world he is on, or on his way to | `age.him` (`him.js`) | flying |
| Where his ship stands or flies | `age.pilot.at` `{ place, lng, lat, landed }`, new | flying |
| A city, as it is walked through and as it is landed in | one function from the save, `walk/hisCity.js` | "Bring space colonies to life" |
| Everything on foot (people, talking, things, weapons, locks, rover) | one module, used by the landing and by "Walk here" alike | the same |
| Who is there | `everybodyNow` (`runtime/talk/about.js`); names from `locals.js` | "Talk to people in your colonies" |
| Bodies of people in the city | `arms/people.js`: those who stand, walk, run and fall are the same ones | "Add weapons you carry", drawn from `everybodyNow` |
| His things, hand weapons | `character.possessions` | "Add weapons you carry" |
| His money | `withMoneyOut` / `withMoneyIn`, `buyFrom` | as ever |
| Somebody's death | their card, status "dead"; without a card, the colony's `people` | "Add weapons you carry", `onFoot.js` |
| A lost dome | the plot's own row: `lost`, `on` the day it is mended | the same |
| Gravity | `runtime/space/pull.js`. No second list (`walk/gravity.js` isn't needed) | the same |
| Admirals, rivals, the legend | `age.names`, `age.legend` | "Add people who matter in space" |
| Those who aren't of the Earth | `age.others`; mood by `moodOf` | "Design alien races to meet" |
| A place one can go to | below | "Connect all the gameplay systems" |

## Whose files (28 Dec, 23:25)

One owner for each file. Need something in somebody else's file: send them the few lines or a commit, or ask for a hook. New work goes into files of your own.

| Files in `src/Game/Space/` | Whose |
|---|---|
| `walk/` (how a city stands, who is about, doors, locks), `walk/things`, `walk/glassTower.js` | "Bring space colonies to life" |
| new `human/`: materials, wear and dirt, signs, lit rooms, furniture, lamps, vehicles, and `walk/stuff.js`; used by streets, stations and ship rooms alike | "Make humanity look amazing" |
| the stations' files | "Add space stations to the game" |
| `aboard/` (rooms, crew, Vesper) | "Give your ship a crew" |
| `ships/`, `fly/ships.js`, `fly/found.js`, `Designer.jsx` | "Give the ships more soul" |
| `fly/Flight.jsx`, `fly/scene.js`, `fly/system/`, `seat/` | "Create flyable ships that shoot" |
| `fly/battle/`, `Battles.jsx`, `runtime/space/battleKinds.js` | "Build space battles" |
| `land/`, `open/`, `sharpness.js` | "Fly from space to the ground" |
| `arms/`, `weapons/` | "Add weapons you carry" |
| `others/`, `fly/Met.jsx`, `runtime/space/age/others.js`, `liss*.js`, `young.js`, and new `races/`: one table with a row for every race (looks, ships, homes, words for the screen) | "Bring the alien races into the game"; who has what is decided by "Design alien races to meet" |
| `SpaceMap.jsx`, `near/`, the menu | "Make the menus calmer and smaller" |

- The new look goes INTO the rooms and streets that are there: the owner keeps how a place is laid out, "Make humanity look amazing" gives what it is made of and what stands in it.
- A race's ship is drawn from its row in `races/`, by the same loader as `fly/found.js`, and fights as a kind in `battleKinds.js`. Nothing in the flight or the battle asks for a race by name.
- Everything fetched is light, comes only where it is seen, and gives its memory back. Measure pictures a second before and after.
- Every look goes to Claude E first (`/mnt/project-files/graphics-check/MEASURE.md`).

## A place one can go to

One shape for the Earth map, the Atlas, Space, a station and the walk:

`{ world, lng, lat, level, id }`

- `world`: "earth", a key of `places.js`, a star's world, or a station's id
- `level`: "world", "country", "city" or "street". The Earth has all four. Any other world may have as many as it has grown: nothing asks "is it the Earth", only "does this world have that level".
- `id`: the colony, base, station, province or plot there, if any

`goThere(place)` is the one press. It is made here, with a picture for the owner first. Until it's in, use the map's own `go`.

## Keys, the same everywhere

| Key | In the ship | On foot |
|---|---|---|
| W A S D, Shift, mouse | steer, faster | walk, run, look |
| Left button | shoot | shoot |
| Space | | jump |
| E | land, get out | what is nearest: talk, get into the ship or the rover, a door |
| R, 1 to 6, wheel, right button | | load, change weapon, aim |
| M | the map of space, and back | the same |
| Tab | the usual menus, and away again | the same |
| I | his things | his things |
| Esc | back out | back out |

Time stands still while a menu, the map or a talk is open. Whoever writes to somebody (a text field has the keys) gets none of these.

## Engine and scenario

Everything here belongs to the engine and works in any scenario: no name, date, story or starting country in the code. Real events, their dates and people are data of the scenario. A game that begins in 1900 or 2300, or in a made-up world, must not break any part: a part it has no use for simply isn't there.

## Settled between the parts

- Flying to another world lets the days go by with `passTime`. The Earth no longer has to stop and catch up with a skip and its AI requests.
- Undo: whatever is written on foot or in the air is one ordinary change with its Undo, as buying is.
- One renderer at a time. Whoever takes the screen gives the last one back.
- Nothing is told to the AI that the owner hasn't approved word for word.

## Rules and drawing stay apart (28 Dec, 19:33)
The owner asked whether an actual engine might be better one day. No switch is planned. So that it stays possible: nothing under `src/runtime` may import three, the map library or anything under `src/Game/Space`, `src/Game/Map`, `src/Game/PoliticalMap`. It holds what is true and what changes; `src/Game` only shows it and passes on what was pressed. Checked at `958d35877`: no file there imports three or the map. What is left: about twenty files of the runtime read small helpers from `src/Game/AI` (no drawing in them), and hooks such as `useRuntimeState` need React.
If a part of yours decides something (a hit, a death, a price, whether a landing holds) in a drawing file, move that sum to `src/runtime/space/age/` and give it a test.

## How large a ship is
The owner, 28 Dec 19:42: the scale is key, our ship must never look the wrong size. One table: `src/runtime/space/shipSizes.js` (`7d87668fa`). In metres, nose to tail:
Kestrel 16, Anvil 23, Splinter 24, Bastion 31, drone 13; Scout 100, Builder 155, Cruiser 180, Freighter 190, Ark 230, flagship 315. A person is 1.8 m. One length of `fly/ships.js` is `METRES` = 6.4 m.
- Anything drawn NEAR a ship (dock, pad, station, another ship, wreck, somebody on foot) is made in metres and drawn by this table. In `fly/` divide metres by `METRES`. No scale of your own.
- The planet under a ship in flight is far smaller than that (one length there is 6.4 KILOmetres, `KM`). So never put a station or a big ship in by `KM`: it would come out a thousand times too small.
- No jump: when a view changes, ship and camera change size together (`land/way.js` `scaleAt`), or the ship is already at its real size.
- The map of space keeps the sizes the owner picked.
- A ship of the player's own design is as long as its hull.

## What is in the branch
Newest first. Always start from the newest one on GitHub.
- `4d66aa822` (28 Dec, 20:03): one way to get anywhere (`src/Game/Getting/`; `FlyThere.jsx` is gone), M and Tab (`a011da848`), the one clock in the flight (`4344b2ffc`), the way down in the game's own flight (`b0d79a489`), pressing a building in a colony (`ec69b7331`), exotic worlds and unique stars from the ship (`88ec23bff`). `walk/hisCity.js` is the only answer to how a city stands today; `land/hisCity.js` is gone. The near tests pass; being opened in Chromium now.
- `7d87668fa` (28 Dec, 19:44): ship sizes.
- `331cab41f` (28 Dec, 19:41): fights on foot and lost domes in the save, admirals, the legend, wanting the top job, `parties.js` with `placesOf`, talking with its mends. Builds, and was opened in Chromium before the last two talking commits.
- `a3c58a2d8` (28 Dec, 19:20): the first whole one.
