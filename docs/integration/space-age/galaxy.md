# The space age: the galaxy (job 150)

**27 December 2026 · Helper Four · `claude/project-thread-jgl6m7`.** Built on `space/age` `52db12f52`.

## For the owner
The whole galaxy is a map of its own, beside Political, from the day you have a colony round another star (or The Far Door).

- **480 regions.** One you send an Ark or a door to begins to fill and turns gold, brighter as it fills. A tenth full, it sends people on to others by itself.
- **You point the way:** everywhere, towards the centre or another great place, towards any region you press, or nowhere.
- **Five great places,** each with one prize for getting there: the Crab, the Eagle, Carina, the Perseus Arm, and the middle.
- **Any star:** go closer and a region shows twelve of its stars, 5,760 in all, each with worlds of its own. Press one, send an Ark, build there yourself.
- **The Far Door** opens the way into any region the same day. **Seed Ships** and **A Thousand Doors** make it go by itself.
- **The game opens on the Earth or the galaxy:** a switch on the map says which.

![The map](galaxy-map.webp)
![A region and its stars](galaxy-region.webp)
![A star far out](galaxy-star.webp)
![All of it](galaxy-full.webp)
![Its page in the update notice](notice-galaxy.webp)

## How long it takes, by the game's own rules
| With | Every region begun | All of it full | The plan |
|---|---|---|---|
| The Far Door, and 12 doors a year | 8 years | 13 | 10 and 16 |
| The Far Door and Seed Ships, and 12 a year | 3 | 4½ | 3 and 5 |
| A Thousand Doors, all by itself | 11 months | 2½ | 1¼ and 3 |
| Warp Three, and 12 Arks a year | 17 | 33 | 20 and 40 |
| Warp Three, all by itself | 66 | 82 | not in the plan |

The Eagle, once reached, is why it is a little quicker than the plan. A year in one skip and the same year day by day come out the same, to the day.

## What changed
- `age/galaxy.js`: all the rules, with nothing kept that can be worked out: a region keeps the day it began and one clock for all of them says how full it is. `age/galaxyShape.js` (moved here from the page): where the regions are. `age/farStars.js`: the stars in them, the same in every game, held to by a test.
- `parts.js`: the galaxy is the last part. `record.js`: `galaxy` beside `regions` and `towards`. `tree.js`: Carina and the Crab speed research up.
- `stars.js`: a star in a region is a star like any other, so roads, Arks, colonies, gates and worlds work out there with nothing changed in them.
- `Game/Space/galaxy/`: the page. `PoliticalMap/store.js`: when the map mode is there, and which one a game opens on (kept on the device with the game's other map choices).
- `Game/Space/stars/`: one far star by itself, and Nova Prime's star at the edge, only for whoever knows the way.
- Mended on the way: the Space screen could open on the planets, whatever had been pressed, when its first drawing was dropped halfway (`openSpace.js`).

## What was chosen (first guesses: say if you want them otherwise)
- **Money:** a full region brings £10bn a month, a quarter more with somebody in charge. All 480 full and the centre reached: £9,600bn a month.
- **The prizes:** the centre doubles what the galaxy brings; the Eagle fills every region a quarter faster; Carina and the Crab each make space research a quarter faster; Perseus sends on to one more region each time.
- **A door** by The Far Door costs £20bn.
- **A Thousand Doors** passes a region on after about three months, not the same day: at once, all 480 would have begun in days. Its line on the tree says so now.
- **The map is there from The Far Door as well,** or there would be nowhere to open a door from.
- What a turn brought shows on the map once its events have been read.

## Weak, or not known
- No real graphics card here: it runs at 7 to 9 frames a second without one. `?spaceTrial=galaxy` still shows the number.
- The switch is kept on the device, not in the save: the same game opened on another computer opens on the Earth.
- A filled galaxy adds about 21 KB to a save.
