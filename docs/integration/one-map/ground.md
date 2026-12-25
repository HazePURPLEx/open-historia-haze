# One view, and the ground under it (job 110)

Claude K, 25 December, `one-map/ground` from `team/map` `33ec4ee7e`. [The plan](https://github.com/HazePURPLEx/open-historia-haze/blob/plan/one-map/docs/integration/one-map/plan.md), points 1 to 3.

**What he sees:** there is one map. Atlas puts the sea and the hills under it, Political takes them away, and nothing else moves: where he is, how near, what is open, the day he looks back at.

![Political on the left, Atlas on the right, the same moment](switch.webp)

![The plan's pictures on the left, the game on the right](ground.webp)

*On the right the game itself, without internet: the online ground and the streets can't be loaded here. It differs from the plan's in the colours, which are rough till job 112.*

## Checked, in Rise to Power 1.1

| | |
|---|---|
| Atlas and back, twenty times, at six distances from the whole world to a street | nothing moved: 0 pixels; Political is the same picture after it to the last pixel |
| Political against today's game | the same picture to the last pixel |
| Find me, Search | the same spot on both, and what is there opens |
| Back | finds the place and what was open; the ground stays as he has it |
| Look back | works on both, and keeps its day when he switches in the middle of it |
| The Atlas opens where he was (B-463) | yes; from the Moon and from Space too |
| A game played as a country | keeps the map it had |
| **Firefox** | **not looked at: it can't be had on this machine** |

**Time,** at 1600 by 900 on a machine with no graphics card, two readings each, nearly alike:

| | Today | Now |
|---|---|---|
| One picture, dragging Political | 17 ms | 17 ms |
| One picture, dragging the Atlas, the whole world | 209 ms | 45 ms |
| One picture, dragging the Atlas, Britain | 99 ms | 41 ms |
| The loading screen, when a game opens | about 69 s | about 8 s |

All of it without streets; with them the Atlas will be slower than this. His PC tells.

## How it works

- `PoliticalMap/flatMap.js` holds the view. With the ground on, each picture first puts MapLibre in the same place and has it draw at once (`PoliticalMap/ground.js`), then draws itself with no sea.
- `Map/GroundUnder.jsx` is MapLibre's side: none of its own limits, and every layer hidden that isn't the ground's. **Job 111:** the hiding goes as those layers stop being drawn.
- Nearest: a street, zoom 16. Furthest: the whole world. The same with the ground on or off.
- `useFlatMap()` gives `ground`. `can` still means that the game has the flat map.
- `paint.js` has a few rough lines behind `ground`. **Job 112** settles them.

## Weak

- For a second or two after the first press of Atlas in a sitting the ground is plain, while it loads.
- Seasons and weather are off on the Atlas till job 111 puts them on the ground (point 8).
- The streets have not been seen under it.
- The rough colours are faint in Russia and Canada, and gone close up, as the plan says; there the borders are thin lines.

**For the notice:** "Atlas is now the ground under the Political map: press it and you stay exactly where you are, and it is quicker." Saves, money, his AI: nothing.
