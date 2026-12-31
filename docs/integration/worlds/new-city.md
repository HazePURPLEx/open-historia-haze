# A new city street on the Fate Engine

**State, 31 December 2026: put away for the future.** The opening scene that needed this street is banked by the owner's decision. The street, the house and all makers stay here; what the engine gained (wet stone and brick, rain and its sound, umbrellas, winter clothes, doors that open, vehicles that drive) stays in the engine for the next cities. Read NEXT at the end before you go on with it.

How a street of an earthly city is made so that one walks from a room, down the stair, out of the door and along the pavement without a cut. The first is Kingsland Road in London (`london-street`). Read [made-worlds.md](made-worlds.md) for the engine and [liss-dusk-street.md](liss-dusk-street.md) for the lessons on light; this page is what a further street needs.

**Rule: no drawing, crowd, rain, light, sound or walking of your own beside it.** What is missing is added to the engine, so that the next street has it too.

## What there is to take over

| Piece | Where | What it gives |
| --- | --- | --- |
| The street as one drawing | `src/Game/Space/made/street/street.js` | Opens `street.bin`, draws it, mirrors it in the wet ground, opens doors, drives buses and cars, hides the street while he is on the stair. |
| How wet stone, brick and glass look | `made/street/wet.js` | Chosen by `look: "wet"`. Rain, hazes round lamps, puddles, long streaks of light, houses far off with windows and shopfronts of their own. |
| Rain one hears | `made/street/rainSound.js` | Soft, made while it plays, muffled indoors, `loud` and `falls` from 0 to 1. |
| Shops | `scripts/space-age/london/shops.py` | `shop(…)`: a house front with a shop of a kind (cafe, restaurant, grocer, barber, ironmonger, travel, art), its room, wares and lamps. |
| Things | `london/things.py`, `london/traffic.py` | Lamp, mug, keys, frame, letters; bus, car, black cab. |
| The house he lives in | `london/room.py`, `london/home.py` | Room, landing, stair, hall, two doors; gives back how high the floor is and what is solid. |
| Stone, brick, lettering | `london/skins.py`, `signs.py`, `prints.py` | Pictures for the surfaces; plain lettering, no logos. |
| Light | `scripts/space-age/made-worlds/street/bake.py` | Works out the light of any such place beforehand, `--of <module>`. |
| People | `made/crowd/` with `peoples/london.js`, `peoples/londonClothes.js` | Who they are, what they wear, what they do in rain. `street/londonPeople.js` says where. |
| The world file | `made/worlds/london-street.js` | Sky, haze, light on people, how wet their clothes are. |

## Laying a further street

1. **Look at the map.** `mapped.py` (branch of the opening scene, `london-opening.md`) reads OpenStreetMap through OpenFreeMap: the line of the street, how wide it is, where side streets open, which shops there are. Whatever shows the street must name "© OpenStreetMap contributors, OpenMapTiles, OpenFreeMap". The map is of today.
2. **Turn the street onto the measure.** x to the right, y ahead, z up, in metres, the middle of the road at x = 0. The game's z is −y. A bend is a second stretch that begins where the first one ends, turned by its angle; where one sees round it, the far houses of the first stretch are left out.
3. **Copy `stretch.py`** and change its rows: `F` (fronts), `K` (kerbs), `BEGIN`, `END`, then `HERE` and `OVER`, one row a house: name, width, kind, paint, wall, floors, awning, notices. Lamps, trees, bins and drains are lists in `outside`. **Closer than the map looks better:** Kingsland Road is 24 m from front to front on the map; at 17 m the lit windows of both sides stand round whoever walks. A great square stays as wide as it is.
4. **Names:** small family shops get invented names. Real brands only as plain lettering, only where the map has that shop, nothing bad about them.
5. **Vehicles:** `RUNS` in `traffic.py`, one lane one speed, or they drive through each other. While light is worked out they stand far off (`YARD`), so that they leave no shade on the road.
6. **Shape it once** without light, to see counts: `python stretch.py <folder> --sheets <folder>` (15 seconds).
7. **Light:** `bake.py lay <folder> --of ../../london/stretch --samples 8 --rooms only`, then the same with `--rooms without`. Rooms first and by themselves: with every lamp of the street to choose from, few rays find the one lamp in the room and it looks like spilt light. What changes only in the street needs no new run for the rooms. Nothing heavy beside it. `--near x0,x1,y0,y1` lights one spot for a quick look.
8. **People:** rows for the pavements, shelters, windows and groups in a file like `londonPeople.js`. Groups stand at the kerb, walkers pass behind them, two groups never within 6 m on one pavement. Nobody has a twin, whoever is bareheaded wears a hood or hurries.
9. **Pictures at walking height first**, always the same spot, beside the target picture. Then a film from the eyes, then a page.

## What the target pictures taught

- The sky over a lit city in rain is **slate blue**, not black and not brown. It gives everything cold a colour, and the windows look warm only beside it.
- Light comes from windows, and it lies on the ground. Long streaks towards whoever looks, red behind a bus, gold before shops.
- Dark frames round big panes, real things behind them. A lamp in a shop hangs under its shade and is soft: a small hard one throws a patch on the back wall that looks like afternoon sun.
- People in twos and threes who laugh, gold and tinsel on a few, umbrellas in the distance. Four in a row are a clump.
- Rain is fine and long, seen before lamps; drops lie on hair and shoulders.

- **Judge it from the first still at walking height.** The first try at 24 m wide with a brown-black sky was "London", but not the picture. Three changes brought it close: the blue sky, the narrower street, dark shop frames with wood and pictures behind the glass.
- One plain bright wall behind a window reads as a flat patch of orange. Boards up to 1.1 m, a rail, framed pictures and guests break it up.
- Guests in a room are, to the engine, a train that stands still (`riders.js`): seats as rows, `who` says which looks may sit there. Nobody sits there in a hat and coat.
- Hats from the game's wardrobe grow large in a light double: beanies hold, brimmed hats don't. Grey hair under a grey hat shows through at the edge.
- Whoever watches from under a roof stands closer to a group than one thinks: keep groups 6 m and more from every spot a story sends the player to.

## Measured, without a graphics card

| What | How much |
| --- | --- |
| Shape of the whole | 5.0 million points, 7.8 million triangles, 180 lamps; 16 seconds to make |
| Files | street 20 MB, 22 people 18 MB, surfaces and prints 3.4 MB |
| Drawn at once in the street, at maximum, 52 people | 5.9 million triangles, 320 calls (all passes together); in the flat 4.4 million, on the stair 2.8 |
| Light | rooms at 12 samples 2 minutes, street at 8 samples under 4 minutes, up to 11 GB of memory |
| Walking (`scripts/space-age/london/walk.mjs`) | bed, stair, door, both pavements and back to bed in 73 seconds; 8 km of aimless walks: nobody through a wall, nobody stuck |
| Rain sound | -35 dB outside, -40 dB inside at the usual loudness; no person has heard it yet |

## Traps

- **More memory than there is ends the light run without a word** (`Killed` in the log). `--rooms without` leaves the rooms out of the street's run for that reason. Draw nothing beside it.
- A shot sets the second before the place, or bus and passengers are in two places (`page.js`).

- A sheet that faces the wrong way is black in the game. `cross(du, dv)` has to look at him.
- A room behind a wall must be hidden from the light's ways in: thin gaps let the street's lamps through.
- Doors are pieces (zones) of their own, so are vehicles: light is worked out with doors shut.
- No file of a page over 32 MB, no call over 64 MB.

## NEXT, when somebody goes on with this street

1. **The street in `street.bin` is dark.** The last light run gave the street the sky's light alone, none of the lamps; the flat, stair and hall are right. The run before it, with nearly the same shapes and the same command, was lit. Ruled out: something standing before the lamps (rays from three of them to road, pavements and shops are free), lamps with broken numbers, the light tree, the large soft lamps of the rooms, leaving the rooms out. Not looked at: whether the machine had changed (Windows' compiler tools were installed between the two runs). Start with a fresh machine and `--near 5,8.3,-2,8 --samples 4` (one minute).
2. **The bus doesn't show where its passengers sit** in the first picture of a page; it did in later ones. The order in `page.js` was changed since and didn't mend it. Look at how a loose piece is placed before the first picture (`street.js` `step`, `Piece.goes`).
3. Look at the changes nobody has seen lit: longer streaks on the ground, finer rain, smaller drops on clothes, dark frames, boards and pictures in the restaurant.
4. Faces at two to five metres with the game's whole models (`whole: 8` in a shot): they load, but make the first picture take twice as long.
5. A film with `made-worlds/film.mjs`, eight stills, load time in a real browser, and Windows' compiler with `made-worlds/shaders.mjs` (written, neither has been run yet).
6. The named spots for a story are in the head of `street.bin` (`named`: bed, desk, window, photo, watch, robot, letter, keys, flat door, stair, front door, reflection, buzz, group, stranger, end). A photograph that follows the player's looks still needs a piece of its own.
